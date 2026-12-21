/**
 * Posições-base do boneco e peças de equipamento usadas nas ilustrações.
 * Coordenadas num quadro de 100×100 (chão em y=91).
 */
// prettier-ignore
export const BEN=['bench',14,84,61];
export const SEAT = [
  ['ln', 39, 28, 39, 66],
  ['rect', 38, 64, 26, 5],
  ['ln', 51, 69, 51, 90],
  ['ln', 42, 90, 60, 90],
];
export const STOOL = [
  ['rect', 34, 64, 30, 5],
  ['ln', 49, 69, 49, 90],
  ['ln', 40, 90, 58, 90],
];
export const INCQ = [
  ['ln', 24, 38, 36, 70],
  ['rect', 34, 68, 26, 5],
  ['ln', 46, 73, 46, 90],
  ['ln', 36, 90, 56, 90],
];
export const DECQ = [
  ['ln', 18, 72, 62, 58],
  ['pad', 74, 52, 82, 56],
  ['ln', 40, 68, 40, 90],
];
export const SM = y => [
  ['ln', 16, 4, 16, 90],
  ['ln', 84, 4, 84, 90],
  ['ln', 16, y, 84, y],
];
export const TW = ['ln', 91, 4, 91, 90];
export const CAB = (px, py, x, y) => [
  ['pul', px, py],
  ['thin', px, py, x, y],
];
export const LIE = { h: [23, 53], n: [31, 57], hp: [60, 57], k: [73, 53], f: [76, 88] };
export const INC = { h: [25, 31], n: [30, 40], hp: [42, 65], k: [60, 63], f: [64, 89] };
export const DEC = { h: [22, 66], n: [30, 64], hp: [58, 54], k: [70, 44], f: [80, 50] };
export const SIT = { h: [46, 25], n: [46, 34], hp: [46, 63], k: [64, 63], f: [64, 89] };
export const ST = { h: [50, 15], n: [50, 24], hp: [50, 54], k: [51, 72], f: [50, 90] };
export const STF = {
  sym: 1,
  h: [50, 15],
  n: [50, 24],
  hp: [50, 54],
  k: [46, 72],
  f: [45, 90],
  k2: [54, 72],
  f2: [55, 90],
};
export const SITF = {
  sym: 1,
  h: [50, 22],
  n: [50, 31],
  hp: [50, 60],
  k: [42, 67],
  f: [41, 89],
  k2: [58, 67],
  f2: [59, 89],
};
export const HIN = { h: [73, 32], n: [65, 38], hp: [40, 52], k: [47, 71], f: [44, 90] };
export const SQ = { h: [57, 28], n: [51, 35], hp: [34, 63], k: [58, 63], f: [52, 90] };
export const PUX = { sym: 1, h: [48, 30], n: [48, 39], hp: [48, 65], k: [66, 64], f: [66, 89] };
export const PUXQ = [
  ['rect', 36, 66, 30, 5],
  ['ln', 48, 71, 48, 90],
  ['pad', 58, 57, 74, 57],
];
export const HANG = { sym: 1, h: [50, 24], n: [50, 32], hp: [50, 58], k: [52, 74], f: [47, 86] };
export const FL = { h: [28, 67], n: [35, 74], hp: [55, 86], k: [68, 68], f: [80, 88] };
export const RAISE = { h: [20, 82], n: [28, 84], hp: [58, 84] };
export const SERR = {
  h: [77, 44],
  n: [69, 47],
  hp: [42, 50],
  k: [36, 70],
  f: [34, 90],
  k2: [48, 61],
  f2: [62, 61],
  e2: [73, 55],
  w2: [76, 62],
};
export const KNEEL = {
  h: [22, 60],
  n: [30, 64],
  hp: [62, 64],
  k2: [62, 88],
  f2: [78, 88],
  e: [30, 76],
  w: [30, 88],
};
export const SITFW = { h: [56, 30], n: [52, 38], hp: [40, 63], k: [60, 63], f: [60, 89] };
export const LEGP = { h: [18, 45], n: [24, 51], hp: [38, 74], e: [32, 63], w: [41, 70] };
export const PRI = { h: [70, 30], n: [62, 36], hp: [36, 58], k: [34, 76], f: [28, 90] };
export const PRIQ = [
  ['pad', 38, 64, 66, 44],
  ['ln', 50, 56, 50, 90],
  ['ln', 40, 90, 60, 90],
];
export const FLR = { h: [22, 82], n: [30, 84], hp: [58, 84], k: [70, 70], f: [80, 89] };
export const D = (x, y) => ['db', x, y],
  DV = (x, y) => ['dbv', x, y],
  PL = (x, y, r = 9) => ['plate', x, y, r];
