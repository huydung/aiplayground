// Cube model + beginner-method solver. Pure logic, no DOM: also imported by ../test.mjs.
//
// A state is an array of 54 sticker ids, indexed by position. Positions follow the usual facelet
// order U R F D L B (9 each, read left-to-right, top-to-bottom as you look at that face).
// Sticker id n was at position n when solved, so its colour is floor(n / 9).
// Colours: U yellow, R orange, F green, D white, L red, B blue. The whole course holds yellow up.

export const FACES = 'URFDLB';
export const SOLVED = Array.from({ length: 54 }, (_, i) => i);
export const colorOf = id => (id / 9) | 0;
export const U = 0, R = 1, F = 2, D = 3, L = 4, B = 5;

const rowcol = {
  U: (r, c) => [c - 1, 1, r - 1], R: (r, c) => [1, 1 - r, 1 - c], F: (r, c) => [c - 1, 1 - r, 1],
  D: (r, c) => [c - 1, -1, 1 - r], L: (r, c) => [-1, 1 - r, c - 1], B: (r, c) => [1 - c, 1 - r, -1],
};
const NORMAL = { U: [0, 1, 0], R: [1, 0, 0], F: [0, 0, 1], D: [0, -1, 0], L: [-1, 0, 0], B: [0, 0, -1] };
/** Geometry of each position: cubie coordinates and outward normal. */
export const POS = [...FACES].flatMap(f => [0, 1, 2].flatMap(r => [0, 1, 2].map(c => ({ p: rowcol[f](r, c), n: NORMAL[f] }))));
const keyOf = (p, n) => p.join() + '|' + n.join();
const INDEX = Object.fromEntries(POS.map((s, i) => [keyOf(s.p, s.n), i]));

// base move -> axis (0 x, 1 y, 2 z), layers turned, direction of a clockwise quarter turn (right-hand sign)
const ALL = [-1, 0, 1];
export const MOVES = {
  R: [0, [1], -1], L: [0, [-1], 1], U: [1, [1], -1], D: [1, [-1], 1], F: [2, [1], -1], B: [2, [-1], 1],
  M: [0, [0], 1], E: [1, [0], 1], S: [2, [0], -1],
  r: [0, [0, 1], -1], l: [0, [-1, 0], 1], u: [1, [0, 1], -1], d: [1, [-1, 0], 1], f: [2, [0, 1], -1], b: [2, [-1, 0], 1],
  x: [0, ALL, -1], y: [1, ALL, -1], z: [2, ALL, -1],
};
const rot = (v, axis, s) => {
  const [x, y, z] = v;
  const q = axis === 0 ? [x, -s * z, s * y] : axis === 1 ? [s * z, y, -s * x] : [-s * y, s * x, z];
  return q.map(n => n + 0); // -0 -> 0
};
const PERM = {};
for (const [m, [axis, layers, s]] of Object.entries(MOVES)) {
  const perm = POS.map((_, i) => i); // perm[to] = from
  POS.forEach(({ p, n }, i) => { if (layers.includes(p[axis])) perm[INDEX[keyOf(rot(p, axis, s), rot(n, axis, s))]] = i; });
  PERM[m] = perm;
}

export const parse = alg => (alg.match(/[RLUDFBMESrludfbxyz](?:2'?|')?/g) || []).map(m => m.replace("2'", '2'));
export const turns = m => (m[1] === '2' ? 2 : m[1] === "'" ? 3 : 1);
export const withTurns = (base, n) => { n = ((n % 4) + 4) % 4; return n ? base + ['', '', '2', "'"][n] : null; };
export const invertMove = m => withTurns(m[0], 4 - turns(m));
export const invert = alg => (Array.isArray(alg) ? alg : parse(alg)).slice().reverse().map(invertMove);
export function apply(state, alg) {
  for (const m of Array.isArray(alg) ? alg : parse(alg)) {
    const p = PERM[m[0]];
    for (let k = turns(m); k--;) state = p.map(from => state[from]);
  }
  return state;
}
/** Merge neighbouring turns of the same face: U U -> U2, U U' -> nothing. */
export function simplify(moves) {
  const out = [];
  for (const m of moves) {
    const last = out[out.length - 1];
    if (last && last[0] === m[0]) { out.pop(); const j = withTurns(m[0], turns(last) + turns(m)); if (j) out.push(j); } else out.push(m);
  }
  return out;
}

export const colors = s => s.map(colorOf);
export const isSolved = s => [0, 1, 2, 3, 4, 5].every(f => { for (let i = 1; i < 9; i++) if (colorOf(s[f * 9 + i]) !== colorOf(s[f * 9])) return false; return true; });

