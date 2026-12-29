// Faster human solver: planned cross, corner-edge pairs (F2L), then the 16 two-look formulas.
// Same step format as nextStep/solveSteps in cube.js. Checked in ../test.mjs.
import * as K from './cube.js';
import { OLL, PLL } from './algs.js';
const { apply, parse, colorOf, CORNERS, EDGES, POS } = K;

const c = (s, i) => colorOf(s[i]), centre = i => ((i / 9) | 0) * 9 + 4;
const home = (s, slot) => slot.every(i => c(s, i) === c(s, centre(i)));
const Ue = [1, 3, 5, 7], Uc = [0, 2, 6, 8];
const SLOTS = [[4, 8], [5, 9], [6, 10], [7, 11]].map(([co, ed]) => [CORNERS[co], EDGES[ed]]); // FR, FL, BL, BR
const paired = (s, k) => SLOTS[k].every(x => home(s, x));
const US = ['', 'U', "U'", 'U2'];
const topHome = (s, slots) => US.some(u => { const t = apply(s, u); return slots.every(x => home(t, x)); });

export const FSTAGES = 6; // cross, pairs, yellow cross, yellow top, corners, edges
export function fastStage(s) {
  if (!EDGES.slice(4, 8).every(e => home(s, e))) return 0;
  if (![0, 1, 2, 3].every(k => paired(s, k))) return 1;
  if (!Ue.every(i => c(s, i) === K.U)) return 2;
  if (!Uc.every(i => c(s, i) === K.U)) return 3;
  if (!topHome(s, CORNERS.slice(0, 4))) return 4;
  return K.isSolved(s) ? 6 : 5;
}

// Where a sticker position goes under each turn.
const GO = {};
const go = m => (GO[m] ||= (() => { const s = apply(K.SOLVED, [m]), to = []; s.forEach((from, i) => { to[from] = i; }); return to; })());

// ---------- cross: distance table over the four white edges (190,080 positions, built once) ----------
const TURNS = [...'DRLFUB'].flatMap(f => [f, f + "'", f + '2']);
const spots = EDGES.flat(), at24 = []; spots.forEach((p, i) => { at24[p] = i; });
const D_EDGES = [5, 4, 7, 6].map(i => EDGES[i]); // DF DR DB DL, white position first
let table, tturn;
function crossTable() {
  if (table) return;
  tturn = TURNS.map(m => spots.map(p => at24[go(m)[p]]));
  table = new Int8Array(24 ** 4).fill(-1);
  let list = [code(D_EDGES.map(e => at24[e[0]]))]; table[list[0]] = 0;
  for (let d = 1; list.length; d++) { const next = []; for (const x of list) for (const m of tturn) { const y = code([m[(x / 13824) | 0], m[((x / 576) | 0) % 24], m[((x / 24) | 0) % 24], m[x % 24]]); if (table[y] < 0) { table[y] = d; next.push(y); } } list = next; }
}
const code = a => ((a[0] * 24 + a[1]) * 24 + a[2]) * 24 + a[3];
/** Shortest cross for the current hold, never more than 8 turns. */
export function crossMoves(s) {
  crossTable();
  let a = D_EDGES.map(e => { const side = c(s, centre(e[1])); const id = EDGES.find(q => { const cs = q.map(i => c(s, i)); return cs.includes(K.D) && cs.includes(side); }); return at24[id.find(i => c(s, i) === K.D)]; });
  const out = [];
  while (table[code(a)]) { const k = tturn.findIndex(m => table[code(a.map(x => m[x]))] === table[code(a)] - 1); out.push(TURNS[k]); a = a.map(x => tturn[k][x]); }
  return out;
}

// ---------- pairs: cheapest chain of "open the slot, turn the top, close it" ----------
// Every trigger leaves the cross and the other slots alone, so only one corner and one edge need tracking.
const OPEN = [[['R', "R'"], ["F'", 'F']], [["L'", 'L'], ['F', "F'"]], [['L', "L'"]], [["R'", 'R']]];
const trig = OPEN.map(list => list.flatMap(([o, x]) => ['U', "U'", 'U2'].map(u => ({ moves: [o, u, x], cost: o[0] === 'F' ? 3.4 : 3 }))));
function pairMoves(s) { // the pair that belongs at front-right
  const [cs, es] = SLOTS[0], want = [c(s, 31), c(s, 22), c(s, 13)].sort().join();
  const co = CORNERS.find(x => x.map(i => c(s, i)).sort().join() === want), ed = EDGES.find(x => x.map(i => c(s, i)).sort().join() === [c(s, 22), c(s, 13)].sort().join());
  const start = [co.find(i => c(s, i) === K.D), ed.find(i => c(s, i) === c(s, 22))], goal = cs[0] + ',' + es[0];
  const free = [0, 1, 2, 3].filter(k => !paired(s, k)), dist = new Map([[start.join(), { cost: 0, moves: [], n: 0, p: start }]]), open = [dist.get(start.join())];
  while (open.length) {
    open.sort((a, b) => b.cost - a.cost); const x = open.pop();
    if (x.p.join() === goal) return x;
    if (dist.get(x.p.join()) !== x) continue;
    for (const u of US) for (const k of free) for (const q of trig[k]) {
      const mv = u ? [u, ...q.moves] : q.moves, p = x.p.map(i => mv.reduce((j, m) => go(m)[j], i)), cost = x.cost + (u ? 1 : 0) + q.cost + (k ? 0.6 : 0), key = p.join();
      if (!dist.has(key) || dist.get(key).cost > cost) { const y = { cost, moves: [...x.moves, ...mv], n: x.n + 1, p }; dist.set(key, y); open.push(y); }
    }
  }
}

