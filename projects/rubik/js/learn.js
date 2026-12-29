import * as K from './cube.js';
import { CubeView } from './view.js';
import { S, save, t, $, $$, earn, toast, confetti, click, chime, iso, top, alg, say, chips, Player, Pad, follow, kindOf, viewOpts, streak, BADGES, ICON } from './ui.js';
import { STAGE, stepText, withText, FACTS, factCard } from './texts.js';

const { SOLVED, apply, invert, parse, ALGS } = K;
const setup = a => apply(SOLVED, invert(a));
// Advance a random cube through a stage until test(state) holds.
const until = (stage, test) => { for (;;) { let s = K.practiceState(stage); while (K.stageOf(s) === stage && !test(s)) s = apply(s, K.nextStep(s).moves); if (K.stageOf(s) === stage) return s; } };
const caseOf = (stage, id) => { for (;;) { const s = K.practiceState(stage); if (K.nextStep(s).id === id) return s; } };
const homes = (s, slots) => slots.filter(sl => sl.every(i => K.colorOf(s[i]) === K.colorOf(s[((i / 9) | 0) * 9 + 4]))).length;
const lastCorner = () => until(1, s => homes(s, K.CORNERS.slice(4)) === 3 && K.nextStep(s).id === 'corner-in');
const lastEdge = () => until(2, s => homes(s, K.EDGES.slice(8)) === 3 && K.nextStep(s).id !== 'mid-out');
const done = n => s => K.stageOf(s) > n;
const F = K.focusIds;
const daisy = until(0, K.daisyDone);

