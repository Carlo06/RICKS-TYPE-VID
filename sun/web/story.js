// Sun -- "what if the Sun suddenly became twice as hot". Voice 1.2x, 61.43 s; picture 1856 frames (0..1855). Hero: MILO.
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { SUB, CX, OFFICE, COAST, UNDER, LIV, SPACE, SOL, FARM, SAV, CTRL, GRID, GARD } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 1856;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const su = off(SUB), cq = off(CX), of = off(OFFICE), co = off(COAST), un = off(UNDER), lv = off(LIV), sp = off(SPACE), so = off(SOL), fa = off(FARM), sv = off(SAV), ctl = off(CTRL), gr = off(GRID), gd = off(GARD);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sec = (f, f0) => Math.max(0, (f - f0) / 30);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';

// [id, a, b, light]
const T = [
  ['a1', 0, 37, 'sunCU'], ['a2', 38, 64, 'space'],
  ['b1', 65, 100, 'morning'], ['b2', 101, 146, 'morning'], ['b3', 147, 172, 'morning'], ['b4', 173, 194, 'morning'],
  ['c1', 195, 232, 'hot'], ['c2', 233, 259, 'hot'],
  ['d1', 260, 299, 'harsh'], ['d2', 300, 326, 'harsh'], ['d3', 327, 355, 'harsh'],
  ['e1', 356, 410, 'space'], ['e2', 411, 463, 'space'], ['e3', 464, 519, 'space'],
  ['f1', 520, 543, 'office'], ['f2', 544, 560, 'office'],
  ['g1', 561, 580, 'gridSky'], ['g2', 581, 605, 'ctrl'],
  ['h1', 606, 641, 'noon'], ['h2', 642, 669, 'noonS'],
  ['i1', 670, 704, 'lot'], ['i2', 705, 738, 'lot'], ['i3', 739, 757, 'carIn'],
  ['j1', 758, 806, 'street'], ['j2', 807, 861, 'street'], ['j3', 862, 912, 'street'],
  ['k1', 913, 967, 'space'], ['k2', 968, 1018, 'scale'], ['k3', 1019, 1051, 'scale'],
  ['l1', 1052, 1099, 'ocean'], ['l2', 1100, 1140, 'under'], ['l3', 1141, 1176, 'under'],
  ['m1', 1177, 1228, 'tropic'], ['m2', 1229, 1265, 'storm'], ['m3', 1266, 1293, 'storm2'],
  ['n1', 1294, 1340, 'haze'], ['n2', 1341, 1370, 'farm'], ['n3', 1371, 1402, 'farm'], ['n4', 1403, 1435, 'farm2'],
  ['o1', 1436, 1474, 'sav'], ['o2', 1475, 1500, 'sav'], ['o3', 1501, 1525, 'garden'], ['o4', 1526, 1550, 'garden'],
  ['p1', 1551, 1607, 'spacePole'], ['p2', 1608, 1645, 'flood'], ['p3', 1646, 1680, 'flood'], ['p4', 1681, 1713, 'space'],
  ['q1', 1714, 1758, 'room'], ['q2', 1759, 1800, 'room'], ['q3', 1801, 1846, 'room'], ['q4', 1847, 1855, 'sunCU'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights (each scene gets its own look) ----------
const SPC = { clouds: false, stars: 2, skyTop: '#000000', skyHor: '#03040a', az: 180, el: 4, sky: '#8098c8', ground: '#101018', hemi: 0.3, sun: '#fff4e0', sunI: 3.0, fog: '#000000', fogNear: 3000, fogFar: 6000, sat: 1.15, vig: 0.3, bloom: 1.3, shadowExt: 30, candles: false };
const HOT = { az: 200, el: 58, sky: '#fff0d8', ground: '#a08860', hemi: 1.25, sun: '#fff2dc', sunI: 2.5, fog: '#f4e4cc', fogNear: 60, fogFar: 520, skyTop: '#5a9ae0', skyHor: '#fbe8c8', sat: 1.14, vig: 0.24, shadowExt: 30, candles: false, bloom: 1.2, gain: '#fff6ea' };
export const LIGHTS = {
  sunCU: { ...SPC, bloom: 1.0 }, space: { ...SPC }, spacePole: { ...SPC, az: 200, el: 50 }, scale: { ...SPC, az: 150, el: 30, hemi: 0.5, sunI: 2.6 },
  morning: { ...HOT, az: 195, el: 20, sky: '#ffe4c4', sunI: 2.4, sun: '#ffd8a0', skyTop: '#4a8ad8', skyHor: '#ffd8a8', fog: '#f0d4b0', sat: 1.16, bloom: 1.3, sunDisc: '#fff0c8', sunSize: 0.012, gain: '#fff4e4' },
  hot: { ...HOT, az: 205, el: 48, skyTop: '#5294dc', skyHor: '#f8e4c4', haze: 1 },
  harsh: { ...HOT, az: 215, el: 72, sky: '#fff8ec', hemi: 1.35, sun: '#ffffff', sunI: 2.8, skyTop: '#7aaee4', skyHor: '#fff4e0', fog: '#fff0dc', sat: 1.06, vig: 0.22, bloom: 1.5, gain: '#fffaf0' },
  office: { az: 80, el: 14, sky: '#f4f6f8', ground: '#8a8478', hemi: 1.35, sun: '#fff0d8', sunI: 2.0, fog: '#e8ecf0', fogNear: 60, fogFar: 520, skyTop: '#6a9ad8', skyHor: '#f4ead8', sat: 1.1, vig: 0.24, shadowExt: 20, candles: false, bloom: 1.0, clouds: false, gain: '#fffaf4' },
  gridSky: { ...HOT, az: 230, el: 30, sky: '#ffd8b0', ground: '#8a7048', sunI: 2.3, sun: '#ffd0a0', skyTop: '#4a78c0', skyHor: '#f8c890', fog: '#e8c098', fogNear: 80, fogFar: 900, sat: 1.18, vig: 0.28, bloom: 1.3, gain: '#fff2e4' },
  ctrl: { az: 160, el: 30, sky: '#a8c0e8', ground: '#30343c', hemi: 1.1, sun: '#c8d8ff', sunI: 0.6, fog: '#101420', fogNear: 30, fogFar: 200, skyTop: '#101420', skyHor: '#202838', sat: 1.12, vig: 0.32, shadowExt: 12, candles: false, clouds: false, bloom: 1.4 },
  noon: { ...HOT, az: 230, el: 62, sunI: 2.7, skyTop: '#6aa4e4', skyHor: '#fbeccc' },
  noonS: { ...HOT, az: 90, el: 45, sunI: 2.8, skyTop: '#6aa4e4', skyHor: '#fbeccc' },
  lot: { ...HOT, az: 160, el: 55, sunI: 2.7, skyTop: '#5a9ae4', skyHor: '#fff0d4', bloom: 1.5 },
  carIn: { ...HOT, az: 160, el: 55, hemi: 1.1, sunI: 2.4, bloom: 1.5, gain: '#fff0e0' },
  street: { ...HOT, az: 240, el: 55, sunI: 2.7, skyTop: '#4a90e0', skyHor: '#fae8c8' },
  ocean: { ...HOT, az: 214, el: 11, sky: '#ffe0c0', ground: '#5a7088', sunI: 2.2, sun: '#ffd8a8', skyTop: '#3a74c8', skyHor: '#ffdcb0', fog: '#e8d4bc', fogNear: 200, fogFar: 1600, sat: 1.18, bloom: 1.4, sunDisc: '#fff2cc', sunSize: 0.014 },
  under: { az: 200, el: 70, sky: '#8ad8f0', ground: '#1a4a6a', hemi: 1.3, sun: '#d8f4ff', sunI: 1.6, fog: '#2a8ab0', fogNear: 4, fogFar: 46, skyTop: '#3ab0d8', skyHor: '#2a8ab0', sat: 1.12, vig: 0.3, shadowExt: 20, candles: false, clouds: false, bloom: 1.2 },
  tropic: { ...HOT, az: 210, el: 40, sky: '#e8f4ff', ground: '#c8b088', sunI: 2.3, skyTop: '#2a80e0', skyHor: '#d8ecff', fog: '#d8e8f4', fogNear: 120, fogFar: 1200, sat: 1.2, bloom: 1.1 },
  storm: { az: 200, el: 30, sky: '#a8b0c4', ground: '#4a5060', hemi: 1.5, sun: '#c8d0e0', sunI: 0.9, fog: '#3e4656', fogNear: 200, fogFar: 1600, skyTop: '#161c28', skyHor: '#4a5466', sat: 1.08, vig: 0.4, shadowExt: 30, candles: false, bloom: 1.1, clouds: false },
  storm2: { az: 200, el: 30, sky: '#a8b0c0', ground: '#5a5a60', hemi: 1.25, sun: '#e0e4f0', sunI: 1.2, fog: '#7a8496', fogNear: 60, fogFar: 600, skyTop: '#2e3648', skyHor: '#8a94a6', sat: 1.08, vig: 0.32, shadowExt: 30, candles: false, bloom: 1.0 },
  haze: { ...HOT, az: 160, el: 40, sky: '#ffe0c0', sunI: 2.4, sun: '#ffd8a8', skyTop: '#8a9ab8', skyHor: '#f8d8b0', fog: '#ecc8a0', fogNear: 30, fogFar: 260, sat: 1.12, vig: 0.28, bloom: 1.5, gain: '#fff0e0' },
  farm: { ...HOT, az: 230, el: 45, sky: '#fff0d0', ground: '#a08050', sunI: 2.6, skyTop: '#5a9ae0', skyHor: '#fbe4c0', fog: '#f0dcb8', fogNear: 80, fogFar: 700, sat: 1.12 },
  farm2: { ...HOT, az: 240, el: 30, sky: '#ffe0b8', ground: '#a07848', sunI: 2.4, sun: '#ffd4a0', skyTop: '#6a90c8', skyHor: '#f8d4a0', fog: '#ecc8a0', fogNear: 120, fogFar: 900, sat: 1.15, bloom: 1.3 },
  sav: { ...HOT, az: 220, el: 38, sky: '#ffe8c8', ground: '#a08050', sunI: 2.5, sun: '#ffe0b0', skyTop: '#4a88d8', skyHor: '#fbdcb0', fog: '#f0d4a8', fogNear: 80, fogFar: 800, sat: 1.18, bloom: 1.3 },
  garden: { ...HOT, az: 250, el: 50, skyTop: '#5294dc', skyHor: '#f8e4c4', sunI: 2.6 },
  flood: { az: 214, el: 22, sky: '#ffe8d0', ground: '#5a7088', hemi: 1.1, sun: '#fff0d8', sunI: 2.0, fog: '#c8d4e0', fogNear: 300, fogFar: 2200, skyTop: '#3a74c8', skyHor: '#d8e4f0', sat: 1.18, vig: 0.28, shadowExt: 30, candles: false, bloom: 0.9 },
  room: { az: 160, el: 35, sky: '#ffe8d0', ground: '#7a5a40', hemi: 1.3, sun: '#ffe0b0', sunI: 2.2, fog: '#e8c8a0', fogNear: 30, fogFar: 200, skyTop: '#7aaee4', skyHor: '#fff0d8', sat: 1.12, vig: 0.26, shadowExt: 8, candles: false, clouds: false, bloom: 1.4, gain: '#fff4e8' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const TINT = { morning: '#fff8f0', ctrl: '#e8eeff', storm2: '#eef0f6', under: '#e8f8ff' };

// ---------- motion helpers ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85;
// a1 (and the loop end q4): sun close-up, a slow push. t in frames from 0.
const SUNC = so(-900, 0, 0);
const a1cam = (t) => { const u = t / 37; return { pos: so(-900 + 290 - 22 * u, 20 - 2 * u, 125 - 9 * u), look: so(-900, 0, 0), fov: 42 }; };
const MZC = (f) => -3.6 - 1.0 * sec(f, 195);                         // c1 sidewalk walk (toward -z)
const MZ2 = (f) => -8.2 - 0.9 * sec(f, 233);                         // c2 walk
const RUNZ = (f) => 8.8 + 4.2 * sec(f, 300);                          // d2 run along the CX sidewalk (+z)
const C = {
  a2: [K(38, so(33, 12.6, 4), so(-75, -3.0, 0), 42), K(64, so(23, 9.8, -1), so(-75, -3.75, 0), 38, 'smooth')],
  b1: [K(65, su(1.4, 3.0, -3.8), su(10.4, 1.5, 1.4), 52), K(100, su(2.2, 2.7, -3.2), su(10.2, 1.4, 1.4), 50, 'linear')],
  b2: [K(101, su(6.9, 1.2, 2.7), su(9.6, 1.3, 1.0), 48), K(146, su(7.5, 1.25, 2.2), su(9.6, 1.35, 1.0), 44, 'linear')],
  b3: [K(147, su(11.2, 0.65, 1.95), su(2.2, 3.7, -0.5), 60), K(172, su(11.15, 0.7, 1.85), su(2.2, 4.0, -0.5), 58, 'linear')],
  b4: [K(173, su(8.15, 1.3, 1.75), su(9.6, 1.28, 1.05), 44), K(194, su(8.3, 1.3, 1.6), su(9.6, 1.28, 1.05), 42, 'linear')],
  c2: [K(233, su(3.5, 0.4, -19.5), su(6.4, 1.5, -10.0), 54), K(259, su(3.6, 0.45, -19.0), su(6.4, 1.5, -10.0), 52, 'linear')],
  d1: [K(260, cq(2.4, 2.0, 2.6), cq(7.6, 2.4, 13.5), 54), K(299, cq(2.8, 1.9, 3.6), cq(7.6, 2.3, 13.5), 52, 'linear')],
  d3: [K(327, cq(4.0, 1.25, 17.5), cq(7.0, 1.4, 12.4), 56), K(334, cq(5.9, 1.45, 14.0), cq(7.0, 1.52, 12.4), 40, 'easeOut'), K(355, cq(6.0, 1.46, 13.85), cq(7.0, 1.52, 12.4), 38, 'linear')],
  e2: [K(411, so(5, 9, 68), so(0, 10.5, 0), 52), K(463, so(4, 9.5, 64), so(0, 10.8, 0), 52, 'linear')],
  e3: [K(464, so(4, 9.5, 64), so(0, 10.8, 0), 52), K(500, so(2, 25, 34), so(0, 26, 0), 52, 'smooth'), K(519, so(1.8, 25.2, 31), so(0, 26, 0), 52, 'linear')],
  f1: [K(520, of(5.2, 5.0, -16.0), of(2.6, 5.6, -21.9), 56), K(543, of(5.0, 5.0, -16.4), of(2.6, 5.6, -21.9), 54, 'linear')],
  f2: [K(544, of(1.5, 5.5, -18.2), of(3.0, 6.15, -21.96), 44), K(560, of(1.7, 5.6, -18.7), of(3.0, 6.15, -21.96), 40, 'linear')],
  g1: [K(561, gr(30, 26, 42), gr(0, 2, -30), 56), K(580, gr(27, 23, 37), gr(0, 2, -32), 56, 'linear')],
  g2: [K(581, ctl(1.4, 1.8, 5.2), ctl(0, 2.2, -5.88), 58), K(605, ctl(1.0, 1.75, 4.4), ctl(0, 2.3, -5.88), 56, 'linear')],
  h1: [K(606, cq(7.9, 1.6, 19.4), cq(6.6, 1.2, 8.0), 54), K(641, cq(7.9, 1.55, 18.8), cq(6.6, 1.2, 8.0), 52, 'linear')],
  h2: [K(642, cq(-7.6, 4.3, -17.2), cq(-6.2, 0.3, -23.2), 50), K(669, cq(-7.6, 4.1, -17.7), cq(-6.2, 0.35, -23.2), 46, 'linear')],
  i1: [K(670, cq(-24.5, 1.7, 30.5), cq(-17.6, 0.9, 21.6), 52), K(704, cq(-22.4, 1.45, 27.0), cq(-17.8, 0.95, 21.8), 48, 'smooth')],
  i2: [K(705, cq(-23.0, 1.35, 24.0), cq(-19.7, 1.1, 20.8), 52), K(738, cq(-23.3, 1.35, 24.3), cq(-19.7, 1.1, 20.8), 54, 'linear')],
  i3: [K(739, cq(-24.6, 1.25, 19.6), cq(-18.8, 1.25, 21.6), 50), K(757, cq(-24.2, 1.25, 19.8), cq(-18.8, 1.25, 21.6), 47, 'linear')],
  j1: [K(758, su(2.6, 1.25, -16.2), su(5.15, 1.3, -20.0), 50), K(806, su(3.0, 1.25, -16.9), su(5.15, 1.3, -20.0), 46, 'linear')],
  j2: [K(807, su(7.4, 0.95, -22.8), su(5.15, 1.35, -20.0), 50), K(861, su(6.9, 1.05, -22.0), su(5.15, 1.4, -20.0), 44, 'linear')],
  j3: [K(862, su(3.9, 1.48, -18.6), su(5.15, 1.5, -20.0), 42), K(912, su(4.1, 1.49, -18.9), su(5.15, 1.5, -20.0), 38, 'linear')],
  k1: [K(913, so(8, 5, 44), so(-3, 0, 0), 52), K(967, so(6, 4, 38), so(-3, 0, 0), 52, 'linear')],
  k2: [K(968, sp(80, -4, 78), sp(80, -6.5, 0), 50), K(1018, sp(80, -4.5, 72), sp(80, -6.5, 0), 50, 'linear')],
  k3: [K(1019, sp(80, -4.5, 72), sp(80, -6.5, 0), 50), K(1028, sp(74, -8, 40), sp(71, -9.5, 0), 50, 'easeOut'), K(1051, sp(73.6, -8.3, 37), sp(71, -10, 0), 50, 'linear')],
  l1: [K(1052, co(-110, 34, 60), co(-330, 2, -90), 56), K(1099, co(-130, 30, 48), co(-340, 2, -100), 56, 'linear')],
  l2: [K(1100, un(-1.5, 2.8, 7), un(0, 3.8, -8), 56), K(1140, un(-0.6, 3.0, 5.4), un(0, 3.8, -8), 54, 'linear')],
  l3: [K(1141, un(1.4, 3.0, 1.0), un(-0.2, 4.1, -3.6), 52), K(1176, un(1.1, 3.05, 0.3), un(-0.2, 4.1, -3.6), 50, 'linear')],
  m1: [K(1177, co(43, 2.0, 30), co(-10, 9, -12), 56), K(1228, co(41, 2.4, 27), co(-10, 13, -12), 56, 'linear')],
  m2: [K(1229, co(-5, 6, 80), co(-110, 26, -10), 58), K(1265, co(-10, 6.5, 72), co(-110, 28, -10), 56, 'linear')],
  m3: [K(1266, co(30, 3.2, 26), co(50, 6, -8), 56), K(1293, co(31, 3.4, 24), co(50, 6.5, -8), 54, 'linear')],
  n1: [K(1294, of(1.3, 5.05, -12.2), of(1.3, 5.0, -14.7), 46), K(1306, of(1.3, 5.05, -12.0), of(1.3, 5.0, -14.7), 46, 'linear'), K(1340, of(10, 12, 16), of(0, 9, -14), 56, 'smooth')],
  n2: [K(1341, fa(-1.0, 1.3, 2.2), fa(1.4, 1.25, -5), 50), K(1370, fa(-0.6, 1.3, 1.6), fa(1.4, 1.25, -5), 46, 'linear')],
  n3: [K(1371, fa(0.1, 0.55, -2.1), fa(1.0, 0.55, -4.0), 46), K(1402, fa(0.2, 0.55, -2.3), fa(1.0, 0.55, -4.0), 42, 'linear')],
  n4: [K(1403, fa(-12, 24, 14), fa(18, 0, -40), 54), K(1435, fa(-14, 30, 10), fa(18, 0, -42), 54, 'linear')],
  o1: [K(1436, sv(4.8, 1.3, -2.5), sv(0, 2.2, -14), 52), K(1474, sv(4.3, 1.3, -3.8), sv(0, 2.2, -14), 50, 'linear')],
  o2: [K(1475, sv(15.5, 1.4, -15.5), sv(7.5, 1.0, -25), 50), K(1500, sv(15, 1.4, -16.5), sv(7.5, 1.0, -25), 48, 'linear')],
  o3: [K(1501, gd(0.5, 0.8, 0.4), gd(0.1, 0.75, -1.2), 46), K(1525, gd(0.45, 0.78, 0.15), gd(0.1, 0.75, -1.2), 42, 'linear')],
  o4: [K(1526, gd(1.0, 1.05, 1.7), gd(0.3, 1.05, -3.1), 48), K(1550, gd(0.95, 1.05, 1.3), gd(0.3, 1.1, -3.1), 44, 'linear')],
  p1: [K(1551, so(10, 30, 16), so(0, 5, 0), 46), K(1607, so(8, 27, 13), so(0, 5, 0), 46, 'linear')],
  p2: [K(1608, co(24, 7.5, 16), co(50, 2, -4), 54), K(1645, co(25, 7.0, 14.5), co(50, 2, -4), 52, 'linear')],
  p3: [K(1646, co(25, 7.0, 14.5), co(50, 2, -4), 52), K(1680, co(0, 45, 70), co(40, 0, -10), 56, 'smooth')],
  p4: [K(1681, so(-20, 7, 26), so(0, 0, 0), 54), K(1713, so(-27, 9, 36), so(0, 0, 0), 54, 'linear')],
  q1: [K(1714, lv(0.5, 1.55, 3.6), lv(0.6, 0.95, -1.4), 52), K(1758, lv(0.55, 1.45, 3.1), lv(0.6, 0.95, -1.4), 50, 'linear')],
  q2: [K(1759, lv(-0.2, 1.02, 0.4), lv(0.0, 0.97, -1.35), 44), K(1800, lv(-0.2, 1.02, 0.2), lv(0.0, 0.97, -1.35), 42, 'linear')],
  q3: [K(1801, lv(1.3, 1.02, 0.45), lv(1.1, 0.98, -1.35), 44), K(1846, lv(1.25, 1.02, 0.15), lv(1.1, 0.98, -1.35), 41, 'linear')],
};
const KICKS = [{ f: 0, a: 0.03 }, { f: 40, a: 0.04 }, { f: 260, a: 0.03 }, { f: 330, a: 0.05 }, { f: 545, a: 0.04 }, { f: 710, a: 0.05 }, { f: 1026, a: 0.06 }, { f: 1231, a: 0.04 }, { f: 1248, a: 0.04 }];
const WHIPS = [{ f: 520, s: 1 }, { f: 606, s: -1 }, { f: 670, s: 1 }, { f: 1052, s: -1 }, { f: 1294, s: 1 }, { f: 1436, s: -1 }, { f: 1847, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { d3: 0.4, f2: 0.3, g2: 0.3, i2: 0.6, j2: 0.3, k3: 0.6, m2: 0.6, m3: 0.3, q3: 0.2 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'a1') cm = a1cam(f);
  else if (id === 'q4') cm = a1cam(f - 1856);
  else if (id === 'c1') { const z = MZC(f); cm = { pos: su(3.3, 1.2, z - 3.4), look: su(5.15, 1.32, z), fov: 48 }; }
  else if (id === 'd2') { const z = RUNZ(f); cm = { pos: cq(5.0, 1.05, z + 3.4), look: cq(7.0, 1.15, z), fov: 54 }; }
  else if (id === 'e1') { const k = E.easeOut(ramp(f, 440, 455)); cm = { pos: so(0, 0, 36 - 0.04 * (f - 356)), look: so(0, 0, 0), fov: 50, roll: 90 }; }
  else cm = camFromKeys(C[id], f, { kicks: KICKS });
  if (!C[id]) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.025 * sh * Math.sin(f * 1.7), 0.02 * sh * Math.sin(f * 2.3 + 1), 0.02 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.5 * sh * Math.sin(f * 0.9); }
  if (f >= 260 && f < 267) cm.flash = 0.6 * (1 - (f - 260) / 7);                 // "within hours" time jump
  if (f >= 38 && f < 44) cm.flash = 0.35 * (1 - (f - 38) / 6);                    // "twice" flare
  if ((f >= 1230 && f < 1233) || (f >= 1247 && f < 1250)) cm.flash = 0.25;          // lightning
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
// screen basis including roll (camera.rotateZ(+roll))
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)); let rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); const r = (cm.roll || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return { fw, rt: va(vm(rt, c), vm(up, s)), up: va(vm(up, c), vm(rt, -s)) }; };
// place a face-on overlay card at screen point (sx, sy in -1..1) whose height is hFrac of the frame height; card drawn centred at design y 500
const scr = (cm, sx, sy, hFrac, d = 3) => { const B = camBasis(cm), hh = d * Math.tan(cm.fov * Math.PI / 360), s = hFrac * 2 * hh / 2.25;
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh - 1.125 * s)); return { pos: P, s }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'b2': return fo(su(9.6, 1.4, 1.1), 2.5); case 'b4': return fo(su(9.6, 1.4, 1.1), 3.5); case 'c1': return fo(su(5.15, 1.4, MZC(f)), 2.5);
    case 'd3': return fo(cq(7.0, 1.5, 12.4), 3.5); case 'f1': return fo(of(2.9, 5.0, -19.9), 2); case 'f2': return fo(of(3.0, 6.25, -21.96), 3);
    case 'h2': return fo(cq(-6.2, 1.2, -24.0), 2); case 'i2': return fo(cq(-19.4, 1.3, 21.0), 2.5); case 'i3': return fo(cq(-21.0, 1.2, 20.4), 2);
    case 'j1': return fo(su(5.15, 1.4, -20), 2.5); case 'j2': return fo(su(5.15, 1.4, -20), 2.5); case 'j3': return fo(su(5.15, 1.5, -20), 3.5);
    case 'l3': return fo(un(-0.2, 3.5, -3.0), 3); case 'n2': return fo(fa(1.4, 1.3, -4), 2.5); case 'n3': return fo(fa(0.75, 0.5, -3.5), 4);
    case 'o3': return fo(gd(0.1, 0.75, -1.2), 3); case 'o4': return fo(gd(0.3, 1.3, -3.1), 3);
    case 'q2': return fo(lv(0.0, 1.0, -1.35), 3); case 'q3': return fo(lv(0.95, 1.0, -1.35), 3.5);
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
const heatAt = (f) => f < 30 ? 0.35 + 0.1 * f / 30 : f < 64 ? 0.45 + 0.55 * E.easeOut(ramp(f, 36, 46)) : 1;
export const worldAt = (f) => { const S = shotAt(f), id = S.id, L = S.light, W = { crowd: HIDE, hypo: false, fence: 0, wind: 0.05, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.03, cloudCol: '#f6f4f0', earths: [0, 0], rays: [0, 0], ir: [0, 0] };
  const sp_ = L === 'space' || L === 'sunCU' || L === 'spacePole';
  W.heat = f >= 1847 ? 0.35 + 0.1 * ramp(f, 1847, 1856) : heatAt(f); W.flare = f >= 38 && f < 64 ? 0.9 * Math.sin(Math.PI * ramp(f, 38, 64)) : 0;
  if (sp_) { W.earths = [1, 0]; W.ice = 0.5; W.earthRot = 0.6; }
  if (id === 'a2') { W.rays = [0.35 + 0.5 * ramp(f, 40, 60), 0]; }
  if (id === 'e1') { W.rays = [f < 420 ? 0.45 : 0.45, 0]; W.earthRot = 2.2; }
  if (id === 'e2' || id === 'e3') { W.earths = [1, 1]; W.rays = [0.4, id === 'e2' ? 0.4 + 0.5 * ramp(f, 425, 445) : 0.9]; W.warm = [0, id === 'e3' ? E.smooth(ramp(f, 470, 515)) : 0]; W.ir = [0, id === 'e3' ? 0.6 * ramp(f, 480, 515) : 0]; W.earthRot = 1.4; }
  if (id === 'k1') { W.rays = [0.6, 0]; W.ir = [1, 0]; W.earthRot = 2.0; }
  if (id === 'k2' || id === 'k3') { W.scaleOn = true; W.scaleTh = id === 'k2' ? 0.03 * Math.sin(f * 0.15) : 0.32 * E.back(ramp(f, 1022, 1030)); W.earths = [0, 0]; W.moon = false; }
  if (id === 'p1') { W.ice = 0.36 - 0.24 * E.smooth(ramp(f, 1572, 1600)); W.earthRot = 1.0; }
  if (id === 'p4') { W.ice = 0.1; W.earthTint = '#d8b890'; W.earthRot = 0.4; W.rays = [0.6, 0]; }
  // temperature signs
  W.temp = id === 'c2' ? 38 + Math.round(3 * ramp(f, 236, 256)) : L === 'harsh' ? 44 + Math.round(3 * ramp(f, 266, 292)) : f >= 758 && f < 913 ? 46 : 40;
  // haze
  W.haze = { hot: 0.8, harsh: 1, noon: 0.8, noonS: 0.7, lot: 1, street: 0.9, haze: 1, farm: 0.7, farm2: 0.8, sav: 0.8, garden: 0.5, morning: id === 'b3' ? 0.6 : 0.2, gridSky: 0.5 }[L] || 0;
  // suburb door
  W.door = id === 'b1' ? 1.4 * E.smooth(ramp(f, 70, 80)) : L === 'morning' ? 1.4 : 0;
  // office + grid
  W.acErr = f >= 541 && f < 561; W.acSmoke = id === 'f2' ? ramp(f, 546, 556) : 0;
  if (id === 'g1') { W.skyGlow = 0.9; W.flick = 1; }
  if (id === 'g2') W.gridLoad = q(0.9 + 0.07 * ramp(f, 583, 600), 2);
  // car
  if (L === 'lot' || L === 'carIn') { W.lotEmpty = true; W.glare = id === 'i1' ? 0.4 + 0.6 * ramp(f, 680, 700) : id === 'i2' ? 0.7 : 0; W.carDoor = id === 'i1' ? 0 : id === 'i2' ? E.back(ramp(f, 707, 716)) : 1; W.carHeat = id === 'i2' ? ramp(f, 709, 716) : id === 'i3' ? 1 : 0; }
  // ocean / under
  if (id === 'l2' || id === 'l3') { W.fish = id === 'l2' ? [0, 3.6, -4.5] : [-0.2, 3.5, -3.4]; W.warmSea = ramp(f, 1104, 1140); if (id === 'l3') W.warmSea = 1; }
  if (id === 'm1') { W.vapor = 0; W.cloudGrow = E.smooth(ramp(f, 1185, 1228)); W.cuPos = [-12, 18, -16]; }
  if (id === 'm2') { W.rain = 0.35; W.storm = 1; W.stormX = 8 * ramp(f, 1229, 1265); W.bolt = f >= 1230 && f < 1236 ? 0 : f >= 1247 && f < 1253 ? 1 : f >= 1258 && f < 1262 ? 2 : -1; }
  if (id === 'm3') { W.storm = 0.6; W.rain = 0.25; }
  if (id === 'p2' || id === 'p3') { W.seaRise = 2.4 * E.smooth(ramp(f, 1610, 1640)); }
  if (['l1', 'm1', 'm2', 'm3', 'p2', 'p3'].includes(id)) W.sea = { storm: id === 'm2' || id === 'm3' ? 0.5 : 0, rise: W.seaRise || 0 };
  if (id === 'l2' || id === 'l3') W.under = { t: 0 };
  // farm / savanna / garden
  W.pool = id === 'o2' ? 1 - 0.45 * ramp(f, 1475, 1500) : id === 'o1' ? 1 : 0.55;
  W.wilt = id === 'o3' ? E.smooth(ramp(f, 1505, 1522)) : id === 'o4' ? 1 : 0;
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const heatFX = (ph, col = '255,210,150') => (p) => { const g = p.g; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x0 = 120 + i * 120, a = 0.32 * Math.sin(Math.PI * ((ph + i * 0.27) % 1)); g.strokeStyle = `rgba(${col},${a.toFixed(2)})`; g.lineWidth = 16; g.beginPath();
    for (let y = 0; y <= 600; y += 20) { const yy = 880 - y - ((ph + i * 0.27) % 1) * 160, x = x0 + 26 * Math.sin(y * 0.03 + ph * 12 + i); y ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } g.restore(); };
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
const thermoFX = (lev, cross, k = 1) => (p) => { const g = p.g; g.save(); g.translate(300, 520); g.scale(k, k); g.lineJoin = 'round';
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-60, -380, 120, 600, 60); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 280, 110, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e8402a'; g.beginPath(); g.arc(0, 280, 80, 0, 7); g.fill(); const top = 200 - lev * 520; g.fillRect(-28, top, 56, 260 - top);
  g.strokeStyle = INK; g.lineWidth = 8; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(60, -320 + i * 66); g.lineTo(20, -320 + i * 66); g.stroke(); }
  if (cross > 0) { g.globalAlpha = cross; g.font = font(150); g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 18; g.textAlign = 'center'; g.strokeText('×2', 0, -420); g.fillText('×2', 0, -420);
    g.strokeStyle = '#e8402a'; g.lineWidth = 34; g.lineCap = 'round'; const c = Math.min(1, cross * 1.3); g.beginPath(); g.moveTo(-140, -560); g.lineTo(-140 + 280 * c, -560 + 230 * c); g.stroke(); if (cross > 0.6) { g.beginPath(); g.moveTo(140, -560); g.lineTo(140 - 280 * c, -560 + 230 * c); g.stroke(); } }
  g.restore(); };
