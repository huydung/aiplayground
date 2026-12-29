import { S, save, t, $, $$, resetAll, drop } from './ui.js';
import * as learn from './learn.js';
import * as solve from './solve.js';
import * as practice from './practice.js';
import * as explore from './explore.js';

const main = $('main');
const PAGES = { learn: ['Learn', 'Học'], solve: ['Solve my cube', 'Giải khối của tôi'], practice: ['Practise', 'Luyện tập'], explore: ['Explore', 'Khám phá'] };
let page = 'learn';
function route() {
  const [p, arg] = (location.hash.slice(1) || 'learn').split('/');
  solve.stop(); practice.stop(); explore.stop(); document.body.classList.remove('timing');
  page = p === 'lesson' || p === 'review' ? 'learn' : PAGES[p] ? p : 'learn';
  document.documentElement.lang = S.lang; document.title = `${t(PAGES[page])} · ${t('Rubik’s Cube, step by step', 'Học giải Rubik từng bước')}`;
  $('.brand span').textContent = t('Cube School', 'Học Rubik');
  $$('[data-nav]').forEach(a => { a.textContent = t(PAGES[a.dataset.nav]); a.toggleAttribute('aria-current', a.dataset.nav === page); if (a.dataset.nav === page) a.setAttribute('aria-current', 'page'); });
  $$('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  const o = $('.opts-pop'); $('summary', o).setAttribute('aria-label', t('Settings', 'Cài đặt'));
  $('.optbody', o).innerHTML = `<label><input type="checkbox" data-o="sound" ${S.sound ? 'checked' : ''}> ${t('Turning sounds', 'Âm thanh khi xoay')}</label><label><input type="checkbox" data-o="symbols" ${S.symbols ? 'checked' : ''}> ${t('Shapes on stickers, if colours are hard to tell apart', 'Hiện ký hiệu trên ô màu, nếu khó phân biệt màu')}</label><button class="btn small ghost">${t('Erase my progress', 'Xóa tiến độ')}</button><p class="muted">${t('Progress is saved in this browser only.', 'Tiến độ chỉ lưu trong trình duyệt này.')}</p>`;
  $$('[data-o]', o).forEach(i => i.onchange = () => { S[i.dataset.o] = i.checked; save(); if (i.dataset.o === 'symbols') redraw(); });
  let sure = false; $('.btn', o).onclick = e => { if (!sure) { sure = true; e.target.textContent = t('Tap again to erase everything', 'Bấm lần nữa để xóa hết'); return; } resetAll(); drop(); o.open = false; location.hash = '#learn'; route(); };
  main.className = `p-${p}`; main.innerHTML = '';
  if (p === 'lesson' || p === 'review') learn.lesson(main, +arg - 1, p === 'review');
  else if (p === 'solve') solve.solve(main);
  else if (p === 'practice') practice.practice(main, ['timer', 'formulas', 'play'].includes(arg) ? arg : 'timer');
  else if (p === 'explore') explore.explore(main);
  else learn.home(main);
}
addEventListener('hashchange', () => { drop(); route(); scrollTo(0, 0); });
// Redraw in place: pages pick up from what they put in hold(), and the element at the top of the screen stays where it was.
function redraw() {
  const bar = $('.topbar').offsetHeight + 8, open = $$('details', main).map(d => d.open);
  let at = main, path = [];
  for (let next; (next = [...at.children].find(e => { const r = e.getBoundingClientRect(); return r.height && r.bottom > bar; })); at = next) path.push([...at.children].indexOf(next));
  const y = at.getBoundingClientRect().top, moved = scrollY > 0;
  route();
  $$('details', main).forEach((d, i) => { d.open = !!open[i]; });
  if (moved) scrollBy({ top: path.reduce((e, i) => e.children[i] || e, main).getBoundingClientRect().top - y, behavior: 'instant' });
}
addEventListener('keydown', e => {
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox' && page !== 'practice') return;
  ({ learn, solve, practice })[page]?.onKey(e);
});
addEventListener('keyup', e => page === 'practice' && practice.onKeyUp(e));
document.addEventListener('click', e => { const o = $('.opts-pop'); if (o.open && !o.contains(e.target)) o.open = false; });
$$('[data-lang]').forEach(b => b.onclick = () => { if (S.lang === b.dataset.lang) return; S.lang = b.dataset.lang; save(); redraw(); });
route();
