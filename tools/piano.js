// Piano Practice Room API.
// - Songs are flat JSON files: a working copy on the Fly volume (DATA_DIR/piano/songs) that is
//   committed to GitHub on every save and pulled back on boot.
// - Every change needs the app password; the first visitor to save creates it (bcrypt hash on the volume).
// - Photo/PDF reading goes through the Claude API.
// Secrets (fly secrets set ... --app hdi):
//   GITHUB_TOKEN        fine-grained token, Contents: read & write on the songs repo
//   PIANO_SONGS_REPO    owner/repo for the song files, e.g. huydung/piano-songs (keep it private)
//   PIANO_SONGS_BRANCH  optional, default main;  PIANO_SONGS_DIR optional, default "songs"
//   ANTHROPIC_API_KEY   for reading photos/PDFs;  PIANO_MODEL optional, default claude-opus-5-5
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');

const router = express.Router();
const ROOT = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'piano');
const SONGS = path.join(ROOT, 'songs');
const AUTH = path.join(ROOT, 'auth.json');
const SYNC = path.join(ROOT, 'sync.json'); // id -> {sha, pending}
const SEEDED = path.join(ROOT, 'seeded.json'); // starter songs already copied once, so a removed one stays removed
const SEED = path.join(__dirname, '..', 'piano-songs'); // bundled starter songs
const ID = /^[a-z0-9][a-z0-9-]{0,63}$/;
const big = express.json({ type: 'application/x-piano+json', limit: '40mb' }); // the app-wide parser stops at 100kb

fs.mkdirSync(SONGS, { recursive: true });
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (_) { return d; } };
const writeJSON = (f, v) => { fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };
const songFile = id => path.join(SONGS, id + '.json');

/* ---------- auth ---------- */
// a session token lives 1 hour; every authenticated call (and /refresh while the user is active) slides it
const TTL = 60 * 60e3;
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const sign = (a, exp) => crypto.createHmac('sha256', a.secret).update('piano-v2.' + exp).digest('hex');
const tokenOf = a => { const exp = Date.now() + TTL; return exp + '.' + sign(a, exp); };
function issue(res, a) { res.json({ token: tokenOf(a), ttl: TTL }); }
function gate(req, res, next) {
  const a = readJSON(AUTH, null);
  if (!a) return res.status(401).json({ error: 'Set a password first.', setup: true });
  const [exp, mac] = String(req.get('x-piano-token') || '').split('.');
  if (+exp > Date.now() && mac && same(mac, sign(a, exp))) { res.set('x-piano-token', tokenOf(a)); return next(); }
  res.status(401).json({ error: 'Session expired. Enter the password again.' });
}
let fails = 0, lockUntil = 0;
router.post('/setup', big, async (req, res) => {
  if (readJSON(AUTH, null)) return res.status(409).json({ error: 'A password is already set.' });
  const pw = String(req.body?.password || '');
  if (pw.length < 6) return res.status(400).json({ error: 'Use at least 6 characters.' });
  const a = { hash: await bcrypt.hash(pw, 10), secret: crypto.randomBytes(32).toString('hex') };
  writeJSON(AUTH, a); issue(res, a);
});
router.post('/login', big, async (req, res) => {
  const a = readJSON(AUTH, null);
  if (!a) return res.status(400).json({ error: 'No password set yet.', setup: true });
  if (Date.now() < lockUntil) return res.status(429).json({ error: 'Too many tries. Wait a minute.' });
  if (!(await bcrypt.compare(String(req.body?.password || ''), a.hash))) {
    if (++fails >= 5) { fails = 0; lockUntil = Date.now() + 60e3; }
    return res.status(401).json({ error: 'Wrong password.' });
  }
  fails = 0; issue(res, a);
});

/* ---------- GitHub sync ---------- */
const GH = () => process.env.GITHUB_TOKEN && process.env.PIANO_SONGS_REPO ? {
  repo: process.env.PIANO_SONGS_REPO, branch: process.env.PIANO_SONGS_BRANCH || 'main', dir: (process.env.PIANO_SONGS_DIR || 'songs').replace(/^\/|\/$/g, ''),
} : null;
async function gh(method, p, body) {
  const g = GH();
  const r = await fetch(`https://api.github.com/repos/${g.repo}/contents/${p}${method === 'GET' ? `?ref=${encodeURIComponent(g.branch)}` : ''}`, {
    method, signal: AbortSignal.timeout(15000), headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'hdi-piano', ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify({ ...body, branch: g.branch }) : undefined,
  });
  return { status: r.status, json: await r.json().catch(() => null) };
}
const sync = readJSON(SYNC, {});
const saveSync = () => writeJSON(SYNC, sync);
let chain = Promise.resolve();
const queue = fn => (chain = chain.then(fn, fn));

async function remoteSha(id) { const r = await gh('GET', `${GH().dir}/${id}.json`); return r.status === 200 ? r.json.sha : null; }
async function pushOne(id) {
  const g = GH(); if (!g) return 'off';
  const exists = fs.existsSync(songFile(id)), p = `${g.dir}/${id}.json`;
  let sha = sync[id]?.sha || null;
  for (let attempt = 0; attempt < 2; attempt++) {
    let r;
    if (exists) {
      const text = fs.readFileSync(songFile(id), 'utf8'), title = (readJSON(songFile(id), {}).title || id).slice(0, 60);
      r = await gh('PUT', p, { message: `piano: save “${title}” [skip ci]`, content: Buffer.from(text).toString('base64'), ...(sha ? { sha } : {}) });
      if (r.status === 200 || r.status === 201) { sync[id] = { sha: r.json.content.sha }; saveSync(); return 'ok'; }
    } else {
      if (!sha) sha = await remoteSha(id);
      if (!sha) { delete sync[id]; saveSync(); return 'ok'; }
      r = await gh('DELETE', p, { message: `piano: remove ${id} [skip ci]`, sha });
      if (r.status === 200 || r.status === 404) { delete sync[id]; saveSync(); return 'ok'; }
    }
    if (r.status === 409 || r.status === 422 || r.status === 404) { sha = await remoteSha(id); continue; } // stale sha: refetch once
    break;
  }
  sync[id] = { ...(sync[id] || {}), pending: true }; saveSync();
  return 'pending';
}
const push = id => queue(() => pushOne(id).catch(() => { sync[id] = { ...(sync[id] || {}), pending: true }; saveSync(); return 'pending'; }));