const stopFX = (secs) => (p) => { const g = p.g; g.save(); g.translate(300, 560); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#c8ccd4'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.roundRect(-40, -330, 80, 70, 16); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.lineWidth = 18; g.stroke();
  g.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(Math.sin(a) * 200, -Math.cos(a) * 200); g.lineTo(Math.sin(a) * 228, -Math.cos(a) * 228); g.stroke(); }
  g.fillStyle = 'rgba(232,64,42,.85)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 190, -Math.PI / 2, -Math.PI / 2 + secs / 10 * Math.PI * 2); g.closePath(); g.fill();
  const a = secs / 10 * Math.PI * 2; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.sin(a) * 170, -Math.cos(a) * 170); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill();
  g.font = font(120); g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.lineWidth = 16; g.strokeText(Math.floor(secs) + 's', 0, 380); g.fillText(Math.floor(secs) + 's', 0, 380); g.restore(); };
const chocoFX = (m) => (p) => { const g = p.g; g.save(); g.translate(650, 640); g.lineJoin = 'round';
  g.fillStyle = '#5a3420'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 120, 300 + 220 * m, 50 + 40 * m, 0, 0, 7); g.fill(); g.stroke();
  const h = 200 * (1 - 0.75 * m); g.fillStyle = '#6a3e24'; g.beginPath(); g.moveTo(-260, 120); g.lineTo(-260 + 40 * m, 120 - h); g.lineTo(260 - 40 * m, 120 - h + 30 * m); g.lineTo(260, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d83a2a'; g.beginPath(); g.moveTo(-60, 120); g.lineTo(-60, 120 - h - 10); g.lineTo(300, 120 - h + 20 * m - 10); g.lineTo(300, 120); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = font(60); g.textAlign = 'center'; if (m < 0.6) g.fillText('CHOCO', 120, 120 - h * 0.45);
  g.fillStyle = '#4a2a18'; for (let i = 0; i < 4; i++) { const x = -220 + i * 90, L = 40 + 120 * m * ((i * 37) % 3 + 1) / 3; g.beginPath(); g.ellipse(x, 120 + L * 0.5, 22, L * 0.5 + 10, 0, 0, 7); g.fill(); }
  g.restore(); };
