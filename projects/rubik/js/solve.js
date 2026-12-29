import * as K from './cube.js';
import { CubeView, HEX } from './view.js';
import { t, $, $$, earn, toast, confetti, chime, click, net, Player, viewOpts, isSolved } from './ui.js';
import { STAGE, withText } from './texts.js';
import { lessonName } from './learn.js';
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

export function solve(el) {
  stop();
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${t('Solve my cube', 'Giải khối của tôi')}</h1><p>${t('Show the app your scrambled cube. It checks the colours, then walks you through every turn and tells you why.', 'Cho ứng dụng xem khối đang bị xáo của bạn. Ứng dụng kiểm tra màu rồi hướng dẫn từng bước xoay, kèm lý do.')}</p></header>
    <div class="ways">
      <button class="way cam" data-w="cam"><b>${t('Use the camera', 'Dùng máy ảnh')}</b><span>${t('Six quick shots, about a minute. Pictures stay on this device.', 'Sáu lần chụp nhanh, khoảng một phút. Hình không rời khỏi máy này.')}</span></button>
      <button class="way paint" data-w="paint"><b>${t('Paint it by hand', 'Tự tô màu')}</b><span>${t('Tap colours onto a flat cube. Best in poor light.', 'Chạm để tô màu lên khối trải phẳng. Hợp khi thiếu sáng.')}</span></button>
      <button class="way rand" data-w="rand"><b>${t('No cube? Scramble one', 'Không có khối? Xáo thử')}</b><span>${t('See how a random cube gets solved.', 'Xem một khối ngẫu nhiên được giải thế nào.')}</span></button>
    </div></div>`;
  $$('[data-w]', el).forEach(b => b.onclick = () => ({ cam: () => camera(el), paint: () => { col = EMPTY(); review(el); }, rand: () => result(el, K.randomState()) })[b.dataset.w]());
}

async function camera(el, only = null) {
  const shots = only || SHOTS.map((_, i) => i), raw = camera.raw ||= []; let k = 0;
  if (!only) raw.length = 0;
  el.innerHTML = `<div class="wrap scan"><header class="phead"><h1></h1><p class="muted">${t('Fill the grid with one side. Even light works best: avoid glare and strong shadows.', 'Đưa một mặt vừa khít khung lưới. Ánh sáng đều là tốt nhất: tránh lóa và bóng đậm.')}</p></header>
    <div class="scangrid"><div class="cam"><video playsinline muted></video><div class="grid">${'<i></i>'.repeat(9)}</div></div>
    <div><div class="shots"></div><p class="row"><button class="btn primary snap">${t('Capture this side', 'Chụp mặt này')}</button><button class="btn ghost redo" hidden>${t('Redo last side', 'Chụp lại mặt trước')}</button></p><p class="row"><button class="btn small ghost flip">${t('Switch camera', 'Đổi máy ảnh')}</button><button class="btn small ghost paint">${t('Paint by hand instead', 'Tự tô màu')}</button><button class="btn small ghost cancel">${t('Cancel', 'Hủy')}</button></p></div></div></div>`;
  const video = $('video', el), cells = $$('.grid i', el), cv = document.createElement('canvas'); cv.width = cv.height = 270;
  const g = cv.getContext('2d', { willReadFrequently: true }); let facing = 'environment', live = null;
  const open = async () => {
    stream?.getTracks().forEach(x => x.stop());
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('none');
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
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
    const m = Math.min(w, h); g.drawImage(video, (w - m) / 2, (h - m) / 2, m, m, 0, 0, 270, 270);
    const a = 270 * 0.14, c = 270 * 0.72 / 3;
    return Array.from({ length: 9 }, (_, i) => {
      const d = g.getImageData(Math.round(a + (i % 3) * c + c * 0.28), Math.round(a + Math.floor(i / 3) * c + c * 0.28), Math.round(c * 0.44), Math.round(c * 0.44)).data;
      return [0, 1, 2].map(k => { const v = []; for (let j = k; j < d.length; j += 4) v.push(d[j]); v.sort((x, y) => x - y); return v[v.length >> 1]; });
    });
  };
  const loop = () => { if (!video.isConnected) return stop(); live = read(); if (live) cells.forEach((c, i) => { const j = mirrored ? Math.floor(i / 3) * 3 + 2 - (i % 3) : i; c.style.setProperty('--c', HEX[guess(live[j])]); }); setTimeout(loop, 120); };
  const draw = () => {
    const s = SHOTS[shots[k]]; $('h1', el).textContent = `${k + 1}/${shots.length}. ${t(s[1])}`;
    $('.shots', el).innerHTML = SHOTS.map((x, i) => `<div class="shot ${i === shots[k] ? 'on' : ''}" style="--c:${HEX[x[0]]}">${raw[i] ? raw[i].map(p => `<i style="background:${HEX[guess(p)]}"></i>`).join('') : `<span>${i + 1}</span>`}</div>`).join('');
    $('.redo', el).hidden = !k;
  };
  const snap = () => {
    if (!live) return; raw[shots[k]] = live; click(700, 0.08); $('.cam', el).classList.remove('snapped'); void $('.cam', el).offsetWidth; $('.cam', el).classList.add('snapped'); k++;
    if (k < shots.length) return draw();
    stop();
    const r = classify(raw); // faces are recognised by their centre colour, so the order does not matter
    if (r.error) { toast(t('Two sides looked the same. Please scan again.', 'Có hai mặt trông giống nhau. Hãy quét lại.')); return camera(el); }
    col = r.colors; let note = '';
    if (K.fromColors(col).error) { const fix = K.fixFaceRotations(col); if (fix.length === 1) { col = fix[0]; note = t('One side was held at a different angle. We turned it the right way.', 'Có mặt bị cầm lệch hướng. Ứng dụng đã xoay lại cho đúng.'); } }
    review(el, note, true);
  };
  $('.snap', el).onclick = snap; $('.redo', el).onclick = () => { k--; draw(); }; $('.cancel', el).onclick = () => solve(el);
  $('.paint', el).onclick = () => { stop(); col = EMPTY(); review(el); }; $('.flip', el).onclick = () => { facing = facing === 'user' ? 'environment' : 'user'; open(); };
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
function review(el, note = '', scanned = false) {
  stop(); let pen = 0;
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${scanned ? t('Does this match your cube?', 'Có giống khối của bạn không?') : t('Paint your cube', 'Tô màu khối của bạn')}</h1><p>${t('Hold it with yellow on top and green facing you. Pick a colour, then tap the stickers.', 'Cầm khối với mặt vàng ở trên và xanh lá quay về phía bạn. Chọn màu rồi chạm vào từng ô.')}</p>${note ? `<p class="note">${note}</p>` : ''}</header>
    <div class="reviewgrid"><div><div class="netbox"></div><div class="pal" role="radiogroup" aria-label="${t('Colour', 'Màu')}">${HEX.map((h, i) => `<button role="radio" data-p="${i}" style="--c:${h}" aria-label="${t(NAMES[i])}"><span></span></button>`).join('')}</div></div>
    <div><div class="stage small"></div><p class="why" aria-live="polite"></p><p class="row"><button class="btn primary ok">${t('Solve it', 'Giải thôi')}</button><button class="btn ghost again">${t('Scan with the camera', 'Quét bằng máy ảnh')}</button><button class="btn ghost clear">${t('Clear', 'Xóa hết')}</button></p></div></div></div>`;
  const v = new CubeView($('.stage', el), viewOpts({ slices: false }));
  const draw = () => {
    const full = col.every(c => c >= 0), r = full ? K.fromColors(col) : { error: 'part' };
    $('.netbox', el).innerHTML = net(col, { bad: r.at || [], tap: true });
    v.setState(col.map(c => (c < 0 ? -1 : c * 9)));
    $$('[data-p]', el).forEach((b, i) => { const n = col.filter(c => c === i).length; $('span', b).textContent = n; b.classList.toggle('over', n > 9); b.setAttribute('aria-checked', i === pen); });
    $('.ok', el).disabled = !r.state; $('.why', el).textContent = r.error === 'part' ? t(`${col.filter(c => c < 0).length} stickers to go.`, `Còn ${col.filter(c => c < 0).length} ô chưa tô.`) : r.error ? t(WHY[r.error]) : t('This cube can be solved.', 'Khối này giải được.'); $('.why', el).className = `why ${r.state ? 'good' : r.error === 'part' ? '' : 'err'}`;
    return r;
  };
  const paint = e => { const i = e.target.dataset?.i; if (i == null) return; if (i % 9 === 4) return toast(t('Centres are fixed.', 'Các viên tâm là cố định.')); col[i] = pen; click(400, 0.03); draw(); };
  $('.netbox', el).onclick = paint; $('.netbox', el).onkeydown = e => { if (e.key === 'Enter') { const i = e.target.dataset?.i; paint(e); $(`[data-i="${i}"]`, el)?.focus(); } };
  $$('[data-p]', el).forEach(b => b.onclick = () => { pen = +b.dataset.p; draw(); });
  keyFn = e => { if (e.key >= '1' && e.key <= '6') { pen = +e.key - 1; draw(); } };
  $('.again', el).onclick = () => camera(el); $('.clear', el).onclick = () => { col = EMPTY(); draw(); };
  $('.ok', el).onclick = () => { const r = K.fromColors(col); if (r.state) { earn(10, 'scan'); result(el, r.state); } };
  draw();
}

