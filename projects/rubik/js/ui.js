// Shared pieces: language, saved progress, small pictures, the step player and the practice cube.
import { CubeView, HEX } from './view.js';
import { how } from './hands.js';
import { SOLVED, apply, parse, colorOf, turns, withTurns, invertMove, isSolved, POS } from './cube.js';

// ---------- saved state (this browser only) ----------
const KEY = 'rubik.v1';
const fresh = () => ({ lang: (navigator.language || '').startsWith('vi') ? 'vi' : 'en', real: false, sound: true, symbols: false, xp: 0, lessons: {}, facts: [], days: [], badges: [], algs: {}, solves: [], counts: {} });
export const S = (() => { try { return { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return fresh(); } })();
export const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode: progress lasts for this visit */ } };
export const resetAll = () => { const { lang, sound, symbols } = S; for (const k in S) delete S[k]; Object.assign(S, fresh(), { lang, sound, symbols }); save(); };
// Where the learner is on this page. A language switch redraws everything from here, so nothing is lost; leaving the page clears it.
const kept = new Map();
export const hold = (key, init = () => ({})) => { if (!kept.has(key)) kept.set(key, init()); return kept.get(key); };
export const drop = (prefix = '') => { for (const k of [...kept.keys()]) if (k.startsWith(prefix)) kept.delete(k); };
/** Pick the current language from an [en, vi] pair. */
export const t = (en, vi) => (Array.isArray(en) ? en[S.lang === 'vi' ? 1 : 0] : S.lang === 'vi' ? vi : en);
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const num = (x, d = 2) => x.toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
export const time = ms => { if (ms == null) return '–'; if (ms === Infinity) return 'DNF'; const cs = Math.round(ms / 10), m = Math.floor(cs / 6000), s = (cs % 6000) / 100; return m ? `${m}:${num(s).padStart(5, '0')}` : num(s); };
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

// ---------- rewards ----------
export const BADGES = {
  first: ['First sticker', 'Miếng dán đầu tiên', 'Finish any lesson', 'Hoàn thành một bài học bất kỳ'],
  layer: ['Ground floor', 'Tầng trệt', 'Finish the white layer', 'Xong tầng trắng'],
  solver: ['Cube solver', 'Người giải Rubik', 'Finish the first nine lessons', 'Hoàn thành chín bài đầu'],
  speed: ['Second side', 'Mặt thứ hai', 'Finish the nine speed lessons', 'Hoàn thành chín bài tăng tốc'],
  perfect: ['No peeking', 'Không nhìn gợi ý', 'Three stars on a lesson', 'Đạt ba sao một bài'],
  scan: ['Sharp eye', 'Mắt tinh', 'Read in your own cube', 'Nhập khối Rubik của chính bạn'],
  timed: ['On the clock', 'Bấm giờ', 'Record a timed solve', 'Ghi lại một lượt giải có tính giờ'],
  sub60: ['Under a minute', 'Dưới một phút', 'Solve in under 60 seconds', 'Giải xong dưới 60 giây'],
  minh: ['Faster than 1982', 'Nhanh hơn năm 1982', 'Beat Minh Thai’s 22.95 s', 'Vượt mốc 22,95 giây của Minh Thái'],
  streak: ['Three in a row', 'Ba ngày liền', 'Practise three days running', 'Luyện tập ba ngày liên tiếp'],
  quiz: ['Cube historian', 'Nhà sử học Rubik', '8 or more on True or false', 'Đúng từ 8 câu trong trò Đúng hay sai'],
};
export function streak() { let n = 0; const d = new Date(); if (!S.days.includes(dayKey(d))) d.setDate(d.getDate() - 1); while (S.days.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1); } return n; }
export function earn(xp, badge) {
  S.xp += xp; const k = dayKey(); if (!S.days.includes(k)) S.days.push(k);
  const got = [badge, streak() >= 3 && 'streak'].filter(b => b && !S.badges.includes(b));
  got.forEach(b => { S.badges.push(b); toast(`${t('New badge', 'Huy hiệu mới')}: ${t(BADGES[b])}`); });
  save(); dispatchEvent(new Event('progress'));
}
let toastEl;
export function toast(msg) { toastEl?.remove(); toastEl = document.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.textContent = msg; document.body.append(toastEl); const me = toastEl; setTimeout(() => me.remove(), 3200); }
export function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  for (let i = 0; i < 54; i++) { const s = document.createElement('i'); s.style.cssText = `left:${Math.random() * 100}%;background:${HEX[i % 6]};--dx:${(Math.random() - 0.5) * 200}px;--r:${Math.random() * 900}deg;animation-delay:${Math.random() * 0.35}s`; box.append(s); }
  document.body.append(box); setTimeout(() => box.remove(), 2600);
}
let ac;
export function click(freq = 190, len = 0.045, vol = 0.12) { // a short filtered knock, like plastic
  if (!S.sound) return;
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime;
    o.type = 'triangle'; o.frequency.setValueAtTime(freq * (0.92 + Math.random() * 0.16), n); o.frequency.exponentialRampToValueAtTime(freq / 2, n + len);
    g.gain.setValueAtTime(vol, n); g.gain.exponentialRampToValueAtTime(0.001, n + len); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + len);
  } catch { /* no audio: carry on silently */ }
}
export const chime = () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => click(f, 0.28, 0.1), i * 90));