const deerFX = (ph, walk, head = 0) => (p) => { const g = p.g; g.save(); g.translate(650, 560); g.lineJoin = 'round'; g.lineCap = 'round'; const body = '#b8784a', dk = '#8a5432';
  const legs = [[-170, 0], [-120, 0.5], [150, 0.25], [200, 0.75]]; g.strokeStyle = INK; for (const [x, o] of legs) { const sw = walk ? 22 * Math.sin((ph + o) * Math.PI * 2) : 0; g.lineWidth = 40; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + sw, 380); g.stroke(); g.strokeStyle = body; g.lineWidth = 24; g.beginPath(); g.moveTo(x, 60); g.lineTo(x + sw, 372); g.stroke(); g.strokeStyle = INK; }
  g.fillStyle = body; g.lineWidth = 14; g.beginPath(); g.ellipse(10, 20, 260, 110, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f4e8d8'; g.beginPath(); g.ellipse(-250, -10, 40, 50, 0, 0, 7); g.fill(); g.stroke();
  g.save(); g.translate(220, -30); g.rotate(-0.5 + head); g.fillStyle = body; g.beginPath(); g.moveTo(-40, 40); g.lineTo(0, -200); g.lineTo(70, -200); g.lineTo(60, 40); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(70, -230, 90, 55, 0.3, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(150, -205, 14, 0, 7); g.fill(); g.beginPath(); g.arc(70, -248, 12, 0, 7); g.fill();
  g.fillStyle = dk; g.beginPath(); g.ellipse(-10, -270, 26, 60, -0.6, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 12; g.beginPath(); g.moveTo(20, -280); g.lineTo(0, -380); g.lineTo(-40, -420); g.moveTo(0, -380); g.lineTo(40, -430); g.stroke(); g.restore();
  g.restore(); };
const birdFX = (ph) => (p) => { const g = p.g; g.save(); g.translate(300, 500); g.strokeStyle = '#2a2a30'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round'; const w = 120 * Math.sin(ph * Math.PI * 2);
  g.beginPath(); g.moveTo(-200, -w); g.quadraticCurveTo(-90, -60 - w * 0.4, 0, 0); g.quadraticCurveTo(90, -60 - w * 0.4, 200, -w); g.stroke(); g.restore(); };
const plantFX = (k) => (p) => { const g = p.g; g.save(); g.translate(300, 975); g.lineJoin = 'round'; g.lineCap = 'round'; const r = (i) => ((i * 9301 + 49297) % 233280) / 233280;
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-20, -300, 40 + 120 * k, -560 + 160 * k); g.stroke(); g.strokeStyle = '#a8903a'; g.lineWidth = 16; g.stroke();
  for (let i = 0; i < 6; i++) { const t = 0.25 + i * 0.12, y = -560 * t, s = i % 2 ? 1 : -1, fall = Math.max(0, k * 1.6 - r(i) * 0.6), dy = fall * fall * 600, rot = s * (0.6 + fall * 2);
    g.save(); g.translate(s * 30 + s * fall * 60, y + dy); g.rotate(rot); g.globalAlpha = Math.max(0, 1 - fall * 0.5); g.fillStyle = fall > 0.05 ? '#8a6a30' : '#b89a48'; g.strokeStyle = INK; g.lineWidth = 10;
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 80, -60, s * 170, -10); g.quadraticCurveTo(s * 80, 40, 0, 0); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#7a5a30'; for (let i = 0; i < 18; i++) { const fl = Math.max(0, k * 1.4 - r(i + 20) * 0.5); if (!fl) continue; g.beginPath(); g.arc((r(i + 7) - 0.5) * 260, -400 + fl * 400 + r(i) * 100, 8 + r(i + 3) * 10, 0, 7); g.fill(); }
  g.restore(); };
const flowerFX = (k) => (p) => { const g = p.g; g.save(); g.translate(300, 975); g.lineJoin = 'round'; g.lineCap = 'round'; const bend = 0.15 + 1.25 * k;
  const tip = [Math.sin(bend) * 330, -520 + (1 - Math.cos(bend)) * 330]; g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0, -420, tip[0], tip[1]); g.stroke();
  const sc = k < 0.5 ? '#6a9a3a' : '#9a8a3a'; g.strokeStyle = sc; g.lineWidth = 16; g.stroke();
  for (const [y, s] of [[-170, -1], [-300, 1]]) { g.save(); g.translate(0, y); g.rotate(s * (0.5 + 0.9 * k)); g.fillStyle = k < 0.5 ? '#7aaa44' : '#a8924a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(s * 90, -70, s * 180, 0); g.quadraticCurveTo(s * 90, 50, 0, 0); g.fill(); g.stroke(); g.restore(); }
  g.save(); g.translate(tip[0], tip[1]); g.rotate(bend * 1.3); const pc = k < 0.4 ? '#f8c830' : k < 0.75 ? '#d8a040' : '#a8743a';
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, drop = k > 0.6 && i % 3 === 0 ? (k - 0.6) * 500 : 0; g.save(); g.rotate(a); g.translate(0, -95 - drop * 0.2); g.fillStyle = pc; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(0, -30 + drop * 0.1, 30 * (1 - 0.4 * k), 60 * (1 - 0.3 * k), 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.fillStyle = '#6a3e1e'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 80, 0, 7); g.fill(); g.stroke(); g.restore(); g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ...ex }));
  const milo = (o, pos, ex = {}) => A(ex.black ? 'miloBlack' : 'milo', 11, o, pos, ex);
  const lines = (a, b) => (f > a && f < b ? q(f * 0.6, 0) : 0), ph = (n = 0.08) => q((f * n) % 1, 2), stepW = (v, f0) => q((sec(f, f0) * v / 1.6) % 1, 2);
  const heat = (pos, s = 0.6, k = 'h') => out.push(FX(k + (f % 24), heatFX(((f % 24) / 24)), pos, s, { face: true, order: 6 }));
  switch (id) {
    case 'b1': if (f >= 76) { const k = E.smooth(ramp(f, 76, 100)); milo({ expr: f < 92 ? 'happy' : 'squint', L: 'hang', R: f < 92 ? 'wave' : 'visor', wv: f * 0.4, step: k < 1 ? stepW(1.2, 76) : 0, facing: -0.6, look: -0.3 }, su(11.15 - 1.55 * k, 0.3 - 0.14 * ramp(f, 90, 100), 1.1)); } break;
    case 'b2': milo({ expr: f < 123 ? 'squint' : f < 135 ? 'shock' : 'hot', sweat: f > 128, flush: f > 135, L: 'hang', R: f < 123 ? 'visor' : f < 135 ? 'shade' : 'wipe', wipe: q((f * 0.12) % 1, 2), lines: lines(123, 133), facing: -0.3, look: -0.4 }, su(9.6, 0.16, 1.1));
      if (f > 128) heat(su(9.6, 1.1, 1.1), 0.55); break;
    case 'b3': A('milo', 11, { L: 'visor', R: 'hang' }, su(9.6, 0.16, 1.1), { back: true }); break;
    case 'b4': milo({ expr: f < 184 ? 'hot' : 'annoyed', sweat: true, drip: ph(0.05), flush: true, steam: f > 182, L: 'hang', R: 'wipe', wipe: q((f * 0.1) % 1, 2), facing: -0.2, look: -0.3, headTilt: -4 }, su(9.6, 0.16, 1.1)); break;
    case 'c1': milo({ expr: f < 214 ? 'annoyed' : 'hot', sweat: true, drip: ph(0.05), L: 'hang', R: f < 214 ? 'wipe' : 'fanHand', wipe: q((f * 0.1) % 1, 2), fanPh: q(f * 0.6 % 6.28, 1), step: stepW(1.0, 195) }, su(5.15, 0.16, MZC(f)));
      A('mom', 31, { expr: 'hot', sweat: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.7 % 6.28, 1), fanCol: '#e86a9a', facing: 0.4 }, su(6.2, 0.16, MZC(f) - 6.5), { s: 0.82 }); break;
    case 'c2': { const z = MZ2(f); milo({ expr: f < 246 ? 'hot' : 'annoyed', sweat: true, drip: ph(0.05), flush: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.7 % 6.28, 1), step: stepW(0.9, 233) }, su(5.15, 0.16, z));
      A('civ1', 32, { expr: 'hot', sweat: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.8 % 6.28, 1), fanCol: '#5ad0ff', facing: -0.3 }, su(5.6, 0.16, -11.8), { s: 0.84 });
      heat(su(4.6, 0.2, -12.5), 0.9, 'ha'); break; }
    case 'd1': { milo({ expr: f < 280 ? 'squint' : 'hot', sweat: true, drip: ph(0.05), flush: true, steam: f > 285, L: 'hang', R: f < 280 ? 'visor' : 'wipe', wipe: q((f * 0.12) % 1, 2), facing: -0.5, look: 0.3 }, cq(6.6, 0.16, 9.0));
      A('worker2', 33, { expr: 'hot', sweat: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.8 % 6.28, 1), step: stepW(0.8, 260), facing: 0.5 }, cq(7.6, 0.16, 12.6 - 0.8 * sec(f, 260)), { s: 0.84 });
      if (f >= 262) out.push(OVT('tl' + pop(f, 262, 7), cm, 0, 0.8, 0.1, '3 HOURS', '#2a2c34', '#ffd040', pop(f, 262, 7), 'LATER')); break; }
    case 'd2': { const z = RUNZ(f); milo({ expr: 'panic', sweat: true, drip: ph(0.07), steam: true, L: 'run', R: 'run', step: q((f * 0.09) % 1, 2) }, cq(7.0, 0.16, z)); break; }
    case 'd3': milo({ expr: f < 334 ? 'panic' : 'terror', sweat: true, drip: ph(0.08), steam: true, flush: true, tongue: f > 340, lines: lines(331, 352), L: 'cheek', R: 'cheek', facing: -0.6, look: -0.4 }, cq(7.0, 0.16, 12.4)); break;
    case 'e1': { const cr = f < 367 ? 0 : clamp((f - 367) / 14); out.push(OV('th' + q(cr, 1) + pop(f, 358, 7), thermoFX(0.55 + 0.05 * Math.sin(f * 0.2), cr, pop(f, 358, 7)), cm, 0.62, -0.1, 0.36));
      out.push(OVT('ta' + pop(f, 358, 7), cm, 0.45, 0.42, 0.045, 'AIR TEMP', '#ffffff', INK, pop(f, 358, 7))); break; }
    case 'e2': case 'e3': { const a = pop(f, 414, 7), b = pop(f, 420, 7);
      if (id === 'e2') { out.push(OVT('n1' + a, cm, 0, -0.88, 0.05, 'NORMAL SUN', '#3a8ad0', '#ffffff', a)); out.push(OVT('n2' + b, cm, 0, 0.86, 0.055, 'SUN ×2', '#e8402a', '#ffffff', b)); }
      else if (f < 480) out.push(OVT('n2' + 1, cm, 0, 0.86 + 0.3 * ramp(f, 464, 480), 0.055, 'SUN ×2', '#e8402a', '#ffffff', 1));
      if (id === 'e3' && f > 488) out.push(OVT('hot' + pop(f, 490, 7), cm, 0, 0.8, 0.06, 'HEATING UP', '#ff7a1a', '#ffffff', pop(f, 490, 7))); break; }
    case 'f1': milo({ expr: f < 532 ? 'hot' : 'annoyed', sweat: true, drip: ph(0.05), flush: true, L: 'hang', R: 'minifan', fanPh: q(f * 0.9 % 6.28, 1), facing: 0.1, look: 0.2 }, of(2.9, 3.81, -19.9));
      A('worker3', 35, { expr: 'worried', sweat: true, L: 'hip', R: 'wipe', wipe: q((f * 0.1) % 1, 2), facing: -0.6, look: -0.6 }, of(3.6, 3.81, -21.4), { s: 0.84 }); break;
    case 'g2': A('oper', 36, { L: 'hang', R: 'point' }, ctl(0.2, 0, 1.8), { back: true, s: 0.84 }); A('oper2', 37, { L: 'cheek', R: 'hang' }, ctl(1.3, 0, 1.8), { back: true, s: 0.84 }); break;
    case 'h1': { const run = (who, seed, x, z0, v, ex = {}) => { const z = Math.min(14.6, z0 + v * sec(f, 606)); A(who, seed, { expr: 'panic', sweat: true, drip: ph(0.07), L: 'run', R: 'run', step: q((f * 0.09 + seed * 0.3) % 1, 2), ...ex }, cq(x, 0.16, z), { s: 0.84 }); };
      run('civ1', 41, 6.0, 6.0, 3.2); run('worker2', 42, 7.4, 8.5, 2.6, { R: 'newsUp', L: 'run' }); run('mom', 43, 6.4, 3.5, 3.4);
      { const z = Math.min(13.6, 5.0 + 3.6 * sec(f, 606)); milo({ expr: 'panic', sweat: true, drip: ph(0.07), steam: true, L: 'run', R: 'run', step: q((f * 0.09) % 1, 2) }, cq(6.9, 0.16, z)); } break; }
    case 'h2': A('worker1', 44, { expr: f < 655 ? 'hot' : 'stubborn', sweat: true, drip: ph(0.06), flush: true, L: 'cross', R: 'cross', facing: 0.4, look: 0.5, tilt: 0 }, cq(-6.2, 0.16, -24.0), { s: 0.84, shadow: false }); break;
    case 'i1': { const k = ramp(f, 670, 700); milo({ expr: f < 690 ? 'happy' : 'curious', L: 'hang', R: 'hang', step: k < 1 ? stepW(1.0, 670) : 0, facing: 0.3, look: 0.4 }, cq(-20.4 + 0.6 * k, 0.18, 24.2 - 1.6 * k)); break; }
    case 'i2': { const rec = E.easeOut(ramp(f, 712, 722)); milo({ expr: f < 712 ? 'curious' : f < 724 ? 'terror' : 'hot', sweat: f > 714, drip: ph(0.08), steam: f > 712, flush: f > 716, lines: lines(712, 730), L: 'hang', R: f < 712 ? 'reach' : 'stop', facing: 0.5, look: 0.5, tilt: -8 * rec }, cq(-20.0 - 0.5 * rec, 0.18, 20.9 - 0.3 * rec)); break; }
    case 'i3': for (let k = 0; k < 3; k++) heat(cq(-18.9 - 0.2 * k, 0.5, 21.0 + 0.45 * k), 0.75, 'ih' + k);
      milo({ expr: 'hot', sweat: true, drip: ph(0.08), steam: true, flush: true, tongue: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.9 % 6.28, 1), facing: 0.6, look: 0.6, tilt: -6 }, cq(-21.0, 0.18, 20.4)); break;
    case 'j1': milo({ expr: f < 784 ? 'smirk' : 'sly', L: 'hip', R: 'thumb', facing: -0.3, look: -0.4 }, su(5.15, 0.16, -20.0), { black: true }); break;
    case 'j2': milo({ expr: f < 830 ? 'hot' : f < 846 ? 'regret' : 'annoyed', sweat: true, drip: ph(0.06), flush: true, steam: true, L: 'hang', R: 'shirt', facing: 0.3, look: 0.3 }, su(5.15, 0.16, -20.0), { black: true }); break;
    case 'j3': { const t = 10 * ramp(f, 868, 900); milo({ expr: f < 880 ? 'regret' : 'hot', sweat: true, drip: ph(0.07), flush: true, steam: true, tongue: f > 892, L: 'hang', R: 'shirt', facing: -0.2, look: -0.3, headTilt: -5 }, su(5.15, 0.16, -20.0), { black: true });
      if (f >= 866) out.push(OV('sw' + Math.floor(t) + q(t % 1 > 0.5 ? 1 : 0, 0) + pop(f, 866, 6), stopFX(Math.min(10, t)), cm, -0.55, 0.52, 0.2 * Math.max(0.01, pop(f, 866, 6)))); break; }
    case 'k1': { const a = pop(f, 918, 7), b = pop(f, 930, 7); out.push(OVT('in' + a, cm, -0.5, 0.55, 0.055, 'IN', '#ffc040', INK, a)); out.push(OVT('out' + b, cm, 0.5, -0.62, 0.055, 'OUT', '#e8402a', '#ffffff', b)); break; }
    case 'k2': case 'k3': { const a = pop(f, 975, 7); if (f < 1040) { out.push(OVT('sin' + a, cm, -0.48, 0.62, 0.045, 'HEAT IN', '#ffc040', INK, a)); if (f < 1024) out.push(OVT('sout' + a, cm, 0.48, 0.62, 0.045, 'HEAT OUT', '#e8402a', '#ffffff', a)); } break; }
    case 'n1': milo({ expr: f < 1316 ? 'hot' : 'worried', sweat: true, drip: ph(0.05), flush: true, L: 'hang', R: 'glassUp', facing: 0, look: 0.2 }, of(1.3, 3.81, -14.75)); break;
    case 'n2': A('farmer', 51, { expr: f < 1354 ? 'worried' : 'scared', sweat: true, drip: ph(0.05), L: 'hang', R: f < 1354 ? 'temple' : 'cheek', facing: -0.3, look: -0.5, headTilt: -6 }, fa(1.4, 0, -4.0)); break;
    case 'n3': out.push(FX('pl' + q(ramp(f, 1378, 1400), 2), plantFX(E.easeIn(ramp(f, 1378, 1400))), fa(0.75, 0.02, -3.6), 0.33, { order: 6 })); break;
    case 'o1': { out.push(FX('de1' + q(Math.sin(f * 0.15), 1), deerFX(0, false, 0.1 * Math.sin(f * 0.15)), sv(-1.4, 0, -12.4), 0.9, { blob: true, shadow: true, wide: true }));
      out.push(FX('de2', deerFX(0.3, false, -0.25), sv(2.0, 0, -14.6), 0.75, { blob: true, shadow: true, wide: true, flip: true }));
      for (let k = 0; k < 4; k++) out.push(FX('bd' + k + q(((f * 0.12 + k * 0.3) % 1), 1), birdFX((f * 0.12 + k * 0.3) % 1), sv(-6 + k * 3 + 0.05 * (f - 1436), 9 + (k % 2) * 1.5, -24 - k), 0.5, { face: true, order: 4 })); break; }
    case 'o2': { const k = ramp(f, 1475, 1500); out.push(FX('dw' + q((f * 0.07) % 1, 2), deerFX((f * 0.07) % 1, true, 0.3 * k), sv(12.5 - 2.0 * k, 0, -21.5 - 0.8 * k), 0.7, { blob: true, shadow: true, wide: true, flip: true })); break; }
    case 'o3': out.push(FX('fl' + q(E.smooth(ramp(f, 1503, 1524)), 2), flowerFX(E.smooth(ramp(f, 1503, 1524))), gd(0.1, 0.33, -1.25), 0.36, { order: 6 })); break;
    case 'o4': out.push(FX('fl1', flowerFX(1), gd(0.1, 0.33, -1.25), 0.36, { order: 6 })); milo({ expr: f < 1538 ? 'worried' : 'scared', sweat: true, drip: ph(0.05), L: 'hang', R: 'temple', facing: 0, look: 0.2, headTilt: 10 }, gd(0.3, 0, -3.1)); break;
    case 'm1': for (let k = 0; k < 7; k++) { const pk = ((f + k * 11) % 40) / 40; out.push(FX('vp' + k + q(pk, 2), heatFX(pk, '255,255,255'), co(18 - k * 7, 0.2 + 1.2 * pk, 12 - k * 5 + (k % 2) * 6), 2.2 + (k % 3) * 0.6, { face: true, order: 4 })); } break;
    case 'q1': { milo({ expr: f < 1738 ? 'happy' : 'smirk', sit: 0.42, L: 'hang', R: 'glass', facing: 0.3, look: 0.5 }, lv(0.0, 0.08, -1.35));
      A('friend', 21, { expr: f < 1748 ? 'hot' : 'annoyed', sit: 0.42, sweat: true, drip: ph(0.06), flush: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.9 % 6.28, 1), fanCol: '#5ad0ff', facing: -0.3, look: -0.4 }, lv(0.95, 0.08, -1.35)); break; }
    case 'q2': milo({ expr: f < 1780 ? 'smirk' : 'sly', sit: 0.42, L: 'hang', R: 'glass', facing: 0.4, look: 0.7, headTilt: 6 }, lv(0.0, 0.08, -1.35)); break;
    case 'q3': A('friend', 21, { expr: f < 1822 ? 'hot' : 'dead', sit: 0.42, sweat: true, drip: ph(0.07), flush: true, steam: true, tongue: true, L: 'hang', R: 'fanHand', fanPh: q(f * 0.5 % 6.28, 1), fanCol: '#5ad0ff', facing: -0.2, look: -0.3, headTilt: -10 }, lv(0.95, 0.08, -1.35)); break;
  }
  return out; };
export const fxAt = () => [];
