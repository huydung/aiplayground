// Two-look last layer: 10 + 6 short cases that replace lessons 6 to 9. Checked in ../test.mjs.
export const OLL = [
  { id: 'line', kind: 'edges', name: ['Line', 'Đường thẳng'], alg: "F R U R' U' F'" },
  { id: 'ell', kind: 'edges', name: ['L shape', 'Chữ L'], alg: "f R U R' U' f'" },
  { id: 'dot', kind: 'edges', name: ['Dot', 'Dấu chấm'], alg: "F R U R' U' F' f R U R' U' f'" },
  { id: 'sune', kind: 'corners', name: ['Sune', 'Sune'], alg: "R U R' U R U2 R'" },
  { id: 'antisune', kind: 'corners', name: ['Anti-Sune', 'Anti-Sune'], alg: "R U2 R' U' R U' R'" },
  { id: 'h', kind: 'corners', name: ['H', 'H'], alg: "R U R' U R U' R' U R U2 R'" },
  { id: 'pi', kind: 'corners', name: ['Pi', 'Pi'], alg: "R U2 R2 U' R2 U' R2 U2 R" },
  { id: 'u', kind: 'corners', name: ['Headlights', 'Đèn pha'], alg: "R2 D R' U2 R D' R' U2 R'" },
  { id: 't', kind: 'corners', name: ['T', 'T'], alg: "r U R' U' r' F R F'" },
  { id: 'bow', kind: 'corners', name: ['Bow tie', 'Nơ'], alg: "F' r U R' U' r' F R" },
];
export const PLL = [
  { id: 'tperm', kind: 'swap', name: ['T perm: two neighbouring corners', 'T perm: hai góc kề nhau'], alg: "R U R' U' R' F R2 U' R' U' R U R' F'" },
  { id: 'yperm', kind: 'swap', name: ['Y perm: two diagonal corners', 'Y perm: hai góc chéo nhau'], alg: "F R U' R' U' R U R' F' R U R' U' R' F R F'" },
  { id: 'ua', kind: 'swap', name: ['Ua: three edges, one way', 'Ua: ba cạnh, một chiều'], alg: "M2 U M U2 M' U M2" },
  { id: 'ub', kind: 'swap', name: ['Ub: three edges, other way', 'Ub: ba cạnh, chiều ngược lại'], alg: "M2 U' M U2 M' U' M2" },
  { id: 'hperm', kind: 'swap', name: ['H perm: opposite edges', 'H perm: các cạnh đối diện'], alg: "M2 U M2 U2 M2 U M2" },
  { id: 'zperm', kind: 'swap', name: ['Z perm: neighbouring edges', 'Z perm: các cạnh kề nhau'], alg: "M' U M2 U M2 U M' U2 M2" },
];
export const PATTERNS = [
  { id: 'checker', name: ['Checkerboard', 'Bàn cờ'], alg: 'M2 E2 S2', note: ['The classic. Three half turns of the middle slices.', 'Kinh điển. Chỉ ba lần xoay nửa vòng các lát giữa.'] },
  { id: 'spots', name: ['Six spots', 'Sáu chấm'], alg: "U D' R L' F B' U D'", note: ['Every centre moves next door.', 'Mỗi tâm chuyển sang mặt bên cạnh.'] },
  { id: 'cubecube', name: ['Cube in a cube', 'Khối trong khối'], alg: "F L F U' R U F2 L2 U' L' B D' B' L2 U", note: ['Looks like a small cube sitting inside a bigger one.', 'Trông như một khối nhỏ nằm trong khối lớn.'] },
  { id: 'superflip', name: ['Superflip', 'Superflip'], alg: "U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2", note: ['Every edge flipped, everything else home. In 1995 it was the first position proven to need 20 moves.', 'Mọi cạnh bị lật, còn lại đều đúng chỗ. Năm 1995, đây là trạng thái đầu tiên được chứng minh cần đủ 20 bước.'] },
];
