// Which finger makes which turn, and a drawing of it: the cube seen from the front as if it were glass.
// Each finger sits behind the layer it turns, so the picture explains the choice.
import { turns } from './cube.js';
import { t } from './ui.js';

/** { hand: 'R'|'L'|'', part: 'index'|'ring'|'wrist'|..., text } for any move. */
export function finger(m) {
  const k = m[0], n = turns(m), low = 'rludfb'.includes(k), wide = low ? t(' Hold two layers instead of one.', ' Nắm hai lớp thay vì một.') : '', K = k.toUpperCase();
  if ('xyz'.includes(k)) return { hand: '', part: 'both', text: t('Both hands: roll the whole cube, then settle back into the home grip.', 'Cả hai tay: xoay nguyên khối, rồi trở về thế cầm chuẩn.') };
  if (K === 'R' || K === 'L') {
    const right = K === 'R', up = right ? n !== 3 : n === 3;
    return { hand: K, part: 'wrist', dir: up ? 1 : -1, text: (n === 2 ? (right ? t('Right wrist, one big half turn.', 'Cổ tay phải, xoay một mạch nửa vòng.') : t('Left wrist, one big half turn.', 'Cổ tay trái, xoay một mạch nửa vòng.'))
      : right ? (up ? t('Right wrist rolls away from you. Fingers keep their hold.', 'Cổ tay phải lật ra xa bạn. Ngón tay vẫn giữ nguyên.') : t('Right wrist rolls back towards you.', 'Cổ tay phải gập về phía bạn.'))
        : (up ? t('Left wrist rolls away from you.', 'Cổ tay trái lật ra xa bạn.') : t('Left wrist rolls back towards you.', 'Cổ tay trái gập về phía bạn.'))) + wide };
  }
  if (K === 'U') return n === 2 ? { hand: 'R', part: 'index', also: 'middle', text: t('Right index, then right middle finger: two quick flicks.', 'Ngón trỏ phải rồi ngón giữa phải: búng nhanh hai cái.') } : n === 1 ? { hand: 'R', part: 'index', text: t('Right index finger flicks the back of the top layer to the right, so the front slides left.', 'Ngón trỏ phải búng phía sau tầng trên sang phải, nên phía trước chạy sang trái.') } : { hand: 'L', part: 'index', text: t('Left index finger flicks the back of the top layer to the left, so the front slides right.', 'Ngón trỏ trái búng phía sau tầng trên sang trái, nên phía trước chạy sang phải.') };
  if (K === 'D') return n === 3 ? { hand: 'R', part: 'ring', text: t('Right ring finger flicks the back of the bottom layer to the right, so the front slides left.', 'Ngón áp út phải búng phía sau tầng dưới sang phải, nên phía trước chạy sang trái.') } : { hand: 'L', part: 'ring', text: n === 2 ? t('Left ring finger, two flicks.', 'Ngón áp út trái, búng hai cái.') : t('Left ring finger flicks the back of the bottom layer to the left, so the front slides right.', 'Ngón áp út trái búng phía sau tầng dưới sang trái, nên phía trước chạy sang phải.') };
  if (K === 'F') return (n === 3 ? { hand: 'L', part: 'front', text: t("Left index reaches over and pulls the top of the front face to the left. The right thumb pushing up works too.", 'Ngón trỏ trái với ra trước, kéo cạnh trên của mặt trước sang trái. Dùng ngón cái phải đẩy lên cũng được.') + wide } : { hand: 'R', part: 'front', text: (n === 2 ? t('Right index over the front, twice.', 'Ngón trỏ phải với ra trước, kéo hai lần.') : t('Right index reaches over and pulls the top of the front face to the right.', 'Ngón trỏ phải với ra trước, kéo cạnh trên của mặt trước sang phải.')) + wide });
  if (K === 'B') return { hand: '', part: 'both', text: t('No comfortable finger for the back. Turn the whole cube (y) and use another side when you can.', 'Không ngón nào thuận cho mặt sau. Khi có thể, hãy xoay cả khối (y) để dùng mặt khác.') };
  if (K === 'M') return n === 1 ? { hand: 'L', part: 'index', text: t('Left index pulls the middle slice over the top, towards you.', 'Ngón trỏ trái kéo lát giữa qua phía trên về phía bạn.') } : n === 2 ? { hand: 'L', part: 'ring', also: 'middle', text: t('Left ring finger, then middle finger, from behind and below.', 'Ngón áp út trái rồi ngón giữa, từ phía sau bên dưới.') } : { hand: 'L', part: 'ring', text: t('Left ring finger pulls the middle slice from behind, down and towards you.', 'Ngón áp út trái kéo lát giữa từ phía sau, xuống dưới và về phía bạn.') };
  return { hand: '', part: 'both', text: '' };
}
const ROW = { index: 44, middle: 72, ring: 100, pinky: 125 }, LEN = { index: 66, middle: 74, ring: 68, pinky: 48 };
/** m = move to light up, or null for the plain home grip. names adds labels for teaching. */
export function hands(m, { names = false } = {}) {
  const f = m ? finger(m) : { hand: '', part: '' }, on = '#e5007d', skin = '#e9b48c', back = '#d49b72';
  const lit = (h, p) => f.part === 'both' || (f.hand === h && (f.part === 'wrist' || f.part === p || f.also === p));
  const hand = h => {
    const X = x => (h === 'L' ? x : 300 - x), rows = Object.keys(ROW);
    const fingers = rows.map(p => `<path d="M${X(50)} ${ROW[p]}H${X(50 + LEN[p])}" stroke="${lit(h, p) ? on : back}" stroke-width="17" stroke-linecap="round"/>`).join('');
    const line = '#b87f57', palm = `<path d="M${X(8)} 176V96Q${X(6)} 34 ${X(38)} 33Q${X(62)} 34 ${X(60)} 84Q${X(60)} 126 ${X(46)} 148V176Z" fill="${lit(h, 'palm') ? on : skin}" stroke="${line}" stroke-width="2"/>`;
    const tip = w => `<path d="M${X(46)} 122Q${X(76)} 112 ${X(110)} 88" fill="none" stroke="${w > 20 ? line : lit(h, 'thumb') ? on : skin}" stroke-width="${w}" stroke-linecap="round"/>`, thumb = tip(24) + tip(20) + `<path d="M${X(107)} 82L${X(117)} 81" stroke="#f7ddc8" stroke-width="7" stroke-linecap="round"/>`;
    const reach = f.part === 'front' && f.hand === h ? `<path d="M${X(50)} 30Q${X(110)} 4 ${X(140)} 40" fill="none" stroke="${on}" stroke-width="16" stroke-linecap="round"/>` : '';
    return { fingers, front: palm + thumb + reach };
  };
  const L = hand('L'), R = hand('R');
  let cube = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cube += `<rect x="${108 + c * 28}" y="${30 + r * 28}" width="26" height="26" rx="6" fill="#aab3c0" fill-opacity=".5" stroke="#17191f" stroke-width="2.5"/>`;
  let arrow = '';
  const A = d => `<path d="${d}" fill="none" stroke="#17191f" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  const side = f.hand === 'R' ? 1 : -1;
  if (f.part === 'wrist') { const x = f.hand === 'R' ? 218 : 82, a = f.dir > 0 ? 22 : 122, b = f.dir > 0 ? 122 : 22, s = f.dir; arrow = A(`M${x} ${b}V${a}M${x - 8} ${a + 9 * s}L${x} ${a}L${x + 8} ${a + 9 * s}`); }
  else if (ROW[f.part] || f.part === 'front') { const y = f.part === 'front' ? 14 : f.part === 'index' && m[0] !== 'M' ? 16 : 136, a = 150 - 26 * side, b = 150 + 26 * side; arrow = m[0] === 'M' ? A(m === 'M' ? 'M150 12V32M142 24L150 33L158 24' : 'M150 146V126M142 135L150 126L158 135') : A(`M${a} ${y}H${b}M${b - 9 * side} ${y - 8}L${b} ${y}L${b - 9 * side} ${y + 8}`); }
  const tag = names ? [['index', t('index', 'trỏ')], ['middle', t('middle', 'giữa')], ['ring', t('ring', 'áp út')], ['pinky', t('little', 'út')]].map(([p, n]) => `<rect x="${150 - n.length * 4 - 6}" y="${ROW[p] - 10}" width="${n.length * 8 + 12}" height="20" rx="10" fill="#ffd500"/><text x="150" y="${ROW[p] + 4.5}" text-anchor="middle">${n}</text>`).join('') + `<text x="28" y="168" text-anchor="middle">${t('left', 'trái')}</text><text x="272" y="168" text-anchor="middle">${t('right', 'phải')}</text>` : '';
  return `<svg class="hands" viewBox="0 0 300 174" role="img" aria-label="${t('Two hands holding the cube, seen from the front', 'Hai tay cầm khối Rubik, nhìn từ phía trước')}">${L.fingers}${R.fingers}${cube}${L.front}${R.front}${arrow}${tag}</svg>`;
}
/** A move in words plus the finger that does it. */
export const how = (m, words) => `<span class="how">${hands(m)}<span><b>${words}</b><small>${finger(m).text}</small></span></span>`;