/** Next step of the faster method, or null when solved. Needs yellow up. */
export function fastNext(s) {
  const stage = fastStage(s); if (stage === 6) return null;
  const step = (id, moves, pieces, extra) => ({ stage, id, moves, pieces, ...extra });
  const topIds = list => list.flatMap(x => x.map(i => s[i]));
  if (stage === 0) return step('fx-cross', crossMoves(s), EDGES.filter(e => e.some(i => c(s, i) === K.D)).flatMap(e => e.map(i => s[i])));
  if (stage === 1) {
    let best = null;
    for (const y of ['', 'y', "y'", 'y2']) { const t = apply(s, y); if (paired(t, 0)) continue; const r = pairMoves(t), cost = r.cost + (y ? 0.8 : 0); if (!best || cost < best.cost) best = { ...r, cost, y, t }; }
    const { t } = best;
    const col = [c(t, 31), c(t, 22), c(t, 13)].sort().join(), co = CORNERS.find(x => x.map(i => c(t, i)).sort().join() === col), ed = EDGES.find(x => x.map(i => c(t, i)).sort().join() === [c(t, 22), c(t, 13)].sort().join());
    const onTop = x => POS[x[0]].p[1] === 1;
    const id = !onTop(co) || !onTop(ed) ? 'fx-free' : best.n === 1 ? 'fx-insert' : 'fx-build';
    return step(id, [...(best.y ? [best.y] : []), ...best.moves], [...co, ...ed].map(i => t[i]));
  }
  // last layer: try each formula from each angle of the top, keep the shortest
  const pick = (list, ok) => { let best = null; for (const a of list) for (const u of US) { const mv = [...(u ? [u] : []), ...parse(a.alg)]; if ((!best || mv.length < best.mv.length) && ok(apply(s, mv))) best = { mv, a }; } return best; };
  const tops = [...EDGES.slice(0, 4), ...CORNERS.slice(0, 4)];
  if (stage === 5) {
    const auf = US.find(u => K.isSolved(apply(s, u))); if (auf) return step('fx-auf', [auf], topIds(tops));
    const b = pick(PLL.slice(2), t => US.some(u => K.isSolved(apply(t, u)))), u = US.find(u => K.isSolved(apply(apply(s, b.mv), u)));
    return step('fx-pll2', u ? [...b.mv, u] : b.mv, topIds(EDGES.slice(0, 4)), { name: b.a.name });
  }
  const [list, id, look] = [[OLL.slice(0, 3), 'fx-oll1', EDGES], [OLL.slice(3), 'fx-oll2', CORNERS], [PLL.slice(0, 2), 'fx-pll1', CORNERS]][stage - 2];
  const b = pick(list, t => fastStage(t) > stage);
  return step(id, b.mv, topIds(look.slice(0, 4)), { name: b.a.name });
}
export function fastSteps(s) {
  const steps = [], up = K.uprightHold(s);
  if (up.length) { steps.push({ stage: 0, id: 'hold', moves: up, pieces: [], from: s }); s = apply(s, up); }
  for (let st; (st = fastNext(s)); s = apply(s, st.moves)) { st.from = s; steps.push(st); if (steps.length > 20) throw new Error('fast solver did not finish'); }
  return steps;
}
/** Turns as competitors count them: whole-cube rotations are free. */
export const turnCount = steps => steps.reduce((n, s) => n + s.moves.filter(m => !'xyz'.includes(m[0])).length, 0);
/** A random cube standing exactly at stage n of the faster method. */
export function fastPractice(n, rnd = Math.random) {
  for (;;) { let s = K.randomState(rnd); while (fastStage(s) < n) s = apply(s, fastNext(s).moves); if (fastStage(s) === n) return s; }
}
export const pairsDone = s => [0, 1, 2, 3].filter(k => paired(s, k)).length;