// ---------- small pictures ----------
const fill = (s, i, focus) => (s[i] < 0 || (focus && !focus.has(s[i])) ? '#8a919c' : HEX[colorOf(s[i])]);
/** Three visible faces (top, front, right) as an SVG. */
export function iso(s, { focus, label = '' } = {}) {
  const pt = (x, y, z) => [100 + (x - z) * 28, 100 + (x + z) * 15 - y * 32]; // x,y,z in -1.5..1.5
  let out = '';
  const quad = (o, a, b, i) => {
    const k = 0.07, c = [[k, k], [1 - k, k], [1 - k, 1 - k], [k, 1 - k]].map(([u, v]) => pt(...[0, 1, 2].map(j => o[j] + a[j] * u + b[j] * v)));
    out += `<path d="M${c.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')}Z" fill="${fill(s, i, focus)}" stroke="${fill(s, i, focus)}" stroke-width="3" stroke-linejoin="round"/>`;
  };
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
    quad([c - 1.5, 1.5, r - 1.5], [1, 0, 0], [0, 0, 1], r * 3 + c);
    quad([c - 1.5, 1.5 - r, 1.5], [1, 0, 0], [0, -1, 0], 18 + r * 3 + c);
    quad([1.5, 1.5 - r, 1.5 - c], [0, 0, -1], [0, -1, 0], 9 + r * 3 + c);
  }
  const hull = [[-1.5, 1.5, -1.5], [1.5, 1.5, -1.5], [1.5, -1.5, -1.5], [1.5, -1.5, 1.5], [-1.5, -1.5, 1.5], [-1.5, 1.5, 1.5]].map(p => pt(...p).join(' ')).join('L');
  return `<svg class="iso" viewBox="8 0 184 200" role="img" aria-label="${esc(label)}"><path d="M${hull}Z" fill="#17191f" stroke="#17191f" stroke-width="9" stroke-linejoin="round"/>${out}</svg>`;
}
/** Top face seen from above, with a strip for each side. */
export function top(s, { focus, label = '' } = {}) {
  let out = '<rect x="22" y="22" width="156" height="156" rx="14" fill="#17191f"/>';
  const cell = (x, y, w, h, i) => { out += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) > 20 ? 9 : 5}" fill="${fill(s, i, focus)}"/>`; };
  for (let i = 0; i < 9; i++) cell(28 + (i % 3) * 49, 28 + Math.floor(i / 3) * 49, 45, 45, i);
  for (let i = 0; i < 3; i++) { cell(28 + i * 49, 183, 45, 12, 18 + i); cell(28 + i * 49, 5, 45, 12, 47 - i); cell(183, 126 - i * 49, 12, 45, 9 + i); cell(5, 28 + i * 49, 12, 45, 36 + i); }
  return `<svg class="topv" viewBox="0 0 200 200" role="img" aria-label="${esc(label)}">${out}</svg>`;
}
const NET = [[3, 0], [6, 3], [3, 3], [3, 6], [0, 3], [9, 3]]; // U R F D L B, in sticker units
export function net(col, { bad = [], tap = false } = {}) {
  let out = '';
  NET.forEach(([x, y], f) => {
    out += `<rect x="${x * 20 + 1}" y="${y * 20 + 1}" width="58" height="58" rx="5" fill="#17191f"/>`;
    for (let i = 0; i < 9; i++) { const k = f * 9 + i; out += `<rect data-i="${k}" ${tap ? 'tabindex="0" role="button"' : ''} x="${(x + (i % 3)) * 20 + 2.5}" y="${(y + Math.floor(i / 3)) * 20 + 2.5}" width="15" height="15" rx="3.5" fill="${col[k] == null || col[k] < 0 ? '#4b515c' : HEX[col[k]]}" class="${bad.includes(k) ? 'bad' : ''}"/>`; }
  });
  return `<svg class="net" viewBox="0 0 240 180">${out}</svg>`;
}
export const chips = (moves, on = -1) => moves.map((m, i) => `<button class="mv${i === on ? ' on' : i < on ? ' past' : ''}" data-k="${i}">${m}</button>`).join('');
export const alg = a => `<span class="alg">${parse(a).map(m => `<b class="mv">${m}</b>`).join('')}</span>`;

