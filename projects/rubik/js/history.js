// Dated facts for Explore. Checked against the linked pages on 28 December 2026: update AS_OF when you refresh them.
export const AS_OF = ['28 December 2026', '28/12/2026'];
const W = 'https://en.wikipedia.org/wiki/';
export const SRC = {
  records: ['Wikipedia: speedcubing records', W + 'List_of_world_records_in_speedcubing'], hist: ['Speedsolving wiki', 'https://www.speedsolving.com/wiki/index.php/History_of_World_Records/3x3x3'],
  vn: ['Cubeisme (WCA data)', 'https://cubeisme.com/en/records'], cube: ['Wikipedia', W + 'Rubik%27s_Cube'], speed: ['Wikipedia', W + 'Speedcubing'], smith: ['Smithsonian', 'https://www.smithsonianmag.com/innovation/brief-history-rubiks-cube-180975911/'],
  god: ['cube20.org', 'https://cube20.org/'], euro: ['Euronews', 'https://www.euronews.com/video/2026/12/03/japanese-robot-solves-rubiks-cube-in-0081-seconds-setting-new-world-record'], fto: ['Speedcubers Digest', 'https://www.speedcubersdigest.com/p/wca-ends-clock-as-an-official-event'], minh: ['Wikipedia', W + 'Minh_Thai'],
};
// [year, seconds, holder]: the record as it stood at the end of each year it fell.
export const RECORDS = [[1982, 22.95, 'Minh Thai'], [2003, 16.53, 'Jess Bonde'], [2004, 12.11, 'Shotaro Makisumi'], [2005, 11.75, 'Jean Pons'], [2006, 10.48, 'Toby Mao'], [2007, 9.55, 'Ron van Bruchem'], [2008, 7.08, 'Erik Akkersdijk'], [2010, 6.77, 'Feliks Zemdegs'], [2011, 5.66, 'Feliks Zemdegs'], [2013, 5.55, 'Mats Valk'], [2015, 4.90, 'Lucas Etter'], [2016, 4.73, 'Feliks Zemdegs'], [2017, 4.59, 'SeungBeom Cho'], [2018, 3.47, 'Yusheng Du'], [2023, 3.13, 'Max Park'], [2025, 3.05, 'Xuanyi Geng'], [2026, 2.51, 'Xuanyi Geng']];
export const TIMELINE = [
  [1974, ['A teacher’s model', 'Mô hình của một thầy giáo'], ['In Budapest, Ernő Rubik builds a block that twists without falling apart, from wood, paper, rubber bands and paper clips.', 'Tại Budapest, Ernő Rubik làm một khối có thể xoay mà không rời ra, từ gỗ, giấy, dây chun và kẹp giấy.'], 'smith'],
  [1977, ['In the shops', 'Lên kệ'], ['The first “Magic Cubes” go on sale in Budapest toy shops.', 'Những “khối ma thuật” đầu tiên được bán ở các cửa hàng đồ chơi Budapest.'], 'cube'],
  [1980, ['Rubik’s Cube goes global', 'Rubik’s Cube ra thế giới'], ['Ideal Toy renames it and sells it worldwide. About 200 million are sold by 1983.', 'Ideal Toy đổi tên và bán khắp thế giới. Khoảng 200 triệu khối được bán đến năm 1983.'], 'cube'],
  [1982, ['The first world championship', 'Giải vô địch thế giới đầu tiên'], ['Nineteen people compete in Budapest. Minh Thai, born in Vietnam, wins in 22.95 seconds. The same year, the New York Times declares the craze dead.', 'Mười chín người thi đấu ở Budapest. Minh Thái, sinh ra tại Việt Nam, thắng với 22,95 giây. Cùng năm đó, tờ New York Times tuyên bố cơn sốt đã hết.'], 'minh'],
  [2003, ['The comeback', 'Trở lại'], ['Fans find each other online and hold the second world championship, in Toronto.', 'Người hâm mộ tìm thấy nhau qua Internet và tổ chức giải vô địch thế giới lần hai tại Toronto.'], 'speed'],
  [2004, ['The WCA is born', 'WCA ra đời'], ['The World Cube Association sets one rulebook for every competition.', 'Hiệp hội Rubik Thế giới (WCA) đặt ra một bộ luật chung cho mọi giải đấu.'], 'speed'],
  [2010, ['God’s number is 20', 'Con số của Chúa là 20'], ['Four mathematicians and programmers prove that no position needs more than 20 moves.', 'Bốn nhà toán học và lập trình viên chứng minh không trạng thái nào cần quá 20 bước.'], 'god'],
  [2014, ['Hall of Fame', 'Đại sảnh Danh vọng'], ['The cube enters the US National Toy Hall of Fame.', 'Khối Rubik được đưa vào Đại sảnh Danh vọng Đồ chơi Quốc gia Mỹ.'], 'cube'],
  [2020, ['A new owner', 'Chủ mới'], ['The Canadian toy maker Spin Master announces it will buy the brand for 50 million dollars.', 'Hãng đồ chơi Canada Spin Master công bố mua lại thương hiệu với giá 50 triệu đô la.'], 'cube'],
  [2025, ['Seattle', 'Seattle'], ['1,864 competitors from 74 nations meet at the world championship. Yiheng Wang, 11, wins with a 4.23 average.', '1.864 người từ 74 quốc gia dự giải vô địch thế giới. Yiheng Wang, 11 tuổi, vô địch với trung bình 4,23 giây.'], 'speed'],
  [2026, ['2.51 seconds', '2,51 giây'], ['Xuanyi Geng of China takes more than half a second off his own 2025 record.', 'Xuanyi Geng (Trung Quốc) nhanh hơn kỷ lục năm 2025 của chính mình hơn nửa giây.'], 'hist'],
];
export const NEWS = [
  [['Jul 2027', '7/2027'], ['Next worlds: Uppsala', 'Giải thế giới tới: Uppsala'], ['The 2027 world championship is set for 22 to 25 July in Uppsala, Sweden.', 'Giải vô địch thế giới 2027 dự kiến diễn ra từ 22 đến 25/7 tại Uppsala, Thụy Điển.'], 'speed'],
  [['Jan 2027', '1/2027'], ['A new event arrives, another leaves', 'Thêm một nội dung, bớt một nội dung'], ['The eight-sided Face Turning Octahedron becomes official on 2 January 2027. Rubik’s Clock bows out after the 2027 worlds, and its fans are petitioning to save it.', 'Khối tám mặt Face Turning Octahedron trở thành nội dung chính thức từ 2/1/2027. Rubik’s Clock sẽ bị loại sau giải thế giới 2027, và người hâm mộ đang kiến nghị giữ lại.'], 'fto'],
  [['Nov 2026', '11/2026'], ['A robot in 0.081 seconds', 'Robot giải trong 0,081 giây'], ['Mitsubishi Electric’s TOKUFASTbot beats the 0.103 s set by Purdue University students in 2025.', 'TOKUFASTbot của Mitsubishi Electric vượt mốc 0,103 giây của sinh viên Đại học Purdue năm 2025.'], 'euro'],
  [['Nov 2026', '11/2026'], ['Vietnam’s record: 3.58', 'Kỷ lục Việt Nam: 3,58'], ['Đỗ Quang Hưng sets both national 3×3 records at Kent Fall 2026: 3.58 single, 5.59 average.', 'Đỗ Quang Hưng lập cả hai kỷ lục quốc gia 3×3 tại Kent Fall 2026: đơn 3,58, trung bình 5,59.'], 'vn'],
  [['Oct 2026', '10/2026'], ['First under 2.7', 'Lần đầu dưới 2,7'], ['Xuanyi Geng solves in 2.51 s at the Guangzhou Grand Open. The record had been 2.76, by Teodor Zajder of Poland.', 'Xuanyi Geng giải trong 2,51 giây tại Guangzhou Grand Open. Kỷ lục trước đó là 2,76 của Teodor Zajder (Ba Lan).'], 'hist'],
];
// [event, world single, holder, world average, holder, Vietnam single, holder, Vietnam average, holder]
const Q = 'Đỗ Quang Hưng';
export const TABLE = [
  ['3×3', '2.51', 'Xuanyi Geng', '3.51', 'Yiheng Wang', '3.58', Q, '5.59', Q],
  ['2×2', '0.39', 'Ziyu Ye', '0.83', 'Teodor Zajder', '0.83', 'Nguyễn Khang Minh', '1.44', 'Khôi Minh Nguyễn'],
  ['4×4', '15.18', 'Tymon Kolasiński', '18.56', 'Tymon Kolasiński', '17.46', Q, '20.02', Q],
  ['5×5', '29.49', 'Tymon Kolasiński', '33.19', 'Timofei Tarasenko', '31.95', Q, '34.76', Q],
  [['3×3 one-handed', '3×3 một tay'], '5.62', 'Patrick Ponce', '6.99', 'Zhen Chen', '7.39', 'Bùi Trương Nhật Huy', '9.65', 'Nguyễn Hoàng Thiên Phú'],
  [['3×3 blindfolded', '3×3 bịt mắt'], '11.56', 'Tommy Cherry', '13.95', 'Charlie Eggins', '18.99', 'Nguyễn Tuấn Anh', '26.37', Q],
  ['Pyraminx', '0.70', 'Clem Tucker', '1.14', 'Lingkun Jiang', '0.98', 'Đàm Cao Thanh Tùng', '2.28', 'Đàm Cao Thanh Tùng'],
  ['Megaminx', '21.04', 'Ziyu Wu', '23.40', 'Timofei Tarasenko', '31.77', Q, '35.56', Q],
];
export const TIPS = [
  [['Turn slowly to go fast', 'Chậm để nhanh'], ['Pauses cost more than slow turns. Solve at half speed without stopping, and look for the next piece while your hands finish this one.', 'Dừng lại nghĩ tốn thời gian hơn xoay chậm. Hãy giải ở nửa tốc độ nhưng không dừng, mắt tìm viên tiếp theo trong khi tay làm nốt viên này.']],
  [['Flick, do not grip', 'Búng, đừng nắm'], ['Turn U with your right index finger and U\' with the left. Your wrists do R and R\'. The hands never let go.', "Dùng ngón trỏ phải để xoay U, ngón trỏ trái để xoay U'. Cổ tay lo R và R'. Hai tay không rời khối."]],
  [['Plan the cross first', 'Tính trước chữ thập'], ['Competitors get up to 15 seconds to look before the clock starts. Use them to plan the four white edges, eyes closed if you dare.', 'Khi thi đấu, bạn có tối đa 15 giây quan sát trước khi bấm giờ. Dùng để tính trước bốn cạnh trắng, dám thì nhắm mắt lại mà làm.']],
  [['Drop the daisy later', 'Sau này bỏ bông cúc'], ['Once the daisy is easy, put white edges straight onto the bottom. It saves about four half turns.', 'Khi đã quen bông cúc, hãy đưa cạnh trắng thẳng xuống đáy. Bớt được khoảng bốn lần xoay nửa vòng.']],
  [['Join corner and edge', 'Ghép góc với cạnh'], ['The next big jump is F2L: pair a white corner with its middle edge on top and insert both together. It turns lessons 4 and 5 into one.', 'Bước nhảy lớn tiếp theo là F2L: ghép góc trắng với cạnh tầng giữa ở tầng trên rồi đưa cả hai vào cùng lúc. Bài 4 và bài 5 gộp thành một.']],
  [['Buying a cube', 'Chọn mua Rubik'], ['A magnetic speed cube clicks into place and forgives sloppy turns. You do not need an expensive one: a budget magnetic 3×3 is plenty to get under 30 seconds.', 'Khối có nam châm tự hút vào đúng vị trí và dễ xoay hơn hẳn. Không cần loại đắt: một khối 3×3 nam châm giá rẻ là dư sức xuống dưới 30 giây.']],
  [['Look after it', 'Giữ gìn'], ['A drop of silicone cube lube and a few loose turns of the screws make an old cube feel new. Avoid cooking oil: it can damage the plastic.', 'Một giọt dầu silicone cho Rubik và nới ốc một chút là khối cũ xoay như mới. Đừng dùng dầu ăn, có thể làm hỏng nhựa.']],
  [['If a corner twists by itself', 'Nếu góc tự bị vặn'], ['Loose cubes can twist a corner in place, and then no formula works. Scan the cube here: the app will tell you.', 'Khối lỏng có thể bị vặn một góc tại chỗ, khi đó không công thức nào giải được. Quét khối ở đây, ứng dụng sẽ báo cho bạn.']],
];
// [statement, true?, explanation]
export const QUIZ = [
  [['Ernő Rubik solved his own cube the same day he built it.', 'Ernő Rubik giải được khối của mình ngay trong ngày làm ra nó.'], false, ['It took him about a month.', 'Ông mất khoảng một tháng.']],
  [['The first world champion was born in Vietnam.', 'Nhà vô địch thế giới đầu tiên sinh ra ở Việt Nam.'], true, ['Minh Thai won in Budapest in 1982, representing the USA.', 'Minh Thái vô địch tại Budapest năm 1982, đại diện cho Mỹ.']],
  [['Any scramble can be solved in 20 moves or fewer.', 'Mọi khối bị xáo đều giải được trong tối đa 20 bước.'], true, ['Proven in 2010 with about 35 years of computer time.', 'Được chứng minh năm 2010 với khoảng 35 năm tính toán của máy tính.']],
  [['Yellow and white are neighbours on a standard cube.', 'Trên khối tiêu chuẩn, mặt vàng nằm cạnh mặt trắng.'], false, ['They are opposite each other. Try the centres.', 'Hai mặt này đối diện nhau. Nhìn viên tâm là thấy.']],
  [['A 3×3 cube has 26 visible pieces.', 'Khối 3×3 có 26 viên nhìn thấy được.'], true, ['8 corners, 12 edges and 6 centres.', '8 góc, 12 cạnh và 6 tâm.']],
  [['The cube was invented as a toy for children.', 'Khối Rubik được phát minh làm đồ chơi cho trẻ em.'], false, ['Rubik wanted to show his students movement in three dimensions.', 'Rubik muốn cho sinh viên thấy chuyển động trong không gian ba chiều.']],
  [['Peeling and re-sticking one sticker always leaves the cube solvable.', 'Bóc một miếng dán ra dán chỗ khác thì khối vẫn luôn giải được.'], false, ['It usually makes the cube impossible.', 'Thường thì khối sẽ không giải được nữa.']],
  [['Someone has solved over 60 cubes blindfolded in one attempt.', 'Có người từng bịt mắt giải hơn 60 khối trong một lượt.'], true, ['Graham Siggins: 63 of 65 in under an hour, October 2025.', 'Graham Siggins: 63 trên 65 khối trong chưa đầy một giờ, tháng 10/2025.']],
  [['Doing R U R\' U\' six times brings the cube back to where it was.', "Làm R U R' U' sáu lần thì khối trở về như cũ."], true, ['Lesson 2 lets you try it.', 'Bài 2 cho bạn thử điều này.']],
  [['The fastest robot is about twice as fast as the fastest human.', 'Robot nhanh nhất nhanh gấp khoảng hai lần người nhanh nhất.'], false, ['More like 30 times: 0.081 s against 2.51 s.', 'Phải khoảng 30 lần: 0,081 giây so với 2,51 giây.']],
];
