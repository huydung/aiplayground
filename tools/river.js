// River Isles: saves to the same account and data as Poker God, one small change at a time.
// Every change is written to an append-only journal first, so no hand can be lost by a later overwrite.
const express = require('express');
const { getDb } = require('../db');
const poker = require('./poker');
const Rules = require('../projects/river-isles/rules.js');
const router = express.Router();

router.use((req, res, next) => {
  poker.initSchema(getDb('poker'));
  // Same file as the poker data, so a change and its journal line are saved together or not at all
  getDb('poker').exec(`
    CREATE TABLE IF NOT EXISTS river_ops (
      seq INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      op_id TEXT NOT NULL,
      op TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, op_id)
    );
    CREATE TABLE IF NOT EXISTS river_backups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      day TEXT NOT NULL,
      seq INTEGER NOT NULL,
      data TEXT NOT NULL,
      UNIQUE(user_id, day)
    );`);
  next();
});
router.use(poker.requireAuth);

const load = id => {
  const row = getDb('poker').prepare('SELECT data, rev FROM user_data WHERE user_id = ?').get(id);
  return { data: row ? JSON.parse(row.data) : {}, rev: row ? row.rev : 0 };
};

router.get('/state', (req, res) => res.json(load(req.user.id)));

// POST /api/river/ops { ops: [{ id, t, p }] } — safe to send again after a lost reply
router.post('/ops', (req, res) => {
  const ops = req.body?.ops;
  if (!Array.isArray(ops) || !ops.length || ops.length > 100 ||
      ops.some(o => typeof o?.id !== 'string' || !o.id || o.id.length > 60 || !Rules.TYPES.includes(o.t) || typeof o.p !== 'object' || !o.p ||
        (o.t === 'hand' && !(o.p.hand && Number.isFinite(o.p.hand.id))) || (o.t === 'token' && !o.p.token?.id)))
    return res.status(400).json({ error: 'Invalid changes' });
  const db = getDb('poker'), uid = req.user.id;
  if (!db.prepare('SELECT 1 FROM users WHERE id = ?').get(uid)) return res.status(401).json({ error: 'Unknown user' });
  const out = db.transaction(() => {
    let { data, rev } = load(uid);
    const day = new Date().toISOString().slice(0, 10), base = rev;
    // One full copy per day, taken before that day's first change; the journal continues from there
    const seq = db.prepare('SELECT COALESCE(MAX(seq), 0) s FROM river_ops WHERE user_id = ?').get(uid).s;
    db.prepare('INSERT OR IGNORE INTO river_backups (user_id, day, seq, data) VALUES (?, ?, ?, ?)').run(uid, day, seq, JSON.stringify(data));
    let n = 0;
    for (const op of ops) {
      const added = db.prepare('INSERT OR IGNORE INTO river_ops (user_id, op_id, op) VALUES (?, ?, ?)').run(uid, op.id, JSON.stringify(op));
      if (added.changes) { data = Rules.apply(data, op); n++; }
    }
    if (n) {
      rev = base + 1;
      db.prepare(`INSERT INTO user_data (user_id, data, rev) VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET data = excluded.data, rev = excluded.rev, updated_at = CURRENT_TIMESTAMP`).run(uid, JSON.stringify(data), rev);
    }
    return { base, rev };
  })();
  res.json({ ok: true, ...out });
});

module.exports = router;