async function boot() {
  // starter songs bundled with the app: each is copied once per volume
  const seeded = readJSON(SEEDED, []);
  if (fs.existsSync(SEED)) for (const f of fs.readdirSync(SEED)) {
    if (!f.endsWith('.json') || seeded.includes(f)) continue;
    if (!fs.existsSync(path.join(SONGS, f))) fs.copyFileSync(path.join(SEED, f), path.join(SONGS, f));
    seeded.push(f); writeJSON(SEEDED, seeded);
  }
  const g = GH(); if (!g) return;
  for (const id of Object.keys(sync)) if (sync[id].pending) await push(id); // local saves GitHub missed
  const r = await gh('GET', g.dir);
  const list = r.status === 200 && Array.isArray(r.json) ? r.json : r.status === 404 ? [] : null; // 404: new repo, no songs folder yet
  if (!list) return;
  for (const f of list) {
    const id = f.name.replace(/\.json$/, '');
    if (!f.name.endsWith('.json') || !ID.test(id) || sync[id]?.pending || sync[id]?.sha === f.sha) continue;
    const one = await gh('GET', f.path);
    if (one.status !== 200) continue;
    fs.writeFileSync(songFile(id), Buffer.from(one.json.content, 'base64'));
    sync[id] = { sha: f.sha }; saveSync();
  }
  for (const f of fs.readdirSync(SONGS)) { const id = f.replace(/\.json$/, ''); if (f.endsWith('.json') && !sync[id]) await push(id); } // local-only songs go up
}
const ready = boot().catch(e => console.error('piano boot:', e.message));

/* ---------- routes ---------- */
router.post('/refresh', gate, (req, res) => res.json({ ok: true }));
router.get('/status', (req, res) => res.json({ authSet: !!readJSON(AUTH, null), ai: !!process.env.ANTHROPIC_API_KEY, github: !!GH() }));
router.get('/songs', async (req, res) => {
  await ready;
  const out = fs.readdirSync(SONGS).filter(f => f.endsWith('.json')).map(f => { const s = readJSON(path.join(SONGS, f), null); return s && { ...s, id: f.slice(0, -5) }; }).filter(Boolean);
  out.sort((a, b) => String(a.title).localeCompare(String(b.title)));
  res.json(out);
});
router.put('/songs/:id', gate, big, async (req, res) => {
  const id = req.params.id, s = req.body;
  if (!ID.test(id)) return res.status(400).json({ error: 'Bad song id.' });
  if (!s || !Array.isArray(s.measures) || !s.measures.length || s.measures.length > 400) return res.status(400).json({ error: 'Not a song.' });
  delete s.id;
  writeJSON(songFile(id), s);
  res.json({ ok: true, github: await push(id) });
});
router.delete('/songs/:id', gate, async (req, res) => {
  const id = req.params.id;
  if (!ID.test(id)) return res.status(400).json({ error: 'Bad song id.' });
  try { fs.unlinkSync(songFile(id)); } catch (_) {}
  res.json({ ok: true, github: await push(id) });
});

router.post('/transcribe', gate, big, async (req, res) => {
  if (!process.env.ANTHROPIC_API_KEY) return res.status(503).json({ error: 'Photo reading is not set up on this server yet (ANTHROPIC_API_KEY).' });
  const { prompt, images } = req.body || {};
  if (typeof prompt !== 'string' || !prompt || prompt.length > 60000) return res.status(400).json({ error: 'Bad prompt.' });
  const imgs = (Array.isArray(images) ? images : []).slice(0, 8).filter(s => typeof s === 'string' && /^[A-Za-z0-9+/=]+$/.test(s));
  const content = [...imgs.map(data => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } })), { type: 'text', text: prompt }];
  const ac = new AbortController();
  res.on('close', () => { if (!res.writableEnded) ac.abort(); });
  let r;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST', signal: ac.signal,
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.PIANO_MODEL || 'claude-opus-5-5', max_tokens: 16000, stream: true, messages: [{ role: 'user', content }] }),
    });
  } catch (_) { return res.status(502).json({ error: 'Could not reach the Claude API.' }); }
  if (!r.ok) return res.status(502).json({ error: `Claude API error ${r.status}: ${(await r.text()).slice(0, 300)}` });
  // relay text as it streams so the page shows progress and the connection never idles
  res.set({ 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-cache' });
  const dec = new TextDecoder(); let buf = '';
  try {
    for await (const chunk of r.body) {
      buf += dec.decode(chunk, { stream: true });
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith('data:')) continue;
        try { const ev = JSON.parse(line.slice(5)); if (ev.type === 'content_block_delta' && ev.delta?.type === 'text_delta') res.write(ev.delta.text); } catch (_) {}
      }
    }
  } catch (_) {}
  res.end();
});

module.exports = router;