// ---------- pieces ----------
// Position triples/pairs, each starting with its U/D (or F/B) sticker, clockwise around the corner.
const cubieIdx = {};
POS.forEach(({ p }, i) => (cubieIdx[p.join()] ||= []).push(i));
export const at = (pos, face) => cubieIdx[pos.join()].find(i => ((i / 9) | 0) === FACES.indexOf(face));
/** All sticker positions of the piece sitting at this position. */
export const mates = i => cubieIdx[POS[i].p.join()];
const spot = name => { // 'UFR' -> positions in the order the letters are given
  const p = [0, 1, 2].map(a => [...name].reduce((s, f) => s + NORMAL[f][a], 0));
  return [...name].map(f => at(p, f));
};
export const CORNERS = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'].map(spot);
export const EDGES = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'].map(spot);

const HOLDS = ['', 'x', 'x2', "x'", 'z', "z'"].flatMap(a => ['', 'y', 'y2', "y'"].map(b => a + ' ' + b)); // all 24 ways to hold a cube
/** The same cube, held with yellow on top and green in front. */
export const standardHold = s => { for (const h of HOLDS) { const t = apply(s, h); if (colorOf(t[4]) === U && colorOf(t[22]) === F) return t; } };

/** Turn 54 colours (0-5, by position) into a state, or explain why no real cube looks like that. */
export function fromColors(col) {
  const count = [0, 0, 0, 0, 0, 0];
  col.forEach(c => count[c]++);
  if (count.some(n => n !== 9)) return { error: 'count', count };
  if (new Set([4, 13, 22, 31, 40, 49].map(i => col[i])).size !== 6) return { error: 'centres' };
  // Re-hold the cube so yellow is up and green in front, solve identity there, then undo the re-hold.
  const st = Array(54).fill(-1);
  for (const c of [4, 13, 22, 31, 40, 49]) st[c] = col[c] * 9 + 4;
  const hold = HOLDS.find(h => { const t = apply(st, h); return [0, 1, 2, 3, 4, 5].every(f => t[f * 9 + 4] === f * 9 + 4); });
  if (hold === undefined) return { error: 'centres' };
  const c = apply(col, hold), s = c.map(() => -1);
  for (let f = 0; f < 6; f++) s[f * 9 + 4] = f * 9 + 4;
  const place = (slots) => {
    const perm = [], ori = [];
    for (const slot of slots) {
      const n = slot.length;
      let hit = null;
      slots.forEach((home, h) => { for (let o = 0; o < n; o++) if (home.every((id, k) => colorOf(id) === c[slot[(k + o) % n]])) hit = [h, o]; });
      if (!hit) return { error: 'piece', at: slot };
      if (perm.includes(hit[0])) return { error: 'twin', at: slot };
      perm.push(hit[0]); ori.push(hit[1]);
      slots[hit[0]].forEach((id, k) => { s[slot[(k + hit[1]) % n]] = id; });
    }
    return { perm, twist: ori.reduce((a, b) => a + b, 0) };
  };
  const co = place(CORNERS); const ed = place(EDGES);
  const back = i => { const probe = Array(54).fill(0); probe[i] = 1; return apply(probe, invert(hold)).indexOf(1); };
  for (const r of [co, ed]) if (r.error) return { error: r.error, at: r.at.map(back) };
  if (co.twist % 3) return { error: 'twist' };
  if (ed.twist % 2) return { error: 'flip' };
  const parity = p => { let n = 0; p.forEach((a, i) => p.slice(i + 1).forEach(b => { if (a > b) n++; })); return n % 2; };
  if (parity(co.perm) !== parity(ed.perm)) return { error: 'swap' };
  return { state: apply(s, invert(hold)) };
}

/** Rotate one scanned face (9 colours) clockwise k quarter turns. */
export const spinFace = (nine, k) => { for (; k > 0; k--) nine = [6, 3, 0, 7, 4, 1, 8, 5, 2].map(i => nine[i]); return nine; };
/** Every valid cube reachable by re-rotating the six scanned photos. Distinct cubes only. */
export function fixFaceRotations(col) {
  const faces = [0, 1, 2, 3, 4, 5].map(f => [0, 1, 2, 3].map(k => spinFace(col.slice(f * 9, f * 9 + 9), k)));
  const seen = new Map();
  // ponytail: tries all 4096 combinations; ~100 ms on a phone, fine for a one-off
  for (let n = 0; n < 4096; n++) {
    const c = faces.flatMap((f, i) => f[(n >> (2 * i)) & 3]);
    const key = c.join('');
    if (seen.has(key)) continue;
    const r = fromColors(c);
    seen.set(key, r.state ? c : null);
  }
  return [...seen.values()].filter(Boolean);
}