let worker;
const quick = s => new Promise((ok, bad) => { // two-phase search in the background; first use builds its tables
  worker ||= new Worker(new URL('./short.worker.js', import.meta.url));
  worker.onerror = bad; worker.onmessage = e => ok(K.parse(e.data)); worker.postMessage(K.toKociemba(s));
});
export function result(el, s) {
  stop(); s = K.standardHold(s);
  if (isSolved(s)) { el.innerHTML = `<div class="wrap finish"><h1>${t('It is already solved.', 'Khối này đã xong rồi.')}</h1><p><a class="btn primary" href="#learn">${t('Learn to do it yourself', 'Học để tự giải')}</a></p></div>`; return; }
  const steps = K.solveSteps(s), total = steps.reduce((a, b) => a + b.moves.length, 0), at = K.stageOf(s);
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${t('Your solution', 'Lời giải của bạn')}</h1><p>${at ? t(`Nice: ${at} of 7 stages are already done. `, `Hay quá: đã xong ${at}/7 chặng. `) : ''}${t('Start with yellow on top and green facing you. The pink arrow shows the next turn.', 'Bắt đầu với mặt vàng ở trên, xanh lá quay về phía bạn. Mũi tên hồng chỉ bước xoay tiếp theo.')}</p>
    <div class="seg"><button data-q="0" aria-pressed="true">${t(`Learn it (${total} turns)`, `Để học (${total} bước)`)}</button><button data-q="1" aria-pressed="false">${t('Shortest way (about 20)', 'Cách ngắn (khoảng 20 bước)')}</button></div></header><ol class="rail"></ol><div class="holder"></div><p class="row under"></p></div>`;
  let p;
  const learnWay = () => {
    const list = withText(steps).map(x => ({ ...x, title: `<small>${x.stage + 1}/7 ${t(STAGE[x.stage])}</small>${x.title}` }));
    p = new Player($('.holder', el), { state: s, steps: list, big: true, onEnd: won, onStep: i => { $$('.rail li', el).forEach((li, k) => { li.className = k < steps[i].stage ? 'past' : k === steps[i].stage ? 'on' : ''; }); $('.under', el).innerHTML = `<a class="btn small ghost" href="#lesson/${steps[i].stage + 3}">${t('Lesson for this stage', 'Bài học cho chặng này')}: ${lessonName(steps[i].stage + 2)}</a>`; } });
  };
  const rail = () => { $('.rail', el).innerHTML = STAGE.map((x, i) => `<li><button data-g="${i}" ${steps.some(q => q.stage === i) ? '' : 'disabled'}>${t(x)}</button></li>`).join(''); $$('[data-g]', el).forEach(b => b.onclick = () => { p.stop(); p.jump(p.flat.findIndex(f => p.steps[f.si].stage === +b.dataset.g)); }); };
  const won = () => { confetti(); chime(); };
  const shortWay = async () => {
    $('.rail', el).innerHTML = ''; $('.under', el).innerHTML = ''; $('.holder', el).innerHTML = `<p class="wait">${t('Searching for a short solution. The first time takes a few seconds.', 'Đang tìm lời giải ngắn. Lần đầu mất vài giây.')}</p>`;
    try {
      const moves = await quick(s); if (!$('.wait', el)) return;
      p = new Player($('.holder', el), { state: s, big: true, onEnd: won, steps: [{ moves, title: t(`${moves.length} turns`, `${moves.length} bước`), text: t('A computer found this by searching, so there is no human reason behind each turn. No cube ever needs more than 20. Keep green in front and yellow on top the whole time.', 'Máy tính tìm ra bằng cách dò, nên từng bước không có lý do như người giải. Không khối nào cần quá 20 bước. Luôn giữ xanh lá ở trước và vàng ở trên.') }] });
    } catch { $('.holder', el).innerHTML = `<p class="wait">${t('The short search did not run in this browser. The learning way still works.', 'Trình duyệt này không chạy được phần tìm lời giải ngắn. Bạn vẫn dùng được cách để học.')}</p>`; }
  };
  $$('[data-q]', el).forEach(b => b.onclick = () => { $$('[data-q]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); p?.stop(); if (b.dataset.q === '1') shortWay(); else { rail(); learnWay(); } });
  keyFn = e => p?.key(e) && e.preventDefault();
  rail(); learnWay();
}
