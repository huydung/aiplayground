// Shared by the browser and the server (tools/river.js), so both turn the same list of changes into the same data.
// The data keeps Poker God's shape (pt2_* keys) plus a few extra fields, so its history can be imported as it is.
(function (root) {
  const WINS = ['fair-win', 'lucky-win', 'won'], LOSSES = ['fair-lost', 'bad-beat', 'lost'];
  const isPlayed = h => !!h.played || !!h.isVPIP || WINS.includes(h.result) || LOSSES.includes(h.result);
  const isBad = h => h.playRating > 0 && h.playRating <= 2;
  // on the land: Good or Perfect wakes a lively spirit, Bad or Terrible a sad one; folded, OK and unrated hands are seeds
  const isSeed = h => !isPlayed(h) || !(isBad(h) || h.playRating >= 4);
  // Dave's numbers: a stack is 200. Lose more than 300 = winter, 51 to 300 = autumn, within 50 = spring, more = summer
  const seasonOf = pnl => pnl < -300 ? 4 : pnl < -50 ? 3 : pnl <= 50 ? 1 : 2;
  // one coin for every 50 won, one gravestone for every 100 lost
  const piecesOf = pnl => Math.floor(pnl > 0 ? pnl / 50 : -pnl / 100);
  const list = v => Array.isArray(v) ? v : [];

  // Every change is safe to apply twice.
  function apply(data, op) {
    const d = { ...data }, p = op.p || {};
    d.pt2_hands = list(d.pt2_hands); d.pt2_sessions = list(d.pt2_sessions); d.pt2_disc = list(d.pt2_disc);
    const patchSession = f => { d.pt2_sessions = d.pt2_sessions.map(s => s.id === p.sid ? f(s) : s); };
    const upsert = hs => hs.some(h => h.id === p.hand.id)
      ? hs.map(h => h.id === p.hand.id ? { ...h, ...p.hand, num: h.num } : h)
      : [...hs, { ...p.hand, num: hs.reduce((m, h) => Math.max(m, h.num || 0), 0) + 1 }];
    if (op.t === 'hand') {
      const old = d.pt2_sessions.find(s => list(s.hands).some(h => h.id === p.hand.id));
      if (old) { p.sid = old.id; patchSession(s => ({ ...s, hands: upsert(s.hands) })); }
      else { if (!d.pt2_hands.length) d.pt2_start = p.hand.ts; d.pt2_hands = upsert(d.pt2_hands); }
    } else if (op.t === 'unhand') {
      d.pt2_hands = d.pt2_hands.filter(h => h.id !== p.id);
    } else if (op.t === 'token') {
      d.pt2_disc = [...d.pt2_disc.filter(t => t.id !== p.token.id), p.token];
    } else if (op.t === 'untoken') {
      d.pt2_disc = d.pt2_disc.filter(t => t.id !== p.id);
    } else if (op.t === 'end') {
      const hs = d.pt2_hands;
      if (hs.length && !d.pt2_sessions.some(s => s.endOp === op.id)) {
        const ts = hs.map(h => h.ts || 0).filter(Boolean), first = Math.min(...ts), last = Math.max(...ts);
        const played = hs.filter(h => h.isVPIP).length;
        let id = d.pt2_start || first; while (d.pt2_sessions.some(s => s.id === id)) id++;
        d.pt2_sessions = [{ id, endOp: op.id, date: p.date, dateMs: first, firstTs: first, lastTs: last, hands: hs, totalHands: hs.length,
          vpip: Math.round(played / hs.length * 100), played, pnl: Number(p.pnl) || 0, mood: p.mood || null, note: p.note || null,
          discTokens: d.pt2_disc.length, tokens: d.pt2_disc }, ...d.pt2_sessions];
        d.pt2_hands = []; d.pt2_disc = []; d.pt2_start = p.at;
      }
    } else if (op.t === 'session') {
      patchSession(s => ({ ...s, ...p.patch, id: s.id, hands: s.hands }));
    } else if (op.t === 'import') { // server only: past sessions from Poker God, never replacing anything
      const have = new Set(d.pt2_sessions.map(s => s.id));
      d.pt2_sessions = [...d.pt2_sessions, ...p.sessions.filter(s => !have.has(s.id))].sort((a, b) => (b.dateMs || b.id) - (a.dateMs || a.id));
      if (!d.pt2_hands.length) d.pt2_hands = p.hands;
    } else if (op.t === 'set') {
      d.ri = { ...(d.ri || {}), ...p.patch };
    }
    return d;
  }
  const api = { WINS, LOSSES, TYPES: ['hand', 'unhand', 'token', 'untoken', 'end', 'session', 'set'], isPlayed, isBad, isSeed, seasonOf, piecesOf, apply };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rules = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