/** Uniform random solvable cube: shuffle pieces, then fix twist, flip and parity. */
export function randomState(rnd = Math.random) {
  const shuffle = n => { const a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const odd = p => { let n = 0; p.forEach((a, i) => p.slice(i + 1).forEach(b => { if (a > b) n++; })); return n % 2; };
  const cp = shuffle(8), ep = shuffle(12);
  if (odd(cp) !== odd(ep)) [ep[0], ep[1]] = [ep[1], ep[0]];
  const s = SOLVED.slice();
  const put = (slots, perm, n) => {
    let sum = 0;
    perm.forEach((h, i) => {
      const o = i === perm.length - 1 ? (n - (sum % n)) % n : Math.floor(rnd() * n);
      sum += o; slots[h].forEach((id, k) => { s[slots[i][(k + o) % n]] = id; });
    });
  };
  put(CORNERS, cp, 3); put(EDGES, ep, 2);
  return s;
}
export function randomMoves(n = 20, rnd = Math.random, faces = 'RLUDFB') {
  const out = [], opp = { R: 'L', L: 'R', U: 'D', D: 'U', F: 'B', B: 'F' };
  while (out.length < n) {
    const f = faces[Math.floor(rnd() * faces.length)], a = out.at(-1)?.[0], b = out.at(-2)?.[0];
    if (f === a || (f === b && a === opp[f])) continue;
    out.push(f + ['', "'", '2'][Math.floor(rnd() * 3)]);
  }
  return out;
}

// ---------- stage checks (work however the cube is turned about the vertical axis) ----------
const c = (s, i) => colorOf(s[i]);
const home = (s, slot) => slot.every(i => c(s, i) === c(s, ((i / 9) | 0) * 9 + 4));
const E = Object.fromEntries(['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'].map((n, i) => [n, EDGES[i]]));
const C = Object.fromEntries(['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'].map((n, i) => [n, CORNERS[i]]));
const Uedges = [E.UF, E.UR, E.UB, E.UL], Dedges = [E.DF, E.DR, E.DB, E.DL], Medges = [E.FR, E.BR, E.BL, E.FL];
const Ucorners = [C.URF, C.UBR, C.ULB, C.UFL], Dcorners = [C.DFR, C.DRB, C.DBL, C.DLF];
const placed = (s, slot) => { const want = slot.map(i => (i / 9) | 0).map(f => c(s, f * 9 + 4)).sort().join(); return slot.map(i => c(s, i)).sort().join() === want; };
const petals = s => Uedges.filter(e => c(s, e[0]) === D).length;

export const STAGES = ['cross', 'corners', 'middle', 'ycross', 'yedges', 'yplace', 'ytwist'];
const CHECK = [
  s => Dedges.every(e => home(s, e)),
  s => Dcorners.every(e => home(s, e)),
  s => Medges.every(e => home(s, e)),
  s => Uedges.every(e => c(s, e[0]) === U),
  s => Uedges.every(e => home(s, e)),
  s => Ucorners.every(e => placed(s, e)),
  s => isSolved(s),
];
/** How many of the 7 stages are finished, counting from the first. */
export const stageOf = s => { let n = 0; while (n < 7 && CHECK[n](s)) n++; return n; };
export const daisyDone = s => petals(s) === 4;
export const uprightHold = s => { // rotation that puts yellow on top
  for (const h of ['', 'x', 'x2', "x'", 'z', "z'"]) if (c(apply(s, h), 4) === U) return h ? [h] : [];
};

// ---------- solver: one human-sized step at a time ----------
export const ALGS = {
  corner: "R U R' U'",
  midR: "U R U' R' U' F' U F",
  midL: "U' L' U L U F U' F'",
  ycross: "F R U R' U' F'",
  yedges: "R U R' U R U2 R' U",
  yplace: "U R U' L' U R' U' L",
  ytwist: "R' D' R D",
};
const YS = ['', 'y', "y'", 'y2'], US = ['', 'U', "U'", 'U2'];
/** Cheapest whole-cube turn + top turn that makes ok(state) true. */
function setup(s, ok, ys = YS, us = US) {
  let best = null;
  for (const y of ys) for (const u of us) {
    const mv = [y, u].filter(Boolean);
    if (ok(apply(s, mv)) && (!best || mv.length < best.length)) best = mv;
  }
  return best;
}
const whiteEdgeIds = EDGES.filter(e => e.some(i => colorOf(i) === D));
const FACE_TURNS = [...'UFRLDB'].flatMap(f => [f, f + "'", f + '2']);

// Shortest way to one more petal without losing any. Depth never exceeds 4.
function petalMoves(s) {
  const want = petals(s) + 1;
  const go = (st, depth, last) => {
    if (petals(st) >= want) return [];
    if (!depth) return null;
    for (const m of FACE_TURNS) {
      if (m[0] === last) continue;
      const rest = go(apply(st, [m]), depth - 1, m[0]);
      if (rest) return [m, ...rest];
    }
    return null;
  };
  for (let d = 1; d < 6; d++) { const r = go(s, d, ''); if (r) return r; }
}
const idsAt = (s, slot) => slot.map(i => s[i]);

/**
 * The next step a learner should take from state s: { stage 0-6, id, moves, pieces, ... }, or null when solved.
 * `id` names the explanation in the text; `pieces` are sticker ids worth highlighting. Needs yellow up.
 */
export function nextStep(s) {
  const st = stageOf(s);
  const step = (id, moves, pieces = [], extra = {}) => ({ stage: st, id, moves, pieces, ...extra });
  if (st === 7) return null;
  if (st === 0) {
    const down = Dedges.filter(e => home(s, e));
    // Daisy first, unless the only white edges missing from it are already home in the cross.
    if (petals(s) + down.length < 4) {
      // Count finished cross edges as petals by hiding them: search on the rest.
      const goalPieces = whiteEdgeIds.filter(ids => !down.some(e => idsAt(s, e).includes(ids[0])));
      if (!down.length) {
        const moves = petalMoves(s), after = apply(s, moves);
        const got = Uedges.filter(e => c(after, e[0]) === D).map(e => idsAt(after, e)).find(ids => { const p = s.indexOf(ids.find(i => colorOf(i) === D)); return ((p / 9) | 0) !== U; });
        const p = s.indexOf(got.find(i => colorOf(i) === D)), face = (p / 9) | 0, y = POS[p].p[1];
        return step(face === D ? 'petal-down' : y === 0 ? 'petal-side' : 'petal-flip', moves, got);
      }
      // Some cross edges are home already: bring them up too. Simple, and keeps a single method.
      const e = down[0], face = FACES[(e[1] / 9) | 0];
      const u = US.find(u => { const t = apply(s, u); return c(t, E['U' + face][0]) !== D; }) ?? '';
      return step('petal-lift', [u, face + '2'].filter(Boolean), idsAt(s, e), { goalPieces });
    }
    const ready = t => c(t, E.UF[0]) === D && c(t, E.UF[1]) === c(t, 22);
    const mv = setup(s, ready), t = apply(s, mv);
    return step('petal-drop', [...mv, 'F2'], idsAt(t, E.UF));
  }
  if (st === 1) {
    const isWhite = ids => ids.some(i => colorOf(i) === D);
    // corner sits in the top layer: hold it above its home at front-right
    const above = t => { const ids = idsAt(t, C.URF); return isWhite(ids) && ids.map(colorOf).sort().join() === [c(t, 31), c(t, 22), c(t, 13)].sort().join(); };
    let mv = setup(s, above);
    // or it already sits in its own slot, twisted
    const slotTwisted = setup(s, t => placed(t, C.DFR) && !home(t, C.DFR), YS, ['']);
    if (slotTwisted && !mv) mv = slotTwisted;
    if (mv) {
      let t = apply(s, mv), n = 0;
      const piece = idsAt(t, above(t) ? C.URF : C.DFR);
      while (!home(t, C.DFR)) { t = apply(t, ALGS.corner); n++; }
      return step('corner-in', [...mv, ...Array(n).fill(parse(ALGS.corner)).flat()], piece, { repeat: n, alg: 'corner' });
    }
    mv = setup(s, t => isWhite(idsAt(t, C.DFR)) && !home(t, C.DFR), YS, ['']);
    return step('corner-out', [...mv, ...parse(ALGS.corner)], idsAt(apply(s, mv), C.DFR), { alg: 'corner' });
  }
  if (st === 2) {
    const dir = t => { const [u, f] = E.UF.map(i => c(t, i)); return f === c(t, 22) && (u === c(t, 13) ? 'midR' : u === c(t, 40) ? 'midL' : null); };
    let mv = setup(s, dir);
    if (mv) { const t = apply(s, mv), a = dir(t); return step(a === 'midR' ? 'mid-right' : 'mid-left', [...mv, ...parse(ALGS[a])], idsAt(t, E.UF), { alg: a }); }
    mv = setup(s, t => !home(t, E.FR), YS, ['']);
    return step('mid-out', [...mv, ...parse(ALGS.midR)], idsAt(apply(s, mv), E.FR), { alg: 'midR' });
  }
  if (st === 3) {
    const y = t => [E.UF, E.UR, E.UB, E.UL].map(e => c(t, e[0]) === U);
    const n = y(s).filter(Boolean).length;
    const line = t => { const [f, r, b, l] = y(t); return !f && r && !b && l; }, ell = t => { const [f, r, b, l] = y(t); return !f && !r && b && l; };
    const pieces = Uedges.flatMap(e => idsAt(s, e));
    if (n === 0) return step('ycross-dot', parse(ALGS.ycross), pieces, { alg: 'ycross' });
    const isLine = !!setup(s, line, ['']);
    return step(isLine ? 'ycross-line' : 'ycross-l', [...setup(s, isLine ? line : ell, ['']), ...parse(ALGS.ycross)], pieces, { alg: 'ycross' });
  }
  if (st === 4) {
    const fit = t => [E.UF, E.UR, E.UB, E.UL].map(e => home(t, e));
    const pieces = Uedges.flatMap(e => idsAt(s, e));
    const all = setup(s, t => fit(t).every(Boolean), ['']);
    if (all) return step('yedges-turn', all, pieces);
    const adj = setup(s, t => { const [f, r, b, l] = fit(t); return r && b && !f && !l; });
    if (adj) return step('yedges-pair', [...adj, ...parse(ALGS.yedges)], pieces, { alg: 'yedges' });
    const opp = setup(s, t => { const [f, r, b, l] = fit(t); return f && b && !r && !l; });
    return step('yedges-opposite', [...opp, ...parse(ALGS.yedges)], pieces, { alg: 'yedges' });
  }
  if (st === 5) {
    const one = setup(s, t => placed(t, C.URF), YS, ['']);
    if (!one) return step('yplace-none', parse(ALGS.yplace), Ucorners.flatMap(e => idsAt(s, e)), { alg: 'yplace' });
    return step('yplace-one', [...one, ...parse(ALGS.yplace)], idsAt(apply(s, one), C.URF), { alg: 'yplace' });
  }
  // last stage: twist corners at front-right, turning only the top between them
  let t = s, moves = [], n = 0;
  const first = US.find(u => c(apply(s, u), C.URF[0]) !== U) ?? '';
  if (first) { moves.push(first); t = apply(t, first); }
  const piece = idsAt(t, C.URF);
  for (let guard = 0; guard < 4; guard++) {
    while (c(t, C.URF[0]) !== U) { t = apply(t, ALGS.ytwist); moves.push(...parse(ALGS.ytwist)); n++; }
    const u = ['U', 'U2', "U'"].find(u => c(apply(t, u), C.URF[0]) !== U);
    if (!u) break;
    moves.push(u); t = apply(t, u);
  }
  const fin = US.find(u => isSolved(apply(t, u)));
  if (fin) moves.push(fin);
  return step('ytwist', moves, piece, { alg: 'ytwist', repeat: n });
}

/** Full beginner solution as a list of steps, each with the state it starts from. */
export function solveSteps(s) {
  const steps = [], up = uprightHold(s);
  if (up.length) { steps.push({ stage: 0, id: 'hold', moves: up, pieces: [], from: s }); s = apply(s, up); }
  while (steps.length < 60) {
    const st = nextStep(s);
    if (!st) return steps;
    st.from = s; steps.push(st); s = apply(s, st.moves);
  }
  throw new Error('solver did not finish');
}
/** A random cube with exactly the first `n` stages finished: practice material for stage n. */
export function practiceState(n, rnd = Math.random) {
  for (;;) {
    let s = randomState(rnd);
    while (stageOf(s) < n) s = apply(s, nextStep(s).moves);
    if (stageOf(s) === n) return s;
  }
}
/** Facelet string for Kociemba-style solvers: centres name their own face. */
export const toKociemba = s => { const m = {}; [...FACES].forEach((f, i) => { m[c(s, i * 9 + 4)] = f; }); return s.map(id => m[colorOf(id)]).join(''); };

/** Sticker ids that matter up to a stage; everything else can be greyed out. */
export function focusIds(n) {
  const centres = [4, 13, 22, 31, 40, 49], g = [Dedges, Dcorners, Medges, Uedges, Uedges, Ucorners, Ucorners];
  return new Set([...centres, ...g.slice(0, n + 1).flat(2)]);
}