const svg = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${d}"/></svg>`;
export const ICON = { first: svg('M5 5h3v14H5zM20 5v14L9 12z'), prev: svg('M17 5v14L6 12z'), next: svg('M7 5v14l11-7z'), pause: svg('M6 5h4v14H6zM14 5h4v14h-4z'), undo: svg('M8 5 3 10l5 5v-3.5h5.5a3.5 3.5 0 0 1 0 7H9V21h4.5a6 6 0 0 0 0-12H8z'), star: svg('m12 2.5 2.9 6.2 6.8.8-5 4.6 1.3 6.7L12 17.4l-6 3.4 1.3-6.7-5-4.6 6.8-.8z'), left: svg('M10 5 3 12l7 7v-4.5h11v-5H10z'), right: svg('M14 5l7 7-7 7v-4.5H3v-5h11z') };

// ---------- words for a move ----------
const SIDE = { R: ['right side', 'mặt phải'], L: ['left side', 'mặt trái'], U: ['top layer', 'tầng trên'], D: ['bottom layer', 'tầng dưới'], F: ['front face', 'mặt trước'], B: ['back face', 'mặt sau'], M: ['middle slice between left and right', 'lát giữa trái và phải'], E: ['middle layer', 'tầng giữa'], S: ['slice behind the front face', 'lát sau mặt trước'], r: ['two right layers', 'hai lớp bên phải'], l: ['two left layers', 'hai lớp bên trái'], f: ['two front layers', 'hai lớp phía trước'], b: ['two back layers', 'hai lớp phía sau'], u: ['two top layers', 'hai tầng trên'], d: ['two bottom layers', 'hai tầng dưới'] };
const NATURAL = { R: ['up', 'down', 'lên', 'xuống'], L: ['down (towards you)', 'up (away from you)', 'xuống (về phía bạn)', 'lên (ra xa bạn)'], U: ['to the left', 'to the right', 'sang trái', 'sang phải'], D: ['to the right', 'to the left', 'sang phải', 'sang trái'], F: ['clockwise', 'anticlockwise', 'theo chiều kim đồng hồ', 'ngược chiều kim đồng hồ'], B: ['anticlockwise as you see it from the front', 'clockwise as you see it from the front', 'ngược chiều kim đồng hồ khi nhìn từ phía trước', 'theo chiều kim đồng hồ khi nhìn từ phía trước'] };
export function say(m) {
  const n = turns(m), k = m[0];
  if (k === 'y') return n === 2 ? t('Turn the whole cube around so the back faces you', 'Xoay cả khối nửa vòng để mặt sau quay về phía bạn') : n === 1 ? t('Turn the whole cube so the right side becomes the front', 'Xoay cả khối để mặt phải thành mặt trước') : t('Turn the whole cube so the left side becomes the front', 'Xoay cả khối để mặt trái thành mặt trước');
  if (k === 'x' || k === 'z') return t('Tip the whole cube until yellow is on top', 'Lật cả khối cho tới khi mặt vàng ở trên');
  const side = t(SIDE[k]);
  if (n === 2) return t(`Turn the ${side} half way round`, `Xoay ${side} nửa vòng (180°)`);
  const w = NATURAL[k.toUpperCase()] || NATURAL[{ M: 'L', E: 'D', S: 'F' }[k]], i = n === 1 ? 0 : 1;
  return t(k === 'F' || k === 'B' || k === 'f' || k === 'b' || k === 'S' ? `Turn the ${side} ${w[i]}` : `Push the ${side} ${w[i]}`, `Xoay ${side} ${w[i + 2]}`);
}

