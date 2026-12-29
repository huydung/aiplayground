// Run: node projects/rubik/test.mjs
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import * as K from './js/cube.js';

for (const m of Object.keys(K.MOVES)) assert.deepEqual(K.apply(K.SOLVED, [m, m, m, m]), K.SOLVED, m);
for (const [alg, n] of [["R U R' U'", 6], ["R U R' U R U2 R'", 6], ["R' D' R D", 6], ["R U", 105]])
  { let s = K.SOLVED, k = 0; do { s = K.apply(s, alg); k++; } while (!K.isSolved(s)); assert.equal(k, n, alg); }

// The model must agree with an independent implementation (cubejs).
const Cube = createRequire(import.meta.url)('./vendor/cubejs/cube.js');
for (let i = 0; i < 300; i++) { const m = K.randomMoves(25); assert.equal(K.toKociemba(K.apply(K.SOLVED, m)), new Cube().move(m.join(' ')).asString()); }

let total = 0, max = 0, ids = {}; const N = 2000;
for (let i = 0; i < N; i++) {
  const s = K.randomState();
  assert.deepEqual(K.fromColors(K.colors(s)).state, s);
  const hold = ['', 'x', 'z y', "x' y", 'x2 y'][i % 5], h = K.apply(s, hold);
  assert.deepEqual(K.fromColors(K.colors(h)).state, h);
  let t = h, n = 0, stage = 0;
  for (const st of K.solveSteps(h)) { assert(st.stage >= stage); stage = st.stage; t = K.apply(t, st.moves); n += st.moves.length; ids[st.id] = (ids[st.id] || 0) + 1; }
  assert(K.isSolved(t)); total += n; max = Math.max(max, n);
}
// White cross: every lift is one of the five taught cases, adds a petal (sometimes a lucky second) and never loses one.
{ const petals = s => [1, 3, 5, 7].filter(i => K.colorOf(s[i]) === K.D).length, hit = {};
  for (let i = 0; i < 500; i++) for (let s = K.randomState(), st; K.stageOf(s) === 0 && (st = K.nextStep(s)).id !== 'petal-drop';) {
    const q = K.apply(s, st.moves), core = st.moves.filter(m => !/^[yU]/.test(m)).join(' ');
    assert.equal(core, K.PETALS.find(k => k.id === st.id).alg); assert(petals(q) > petals(s)); hit[st.id] = 1; s = q; }
  assert.equal(Object.keys(hit).length, 5); }
console.log('solved', N, 'avg moves', total / N, 'max', max, ids);
for (let n = 0; n < 7; n++) for (let i = 0; i < 50; i++) assert.equal(K.stageOf(K.practiceState(n)), n);

// Impossible cubes are refused with the right reason.
const swap = (a, b) => { const s = K.colors(K.SOLVED); [s[a], s[b]] = [s[b], s[a]]; return K.fromColors(s).error; };
assert.equal(swap(...K.EDGES[1]), 'flip');
{ const s = K.colors(K.SOLVED), [a, b, d] = K.CORNERS[0]; [s[a], s[b], s[d]] = [s[b], s[d], s[a]]; assert.equal(K.fromColors(s).error, 'twist'); }
{ const s = K.colors(K.SOLVED); K.EDGES[0].forEach((p, k) => { const q = K.EDGES[1][k]; [s[p], s[q]] = [s[q], s[p]]; }); assert.equal(K.fromColors(s).error, 'swap'); }

