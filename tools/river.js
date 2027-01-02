// River Isles: one player, one password, plain text files on the volume (DATA_DIR/river).
//   changes.jsonl                         every change ever made, one JSON per line, only ever added to: the source of truth
//   hands.csv sessions.csv tokens.csv players.csv   the same data as readable tables, rewritten after changes
//   auth.json                             bcrypt hash of the password and the signing secret (never backed up)
//   backup.json                           when the last backup worked, how much of changes.jsonl it holds, and the last failure
// Backup: the files are copied to a PRIVATE GitHub repo when a session ends and after any change made outside a session.
// A failed one is tried again when the app is opened, or with the button (POST /api/river/backup). Env: GITHUB_TOKEN, RIVER_BACKUP_REPO (owner/repo), RIVER_BACKUP_DIR (default river-isles).
const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { getDb } = require('../db');
const poker = require('./poker');
const Rules = require('../projects/river-isles/rules.js');
const router = express.Router();

const ROOT = path.join(process.env.DATA_DIR || path.join(__dirname, '..', 'data'), 'river');
const file = n => path.join(ROOT, n), AUTH = file('auth.json'), LOG = file('changes.jsonl'), BACKUP = file('backup.json');
const CSVS = ['hands.csv', 'sessions.csv', 'tokens.csv', 'players.csv'];
fs.mkdirSync(ROOT, { recursive: true });
const writeSafe = (f, text) => { fs.writeFileSync(f + '.tmp', text); fs.renameSync(f + '.tmp', f); };