/*
 Card types
  read      picture or live cube + text          watch   player for one case (make -> state)
  follow    turn a given sequence                do      reach a goal, coach on request
  challenge several cubes, hints cost stars      quiz    pick an answer       tap  touch the right piece
  simon     read notation at speed               fact    collectible story
*/
const L = [
  { name: ['Meet the cube', 'Làm quen với Rubik'], sub: ['26 pieces, not 54 stickers', '26 viên, không phải 54 miếng dán'], cards: () => [
    { type: 'read', title: ['Pull it apart', 'Tháo tung ra xem'], view: { explode: true }, text: ['It looks like 54 loose stickers. It is really <b>26 small pieces</b> around a core with six axles. Move the slider to see inside.', 'Nhìn thì tưởng 54 miếng dán rời rạc. Thật ra chỉ có <b>26 viên nhỏ</b> quanh một lõi sáu trục. Kéo thanh trượt để xem bên trong.'] },
    { type: 'read', title: ['Centres never move', 'Viên tâm không đổi chỗ'], view: { focus: 'centre', shuffle: true }, text: ['The six centres are fixed to the core. Scramble all you like: yellow always faces white, green faces blue, orange faces red. So <b>the centre tells you what colour a side will be.</b>', 'Sáu viên tâm gắn chặt vào lõi. Xáo thế nào thì vàng vẫn đối diện trắng, xanh lá đối diện xanh dương, cam đối diện đỏ. Vì vậy <b>nhìn viên tâm là biết mặt đó sẽ màu gì.</b>'] },
    { type: 'read', title: ['12 edges, 8 corners', '12 cạnh, 8 góc'], view: { focus: 'edge', swap: true }, text: ['An edge has two colours, a corner has three. An edge can never become a corner. You are not painting sides: <b>you are bringing pieces home.</b>', 'Viên cạnh có hai màu, viên góc có ba màu. Cạnh không bao giờ thành góc. Bạn không tô màu từng mặt: <b>bạn đưa từng viên về nhà.</b>'] },
    { type: 'tap' },
    { type: 'quiz', q: ['Which cube has a truly finished layer?', 'Khối nào thật sự xong một tầng?'], build: true,
      why: ['In the finished one, the side colours match too. One white face is not a finished layer: every piece must also fit its neighbours.', 'Ở khối đúng, màu bên hông cũng khớp. Đủ một màu chưa phải là xong một tầng: mỗi viên còn phải khớp với các mặt bên cạnh.'] },
    { type: 'road' }, { type: 'fact', id: 'month' }] },

  { name: ['Speak cube', 'Đọc ký hiệu'], sub: ["R, U, F and the little '", "R, U, F và dấu phẩy '"], cards: () => [
    { type: 'read', title: ['Six letters', 'Sáu chữ cái'], view: { labels: true, tryMoves: ['R', 'L', 'U', 'D', 'F', 'B'] }, text: ['<b>R</b>ight, <b>L</b>eft, <b>U</b>p, <b>D</b>own, <b>F</b>ront, <b>B</b>ack. A letter means: turn that side a quarter turn clockwise, as if you were looking straight at it. Tap each one.', '<b>R</b> phải, <b>L</b> trái, <b>U</b> trên, <b>D</b> dưới, <b>F</b> trước, <b>B</b> sau. Một chữ cái nghĩa là: xoay mặt đó một phần tư vòng theo chiều kim đồng hồ, như khi bạn nhìn thẳng vào nó. Bấm thử từng chữ.'] },
    { type: 'read', title: ["The ' and the 2", "Dấu ' và số 2"], view: { labels: true, tryMoves: ['R', "R'", 'U', "U'", 'F', "F'", 'R2', 'U2', 'F2'] }, text: ["<b>R'</b> (say “R prime”) goes the other way. <b>R2</b> is a half turn. Trick for the right hand: R pushes up, R' pulls down.", "<b>R'</b> (đọc là “R phẩy”) xoay ngược lại. <b>R2</b> là xoay nửa vòng. Mẹo cho tay phải: R đẩy lên, R' kéo xuống."] },
    { type: 'follow', title: ['Four moves you will use forever', 'Bốn bước dùng cả đời'], alg: "R U R' U'", make: () => SOLVED, text: ["Turn the cube yourself: drag a sticker, tap the keys, or type on a keyboard. This is the most useful sequence in cubing. Say it aloud: up, left, down, right.", "Tự xoay nhé: kéo một miếng dán, bấm phím bên dưới hoặc gõ bàn phím. Đây là chuỗi hữu dụng nhất khi chơi Rubik. Đọc to lên: lên, trái, xuống, phải."] },
    { type: 'simon', n: 8 },
    { type: 'follow', title: ['The six-times trick', 'Trò lặp sáu lần'], alg: Array(6).fill("R U R' U'").join(' '), make: () => SOLVED, text: ["Do R U R' U' six times. It looks worse, then better, then it is solved. Every sequence brings the cube back if you repeat it enough.", "Làm R U R' U' sáu lần. Khối trông rối dần, rồi gọn lại, rồi về như cũ. Chuỗi nào lặp đủ số lần cũng đưa khối về ban đầu."] },
    { type: 'fact', id: 'quint' }] },

  { stage: 0, name: ['White cross', 'Chữ thập trắng'], sub: ['Grow a daisy, then drop it', 'Làm bông cúc rồi hạ xuống'], cards: () => [
    { type: 'read', title: ['Two pictures to aim for', 'Hai hình cần đạt được'], pics: [[iso(daisy, { focus: F(0) }), ['1. A daisy: four white petals around yellow', '1. Bông cúc: bốn cánh trắng quanh tâm vàng']], [iso(apply(until(1, () => true), 'x2'), { focus: F(0) }), ['2. A cross: white below, sides matching (shown upside down)', '2. Chữ thập: trắng ở đáy, màu bên khớp (hình lật ngược)']]], text: ['Yellow on top, white underneath, all the way to the end. First collect the four white <b>edges</b> around the yellow centre. No formula here, just look and turn.', 'Vàng ở trên, trắng ở dưới, từ đầu đến cuối. Trước hết gom bốn viên <b>cạnh</b> trắng quanh tâm vàng. Chưa cần công thức, chỉ cần nhìn và xoay.'] },
    { type: 'watch', title: ['Watch a daisy grow', 'Xem bông cúc nở'], make: () => K.practiceState(0), to: K.daisyDone, text: ['Before turning a side, look up: if a petal is already above it, turn the top to move it out of the way.', 'Trước khi xoay một mặt bên, nhìn lên trên: nếu đã có cánh hoa ở đó, xoay tầng trên để né nó ra.'] },
    { type: 'do', title: ['Grow your own', 'Tự làm bông cúc'], make: () => K.practiceState(0), goal: s => K.daisyDone(s), text: ['Bring four white petals up around the yellow centre.', 'Đưa bốn cánh trắng lên quanh tâm vàng.'] },
    { type: 'do', title: ['Drop the petals', 'Hạ cánh hoa xuống'], make: () => until(0, K.daisyDone), goal: done(0), text: ['Turn the top until a petal’s side colour meets its own centre, then turn that face twice. Do this four times.', 'Xoay tầng trên đến khi màu bên của cánh hoa trùng với tâm cùng màu, rồi xoay mặt đó hai lần. Làm bốn lượt.'] },
    { type: 'fact', id: 'magic' }, { type: 'challenge' }] },

  { stage: 1, name: ['White corners', 'Góc trắng'], sub: ['Finish the first layer', 'Hoàn thành tầng một'], cards: () => [
    { type: 'read', title: ['Find a corner’s home', 'Tìm nhà cho viên góc'], pics: [[iso(caseOf(1, 'corner-in'), { focus: F(1) }), ['White corners wait in the top layer', 'Góc trắng đang chờ ở tầng trên']], [iso(until(2, () => true), { focus: F(1) }), ['Goal: a solid first layer', 'Đích: tầng một hoàn chỉnh']]], text: ['A white-green-orange corner lives between the white, green and orange centres. Turn the top until the corner sits <b>right above</b> its home, and hold that at the front right.', 'Góc trắng-xanh lá-cam có nhà nằm giữa tâm trắng, xanh lá và cam. Xoay tầng trên đến khi viên góc nằm <b>ngay phía trên</b> nhà của nó, rồi cầm vị trí đó ở trước bên phải.'] },
    { type: 'watch', title: ['One corner, one formula', 'Một góc, một công thức'], make: lastCorner, to: done(1), text: ["Only R U R' U'. Repeat until the corner drops in with white underneath: one, three or five times.", "Chỉ cần R U R' U'. Lặp lại đến khi viên góc vào chỗ và mặt trắng úp xuống: một, ba hoặc năm lần."] },
    { type: 'do', title: ['Your turn: the last corner', 'Đến lượt bạn: góc cuối cùng'], make: lastCorner, goal: done(1), text: ["Three corners are home. Bring the last one above its slot, then repeat R U R' U'.", "Ba góc đã về nhà. Đưa góc cuối lên phía trên chỗ của nó, rồi lặp R U R' U'."] },
    { type: 'do', title: ['All four corners', 'Cả bốn góc'], make: () => K.practiceState(1), goal: done(1), text: ["If a white corner is stuck in the bottom layer, hold it at the front right and do R U R' U' once to free it.", "Nếu góc trắng bị kẹt ở tầng dưới, cầm nó ở trước bên phải rồi làm R U R' U' một lần để lấy ra."] },
    { type: 'fact', id: 'minh' }, { type: 'challenge' }] },

  { stage: 2, name: ['Middle layer', 'Tầng giữa'], sub: ['Edges go right or left', 'Cạnh đi phải hoặc trái'], cards: () => [
    { type: 'read', title: ['Look for an edge without yellow', 'Tìm viên cạnh không có màu vàng'], pics: [[iso(caseOf(2, 'mid-right'), { focus: F(2) }), ['Two layers to go', 'Còn hai tầng']], [iso(until(3, () => true), { focus: F(2) }), ['Goal: two finished layers', 'Đích: xong hai tầng']]], text: ['Yellow edges belong on top, so skip them. Take a top edge with <b>no yellow</b>, and line up its side colour with the matching centre: you see an upside-down T. Now read the colour on top. It tells you: right or left?', 'Cạnh có màu vàng thuộc về tầng trên nên bỏ qua. Chọn viên cạnh <b>không có màu vàng</b> và xoay cho màu bên trùng với tâm. Rồi đọc màu ở mặt trên: nó cho biết phải đi sang phải hay sang trái.'] },
    { type: 'watch', title: ['Going right', 'Đi sang phải'], make: () => caseOf(2, 'mid-right'), one: true, text: ['Move away, open the slot, bring it back, close.', 'Xoay ra xa, mở chỗ, đưa vào, đóng lại.'] },
    { type: 'watch', title: ['Going left', 'Đi sang trái'], make: () => caseOf(2, 'mid-left'), one: true, text: ['The same dance in a mirror. Learn one side with your hands and the other comes almost free.', 'Y hệt nhưng đối xứng qua gương. Tay thuộc một bên thì bên kia gần như tự đến.'] },
    { type: 'quiz', q: ['The front colour already matches. Which way does this edge go?', 'Màu phía trước đã khớp. Viên cạnh này đi hướng nào?'], midQuiz: true, why: ['Read the colour on top of the edge and find the side with that centre.', 'Đọc màu ở mặt trên của viên cạnh rồi tìm mặt có tâm màu đó.'] },
    { type: 'do', title: ['Your turn: the last edge', 'Đến lượt bạn: cạnh cuối cùng'], make: lastEdge, goal: done(2), text: [`Right: ${alg(ALGS.midR)} Left: ${alg(ALGS.midL)}`, `Phải: ${alg(ALGS.midR)} Trái: ${alg(ALGS.midL)}`] },
    { type: 'fact', id: 'god' }, { type: 'challenge' }] },

  { stage: 3, name: ['Yellow cross', 'Chữ thập vàng'], sub: ['Dot, L, line, cross', 'Chấm, chữ L, đường thẳng, chữ thập'], cards: () => [
    { type: 'read', title: ['Look only at yellow edges on top', 'Chỉ nhìn cạnh vàng ở mặt trên'], pics: [['ycross-dot', ['Dot', 'Chấm']], ['ycross-l', ['L shape', 'Chữ L']], ['ycross-line', ['Line', 'Đường thẳng']]].map(([id, n]) => { let s = caseOf(3, id); const st = K.nextStep(s); s = apply(s, st.moves.slice(0, st.moves.length - 6)); return [top(s, { focus: new Set([...Array(9).keys()].filter(i => i % 2 || i === 4).concat(4)) }), n]; }), text: [`Ignore the corners for now. You see a dot, an L or a line. Every time you do ${alg(ALGS.ycross)} you move one step on: dot → L → line → cross.`, `Tạm bỏ qua các góc. Bạn sẽ thấy dấu chấm, chữ L hoặc đường thẳng. Mỗi lần làm ${alg(ALGS.ycross)} là tiến một bước: chấm → chữ L → đường thẳng → chữ thập.`] },
    { type: 'watch', title: ['From dot to cross', 'Từ dấu chấm đến chữ thập'], make: () => caseOf(3, 'ycross-dot'), to: done(3), text: ['It starts with F, ends with F\', and our old friend R U R\' U\' sits in the middle.', "Bắt đầu bằng F, kết thúc bằng F', ở giữa vẫn là R U R' U' quen thuộc."] },
    { type: 'quiz', q: ['How should you hold the L?', 'Cầm chữ L theo hướng nào?'], ell: true, why: ['Arms to the back and the left, like a clock showing nine o’clock.', 'Hai nhánh chỉ ra sau và sang trái, như đồng hồ chỉ chín giờ.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => caseOf(3, 'ycross-l'), goal: done(3), text: [`Hold the shape correctly, then ${alg(ALGS.ycross)}`, `Cầm đúng hướng, rồi ${alg(ALGS.ycross)}`] },
    { type: 'fact', id: 'half' }, { type: 'challenge' }] },

  { stage: 4, name: ['Yellow edges', 'Cạnh vàng'], sub: ['Match the sides', 'Khớp màu xung quanh'], cards: () => [
    { type: 'read', title: ['A cross that fits its neighbours', 'Chữ thập khớp với xung quanh'], pics: [[iso(caseOf(4, 'yedges-pair'), { focus: F(4) }), ['The cross is there, the sides are not', 'Có chữ thập, nhưng màu bên chưa khớp']], [iso(until(5, () => true), { focus: F(4) }), ['Goal: all four sides match', 'Đích: cả bốn cạnh đều khớp']]], text: ['Turn the top and count matches with the side centres. You can always find a position with exactly two, or all four.', 'Xoay tầng trên và đếm số cạnh khớp với tâm bên. Luôn có một vị trí khớp đúng hai cạnh, hoặc cả bốn.'] },
    { type: 'watch', title: ['Two neighbours match', 'Hai cạnh kề nhau khớp'], make: () => caseOf(4, 'yedges-pair'), one: true, text: ['Good ones at the back and right. The right hand does nearly everything.', 'Để hai cạnh đúng ở phía sau và bên phải. Tay phải làm gần hết.'] },
    { type: 'follow', title: ['Teach your fingers', 'Dạy cho ngón tay nhớ'], alg: ALGS.yedges, make: () => setup(ALGS.yedges), focus: F(4), text: ['Cubers call this family “Sune”. Up, turn, down, turn, up, half turn, down, and one last turn.', 'Dân chơi Rubik gọi họ công thức này là “Sune”. Lên, xoay, xuống, xoay, lên, nửa vòng, xuống, xoay nốt một cái.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => caseOf(4, 'yedges-pair'), goal: done(4), text: [`Find the two matching edges, hold them back and right, then ${alg(ALGS.yedges)}`, `Tìm hai cạnh đã khớp, giữ ở phía sau và bên phải, rồi ${alg(ALGS.yedges)}`] },
    { type: 'fact', id: 'max' }, { type: 'challenge' }] },

  { stage: 5, name: ['Place the corners', 'Đưa góc về chỗ'], sub: ['Right spot, any twist', 'Đúng chỗ, chưa cần đúng chiều'], cards: () => [
    { type: 'read', title: ['Right place, wrong way round is fine', 'Đúng chỗ là được, ngược cũng không sao'], pics: [[iso(caseOf(5, 'yplace-one'), { focus: F(5) }), ['Find a corner whose three colours fit its spot', 'Tìm góc có ba màu khớp với chỗ của nó']]], text: ['Look at the three colours of a top corner. Do they belong to the three sides it touches? Then it is home, even if it is twisted. Keep that one at the front right.', 'Nhìn ba màu của một góc ở tầng trên. Có trùng với ba mặt nó chạm vào không? Nếu có là đúng chỗ, dù đang bị xoay. Giữ góc đó ở trước bên phải.'] },
    { type: 'watch', title: ['Send three corners round', 'Hoán vị ba góc'], make: () => caseOf(5, 'yplace-one'), to: done(5), text: ['The front right corner stays. The other three swap places. Twice at most.', 'Góc trước bên phải đứng yên. Ba góc còn lại đổi chỗ. Nhiều nhất là hai lần.'] },
    { type: 'follow', title: ['Teach your fingers', 'Dạy cho ngón tay nhớ'], alg: ALGS.yplace, make: () => setup(ALGS.yplace), focus: F(5), text: ['Notice the rhythm: U is every other move. Right, left, right, left.', "Để ý nhịp: cứ cách một bước lại là U. Phải, trái, phải, trái."] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => caseOf(5, 'yplace-one'), goal: done(5), text: [`Good corner at the front right, then ${alg(ALGS.yplace)}`, `Góc đúng ở trước bên phải, rồi ${alg(ALGS.yplace)}`] },
    { type: 'fact', id: 'nine' }, { type: 'challenge' }] },

  { stage: 6, name: ['Twist and finish', 'Xoay góc và kết thúc'], sub: ['Trust the process', 'Cứ tin vào công thức'], cards: () => [
    { type: 'read', title: ['It will look broken. Keep going.', 'Trông như hỏng. Cứ làm tiếp.'], pics: [[iso(K.practiceState(6)), ['Only twisted corners are left', 'Chỉ còn vài góc bị xoay']], [iso(SOLVED), ['Home', 'Xong']]], text: [`With an unfinished corner at the front right, repeat ${alg(ALGS.ytwist)} until yellow is on top. Then turn <b>only the top layer</b> to bring the next one. Do not turn the whole cube. Most beginners fail here because they stop when it looks messy.`, `Để góc chưa đúng ở trước bên phải, lặp ${alg(ALGS.ytwist)} đến khi vàng lên trên. Sau đó <b>chỉ xoay tầng trên</b> để đưa góc tiếp theo tới. Đừng xoay cả khối. Phần lớn người mới hỏng ở đây vì thấy rối nên dừng lại.`] },
    { type: 'watch', title: ['Mess, mess, solved', 'Rối, rối, rồi xong'], make: () => K.practiceState(6), to: K.isSolved, text: ['Keep the same side facing you the whole time.', 'Luôn giữ nguyên một mặt quay về phía bạn.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => K.practiceState(6), goal: K.isSolved, text: [`Finish every ${alg(ALGS.ytwist)} completely before you turn the top.`, `Làm trọn ${alg(ALGS.ytwist)} rồi mới xoay tầng trên.`] },
    { type: 'challenge' },
    { type: 'do', final: true, title: ['The whole cube', 'Giải cả khối'], make: () => K.randomState(), goal: K.isSolved, focus: null, text: ['A fully scrambled cube, and you know every step. Take your time. The coach is here if you need it.', 'Một khối xáo hoàn toàn, và bạn đã biết mọi bước. Cứ thong thả. Cần thì có gợi ý.'] },
    { type: 'fact', id: 'robot' }] },
];
const PIC = [
  () => iso(SOLVED), () => iso(apply(SOLVED, 'R U')), () => iso(daisy, { focus: F(0) }), () => iso(SOLVED, { focus: F(1) }), () => iso(SOLVED, { focus: F(2) }),
  () => iso(apply(SOLVED, 'U'), { focus: F(3) }), () => iso(SOLVED, { focus: F(4) }), () => iso(apply(SOLVED, invert(`${ALGS.ytwist} ${ALGS.ytwist} U ${ALGS.ytwist} ${ALGS.ytwist} ${ALGS.ytwist} ${ALGS.ytwist} U'`)), { focus: F(5) }), () => iso(SOLVED),
];
const TILE = ['#f8f9fb', '#f8f9fb', '#f8f9fb', '#f8f9fb', '#00a651', '#ffd500', '#ffd500', '#ff7a0f', '#cf1130'];
export const nextLesson = () => { const i = L.findIndex((_, i) => !S.lessons[i]?.stars); return i < 0 ? 9 : i; };
const due = () => Object.entries(S.lessons).filter(([i, l]) => l.due && l.due <= Date.now() && L[i].stage != null).map(([i]) => +i);
const stars = n => `<span class="stars" aria-label="${n}/3">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}">${ICON.star}</i>`).join('')}</span>`;
const modeSwitch = () => `<div class="seg" role="group" aria-label="${t('How do you learn?', 'Bạn học bằng gì?')}"><button data-real="0" aria-pressed="${!S.real}">${t('On-screen cube', 'Khối trên màn hình')}</button><button data-real="1" aria-pressed="${S.real}">${t('My real cube', 'Khối thật của tôi')}</button></div>`;
const bindMode = (el, cb) => $$('[data-real]', el).forEach(b => b.onclick = () => { S.real = b.dataset.real === '1'; save(); cb(); });

// ---------- home: the lesson map is a cube face you colour in ----------
export function home(el) {
  const n = nextLesson(), fin = Object.values(S.lessons).filter(l => l.stars).length, review = due();
  el.innerHTML = `<section class="hero"><div class="wrap herogrid"><div class="herotext">
      <h1>${n === 9 ? t('You can solve it. Now get fast.', 'Bạn giải được rồi. Giờ luyện nhanh.') : fin ? t('Welcome back. Pick up where you stopped.', 'Chào bạn trở lại. Học tiếp nhé.') : t('You can solve this.', 'Bạn sẽ giải được khối này.')}</h1>
      <p>${n === 9 ? t('Time yourself, learn faster formulas, or scan a cube and compare solutions.', 'Bấm giờ, học công thức nhanh hơn, hoặc quét khối Rubik để so sánh cách giải.') : t('Nine short lessons, one method, no maths. Learn on the screen or with a cube in your hands.', 'Chín bài ngắn, một cách giải, không cần toán. Học ngay trên màn hình hoặc với khối Rubik trong tay.')}</p>
      ${modeSwitch()}
      <p class="row"><a class="btn dark" href="${n === 9 ? '#practice/timer' : `#lesson/${n + 1}`}">${n === 9 ? t('Open the timer', 'Mở đồng hồ') : fin ? `${t('Continue', 'Học tiếp')}: ${t(L[n].name)}` : t('Start lesson 1', 'Bắt đầu bài 1')}</a><a class="btn ghost" href="#solve">${t('Solve my cube now', 'Giải khối của tôi ngay')}</a></p>
    </div><div class="herocube stage" aria-label="${t('A cube you can turn', 'Khối Rubik bạn có thể xoay')}"></div></div></section>
  <section class="wrap maprow"><div class="face" role="list">${L.map((l, i) => { const st = S.lessons[i]?.stars; return `<a role="listitem" href="#lesson/${i + 1}" class="tile ${st ? 'done' : ''} ${i === n ? 'now' : ''}" style="--c:${TILE[i]}"><b>${i + 1}</b>${PIC[i]()}<span class="tname">${t(l.name)}</span><small>${t(l.sub)}</small>${st ? stars(st) : ''}</a>`; }).join('')}</div>
    <aside class="side">
      <h2>${t('Your cube so far', 'Khối Rubik của bạn')}</h2>
      <dl class="stats"><div><dt>${t('Lessons', 'Bài học')}</dt><dd>${fin}/9</dd></div><div><dt>${t('Points', 'Điểm')}</dt><dd>${S.xp}</dd></div><div><dt>${t('Day streak', 'Ngày liên tiếp')}</dt><dd>${streak()}</dd></div></dl>
      ${review.length ? `<div class="review"><h3>${t('Time to refresh', 'Đến lúc ôn lại')}</h3><p>${t('A quick go now keeps it in your hands for longer.', 'Ôn nhanh bây giờ để tay nhớ lâu hơn.')}</p>${review.slice(0, 3).map(i => `<a class="btn small" href="#review/${i + 1}">${t(L[i].name)}</a>`).join(' ')}</div>` : ''}
      <h3>${t('Badges', 'Huy hiệu')} ${S.badges.length}/${Object.keys(BADGES).length}</h3><ul class="badges">${Object.entries(BADGES).map(([k, b]) => `<li class="${S.badges.includes(k) ? 'on' : ''}"><b>${t(b)}</b><span>${t(b[2], b[3])}</span></li>`).join('')}</ul>
    </aside></section>`;
  bindMode(el, () => home(el));
  // A cube that quietly solves itself until someone grabs it.
  const box = $('.herocube', el); let mine = false;
  const start = S.lessons[8]?.stars ? SOLVED : K.practiceState(4);
  const v = new CubeView(box, viewOpts({ state: start, drag: true, slices: true, onTurn: () => mine && click() }));
  box.addEventListener('pointerdown', () => { mine = true; v.arrow(null); }, { capture: true });
  v.spin = 0.0025;
  (async () => { await new Promise(r => setTimeout(r, 900)); const moves = K.solveSteps(start).flatMap(s => s.moves); for (const m of moves) { if (mine || !box.isConnected) return; await v.move(m, 420); await new Promise(r => setTimeout(r, 60)); } })();
}

// ---------- one lesson ----------
let keyHandler = null;
export const onKey = e => keyHandler?.(e);
export function lesson(el, idx, reviewOnly = false) {
  const les = L[idx]; if (!les) { location.hash = '#learn'; return; }
  const cards = reviewOnly ? [{ type: 'challenge' }] : les.cards();
  let at = 0, hints = 0, selfRate = 0;
  const show = () => {
    keyHandler = null;
    const c = cards[at];
    el.innerHTML = `<div class="wrap lesson"><header class="lhead"><a class="ib" href="#learn" aria-label="${t('Back to the map', 'Về bản đồ')}">${ICON.left}</a><div><p>${reviewOnly ? t('Refresh', 'Ôn lại') : `${t('Lesson', 'Bài')} ${idx + 1}/9`}</p><h1>${t(les.name)}</h1></div>${modeSwitch()}</header>
      <div class="dots" role="progressbar" aria-valuenow="${at + 1}" aria-valuemax="${cards.length}">${cards.map((_, i) => `<button class="${i < at ? 'past' : i === at ? 'on' : ''}" data-at="${i}" aria-label="${i + 1}"></button>`).join('')}</div>
      <div class="card t-${c.type}"></div>
      <footer class="lfoot"><button class="btn ghost" data-nav="-1" ${at ? '' : 'disabled'}>${t('Back', 'Quay lại')}</button><button class="btn" data-nav="1">${t('Skip', 'Bỏ qua')}</button></footer></div>`;
    bindMode(el, show);
    $$('[data-nav]', el).forEach(b => b.onclick = () => go(+b.dataset.nav));
    $$('[data-at]', el).forEach(b => b.onclick = () => { at = +b.dataset.at; show(); });
    const next = $('[data-nav="1"]', el);
    const ready = (label = t('Continue', 'Tiếp tục')) => { next.textContent = label; next.classList.add('primary'); next.disabled = false; };
    CARD[c.type]($('.card', el), c, { ready, les, stage: les.stage, hint: () => hints++, rate: r => (selfRate = r), go, final: at === cards.length - 1 });
    if (['read', 'fact', 'road', 'watch'].includes(c.type)) ready();
    scrollTo(0, 0);
  };
  const go = d => { at += d; if (at < 0) at = 0; if (at >= cards.length) return finish(); show(); };
  const finish = () => {
    keyHandler = null;
    if (!passed.size) { toast(t('Lesson skipped. Do one of its exercises to colour the tile.', 'Đã bỏ qua bài này. Làm một bài tập trong đó để tô màu ô.')); location.hash = '#learn'; return; }
    const tested = [...passed].some(i => cards[i].type === 'challenge') || !cards.some(c => c.type === 'challenge'); // stars above one need the challenge
    const got = !tested ? 1 : selfRate || (hints === 0 ? 3 : hints <= 3 ? 2 : 1), prev = S.lessons[idx] || { stars: 0, box: 0 };
    const box = Math.min(4, reviewOnly ? (got > 1 ? prev.box + 1 : 0) : prev.box), days = [1, 3, 7, 16, 35][box];
    const first = !prev.stars;
    S.lessons[idx] = { stars: Math.max(prev.stars, got), box, due: Date.now() + days * 864e5 };
    earn(first ? 30 + got * 10 : 10, 'first');
    if (idx === 3) earn(0, 'layer'); if (got === 3) earn(0, 'perfect'); if (nextLesson() === 9) earn(0, 'solver');
    confetti(); chime();
    const n = nextLesson();
    el.innerHTML = `<div class="wrap finish"><div class="bigtile" style="--c:${TILE[idx]}">${stars(got)}</div><h1>${idx === 8 && !reviewOnly ? t('You can solve a Rubik’s Cube.', 'Bạn đã biết giải khối Rubik.') : t('Another sticker in place.', 'Thêm một miếng dán vào đúng chỗ.')}</h1>
      <p>${got === 3 ? t('No hints at all.', 'Không cần gợi ý nào.') : t('For three stars, finish the challenge without hints.', 'Muốn đạt ba sao, hãy qua phần thử thách mà không dùng gợi ý.')} ${les.stage != null ? t(`We will bring it back for a quick refresh in ${days} day${days > 1 ? 's' : ''}.`, `Sau ${days} ngày, bài này sẽ quay lại để bạn ôn nhanh.`) : ''}</p>
      <p class="row">${n < 9 ? `<a class="btn primary" href="#lesson/${n + 1}">${t('Next', 'Bài tiếp')}: ${t(L[n].name)}</a>` : `<a class="btn primary" href="#practice/timer">${t('Time yourself', 'Bấm giờ thử')}</a>`}<a class="btn ghost" href="#learn">${t('Back to the map', 'Về bản đồ')}</a></p></div>`;
  };
  const passed = new Set();
  CARD.pass = () => passed.add(at);
  show();
}

const split = (el, title, text, extra = '') => { el.innerHTML = `<div class="split"><div class="left"></div><div class="right"><h2>${title}</h2><div class="body">${text}</div>${extra}</div></div>`; return [$('.left', el), $('.right', el)]; };
const kindIds = k => new Set(K.POS.map((_, i) => i).filter(i => kindOf(i) === k));

const CARD = {
  read(el, c) {
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`);
    if (c.pics) { l.innerHTML = `<div class="pics n${c.pics.length}">${c.pics.map(([svg, cap]) => `<figure>${svg}<figcaption>${t(cap)}</figcaption></figure>`).join('')}</div>`; return; }
    l.innerHTML = '<div class="stage"></div>';
    const o = c.view, v = new CubeView($('.stage', l), viewOpts({ labels: o.labels, onTurn: () => click() }));
    if (o.focus) v.setFocus(kindIds(o.focus));
    if (o.explode) {
      r.insertAdjacentHTML('beforeend', `<label class="slide">${t('Closed', 'Đóng')}<input type="range" min="0" max="100" value="0" aria-label="${t('Pull apart', 'Tháo ra')}">${t('Apart', 'Tháo ra')}</label>`);
      const inp = $('input', r); inp.oninput = () => { clearInterval(auto); v.explode(inp.value / 100); };
      const auto = setInterval(() => { inp.value = +inp.value + 2; v.explode(inp.value / 100); if (+inp.value >= 70 || !inp.isConnected) clearInterval(auto); }, 25); v.spin = 0.004;
    }
    const buttons = [];
    if (o.shuffle) buttons.push([t('Scramble it', 'Xáo lên'), () => K.randomMoves(10).forEach(m => v.move(m, 150))]);
    if (o.swap) { buttons.push([t('Show 12 edges', 'Xem 12 cạnh'), () => v.setFocus(kindIds('edge'))], [t('Show 8 corners', 'Xem 8 góc'), () => v.setFocus(kindIds('corner'))], [t('See the back', 'Xem mặt sau'), () => { v.peek(); setTimeout(() => v.home(), 1900); }]); }
    if (buttons.length) { r.insertAdjacentHTML('beforeend', `<p class="row">${buttons.map((b, i) => `<button class="btn small" data-b="${i}">${b[0]}</button>`).join('')}</p>`); $$('[data-b]', r).forEach(b => b.onclick = buttons[b.dataset.b][1]); }
    if (o.tryMoves) {
      r.insertAdjacentHTML('beforeend', `<div class="keys try">${o.tryMoves.map(m => `<button class="mv" data-m="${m}">${m}</button>`).join('')}</div><p class="say" aria-live="polite">${t('Tap a letter.', 'Bấm một chữ cái.')}</p>`);
      $$('[data-m]', r).forEach(b => b.onclick = () => { $('.say', r).textContent = say(b.dataset.m); v.arrow(null); v.move(b.dataset.m, 700); });
    }
  },
  road(el) {
    let s = K.randomState(); const pics = [];
    for (let i = 0; i < 7; i++) { while (K.stageOf(s) <= i) s = apply(s, K.nextStep(s).moves); pics.push(`<li>${iso(i === 0 ? apply(s, 'x2') : s, { focus: F(i) })}<b>${i + 1}. ${t(STAGE[i])}</b></li>`); }
    el.innerHTML = `<h2>${t('The road: seven small wins', 'Lộ trình: bảy chiến thắng nhỏ')}</h2><p>${t('We build from the ground up, layer by layer, like a house. Each lesson adds one stage, and grey pieces are ones you can ignore for now.', 'Ta xây từ dưới lên, từng tầng một, như xây nhà. Mỗi bài thêm một chặng. Những viên màu xám thì chưa cần để ý.')}</p><ol class="road">${pics.join('')}</ol>`;
  },
  fact(el, c) { const f = FACTS.find(f => f.id === c.id); if (!S.facts.includes(c.id)) { S.facts.push(c.id); earn(5); } el.innerHTML = `<p class="kicker">${t('Take a breath: a cube story', 'Nghỉ một chút: chuyện về Rubik')}</p>${factCard(f)}`; },
  watch(el, c, x) {
    el.innerHTML = `<h2>${t(c.title)}</h2><p>${t(c.text)}</p><div class="holder"></div><p class="row"><button class="btn small ghost">${t('Show another example', 'Xem ví dụ khác')}</button></p>`;
    let p; const make = () => { const s = c.make(); let steps = K.solveSteps(s); if (c.one) steps = steps.slice(0, 1); else { let q = s, n = 0; while (n < steps.length && !c.to(q)) q = apply(q, steps[n++].moves); steps = steps.slice(0, n); } p = new Player($('.holder', el), { state: s, steps: withText(steps), focus: F(x.stage) }); };
    make(); $('.row button', el).onclick = make; keyHandler = e => p.key(e) && e.preventDefault();
  },
  follow(el, c, x) {
    const moves = parse(c.alg);
    if (S.real) {
      el.innerHTML = `<h2>${t(c.title)}</h2><p>${t(c.text)}</p>${K.isSolved(c.make()) ? '' : `<p class="note">${t('On your own cube, just do the moves for rhythm. Start and finish wherever you like.', 'Trên khối của bạn, cứ làm cho quen nhịp. Bắt đầu và dừng ở đâu cũng được.')}</p>`}<div class="holder"></div><p class="row"><button class="btn primary">${t('I did it on my cube', 'Tôi đã làm trên khối của mình')}</button></p>`;
      const p = new Player($('.holder', el), { state: c.make(), steps: [{ moves, text: '' }], focus: c.focus, labels: true }); keyHandler = e => p.key(e); $('.row button', el).onclick = () => { CARD.pass(); x.go(1); }; return;
    }
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`, `<div class="chips"></div><p class="say" aria-live="polite"></p><p class="row"><button class="btn small ghost">${t('Start over', 'Làm lại từ đầu')}</button></p>`);
    let k, rest, off;
    const draw = () => { $('.chips', r).innerHTML = chips(moves, k); $('.say', r).textContent = off ? t('Not that one. Undo and try again.', 'Chưa đúng. Hoàn tác rồi thử lại.') : k < moves.length ? say(moves[k]) : t('Yes!', 'Đúng rồi!'); $('.say', r).classList.toggle('err', !!off); pad.view.arrow(off || k >= moves.length || k > 3 && moves.length > 8 ? null : moves[k]); };
    const pad = new Pad(l, { state: c.make(), focus: c.focus, labels: true, rotate: false, onMove: (m, s, undone) => {
      if (off) { if (undone) off--; else off++; }
      else if (undone) { if (k) k--; }
      else if (m === moves[k]) { k++; if (k === moves.length) { confetti(); chime(); CARD.pass(); earn(5); x.ready(); } } else off = 1;
      draw();
    } });
    const reset = () => { k = 0; off = 0; pad.set(c.make()); draw(); };
    reset(); $('.row button', r).onclick = reset; keyHandler = e => pad.key(e) && e.preventDefault();
  },
  simon(el, c, x) {
    const [l, r] = split(el, t('Quick reader', 'Đọc nhanh'), `<p>${t(`Do the move you see. ${c.n} in a row.`, `Làm đúng bước hiện ra. ${c.n} lần.`)}</p>`, '<div class="target"></div><p class="say" aria-live="polite"></p><p class="count"></p>');
    const list = K.randomMoves(c.n); let k = 0, miss = 0;
    const draw = () => { $('.target', r).textContent = list[k] || '✓'; $('.count', r).textContent = `${k}/${c.n}`; };
    const pad = new Pad(l, { labels: true, rotate: false, onMove: (m, s, undone) => {
      if (undone || k >= c.n) return;
      const want = list[k];
      if (m === want) { k++; $('.say', r).textContent = t('Yes!', 'Đúng rồi!'); if (k === c.n) { chime(); confetti(); CARD.pass(); earn(10); x.ready(); $('.say', r).textContent = miss ? t(`Done with ${miss} slip${miss > 1 ? 's' : ''}.`, `Xong, nhầm ${miss} lần.`) : t('Perfect reading.', 'Đọc đúng hết.'); } }
      else if (want[1] === '2' && m[0] === want[0]) { list[k] = K.withTurns(want[0], 2 - K.turns(m)); $('.say', r).textContent = t('Half way. Once more.', 'Được một nửa. Thêm lần nữa.'); }
      else { miss++; $('.say', r).textContent = `${t('That was', 'Bạn vừa làm')} ${m}. ${want}: ${say(want)}.`; }
      draw();
    } });
    draw(); keyHandler = e => pad.key(e) && e.preventDefault();
  },
  tap(el, c, x) {
    const [l, r] = split(el, t('Tap the right piece', 'Chạm đúng viên'), '<p class="ask"></p>', '<p class="say" aria-live="polite"></p>');
    l.innerHTML = '<div class="stage"></div>';
    const NAME = { edge: ['an edge (two colours)', 'một viên cạnh (hai màu)'], corner: ['a corner (three colours)', 'một viên góc (ba màu)'], centre: ['a centre (one colour)', 'một viên tâm (một màu)'] };
    const asks = ['corner', 'edge', 'centre', 'edge', 'corner']; let k = 0;
    const draw = () => { $('.ask', r).innerHTML = k < asks.length ? `${k + 1}/${asks.length}. ${t('Tap', 'Chạm vào')} <b>${t(NAME[asks[k]])}</b>` : t('You know your pieces.', 'Bạn đã phân biệt được các viên.'); };
    const v = new CubeView($('.stage', l), viewOpts({ state: K.randomState(), onTap: pos => {
      if (k >= asks.length) return; const kind = kindOf(pos); v.setGlow(K.mates(pos).map(i => v.state[i]));
      if (kind === asks[k]) { k++; click(520); $('.say', r).textContent = t('Yes!', 'Đúng rồi!'); if (k === asks.length) { chime(); CARD.pass(); earn(5); x.ready(); } } else $('.say', r).textContent = `${t('That is', 'Đó là')} ${t(NAME[kind])}.`; draw();
    } })); draw();
  },
  quiz(el, c, x) {
    let opts, pre = '';
    if (c.build) { // same white face; only one also matches round the sides
      const good = apply(until(2, () => true), 'x2');
      opts = [[iso(good), 1], [iso(scrambledWhite()), 0]];
    } else if (c.midQuiz) {
      const id = Math.random() < 0.5 ? 'mid-right' : 'mid-left'; let s = caseOf(2, id); const st = K.nextStep(s); s = apply(s, st.moves.slice(0, -8));
      pre = `<div class="qpic">${iso(s, { focus: new Set([...K.focusIds(2)]) })}</div>`; opts = [[t('To the left', 'Sang trái'), +(id === 'mid-left')], [t('To the right', 'Sang phải'), +(id === 'mid-right')]];
    } else {
      let s = caseOf(3, 'ycross-l'); const st = K.nextStep(s); s = apply(s, st.moves.slice(0, -6)); const f = new Set([1, 3, 4, 5, 7]);
      opts = ['', 'U', 'U2'].map((u, i) => [top(apply(s, u), { focus: f }), +!i]);
    }
    if (!c.midQuiz) opts.sort(() => Math.random() - 0.5);
    el.innerHTML = `<h2>${t(c.q)}</h2>${pre}<div class="opts ${c.midQuiz ? '' : 'pics'}">${opts.map((o, i) => `<button data-o="${i}" ${c.midQuiz ? '' : `aria-label="${t('Option', 'Lựa chọn')} ${i + 1}"`}>${o[0]}</button>`).join('')}</div><p class="say" aria-live="polite"></p>`;
    $$('[data-o]', el).forEach(b => b.onclick = () => { const ok = opts[b.dataset.o][1]; b.classList.add(ok ? 'yes' : 'no'); $('.say', el).textContent = `${ok ? t('Yes.', 'Đúng.') : t('Not quite.', 'Chưa đúng.')} ${t(c.why)}`; if (ok) { click(660, 0.2); $$('[data-o]', el).forEach(b => (b.disabled = true)); CARD.pass(); earn(5); x.ready(); } else click(120, 0.15); });
  },
  do(el, c, x) { CARD.practice(el, c, x, 1); },
  challenge(el, c, x) {
    const n = x.stage;
    CARD.practice(el, { title: ['Challenge: from memory', 'Thử thách: tự nhớ'], text: ['Two cubes, no arrows. A hint costs stars, but guessing teaches less than peeking, so use one if you are stuck.', 'Hai khối, không có mũi tên. Dùng gợi ý sẽ mất sao, nhưng nếu bí thì cứ xem, còn hơn đoán bừa.'], make: () => K.practiceState(n), goal: done(n), scored: true }, x, 2);
  },
  practice(el, c, x, rounds) {
    const stage = x.stage, focus = c.focus === null ? null : F(stage);
    if (S.real) return CARD.realPractice(el, c, x, focus);
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`, `<p class="count"></p><div class="coach"><p class="say" aria-live="polite"></p><div class="chips"></div><p class="row"><button class="btn small" data-c="hint">${t('Give me a hint', 'Gợi ý')}</button><button class="btn small ghost" data-c="show" hidden>${t('Do it for me', 'Làm giúp tôi')}</button><button class="btn small ghost" data-c="fix" hidden>${t('Go back to a good point', 'Quay lại điểm an toàn')}</button><button class="btn small ghost" data-c="new">${t('New cube', 'Khối khác')}</button></p></div>`);
    let round = 0, level = 0, plan = null, step = null, safe = 0, over = false, busy = false;
    const q = s => $(s, r), msg = (s, err) => { q('.say').innerHTML = s; q('.say').classList.toggle('err', !!err); };
        const clear = () => { level = 0; plan = null; step = null; q('.chips').innerHTML = ''; pad.view.arrow(null); pad.view.setGlow(null); q('[data-c=show]').hidden = q('[data-c=fix]').hidden = true; q('[data-c=hint]').textContent = t('Give me a hint', 'Gợi ý'); };
    const drawPlan = () => { if (!plan) return; q('.chips').innerHTML = chips(plan, 0); pad.view.arrow(plan[0]); q('[data-c=show]').hidden = false; msg(say(plan[0])); };
    const onMove = (m, s, undone) => {
      if (over) return;
      if (!undone && c.goal(s)) return win();
      if (K.stageOf(s) >= (c.final ? 0 : stage) && !busyStep()) safe = pad.hist.length;
      if (level === 2 && plan) { plan = undone ? null : follow(plan, m); if (plan && plan.length) return drawPlan(); const finished = plan && !plan.length; clear(); msg(finished ? t('Step done. What comes next?', 'Xong một bước. Tiếp theo là gì?') : t('You left the hint. Ask again if you need it.', 'Bạn đã rời gợi ý. Cần thì bấm lại nhé.')); if (finished) safe = pad.hist.length; }
      else if (level === 1) { pad.view.setGlow(null); }
    };
    const busyStep = () => level === 2 && plan && plan.length > 0;
    const hint = () => {
      if (over) return; const s = pad.state;
      if (level === 0) x.hint();
      const lost = K.stageOf(s) < (c.final ? K.stageOf(c.start) : stage);
      if (lost && !c.final && safe < pad.hist.length) { msg(t('You are in the middle of a formula, so finished layers look broken. Finish it, or go back to the last good point.', 'Bạn đang ở giữa công thức nên các tầng đã xong trông như bị hỏng. Hãy làm nốt, hoặc quay lại điểm an toàn gần nhất.')); q('[data-c=fix]').hidden = false; level = 0; return; }
      if (K.colorOf(s[4]) !== K.U) return msg(t('Turn the whole cube so yellow is on top.', 'Xoay cả khối để mặt vàng ở trên.'), true);
      step = step && level === 1 ? step : K.nextStep(s); if (!step) return;
      if (level === 0) { level = 1; const w = stepText(step); msg(`<b>${w.title}.</b> ${w.text}`); pad.view.setGlow(step.pieces); q('[data-c=hint]').textContent = t('Show me the moves', 'Cho xem các bước'); }
      else { level = 2; step = K.nextStep(s); plan = step.moves.slice(); drawPlan(); q('[data-c=hint]').textContent = t('Explain again', 'Giải thích lại'); }
    };
    const win = () => {
      over = true; round++; clear(); chime(); q('.count').textContent = rounds > 1 ? `${round}/${rounds}` : ''; CARD.pass();
      if (round < rounds) { msg(t('Solved. One more, a different one.', 'Xong. Thêm một khối nữa, khác khối này.')); setTimeout(() => el.isConnected && fresh(), 1300); }
      else { confetti(); earn(c.final ? 100 : 15); if (c.final) { S.counts.screen = (S.counts.screen || 0) + 1; save(); } msg(c.final ? t('You solved the whole cube. That is something most people never do.', 'Bạn đã giải xong cả khối. Đây là điều phần lớn mọi người chưa từng làm được.') : t('That is it.', 'Chính là nó.')); x.ready(); }
    };
    const fresh = () => { over = false; safe = 0; c.start = c.make(); pad.set(c.start, focus); clear(); msg(c.scored ? '' : t('Drag a sticker to turn. Drag beside the cube to look around.', 'Kéo miếng dán để xoay. Kéo bên ngoài khối để nhìn quanh.')); q('.count').textContent = rounds > 1 ? `${round}/${rounds}` : ''; };
    const pad = new Pad(l, { state: c.make(), focus, onMove });
    r.addEventListener('click', async e => {
      const a = e.target.closest('[data-c]')?.dataset.c; if (!a || busy) return;
      if (a === 'hint') { if (level === 2) { level = 0; step = null; plan = null; q('.chips').innerHTML = ''; pad.view.arrow(null); } hint(); }
      if (a === 'new') fresh();
      if (a === 'fix') { busy = true; await pad.undo(pad.hist.length - safe); busy = false; clear(); msg(t('Good point. Carry on from here.', 'Về điểm an toàn rồi. Tiếp tục từ đây nhé.')); }
      if (a === 'show' && plan) { busy = true; for (const m of plan.slice()) { pad.view.arrow(null); await pad.do(m); if (!pad.el.isConnected) return; } busy = false; }
    });
    fresh(); keyHandler = e => pad.key(e) && e.preventDefault();
  },
  realPractice(el, c, x, focus) {
    // The learner's own cube is already at this stage, so they work on that and compare with the picture.
    let s = c.make(); while (!c.goal(s)) s = apply(s, K.nextStep(s).moves);
    const [l, r] = split(el, t(c.title), `<p>${c.final ? t('Scramble your cube with 20 random turns, then solve it from the cross to the last corner.', 'Xáo khối của bạn khoảng 20 lần xoay, rồi giải từ chữ thập đến góc cuối cùng.') : c.scored ? t('Try this stage on your own cube without looking anything up. To repeat it, scramble and build back up to here.', 'Thử làm chặng này trên khối của bạn mà không xem lại. Muốn làm lại thì xáo lên rồi giải đến đây.') : t(c.text)}</p>`, `<h3>${t('Your cube should look like this', 'Khối của bạn cần trông như thế này')}</h3><p class="muted">${t('Grey pieces can be any colour for now.', 'Các viên màu xám hiện là màu gì cũng được.')}</p><p>${t('How did it go?', 'Bạn làm thế nào?')}</p><div class="opts rate"><button data-r="3">${t('From memory', 'Tự nhớ được')}</button><button data-r="2">${t('I peeked once or twice', 'Nhìn lại một hai lần')}</button><button data-r="1">${t('I needed the steps', 'Phải xem từng bước')}</button></div><p class="row"><a class="btn small ghost" href="#solve">${t('Stuck? Scan my cube', 'Bị kẹt? Quét khối của tôi')}</a></p>`);
    l.innerHTML = '<div class="stage"></div>'; const v = new CubeView($('.stage', l), viewOpts({ state: s })); v.setFocus(focus); if (!stageNeedsTop(x.stage)) v.look(0.62, -0.35, 900);
    $$('[data-r]', r).forEach(b => b.onclick = () => { x.rate(+b.dataset.r); CARD.pass(); earn(c.final ? 100 : 15); if (c.final) { S.counts.real = (S.counts.real || 0) + 1; save(); } x.go(1); });
  },
};
const stageNeedsTop = n => n > 2;
// White face complete but with side colours in the wrong order.
function scrambledWhite() {
  const s = apply(until(2, () => true), 'x2'), col = s.slice(), side = i => col[i];
  const a = [18, 19, 20], b = [9, 10, 11], cc = [45, 46, 47], d = [36, 37, 38];
  const v = [...a, ...b, ...cc, ...d].map(side), order = [3, 7, 2, 0, 10, 8, 6, 1, 11, 9, 4, 5];
  [...a, ...b, ...cc, ...d].forEach((p, k) => (col[p] = v[order[k]])); return col;
}
export const lessonName = i => t(L[i].name);
