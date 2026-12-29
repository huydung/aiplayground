import * as K from './cube.js';
import { S, t, hold, $, $$, earn, chime, click, iso, num, Player } from './ui.js';
import { FACTS, factCard } from './texts.js';
import { AS_OF, SRC, RECORDS, TIMELINE, NEWS, TABLE, TIPS, QUIZ } from './history.js';
import { PATTERNS } from './algs.js';

const src = k => `<a class="src" href="${SRC[k][1]}" target="_blank" rel="noopener">${SRC[k][0]}</a>`;
const d = s => (S.lang === 'vi' ? s.replace('.', ',') : s);
let raf = 0;
export const stop = () => cancelAnimationFrame(raf);

export function explore(el) {
  const m = hold('explore', () => ({ tab: 1, order: QUIZ.map((_, i) => i).sort(() => Math.random() - 0.5), k: 0, score: 0, said: null }));
  const toc = [['race', t('The race', 'Cuộc đua')], ['news', t('News', 'Tin mới')], ['records', t('Records', 'Kỷ lục')], ['story', t('Story', 'Lịch sử')], ['facts', t('Fun facts', 'Chuyện thú vị')], ['tricks', t('Patterns', 'Xếp hình')], ['tips', t('Tips', 'Mẹo')], ['quiz', t('True or false', 'Đúng hay sai')]];
  el.innerHTML = `<div class="wrap"><header class="phead"><h1>${t('Fifty years of twisting', 'Hơn năm mươi năm xoay')}</h1><nav class="toc">${toc.map(([k, n]) => `<button data-to="${k}">${n}</button>`).join('')}</nav></header>

  <section id="race"><h2>${t('How fast is 2.51 seconds?', '2,51 giây nhanh cỡ nào?')}</h2><p>${t('Start all four at once, in real time.', 'Cho cả bốn chạy cùng lúc, đúng thời gian thật.')}</p><div class="lanes"></div><p class="row"><button class="btn primary go">${t('Start the race', 'Bắt đầu')}</button></p>
    <h3>${t('The 3×3 world record, year by year', 'Kỷ lục thế giới 3×3 qua từng năm')}</h3><div class="chart"></div><p class="muted readout" aria-live="polite"></p>${src('hist')}</section>

  <section id="news"><h2>${t('News', 'Tin mới')}</h2><p class="muted">${t('As of', 'Cập nhật đến')} ${t(AS_OF)}</p><div class="news">${NEWS.map(n => `<article><time>${t(n[0])}</time><div><h3>${t(n[1])}</h3><p>${t(n[2])}</p>${src(n[3])}</div></article>`).join('')}</div></section>

  <section id="records"><h2>${t('Records', 'Kỷ lục')}</h2><p class="muted">${t('Seconds, as of', 'Đơn vị giây, tính đến')} ${t(AS_OF)}. <a href="https://www.worldcubeassociation.org/results/records" target="_blank" rel="noopener">${t('Live list at the WCA', 'Danh sách mới nhất tại WCA')}</a></p>
    <div class="seg"><button data-r="1" aria-pressed="true">${t('World', 'Thế giới')}</button><button data-r="5" aria-pressed="false">${t('Vietnam', 'Việt Nam')}</button></div><div class="tablebox"></div></section>

  <section id="story"><h2>${t('The story', 'Câu chuyện')}</h2><ol class="line">${TIMELINE.map(x => `<li><b>${x[0]}</b><div><h3>${t(x[1])}</h3><p>${t(x[2])}</p>${src(x[3])}</div></li>`).join('')}</ol></section>

  <section id="facts"><h2>${t('Fun facts', 'Chuyện thú vị')}</h2><div class="facts">${FACTS.map(factCard).join('')}</div></section>

  <section id="tricks"><h2>${t('Patterns to show off', 'Những hình để khoe')}</h2><p>${t('Start from a solved cube. Do the moves backwards to undo.', 'Bắt đầu từ khối đã giải xong. Làm ngược lại để trở về.')}</p><div class="cases">${PATTERNS.map((p, i) => `<button class="case" data-p="${i}">${iso(K.apply(K.SOLVED, p.alg))}<b>${t(p.name)}</b></button>`).join('')}</div><div class="holder"></div></section>

  <section id="tips"><h2>${t('Tips and tricks', 'Mẹo hay')}</h2><div class="tips">${TIPS.map(x => `<details><summary>${t(x[0])}</summary><p>${t(x[1])}</p></details>`).join('')}</div></section>

  <section id="quiz"><h2>${t('True or false?', 'Đúng hay sai?')}</h2><div class="tf"></div></section></div>`;

  $$('[data-to]', el).forEach(b => b.onclick = () => $(`#${b.dataset.to}`, el).scrollIntoView({ behavior: 'smooth' }));

  // race
  const mine = Math.min(...S.solves.map(s => (s.p === 'DNF' ? Infinity : s.t + (s.p ? 2000 : 0)))), lanes = [[t('Robot, 2026', 'Robot, 2026'), 0.081, '#cf1130'], ['Xuanyi Geng, 2026', 2.51, '#ff7a0f'], ['Feliks Zemdegs, 2016', 4.73, '#00a651'], ['Minh Thai, 1982', 22.95, '#0a56d6']];
  if (mine < Infinity) lanes.push([t('You', 'Bạn'), mine / 1000, '#17191f']);
  $('.lanes', el).innerHTML = lanes.map(([n, , c]) => `<div class="lane"><span>${n}</span><div><i style="--c:${c}"></i></div><b>–</b></div>`).join('');
  const race = () => { stop(); const t0 = m.t0, rows = $$('.lane', el), beat = new Set(); const f = now => { const s = Math.max(0, now - t0) / 1000; let on = false; lanes.forEach(([, x], i) => { const k = Math.min(1, s / x); $('i', rows[i]).style.transform = `scaleX(${k})`; $('b', rows[i]).textContent = num(Math.min(s, x), x < 1 ? 3 : 2); if (k < 1) on = true; else if (!beat.has(i)) { beat.add(i); if (now - t0 < x * 1000 + 200) click(600, 0.1); } }); if (on && el.isConnected) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); };
  $('.go', el).onclick = () => { m.t0 = performance.now(); race(); }; if (m.t0) race();

  chart($('.chart', el), $('.readout', el), m);

  const table = k => { $('.tablebox', el).innerHTML = `<table><thead><tr><th>${t('Event', 'Nội dung')}</th><th>${t('Single', 'Đơn')}</th><th>${t('Average', 'Trung bình')}</th></tr></thead><tbody>${TABLE.map(r => `<tr><th>${Array.isArray(r[0]) ? t(r[0]) : r[0]}</th><td><b>${d(r[k])}</b>${r[k + 1]}</td><td><b>${d(r[k + 2])}</b>${r[k + 3]}</td></tr>`).join('')}</tbody></table>${src('vn')}`; };
  const tab = () => { $$('[data-r]', el).forEach(x => x.setAttribute('aria-pressed', +x.dataset.r === m.tab)); table(m.tab); };
  tab(); $$('[data-r]', el).forEach(b => b.onclick = () => { m.tab = +b.dataset.r; tab(); });

  const pattern = () => { const p = PATTERNS[m.p]; new Player($('#tricks .holder', el), { state: K.SOLVED, steps: [{ moves: K.parse(p.alg), title: t(p.name), text: t(p.note) }], save: m.play }); };
  if (m.p != null) pattern();
  $$('[data-p]', el).forEach(b => b.onclick = () => { m.p = +b.dataset.p; m.play = {}; pattern(); $('#tricks .holder', el).scrollIntoView({ block: 'nearest', behavior: 'smooth' }); });

  // true or false
  const { order } = m, tf = $('.tf', el);
  const ask = () => {
    const { k, score } = m;
    if (k === order.length) { tf.innerHTML = `<p class="huge">${score}/${order.length}</p><p>${score >= 8 ? t('You could teach this.', 'Bạn dạy lại được rồi đấy.') : t('The answers are all on this page. Have another go.', 'Mọi đáp án đều có trên trang này. Thử lại nhé.')}</p><button class="btn primary">${t('Play again', 'Chơi lại')}</button>`; $('.btn', tf).onclick = () => { m.k = m.score = 0; ask(); }; return; }
    const q = QUIZ[order[k]], ok = m.said === q[1];
    tf.innerHTML = `<p class="muted">${k + 1}/${order.length}</p><p class="q">${t(q[0])}</p><p class="row">${m.said == null ? `<button class="btn yes" data-v="1">${t('True', 'Đúng')}</button><button class="btn no" data-v="0">${t('False', 'Sai')}</button>` : `<button class="btn primary">${t('Next', 'Tiếp')}</button>`}</p><p class="say" aria-live="polite">${m.said == null ? '' : `${ok ? t('Right.', 'Chính xác.') : t('No.', 'Không phải.')} ${t(q[2])}`}</p>`;
    $$('[data-v]', tf).forEach(b => b.onclick = () => { m.said = b.dataset.v === '1'; const good = m.said === q[1]; if (good) m.score++; click(good ? 660 : 130, 0.18); ask(); $('.row .btn', tf).focus({ preventScroll: true }); });
    if (m.said != null) $('.row .btn', tf).onclick = () => { m.said = null; m.k++; if (m.k === order.length) { if (m.score >= 8) { earn(20, 'quiz'); chime(); } else earn(5); } ask(); };
  };
  ask();
}