export const viewOpts = o => ({ symbols: () => S.symbols, ...o });

// ---------- player: step through a solution ----------
/** steps: [{ moves, text, title, pieces }]. Shows one move at a time with an arrow for what comes next. */
export class Player {
  constructor(el, { state, steps, focus = null, labels = false, onEnd, onStep, big = false, save = {} }) {
    this.save = save; save.k ??= 0; save.speed ??= 3;
    this.steps = steps.filter(s => s.moves.length); this.flat = this.steps.flatMap((s, si) => s.moves.map(m => ({ m, si })));
    this.states = [state]; this.flat.forEach(({ m }) => this.states.push(apply(this.states.at(-1), [m])));
    this.k = Math.min(save.k, this.flat.length); this.onEnd = onEnd; this.onStep = onStep; this.focusFor = typeof focus === 'function' ? focus : () => focus;
    el.innerHTML = `<div class="player ${big ? 'big' : ''}"><div class="stage"></div><div class="pside"><div class="ptext" aria-live="polite"></div><div class="chips"></div><p class="say"></p>
      <div class="pbar"><button class="ib" data-a="first" aria-label="${t('Back to start', 'Về đầu')}">${ICON.first}</button><button class="ib" data-a="prev" aria-label="${t('Previous move', 'Bước trước')}">${ICON.prev}</button>
      <button class="ib play" data-a="play"></button><button class="btn next" data-a="next">${t('Next move', 'Bước tiếp')} ${ICON.next}</button>
      <label class="speed">${t('Speed', 'Tốc độ')}<input type="range" min="1" max="5" value="${save.speed}"></label></div><div class="bar"><i></i></div></div></div>`;
    this.el = $('.player', el);
    this.view = new CubeView($('.stage', el), viewOpts({ state: this.states[this.k], labels, save, onTurn: () => click() }));
    $('.speed input', el).oninput = e => { save.speed = +e.target.value; };
    this.el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { this.stop(); this.jump(this.base + +b.dataset.k + 1); } else this[b.dataset.a](); });
    this.draw();
  }
  get ms() { return [0, 1100, 700, 430, 260, 130][$('.speed input', this.el).value]; }
  draw() {
    this.save.k = this.k; const end = this.k >= this.flat.length, si = this.flat[Math.min(this.k, this.flat.length - 1)]?.si ?? 0, st = this.steps[si];
    if (!st) return;
    this.base = this.flat.findIndex(f => f.si === si);
    if (this.si !== si) { this.si = si; $('.ptext', this.el).innerHTML = `${st.title ? `<h3>${st.title}</h3>` : ''}${st.text ? `<p>${st.text}</p>` : ''}`; this.onStep?.(si); this.view.setFocus(this.focusFor(st)); }
    this.view.setGlow(end ? null : st.pieces);
    const cs = $('.chips', this.el); cs.innerHTML = chips(st.moves, end ? 99 : this.k - this.base);
    const on = $('.on', cs); if (on) cs.scrollTop = on.offsetTop - cs.offsetTop - 40;
    $('.say', this.el).innerHTML = end ? t('Done. Go back to the start to see it again.', 'Xong. Về đầu để xem lại.') : how(this.flat[this.k].m, say(this.flat[this.k].m));
    $('.play', this.el).innerHTML = this.playing ? ICON.pause : ICON.next; $('.play', this.el).setAttribute('aria-label', this.playing ? t('Pause', 'Tạm dừng') : t('Play all', 'Tự chạy'));
    $('.next', this.el).disabled = end; $('[data-a=prev]', this.el).disabled = !this.k;
    $('.bar i', this.el).style.width = `${this.k / this.flat.length * 100}%`;
    this.view.arrow(end || this.playing ? null : this.flat[this.k].m);
  }
  async next(auto) {
    if (auto !== true) this.stop();
    if (this.k >= this.flat.length || this.busy) return;
    this.busy = true; this.view.arrow(null);
    const ok = await this.view.move(this.flat[this.k].m, this.ms); this.busy = false;
    if (!ok) return;
    this.k++; this.draw();
    if (this.k === this.flat.length) { this.stop(); this.onEnd?.(); }
  }
  jump(k) { this.busy = false; this.k = Math.max(0, Math.min(this.flat.length, k)); this.view.setState(this.states[this.k]); this.draw(); }
  prev() { this.stop(); this.jump(this.k - 1); }
  first() { this.stop(); this.jump(0); }
  stop() { this.playing = false; clearTimeout(this.timer); if (this.el) this.draw(); }
  async play() {
    if (this.playing) return this.stop();
    if (this.k >= this.flat.length) this.jump(0);
    this.playing = true; this.draw();
    while (this.playing && this.el.isConnected) { await this.next(true); if (this.playing) await new Promise(r => (this.timer = setTimeout(r, this.ms * 0.35))); }
  }
  key(e) { if (e.key === 'ArrowRight') this.next(); else if (e.key === 'ArrowLeft') this.prev(); else return false; return true; }
}

