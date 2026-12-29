import * as K from './cube.js';
import { CubeView, HEX } from './view.js';
import { t, hold, $, $$, earn, toast, confetti, chime, click, net, Player, viewOpts, isSolved } from './ui.js';
import { STAGE, FSTAGE, withText } from './texts.js';
import { lessonName } from './learn.js';
import { fastSteps, turnCount } from './fast.js';
import { classify, guess } from './scan.js';

const NAMES = [['yellow', 'vàng'], ['orange', 'cam'], ['green', 'xanh lá'], ['white', 'trắng'], ['red', 'đỏ'], ['blue', 'xanh dương']];
// Six photos in an order that is easy with two hands. Each entry: face, what to do.
const SHOTS = [
  [2, ['Yellow on top. Show the GREEN side.', 'Mặt vàng ở trên. Đưa mặt XANH LÁ vào khung.']],
  [1, ['Keep yellow on top. Turn the cube to show ORANGE.', 'Vẫn giữ vàng ở trên. Xoay cả khối để đưa mặt CAM vào khung.']],
  [5, ['Yellow still on top. Now BLUE.', 'Vàng vẫn ở trên. Tiếp theo là mặt XANH DƯƠNG.']],
  [4, ['Yellow still on top. Now RED.', 'Vàng vẫn ở trên. Tiếp theo là mặt ĐỎ.']],
  [0, ['Go back to green, then tip the cube forward: YELLOW faces the camera, green at the bottom.', 'Quay lại mặt xanh lá rồi ngả khối xuống: mặt VÀNG hướng vào máy ảnh, xanh lá ở phía dưới.']],
  [3, ['Tip it the other way: WHITE faces the camera, green at the top.', 'Ngả ngược lại: mặt TRẮNG hướng vào máy ảnh, xanh lá ở phía trên.']],
];
const EMPTY = () => Array.from({ length: 54 }, (_, i) => (i % 9 === 4 ? (i / 9) | 0 : -1));
let col = EMPTY(), stream = null, keyFn = null;
export const onKey = e => keyFn?.(e);
export const stop = () => { stream?.getTracks().forEach(x => x.stop()); stream = null; keyFn = null; };

