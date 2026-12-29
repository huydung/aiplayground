import * as K from './cube.js';
import { CubeView } from './view.js';
import { S, save, t, hold, $, $$, earn, toast, confetti, click, chime, iso, top, alg, say, chips, num, Player, Pad, follow, kindOf, viewOpts, streak, BADGES, ICON } from './ui.js';
import { STAGE, stepText, withText, FACTS, factCard } from './texts.js';
import { hands, finger, how } from './hands.js';
import { quick } from './solve.js';
import * as Q from './fast.js';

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
// Two ways to coach: the beginner method and the faster one. Lessons name the one they use.
const BASIC = { next: K.nextStep, stage: K.stageOf, last: 7, make: K.practiceState, focus: F, steps: K.solveSteps };
const FAST = { next: Q.fastNext, stage: Q.fastStage, last: 6, make: Q.fastPractice, focus: n => [F(0), F(2), F(3), null, null, null][n], steps: Q.fastSteps };
const lastPair = id => { for (;;) { let s = Q.fastPractice(1); while (Q.pairsDone(s) < 3) s = apply(s, Q.fastNext(s).moves); if (Q.fastStage(s) === 1 && Q.fastNext(s).id === id) return s; } };
const fdone = n => s => Q.fastStage(s) > n;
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

  { name: ['Hold it, speak it', 'Cách cầm và ký hiệu'], sub: ['Your grip, six letters, ten fingers', 'Thế cầm, sáu chữ cái, mười ngón tay'], cards: () => [
    { type: 'grip' },
    { type: 'read', title: ['Six letters', 'Sáu chữ cái'], view: { labels: true, tryMoves: ['R', 'L', 'U', 'D', 'F', 'B'] }, text: ['<b>R</b>ight, <b>L</b>eft, <b>U</b>p, <b>D</b>own, <b>F</b>ront, <b>B</b>ack. A letter means: turn that side a quarter turn clockwise, as if you were looking straight at it. Tap each one.', '<b>R</b> phải, <b>L</b> trái, <b>U</b> trên, <b>D</b> dưới, <b>F</b> trước, <b>B</b> sau. Một chữ cái nghĩa là: xoay mặt đó một phần tư vòng theo chiều kim đồng hồ, như khi bạn nhìn thẳng vào nó. Bấm thử từng chữ.'] },
    { type: 'read', title: ["The ' and the 2", "Dấu ' và số 2"], view: { labels: true, tryMoves: ['R', "R'", 'U', "U'", 'F', "F'", 'R2', 'U2', 'F2'] }, text: ["<b>R'</b> (say “R prime”) goes the other way. <b>R2</b> is a half turn. Trick for the right hand: R pushes up, R' pulls down.", "<b>R'</b> (đọc là “R phẩy”) xoay ngược lại. <b>R2</b> là xoay nửa vòng. Mẹo cho tay phải: R đẩy lên, R' kéo xuống."] },
    { type: 'follow', title: ['Four moves you will use forever', 'Bốn bước dùng cả đời'], alg: "R U R' U'", make: () => SOLVED, text: ["Turn the cube yourself: drag a sticker, tap the keys, or type on a keyboard. This is the most useful sequence in cubing. Say it aloud: up, left, down, right.", "Tự xoay nhé: kéo một miếng dán, bấm phím bên dưới hoặc gõ bàn phím. Đây là chuỗi hữu dụng nhất khi chơi Rubik. Đọc to lên: lên, trái, xuống, phải."] },
    { type: 'fingers', moves: ['R', "R'", 'U', "U'", 'F', "F'", "L'", 'L', 'D', "D'", 'U2', "M'"] },
    { type: 'fquiz' },
    { type: 'simon', n: 8 },
    { type: 'follow', title: ['The six-times trick', 'Trò lặp sáu lần'], alg: Array(6).fill("R U R' U'").join(' '), make: () => SOLVED, text: ["Do R U R' U' six times. It looks worse, then better, then it is solved. Every sequence brings the cube back if you repeat it enough.", "Làm R U R' U' sáu lần. Khối trông rối dần, rồi gọn lại, rồi về như cũ. Chuỗi nào lặp đủ số lần cũng đưa khối về ban đầu."] },
    { type: 'fact', id: 'quint' }] },

  { stage: 0, name: ['White cross', 'Chữ thập trắng'], sub: ['Grow a daisy, then drop it', 'Làm bông cúc rồi hạ xuống'], cards: () => [
    { type: 'read', title: ['Two pictures to aim for', 'Hai hình cần đạt được'], pics: [[iso(daisy, { focus: F(0) }), ['1. A daisy: four white petals around yellow', '1. Bông cúc: bốn cánh trắng quanh tâm vàng']], [iso(apply(until(1, () => true), 'x2'), { focus: F(0) }), ['2. A cross: white below, sides matching (shown upside down)', '2. Chữ thập: trắng ở đáy, màu bên khớp (hình lật ngược)']]], text: ['Yellow on top, white underneath, all the way to the end. First collect the four white <b>edges</b> around the yellow centre. It looks random, but there are <b>only five situations</b>, and each has one or two turns to remember. They are on the next card.', 'Vàng ở trên, trắng ở dưới, từ đầu đến cuối. Trước hết gom bốn viên <b>cạnh</b> trắng quanh tâm vàng. Trông có vẻ ngẫu nhiên, nhưng <b>chỉ có năm trường hợp</b>, mỗi trường hợp chỉ cần nhớ một hoặc hai bước. Xem ở thẻ sau.'] },
    { type: 'cases', title: ['Five situations, that is all', 'Chỉ có năm trường hợp'], text: ['<b>1. Find</b> a white edge that is not on top.<br><b>2. Turn the whole cube</b> until its white sticker faces you.<br><b>3. Where is the white now?</b> Right, left, top, bottom, or hidden underneath. Do the turns for that case.', '<b>1. Tìm</b> một viên cạnh trắng chưa ở mặt trên.<br><b>2. Xoay cả khối</b> đến khi ô trắng của nó quay về phía bạn.<br><b>3. Ô trắng đang ở đâu?</b> Phải, trái, trên, dưới, hay úp dưới đáy. Làm theo bước của trường hợp đó.'],
      rule: ['One rule for all five: look at the spot on top where the piece will land. If a petal is already there, turn U until the spot is free. Then do the turns.', 'Một luật cho cả năm: nhìn chỗ ở mặt trên nơi viên cạnh sẽ đáp xuống. Nếu đã có cánh hoa, xoay U đến khi chỗ đó trống. Rồi mới làm.'],
      list: [['petal-right', ['On the right', 'Bên phải']], ['petal-left', ['On the left', 'Bên trái']], ['petal-top', ['At the top', 'Phía trên']], ['petal-bottom', ['At the bottom', 'Phía dưới']], ['petal-under', ['Underneath', 'Úp dưới đáy']]].map(([id, name], i) => ({ id, name, alg: K.PETALS[i].alg })) },
    { type: 'which' },
    { type: 'watch', title: ['Now a whole daisy, case by case', 'Giờ xem cả bông cúc, từng trường hợp'], make: () => K.practiceState(0), to: K.daisyDone, text: ['Before each step, pause and name the case yourself. Then check the title.', 'Trước mỗi bước, dừng lại và tự gọi tên trường hợp. Rồi so với tiêu đề.'] },
    { type: 'do', title: ['Grow your own', 'Tự làm bông cúc'], make: () => K.practiceState(0), goal: s => K.daisyDone(s), text: [`Find white, face it, name the case. Right ${alg('R')} Left ${alg("L'")} Top ${alg('F R')} Bottom ${alg("F' R")} Underneath ${alg('F2')} Spot taken? ${alg('U')} first.`, `Tìm trắng, quay về phía mình, gọi tên trường hợp. Phải ${alg('R')} Trái ${alg("L'")} Trên ${alg('F R')} Dưới ${alg("F' R")} Úp đáy ${alg('F2')} Chỗ đã có cánh hoa? ${alg('U')} trước.`] },
    { type: 'watch', title: ['Match, then F2', 'Khớp màu, rồi F2'], make: () => until(0, K.daisyDone), to: done(0), text: ['Every petal goes down the same way. Look at its <b>side</b> colour, not the white. Turn U until that colour meets its own centre, hold that face in front, then F2.', 'Cánh hoa nào cũng hạ xuống theo một cách. Nhìn màu ở <b>mặt bên</b>, không nhìn màu trắng. Xoay U đến khi màu đó gặp tâm cùng màu, để mặt đó ở trước, rồi F2.'] },
    { type: 'do', title: ['Drop the petals', 'Hạ cánh hoa xuống'], make: () => until(0, K.daisyDone), goal: done(0), text: ['Turn the top until a petal’s side colour meets its own centre, then turn that face twice. Do this four times.', 'Xoay tầng trên đến khi màu bên của cánh hoa trùng với tâm cùng màu, rồi xoay mặt đó hai lần. Làm bốn lượt.'] },
    { type: 'fact', id: 'magic' }, { type: 'challenge' }] },

  { stage: 1, name: ['White corners', 'Góc trắng'], sub: ['Finish the first layer', 'Hoàn thành tầng một'], cards: () => [
    { type: 'read', title: ['Find a corner’s home', 'Tìm nhà cho viên góc'], pics: [[iso(caseOf(1, 'corner-in'), { focus: F(1) }), ['White corners wait in the top layer', 'Góc trắng đang chờ ở tầng trên']], [iso(until(2, () => true), { focus: F(1) }), ['Goal: a solid first layer', 'Đích: tầng một hoàn chỉnh']]], text: ['A white-green-orange corner lives between the white, green and orange centres. Turn the top until the corner sits <b>right above</b> its home, and hold that at the front right.', 'Góc trắng-xanh lá-cam có nhà nằm giữa tâm trắng, xanh lá và cam. Xoay tầng trên đến khi viên góc nằm <b>ngay phía trên</b> nhà của nó, rồi cầm vị trí đó ở trước bên phải.'] },
    { type: 'cases', title: ['Four situations, one formula', 'Bốn trường hợp, một công thức'], text: ['Hold the corner above its home at the front right. Which way does its white sticker point? That only changes <b>how many times</b> you repeat.', 'Giữ viên góc ngay phía trên nhà của nó, ở trước bên phải. Ô trắng quay về đâu? Điều đó chỉ thay đổi <b>số lần</b> lặp lại.'],
      list: [[1, ['White on the right', 'Trắng ở bên phải']], [3, ['White on top', 'Trắng ở trên']], [5, ['White in front', 'Trắng ở phía trước']]].map(([n, name]) => ({ id: 'corner-in', repeat: n, name, alg: ALGS.corner })).concat({ id: 'corner-out', name: ['Stuck in the bottom layer', 'Kẹt ở tầng dưới'], alg: ALGS.corner }) },
    { type: 'watch', title: ['One corner, one formula', 'Một góc, một công thức'], make: lastCorner, to: done(1), text: ["Only R U R' U'. Repeat until the corner drops in with white underneath: one, three or five times.", "Chỉ cần R U R' U'. Lặp lại đến khi viên góc vào chỗ và mặt trắng úp xuống: một, ba hoặc năm lần."] },
    { type: 'do', title: ['Your turn: the last corner', 'Đến lượt bạn: góc cuối cùng'], make: lastCorner, goal: done(1), text: ["Three corners are home. Bring the last one above its slot, then repeat R U R' U'.", "Ba góc đã về nhà. Đưa góc cuối lên phía trên chỗ của nó, rồi lặp R U R' U'."] },
    { type: 'do', title: ['All four corners', 'Cả bốn góc'], make: () => K.practiceState(1), goal: done(1), text: ["If a white corner is stuck in the bottom layer, hold it at the front right and do R U R' U' once to free it.", "Nếu góc trắng bị kẹt ở tầng dưới, cầm nó ở trước bên phải rồi làm R U R' U' một lần để lấy ra."] },
    { type: 'fact', id: 'minh' }, { type: 'challenge' }] },

  { stage: 2, name: ['Middle layer', 'Tầng giữa'], sub: ['Edges go right or left', 'Cạnh đi phải hoặc trái'], cards: () => [
    { type: 'read', title: ['Look for an edge without yellow', 'Tìm viên cạnh không có màu vàng'], pics: [[iso(caseOf(2, 'mid-right'), { focus: F(2) }), ['Two layers to go', 'Còn hai tầng']], [iso(until(3, () => true), { focus: F(2) }), ['Goal: two finished layers', 'Đích: xong hai tầng']]], text: ['Yellow edges belong on top, so skip them. Take a top edge with <b>no yellow</b>, and line up its side colour with the matching centre: you see an upside-down T. Now read the colour on top. It tells you: right or left?', 'Cạnh có màu vàng thuộc về tầng trên nên bỏ qua. Chọn viên cạnh <b>không có màu vàng</b> và xoay cho màu bên trùng với tâm. Rồi đọc màu ở mặt trên: nó cho biết phải đi sang phải hay sang trái.'] },
    { type: 'cases', title: ['Three situations', 'Ba trường hợp'], text: ['First match the front colour with its centre. Then the colour <b>on top</b> of the edge decides.', 'Trước hết cho màu phía trước khớp với tâm. Rồi màu <b>ở mặt trên</b> của viên cạnh quyết định.'], list: [{ id: 'mid-right', name: ['Goes right', 'Đi sang phải'], alg: ALGS.midR }, { id: 'mid-left', name: ['Goes left', 'Đi sang trái'], alg: ALGS.midL }, { id: 'mid-out', name: ['Stuck in the middle', 'Kẹt ở tầng giữa'], alg: ALGS.midR }] },
    { type: 'watch', title: ['Going right', 'Đi sang phải'], make: () => caseOf(2, 'mid-right'), one: true, text: ['Move away, open the slot, bring it back, close.', 'Xoay ra xa, mở chỗ, đưa vào, đóng lại.'] },
    { type: 'watch', title: ['Going left', 'Đi sang trái'], make: () => caseOf(2, 'mid-left'), one: true, text: ['The same dance in a mirror. Learn one side with your hands and the other comes almost free.', 'Y hệt nhưng đối xứng qua gương. Tay thuộc một bên thì bên kia gần như tự đến.'] },
    { type: 'quiz', q: ['The front colour already matches. Which way does this edge go?', 'Màu phía trước đã khớp. Viên cạnh này đi hướng nào?'], midQuiz: true, why: ['Read the colour on top of the edge and find the side with that centre.', 'Đọc màu ở mặt trên của viên cạnh rồi tìm mặt có tâm màu đó.'] },
    { type: 'do', title: ['Your turn: the last edge', 'Đến lượt bạn: cạnh cuối cùng'], make: lastEdge, goal: done(2), text: [`Right: ${alg(ALGS.midR)} Left: ${alg(ALGS.midL)}`, `Phải: ${alg(ALGS.midR)} Trái: ${alg(ALGS.midL)}`] },
    { type: 'fact', id: 'god' }, { type: 'challenge' }] },

  { stage: 3, name: ['Yellow cross', 'Chữ thập vàng'], sub: ['Dot, L, line, cross', 'Chấm, chữ L, đường thẳng, chữ thập'], cards: () => [
    { type: 'read', title: ['Look only at yellow edges on top', 'Chỉ nhìn cạnh vàng ở mặt trên'], pics: [['ycross-dot', ['Dot', 'Chấm']], ['ycross-l', ['L shape', 'Chữ L']], ['ycross-line', ['Line', 'Đường thẳng']]].map(([id, n]) => { let s = caseOf(3, id); const st = K.nextStep(s); s = apply(s, st.moves.slice(0, st.moves.length - 6)); return [top(s, { focus: new Set([...Array(9).keys()].filter(i => i % 2 || i === 4).concat(4)) }), n]; }), text: [`Ignore the corners for now. You see a dot, an L or a line. Every time you do ${alg(ALGS.ycross)} you move one step on: dot → L → line → cross.`, `Tạm bỏ qua các góc. Bạn sẽ thấy dấu chấm, chữ L hoặc đường thẳng. Mỗi lần làm ${alg(ALGS.ycross)} là tiến một bước: chấm → chữ L → đường thẳng → chữ thập.`] },
    { type: 'cases', title: ['Three shapes, one formula', 'Ba hình, một công thức'], text: ['The formula is always the same. What matters is how you hold the shape before you start.', 'Công thức luôn như nhau. Quan trọng là cầm hình theo hướng nào trước khi làm.'], list: [{ id: 'ycross-line', name: ['Line: hold it flat', 'Đường thẳng: để nằm ngang'], alg: ALGS.ycross }, { id: 'ycross-l', name: ['L: back and left', 'Chữ L: phía sau và trái'], alg: ALGS.ycross }, { id: 'ycross-dot', name: ['Dot: any way', 'Dấu chấm: hướng nào cũng được'], alg: ALGS.ycross }] },
    { type: 'watch', title: ['From dot to cross', 'Từ dấu chấm đến chữ thập'], make: () => caseOf(3, 'ycross-dot'), to: done(3), text: ['It starts with F, ends with F\', and our old friend R U R\' U\' sits in the middle.', "Bắt đầu bằng F, kết thúc bằng F', ở giữa vẫn là R U R' U' quen thuộc."] },
    { type: 'quiz', q: ['How should you hold the L?', 'Cầm chữ L theo hướng nào?'], ell: true, why: ['Arms to the back and the left, like a clock showing nine o’clock.', 'Hai nhánh chỉ ra sau và sang trái, như đồng hồ chỉ chín giờ.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => caseOf(3, 'ycross-l'), goal: done(3), text: [`Hold the shape correctly, then ${alg(ALGS.ycross)}`, `Cầm đúng hướng, rồi ${alg(ALGS.ycross)}`] },
    { type: 'fact', id: 'half' }, { type: 'challenge' }] },

  { stage: 4, name: ['Yellow edges', 'Cạnh vàng'], sub: ['Match the sides', 'Khớp màu xung quanh'], cards: () => [
    { type: 'read', title: ['A cross that fits its neighbours', 'Chữ thập khớp với xung quanh'], pics: [[iso(caseOf(4, 'yedges-pair'), { focus: F(4) }), ['The cross is there, the sides are not', 'Có chữ thập, nhưng màu bên chưa khớp']], [iso(until(5, () => true), { focus: F(4) }), ['Goal: all four sides match', 'Đích: cả bốn cạnh đều khớp']]], text: ['Turn the top and count matches with the side centres. You can always find a position with exactly two, or all four.', 'Xoay tầng trên và đếm số cạnh khớp với tâm bên. Luôn có một vị trí khớp đúng hai cạnh, hoặc cả bốn.'] },
    { type: 'cases', title: ['Two situations', 'Hai trường hợp'], text: ['Turn the top until exactly two edges match their centres. You can always get two. Are they neighbours or opposite?', 'Xoay tầng trên đến khi có đúng hai cạnh khớp với tâm. Lúc nào cũng tìm được hai cạnh. Chúng kề nhau hay đối diện?'], list: [{ id: 'yedges-pair', name: ['Neighbours: back and right', 'Kề nhau: phía sau và phải'], alg: ALGS.yedges }, { id: 'yedges-opposite', name: ['Opposite: front and back', 'Đối diện: phía trước và sau'], alg: ALGS.yedges }] },
    { type: 'watch', title: ['Two neighbours match', 'Hai cạnh kề nhau khớp'], make: () => caseOf(4, 'yedges-pair'), one: true, text: ['Good ones at the back and right. The right hand does nearly everything.', 'Để hai cạnh đúng ở phía sau và bên phải. Tay phải làm gần hết.'] },
    { type: 'follow', title: ['Teach your fingers', 'Dạy cho ngón tay nhớ'], alg: ALGS.yedges, make: () => setup(ALGS.yedges), focus: F(4), text: ['Cubers call this family “Sune”. Up, turn, down, turn, up, half turn, down, and one last turn.', 'Dân chơi Rubik gọi họ công thức này là “Sune”. Lên, xoay, xuống, xoay, lên, nửa vòng, xuống, xoay nốt một cái.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => caseOf(4, 'yedges-pair'), goal: done(4), text: [`Find the two matching edges, hold them back and right, then ${alg(ALGS.yedges)}`, `Tìm hai cạnh đã khớp, giữ ở phía sau và bên phải, rồi ${alg(ALGS.yedges)}`] },
    { type: 'fact', id: 'max' }, { type: 'challenge' }] },

  { stage: 5, name: ['Place the corners', 'Đưa góc về chỗ'], sub: ['Right spot, any twist', 'Đúng chỗ, chưa cần đúng chiều'], cards: () => [
    { type: 'read', title: ['Right place, wrong way round is fine', 'Đúng chỗ là được, ngược cũng không sao'], pics: [[iso(caseOf(5, 'yplace-one'), { focus: F(5) }), ['Find a corner whose three colours fit its spot', 'Tìm góc có ba màu khớp với chỗ của nó']]], text: ['Look at the three colours of a top corner. Do they belong to the three sides it touches? Then it is home, even if it is twisted. Keep that one at the front right.', 'Nhìn ba màu của một góc ở tầng trên. Có trùng với ba mặt nó chạm vào không? Nếu có là đúng chỗ, dù đang bị xoay. Giữ góc đó ở trước bên phải.'] },
    { type: 'cases', title: ['Two situations', 'Hai trường hợp'], text: ['Count the corners that are already in the right place, twisted or not. It is one or none (if all four are, skip this lesson’s formula).', 'Đếm số góc đã đúng chỗ, kể cả khi bị xoay. Sẽ là một hoặc không góc nào (nếu cả bốn đã đúng thì bỏ qua công thức của bài này).'], list: [{ id: 'yplace-one', name: ['One: hold it front right', 'Một góc: để ở trước bên phải'], alg: ALGS.yplace }, { id: 'yplace-none', name: ['None: start anywhere', 'Không góc nào: bắt đầu từ đâu cũng được'], alg: ALGS.yplace }] },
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
  // ---------- second side: speed and fewer moves ----------
  { name: ['Fast fingers', 'Ngón tay nhanh'], sub: ['Same moves, less time', 'Cùng số bước, ít thời gian hơn'], cards: () => [
    { type: 'read', title: ['Three habits that slow everyone down', 'Ba thói quen làm ai cũng chậm'], pics: [[() => hands(null, { names: true }), ['Home grip: come back to it after every formula', 'Thế cầm chuẩn: làm xong công thức nào cũng trở về đây']]], text: ['<b>1. Letting go.</b> Every time a hand leaves the cube, you pay for the trip out and the trip back.<br><b>2. Turning with the whole hand.</b> The top layer only needs a fingertip.<br><b>3. Squeezing.</b> A tight grip locks the layers. Hold it like an egg.', '<b>1. Buông tay.</b> Mỗi lần rời tay khỏi khối, bạn mất thời gian cả lúc đi lẫn lúc về.<br><b>2. Xoay bằng cả bàn tay.</b> Tầng trên chỉ cần một đầu ngón tay.<br><b>3. Bóp chặt.</b> Cầm chặt quá thì các lớp bị kẹt. Hãy cầm như cầm quả trứng.'] },
    { type: 'fingers', moves: ['R', 'U', "R'", "U'"], title: ['The most useful four turns, finger by finger', 'Bốn bước hữu dụng nhất, từng ngón một'] },
    { type: 'beat', alg: "R U R' U'", bpm: 70 },
    { type: 'beat', alg: ALGS.yedges, bpm: 60 },
    { type: 'fquiz' }] },

  { engine: FAST, stage: 0, name: ['Straight cross', 'Chữ thập thẳng xuống đáy'], sub: ['Skip the daisy, save turns', 'Bỏ bông cúc, bớt bước xoay'], cards: () => [
    { type: 'read', title: ['Two edges with one turn', 'Một bước, hai cạnh'], pics: [[iso(apply(until(1, () => true), 'x2'), { focus: F(0) }), ['Same goal as lesson 3, seen from below', 'Cùng đích với bài 3, nhìn từ đáy lên']]], text: ['The daisy moves every edge up and then down again. Going straight to the bottom takes about <b>6 turns</b> on average and <b>never more than 8</b>. Start by solving two edges directly, then add the others. Only their order around white matters at first: a last D turn can line them all up.', 'Bông cúc đưa từng cạnh lên rồi lại đưa xuống. Đi thẳng xuống đáy chỉ cần trung bình khoảng <b>6 bước</b> và <b>không bao giờ quá 8</b>. Bắt đầu bằng cách đặt thẳng hai cạnh, rồi thêm hai cạnh còn lại. Lúc đầu chỉ cần đúng thứ tự quanh tâm trắng: xoay D một cái ở cuối là khớp hết.'] },
    { type: 'watch', title: ['One plan, start to finish', 'Một kế hoạch từ đầu đến cuối'], make: () => Q.fastPractice(0), one: true, text: ['Before you press next, find the four white edges. Then guess which one the first turn helps.', 'Trước khi bấm tiếp, hãy tìm bốn cạnh trắng. Rồi đoán xem bước đầu tiên giúp cạnh nào.'] },
    { type: 'tradeoff', rows: [[['Daisy', 'Bông cúc'], 12, 1], [['Straight cross', 'Đi thẳng xuống đáy'], 6, 6]], text: ['Fewer turns, but you must plan. The good news: in a competition you may plan for up to 15 seconds <b>before</b> the clock starts, so this planning can be free.', 'Ít bước hơn nhưng phải tính trước. Tin vui: khi thi đấu bạn được quan sát tối đa 15 giây <b>trước khi</b> bấm giờ, nên phần tính này có thể không mất thời gian.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => Q.fastPractice(0), goal: fdone(0), text: ['White edges go to the bottom layer. Any number of turns is fine today. The hint shows a shortest plan.', 'Đưa các cạnh trắng xuống tầng đáy. Hôm nay bao nhiêu bước cũng được. Gợi ý sẽ cho xem cách ngắn nhất.'] },
    { type: 'challenge' }] },

  { engine: FAST, stage: 1, name: ['Pairs, not pieces', 'Theo cặp, không theo viên'], sub: ['Two pieces home at once', 'Hai viên về nhà cùng lúc'], cards: () => [
    { type: 'read', title: ['Lessons 4 and 5 in one move', 'Gộp bài 4 và bài 5'], pics: [[iso(lastPair('fx-insert'), { focus: F(2) }), ['A corner and its edge, ready to go in', 'Góc và cạnh đi cùng, sẵn sàng vào chỗ']], [iso(Q.fastPractice(2), { focus: F(2) }), ['Goal: first two layers', 'Đích: xong hai tầng đầu']]], text: ['Every white corner has a partner: the edge with its other two colours. Join them in the top layer and drop both in together. Cubers call it <b>F2L</b>, “first two layers”. It is the biggest saving in the whole solve.', 'Mỗi góc trắng có một bạn đồng hành: viên cạnh mang hai màu còn lại của nó. Ghép chúng ở tầng trên rồi thả cả hai xuống cùng lúc. Dân chơi gọi là <b>F2L</b>, “hai tầng đầu”. Đây là chỗ tiết kiệm nhiều bước nhất.'] },
    { type: 'watch', title: ['Open, bring, close', 'Mở, đưa vào, đóng'], make: () => lastPair('fx-insert'), one: true, text: ['Three or four turns for two pieces.', 'Ba hoặc bốn bước cho hai viên.'] },
    { type: 'follow', title: ['Teach your right hand', 'Dạy cho tay phải'], alg: "R U R'", make: () => setup("R U R'"), focus: F(2), text: ['Wrist up, index flick, wrist down.', 'Cổ tay lên, trỏ búng, cổ tay xuống.'] },
    { type: 'follow', title: ['And the front way', 'Và cách từ phía trước'], alg: "F' U' F", make: () => setup("F' U' F"), focus: F(2), text: ['The mirror case: white faces the other way.', 'Trường hợp đối xứng: màu trắng quay sang hướng kia.'] },
    { type: 'do', title: ['Your turn: the last pair', 'Đến lượt bạn: cặp cuối cùng'], make: () => lastPair('fx-insert'), goal: fdone(1), text: ['Turn the top until the pair sits over the open slot, then insert.', 'Xoay tầng trên cho cặp nằm phía trên khe trống, rồi đưa vào.'] },
    { type: 'fact', id: 'pairs' }] },

  { engine: FAST, stage: 1, make: () => lastPair('fx-build'), name: ['Build a pair', 'Ghép một cặp'], sub: ['When they do not match yet', 'Khi hai viên chưa khớp'], cards: () => [
    { type: 'read', title: ['Hide one, move the other', 'Giấu một viên, dời viên kia'], pics: [[iso(lastPair('fx-build'), { focus: F(2) }), ['Both on top, not friends yet', 'Cùng ở tầng trên, chưa khớp nhau']]], text: ['Open the slot with one of the two pieces inside it, turn the top so the other moves next to it, then close. Now they travel as a pair. There are 41 cases, but <b>you do not need to memorise them</b>: this one idea solves them all.', 'Mở khe sao cho một trong hai viên trốn vào đó, xoay tầng trên để viên kia tới bên cạnh, rồi đóng lại. Giờ chúng đi thành cặp. Có 41 trường hợp nhưng <b>bạn không cần học thuộc</b>: chỉ một ý tưởng này là giải được hết.'] },
    { type: 'watch', title: ['Watch a pair form', 'Xem một cặp được ghép'], make: () => lastPair('fx-build'), one: true, text: ['Follow the two glowing pieces only.', 'Chỉ nhìn theo hai viên đang sáng.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => lastPair('fx-build'), goal: fdone(1), text: ['If you get lost, undo and try the other way round. Exploring is how this becomes natural.', 'Nếu bị rối, hoàn tác và thử chiều ngược lại. Mày mò nhiều thì sẽ quen tay.'] },
    { type: 'challenge' }] },

  { engine: FAST, stage: 1, make: () => lastPair('fx-free'), name: ['Free a stuck piece', 'Giải thoát viên bị kẹt'], sub: ['Lift it out next to its partner', 'Đưa ra ngay cạnh viên kia'], cards: () => [
    { type: 'read', title: ['Do not waste the lift', 'Đừng lãng phí bước lấy ra'], pics: [[iso(lastPair('fx-free'), { focus: F(2) }), ['One piece is stuck in the slot', 'Một viên đang kẹt trong khe']]], text: ['In lesson 5 we popped stuck pieces out and started again. Better: turn the top <b>first</b>, so the piece comes out right beside its partner. One extra look saves a whole insert.', 'Ở bài 5, ta đẩy viên bị kẹt ra rồi làm lại từ đầu. Cách hay hơn: xoay tầng trên <b>trước</b>, để viên đó ra ngay cạnh bạn của nó. Nhìn thêm một chút là bớt được cả một lượt xoay.'] },
    { type: 'watch', title: ['A good rescue', 'Một pha giải cứu gọn'], make: () => lastPair('fx-free'), one: true, text: ['The first top turn is the clever part.', 'Bước xoay tầng trên đầu tiên mới là chỗ hay.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => lastPair('fx-free'), goal: fdone(1), text: ['Where should the partner be waiting when this piece comes up?', 'Khi viên này đi lên, viên kia nên đứng chờ ở đâu?'] },
    { type: 'challenge' }] },

  { engine: FAST, stage: 3, name: ['Yellow in two looks', 'Vàng trong hai lần nhìn'], sub: ['3 + 7 formulas', '3 + 7 công thức'], cards: () => [
    { type: 'read', title: ['Look once, turn once', 'Nhìn một lần, làm một lần'], pics: [[iso(Q.fastPractice(2), { focus: F(3) }), ['First look: the yellow edges', 'Lần một: các cạnh vàng']], [iso(Q.fastPractice(3)), ['Second look: the yellow corners', 'Lần hai: các góc vàng']]], text: ['With the beginner way you repeat short formulas until the top works out. Here you recognise the shape and finish it in one go. Start with <b>Sune</b>: you already know it from lesson 7.', 'Theo cách cơ bản, bạn lặp công thức ngắn đến khi mặt trên đúng. Ở đây bạn nhận ra hình và làm một lần là xong. Bắt đầu với <b>Sune</b>: bạn đã gặp ở bài 7 rồi.'] },
    { type: 'watch', title: ['Yellow edges, then corners', 'Cạnh vàng, rồi góc vàng'], make: () => Q.fastPractice(2), to: fdone(3), text: ['The side strips tell you which way the corners point.', 'Màu ở mặt bên cho biết các góc đang quay về đâu.'] },
    { type: 'tradeoff', rows: [[['Top layer, beginner way', 'Tầng trên, cách cơ bản'], 67, 4], [['Top layer, 16 formulas', 'Tầng trên, 16 công thức'], 36, 8]], text: ['Fewer turns, paid for with memory. A formula you half remember is <b>slower</b> than one you know in your sleep. Learn one a day and keep using the old way for the rest.', 'Ít bước hơn, đổi lại phải nhớ. Công thức nhớ lơ mơ còn <b>chậm hơn</b> công thức đã thuộc nằm lòng. Mỗi ngày học một công thức, phần còn lại cứ dùng cách cũ.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => Q.fastPractice(3), goal: fdone(3), text: ['Name the shape first, then ask for the moves if you need them. All sixteen formulas are under <a href="#practice/formulas">Practise</a>.', 'Gọi tên hình trước, cần thì hãy xem các bước. Cả mười sáu công thức nằm trong mục <a href="#practice/formulas">Luyện tập</a>.'] },
    { type: 'challenge' }] },

  { engine: FAST, stage: 4, goal: K.isSolved, name: ['Finish in two looks', 'Kết thúc trong hai lần nhìn'], sub: ['2 + 4 formulas', '2 + 4 công thức'], cards: () => [
    { type: 'read', title: ['Read the sides, not the top', 'Đọc mặt bên, đừng nhìn mặt trên'], pics: [[iso(Q.fastPractice(4)), ['Top done, sides still mixed', 'Mặt trên xong, mặt bên còn lộn xộn']]], text: ['Look for “headlights”: two corners of the same colour on one side. One pair of headlights means T perm. None means Y perm. Then four short formulas put the edges right.', 'Tìm “đèn pha”: hai góc cùng màu trên một mặt. Có một cặp đèn pha thì dùng T perm. Không có thì dùng Y perm. Sau đó bốn công thức ngắn sẽ xếp đúng các cạnh.'] },
    { type: 'watch', title: ['Corners, then edges', 'Góc trước, cạnh sau'], make: () => Q.fastPractice(4), to: K.isSolved, text: ["The M turns are the left ring finger's job.", 'Các bước M là việc của ngón áp út trái.'] },
    { type: 'do', title: ['Your turn', 'Đến lượt bạn'], make: () => Q.fastPractice(4), goal: K.isSolved, text: ['Find the headlights first.', 'Tìm đèn pha trước.'] },
    { type: 'challenge' }] },

  { engine: FAST, name: ['Think ahead', 'Nhìn trước một bước'], sub: ['Fewer turns or fewer pauses?', 'Bớt bước xoay hay bớt dừng?'], cards: () => [
    { type: 'tradeoff', main: true, rows: [[['Layer by layer', 'Từng tầng'], 165, 5], [['Pairs + 16 formulas', 'Cặp + 16 công thức'], 68, 15], [['Expert short solution', 'Lời giải ngắn của cao thủ'], 25, 300]], text: ['Your time is <b>turns ÷ speed + thinking</b>. Fewer turns only wins if it does not cost you more thinking. The turn counts are real averages from this app. The thinking times are only examples: move the sliders to your own and see who wins.', 'Thời gian = <b>số bước ÷ tốc độ + thời gian nghĩ</b>. Ít bước chỉ thắng khi không bắt bạn nghĩ lâu hơn. Số bước là trung bình thật do ứng dụng này đo. Thời gian nghĩ chỉ là ví dụ: kéo thanh trượt theo bạn để xem cách nào thắng.'] },
    { type: 'read', title: ['Slow hands, early eyes', 'Tay chậm, mắt đi trước'], pics: [[() => hands(null), ['Hands on this pair', 'Tay làm cặp này']], [iso(Q.fastPractice(1), { focus: F(2) }), ['Eyes on the next one', 'Mắt tìm cặp tiếp theo']]], text: ['While your fingers finish one pair they need no help from your eyes. Use that time to find the next pair. Practise it by solving at <b>half speed without a single stop</b>. It feels slow. The clock will disagree.', 'Khi ngón tay làm nốt một cặp, mắt bạn đang rảnh. Dùng lúc đó để tìm cặp tiếp theo. Cách tập: giải ở <b>nửa tốc độ nhưng không dừng lần nào</b>. Cảm giác thì chậm, nhưng đồng hồ sẽ nói khác.'] },
    { type: 'do', final: true, title: ['A whole solve, the faster way', 'Giải cả khối theo cách nhanh'], make: () => K.randomState(), goal: K.isSolved, focus: null, text: ['Cross, four pairs, two looks, two looks. About 70 turns with this set of formulas.', 'Chữ thập, bốn cặp, hai lần nhìn, hai lần nhìn. Khoảng 70 bước với bộ công thức này.'] }] },

  { name: ['Fewest moves', 'Ít bước nhất'], sub: ['How experts get down to 20', 'Cách cao thủ xuống tới 20 bước'], cards: () => [
    { type: 'compare' },
    { type: 'read', title: ['Blocks instead of layers', 'Theo khối, không theo tầng'], pics: [[iso(SOLVED, { focus: new Set([5, 7, 8, 4, 9, 10, 12, 13, 19, 20, 22, 23]) }), ['A 2×2×2 block: one corner, three edges', 'Khối 2×2×2: một góc, ba cạnh']]], text: ['A finished layer gets in its own way: you must keep breaking and repairing it. Expert solutions start with a small block in one corner of the cube and let it grow, leaving other sides free to turn. The <b>Roux</b> method uses this idea for speed: about 45 to 50 turns, against 55 to 60 for the pair method with all its formulas.', 'Một tầng đã xong lại tự cản đường: bạn cứ phải phá ra rồi sửa lại. Lời giải của cao thủ bắt đầu bằng một khối nhỏ ở một góc rồi mở rộng dần, để các mặt khác xoay tự do. Phương pháp <b>Roux</b> dùng ý này để giải nhanh: khoảng 45 đến 50 bước, so với 55 đến 60 của cách ghép cặp khi thuộc hết công thức.'] },
    { type: 'watch', title: ['Eight turns that move only three corners', 'Tám bước chỉ dời ba góc'], make: () => setup(ALGS.yplace), alg: ALGS.yplace, text: ["You know this one from lesson 8. Its pattern is: do A, do B, undo A, undo B, with A = U R U' and B = L'. Almost everything cancels out, except three corners. Experts solve all but three corners and then <b>insert</b> eight turns like these in the middle of their solution, where some of them cancel.", "Bạn đã gặp ở bài 8. Khuôn của nó là: làm A, làm B, hoàn A, hoàn B, với A = U R U' và B = L'. Gần như mọi thứ triệt tiêu, chỉ còn ba góc đổi chỗ. Cao thủ giải hết trừ ba góc, rồi <b>chèn</b> tám bước kiểu này vào giữa lời giải, nơi vài bước sẽ triệt tiêu nhau."] },
    { type: 'cancel' },
    { type: 'read', title: ['Solve it backwards', 'Giải ngược'], pics: [[iso(apply(SOLVED, "R U F2 D' L")), ['The scramble', 'Khối bị xáo']], [iso(apply(SOLVED, invert("R U F2 D' L"))), ['Its mirror in time', 'Bản đảo ngược của nó']]], text: ['Every scramble has a reverse: the same turns undone in the opposite order. A solution to one gives a solution to the other. When experts get stuck they switch to the reverse and look for an easier continuation there. This is called <b>NISS</b>, from 2009. Many now also aim first for a cube that needs only half turns on four of its sides, called <b>domino reduction</b>.', 'Mỗi khối bị xáo có một bản đảo ngược: cùng các bước đó, hoàn tác theo thứ tự ngược lại. Giải được bản này là giải được bản kia. Khi bí, cao thủ chuyển sang bản đảo ngược để tìm đường dễ hơn. Cách này gọi là <b>NISS</b>, có từ năm 2009. Nhiều người còn nhắm trước tới trạng thái mà bốn mặt chỉ cần xoay nửa vòng, gọi là <b>domino reduction</b>.'] },
    { type: 'quiz', q: ['You want to beat your best time next week. What helps most?', 'Bạn muốn phá kỷ lục cá nhân vào tuần tới. Điều gì giúp nhiều nhất?'], words: [[['Fewer pauses between steps', 'Bớt dừng giữa các bước'], 1], [['Finding a 25-move solution', 'Tìm lời giải 25 bước'], 0], [['Turning as hard as I can', 'Xoay mạnh hết sức'], 0]], why: ['Fewest-moves solvers get up to an hour to think. Against the clock, a smooth 70 turns beats a brilliant 25 that you have to stop and search for.', 'Người thi ít bước nhất có tối đa một giờ để nghĩ. Khi chạy đua với đồng hồ, 70 bước trôi chảy thắng 25 bước xuất sắc mà bạn phải dừng lại tìm.'] },
    { type: 'fact', id: 'hour' }] },
];
const PIC = [
  () => iso(SOLVED), () => iso(apply(SOLVED, 'R U')), () => iso(daisy, { focus: F(0) }), () => iso(SOLVED, { focus: F(1) }), () => iso(SOLVED, { focus: F(2) }),
  () => iso(apply(SOLVED, 'U'), { focus: F(3) }), () => iso(SOLVED, { focus: F(4) }), () => iso(apply(SOLVED, invert(`${ALGS.ytwist} ${ALGS.ytwist} U ${ALGS.ytwist} ${ALGS.ytwist} ${ALGS.ytwist} ${ALGS.ytwist} U'`)), { focus: F(5) }), () => iso(SOLVED),
  () => hands('U'), () => iso(apply(SOLVED, 'x2'), { focus: F(0) }), () => iso(setup("R U R'"), { focus: F(2) }), () => iso(setup("R U2 R' U' R U R'"), { focus: F(2) }), () => iso(setup("R U' R' U R U' R'"), { focus: F(2) }),
  () => iso(setup("R U R' U R U2 R'"), { focus: new Set([...Array(9).keys()]) }), () => iso(setup("R U R' U' R' F R2 U' R' U' R U R' F'")), () => iso(setup("R U R' U'")), () => iso(SOLVED, { focus: new Set([5, 7, 8, 4, 9, 10, 12, 13, 19, 20, 22, 23]) }),
];
const TILE = ['#f8f9fb', '#f8f9fb', '#f8f9fb', '#f8f9fb', '#00a651', '#ffd500', '#ffd500', '#ff7a0f', '#cf1130', ...Array(9).fill('#ff7a0f')];
const BASE = 9; // lessons on the first side
export const nextLesson = () => { const i = L.findIndex((_, i) => !S.lessons[i]?.stars); return i < 0 ? L.length : i; };
const due = () => Object.entries(S.lessons).filter(([i, l]) => l.due && l.due <= Date.now() && L[i].stage != null).map(([i]) => +i);
const stars = n => `<span class="stars" aria-label="${n}/3">${[1, 2, 3].map(k => `<i class="${k <= n ? 'on' : ''}">${ICON.star}</i>`).join('')}</span>`;
const modeSwitch = () => `<div class="seg" role="group" aria-label="${t('How do you learn?', 'Bạn học bằng gì?')}"><button data-real="0" aria-pressed="${!S.real}">${t('On-screen cube', 'Khối trên màn hình')}</button><button data-real="1" aria-pressed="${S.real}">${t('My real cube', 'Khối thật của tôi')}</button></div>`;
const bindMode = (el, cb) => $$('[data-real]', el).forEach(b => b.onclick = () => { S.real = b.dataset.real === '1'; save(); cb(); });

// ---------- home: the lesson map is a cube face you colour in ----------
export function home(el) {
  const n = nextLesson(), fin = Object.values(S.lessons).filter(l => l.stars).length, review = due();
  el.innerHTML = `<section class="hero"><div class="wrap herogrid"><div class="herotext">
      <h1>${n >= BASE ? t('You can solve it. Now get fast.', 'Bạn giải được rồi. Giờ luyện nhanh.') : fin ? t('Welcome back. Pick up where you stopped.', 'Chào bạn trở lại. Học tiếp nhé.') : t('You can solve this.', 'Bạn sẽ giải được khối này.')}</h1>
      <p>${n >= BASE ? t('Nine more lessons: finger skills, fewer turns, and when each one pays off.', 'Chín bài nữa: kỹ thuật ngón tay, giảm số bước, và khi nào cách nào có lợi.') : t('Nine short lessons, one method, no maths. Learn on the screen or with a cube in your hands.', 'Chín bài ngắn, một cách giải, không cần toán. Học ngay trên màn hình hoặc với khối Rubik trong tay.')}</p>
      ${modeSwitch()}
      <p class="row"><a class="btn dark" href="${n === L.length ? '#practice/timer' : `#lesson/${n + 1}`}">${n === L.length ? t('Open the timer', 'Mở đồng hồ') : fin ? `${t('Continue', 'Học tiếp')}: ${t(L[n].name)}` : t('Start lesson 1', 'Bắt đầu bài 1')}</a><a class="btn ghost" href="#solve">${t('Solve my cube now', 'Giải khối của tôi ngay')}</a></p>
    </div><div class="herocube stage" aria-label="${t('A cube you can turn', 'Khối Rubik bạn có thể xoay')}"></div></div></section>
  <section class="wrap maprow"><div class="faces">${[0, BASE].map(from => `<section><h2>${from ? t('Side two: faster, with fewer turns', 'Mặt hai: nhanh hơn, ít bước hơn') : t('Side one: solve it', 'Mặt một: giải được')}</h2><div class="face" role="list">${L.slice(from, from + BASE).map((l, j) => { const i = from + j; const st = S.lessons[i]?.stars; return `<a role="listitem" href="#lesson/${i + 1}" class="tile ${st ? 'done' : ''} ${i === n ? 'now' : ''}" style="--c:${TILE[i]}"><b>${i + 1}</b>${PIC[i]()}<span class="tname">${t(l.name)}</span><small>${t(l.sub)}</small>${st ? stars(st) : ''}</a>`; }).join('')}</div></section>`).join('')}</div>
    <aside class="side">
      <h2>${t('Your cube so far', 'Khối Rubik của bạn')}</h2>
      <dl class="stats"><div><dt>${t('Lessons', 'Bài học')}</dt><dd>${fin}/${L.length}</dd></div><div><dt>${t('Points', 'Điểm')}</dt><dd>${S.xp}</dd></div><div><dt>${t('Day streak', 'Ngày liên tiếp')}</dt><dd>${streak()}</dd></div></dl>
      ${review.length ? `<div class="review"><h3>${t('Time to refresh', 'Đến lúc ôn lại')}</h3><p>${t('A quick go now keeps it in your hands for longer.', 'Ôn nhanh bây giờ để tay nhớ lâu hơn.')}</p>${review.slice(0, 3).map(i => `<a class="btn small" href="#review/${i + 1}">${t(L[i].name)}</a>`).join(' ')}</div>` : ''}
      <h3>${t('Badges', 'Huy hiệu')} ${S.badges.length}/${Object.keys(BADGES).length}</h3><ul class="badges">${Object.entries(BADGES).map(([k, b]) => `<li class="${S.badges.includes(k) ? 'on' : ''}"><b>${t(b)}</b><span>${t(b[2], b[3])}</span></li>`).join('')}</ul>
    </aside></section>`;
  bindMode(el, () => home(el));
  // A cube that quietly solves itself until someone grabs it.
  const box = $('.herocube', el), m = hold('home', () => ({ mine: false, s: S.lessons[8]?.stars ? SOLVED : K.practiceState(4) }));
  const v = new CubeView(box, viewOpts({ state: m.s, save: m, drag: true, slices: true, onTurn: () => { m.s = v.state; if (m.mine) click(); } }));
  box.addEventListener('pointerdown', () => { m.mine = true; v.arrow(null); }, { capture: true });
  if (!m.mine) v.spin = 0.0025;
  if (!m.mine) (async () => { await new Promise(r => setTimeout(r, 900)); const moves = K.solveSteps(m.s).flatMap(s => s.moves); for (const x of moves) { if (m.mine || !box.isConnected) return; await v.move(x, 420); await new Promise(r => setTimeout(r, 60)); } })();
}

// ---------- one lesson ----------
let keyHandler = null;
export const onKey = e => keyHandler?.(e);
export function lesson(el, idx, reviewOnly = false) {
  const les = L[idx]; if (!les) { location.hash = '#learn'; return; }
  // Everything the learner has done on this page. A language switch calls lesson() again and carries on from it.
  const st = hold('lesson', () => ({ cards: reviewOnly ? [{ type: 'challenge' }] : les.cards(), at: 0, hints: 0, rate: 0, passed: new Set(), m: {}, end: null }));
  const { cards, passed } = st, E = les.engine || BASIC;
  const show = () => {
    keyHandler = null;
    const at = st.at, c = cards[at];
    el.innerHTML = `<div class="wrap lesson"><header class="lhead"><a class="ib" href="#learn" aria-label="${t('Back to the map', 'Về bản đồ')}">${ICON.left}</a><div><p>${reviewOnly ? t('Refresh', 'Ôn lại') : `${t('Lesson', 'Bài')} ${idx + 1}/${L.length}`}</p><h1>${t(les.name)}</h1></div>${modeSwitch()}</header>
      <div class="dots" role="progressbar" aria-valuenow="${at + 1}" aria-valuemax="${cards.length}">${cards.map((_, i) => `<button class="${i < at ? 'past' : i === at ? 'on' : ''}" data-at="${i}" aria-label="${i + 1}"></button>`).join('')}</div>
      <div class="card t-${c.type}"></div>
      <footer class="lfoot"><button class="btn ghost" data-nav="-1" ${at ? '' : 'disabled'}>${t('Back', 'Quay lại')}</button><button class="btn" data-nav="1">${t('Skip', 'Bỏ qua')}</button></footer></div>`;
    bindMode(el, () => turnTo(at));
    $$('[data-nav]', el).forEach(b => b.onclick = () => go(+b.dataset.nav));
    $$('[data-at]', el).forEach(b => b.onclick = () => turnTo(+b.dataset.at));
    const next = $('[data-nav="1"]', el);
    const ready = () => { next.textContent = t('Continue', 'Tiếp tục'); next.classList.add('primary'); };
    CARD[c.type]($('.card', el), c, { ready, les, E, m: st.m, stage: les.stage, hint: () => st.hints++, rate: r => (st.rate = r), go });
    if (passed.has(at) || ['read', 'fact', 'road', 'watch', 'cases', 'grip', 'tradeoff', 'compare'].includes(c.type)) ready();
  };
  const turnTo = i => { st.at = i; st.m = {}; show(); scrollTo(0, 0); };
  const go = d => { const i = Math.max(0, st.at + d); if (i >= cards.length) return finish(); turnTo(i); };
  const finish = () => {
    if (!passed.size) { toast(t('Lesson skipped. Do one of its exercises to colour the tile.', 'Đã bỏ qua bài này. Làm một bài tập trong đó để tô màu ô.')); location.hash = '#learn'; return; }
    const tested = [...passed].some(i => cards[i].type === 'challenge') || !cards.some(c => c.type === 'challenge'); // stars above one need the challenge
    const got = !tested ? 1 : st.rate || (st.hints === 0 ? 3 : st.hints <= 3 ? 2 : 1), prev = S.lessons[idx] || { stars: 0, box: 0 };
    const box = Math.min(4, reviewOnly ? (got > 1 ? prev.box + 1 : 0) : prev.box), days = [1, 3, 7, 16, 35][box];
    const first = !prev.stars, all = n => L.slice(n, n + BASE).every((_, i) => S.lessons[n + i]?.stars);
    S.lessons[idx] = { stars: Math.max(prev.stars, got), box, due: Date.now() + days * 864e5 };
    earn(first ? 30 + got * 10 : 10, 'first');
    if (idx === 3) earn(0, 'layer'); if (got === 3) earn(0, 'perfect'); if (all(0)) earn(0, 'solver'); if (all(BASE)) earn(0, 'speed');
    confetti(); chime(); st.end = { got, days }; finished(); scrollTo(0, 0);
  };
  const finished = () => {
    keyHandler = null; const { got, days } = st.end, n = nextLesson();
    el.innerHTML = `<div class="wrap finish"><div class="bigtile" style="--c:${TILE[idx]}">${stars(got)}</div><h1>${idx === 8 && !reviewOnly ? t('You can solve a Rubik’s Cube.', 'Bạn đã biết giải khối Rubik.') : t('Another sticker in place.', 'Thêm một miếng dán vào đúng chỗ.')}</h1>
      <p>${got === 3 ? t('No hints at all.', 'Không cần gợi ý nào.') : t('For three stars, finish the challenge without hints.', 'Muốn đạt ba sao, hãy qua phần thử thách mà không dùng gợi ý.')} ${les.stage != null ? t(`We will bring it back for a quick refresh in ${days} day${days > 1 ? 's' : ''}.`, `Sau ${days} ngày, bài này sẽ quay lại để bạn ôn nhanh.`) : ''}</p>
      <p class="row">${n < L.length ? `<a class="btn primary" href="#lesson/${n + 1}">${t('Next', 'Bài tiếp')}: ${t(L[n].name)}</a>` : `<a class="btn primary" href="#practice/timer">${t('Time yourself', 'Bấm giờ thử')}</a>`}<a class="btn ghost" href="#learn">${t('Back to the map', 'Về bản đồ')}</a></p></div>`;
  };
  CARD.pass = () => passed.add(st.at);
  st.end ? finished() : show();
}

const split = (el, title, text, extra = '') => { el.innerHTML = `<div class="split"><div class="left"></div><div class="right"><h2>${title}</h2><div class="body">${text}</div>${extra}</div></div>`; return [$('.left', el), $('.right', el)]; };
const kindIds = k => new Set(K.POS.map((_, i) => i).filter(i => kindOf(i) === k));

const CARD = {
  read(el, c, { m }) {
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`);
    if (c.pics) { l.innerHTML = `<div class="pics n${c.pics.length}">${c.pics.map(([svg, cap]) => `<figure>${typeof svg === 'function' ? svg() : svg}<figcaption>${t(cap)}</figcaption></figure>`).join('')}</div>`; return; }
    l.innerHTML = '<div class="stage"></div>';
    const o = c.view, v = new CubeView($('.stage', l), viewOpts({ state: m.s, save: m, labels: o.labels, onTurn: () => { m.s = v.state; click(); } })), focus = k => v.setFocus(kindIds((m.kind = k)));
    if (o.focus) focus(m.kind || o.focus);
    if (o.explode) {
      r.insertAdjacentHTML('beforeend', `<label class="slide">${t('Closed', 'Đóng')}<input type="range" min="0" max="100" value="${m.x || 0}" aria-label="${t('Pull apart', 'Tháo ra')}">${t('Apart', 'Tháo ra')}</label>`);
      const inp = $('input', r); inp.oninput = () => { clearInterval(auto); v.explode((m.x = +inp.value) / 100); }; v.explode((m.x || 0) / 100);
      const auto = m.x >= 70 ? 0 : setInterval(() => { inp.value = +inp.value + 2; v.explode((m.x = +inp.value) / 100); if (+inp.value >= 70 || !inp.isConnected) clearInterval(auto); }, 25); v.spin = 0.004;
    }
    const buttons = [];
    if (o.shuffle) buttons.push([t('Scramble it', 'Xáo lên'), () => K.randomMoves(10).forEach(m => v.move(m, 150))]);
    if (o.swap) { buttons.push([t('Show 12 edges', 'Xem 12 cạnh'), () => focus('edge')], [t('Show 8 corners', 'Xem 8 góc'), () => focus('corner')], [t('See the back', 'Xem mặt sau'), () => { v.peek(); setTimeout(() => v.home(), 1900); }]); }
    if (buttons.length) { r.insertAdjacentHTML('beforeend', `<p class="row">${buttons.map((b, i) => `<button class="btn small" data-b="${i}">${b[0]}</button>`).join('')}</p>`); $$('[data-b]', r).forEach(b => b.onclick = buttons[b.dataset.b][1]); }
    if (o.tryMoves) {
      r.insertAdjacentHTML('beforeend', `<div class="keys try">${o.tryMoves.map(m => `<button class="mv" data-m="${m}">${m}</button>`).join('')}</div><p class="say" aria-live="polite"></p>`);
      const tell = () => { $('.say', r).innerHTML = m.last ? how(m.last, say(m.last)) : t('Tap a letter.', 'Bấm một chữ cái.'); }; tell();
      $$('[data-m]', r).forEach(b => b.onclick = () => { m.last = b.dataset.m; tell(); v.move(m.last, 700); });
    }
  },
  road(el, c, { m }) {
    let s = m.s ||= K.randomState(); const pics = [];
    for (let i = 0; i < 7; i++) { while (K.stageOf(s) <= i) s = apply(s, K.nextStep(s).moves); pics.push(`<li>${iso(i === 0 ? apply(s, 'x2') : s, { focus: F(i) })}<b>${i + 1}. ${t(STAGE[i])}</b></li>`); }
    el.innerHTML = `<h2>${t('The road: seven small wins', 'Lộ trình: bảy chiến thắng nhỏ')}</h2><p>${t('We build from the ground up, layer by layer, like a house. Each lesson adds one stage, and grey pieces are ones you can ignore for now.', 'Ta xây từ dưới lên, từng tầng một, như xây nhà. Mỗi bài thêm một chặng. Những viên màu xám thì chưa cần để ý.')}</p><ol class="road">${pics.join('')}</ol>`;
  },
  fact(el, c) { const f = FACTS.find(f => f.id === c.id); if (!S.facts.includes(c.id)) { S.facts.push(c.id); earn(5); } el.innerHTML = `<p class="kicker">${t('Take a breath: a cube story', 'Nghỉ một chút: chuyện về Rubik')}</p>${factCard(f)}`; },
  watch(el, c, x) {
    el.innerHTML = `<h2>${t(c.title)}</h2><p>${t(c.text)}</p><div class="holder"></div><p class="row"><button class="btn small ghost">${t('Show another example', 'Xem ví dụ khác')}</button></p>`;
    const m = x.m, E = x.E; let p;
    const pick = () => { const s = c.make(); if (c.alg) return { s, steps: [{ stage: x.stage, moves: parse(c.alg) }] }; let steps = E.steps(s); if (c.one) steps = steps.slice(0, 1); else { let q = s, n = 0; while (n < steps.length && !c.to(q)) q = apply(q, steps[n++].moves); steps = steps.slice(0, n); } return { s, steps }; };
    const make = () => { m.ex ||= pick(); p = new Player($('.holder', el), { state: m.ex.s, steps: c.alg ? m.ex.steps : withText(m.ex.steps), focus: q => (c.alg ? null : E.focus(q.stage)), save: m.p ||= {} }); };
    make(); $('.row button', el).hidden = !!c.alg; $('.row button', el).onclick = () => { m.ex = m.p = null; make(); }; keyHandler = e => p.key(e) && e.preventDefault();
  },
  // Every situation of a stage side by side: how to recognise it, what to do, and why it works.
  cases(el, c, x) {
    const m = x.m, one = i => { // clean: the example starts right at the formula, so the picture shows the situation itself
      const q = c.list[i], n = parse(q.alg).length * (q.repeat || 1);
      for (let tries = 0; ; tries++) { let s = K.practiceState(x.stage); for (let st; K.stageOf(s) === x.stage; s = apply(s, st.moves)) { st = K.nextStep(s); if (st.id === q.id && (!q.repeat || st.repeat === q.repeat) && (st.moves.length === n || tries > 400)) return { s, step: st }; } }
    };
    m.pics ||= c.list.map((_, i) => one(i)); m.on ??= 0; m.ex ||= m.pics[m.on];
    const under = i => c.list[i].id === 'petal-under', pic = ({ s, step }, i) => iso(under(i) ? apply(s, 'x') : s, { focus: new Set([...step.pieces, ...[4, 13, 22, 31, 40, 49]]) });
    el.innerHTML = `<h2>${t(c.title)}</h2><p>${t(c.text)}</p><div class="cases sit">${c.list.map((q, i) => `<button class="case" data-i="${i}">${pic(m.pics[i], i)}<b>${i + 1}. ${t(q.name)}</b>${alg(q.alg)}${q.repeat > 1 ? `<span>${t(`${q.repeat} times`, `${q.repeat} lần`)}</span>` : ''}${under(i) ? `<span>${t('Picture: tipped back to show the bottom', 'Hình: ngửa khối lên để thấy đáy')}</span>` : ''}</button>`).join('')}</div>${c.rule ? `<p class="note">${t(c.rule)}</p>` : ''}<div class="holder"></div><p class="row"><button class="btn small ghost more">${t('Same case, another cube', 'Cùng trường hợp, khối khác')}</button></p>`;
    let p; const play = () => {
      p?.stop(); m.p ||= under(m.on) ? { cam: { az: 0.62, el: -0.45 } } : {};
      $$('.sit .case', el).forEach((b, i) => b.setAttribute('aria-pressed', i === m.on));
      p = new Player($('.holder', el), { state: m.ex.s, steps: withText([m.ex.step]), focus: F(x.stage), save: m.p });
    };
    const any = () => { const q = c.list[m.on]; for (;;) { let s = K.practiceState(x.stage); for (let st; K.stageOf(s) === x.stage; s = apply(s, st.moves)) { st = K.nextStep(s); if (st.id === q.id && (!q.repeat || st.repeat === q.repeat)) return { s, step: st }; } } };
    $$('.sit .case', el).forEach(b => b.onclick = () => { m.on = +b.dataset.i; m.ex = m.pics[m.on]; m.p = null; play(); $('.holder', el).scrollIntoView({ block: 'center', behavior: 'smooth' }); });
    $('.more', el).onclick = () => { m.ex = any(); m.p = null; play(); }; play(); keyHandler = e => p.key(e) && e.preventDefault();
  },
  // Name the case: the learner picks the turns, the cube shows what they do.
  which(el, c, x) {
    const m = x.m, N = 8, KEY = ['U', ...K.PETALS.map(k => k.alg)], when = { U: ['Make room', 'Dọn chỗ'], R: ['Right', 'Phải'], "L'": ['Left', 'Trái'], 'F R': ['Top', 'Trên'], "F' R": ['Bottom', 'Dưới'], F2: ['Underneath', 'Úp đáy'] };
    const [l, r] = split(el, t('Which turns?', 'Xoay thế nào?'), `<p>${t('The glowing white edge wants to join the daisy. Look at where its white sticker is, and at the spot where it will land.', 'Viên cạnh trắng đang sáng muốn lên bông cúc. Nhìn xem ô trắng của nó ở đâu, và chỗ nó sẽ đáp xuống có trống không.')}</p>`, `<p class="count"></p><div class="opts six">${KEY.map((k, i) => `<button data-o="${i}">${alg(k)}<small>${t(when[k])}</small></button>`).join('')}</div><p class="say" aria-live="polite"></p>`);
    l.innerHTML = '<div class="stage"></div>'; m.k ||= 0;
    // Deal the cases evenly; two of the eight start with the landing spot taken.
    const deal = () => { m.list ||= [0, 1, 2, 3, 4, 0, 1, 4].map((i, n) => [K.PETALS[i], n > 4]).sort(() => Math.random() - 0.5); const [k, busy] = m.list[m.k]; for (;;) { let s = K.practiceState(0); for (let st; !K.daisyDone(s) && K.stageOf(s) === 0; s = apply(s, st.moves)) { st = K.nextStep(s); if (st.id !== k.id) continue; const h = st.turned ? apply(s, st.moves[0]) : s; if (st.clear === busy) { m.s = h; m.want = k; m.piece = st.pieces; return; } } } };
    if (!m.s) deal();
    const v = new CubeView($('.stage', l), viewOpts({ state: m.s, onTurn: () => click() })); let lock = false;
    const right = () => { const first = parse(m.want.alg)[0]; return m.want.id !== 'petal-top' && K.clearSpot(m.s, first) ? 'U' : m.want.alg; };
    const draw = () => { const end = m.k >= N; $('.count', r).textContent = `${Math.min(m.k + 1, N)}/${N}`; $('.opts', r).hidden = end; if (end) return; v.setFocus(F(0)); v.setGlow(m.piece); const under = m.want.id === 'petal-under'; v.look(0.62, under ? -0.45 : 0.52, 400); };
    const tell = () => { $('.say', r).textContent = m.said ? t(m.said) : ''; $('.say', r).classList.toggle('err', !!m.bad); };
    $$('[data-o]', r).forEach(b => b.onclick = async () => {
      if (lock || m.k >= N) return; const pick = KEY[b.dataset.o], want = right(), n = K.PETALS.indexOf(m.want) + 1;
      m.bad = pick !== want;
      if (m.bad) { m.said = want === 'U' ? ['Look up first: a petal is already in the landing spot. Turn U to free it.', 'Nhìn lên trên đã: chỗ đáp xuống đã có cánh hoa. Xoay U để giải phóng.'] : pick === 'U' ? ['The landing spot is free, so no U is needed.', 'Chỗ đáp xuống đang trống, không cần U.'] : [`Not that one. The white is: ${when[want][0].toLowerCase()}.`, `Chưa đúng. Ô trắng đang ở: ${when[want][1].toLowerCase()}.`]; click(120, 0.15); return tell(); }
      lock = true; m.said = want === 'U' ? ['Spot taken, so U. And now?', 'Chỗ đã có hoa nên xoay U. Rồi sao nữa?'] : [`Yes, case ${n}. It is on top now.`, `Đúng, trường hợp ${n}. Nó đã lên mặt trên.`]; tell();
      const mv = want === 'U' ? [K.clearSpot(m.s, parse(m.want.alg)[0])] : parse(want), before = m.s; m.s = apply(m.s, mv); // saved first, so a language switch mid-turn loses nothing
      if (want !== 'U') { m.k++; if (m.k < N) deal(); else { CARD.pass(); earn(10); } }
      const next = m.s; v.setGlow(m.k ? null : m.piece); for (const q of mv) if (!await v.move(q, 450)) return;
      if (want !== 'U') { await new Promise(ok => setTimeout(ok, 700)); if (!el.isConnected) return; if (m.k < N) v.setState(next); else { chime(); confetti(); x.ready(); m.said = ['You can place any white edge now.', 'Giờ viên cạnh trắng nào bạn cũng đưa lên được.']; tell(); } }
      lock = false; draw();
    }); draw(); tell();
  },
  follow(el, c, x) {
    const moves = parse(c.alg), m = x.m;
    if (S.real) {
      el.innerHTML = `<h2>${t(c.title)}</h2><p>${t(c.text)}</p>${K.isSolved(c.make()) ? '' : `<p class="note">${t('On your own cube, just do the moves for rhythm. Start and finish wherever you like.', 'Trên khối của bạn, cứ làm cho quen nhịp. Bắt đầu và dừng ở đâu cũng được.')}</p>`}<div class="holder"></div><p class="row"><button class="btn primary">${t('I did it on my cube', 'Tôi đã làm trên khối của mình')}</button></p>`;
      const p = new Player($('.holder', el), { state: c.make(), steps: [{ moves, text: '' }], focus: c.focus, labels: true, save: m }); keyHandler = e => p.key(e); $('.row button', el).onclick = () => { CARD.pass(); x.go(1); }; return;
    }
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`, `<div class="chips"></div><p class="say" aria-live="polite"></p><p class="row"><button class="btn small ghost">${t('Start over', 'Làm lại từ đầu')}</button></p>`);
    let k = m.k, off = m.off;
    const draw = () => { m.k = k; m.off = off; $('.chips', r).innerHTML = chips(moves, k); $('.say', r).innerHTML = off ? t('Not that one. Undo and try again.', 'Chưa đúng. Hoàn tác rồi thử lại.') : k < moves.length ? how(moves[k], say(moves[k])) : t('Yes!', 'Đúng rồi!'); $('.say', r).classList.toggle('err', !!off); pad.view.arrow(off || k >= moves.length || k > 3 && moves.length > 8 ? null : moves[k]); };
    const pad = new Pad(l, { state: c.make(), focus: c.focus, labels: true, rotate: false, save: m, onMove: (m, s, undone) => {
      if (off) { if (undone) off--; else off++; }
      else if (undone) { if (k) k--; }
      else if (m === moves[k]) { k++; if (k === moves.length) { confetti(); chime(); CARD.pass(); earn(5); x.ready(); } } else off = 1;
      draw();
    } });
    const reset = () => { k = 0; off = 0; pad.set(c.make()); draw(); };
    k == null ? reset() : draw(); $('.row button', r).onclick = reset; keyHandler = e => pad.key(e) && e.preventDefault();
  },
  simon(el, c, x) {
    const [l, r] = split(el, t('Quick reader', 'Đọc nhanh'), `<p>${t(`Do the move you see. ${c.n} in a row.`, `Làm đúng bước hiện ra. ${c.n} lần.`)}</p>`, '<div class="target"></div><p class="say" aria-live="polite"></p><p class="count"></p>');
    const o = x.m, list = o.list ||= K.randomMoves(c.n); let k = o.k || 0, miss = o.miss || 0;
    const draw = () => { o.k = k; o.miss = miss; $('.target', r).textContent = list[k] || '✓'; $('.count', r).textContent = `${k}/${c.n}`; };
    const pad = new Pad(l, { labels: true, rotate: false, save: o, onMove: (m, s, undone) => {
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
    const asks = ['corner', 'edge', 'centre', 'edge', 'corner']; const m = x.m; let k = m.k || 0;
    const draw = () => { m.k = k; $('.ask', r).innerHTML = k < asks.length ? `${k + 1}/${asks.length}. ${t('Tap', 'Chạm vào')} <b>${t(NAME[asks[k]])}</b>` : t('You know your pieces.', 'Bạn đã phân biệt được các viên.'); };
    const v = new CubeView($('.stage', l), viewOpts({ state: m.s ||= K.randomState(), save: m, onTap: pos => {
      if (k >= asks.length) return; const kind = kindOf(pos); v.setGlow(K.mates(pos).map(i => v.state[i]));
      if (kind === asks[k]) { k++; click(520); $('.say', r).textContent = t('Yes!', 'Đúng rồi!'); if (k === asks.length) { chime(); CARD.pass(); earn(5); x.ready(); } } else $('.say', r).textContent = `${t('That is', 'Đó là')} ${t(NAME[kind])}.`; draw();
    } })); draw();
  },
  quiz(el, c, x) {
    const m = x.m; // options: [picture or [en, vi], right?]
    if (!m.opts) {
      if (c.words) m.opts = c.words.slice();
      else if (c.build) m.opts = [[iso(apply(until(2, () => true), 'x2')), 1], [iso(scrambledWhite()), 0]]; // same white face; only one also matches round the sides
      else if (c.midQuiz) {
        const id = Math.random() < 0.5 ? 'mid-right' : 'mid-left'; let s = caseOf(2, id); s = apply(s, K.nextStep(s).moves.slice(0, -8));
        m.pre = iso(s, { focus: K.focusIds(2) }); m.opts = [[['To the left', 'Sang trái'], +(id === 'mid-left')], [['To the right', 'Sang phải'], +(id === 'mid-right')]];
      } else {
        let s = caseOf(3, 'ycross-l'); s = apply(s, K.nextStep(s).moves.slice(0, -6)); const f = new Set([1, 3, 4, 5, 7]);
        m.opts = ['', 'U', 'U2'].map((u, i) => [top(apply(s, u), { focus: f }), +!i]);
      }
      if (!c.midQuiz) m.opts.sort(() => Math.random() - 0.5);
    }
    const pics = !Array.isArray(m.opts[0][0]);
    el.innerHTML = `<h2>${t(c.q)}</h2>${m.pre ? `<div class="qpic">${m.pre}</div>` : ''}<div class="opts ${pics ? 'pics' : ''}">${m.opts.map((o, i) => `<button data-o="${i}" ${pics ? `aria-label="${t('Option', 'Lựa chọn')} ${i + 1}"` : ''}>${pics ? o[0] : t(o[0])}</button>`).join('')}</div><p class="say" aria-live="polite"></p>`;
    const draw = () => { m.tried?.forEach(i => $(`[data-o="${i}"]`, el).classList.add(m.opts[i][1] ? 'yes' : 'no')); if (!m.tried) return; const ok = m.opts[m.tried.at(-1)][1]; $('.say', el).textContent = `${ok ? t('Yes.', 'Đúng.') : t('Not quite.', 'Chưa đúng.')} ${t(c.why)}`; if (ok) $$('[data-o]', el).forEach(b => (b.disabled = true)); };
    draw(); $$('[data-o]', el).forEach(b => b.onclick = () => { (m.tried ||= []).push(+b.dataset.o); draw(); if (m.opts[b.dataset.o][1]) { click(660, 0.2); CARD.pass(); earn(5); x.ready(); } else click(120, 0.15); });
  },

  // ---------- grip and fingers ----------
  grip(el) {
    const [l] = split(el, t('First, hold it well', 'Trước hết, cầm cho đúng'), `<ol class="grip">${[
      ['<b>Thumbs in front,</b> resting on the face you look at.', '<b>Hai ngón cái ở trước,</b> tì lên mặt đang nhìn.'],
      ['<b>Three fingers behind, one per layer:</b> index behind the top, middle behind the middle, ring behind the bottom. The little finger tucks under.', '<b>Ba ngón ở phía sau, mỗi ngón một tầng:</b> trỏ sau tầng trên, giữa sau tầng giữa, áp út sau tầng dưới. Ngón út gập phía dưới.'],
      ['<b>Hold it like an egg.</b> If you squeeze, the layers cannot slide.', '<b>Cầm như cầm quả trứng.</b> Bóp chặt thì các tầng không trượt được.'],
      ['<b>Hands stay on.</b> Wrists turn the sides, fingertips flick the top and bottom, then everything returns here.', '<b>Tay không rời khối.</b> Cổ tay xoay hai bên, đầu ngón búng tầng trên và dưới, rồi tất cả trở về đây.'],
    ].map(x => `<li><span>${t(x)}</span></li>`).join('')}</ol>`, `<p class="muted">${t('Cubers call this the home grip. The picture shows your own view, as if the cube were glass. Left-handed? Mirror it.', 'Dân chơi gọi đây là thế cầm chuẩn (home grip). Hình vẽ theo góc nhìn của bạn, như thể khối làm bằng kính. Thuận tay trái thì làm đối xứng.')} <a class="src" href="https://www.speedsolving.com/wiki/index.php/Finger_tricks" target="_blank" rel="noopener">Speedsolving wiki</a></p>`);
    l.innerHTML = `<div class="bighands">${hands(null, { names: true })}</div>`;
  },
  fingers(el, c, x) {
    const m = x.m, seen = m.seen ||= new Set(), [l, r] = split(el, t(c.title || ['Which finger does what', 'Ngón nào làm việc gì']), `<p>${t('Tap a turn. Do it with your own hands as you watch, even on an imaginary cube. The pink finger does the work.', 'Bấm một bước xoay. Vừa xem vừa làm theo bằng tay mình, kể cả khi không có khối. Ngón màu hồng là ngón làm việc.')}</p>`, `<div class="keys try">${c.moves.map(k => `<button class="mv" data-m="${k}">${k}</button>`).join('')}</div><p class="say" aria-live="polite"></p><p class="muted fcount"></p>`);
    l.innerHTML = '<div class="bighands"></div><div class="stage small"></div>';
    const v = new CubeView($('.stage', l), viewOpts({ state: m.s, save: m, onTurn: () => { m.s = v.state; click(); } }));
    const draw = () => {
      $('.bighands', l).innerHTML = hands(m.last || null, { names: !m.last }); $('.say', r).innerHTML = m.last ? `${say(m.last)}.<br><small>${finger(m.last).text}</small>` : '';
      $$('[data-m]', r).forEach(b => { b.classList.toggle('past', seen.has(b.dataset.m)); b.classList.toggle('on', b.dataset.m === m.last); }); $('.fcount', r).textContent = `${seen.size}/${c.moves.length}`;
    };
    $$('[data-m]', r).forEach(b => b.onclick = () => { m.last = b.dataset.m; seen.add(m.last); v.move(m.last, 600); draw(); if (seen.size === c.moves.length) { CARD.pass(); x.ready(); } }); draw();
  },
  fquiz(el, c, x) {
    const m = x.m, Q6 = [['L', 'index', 'Left index', 'Trỏ trái'], ['R', 'index', 'Right index', 'Trỏ phải'], ['L', 'ring', 'Left ring', 'Áp út trái'], ['R', 'ring', 'Right ring', 'Áp út phải'], ['L', 'wrist', 'Left wrist', 'Cổ tay trái'], ['R', 'wrist', 'Right wrist', 'Cổ tay phải']];
    m.list ||= ['R', "L'", 'U', "U'", 'D', "D'"].sort(() => Math.random() - 0.5); m.k ||= 0;
    el.innerHTML = `<h2>${t('Which finger?', 'Ngón nào?')}</h2><p>${t('Quick: what should do this turn?', 'Nhanh nào: dùng gì để xoay bước này?')}</p><div class="target"></div><div class="opts six">${Q6.map((q, i) => `<button data-o="${i}">${t(q[2], q[3])}</button>`).join('')}</div><p class="say" aria-live="polite"></p><p class="row"><button class="btn small nextq">${t('Next one', 'Câu tiếp')}</button></p>`;
    const draw = () => {
      const mv = m.list[m.k], end = m.k >= m.list.length, right = !end && Q6.findIndex(q => q[0] === finger(mv).hand && q[1] === finger(mv).part), ok = m.pick === right;
      $('.target', el).textContent = end ? '✓' : mv; $('.opts', el).hidden = end; $('.nextq', el).hidden = end || m.pick == null;
      $$('[data-o]', el).forEach((b, i) => { b.disabled = m.pick != null; b.className = m.pick == null ? '' : i === right ? 'yes' : i === m.pick ? 'no' : ''; });
      $('.say', el).innerHTML = end ? t('Your hands know the map.', 'Tay bạn đã thuộc bản đồ rồi.') : m.pick == null ? '' : how(mv, ok ? t('Yes.', 'Đúng.') : t('Not quite.', 'Chưa đúng.')); return ok;
    };
    $$('[data-o]', el).forEach(b => b.onclick = () => { m.pick = +b.dataset.o; click(draw() ? 660 : 120, 0.15); });
    $('.nextq', el).onclick = () => { m.k++; m.pick = null; draw(); if (m.k === m.list.length) { chime(); CARD.pass(); earn(10); x.ready(); } }; draw();
  },
  beat(el, c, x) { // a metronome: the cube turns in time, the learner's hands follow
    const m = x.m, moves = parse(c.alg); m.bpm ||= c.bpm; m.k ||= 0; m.s ||= setup(c.alg);
    const [l, r] = split(el, t('Turn to the beat', 'Xoay theo nhịp'), `<p>${t('One turn per beat, with the finger shown, no gaps between rounds. Too easy? Faster. Did you stop? Slower. Smooth comes first.', 'Mỗi nhịp một bước, đúng ngón trong hình, không nghỉ giữa các vòng. Dễ quá thì tăng tốc. Bị khựng thì giảm. Mượt trước, nhanh sau.')}</p>`, `<div class="chips"></div><p class="say"></p><label class="slide"><span class="bpm"></span><input type="range" min="30" max="240" step="5" value="${m.bpm}" aria-label="${t('Beats per minute', 'Số nhịp mỗi phút')}"></label><p class="row"><button class="btn primary"></button></p>`);
    l.innerHTML = '<div class="stage"></div>'; let on = false, timer;
    const v = new CubeView($('.stage', l), viewOpts({ state: m.s, save: m, onTurn: () => { m.s = v.state; } }));
    const draw = () => { const i = m.k % moves.length; $('.chips', r).innerHTML = chips(moves, i); $('.say', r).innerHTML = how(moves[i], say(moves[i])); $('.bpm', r).textContent = `${num(m.bpm / 60, 1)} ${t('turns/s', 'bước/giây')}`; $('.btn', r).textContent = on ? t('Stop', 'Dừng') : t('Start the beat', 'Bắt đầu nhịp'); };
    const beat = () => { if (!on || !el.isConnected) return; const i = m.k % moves.length; draw(); click(i ? 420 : 760, 0.05); v.move(moves[i], Math.min(300, 30000 / m.bpm)); m.k++; if (m.k === moves.length * 3) { CARD.pass(); earn(5); x.ready(); } timer = setTimeout(beat, 60000 / m.bpm); };
    $('input', r).oninput = e => { m.bpm = +e.target.value; draw(); }; $('.btn', r).onclick = () => { on = !on; clearTimeout(timer); on ? beat() : draw(); }; draw();
  },

  // ---------- the trade-off: turns against thinking ----------
  tradeoff(el, c, x) {
    const m = x.m; m.tps ||= 2; m.think ||= c.rows.map(r => r[2]); const top = c.main ? 300 : 30;
    el.innerHTML = `<h2>${c.main ? t('Fewer turns is not the same as faster', 'Ít bước hơn chưa chắc nhanh hơn') : t('What does it cost?', 'Đổi lại là gì?')}</h2><p>${t(c.text)}</p><label class="slide"><span>${t('Your hands', 'Tay bạn')}: <b class="tps"></b></span><input type="range" min="0.5" max="8" step="0.5" value="${m.tps}" data-tps></label><div class="trade">${c.rows.map((r, i) => `<div class="tr"><p><b>${t(r[0])}</b><span class="tot"></span></p><div class="tbar"><i class="mov"></i><i class="thk"></i></div><label class="slide"><span class="th"></span><input type="range" min="0" max="${top}" step="1" value="${m.think[i]}" data-th="${i}"></label></div>`).join('')}</div><p class="key"><i class="mov"></i>${t('hands moving', 'tay đang xoay')}<i class="thk"></i>${t('thinking and pauses', 'nghĩ và dừng')}</p><p class="say" aria-live="polite"></p>`;
    const draw = () => {
      const tot = c.rows.map((r, i) => r[1] / m.tps + m.think[i]), max = Math.max(...tot), best = tot.indexOf(Math.min(...tot));
      $('.tps', el).textContent = `${num(m.tps, 1)} ${t('turns per second', 'bước mỗi giây')}`;
      $$('.tr', el).forEach((d, i) => { const mv = c.rows[i][1] / m.tps; d.classList.toggle('best', i === best); $('.tot', d).textContent = `${num(tot[i], 1)} s`; $('.mov', d).style.width = `${mv / max * 100}%`; $('.thk', d).style.width = `${m.think[i] / max * 100}%`; $('.th', d).textContent = `${c.rows[i][1]} ${t('turns', 'bước')} · ${t('thinking', 'nghĩ')} ${m.think[i]} s`; });
      const few = c.rows.length - 1; $('.say', el).textContent = best === few ? t('Fewest turns wins, because it does not cost you much thinking.', 'Ít bước nhất thắng, vì không tốn nhiều thời gian nghĩ.') : t(`“${t(c.rows[best][0])}” wins. The shorter way loses its gain to thinking.`, `“${t(c.rows[best][0])}” thắng. Cách ngắn hơn mất hết lợi thế vì phải nghĩ lâu.`);
    };
    $('[data-tps]', el).oninput = e => { m.tps = +e.target.value; draw(); }; $$('[data-th]', el).forEach(i => i.oninput = () => { m.think[i.dataset.th] = +i.value; draw(); }); draw();
  },
  compare(el, c, x) {
    const m = x.m; if (!m.s) { m.s = K.randomState(); m.way = 0; m.p = [{}, {}, {}]; quick(m.s).then(a => { m.short = a; if ($('.trade', el)?.dataset.on) draw(); }).catch(() => {}); }
    const list = [K.solveSteps(m.s), Q.fastSteps(m.s)], names = [['Layer by layer', 'Từng tầng'], ['Pairs + 16 formulas', 'Cặp + 16 công thức'], ['Computer search', 'Máy tính tìm']], memo = [['about 7 short formulas', 'khoảng 7 công thức ngắn'], ['about 16 formulas and planning', 'khoảng 16 công thức và phải tính trước'], ['nothing a person can follow', 'người không thể tự nghĩ ra']];
    el.innerHTML = `<h2>${t('One scramble, three solutions', 'Một khối, ba lời giải')}</h2><p>${t('Same cube each time. Tap a bar to watch it.', 'Cùng một khối. Bấm vào từng thanh để xem.')}</p><div class="trade" data-on="1"></div><div class="holder"></div><p>${t('Humans sit in between. Speed solvers accept 55 to 60 turns because they can see each step instantly. In the <b>Fewest Moves</b> event people get an hour for one cube, and there the record is <b>16</b>. The next cards show their tools.', 'Con người nằm ở giữa. Người giải nhanh chấp nhận 55 đến 60 bước vì nhìn là biết ngay bước tiếp. Ở nội dung <b>Ít bước nhất</b>, người thi có một giờ cho một khối, và kỷ lục là <b>16</b>. Các thẻ sau cho bạn xem công cụ của họ.')}</p>`;
    let p; const draw = () => {
      const n = [...list.map(Q.turnCount), m.short?.length];
      $('.trade', el).innerHTML = n.map((k, i) => `<button class="tr" data-w="${i}" aria-pressed="${i === m.way}" ${k ? '' : 'disabled'}><p><b>${t(names[i])}</b><span class="tot">${k ? `${k} ${t('turns', 'bước')}` : '…'}</span></p><div class="tbar"><i class="mov" style="width:${(k || 0) / n[0] * 100}%"></i></div><small>${t(memo[i])}</small></button>`).join('');
      $$('[data-w]', el).forEach(b => b.onclick = () => { m.way = +b.dataset.w; draw(); play(); });
    };
    const play = () => { p?.stop(); p = new Player($('.holder', el), { state: m.s, steps: m.way === 2 ? [{ moves: m.short, text: '' }] : withText(list[m.way]), save: m.p[m.way] }); };
    draw(); play(); keyHandler = e => p.key(e) && e.preventDefault();
  },
  cancel(el, c, x) {
    const m = x.m, sets = [["R U R'", "R U2 R'"], ["F R2", "R' U U' F2"], ["R U R' U'", "U R U' R'"]]; m.k ||= 0; m.now ||= parse(sets[0].join(' '));
    el.innerHTML = `<h2>${t('Free savings: cancel turns', 'Bớt bước miễn phí: triệt tiêu')}</h2><p>${t('When one formula ends with a side and the next starts with the same side, the turns merge. Tap two neighbours of the same letter to join them. This costs no thinking once you see it, so it helps speed too.', 'Khi công thức trước kết thúc bằng một mặt và công thức sau bắt đầu cũng bằng mặt đó, hai bước gộp lại. Bấm vào hai bước cạnh nhau có cùng chữ cái để gộp. Khi đã quen mắt thì không tốn thời gian nghĩ, nên giải nhanh cũng có lợi.')}</p><p class="count"></p><div class="chips big"></div><p class="say" aria-live="polite"></p><p class="row"><button class="btn small nextq"></button></p>`;
    const joinable = i => m.now[i + 1]?.[0] === m.now[i]?.[0], from = () => parse(sets[m.k].join(' ')).length;
    const draw = () => {
      const left = m.now.some((_, i) => joinable(i)); $('.count', el).textContent = `${m.k + 1}/${sets.length}`; $('.chips', el).innerHTML = chips(m.now) || '<b>∅</b>';
      $('.say', el).textContent = left ? t(`${sets[m.k][0]}, then ${sets[m.k][1]}: ${from()} turns.`, `${sets[m.k][0]}, rồi ${sets[m.k][1]}: ${from()} bước.`) : t(`${from()} turns became ${m.now.length}.`, `${from()} bước còn ${m.now.length}.`) + (m.now.length ? '' : ` ${t('The second undoes the first completely.', 'Chuỗi sau hoàn tác hết chuỗi trước.')}`);
      $('.nextq', el).hidden = left || m.k === sets.length - 1; $('.nextq', el).textContent = t('Next one', 'Câu tiếp');
      $$('[data-k]', el).forEach(b => b.onclick = () => { let i = +b.dataset.k; if (!joinable(i)) i--; if (i < 0 || !joinable(i)) { click(120, 0.12); return; } const j = K.withTurns(m.now[i][0], K.turns(m.now[i]) + K.turns(m.now[i + 1])); m.now.splice(i, 2, ...(j ? [j] : [])); click(520, 0.1); draw(); if (m.k === sets.length - 1 && !m.now.length) { chime(); CARD.pass(); earn(10); x.ready(); } });
    };
    $('.nextq', el).onclick = () => { m.now = parse(sets[++m.k].join(' ')); draw(); }; draw();
  },
  do(el, c, x) { CARD.practice(el, c, x, 1); },
  challenge(el, c, x) {
    const n = x.stage;
    CARD.practice(el, { title: ['Challenge: from memory', 'Thử thách: tự nhớ'], text: ['Two cubes, no arrows. A hint costs stars, but guessing teaches less than peeking, so use one if you are stuck.', 'Hai khối, không có mũi tên. Dùng gợi ý sẽ mất sao, nhưng nếu bí thì cứ xem, còn hơn đoán bừa.'], make: x.les.make || (() => x.E.make(n)), goal: x.les.goal || (s => x.E.stage(s) > n), scored: true }, x, 2);
  },
  practice(el, c, x, rounds) {
    const m = x.m, E = x.E, stage = x.stage, focus = c.focus === null ? null : E.focus(stage);
    if (S.real) return CARD.realPractice(el, c, x, focus);
    const [l, r] = split(el, t(c.title), `<p>${t(c.text)}</p>`, `<p class="count"></p><div class="coach"><p class="say" aria-live="polite"></p><div class="chips"></div><p class="row"><button class="btn small" data-c="hint">${t('Give me a hint', 'Gợi ý')}</button><button class="btn small ghost" data-c="show" hidden>${t('Do it for me', 'Làm giúp tôi')}</button><button class="btn small ghost" data-c="fix" hidden>${t('Go back to a good point', 'Quay lại điểm an toàn')}</button><button class="btn small ghost" data-c="new">${t('New cube', 'Khối khác')}</button></p></div>`);
    m.round ??= 0; m.level ??= 0; m.safe ??= 0; let busy = false; // m: round, level (hints shown), plan, step, safe, over, start
    const q = s => $(s, r), msg = (s, err) => { q('.say').innerHTML = s; q('.say').classList.toggle('err', !!err); };
    const clear = () => { m.level = 0; m.plan = null; m.step = null; q('.chips').innerHTML = ''; pad.view.arrow(null); pad.view.setGlow(null); q('[data-c=show]').hidden = q('[data-c=fix]').hidden = true; q('[data-c=hint]').textContent = t('Give me a hint', 'Gợi ý'); };
    const drawPlan = () => { if (!m.plan) return; q('.chips').innerHTML = chips(m.plan, 0); pad.view.arrow(m.plan[0]); q('[data-c=show]').hidden = false; msg(how(m.plan[0], say(m.plan[0]))); q('[data-c=hint]').textContent = t('Explain again', 'Giải thích lại'); };
    const onMove = (mv, s, undone) => {
      if (m.over) return;
      if (!undone && c.goal(s)) return win();
      if (E.stage(s) >= (c.final ? 0 : stage) && !busyStep()) m.safe = pad.hist.length;
      if (m.level === 2 && m.plan) { m.plan = undone ? null : follow(m.plan, mv); if (m.plan && m.plan.length) return drawPlan(); const finished = m.plan && !m.plan.length; clear(); msg(finished ? t('Step done. What comes next?', 'Xong một bước. Tiếp theo là gì?') : t('You left the hint. Ask again if you need it.', 'Bạn đã rời gợi ý. Cần thì bấm lại nhé.')); if (finished) m.safe = pad.hist.length; }
      else if (m.level === 1) { pad.view.setGlow(null); }
    };
    const busyStep = () => m.level === 2 && m.plan && m.plan.length > 0;
    const explain = () => { const w = stepText(m.step); msg(`<b>${w.title}.</b> ${w.text}`); pad.view.setGlow(m.step.pieces); q('[data-c=hint]').textContent = t('Show me the moves', 'Cho xem các bước'); };
    const hint = () => {
      if (m.over) return; const s = pad.state;
      if (m.level === 0) x.hint();
      const lost = E.stage(s) < (c.final ? E.stage(m.start) : stage);
      if (lost && !c.final && m.safe < pad.hist.length) { msg(t('You are in the middle of a formula, so finished layers look broken. Finish it, or go back to the last good point.', 'Bạn đang ở giữa công thức nên các tầng đã xong trông như bị hỏng. Hãy làm nốt, hoặc quay lại điểm an toàn gần nhất.')); q('[data-c=fix]').hidden = false; m.level = 0; return; }
      if (K.colorOf(s[4]) !== K.U) return msg(t('Turn the whole cube so yellow is on top.', 'Xoay cả khối để mặt vàng ở trên.'), true);
      m.step = m.step && m.level === 1 ? m.step : E.next(s); if (!m.step) return;
      if (m.level === 0) { m.level = 1; explain(); }
      else { m.level = 2; m.step = E.next(s); m.plan = m.step.moves.slice(); drawPlan(); }
    };
    const win = () => {
      m.over = true; m.round++; clear(); chime(); q('.count').textContent = rounds > 1 ? `${m.round}/${rounds}` : ''; CARD.pass();
      if (m.round < rounds) { msg(t('Solved. One more, a different one.', 'Xong. Thêm một khối nữa, khác khối này.')); setTimeout(() => el.isConnected && fresh(), 1300); }
      else { confetti(); earn(c.final ? 100 : 15); if (c.final) { S.counts.screen = (S.counts.screen || 0) + 1; save(); } cheer(); x.ready(); }
    };
    const cheer = () => msg(c.final ? t('You solved the whole cube. That is something most people never do.', 'Bạn đã giải xong cả khối. Đây là điều phần lớn mọi người chưa từng làm được.') : t('That is it.', 'Chính là nó.'));
    const fresh = () => { m.over = false; m.safe = 0; m.start = c.make(); pad.set(m.start, focus); clear(); intro(); };
    const intro = () => { msg(c.scored ? '' : t('Drag a sticker to turn. Drag beside the cube to look around.', 'Kéo miếng dán để xoay. Kéo bên ngoài khối để nhìn quanh.')); q('.count').textContent = rounds > 1 ? `${m.round}/${rounds}` : ''; };
    const pad = new Pad(l, { focus, onMove, save: m.pad ||= {} });
    r.addEventListener('click', async e => {
      const a = e.target.closest('[data-c]')?.dataset.c; if (!a || busy) return;
      if (a === 'hint') { if (m.level === 2) { m.level = 0; m.step = null; m.plan = null; q('.chips').innerHTML = ''; pad.view.arrow(null); } hint(); }
      if (a === 'new') fresh();
      if (a === 'fix') { busy = true; await pad.undo(pad.hist.length - m.safe); busy = false; clear(); msg(t('Good point. Carry on from here.', 'Về điểm an toàn rồi. Tiếp tục từ đây nhé.')); }
      if (a === 'show' && m.plan) { busy = true; for (const mv of m.plan.slice()) { pad.view.arrow(null); await pad.do(mv); if (!pad.el.isConnected) return; } busy = false; }
    });
    if (!m.start || (m.over && m.round < rounds)) fresh();
    else { intro(); if (m.over) cheer(); else if (m.level === 2 && m.plan) drawPlan(); else if (m.level === 1 && m.step) explain(); } // redrawn in the other language
    keyHandler = e => pad.key(e) && e.preventDefault();
  },
  realPractice(el, c, x, focus) {
    // The learner's own cube is already at this stage, so they work on that and compare with the picture.
    const m = x.m; let s = m.s; if (!s) { s = c.make(); while (!c.goal(s)) s = apply(s, x.E.next(s).moves); m.s = s; }
    const [l, r] = split(el, t(c.title), `<p>${c.final ? t('Scramble your cube with 20 random turns, then solve it from the cross to the last corner.', 'Xáo khối của bạn khoảng 20 lần xoay, rồi giải từ chữ thập đến góc cuối cùng.') : c.scored ? t('Try this stage on your own cube without looking anything up. To repeat it, scramble and build back up to here.', 'Thử làm chặng này trên khối của bạn mà không xem lại. Muốn làm lại thì xáo lên rồi giải đến đây.') : t(c.text)}</p>`, `<h3>${t('Your cube should look like this', 'Khối của bạn cần trông như thế này')}</h3><p class="muted" ${focus ? '' : 'hidden'}>${t('Grey pieces can be any colour for now.', 'Các viên màu xám hiện là màu gì cũng được.')}</p><p>${t('How did it go?', 'Bạn làm thế nào?')}</p><div class="opts rate"><button data-r="3">${t('From memory', 'Tự nhớ được')}</button><button data-r="2">${t('I peeked once or twice', 'Nhìn lại một hai lần')}</button><button data-r="1">${t('I needed the steps', 'Phải xem từng bước')}</button></div><p class="row"><a class="btn small ghost" href="#solve">${t('Stuck? Scan my cube', 'Bị kẹt? Quét khối của tôi')}</a></p>`);
    l.innerHTML = '<div class="stage"></div>'; const v = new CubeView($('.stage', l), viewOpts({ state: s, save: m })); v.setFocus(focus); if (!m.seen && x.stage < 3 - (x.E === FAST)) v.look(0.62, -0.35, 900); m.seen = true;
    $$('[data-r]', r).forEach(b => b.onclick = () => { x.rate(+b.dataset.r); CARD.pass(); earn(c.final ? 100 : 15); if (c.final) { S.counts.real = (S.counts.real || 0) + 1; save(); } x.go(1); });
  },
};
// White face complete but with side colours in the wrong order.
function scrambledWhite() {
  const s = apply(until(2, () => true), 'x2'), col = s.slice(), side = i => col[i];
  const a = [18, 19, 20], b = [9, 10, 11], cc = [45, 46, 47], d = [36, 37, 38];
  const v = [...a, ...b, ...cc, ...d].map(side), order = [3, 7, 2, 0, 10, 8, 6, 1, 11, 9, 4, 5];
  [...a, ...b, ...cc, ...d].forEach((p, k) => (col[p] = v[order[k]])); return col;
}
export const lessonName = i => t(L[i].name);