let unique = 0;
for (let i = 0; i < 20; i++) {
  const s = K.randomState(), c = K.colors(s);
  const spun = [0, 1, 2, 3, 4, 5].flatMap(f => K.spinFace(c.slice(f * 9, f * 9 + 9), Math.floor(Math.random() * 4)));
  const t0 = performance.now(), fixes = K.fixFaceRotations(spun);
  if (!i) console.log('rotation fix ms', performance.now() - t0);
  assert(fixes.some(f => f.join() === c.join())); if (fixes.length === 1) unique++;
}
console.log('rotation fix unique', unique, '/ 20');
// Colour reading: noisy, unevenly lit photos taken in the app's order.
const { classify } = await import('./js/scan.js');
const RGB = [[235, 210, 30], [245, 115, 30], [20, 160, 80], [225, 228, 232], [190, 25, 45], [20, 75, 185]];
let good = 0; const T = 300;
for (let i = 0; i < T; i++) {
  const c = K.colors(K.randomState()), warm = [1 + Math.random() * 0.12, 1, 1 - Math.random() * 0.25], order = [2, 1, 5, 4, 0, 3];
  const photos = order.map(f => { const lum = 0.6 + Math.random() * 0.4; return c.slice(f * 9, f * 9 + 9).map((q, k) => RGB[q].map((v, a) => Math.max(0, Math.min(255, v * lum * warm[a] * (0.9 + 0.025 * k) + (Math.random() - 0.5) * 14)))); });
  if (classify(photos).colors?.join() === c.join()) good++;
}
// The short solver gets the same cube we do.
createRequire(import.meta.url)('./vendor/cubejs/solve.js'); Cube.initSolver();
for (let i = 0; i < 20; i++) { const s = K.randomState(), m = K.parse(Cube.fromString(K.toKociemba(s)).solve()); assert(m.length <= 22 && K.isSolved(K.apply(s, m))); }
console.log('colour reading', good, '/', T); assert(good / T > 0.95);

// Every formula in the practice gym really is the case it claims to be.
const { OLL, PLL, PATTERNS } = await import('./js/algs.js');
const f2l = s => K.CORNERS.slice(4).concat(K.EDGES.slice(4)).every(sl => sl.every(i => s[i] === i));
const seen = new Set();
for (const a of [...OLL, ...PLL]) {
  const s = K.apply(K.SOLVED, K.invert(a.alg)), c = K.colors(s);
  assert(f2l(s), a.id); const up = c.slice(0, 9);
  if (a.kind === 'corners') assert([1, 3, 5, 7].every(i => up[i] === 0) && up.some(x => x), a.id);
  if (a.kind === 'edges') assert([1, 3, 5, 7].some(i => up[i] !== 0), a.id);
  if (PLL.includes(a)) assert(up.every(x => x === 0) && !K.isSolved(s), a.id);
  // the same case in another hold would be a duplicate
  const key = PLL.includes(a) ? c.join('') : ['', 'y', 'y2', "y'"].map(y => K.colors(K.apply(s, y)).map((x, i) => (K.POS[i].p[1] === 1 ? +(x === 0) : '')).join('')).sort()[0];
  assert(!seen.has(key), 'duplicate ' + a.id); seen.add(key);
}
for (const p of PATTERNS) assert(!K.isSolved(K.apply(K.SOLVED, p.alg)), p.id);
const sf = K.apply(K.SOLVED, PATTERNS.find(p => p.id === 'superflip').alg);
assert(K.EDGES.every(([a, b]) => sf[a] === b) && K.CORNERS.flat().every(i => sf[i] === i), 'superflip');
// Faster method: solves everything, in order, with the cross never above 8 turns.
const Q = await import('./js/fast.js');
let ft = 0, fm = 0, bt = 0, cm = 0, ct = 0, stageSum = [0, 0, 0, 0, 0, 0]; const FN = 400, fid = {};
for (let i = 0; i < FN; i++) {
  const s = K.apply(K.randomState(), ['', 'x', 'z y'][i % 3]); let t = s, last = 0; const steps = Q.fastSteps(s);
  for (const st of steps) { assert(st.stage >= last); last = st.stage; t = K.apply(t, st.moves); const n = Q.turnCount([st]); stageSum[st.stage] += n; fid[st.id] = (fid[st.id] || 0) + 1; if (st.id === 'fx-cross') { ct += n; cm = Math.max(cm, n); } }
  assert(K.isSolved(t)); const n = Q.turnCount(steps); ft += n; fm = Math.max(fm, n); bt += Q.turnCount(K.solveSteps(s));
}
assert(cm <= 8);
console.log('faster method avg', ft / FN, 'max', fm, 'beginner', bt / FN, 'cross avg', ct / FN, 'max', cm, 'per stage', stageSum.map(x => +(x / FN).toFixed(1)), fid);
console.log('ok');