// hold('solve') remembers the screen and its data, so a language switch carries on from the same point.
let given = null;
export const openWith = s => { given = s; location.hash = '#solve'; };
export function solve(el) {
  if (given) { hold('solve').at = ['result', given]; given = null; }
  const [page, ...args] = hold('solve').at || ['home'];
  ({ home, camera, review, result })[page](el, ...args);
}
function home(el) {
  stop(); hold('solve').at = null;
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${t('Solve my cube', 'Giải khối của tôi')}</h1><p>${t('Show the app your scrambled cube. It checks the colours, then walks you through every turn and tells you why.', 'Cho ứng dụng xem khối đang bị xáo của bạn. Ứng dụng kiểm tra màu rồi hướng dẫn từng bước xoay, kèm lý do.')}</p></header>
    <div class="ways">
      <button class="way cam" data-w="cam"><b>${t('Use the camera', 'Dùng máy ảnh')}</b><span>${t('Six quick shots, about a minute. Pictures stay on this device.', 'Sáu lần chụp nhanh, khoảng một phút. Hình không rời khỏi máy này.')}</span></button>
      <button class="way paint" data-w="paint"><b>${t('Paint it by hand', 'Tự tô màu')}</b><span>${t('Tap colours onto a flat cube. Best in poor light.', 'Chạm để tô màu lên khối trải phẳng. Hợp khi thiếu sáng.')}</span></button>
      <button class="way rand" data-w="rand"><b>${t('No cube? Scramble one', 'Không có khối? Xáo thử')}</b><span>${t('See how a random cube gets solved.', 'Xem một khối ngẫu nhiên được giải thế nào.')}</span></button>
    </div></div>`;
  $$('[data-w]', el).forEach(b => b.onclick = () => ({ cam: () => camera(el), paint: () => { col = EMPTY(); review(el); }, rand: () => result(el, K.randomState()) })[b.dataset.w]());
}

async function camera(el, m = { raw: [], k: 0, facing: 'environment' }) {
  hold('solve').at = ['camera', m];
  const raw = m.raw;
  el.innerHTML = `<div class="wrap scan"><header class="phead"><h1></h1><p class="muted">${t('Fill the grid with one side. Even light works best: avoid glare and strong shadows.', 'Đưa một mặt vừa khít khung lưới. Ánh sáng đều là tốt nhất: tránh lóa và bóng đậm.')}</p></header>
    <div class="scangrid"><div class="cam"><video playsinline muted></video><div class="grid">${'<i></i>'.repeat(9)}</div></div>
    <div><div class="shots"></div><p class="row"><button class="btn primary snap">${t('Capture this side', 'Chụp mặt này')}</button><button class="btn ghost redo" hidden>${t('Redo last side', 'Chụp lại mặt trước')}</button></p><p class="row"><button class="btn small ghost flip">${t('Switch camera', 'Đổi máy ảnh')}</button><button class="btn small ghost paint">${t('Paint by hand instead', 'Tự tô màu')}</button><button class="btn small ghost cancel">${t('Cancel', 'Hủy')}</button></p></div></div></div>`;
  const video = $('video', el), cells = $$('.grid i', el), cv = document.createElement('canvas'); cv.width = cv.height = 270;
  const g = cv.getContext('2d', { willReadFrequently: true }); let live = null;
  const open = async () => {
    stream?.getTracks().forEach(x => x.stop());
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: m.facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
      if (!el.contains(video)) return stop();
      video.srcObject = stream; await video.play();
      // Laptop and selfie cameras feel natural mirrored. Only the preview flips, never the reading.
      video.classList.toggle('mirror', stream.getVideoTracks()[0].getSettings().facingMode !== 'environment'); mirrored = video.classList.contains('mirror');
    } catch (e) {
      $('.cam', el).innerHTML = `<p class="nocam">${e.name === 'NotAllowedError' ? t('The camera is blocked for this page. Allow it in the browser’s address bar, or paint the cube by hand.', 'Trang này chưa được phép dùng máy ảnh. Hãy cho phép ở thanh địa chỉ, hoặc tự tô màu.') : t('No camera found. You can paint the cube by hand.', 'Không tìm thấy máy ảnh. Bạn có thể tự tô màu.')}</p>`; $('.snap', el).disabled = true;
    }
  };
  let mirrored = false;
  // The grid covers the middle 72% of a square crop. Read the middle of each cell, taking the median so glare spots do not count.
  const read = () => {
    const w = video.videoWidth, h = video.videoHeight; if (!w) return null;
    const q = Math.min(w, h); g.drawImage(video, (w - q) / 2, (h - q) / 2, q, q, 0, 0, 270, 270);
    const a = 270 * 0.14, c = 270 * 0.72 / 3;
    return Array.from({ length: 9 }, (_, i) => {
      const d = g.getImageData(Math.round(a + (i % 3) * c + c * 0.28), Math.round(a + Math.floor(i / 3) * c + c * 0.28), Math.round(c * 0.44), Math.round(c * 0.44)).data;
      return [0, 1, 2].map(k => { const v = []; for (let j = k; j < d.length; j += 4) v.push(d[j]); v.sort((x, y) => x - y); return v[v.length >> 1]; });
    });
  };
  const loop = () => { if (!video.isConnected) return stop(); live = read(); if (live) cells.forEach((c, i) => { const j = mirrored ? Math.floor(i / 3) * 3 + 2 - (i % 3) : i; c.style.setProperty('--c', HEX[guess(live[j])]); }); setTimeout(loop, 120); };
  const draw = () => {
    const s = SHOTS[m.k]; $('h1', el).textContent = `${m.k + 1}/${SHOTS.length}. ${t(s[1])}`;
    $('.shots', el).innerHTML = SHOTS.map((x, i) => `<div class="shot ${i === m.k ? 'on' : ''}" style="--c:${HEX[x[0]]}">${raw[i] ? raw[i].map(p => `<i style="background:${HEX[guess(p)]}"></i>`).join('') : `<span>${i + 1}</span>`}</div>`).join('');
    $('.redo', el).hidden = !m.k;
  };
  const snap = () => {
    if (!live) return; raw[m.k] = live; click(700, 0.08); $('.cam', el).classList.remove('snapped'); void $('.cam', el).offsetWidth; $('.cam', el).classList.add('snapped'); m.k++;
    if (m.k < SHOTS.length) return draw();
    stop();
    const r = classify(raw); // faces are recognised by their centre colour, so the order does not matter
    if (r.error) { toast(t('Two sides looked the same. Please scan again.', 'Có hai mặt trông giống nhau. Hãy quét lại.')); return camera(el); }
    col = r.colors; let turned = false;
    if (K.fromColors(col).error) { const fix = K.fixFaceRotations(col); if (fix.length === 1) { col = fix[0]; turned = true; } }
    review(el, turned, true);
  };
  $('.snap', el).onclick = snap; $('.redo', el).onclick = () => { m.k--; draw(); }; $('.cancel', el).onclick = () => home(el);
  $('.paint', el).onclick = () => { stop(); col = EMPTY(); review(el); }; $('.flip', el).onclick = () => { m.facing = m.facing === 'user' ? 'environment' : 'user'; open(); };
  draw(); await open(); keyFn = e => { if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest('button')) return; e.preventDefault(); snap(); } }; if (stream) loop();
}

const WHY = {
  count: ['Each colour must appear exactly nine times. Check the counts below.', 'Mỗi màu phải có đúng chín ô. Xem số đếm bên dưới.'],
  centres: ['Two centres have the same colour.', 'Có hai tâm trùng màu.'],
  piece: ['The outlined stickers form a piece that does not exist, for example yellow next to white. One of them is misread.', 'Các ô được viền tạo thành một viên không có thật, ví dụ vàng nằm cạnh trắng. Có ô bị nhận sai màu.'],
  twin: ['The outlined piece appears twice on the cube. One of the two is misread.', 'Viên được viền xuất hiện hai lần. Một trong hai bị nhận sai màu.'],
  twist: ['The colours are fine, but one corner is twisted in place. On a real cube this happens when a corner pops or slips. Twist any one corner by hand, or check for a misread corner.', 'Màu thì đúng, nhưng có một góc bị vặn tại chỗ. Khối thật có thể bị vậy khi góc trượt hoặc bung ra. Hãy vặn tay một góc bất kỳ, hoặc kiểm tra lại màu các góc.'],
  flip: ['The colours are fine, but one edge is flipped. That can only happen if the cube was taken apart. Pull out one edge, flip it and push it back, or check for a misread edge.', 'Màu thì đúng, nhưng có một cạnh bị lật ngược. Điều này chỉ xảy ra khi khối từng bị tháo rời. Rút một cạnh ra, lật lại rồi lắp vào, hoặc kiểm tra lại màu các cạnh.'],
  swap: ['Two pieces are swapped, which turning alone can never do. Either the cube was rebuilt wrongly or two stickers are misread.', 'Có hai viên bị đổi chỗ, điều mà xoay bình thường không thể tạo ra. Có thể khối bị lắp sai hoặc có ô bị nhận sai màu.'],
};
function review(el, turned = false, scanned = false, m = { pen: 0 }) {
  stop(); hold('solve').at = ['review', turned, scanned, m];
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${scanned ? t('Does this match your cube?', 'Có giống khối của bạn không?') : t('Paint your cube', 'Tô màu khối của bạn')}</h1><p>${t('Hold it with yellow on top and green facing you. Pick a colour, then tap the stickers.', 'Cầm khối với mặt vàng ở trên và xanh lá quay về phía bạn. Chọn màu rồi chạm vào từng ô.')}</p>${turned ? `<p class="note">${t('One side was held at a different angle. We turned it the right way.', 'Có mặt bị cầm lệch hướng. Ứng dụng đã xoay lại cho đúng.')}</p>` : ''}</header>
    <div class="reviewgrid"><div><div class="netbox"></div><div class="pal" role="radiogroup" aria-label="${t('Colour', 'Màu')}">${HEX.map((h, i) => `<button role="radio" data-p="${i}" style="--c:${h}" aria-label="${t(NAMES[i])}"><span></span></button>`).join('')}</div></div>
    <div><div class="stage small"></div><p class="why" aria-live="polite"></p><p class="row"><button class="btn primary ok">${t('Solve it', 'Giải thôi')}</button><button class="btn ghost again">${t('Scan with the camera', 'Quét bằng máy ảnh')}</button><button class="btn ghost clear">${t('Clear', 'Xóa hết')}</button></p></div></div></div>`;
  const v = new CubeView($('.stage', el), viewOpts({ slices: false, save: m }));
  const draw = () => {
    const full = col.every(c => c >= 0), r = full ? K.fromColors(col) : { error: 'part' };
    $('.netbox', el).innerHTML = net(col, { bad: r.at || [], tap: true });
    v.setState(col.map(c => (c < 0 ? -1 : c * 9)));
    $$('[data-p]', el).forEach((b, i) => { const n = col.filter(c => c === i).length; $('span', b).textContent = n; b.classList.toggle('over', n > 9); b.setAttribute('aria-checked', i === m.pen); });
    $('.ok', el).disabled = !r.state; $('.why', el).textContent = r.error === 'part' ? t(`${col.filter(c => c < 0).length} stickers to go.`, `Còn ${col.filter(c => c < 0).length} ô chưa tô.`) : r.error ? t(WHY[r.error]) : t('This cube can be solved.', 'Khối này giải được.'); $('.why', el).className = `why ${r.state ? 'good' : r.error === 'part' ? '' : 'err'}`;
    return r;
  };
  const paint = e => { const i = e.target.dataset?.i; if (i == null) return; if (i % 9 === 4) return toast(t('Centres are fixed.', 'Các viên tâm là cố định.')); col[i] = m.pen; click(400, 0.03); draw(); };
  $('.netbox', el).onclick = paint; $('.netbox', el).onkeydown = e => { if (e.key === 'Enter') { const i = e.target.dataset?.i; paint(e); $(`[data-i="${i}"]`, el)?.focus(); } };
  $$('[data-p]', el).forEach(b => b.onclick = () => { m.pen = +b.dataset.p; draw(); });
  keyFn = e => { if (e.key >= '1' && e.key <= '6') { m.pen = +e.key - 1; draw(); } };
  $('.again', el).onclick = () => camera(el); $('.clear', el).onclick = () => { col = EMPTY(); draw(); };
  $('.ok', el).onclick = () => { const r = K.fromColors(col); if (r.state) { earn(10, 'scan'); result(el, r.state); } };
  draw();
}

