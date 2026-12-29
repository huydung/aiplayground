import * as K from './cube.js';
import { S, save, t, hold, drop, $, $$, earn, confetti, chime, click, time, num, top, net, alg, Player, Pad, isSolved } from './ui.js';
import { OLL, PLL } from './algs.js';
import { RECORDS } from './history.js';
import { openWith } from './solve.js';

let keyDown = null, keyUp = null, raf = 0;
export const onKey = e => keyDown?.(e);
export const onKeyUp = e => keyUp?.(e);
export const stop = () => { keyDown = keyUp = null; cancelAnimationFrame(raf); };

export function practice(el, tab = 'timer') {
  stop();
  const tabs = [['timer', t('Timer', 'Bấm giờ')], ['formulas', t('Faster formulas', 'Công thức nhanh')], ['play', t('Free play', 'Chơi tự do')]];
  el.innerHTML = `<div class="wrap"><nav class="tabs">${tabs.map(([k, n]) => `<a href="#practice/${k}" ${k === tab ? 'aria-current="page"' : ''}>${n}</a>`).join('')}</nav><div class="body"></div></div>`;
  ({ timer, formulas, play })[tab]?.($('.body', el));
}

// ---------- timer ----------
const val = s => (s.p === 'DNF' ? Infinity : s.t + (s.p === '+2' ? 2000 : 0));
/** Average of the last n as in competition: drop the best and worst, mean the rest. */
export const avg = (list, n) => { if (list.length < n) return null; const v = list.slice(-n).map(val).sort((a, b) => a - b).slice(1, -1); return v.at(-1) === Infinity ? Infinity : v.reduce((a, b) => a + b, 0) / v.length; };
function timer(el) {
  const m = hold('timer', () => ({ scr: K.randomMoves(20), phase: 'idle', t0: 0, insp: 0, pen: '', first: true, last: 0, pad: {} })); let holdAt = 0, pad = null;
  S.vtimer ??= false; S.inspect ??= true;
  el.innerHTML = `<div class="timerbar"><div class="seg"><button data-v="0" aria-pressed="${!S.vtimer}">${t('My real cube', 'Khối thật')}</button><button data-v="1" aria-pressed="${S.vtimer}">${t('On-screen cube', 'Khối trên màn hình')}</button></div><label class="chk" ${S.vtimer ? 'hidden' : ''}><input type="checkbox" ${S.inspect ? 'checked' : ''}> ${t('15 s inspection', '15 giây quan sát')}</label></div>
    <div class="scr"><div class="scrtext"></div><button class="btn small ghost">${t('New scramble', 'Xáo kiểu khác')}</button></div>
    <div class="clock" tabindex="0" role="timer"><div class="digits">${num(0)}</div><p></p></div><div class="vcube"></div>
    <div class="timergrid"><section><h2>${t('Your times', 'Kết quả của bạn')}</h2><dl class="stats wide"></dl><div class="trend"></div><div class="solves"></div></section><section class="versus"></section></div>`;
  const dig = $('.digits', el), help = $('.clock p', el), clock = $('.clock', el);
  const idleText = () => S.vtimer ? t('The clock starts with your first turn.', 'Đồng hồ chạy khi bạn xoay lần đầu.') : S.inspect ? t('Scramble your cube first. Then press space or tap here to start looking.', 'Xáo khối trước. Rồi bấm phím cách hoặc chạm vào đây để bắt đầu quan sát.') : t('Scramble your cube. Hold space or hold here, let go to start.', 'Xáo khối. Giữ phím cách hoặc giữ ở đây, thả ra để bắt đầu.');
  const lookText = () => t('Look for the white edges. Hold, then let go to start.', 'Tìm các cạnh trắng. Giữ, rồi thả ra để bắt đầu.');
  const set = p => { m.phase = p; clock.dataset.phase = p; document.body.classList.toggle('timing', p === 'run' && !S.vtimer); };
  const scramble = () => { m.scr = K.randomMoves(20); drawScr(); };
  const drawScr = again => {
    $('.scrtext', el).innerHTML = `<span class="alg">${m.scr.map(m => `<b class="mv">${m}</b>`).join('')}</span><details><summary>${t('What it should look like', 'Khối sẽ trông thế này')}</summary>${net(K.colors(K.apply(K.SOLVED, m.scr)))}<p class="muted">${t('Start solved, yellow on top, green facing you.', 'Bắt đầu từ khối đã xong, vàng ở trên, xanh lá quay về phía bạn.')}</p></details>`;
    if (pad && !again) { pad.set(K.apply(K.SOLVED, m.scr)); pad.locked = false; m.first = true; m.set = true; }
  };
  const tick = () => {
    if (!el.isConnected) return; raf = requestAnimationFrame(tick);
    const now = performance.now();
    if (m.phase === 'run') dig.textContent = time(now - m.t0);
    if (m.phase === 'inspect' || (m.phase === 'ready' && m.insp)) {
      const left = 15 - (now - m.insp) / 1000; m.pen = left < -2 ? 'DNF' : left < 0 ? '+2' : ''; dig.textContent = left > 0 ? Math.ceil(left) : m.pen;
      if (m.phase === 'ready' && now - holdAt > 300) clock.dataset.phase = 'go';
    } else if (m.phase === 'ready' && now - holdAt > 300) clock.dataset.phase = 'go';
  };
  const begin = () => { m.t0 = performance.now(); m.insp = 0; set('run'); help.textContent = S.vtimer ? '' : t('Tap or press any key to stop', 'Chạm hoặc bấm phím bất kỳ để dừng'); };
  const end = () => {
    const ms = Math.round(performance.now() - m.t0); set('idle'); dig.textContent = time(m.last = ms);
    S.solves.push({ t: ms, p: m.pen, d: Date.now(), s: m.scr.join(' ') }); if (S.solves.length > 1000) S.solves.shift();
    const v = val(S.solves.at(-1)), prev = Math.min(...S.solves.slice(0, -1).map(val));
    m.pen = ''; earn(10, 'timed'); if (v < 60000) earn(0, 'sub60'); if (v < 22950) earn(0, 'minh');
    help.textContent = v < prev && S.solves.length > 1 ? t('New personal best!', 'Kỷ lục cá nhân mới!') : idleText(); if (v < prev) { confetti(); chime(); }
    scramble(); draw();
  };
  const down = () => {
    if (S.vtimer) return false;
    if (m.phase === 'run') { end(); down.just = true; return true; }
    if (m.phase === 'idle' && S.inspect) { m.insp = performance.now(); set('inspect'); down.just = true; help.textContent = lookText(); return true; }
    if (m.phase === 'idle' || m.phase === 'inspect') { holdAt = performance.now(); set('ready'); }
    return true;
  };
  const up = () => {
    if (S.vtimer) return; if (down.just) { down.just = false; return; }
    if (m.phase !== 'ready') return;
    if (performance.now() - holdAt > 300) begin(); else { set(m.insp ? 'inspect' : 'idle'); help.textContent = t('Hold a little longer, until it turns green.', 'Giữ lâu hơn một chút, đến khi chuyển xanh.'); }
  };
  clock.addEventListener('pointerdown', e => { e.preventDefault(); clock.setPointerCapture(e.pointerId); down(); }); clock.addEventListener('pointerup', up);
  clock.addEventListener('pointercancel', () => { if (m.phase === 'ready') set(m.insp ? 'inspect' : 'idle'); });
  keyDown = e => {
    if (S.vtimer) { if (pad.key(e)) e.preventDefault(); return; }
    if (m.phase === 'run') { e.preventDefault(); if (!e.repeat) down(); return; }
    if (e.key === ' ') { if (e.target.closest?.('button,a,summary,input')) e.target.blur(); e.preventDefault(); if (!e.repeat) down(); }
    if (e.key === 'Escape') { m.insp = 0; m.pen = ''; set('idle'); m.last = 0; dig.textContent = num(0); help.textContent = idleText(); }
  };
  keyUp = e => { if (S.vtimer) return; if (e.key === ' ' || down.just) { e.preventDefault(); up(); } };
  $('.scr .btn', el).onclick = e => { e.target.blur(); if (m.phase !== 'run') scramble(); };
  $('.chk input', el).onchange = e => { S.inspect = e.target.checked; save(); m.insp = 0; set('idle'); help.textContent = idleText(); e.target.blur(); };
  $$('[data-v]', el).forEach(b => b.onclick = () => { S.vtimer = b.dataset.v === '1'; save(); drop('timer'); practice(el.closest('main'), 'timer'); });
  const draw = () => {
    const l = S.solves, best = l.length ? Math.min(...l.map(val)) : null;
    $('.stats', el).innerHTML = [[t('Best', 'Nhanh nhất'), time(best)], [t('Average of 5', 'Trung bình 5'), time(avg(l, 5))], [t('Average of 12', 'Trung bình 12'), time(avg(l, 12))], [t('Solves', 'Số lượt'), l.length]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
    $('.trend', el).innerHTML = trend(l.slice(-50).map(val));
    $('.solves', el).innerHTML = l.length ? `<ol reversed>${l.slice(-12).reverse().map((s, i) => { const k = l.length - 1 - i; return `<li><b>${time(val(s))}</b><span>${new Date(s.d).toLocaleDateString(S.lang === 'vi' ? 'vi-VN' : 'en-GB', { day: 'numeric', month: 'short' })}</span><button data-k="${k}" data-p="+2" aria-pressed="${s.p === '+2'}">+2</button><button data-k="${k}" data-p="DNF" aria-pressed="${s.p === 'DNF'}">DNF</button><button data-k="${k}" data-p="x" aria-label="${t('Delete', 'Xóa')}">×</button></li>`; }).join('')}</ol>` : `<p class="muted">${t('Your times will appear here. The average of 5 drops your best and worst, just as in competition.', 'Thời gian của bạn sẽ hiện ở đây. Trung bình 5 bỏ lượt nhanh nhất và chậm nhất, giống khi thi đấu.')}</p>`;
    $$('[data-k]', el).forEach(b => b.onclick = () => { const s = l[b.dataset.k], p = b.dataset.p; if (p === 'x') l.splice(b.dataset.k, 1); else s.p = s.p === p ? '' : p; save(); b.blur(); draw(); });
    // Where would this time have stood in history?
    const beat = best && best < Infinity ? RECORDS.filter(r => r[1] * 1000 > best).at(-1) : null, goal = best == null ? null : RECORDS[0][1] * 1000 < best ? RECORDS[0] : RECORDS.find(r => r[1] * 1000 < best);
    $('.versus', el).innerHTML = `<h2>${t('You against history', 'Bạn so với lịch sử')}</h2>${best == null || best === Infinity ? `<p>${t('Record a time and see which year’s world record you would have beaten.', 'Ghi một lượt giải để xem bạn vượt được kỷ lục thế giới của năm nào.')}</p>` : beat ? `<p class="huge">${beat[0]}</p><p>${t(`Your ${time(best)} would have beaten the world record of ${beat[0]}: ${beat[2]}, ${num(beat[1])} s.`, `${time(best)} của bạn nhanh hơn kỷ lục thế giới năm ${beat[0]}: ${beat[2]}, ${num(beat[1])} giây.`)}</p>` : `<p class="huge">${num(best / 1000 / 22.95, 1)}×</p><p>${t('That is how many times longer you take than the 1982 champion, Minh Thai (22.95 s). Watch this number shrink.', 'Bạn chậm hơn nhà vô địch 1982, Minh Thái (22,95 giây), bấy nhiêu lần. Hãy xem con số này nhỏ dần.')}</p>`}${goal && beat ? `<p class="muted">${t('Next to beat', 'Mốc tiếp theo')}: ${goal[2]}, ${goal[0]}, ${num(goal[1])} s</p>` : ''}
      <h3>${t('What is a good time?', 'Bao nhiêu là nhanh?')}</h3><p>${t('Two minutes is a solid first goal with the beginner method. One minute comes from smooth hands, with no new formulas. Around 30 seconds you need faster formulas.', 'Hai phút là mục tiêu đầu tiên hợp lý với cách giải cơ bản. Một phút đến từ đôi tay nhuần nhuyễn, chưa cần công thức mới. Khoảng 30 giây thì cần công thức nhanh hơn.')}</p>`;
  };
  if (S.vtimer) {
    clock.classList.add('mini');
    pad = new Pad($('.vcube', el), { slices: true, save: m.pad, onMove: (mv, s, undone) => { if (m.first && !undone && !'xyz'.includes(mv[0])) { m.first = false; begin(); } if (m.phase === 'run' && isSolved(s)) { pad.locked = true; end(); } } });
  }
  drawScr(!!m.set); draw(); set(m.phase === 'ready' ? (m.insp ? 'inspect' : 'idle') : m.phase); dig.textContent = m.last ? time(m.last) : num(0);
  help.textContent = m.phase === 'inspect' ? lookText() : m.phase === 'run' ? '' : idleText(); raf = requestAnimationFrame(tick);
}
function trend(v) {
  v = v.filter(x => x < Infinity); if (v.length < 3) return '';
  const lo = Math.min(...v), hi = Math.max(...v), y = x => 70 - (x - lo) / (hi - lo || 1) * 56, x = i => 6 + i / (v.length - 1) * 288;
  return `<svg viewBox="0 0 300 84" role="img" aria-label="${t('Recent times', 'Các lượt gần đây')}"><polyline points="${v.map((a, i) => `${x(i).toFixed(1)},${y(a).toFixed(1)}`).join(' ')}" fill="none" stroke="#0a56d6" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${x(v.length - 1)}" cy="${y(v.at(-1))}" r="4.5" fill="#0a56d6"/><circle cx="${x(v.indexOf(lo))}" cy="${y(lo)}" r="4.5" fill="#00a651"/></svg><p class="muted">${t('Lower is faster. Green marks your best.', 'Càng thấp càng nhanh. Chấm xanh lá là lượt tốt nhất.')}</p>`;
}

// ---------- faster formulas: learn, then recall on a growing schedule ----------
const DAYS = [0, 1, 3, 7, 16, 35];
const caseState = a => K.apply(K.SOLVED, K.invert(a.alg));
const pic = a => PLL.includes(a) ? top(caseState(a)) : top(caseState(a), { focus: new Set(a.kind === 'edges' ? [1, 3, 4, 5, 7] : [0, 1, 2, 3, 4, 5, 6, 7, 8]) });
function formulas(el) {
  const all = [...OLL, ...PLL], due = all.filter(a => S.algs[a.id] && S.algs[a.id].due <= Date.now()), known = all.filter(a => S.algs[a.id]?.box >= 2).length;
  const group = (title, text, list) => `<h2>${title}</h2><p>${text}</p><div class="cases">${list.map(a => `<button class="case" data-id="${a.id}">${pic(a)}<b>${t(a.name)}</b><span>${a.alg}</span><i style="--n:${S.algs[a.id]?.box || 0}"></i></button>`).join('')}</div>`;
  el.innerHTML = `<header class="phead"><h1>${t('Sixteen formulas, far fewer turns', 'Mười sáu công thức, bớt nhiều bước xoay')}</h1><p>${t('They replace lessons 6 to 9. Learn one a day. Turn the top so your cube matches the picture (seen from above), then go.', 'Dùng thay cho bài 6 đến bài 9. Mỗi ngày học một công thức. Xoay tầng trên cho khối giống hình (nhìn từ trên xuống), rồi làm.')}</p>
    <p class="row">${due.length ? `<button class="btn primary drill">${t(`Review ${due.length} due today`, `Ôn ${due.length} công thức hôm nay`)}</button>` : ''}<span class="muted">${t(`${known} of 16 sticking`, `Đã nhớ ${known}/16`)}</span></p></header><div class="open"></div>
    ${group(t('First: make the top yellow', 'Trước hết: làm mặt trên vàng hết'), t('One for the cross, one for the corners.', 'Một công thức cho chữ thập, một cho các góc.'), OLL)}${group(t('Then: put the top pieces in order', 'Sau đó: xếp đúng vị trí các viên tầng trên'), t('One for the corners, one for the edges.', 'Một công thức cho góc, một cho cạnh.'), PLL)}`;
  const m = hold('formulas'), box = $('.open', el); // m.open: [id, quiz, ids still to review], m.shown: answer visible
  const open = (a, quiz, rest = [], again) => {
    const s = caseState(a); if (!again) { m.open = [a.id, quiz, rest.map(x => x.id)]; m.shown = false; m.p = {}; }
    if (quiz) {
      box.innerHTML = `<div class="flash"><h2>${t(a.name)}</h2><div class="split"><div class="left">${pic(a)}</div><div class="right"><p>${t('Do it on your cube or say it in your head. Then check.', 'Làm trên khối của bạn hoặc đọc thầm. Rồi kiểm tra.')}</p><button class="btn primary">${t('Show the answer', 'Xem đáp án')}</button></div></div></div>`;
      const answer = () => { m.shown = true; $('.right', box).innerHTML = `${alg(a.alg)}<p class="row"><button class="btn primary" data-g="1">${t('I had it', 'Tôi nhớ đúng')}</button><button class="btn ghost" data-g="0">${t('Not yet', 'Chưa nhớ')}</button></p>`; $$('[data-g]', box).forEach(b => b.onclick = () => { const q = S.algs[a.id], n = b.dataset.g === '1' ? Math.min(5, q.box + 1) : 0; S.algs[a.id] = { box: n, due: Date.now() + DAYS[n] * 864e5 }; earn(5); if (rest.length) open(rest[0], true, rest.slice(1)); else { m.open = null; formulas(el); } }); };
      $('.btn', box).onclick = answer; if (m.shown) answer();
    } else {
      box.innerHTML = `<div class="flash"><h2>${t(a.name)}</h2><div class="holder"></div><p class="row">${S.algs[a.id] ? '' : `<button class="btn primary add">${t('Add to my reviews', 'Thêm vào phần ôn')}</button>`}<button class="btn ghost shut">${t('Close', 'Đóng')}</button></p></div>`;
      const p = new Player($('.holder', box), { state: s, steps: [{ moves: K.parse(a.alg), text: t('Go slowly and find a finger for every turn. Speed comes by itself.', 'Làm chậm và tìm ngón tay cho từng bước. Tốc độ sẽ tự đến.') }], save: m.p }); keyDown = e => p.key(e) && e.preventDefault();
      if ($('.add', box)) $('.add', box).onclick = () => { S.algs[a.id] = { box: 1, due: Date.now() + 864e5 }; m.open = null; earn(5); formulas(el); }; $('.shut', box).onclick = () => { m.open = null; box.innerHTML = ''; keyDown = null; };
    }
    if (!again) box.scrollIntoView({ block: 'start', behavior: 'smooth' });
  };
  $$('.case', el).forEach(b => b.onclick = () => open(all.find(a => a.id === b.dataset.id)));
  if (due.length) $('.drill', el).onclick = () => open(due[0], true, due.slice(1));
  const find = id => all.find(a => a.id === id); if (m.open) open(find(m.open[0]), m.open[1], m.open[2].map(find), true);
}

function play(el) {
  el.innerHTML = `<div class="split playbox"><div class="left"></div><div class="right"><h1>${t('Just play', 'Cứ chơi thôi')}</h1><p>${t('Middle slices turn too. Drag a sticker, or use the keyboard: R L U D F B, hold Shift for the reverse.', 'Các lát giữa cũng xoay được. Kéo miếng dán, hoặc dùng bàn phím: R L U D F B, giữ Shift để xoay ngược.')}</p><p class="row"><button class="btn primary" data-a="mix">${t('Scramble', 'Xáo')}</button><button class="btn ghost" data-a="reset">${t('Reset', 'Về ban đầu')}</button><button class="btn ghost" data-a="help">${t('Solve from here', 'Giải từ đây')}</button></p><label class="field">${t('Or type a sequence', 'Hoặc gõ một chuỗi')}<input type="text" placeholder="R U R' U'" autocomplete="off" autocapitalize="off" spellcheck="false"></label><p class="say" aria-live="polite"></p></div></div>`;
  const m = hold('play'), count = () => { $('.say', el).textContent = pad.hist.length ? `${pad.hist.length} ${t('turns', 'bước')}` : ''; };
  const pad = new Pad($('.left', el), { slices: true, save: m, onMove: (mv, s) => { count(); if (m.mixed && isSolved(s)) { m.mixed = false; confetti(); chime(); earn(20); } } });
  $('[data-a=mix]', el).onclick = async () => { pad.hist = m.hist = []; for (const x of K.randomMoves(20)) await pad.view.move(x, 90); m.mixed = true; count(); };
  $('[data-a=reset]', el).onclick = () => { m.mixed = false; pad.set(K.SOLVED); count(); };
  $('[data-a=help]', el).onclick = () => openWith(pad.state);
  $('input', el).value = m.typed || ''; $('input', el).oninput = e => { m.typed = e.target.value; };
  $('input', el).onkeydown = async e => { e.stopPropagation(); if (e.key !== 'Enter') return; for (const m of K.parse(e.target.value.replace(/[’‘]/g, "'"))) { if (!await pad.view.move(m, 220)) return; pad.done(m); } };
  count(); keyDown = e => { if (e.target.tagName !== 'INPUT' && pad.key(e)) e.preventDefault(); };
}
