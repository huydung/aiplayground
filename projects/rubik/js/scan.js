// Turns camera readings (6 photos x 9 RGB triples) into cube colours. Pure, tested in ../test.mjs.
const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const f = v => (v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116);
/** CIE Lab with lightness counted for less, because shadows change it most. */
export function lab([r, g, b]) {
  r = lin(r); g = lin(g); b = lin(b);
  const x = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.9505), y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.089);
  return [(116 * y - 16) * 0.45, 500 * (x - y), 200 * (y - z)];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// Typical camera readings for yellow, orange, green, white, red, blue
const REF = [[225, 205, 40], [240, 120, 35], [30, 155, 80], [215, 218, 222], [185, 30, 45], [25, 80, 180]].map(lab);
export const guess = rgb => { const p = lab(rgb); let k = 0; REF.forEach((r, i) => { if (dist(p, r) < dist(p, REF[k])) k = i; }); return k; };
const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
const ORDERS = perms([0, 1, 2, 3, 4, 5]);

/** photos[k] = nine RGB values, read left-to-right, top-to-bottom. Returns { colors } in U R F D L B order. */
export function classify(photos) {
  const pts = photos.map(p => p.map(lab)), centres = pts.map(p => p[4]);
  for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) if (dist(centres[i], centres[j]) < 6) return { error: 'same' };
  // Name the six centres together: the best one-to-one match, so odd lighting cannot name two alike.
  let best = null; for (const o of ORDERS) { const d = o.reduce((s, c, i) => s + dist(centres[i], REF[c]) ** 2, 0); if (!best || d < best.d) best = { d, o }; }
  let refs = []; best.o.forEach((c, i) => { refs[c] = centres[i]; });
  const cells = pts.flatMap((p, k) => p.map((v, i) => ({ v, k, i }))).filter(c => c.i !== 4);
  let out;
  for (let round = 0; round < 4; round++) { // each colour gets exactly eight more stickers; then re-average and repeat
    const pairs = cells.flatMap((c, n) => refs.map((r, q) => ({ n, q, d: dist(c.v, r) }))).sort((a, b) => a.d - b.d), left = Array(6).fill(8); out = Array(48).fill(-1);
    for (const p of pairs) if (out[p.n] < 0 && left[p.q]) { out[p.n] = p.q; left[p.q]--; }
    refs = refs.map((r, q) => { const g = cells.filter((_, n) => out[n] === q).map(c => c.v).concat([r]); return [0, 1, 2].map(a => g.reduce((s, v) => s + v[a], 0) / g.length); });
  }
  const colors = Array(54); best.o.forEach((c, k) => { colors[c * 9 + 4] = c; });
  cells.forEach((c, n) => { colors[best.o[c.k] * 9 + c.i] = out[n]; });
  return { colors };
}