// ---------- practice cube: turn it yourself ----------
/** onMove(move, state) after each of the learner's turns. */
export class Pad {
  constructor(el, { state = SOLVED, onMove, focus = null, labels = false, slices = false, rotate = true, pad = true, onTap, save = {} }) {
    this.save = save; state = save.state || state;
    const keys = ['U', 'R', 'F', 'D', 'L', 'B'];
    el.innerHTML = `<div class="pad"><div class="stage"></div><div class="padtools"><button class="ib" data-a="undo" title="${t('Undo', 'Hoàn tác')}" aria-label="${t('Undo', 'Hoàn tác')}">${ICON.undo}</button><button class="ib" data-a="peek">${t('See the back', 'Xem mặt sau')}</button>${rotate ? `<button class="ib" data-m="y" title="${esc(say('y'))}" aria-label="${esc(say('y'))}">${ICON.left} y</button><button class="ib" data-m="y'" title="${esc(say("y'"))}" aria-label="${esc(say("y'"))}">y' ${ICON.right}</button>` : ''}</div>
      ${pad ? `<div class="keys">${keys.map(k => `<button class="mv" data-m="${k}" aria-label="${esc(say(k))}">${k}</button>`).join('')}${keys.map(k => `<button class="mv" data-m="${k}'" aria-label="${esc(say(k + "'"))}">${k}'</button>`).join('')}</div>` : ''}</div>`;
    this.el = $('.pad', el); this.onMove = onMove; this.hist = save.hist ||= []; this.locked = false;
    this.view = new CubeView($('.stage', el), viewOpts({ state, labels, slices, save, drag: true, onTap, onTurn: () => { save.state = this.view.state; click(); }, onMove: m => this.done(m) }));
    this.view.setFocus(focus);
    this.el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) this.do(b.dataset.m); else if (b.dataset.a === 'undo') this.undo(); else { this.back = !this.back; this.back ? this.view.peek() : this.view.home(); b.textContent = this.back ? t('See the front', 'Xem mặt trước') : t('See the back', 'Xem mặt sau'); } });
  }
  get state() { return this.view.state; }
  async do(m) { if (!this.locked && await this.view.move(m, 210)) this.done(m); }
  done(m) { this.hist.push(m); this.onMove?.(m, this.state); }
  async undo(n = 1) { for (; n > 0 && this.hist.length; n--) { const m = invertMove(this.hist.pop()); if (await this.view.move(m, 160)) this.onMove?.(m, this.state, true); } }
  set(state, focus) { this.hist = this.save.hist = []; this.save.state = state; this.view.setState(state); if (focus !== undefined) this.view.setFocus(focus); }
  key(e) {
    const k = e.key.toUpperCase();
    if ('RLUDFB'.includes(k) && k.length === 1 && !e.ctrlKey && !e.metaKey) this.do(k + (e.shiftKey ? "'" : ''));
    else if (e.key === 'ArrowLeft') this.do('y'); else if (e.key === 'ArrowRight') this.do("y'"); else if (e.key === 'Backspace') this.undo(); else return false;
    return true;
  }
}
/** Follow a plan while the learner turns. Returns the remaining moves, or null once they leave it. */
export function follow(plan, m) {
  if (!plan.length || plan[0][0] !== m[0]) return null;
  const left = withTurns(m[0], turns(plan[0]) - turns(m)), rest = plan.slice(1);
  if (!left) return rest;
  return turns(plan[0]) === 2 ? [left, ...rest] : null;
}
export const kindOf = pos => ['centre', 'edge', 'corner'][POS[pos].p.filter(Boolean).length - 1];
export { isSolved };