// Step chart: the record holds until someone beats it, so the line is flat, then drops.
function chart(el, out, m) {
  const W = 720, H = 300, x = y => 44 + (y - 1981) / 47 * (W - 60), y = v => 16 + (24 - v) / 24 * (H - 46);
  let path = ''; RECORDS.forEach(([yr, s], i) => { path += i ? `H${x(yr)}V${y(s)}` : `M${x(yr)} ${y(s)}`; }); path += `H${x(2027)}`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${t('World record falling from 22.95 seconds in 1982 to 2.51 in 2026', 'Kỷ lục thế giới giảm từ 22,95 giây năm 1982 xuống 2,51 năm 2026')}">${[0, 5, 10, 15, 20].map(v => `<path d="M44 ${y(v)}H${W - 10}" stroke="#cdd3db"/><text x="36" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}${[1982, 1990, 2003, 2010, 2018, 2026].map(v => `<text x="${x(v)}" y="${H - 6}" text-anchor="middle">${v}</text>`).join('')}
    <path d="${path}" fill="none" stroke="#0a56d6" stroke-width="3" stroke-linejoin="round"/><text class="gap" x="${(x(1982) + x(2003)) / 2}" y="${y(22.95) + 20}" text-anchor="middle">${t('21 years without a competition', '21 năm không có giải đấu')}</text>
    ${RECORDS.map(([yr, s, n], i) => `<g data-i="${i}" tabindex="0" role="button" aria-label="${yr}: ${n}, ${s}"><circle cx="${x(yr)}" cy="${y(s)}" r="13" fill="transparent"/><circle class="pt" cx="${x(yr)}" cy="${y(s)}" r="5" fill="#fff" stroke="#0a56d6" stroke-width="3"/></g>`).join('')}</svg>`;
  const pick = i => { m.year = i; $$('[data-i]', el).forEach(g => g.classList.toggle('on', +g.dataset.i === i)); const r = RECORDS[i]; out.textContent = `${r[0]}: ${r[2]}, ${num(r[1])} ${t('seconds', 'giây')}`; };
  $$('[data-i]', el).forEach(g => { g.onpointerenter = g.onfocus = g.onclick = () => pick(+g.dataset.i); }); pick(m.year ?? RECORDS.length - 1); el.scrollLeft = 9999;
}