/* ---------- data ---------- */
let data = {}, seq = 0;
const seen = new Set();
const take = op => { data = Rules.apply(data, op); seen.add(op.id); seq++; };
if (fs.existsSync(LOG)) {
  const text = fs.readFileSync(LOG, 'utf8');
  for (const line of text.split('\n')) if (line) { try { take(JSON.parse(line)); } catch (_) { console.error('river: skipped a broken line in changes.jsonl'); } }
  if (text && !text.endsWith('\n')) fs.appendFileSync(LOG, '\n'); // a crash cut the last line short
}
function record(ops) {
  const fresh = ops.filter((o, i) => !seen.has(o.id) && ops.findIndex(x => x.id === o.id) === i);
  if (!fresh.length) return;
  // On disk before the phone is told "saved"
  const fd = fs.openSync(LOG, 'a');
  try { fs.writeSync(fd, fresh.map(o => JSON.stringify({ ...o, at: new Date().toISOString() }) + '\n').join('')); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  fresh.forEach(take);
  clearTimeout(record.t); record.t = setTimeout(writeTables, 800);
}
const cell = v => { const s = v == null ? '' : String(v); return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const table = rows => '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\n') + '\n';
const card = c => c ? c.rank + c.suit : '', iso = t => t ? new Date(t).toISOString() : '';
function writeTables() {
  try {
    const list = v => Array.isArray(v) ? v : [], all = [{ id: '', hands: list(data.pt2_hands), tokens: list(data.pt2_disc) }, ...list(data.pt2_sessions)], S = ['preflop', 'flop', 'turn', 'river'];
    writeSafe(file('hands.csv'), table([['session_id', 'hand_id', 'hand', 'time', 'card1', 'card2', 'exact_suits', 'position', 'stack', 'board', ...S.flatMap(s => [s + '_chips', s + '_raised_last', s + '_folded']), 'chips_in', 'played', 'vpip', 'result', 'decision_1_to_5', 'miracle', 'opponents', 'note', 'land_spot', 'spirit_choice', ...S.map(s => s + '_actions')],
      ...all.flatMap(s => list(s.hands).map(h => [s.id, h.id, h.num, iso(h.ts), card(h.card1), card(h.card2), h.exact === false ? 'no' : 'yes', h.position, h.stack, list(h.board).filter(Boolean).map(card).join(' '), ...S.flatMap(k => [h.bets?.[k]?.amount || 0, h.bets?.[k]?.aggressor ? 'yes' : '', h.bets?.[k]?.folded ? 'yes' : '']), h.total, Rules.isPlayed(h) ? 'yes' : '', h.isVPIP ? 'yes' : '', h.result, h.playRating, h.isMiracle ? 'yes' : '', list(h.vs).join('; '), h.note, h.cell, h.pick, ...S.map(k => list(h.acts?.[k]).map(x => x.a + (x.n ? ' ' + x.n : '')).join(' > '))]))]));
    writeSafe(file('sessions.csv'), table([['session_id', 'start', 'end', 'hands', 'played', 'vpip_percent', 'result', 'season', 'feeling', 'tokens', 'note'],
      ...list(data.pt2_sessions).map(s => [s.id, iso(s.firstTs), iso(s.lastTs), list(s.hands).length, s.played, s.vpip, s.pnl, ['', 'spring', 'summer', 'autumn', 'winter'][Rules.seasonOf(Number(s.pnl) || 0)], s.mood, s.discTokens, s.note])]));
    writeSafe(file('tokens.csv'), table([['session_id', 'time', 'hand', 'reason', 'note'], ...all.flatMap(s => list(s.tokens).map(t => [s.id, iso(t.ts), t.handNum, t.reason, t.note]))]));
    writeSafe(file('players.csv'), table([['player_id', 'name', 'at_the_table'], ...list(data.ri?.players).map(p => [p.id, p.name, p.here ? 'yes' : ''])]));
  } catch (e) { console.error('river: could not write tables:', e.message); }
}
if (seq) writeTables();

/* ---------- password ---------- */
const auth = () => { try { return JSON.parse(fs.readFileSync(AUTH, 'utf8')); } catch (_) { return null; } };
const sign = (a, exp) => crypto.createHmac('sha256', a.secret).update('river.' + exp).digest('hex');
const tokenOf = a => { const exp = Date.now() + 365 * 864e5; return exp + '.' + sign(a, exp); };
function gate(req, res, next) {
  const a = auth(), [exp, mac] = String(req.get('x-river-token') || '').split('.');
  if (a && +exp > Date.now() && mac) { const good = Buffer.from(sign(a, exp)), got = Buffer.from(mac); if (good.length === got.length && crypto.timingSafeEqual(good, got)) return next(); }
  res.status(401).json({ error: 'Enter your password.' });
}
router.get('/status', (req, res) => res.json({ set: !!auth() }));
router.post('/setup', async (req, res) => {
  const pw = String(req.body?.password || '');
  if (auth()) return res.status(409).json({ error: 'A password is already set.' });
  if (pw.length < 6) return res.status(400).json({ error: 'Use at least 6 characters.' });
  const a = { hash: await bcrypt.hash(pw, 10), secret: crypto.randomBytes(32).toString('hex') };
  try { fs.writeFileSync(AUTH, JSON.stringify(a), { flag: 'wx', mode: 0o600 }); } catch (_) { return res.status(409).json({ error: 'A password is already set.' }); }
  res.json({ token: tokenOf(a) });
});
let fails = 0, lockUntil = 0;
router.post('/login', async (req, res) => {
  const a = auth();
  if (!a) return res.status(400).json({ error: 'No password set yet.' });
  if (Date.now() < lockUntil) return res.status(429).json({ error: 'Too many tries. Wait a minute.' });
  if (!(await bcrypt.compare(String(req.body?.password || ''), a.hash))) {
    if (++fails >= 5) { fails = 0; lockUntil = Date.now() + 60e3; }
    return res.status(401).json({ error: 'Wrong password.' });
  }
  fails = 0; res.json({ token: tokenOf(a) });
});

/* ---------- reading and saving ---------- */
router.get('/state', gate, (req, res) => { if (!fail || Date.now() - fail.at > 60e3) autoBackup(); res.json({ data, rev: seq, backup: backupStatus() }); });
router.get('/file/:name', gate, (req, res) => {
  if (![...CSVS, 'changes.jsonl'].includes(req.params.name) || !fs.existsSync(file(req.params.name))) return res.status(404).json({ error: 'Not found' });
  res.download(path.resolve(file(req.params.name)));
});
// { ops: [{ id, t, p }] } — safe to send again after a lost reply
router.post('/ops', gate, (req, res) => {
  const ops = req.body?.ops;
  if (!Array.isArray(ops) || !ops.length || ops.length > 100 ||
      ops.some(o => typeof o?.id !== 'string' || !o.id || o.id.length > 60 || !Rules.TYPES.includes(o.t) || typeof o.p !== 'object' || !o.p ||
        (o.t === 'hand' && !(o.p.hand && Number.isFinite(o.p.hand.id))) || (o.t === 'token' && !o.p.token?.id)))
    return res.status(400).json({ error: 'Invalid changes' });
  const base = seq;
  record(ops.map(({ id, t, p }) => ({ id, t, p })));
  if (seq > base) autoBackup(ops.some(o => o.t === 'end') ? 0 : 5000);
  res.json({ ok: true, base, rev: seq, backup: backupStatus() });
});
// Copies past sessions from a Poker God account. Needs that account's token too. Poker God's own data is only read.
router.post('/import', gate, (req, res, next) => { poker.initSchema(getDb('poker')); next(); }, poker.requireAuth, (req, res) => {
  const row = getDb('poker').prepare('SELECT data FROM user_data WHERE user_id = ?').get(req.user.id), d = row ? JSON.parse(row.data) : {};
  const before = (data.pt2_sessions || []).length;
  record([{ id: 'import-' + Date.now(), t: 'import', p: { sessions: Array.isArray(d.pt2_sessions) ? d.pt2_sessions : [], hands: Array.isArray(d.pt2_hands) ? d.pt2_hands : [] } }]);
  autoBackup();
  res.json({ ok: true, sessions: data.pt2_sessions.length - before });
});

/* ---------- backup to GitHub ---------- */
async function gh(method, url, body) {
  const r = await fetch((process.env.GITHUB_API_URL || 'https://api.github.com') + '/repos/' + url, { method, signal: AbortSignal.timeout(20000), headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}`, accept: 'application/vnd.github+json', 'user-agent': 'hdi-river', 'content-type': 'application/json' }, body: body && JSON.stringify(body) }).catch(() => { throw new Error('GitHub did not answer'); });
  return { status: r.status, json: await r.json().catch(() => null) };
}
// good: the last backup that worked, rev = how many changes it holds. fail: the last try, if it did not work
let { good = null, fail = null } = (() => { try { return JSON.parse(fs.readFileSync(BACKUP, 'utf8')); } catch (_) { return {}; } })();
let running = null, timer = null;
const waiting = () => Math.max(0, seq - (good?.rev || 0));
const backupStatus = () => ({ at: good?.at || null, waiting: waiting(), busy: !!(running || timer), error: fail?.error || null, failedAt: fail?.at || null });
function backup() {
  clearTimeout(timer); timer = null;
  const rev = seq; // changes that arrive while it runs count as waiting
  return running ||= doBackup()
    .then(r => { good = { at: Date.now(), rev }; fail = null; return r; }, e => { console.error('river backup:', e.message); fail = { at: Date.now(), error: e.message }; throw e; })
    .finally(() => { running = null; try { writeSafe(BACKUP, JSON.stringify({ good, fail })); } catch (e) { console.error('river: could not write backup.json:', e.message); } });
}
// During a session the hands wait for its end. One left open for 3 hours no longer counts as running.
const playing = () => (data.pt2_hands || []).some(h => Date.now() - (h.ts || 0) < 3 * 3600e3);
function autoBackup(delay = 0) {
  if (!waiting() || playing()) return;
  clearTimeout(timer);
  timer = setTimeout(async () => {
    timer = null;
    if (running) await running.catch(() => {});
    if (waiting()) backup().catch(() => {});
  }, delay);
}
async function doBackup() {
  const repo = process.env.RIVER_BACKUP_REPO, dir = process.env.RIVER_BACKUP_DIR || 'river-isles';
  if (!repo || !process.env.GITHUB_TOKEN) throw new Error('backup is not set up');
  const info = await gh('GET', repo);
  if (info.status !== 200) throw new Error(`cannot open the backup repo (${info.status})`);
  if (info.json.private !== true) throw new Error('the backup repo is not private, so nothing was sent');
  if (!seq) return { files: 0, note: 'no data yet' };
  writeTables();
  const there = await gh('GET', `${repo}/contents/${dir}`);
  if (there.status !== 200 && there.status !== 404) throw new Error(`cannot read the backup folder (${there.status})`);
  const shas = Object.fromEntries((Array.isArray(there.json) ? there.json : []).map(f => [f.name, f.sha]));
  let files = 0;
  for (const n of ['changes.jsonl', ...CSVS]) {
    const buf = fs.readFileSync(file(n)), sha = crypto.createHash('sha1').update(`blob ${buf.length}\0`).update(buf).digest('hex');
    if (shas[n] === sha) continue; // unchanged
    const r = await gh('PUT', `${repo}/contents/${dir}/${n}`, { message: `River Isles backup: ${n} [skip ci]`, content: buf.toString('base64'), ...(shas[n] && { sha: shas[n] }) });
    if (r.status !== 200 && r.status !== 201) throw new Error(`could not save ${n} (${r.status})`);
    files++;
  }
  return { files };
}
router.get('/backup', gate, (req, res) => res.json(backupStatus()));
router.post('/backup', gate, async (req, res) => {
  try { const r = await backup(); res.json({ ok: true, ...r, backup: backupStatus() }); } catch (e) { res.status(502).json({ ok: false, error: e.message, backup: backupStatus() }); }
});

module.exports = router;