let worker;
export const quick = s => new Promise((ok, bad) => { // two-phase search in the background; first use builds its tables
  worker ||= new Worker(new URL('./short.worker.js', import.meta.url));
  worker.onerror = bad; worker.onmessage = e => ok(K.parse(e.data)); worker.postMessage(K.toKociemba(s));
});
// m.way: 0 learn it, 1 fewer turns (pairs), 2 computer
export function result(el, s, m = { way: 0, p: [{}, {}, {}] }) {
  stop(); s = K.standardHold(s); hold('solve').at = ['result', s, m];
  const again = `<button class="btn small ghost other">${t('Solve another cube', 'Giải khối khác')}</button>`, bind = () => { $('.other', el).onclick = () => { home(el); scrollTo(0, 0); }; };
  if (isSolved(s)) { el.innerHTML = `<div class="wrap finish"><h1>${t('It is already solved.', 'Khối này đã xong rồi.')}</h1><p class="row"><a class="btn primary" href="#learn">${t('Learn to do it yourself', 'Học để tự giải')}</a>${again}</p></div>`; return bind(); }
  // Both human ways: the steps, their stage names, and the lesson that teaches each stage.
  const human = [{ steps: K.solveSteps(s), names: STAGE, lesson: n => n + 2 }, { steps: fastSteps(s), names: FSTAGE, lesson: n => [10, 11, 14, 14, 15, 15][n] }], count = human.map(h => turnCount(h.steps));
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${t('Your solution', 'Lời giải của bạn')}</h1><p>${t('Start with yellow on top and green facing you. The pink arrow shows the next turn.', 'Bắt đầu với mặt vàng ở trên, xanh lá quay về phía bạn. Mũi tên hồng chỉ bước xoay tiếp theo.')}</p>
    <div class="seg ways3">${[t(`Learn it (${count[0]} turns)`, `Để học (${count[0]} bước)`), t(`Fewer turns (${count[1]})`, `Ít bước hơn (${count[1]})`), t('Computer (about 20)', 'Máy tính (khoảng 20)')].map((x, i) => `<button data-q="${i}">${x}</button>`).join('')}</div><p class="muted cost"></p></header><ol class="rail"></ol><div class="holder"></div><p class="row under"></p><p class="row under">${again}</p></div>`;
  bind(); let p;
  const cost = [
    ['Most turns, least to think about: a handful of short formulas, repeated.', 'Nhiều bước nhất nhưng ít phải nghĩ nhất: vài công thức ngắn, lặp lại.'],
    [`${count[0] - count[1]} turns fewer, but more to plan and up to 16 formulas to know. Only faster if you do not stop to think. Taught in lessons 10 to 17.`, `Bớt được ${count[0] - count[1]} bước. Đổi lại phải tính trước nhiều hơn và thuộc tối đa 16 công thức. Chỉ nhanh hơn khi bạn không dừng lại nghĩ. Học ở bài 10 đến 17.`],
    ['Fewest turns, but nobody can find these in their head during a solve. Good for fixing a cube, not for learning.', 'Ít bước nhất, nhưng không ai tự nghĩ ra ngay khi đang giải. Hợp để gỡ rối, không hợp để học.'],
  ];
  const won = () => { confetti(); chime(); };
  const play = ({ steps, names, lesson }, save) => {
    $('.rail', el).style.setProperty('--n', names.length);
    $('.rail', el).innerHTML = names.map((x, i) => `<li><button data-g="${i}" ${steps.some(q => q.stage === i) ? '' : 'disabled'}>${t(x)}</button></li>`).join('');
    $$('[data-g]', el).forEach(b => b.onclick = () => { p.stop(); p.jump(p.flat.findIndex(f => p.steps[f.si].stage === +b.dataset.g)); });
    const list = withText(steps).map(x => ({ ...x, title: `<small>${x.stage + 1}/${names.length} ${t(names[x.stage])}</small>${x.title}` }));
    p = new Player($('.holder', el), { state: s, steps: list, big: true, save, onEnd: won, onStep: i => { $$('.rail li', el).forEach((li, k) => { li.className = k < steps[i].stage ? 'past' : k === steps[i].stage ? 'on' : ''; }); const n = lesson(steps[i].stage); $('.under', el).innerHTML = `<a class="btn small ghost" href="#lesson/${n + 1}">${t('Lesson for this stage', 'Bài học cho chặng này')}: ${lessonName(n)}</a>`; } });
  };
  const computer = async save => {
    $('.rail', el).innerHTML = ''; $('.under', el).innerHTML = ''; $('.holder', el).innerHTML = `<p class="wait">${t('Searching for a short solution. The first time takes a few seconds.', 'Đang tìm lời giải ngắn. Lần đầu mất vài giây.')}</p>`; p = null;
    try {
      const wait = $('.wait', el), moves = (m.short ||= await quick(s)); if (!wait.isConnected) return;
      p = new Player($('.holder', el), { state: s, big: true, save, onEnd: won, steps: [{ moves, title: t(`${moves.length} turns`, `${moves.length} bước`), text: t('A computer found this by searching, so there is no human reason behind each turn. No cube ever needs more than 20. Keep green in front and yellow on top the whole time.', 'Máy tính tìm ra bằng cách dò, nên từng bước không có lý do như người giải. Không khối nào cần quá 20 bước. Luôn giữ xanh lá ở trước và vàng ở trên.') }] });
    } catch { $('.holder', el).innerHTML = `<p class="wait">${t('The short search did not run in this browser. The other two ways still work.', 'Trình duyệt này không chạy được phần tìm lời giải ngắn. Bạn vẫn dùng được hai cách kia.')}</p>`; }
  };
  const show = () => { p?.stop(); $$('[data-q]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.q === m.way)); $('.cost', el).textContent = t(cost[m.way]); m.way === 2 ? computer(m.p[2]) : play(human[m.way], m.p[m.way]); };
  $$('[data-q]', el).forEach(b => b.onclick = () => { m.way = +b.dataset.q; show(); });
  keyFn = e => p?.key(e) && e.preventDefault(); show();
}
