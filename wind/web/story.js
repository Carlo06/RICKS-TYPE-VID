// Wind -- "what if the wind suddenly became 10 times stronger". Voice 1.2x, pauses trimmed, 69.1 s = 2073 frames. Hero: MILO.
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { SUB, CITY, FLD, HWY, SQ, AIR, LIV } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 2073;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const su = off(SUB), ct = off(CITY), fd = off(FLD), hw = off(HWY), sq = off(SQ), ai = off(AIR), lv = off(LIV);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const sec = (f, f0) => Math.max(0, (f - f0) / 30);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';

// [id, a, b, light]
const T = [
  ['h1', 0, 35, 'calm'], ['h2', 36, 64, 'gusty'], ['h3', 65, 92, 'gusty'],
  ['d1', 93, 130, 'calm'], ['d2', 131, 154, 'calm'], ['e1', 155, 192, 'gusty'], ['e2', 193, 234, 'gusty'],
  ['f1', 235, 258, 'gusty2'], ['f2', 259, 275, 'gusty2'], ['g1', 276, 299, 'gusty2'], ['g2', 300, 316, 'gusty2'],
  ['i1', 317, 350, 'gusty'], ['i2', 351, 385, 'gusty'], ['j1', 386, 411, 'gusty'], ['j2', 412, 447, 'gusty'],
  ['k1', 448, 490, 'storm0'], ['k2', 491, 535, 'storm0'], ['l1', 536, 578, 'storm'],
  ['m1', 579, 640, 'field'], ['m2', 641, 706, 'field'], ['n1', 707, 760, 'fieldB'], ['n2', 761, 801, 'fieldB'], ['o1', 802, 866, 'field'], ['o2', 867, 946, 'field'],
  ['p1', 947, 985, 'storm'], ['p2', 986, 1023, 'storm'], ['q1', 1024, 1042, 'storm'], ['q2', 1043, 1063, 'storm'],
  ['r1', 1064, 1108, 'storm2'], ['r2', 1109, 1150, 'storm2'], ['r3', 1151, 1186, 'storm2'],
  ['s1', 1187, 1214, 'hwy'], ['s2', 1215, 1242, 'hwy'], ['t1', 1243, 1290, 'hwy2'], ['t2', 1291, 1329, 'hwy2'],
  ['u1', 1330, 1375, 'cityW'], ['u2', 1376, 1445, 'cityW'], ['v1', 1446, 1510, 'cityStorm'],
  ['w1', 1511, 1544, 'sqStorm'], ['w2', 1545, 1570, 'sqStorm'], ['w3', 1571, 1600, 'sqStorm'], ['w4', 1601, 1630, 'sqIn'], ['x1', 1631, 1673, 'sqStorm'],
  ['y1', 1674, 1708, 'airport'], ['y2', 1709, 1750, 'airIn'], ['y3', 1751, 1792, 'storm2'],
  ['z1', 1793, 1821, 'room'], ['z2', 1822, 1861, 'room'], ['z3', 1862, 1910, 'room'], ['aa', 1911, 1956, 'room2'],
  ['ab1', 1957, 2010, 'after'], ['ab2', 2011, 2072, 'after'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const DAY = { az: 210, el: 40, sky: '#d4e4ff', ground: '#8a9a70', hemi: 1.2, sun: '#fff0d4', sunI: 2.0, fog: '#d4e4f6', fogNear: 70, fogFar: 460, skyTop: '#3f86e0', skyHor: '#dcecff', sat: 1.12, vig: 0.2, shadowExt: 30, candles: false, bloom: 0.8 };
const STM = { az: 200, el: 30, sky: '#b8c4d8', ground: '#6a7060', hemi: 1.4, sun: '#e8eef6', sunI: 1.55, fog: '#a4aec0', fogNear: 40, fogFar: 340, skyTop: '#4a5670', skyHor: '#aab4c6', sat: 1.08, vig: 0.3, shadowExt: 30, candles: false, bloom: 0.5, gain: '#f4f8ff' };
export const LIGHTS = {
  calm: { ...DAY }, gusty: { ...DAY, az: 200, el: 36, sun: '#ffeccc', skyTop: '#4a82d0', skyHor: '#d8e4f4', sat: 1.12, vig: 0.24 }, gusty2: { ...DAY, az: 190, el: 30, sunI: 1.7, skyTop: '#5a7ab8', skyHor: '#c8d4e4', fog: '#c0cce0', sat: 1.1, vig: 0.26 },
  storm0: { ...STM, sunI: 1.4, skyTop: '#4a5a78', skyHor: '#a8b4c8', fog: '#a0aabc', sat: 1.1, bloom: 0.6 }, storm: { ...STM }, storm2: { ...STM, az: 150, el: 24, sun: '#f0e6d4', sunI: 1.4, skyTop: '#3a4458', skyHor: '#9aa4b6', fog: '#98a2b4', vig: 0.32 },
  field: { ...DAY, az: 230, el: 48, sky: '#dfeaff', sunI: 2.1, skyTop: '#3a86e8', skyHor: '#e8f2ff', sat: 1.15, vig: 0.18, bloom: 1.0, fogFar: 700 },
  fieldB: { ...DAY, az: 160, el: 40, sky: '#dfeaff', sunI: 1.9, skyTop: '#4a7ad8', skyHor: '#f0e8dc', sat: 1.14, vig: 0.22, bloom: 1.2, fogFar: 700, gain: '#fff8f0' },
  hwy: { az: -100, el: 16, sky: '#ffd8b0', ground: '#7a6a48', hemi: 1.05, sun: '#ffc078', sunI: 2.3, fog: '#e8c098', fogNear: 60, fogFar: 520, skyTop: '#5a78b8', skyHor: '#f8c890', sat: 1.16, vig: 0.26, shadowExt: 30, candles: false, bloom: 1.1, gain: '#fff4e8' },
  hwy2: { az: -110, el: 12, sky: '#ffd0a8', ground: '#6a5a40', hemi: 1.0, sun: '#ffb060', sunI: 2.3, fog: '#e0b088', fogNear: 50, fogFar: 460, skyTop: '#4a68a8', skyHor: '#f8b878', sat: 1.18, vig: 0.28, shadowExt: 34, candles: false, bloom: 1.2, gain: '#fff0e0' },
  cityW: { az: 130, el: 34, sky: '#c8d4e8', ground: '#8a8478', hemi: 1.2, sun: '#f4ead8', sunI: 1.5, fog: '#b8c4d8', fogNear: 60, fogFar: 520, skyTop: '#4a6a9a', skyHor: '#c8d4e4', sat: 1.1, vig: 0.24, shadowExt: 30, candles: false, bloom: 0.8 },
  cityStorm: { ...STM, az: 120, el: 20, sky: '#8a94b0', hemi: 1.0, sunI: 0.8, skyTop: '#1e2438', skyHor: '#5a6480', fog: '#5a6278', fogNear: 60, fogFar: 600, vig: 0.36, bloom: 1.3, lampsOn: true, gain: '#eef2ff' },
  sqStorm: { ...STM, az: 140, el: 28, sunI: 1.35, skyTop: '#384258', skyHor: '#9aa4b6', fog: '#909ab0', fogNear: 40, fogFar: 320, vig: 0.32, bloom: 0.9 },
  sqIn: { ...STM, az: 140, el: 28, sky: '#e8dcc8', ground: '#6a5a48', hemi: 1.1, sunI: 0.8, skyTop: '#2a3246', skyHor: '#7a8498', fog: '#6e7890', fogNear: 40, fogFar: 320, vig: 0.36, bloom: 1.2, candles: true, gain: '#fff4ea' },
  airport: { ...STM, az: 160, el: 22, sunI: 1.3, skyTop: '#2e3a52', skyHor: '#8a96aa', fog: '#7e8aa0', fogNear: 60, fogFar: 700, vig: 0.3, bloom: 0.8 },
  airIn: { ...STM, az: 160, el: 22, sky: '#e8eef6', ground: '#7a7a80', hemi: 1.2, sunI: 0.9, skyTop: '#2e3a52', skyHor: '#8a96aa', fog: '#7e8aa0', fogNear: 60, fogFar: 700, vig: 0.3, bloom: 1.2, candles: true },
  room: { az: 160, el: 30, sky: '#f0e0c8', ground: '#6a5040', hemi: 1.15, sun: '#c8d4e8', sunI: 1.2, fog: '#8a94a6', fogNear: 30, fogFar: 200, skyTop: '#3a4458', skyHor: '#8a94a8', sat: 1.12, vig: 0.3, shadowExt: 8, candles: true, bloom: 1.2, gain: '#fff4e8' },
  room2: { az: 150, el: 26, sky: '#e8d4b8', ground: '#5a4030', hemi: 1.2, sun: '#b8c4dc', sunI: 1.2, fog: '#6a7486', fogNear: 30, fogFar: 200, skyTop: '#232a3a', skyHor: '#5a6478', sat: 1.14, vig: 0.36, shadowExt: 8, candles: true, bloom: 1.3, gain: '#fff2e4' },
  after: { az: -95, el: 14, sky: '#ffd8b8', ground: '#6a5a48', hemi: 1.1, sun: '#ffc890', sunI: 2.2, fog: '#e8c0a0', fogNear: 60, fogFar: 420, skyTop: '#5a7ac0', skyHor: '#ffd0a0', sat: 1.16, vig: 0.24, shadowExt: 34, candles: false, bloom: 1.2, gain: '#fff6ec' },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });
const TINT = { calm: '#ffffff', gusty: '#ffffff', gusty2: '#f8faff', storm0: '#f0f4fa', storm: '#e8eef8', storm2: '#e2e8f4', field: '#ffffff', fieldB: '#fffaf4', hwy: '#fff0e0', hwy2: '#ffece0', cityW: '#f8faff', cityStorm: '#e4e8f4', sqStorm: '#e8ecf6', sqIn: '#fff4ea', airport: '#e8eef8', airIn: '#f4f6fa', room: '#fff4ea', room2: '#f8ece4', after: '#fff2e4' };

// ---------- story functions ----------
const M0 = 2.0;                                                        // Milo's sidewalk z at frame 0 (walks -z, into the wind)
const mz = (f) => M0 - 1.0 * f / 30;                                   // hook walk
const mzEnd = (f) => M0 + 1.0 * (2072 - f) / 30;                       // loop end walk (arrives at M0 on the last frame)
const mzD = (f) => 0.2 - 1.15 * sec(f, 131);                           // d2 walk from the path end
const mzE = (f) => -1.4 - 0.7 * sec(f, 155) * (1 - 0.8 * ramp(f, 175, 190));   // e1 walk, stalls when the gust hits
const BAG = (f) => { const k = clamp((f - 317) / 48); return su(lerp(-2.6, 5.75, E.smooth(k)), 1.6 + 1.6 * Math.sin(k * Math.PI) + 0.25 * Math.sin(f * 0.7), lerp(-56, -12.7, k)); };
const CARZ = (f) => -40 - 22 * sec(f, 1187), CARX = (f) => -3.6 + 0.32 * Math.sin(f * 0.11) + 0.22 * Math.sin(f * 0.27 + 1);
const TRZ = (f) => -60 - 16 * sec(f, 1243), TRX = (f) => -3.7 + 0.18 * Math.sin(f * 0.09);
const BKZ = (f) => f < 1352 ? -30 - 3.2 * sec(f, 1330) : -30 - 3.2 * (22 / 30) + 1.4 * Math.max(0, sec(f, 1352) - 0.4) * Math.min(1, sec(f, 1352));
const ROOF = (f) => f < 1064 ? 0 : f <= 1108 ? 0.45 * ramp(f, 1066, 1108) : f <= 1150 ? 0.45 + 0.55 * ramp(f, 1109, 1150) : 1.6;
const PANEL2 = (f) => { const k = clamp((ROOF(f) - 2 * 0.08) / 0.6), fly = Math.max(0, k - 0.15) / 0.85; return su(-12.5 + 4 * fly, 4.17 + 6 * fly + 0.6 * Math.sin(fly * 6), 8.8 + 0.8 * (30 * fly * fly + 4 * fly)); };
const windAt = (f) => { const S = shotAt(f);
  if (f < 93) return f < 14 ? 0.3 : 0.3 + 0.7 * E.easeOut(ramp(f, 14, 24));
  if (f < 155) return 0.08; if (f < 175) return 0.2; if (f < 447) return 1.0; if (f < 579) return 0.85 + 0.15 * ramp(f, 536, 560);
  if (f < 947) return 0.5; if (f < 1187) return 1.0; if (f < 1446) return 0.9; if (f < 1793) return 1.0; if (f < 1957) return 1.0; return 0.06 * (1 - ramp(f, 1957, 2072)) + 0.05; };
const WDIR = { hwy: [-0.98, 0, 0.2], hwy2: [-0.98, 0, 0.2], field: [0, 0, -1], fieldB: [0, 0, -1] };

// ---------- cameras ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85;
const C0 = { pos: su(4.5, 0.55, M0 - 3.6), look: su(5.15, 1.32, M0), fov: 50 };           // frame-0 framing, relative to Milo at (5.15, M0)
const C = {
  h2: [K(36, su(3.0, 0.5, -5.6), su(5.4, 2.0, -1.0), 60), K(64, su(3.2, 0.55, -5.1), su(5.3, 2.1, -1.0), 58, 'linear')],
  h3: [K(65, su(3.1, 1.25, -4.0), su(5.15, 1.4, -1.25), 40), K(92, su(3.25, 1.3, -3.6), su(5.15, 1.42, -1.25), 36, 'linear')],
  d1: [K(93, su(7.8, 1.25, 2.9), su(11.0, 1.45, 1.1), 52), K(130, su(7.4, 1.2, 2.4), su(10.4, 1.35, 1.1), 50, 'linear')],
  e2: [K(193, su(2.5, 1.0, -5.3), su(5.15, 1.25, -2.7), 46), K(234, su(2.8, 1.05, -4.7), su(5.15, 1.3, -2.7), 42, 'linear')],
  f1: [K(235, su(2.9, 1.35, -0.6), su(5.15, 1.75, -3.2), 52), K(258, su(3.1, 1.35, -1.0), su(5.15, 1.8, -3.2), 50, 'linear')],
  f2: [K(259, su(3.6, 1.2, -6.8), su(5.3, 2.2, -2), 56), K(275, su(3.5, 1.0, -6.9), su(6.0, 6.5, 3), 60, 'easeOut')],
  g1: [K(276, su(3.9, 0.32, -5.8), su(5.2, 0.45, -2.6), 50), K(286, su(3.9, 0.32, -5.8), su(5.2, 0.45, -2.6), 50, 'linear'), K(299, su(3.8, 0.4, -5.9), su(5.9, 1.0, 0.5), 52, 'smooth')],
  g2: [K(300, su(3.4, 0.9, -1.4), su(5.15, 1.1, -3.2), 52), K(316, su(3.5, 0.95, -1.7), su(5.15, 1.15, -3.2), 50, 'linear')],
  i2: [K(351, su(2.6, 1.7, -18.5), su(5.8, 2.1, -8.5), 52), K(385, su(2.8, 1.75, -18.0), su(5.8, 2.2, -8.5), 50, 'linear')],
  j1: [K(386, su(4.2, 2.3, -15.3), su(5.95, 2.4, -12.5), 46), K(411, su(4.4, 2.32, -14.9), su(5.95, 2.4, -12.5), 42, 'linear')],
  j2: [K(412, su(4.4, 0.75, -2.6), su(5.6, 1.5, -10), 56), K(447, su(4.3, 0.7, -2.1), su(5.6, 1.6, -10), 58, 'linear')],
  k1: [K(448, su(-26, 24, 34), su(2, 0, -14), 50), K(490, su(-30, 30, 44), su(2, 0, -18), 50, 'smooth')],
  k2: [K(491, su(3.2, 1.2, -16.6), su(5.6, 1.6, -12.4), 50), K(535, su(3.4, 1.22, -16.0), su(5.6, 1.6, -12.4), 46, 'linear')],
  l1: [K(536, su(3.6, 1.5, -15.4), su(5.55, 1.62, -12.2), 50), K(546, su(4.6, 1.58, -13.7), su(5.55, 1.62, -12.2), 38, 'easeOut'), K(578, su(4.65, 1.6, -13.6), su(5.55, 1.62, -12.2), 36, 'linear')],
  m1: [K(579, fd(0, 1.7, 5.8), fd(0, 2.2, -10), 56), K(640, fd(0, 1.8, 4.4), fd(0, 2.3, -10), 54, 'linear')],
  m2: [K(641, fd(4.2, 0.7, 4.5), fd(1.2, 1.2, -13), 54), K(706, fd(3.4, 0.8, -2.5), fd(1.4, 1.4, -14), 50, 'smooth')],
  n1: [K(707, fd(0.6, 3.2, -15), fd(0.6, 3.4, -30), 54), K(760, fd(0.6, 3.3, -16.5), fd(0.6, 3.4, -30), 52, 'linear')],
  n2: [K(761, fd(0.3, 3.6, -18.4), fd(0, 3.7, -30), 50), K(801, fd(0.2, 3.65, -19.2), fd(0, 3.7, -30), 50, 'linear')],
  o1: [K(802, fd(-0.4, 1.8, 6.4), fd(1.0, 1.7, -12), 54), K(866, fd(-0.2, 1.85, 5.4), fd(1.0, 1.8, -12), 52, 'linear')],
  o2: [K(867, fd(-0.2, 1.85, 5.4), fd(1.0, 1.8, -12), 52), K(880, fd(-0.6, 1.9, 1.5), fd(0, 1.9, -12), 56, 'easeOut'), K(946, fd(-0.7, 2.2, 0.5), fd(0, 3.5, -14), 56, 'linear')],
  p1: [K(947, su(-1.4, 0.45, 8), su(1.6, 1.2, -20), 60), K(985, su(-1.2, 0.5, 6.5), su(2.6, 1.4, -20), 58, 'linear')],
  p2: [K(986, su(3.0, 1.9, -9.0), su(6.3, 2.0, -12.5), 54), K(1023, su(3.2, 1.95, -9.6), su(6.3, 2.0, -12.5), 50, 'linear')],
  q1: [K(1024, su(-3.6, 0.6, -38.5), su(-6.6, 4.0, -43.5), 62), K(1042, su(-3.6, 0.65, -38.5), su(-6.0, 8.5, -43.5), 62, 'smooth')],
  q2: [K(1043, su(1.4, 1.7, -36.6), su(-4.0, 2.6, -42.3), 56), K(1063, su(1.3, 1.65, -36.9), su(-3.6, 2.2, -42.3), 54, 'linear')],
  r1: [K(1064, su(2.5, 2.2, 18), su(-13, 5.5, 6), 58), K(1108, su(2.2, 2.4, 17), su(-13, 5.5, 6), 56, 'linear')],
  r3: [K(1151, su(9.6, 1.05, -15.2), su(8.2, 1.25, -21.0), 52), K(1186, su(9.4, 1.0, -15.8), su(8.2, 1.3, -21.0), 50, 'linear')],
  y1: [K(1674, ai(-6, 2.4, 70), ai(6, 5, 22), 58), K(1708, ai(-2, 2.6, 66), ai(8, 5, 22), 56, 'linear')],
  y2: [K(1709, ai(-2.5, 1.7, -13.5), ai(-5.8, 4.4, -16), 54), K(1730, ai(-3.6, 1.55, -9.6), ai(0.2, 1.9, 1.5), 56, 'smooth'), K(1750, ai(-3.6, 1.55, -9.3), ai(0.2, 1.9, 1.5), 56, 'linear')],
  
  v1: [K(1446, ct(30, 70, 30), ct(0, 20, -90), 52), K(1510, ct(6, 14, 6), ct(0, 10, -80), 56, 'smooth')],
  w1: [K(1511, sq(14.3, 6.6, -2.4), sq(17.98, 6.8, -3.3), 50), K(1530, sq(14.1, 6.6, -2.5), sq(17.98, 6.8, -3.3), 48, 'linear'), K(1544, sq(12.6, 5.6, -2.8), sq(17.98, 8.2, -3.3), 58, 'easeOut')],
  w2: [K(1545, sq(0.4, 1.3, 13), sq(-1.0, 1.8, 2), 54), K(1570, sq(0.5, 1.35, 12.2), sq(-1.0, 1.8, 2), 52, 'linear')],
  w3: [K(1571, sq(4, 14, 30), sq(0, 1, 0), 50), K(1600, sq(4, 12, 27), sq(0, 1, 0), 50, 'linear')],
  w4: [K(1601, sq(-0.6, 1.5, -19.6), sq(1.2, 1.7, -12), 52), K(1630, sq(-0.5, 1.5, -19.2), sq(1.2, 1.7, -12), 50, 'linear')],
  x1: [K(1631, sq(4.2, 1.3, -3.5), sq(4.2, 1.3, 4), 58), K(1673, sq(4.2, 1.35, -5.0), sq(4.2, 1.3, 2.5), 58, 'linear')],
  z1: [K(1793, lv(0.45, 1.1, 3.3), lv(0.45, 1.0, -0.6), 50), K(1821, lv(0.45, 1.05, 2.9), lv(0.45, 1.0, -0.6), 50, 'linear')],
  z2: [K(1822, lv(1.0, 1.45, 1.0), lv(1.1, 1.45, -0.6), 46), K(1861, lv(1.0, 1.45, 0.8), lv(1.1, 1.45, -0.6), 46, 'linear')],
  z3: [K(1862, lv(0.7, 1.35, 2.1), lv(0.85, 1.55, -0.6), 54), K(1910, lv(0.7, 1.35, 1.9), lv(0.85, 1.55, -0.6), 54, 'linear')],
  aa: [K(1911, lv(0.2, 1.25, 2.6), lv(0.45, 1.1, -1.0), 52), K(1956, lv(0.8, 1.2, 1.2), lv(1.1, 1.15, -2.4), 46, 'smooth')],
  ab1: [K(1957, su(-22, 26, 30), su(0, 0, -16), 50), K(2010, su(-12, 14, 22), su(2, 0, -4), 52, 'smooth')],
};
const KICKS = [{ f: 0, a: 0.02 }, { f: 18, a: 0.04 }, { f: 177, a: 0.05 }, { f: 365, a: 0.03 }, { f: 897, a: 0.05 }, { f: 1050, a: 0.05 }, { f: 1525, a: 0.03 }, { f: 1911, a: 0.03 }];
const WHIPS = [{ f: 579, s: 1 }, { f: 947, s: -1 }, { f: 1187, s: 1 }, { f: 1330, s: -1 }, { f: 1674, s: 1 }, { f: 1793, s: -1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { e1: 0.6, e2: 0.6, h2: 0.5, h3: 0.7, f2: 0.4, p1: 0.6, p2: 0.8, q2: 0.7, r1: 0.5, r3: 0.6, s2: 0.6, t1: 0.5, v1: 0.3, w1: 0.4, w2: 0.5, x1: 0.5, y1: 0.3, y3: 0.5, aa: 0.9, z3: 0.3 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'h1') { const z = mz(f), k = E.easeOut(ramp(f, 16, 30)); cm = { pos: su(4.5 - 0.25 * k, 0.55 + 0.1 * k, z - 3.6 + 0.9 * k), look: su(5.15, 1.32, z), fov: 50 - 4 * k }; }
  else if (id === 'ab2') { const z = mzEnd(f), u = E.smooth(ramp(f, 2011, 2066)); const A = { pos: su(7.6, 2.6, z - 7.5), look: su(5.15, 1.2, z), fov: 54 }; cm = { pos: lerp3(A.pos, su(4.5, 0.55, z - 3.6), u), look: lerp3(A.look, su(5.15, 1.32, z), u), fov: lerp(54, 50, u) }; }
  else if (id === 'd2') { const z = mzD(f); cm = { pos: su(2.2, 1.15, z - 2.6), look: su(5.15, 1.3, z - 0.4), fov: 52 }; }
  else if (id === 'e1') { const z = mzE(f), k = E.easeOut(ramp(f, 175, 186)); cm = { pos: su(4.3 + 0.3 * k, 0.32 + 0.15 * k, z - 6.0 + 2.6 * k), look: su(5.15, 1.4, z), fov: 56 - 8 * k }; }
  else if (id === 'i1') { const b = BAG(f); cm = { pos: va(b, [4.2, 0.4, 2.2]), look: va(b, [0, -0.1, -0.6]), fov: 52 }; }
  else if (id === 'p1') { const k = ramp(f, 947, 985) * 0.9, bx = 1.4 + Math.sin(k * 3) * 0.6, bz = -30 + k * 46; cm = { pos: su(-2.0, 0.65, bz + 3.6), look: su(bx + 1.2, 0.8, bz - 3), fov: 56 }; }
  else if (id === 'y3') { const k = E.easeIn(ramp(f, 1758, 1790)), T = su(9.6 - 14 * k, 0.16 + Math.sin(Math.min(1, k) * Math.PI * 0.6) * 9 * k + 0.85, -44 + 6 * k), u = ramp(f, 1751, 1792); cm = { pos: su(4.2 + 0.2 * u, 1.0 + 0.1 * u, -33 + 0.5 * u), look: T, fov: 60 }; }
  else if (id === 'r2') { const p = PANEL2(f); cm = { pos: va(p, [9.5, -1.2 - 0.5 * ramp(f, 1109, 1150), 7.5]), look: p, fov: 54 }; }
  else if (id === 's1') { const z = CARZ(f); cm = { pos: hw(3.5, 1.3, z + 3), look: hw(CARX(f), 0.9, z - 0.2), fov: 54 }; }
  else if (id === 's2') { const z = CARZ(f), x = CARX(f); cm = { pos: hw(x + 0.15, 1.7, z - 5.5), look: hw(x + 0.3, 1.2, z), fov: 38 }; }
  else if (id === 't1') { const z = TRZ(f); cm = { pos: hw(0.6, 0.45, z - 7.5), look: hw(TRX(f), 2.4, z + 1.5), fov: 58 }; }
  else if (id === 't2') { const z = TRZ(f); cm = { pos: hw(TRX(f) + 2.0, 1.8, z - 16), look: hw(TRX(f), 2.0, z - 2), fov: 48 }; }
  else if (id === 'u1' || id === 'u2') { const z = BKZ(f); cm = { pos: ct(3.0, 2.1, z - 3.0), look: ct(-0.6, 0.8, z - 0.6), fov: 42 }; }
  else cm = camFromKeys(C[id], f, { kicks: KICKS });
  if (!C[id]) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.025 * sh * Math.sin(f * 1.7), 0.02 * sh * Math.sin(f * 2.3 + 1), 0.02 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.5 * sh * Math.sin(f * 0.9); }
  if (f >= 93 && f < 99) cm.flash = 0.5 * (1 - (f - 93) / 6);
  if (f >= 1957 && f < 1963) cm.flash = 0.35 * (1 - (f - 1957) / 6);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)), rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); return { fw, rt, up }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'h1': return fo(su(5.15, 1.3, mz(f)), 3); case 'h3': return fo(su(5.15, 1.4, -1.25), 3.5); case 'e2': return fo(su(5.15, 1.3, -2.7), 3); case 'f1': return fo(su(5.15, 1.5, -3.2), 2.5);
    case 'g1': return fo(su(5.15, 0.3, -3.2), 4); case 'g2': return fo(su(5.15, 1.1, -3.2), 3); case 'j1': return fo(su(5.95, 2.4, -12.5), 3); case 'l1': return fo(su(5.55, 1.6, -12.2), 3.5);
    case 's2': return fo(hw(CARX(f), 1.15, CARZ(f)), 3); case 'w4': return fo(sq(1.0, 1.6, -15.4), 3); case 'z1': return fo(lv(0.45, 1.3, -0.6), 2.5); case 'z2': return fo(lv(1.1, 1.6, -0.6), 3); case 'aa': return fo(lv(1.1, 1.2, -2.4), 3 * ramp(f, 1925, 1950));
    case 'ab2': return fo(su(5.15, 1.3, mzEnd(f)), 3 * ramp(f, 2030, 2066));
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
export const worldAt = (f) => { const S = shotAt(f), id = S.id, W = { crowd: HIDE, hypo: false, fence: 0 };
  W.wind = windAt(f); W.windDir = WDIR[S.light] || [0.6, 0, 0.8]; W.windSpd = 6 + 16 * W.wind; W.debris = W.wind > 0.5 ? 0.55 * W.wind : 0.12 * W.wind;
  W.cloudSpd = 0.6 * W.wind; W.cloudCol = S.light.startsWith('storm') || S.light === 'cityStorm' || S.light === 'sqStorm' || S.light === 'airport' ? '#9aa2b4' : '#f2f4fa';
  if (['m1', 'm2', 'n1', 'n2', 'o1', 'o2'].includes(id)) { W.debris = 0; W.wind = id === 'o2' && f >= 897 ? 0.9 : 0.35; const fast = f >= 605 ? E.easeOut(ramp(f, 605, 620)) : 0; W.fieldSpd = [1, id[0] === 'n' ? 1 : fast];
    W.labs = [{ col: '#8fd0ff', sp: '×1', pr: '×1', bar: 0.01 }, { col: '#ffb040', sp: f >= 605 ? '×10' : '×1', pr: f < 830 ? (f >= 605 ? '×?' : '×1') : '×' + Math.max(1, Math.round(100 * E.easeIn(ramp(f, 830, 897)))), bar: f < 830 ? 0.01 : Math.max(0.01, E.easeIn(ramp(f, 830, 897))) }];
    W.boardP = [0.02, id === 'o2' ? E.back(ramp(f, 893, 903)) : 0.08 * fast]; W.formula = id === 'n2' ? q(E.smooth(ramp(f, 765, 800)), 2) : 0; W.formulaOn = id[0] === 'n'; }
  if (id[0] === 's' || id[0] === 't') { W.car = [CARX(f), CARZ(f), 0.03 * Math.sin(f * 0.11 + 0.5)]; W.truck = [TRX(f), id[0] === 's' ? -150 : TRZ(f), 0.035 * Math.sin(f * 0.18) + 0.02 * Math.sin(f * 0.41)]; W.debris = 0.5; W.debSize = 0.8; }
  if (id === 'u1' || id === 'u2') { const z = BKZ(f), back = f >= 1352; W.bike = [-0.6, z, f * (back ? -0.08 : 0.25), f * (back ? 0.85 : 0.3), Math.PI]; }
  if (id === 'v1') { W.rain = 0.4; W.debris = 0.3; }
  if (id[0] === 'w' || id === 'x1') { W.rain = id === 'w4' ? 0.0 : 0.35; W.panes = id === 'w1' ? 1 : 0.3; W.crack = id === 'w1' ? ramp(f, 1519, 1534) : f > 1544 ? 1 : 0; W.market = id === 'w2' ? ramp(f, 1545, 1572) * 0.7 : id === 'w3' ? 0.7 + 0.3 * ramp(f, 1571, 1600) : id === 'w4' || id === 'x1' ? 1 : 0;
    W.shut = id === 'x1' ? ramp(f, 1636, 1666) : 0; W.noPoles = id === 'x1'; }
  if (id === 'y1' || id === 'y2') { W.rain = id === 'y1' ? 0.8 : 0.5; W.board = id === 'y2' ? Math.min(6, Math.floor(ramp(f, 1712, 1740) * 6.99)) : 6; W.debris = id === 'y1' ? 0.4 : 0; }
  if (S.light === 'room' || S.light === 'room2') { W.shake = id === 'aa' ? 1 : id === 'z3' ? 0.4 : 0.15; W.debris = 0.3; W.debCtr = 13; W.debBox = [16, 6, 10]; W.rain = 0; }
  // suburb props
  W.door = id === 'd1' ? 1.4 : 0; W.limb = f >= 1043 ? E.smooth(ramp(f, 1043, 1062)) : f >= 1030 ? 0.25 * ramp(f, 1030, 1042) : 0; if (f >= 1063) W.limb = 1;
  W.roof = ROOF(f); W.gutter = id === 'r1' ? ramp(f, 1080, 1100) : f > 1100 ? 1 : 0;
  W.patio = id === 'p1' ? ramp(f, 955, 985) : id === 'r3' ? 0.6 + 0.4 * ramp(f, 1151, 1186) : f > 985 ? 1.2 : 0;
  W.tramp = id === 'r3' ? 0 : id === 'y3' ? E.easeIn(ramp(f, 1758, 1790)) : 0; W.trampX = 14; W.trampZ = 6; if (id === 'r3') W.tramp = 0;
  if (id === 'p1') W.bin = ramp(f, 947, 985) * 0.9;
  if (id === 'ab1' || id === 'ab2') { W.after = true; W.limb = 1; W.debris = 0; W.wind = 0.08; W.cloudSpd = 0.05; }
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const umbFX = (k, spin) => (p) => { const g = p.g; g.save(); g.translate(300, 960); g.rotate(spin); g.lineJoin = 'round'; g.lineCap = 'round';
  g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -560); g.stroke(); g.beginPath(); g.arc(-28, -2, 28, 0, Math.PI); g.stroke();
  const inv = k, top = -560, R = 280, sag = lerp(-170, 150, inv);   // inv 0: dome; 1: inside-out cup
  const cols = ['#e8402a', '#f4f2ec']; for (let i = 0; i < 6; i++) { const a0 = -R + i * (2 * R / 6), a1 = a0 + 2 * R / 6; g.fillStyle = cols[i % 2]; g.beginPath(); g.moveTo(0, top + sag * 0.0 - (inv > 0.5 ? 0 : 0));
    g.lineTo(a0, top - sag * (1 - Math.pow(Math.abs(a0) / R, 2)) * -0.0 + (inv - 0.5) * -2 * 0 + lerp(150, -40, inv) * (Math.abs(a0) / R));
    g.quadraticCurveTo((a0 + a1) / 2, top + lerp(170, -90, inv) * (Math.abs((a0 + a1) / 2) / R) + 30 * (1 - inv) + 10 * Math.sin(i * 2 + spin * 9), a1, top + lerp(150, -40, inv) * (Math.abs(a1) / R)); g.closePath(); g.fill(); g.lineWidth = 7; g.stroke(); }
  g.lineWidth = 6; for (let i = 0; i <= 6; i++) { const x = -R + i * (2 * R / 6); g.beginPath(); g.moveTo(0, top + 40); g.lineTo(x, top + lerp(150, -40, inv) * (Math.abs(x) / R)); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(0, top - 6, 12, 0, 7); g.fill(); g.restore(); };
const umbFly = (spin) => (p) => { const g = p.g; g.save(); g.translate(300, 540); g.rotate(spin); g.lineJoin = 'round'; g.lineCap = 'round';
  const R0 = 250, hub = -90, rim = hub - 190, yr = (x) => hub - 190 * Math.pow(Math.min(1, Math.abs(x) / R0), 1.3) + 10 * Math.sin(x * 0.04 + spin * 5);
  g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(0, hub); g.lineTo(0, 230); g.stroke(); g.beginPath(); g.arc(-26, 230, 26, 0, Math.PI); g.stroke();
  const cols = ['#e8402a', '#f4f2ec']; for (let i = 0; i < 6; i++) { const x0 = -R0 + i * R0 / 3, x1 = x0 + R0 / 3; g.fillStyle = cols[i % 2]; g.beginPath(); g.moveTo(x0, yr(x0));
    for (let k = 1; k <= 8; k++) { const x = x0 + (x1 - x0) * k / 8; g.lineTo(x, yr(x)); } for (let k = 8; k >= 0; k--) { const t = k / 8; g.lineTo(x0 + (x1 - x0) * t, rim - Math.sin(t * Math.PI) * 22); } g.closePath(); g.fill(); g.lineWidth = 7; g.stroke(); }
  g.lineWidth = 5; for (let i = 0; i <= 6; i++) { const x = -R0 + i * R0 / 3; g.beginPath(); g.moveTo(0, hub); g.lineTo(x, rim); g.stroke(); } g.restore(); };
const slipFX = (rot) => (p) => { const g = p.g; g.save(); g.translate(300, 600); g.rotate(rot); g.lineJoin = 'round'; g.fillStyle = '#3a7ad0'; g.strokeStyle = INK; g.lineWidth = 14;
  g.beginPath(); g.ellipse(0, 0, 230, 95, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f4f2ec'; g.beginPath(); g.ellipse(-30, -6, 170, 60, 0, 0, 7); g.fill();
  g.fillStyle = '#e86a3a'; g.beginPath(); g.moveTo(60, -80); g.quadraticCurveTo(140, -170, 210, -60); g.lineTo(170, -40); g.quadraticCurveTo(130, -110, 90, -60); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const bagFX = (k, rot, crumple = 0) => (p) => { const g = p.g; g.save(); g.translate(300, 560); g.rotate(rot); g.lineJoin = 'round'; g.lineCap = 'round'; const pf = 1 + 0.18 * k;
  g.fillStyle = '#f6f6f2'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.moveTo(-170 * pf, -150); g.quadraticCurveTo(-200 * pf, 120 * pf, -150 * pf, 230); g.quadraticCurveTo(0, 270 * pf - crumple * 60, 150 * pf, 230);
  g.quadraticCurveTo(200 * pf, 120 * pf, 170 * pf, -150); g.lineTo(90, -150); g.quadraticCurveTo(80, -60, 40, -150); g.lineTo(-40, -150); g.quadraticCurveTo(-80, -60, -90, -150); g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 160, -150); g.quadraticCurveTo(s * 175, -280, s * 70, -270); g.quadraticCurveTo(s * 45, -200, s * 60, -150); g.stroke(); }
  g.strokeStyle = 'rgba(120,120,130,.5)'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-120 + i * 70, -110); g.quadraticCurveTo(-110 + i * 70 + 20 * Math.sin(i + k * 3), 60, -100 + i * 70, 200); g.stroke(); }
  g.fillStyle = '#e8402a'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('THANK', 0, 40); g.fillText('YOU', 0, 110); g.restore(); };
const missileFX = (rot, ph) => (p) => { const g = p.g; g.save(); g.translate(650, 520); g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const y = -170 + i * 42, L = 260 + ((i * 97 + ph * 400) % 280); g.strokeStyle = `rgba(255,255,255,${0.75 - (i % 3) * 0.15})`; g.lineWidth = 14 - (i % 3) * 3; g.beginPath(); g.moveTo(-260, y); g.lineTo(-260 - L, y); g.stroke(); }
  g.translate(0, 0); g.scale(0.85, 0.85); g.translate(-300, -560); bagFX(1, rot, 0.4)(p); g.restore(); };
const bubbleFX = (t1, t2, k) => (p) => { const g = p.g; g.save(); g.translate(650, 470); g.scale(k, k); g.lineJoin = 'round'; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 16;
  g.beginPath(); g.roundRect(-560, -230, 1120, 380, 120); g.fill(); g.stroke(); g.beginPath(); g.moveTo(220, 140); g.lineTo(330, 330); g.lineTo(80, 150); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(90, 120, 230, 30);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = '900 110px Arial Black, Arial'; g.fillText(t1, 0, -70); g.fillText(t2, 0, 70); g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt + (o.tilt || 0), 1), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };

// ---------- actors ----------
const SLIP = '#3a7ad0';
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff';
  const cm = camAt(f), B = camBasis(cm), W = worldAt(f);
  // screen-space wind for scarf / lean: + = blowing toward screen right
  const sw = vd(W.windDir, B.rt) * (W.wind || 0), gust = W.wind > 0.5 ? q((f * 0.035) % 1, 2) : undefined;
  const wx = (o) => ({ wind: q(sw, 1), flap: q((f * 0.9) % 6.28, 1), gust, gustDir: sw >= 0 ? 1 : -1, tilt: q(-sw * 9 + (o.tilt || 0), 1), ...o, tilt: q(-sw * 9 + (o.tilt || 0), 1) });
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, ...ex }));
  const milo = (o, pos, ex = {}) => A(ex.bike ? 'miloBike' : 'milo', 11, wx({ shoes: SLIP, ...o }), pos, { s: HS, ...ex });
  const bare = f >= 288 && f < 1957 ? 1 : undefined;    // right slipper gone after g1
  switch (id) {
    case 'h1': { const k = ramp(f, 14, 22); milo({ expr: f < 16 ? 'happy' : f < 24 ? 'shock' : 'panic', sweat: f > 24, L: 'grocery', R: f < 16 ? 'hang' : 'up', step: f < 18 ? q(((f / 30) * 1.0 / 1.6) % 1, 2) : 0, look: -0.1, lines: f > 18 ? q(f * 0.6, 0) : 0 }, su(5.15, 0.16, mz(f))); break; }
    case 'h2': milo({ expr: 'panic', sweat: true, L: 'grocery', R: 'up', facing: -0.2 }, su(5.15, 0.16, -1.25)); break;
    case 'h3': milo({ expr: f < 78 ? 'terror' : 'panic', sweat: true, lines: q(f * 0.6, 0), L: 'grocery', R: 'cover', facing: 0.1, headTilt: -6 }, su(5.15, 0.16, -1.25)); break;
    case 'd1': { const k = ramp(f, 100, 128); milo({ expr: 'happy', L: 'grocery', R: f < 110 ? 'wave' : 'hang', wv: f * 0.4, step: q((f / 30 / 0.8) % 1, 2), facing: -0.5, blush: true }, su(10.8 - 1.6 * k, 0.3 - 0.14 * k, 1.1)); break; }
    case 'd2': milo({ expr: 'happy', L: 'grocery', R: 'hang', step: q((sec(f, 131) * 1.15 / 1.6) % 1, 2), facing: -0.6, look: -0.2 }, su(5.15, 0.16, mzD(f))); break;
    case 'e1': milo({ expr: f < 176 ? 'happy' : f < 184 ? 'shock' : 'panic', lines: f > 176 && f < 186 ? q(f * 0.6, 0) : 0, sweat: f > 184, L: 'grocery', R: f < 178 ? 'hang' : 'up', step: f < 176 ? q((sec(f, 155) * 0.7 / 1.6) % 1, 2) : 0 }, su(5.15, 0.16, mzE(f))); break;
    case 'e2': milo({ expr: f < 212 ? 'scared' : 'terror', sweat: true, L: 'grocery', R: 'reach', facing: -0.6, look: -0.3, step: q((f / 9) % 1, 2) * 0.5 }, su(5.15, 0.16, -2.7)); break;
    case 'f1': { const inv = q(E.easeOut(ramp(f, 248, 256)), 2); milo({ expr: f < 248 ? 'worried' : 'shock', lines: f > 248 ? q(f * 0.6, 0) : 0, L: 'grocery', R: 'umb', umbInv: inv, umbW: q(f * 0.9 % 6.28, 1), facing: 0.2, look: 0.4 }, su(5.15, 0.16, -3.2)); break; }
    case 'f2': { const k = ramp(f, 259, 275), p = su(5.4 + 1.4 * k, 1.9 + 7.5 * E.easeIn(k) + 1.2 * k, -3.2 + 8 * k * k); milo({ expr: 'shock', lines: q(f * 0.6, 0), L: 'grocery', R: 'reach', lift: 1, facing: 0.3, look: 0.6 }, su(5.15, 0.16, -3.2));
      out.push(FX('uf' + (f % 12), umbFly(q(f * 0.4, 1)), p, 0.75, { face: true, order: 6 })); break; }
    case 'g1': { const k = ramp(f, 285, 299); milo({ expr: 'worried', L: 'grocery', R: 'hang', bare: f >= 288 ? 1 : undefined, shoes: SLIP }, su(5.15, 0.16, -3.2));
      if (f < 288) {} else out.push(FX('sl' + (f % 16), slipFX(q(f * 0.5, 1)), su(5.25 + 0.3 * k, 0.12 + 1.5 * Math.sin(k * 2.6) * (1 - 0.3 * k), -3.2 + 7 * k * k + 1.2 * k), 0.3, { face: true, order: 6 })); break; }
    case 'g2': milo({ expr: f < 308 ? 'shock' : 'squint', L: 'grocery', R: 'hang', bare: 1, look: f < 308 ? 0 : 0.8, headTilt: f < 308 ? 12 : 0 }, su(5.15, 0.16, -3.2)); break;
    case 'i1': { const b = BAG(f); out.push(FX('bg' + (f % 20), bagFX(0.6, q(0.35 * Math.sin(f * 0.3), 2)), vs(b, [0, 0.35, 0]), 0.5, { face: true, order: 6 })); break; }
    case 'i2': { const b = BAG(f), hit = f >= 365; milo({ expr: f < 368 ? 'curious' : 'shock', lines: f > 368 ? q(f * 0.6, 0) : 0, L: 'grocery', R: 'hang', bare, facing: 0.4, look: 0.5 }, su(5.15, 0.16, -7.4));
      out.push(FX('bg' + (hit ? 'h' : f % 20), bagFX(hit ? 0.2 : 0.6, hit ? 0 : q(0.35 * Math.sin(f * 0.3), 2), hit ? 1 : 0), hit ? su(5.95, 2.0, -12.85) : vs(b, [0, 0.35, 0]), 0.5, { face: !hit, over: hit, order: 6 })); break; }
    case 'j1': { const pk = ramp(f, 403, 411); milo({ expr: 'glare', L: 'grocery', R: 'hang', bare, facing: 0.4, look: 0.4 }, su(5.15, 0.16, -7.4));
      out.push(FX('bj' + q(Math.sin(f * 0.8) * 0.06, 2) + q(pk, 1), bagFX(0.3 + 0.7 * pk, q(Math.sin(f * 0.8) * 0.06, 2), 1 - pk), su(5.95, 2.0 + 0.4 * pk, -12.85 + 0.6 * pk), 0.5, { order: 6, face: true, over: true })); break; }
    case 'j2': { const k = ramp(f, 416, 436), duck = E.easeOut(ramp(f, 418, 426)); milo({ expr: f < 420 ? 'shock' : 'terror', sweat: true, lines: q(f * 0.6, 0), L: 'grocery', R: 'cover', crouch: 0.8 * duck, bare, facing: 0.2 }, su(5.15, 0.16, -6.4));
      if (f < 440) out.push(FX('ms' + (f % 10), missileFX(q(0.15 * Math.sin(f * 0.5), 2), q((f * 0.07) % 1, 2)), lerp3(su(5.4, 2.7, -11.8), su(4.9, 2.35, -1.0), E.easeIn(k)), 1.0, { wide: true, face: true, order: 7 })); break; }
    case 'k1': milo({ expr: 'squint', L: 'grocery', R: 'hang', bare }, su(5.15, 0.16, -12.0)); break;
    case 'k2': milo({ expr: f < 512 ? 'smirk' : 'happy', L: 'grocery', R: f < 512 ? 'shrug' : 'thumb', bare, facing: -0.2, look: -0.2 }, su(5.55, 0.16, -12.2)); break;
    case 'l1': milo({ expr: f < 545 ? 'curious' : 'terror', sweat: f > 548, lines: f > 545 ? q(f * 0.6, 0) : 0, L: 'grocery', R: 'hang', bare, skin: f > 548 ? '#e8eef6' : undefined }, su(5.55, 0.16, -12.2)); break;
    case 'm1': milo({ expr: f < 605 ? 'happy' : 'amazed', L: 'hip', R: f < 605 ? 'hang' : 'point', facing: 0.4, look: 0.6 }, fd(0, 0, -1.5)); break;
    case 'm2': break;
    case 'n1': case 'n2': milo({ expr: id === 'n1' ? 'curious' : 'amazed', L: 'hang', R: 'point', facing: -0.4, look: -0.6 }, fd(3.3, 0, -27.5), { s: HS }); break;
    case 'o1': milo({ expr: f < 835 ? 'smirk' : 'worried', L: 'hip', R: f < 835 ? 'thumb' : 'hang', facing: -0.3 }, fd(0, 0, -6.5)); break;
    case 'o2': { const k = E.easeIn(ramp(f, 893, 935)); milo({ expr: f < 893 ? 'worried' : 'terror', sweat: true, lines: q(f * 0.6, 0), L: 'up', R: 'up', wind: -1, gust: q((f * 0.05) % 1, 2), gustDir: -1 }, fd(0, 6 * k, -6.5 - 22 * k), { roll: -0.5 * k }); break; }
    case 'p1': break;
    case 'p2': { const r = 1.35 + 0.1 * Math.sin(f * 0.9), hU = 1.72, P = su(5.95, 1.95, -12.4), xx = va(P, va(vm(B.rt, hU * Math.sin(r)), [0, -hU * Math.cos(r), 0]));
      milo({ expr: f < 1000 ? 'terror' : 'scared', sweat: true, lines: q(f * 0.6, 0), L: 'up', R: 'up', bare, wind: 1.2, kick: f * 0.9, kickAmp: 0.6 }, xx, { roll: r, blob: false }); break; }
    case 'q2': if (f > 1052) milo({ expr: 'shock', lines: q(f * 0.6, 0), L: 'cheek', R: 'cheek', bare, facing: -0.4 }, su(3.0, 0.02, -46.5), { s: HS * 0.95 }); break;
    case 'r3': milo({ expr: f < 1166 ? 'scared' : 'terror', sweat: true, L: 'reach', R: 'cover', crouch: 0.6, bare, facing: -0.2, look: 0.5 }, su(8.4, 0.16, -20.55)); break;
    case 's1': case 's2': { const x = CARX(f), z = CARZ(f), yaw = 0.03 * Math.sin(f * 0.11 + 0.5);
      milo({ expr: id === 's1' ? 'worried' : (f < 1228 ? 'terror' : 'panic'), sweat: true, L: 'reach', R: 'reach', bare: undefined, wind: 0, gust: undefined }, hw(x - 0.38, 0.35, z + 0.22), { s: 0.5, blob: false, shadow: false }); break; }
    case 't1': case 't2': out.push(R(Tn, 'civ3', life(f, 23, { expr: 'stubborn', L: 'reach', R: 'reach', sweat: true }), hw(TRX(f) - 0.5, 0.95, TRZ(f) - 4.3), { s: 0.62, blob: false, shadow: false, tint })); break;
    case 'u1': case 'u2': { const z = BKZ(f), back = f >= 1352, ph = (f * (back ? 0.14 : 0.05)) % 1;
      milo({ expr: f < 1352 ? 'focused' : f < 1395 ? 'shock' : 'terror', sweat: back, lines: f > 1395 ? q(f * 0.6, 0) : 0, L: 'reach', R: 'reach', crouch: 0.35, step: q(ph, 2), facing: 0.7, look: 0.3, bare: undefined, shoes: '#f1efe9' }, ct(-0.6, 0.48, z + 0.05), { bike: true, blob: false }); break; }
    case 'w4': milo({ expr: f < 1612 ? 'scared' : 'terror', sweat: true, L: 'cheek', R: 'cheek', facing: 0.3, look: 0.4, bare: undefined, wind: 0, gust: undefined }, sq(1.0, 0.02, -15.4)); break;
    case 'x1': { const PPL = [['civ1', 2.2, 2.5], ['civ2', 6.2, 2.5], ['roman1', 3.2, 5.0], ['roman2', 5.2, 5.0]];
      PPL.forEach(([w, x, dz], i) => { const z = 6 + dz - 3.4 * sec(f, 1631); A(w, 30 + i, wx({ expr: i % 2 ? 'panic' : 'scared', sweat: true, L: 'run', R: 'run', step: q((f * 0.07 + i * 0.3) % 1, 2) }), sq(x, 0.02, z), { s: 0.82 }); });
      milo({ expr: 'panic', sweat: true, L: 'run', R: 'run', step: q((f * 0.07) % 1, 2), bare: undefined }, sq(4.2, 0.02, 6 - 3.4 * sec(f, 1631))); break; }
    case 'y2': { for (const [w, x, i] of [['civ1', -0.2, 0], ['roman3', 1.0, 2], ['civ4', 2.2, 3], ['mom', 3.4, 4]]) out.push(R(Tn, w, life(f, 40 + i, { L: i % 2 ? 'cheek' : 'hang', R: 'hang' }), ai(x, 0.03, -1.3), { back: true, s: 0.82, tint }));
      milo({ expr: f < 1735 ? 'worried' : 'shock', lines: f > 1735 ? q(f * 0.6, 0) : 0, L: 'hang', R: 'temple', facing: -0.6, look: -0.8, bare: undefined, wind: 0, gust: undefined }, ai(-2.6, 0.03, -4.2)); break; }
    case 'z1': milo({ expr: 'sly', L: 'hang', R: 'hang', facing: 0.4, look: 0.6, bare: undefined, wind: 0, gust: undefined, shoes: '#f1efe9' }, lv(-0.2, 0, -0.6)); A('friend', 21, { expr: 'smirk', L: 'hip', R: 'thumb', facing: -0.2 }, lv(1.1, 0, -0.7), { s: HS }); break;
    case 'z2': case 'z3': { milo({ expr: id === 'z2' ? 'smirk' : 'squint', L: 'cross', R: 'cross', facing: 0.3, look: 0.6, bare: undefined, wind: 0, gust: undefined, shoes: '#f1efe9' }, lv(-0.6, 0, -0.6));
      A('friend', 21, { expr: id === 'z2' ? 'smirk' : 'happy', L: 'hip', R: id === 'z3' ? 'shrug' : 'thumb', facing: id === 'z3' ? 0.3 : -0.2, look: id === 'z3' ? -0.3 : 0, headTilt: id === 'z3' ? 6 : 0 }, lv(1.1, 0, -0.7), { s: HS });
      if (id === 'z3' && f >= 1864) out.push(FX('bb' + pop(f, 1864, 7), bubbleFX("IT'S JUST A", 'LITTLE WINDY!', pop(f, 1864, 7)), lv(0.85, 1.66, -0.45), 0.46, { wide: true, face: true, over: true, order: 8 })); break; }
    case 'aa': { milo({ expr: 'squint', L: 'cross', R: 'cross', facing: 0.4, look: 0.7, bare: undefined, wind: 0, gust: undefined, shoes: '#f1efe9' }, lv(0.0, 0.0, -0.5));
      A('friend', 21, { expr: f < 1930 ? 'terror' : 'scared', sweat: true, lines: q(f * 0.6, 0), L: 'cheek', R: 'cheek', facing: -0.2, look: 0.6, tilt: 3 * Math.sin(f * 1.3) }, lv(1.1, 0.05, -2.45), { s: HS, blob: false, shadow: false }); break; }
    case 'ab1': milo({ expr: 'curious', L: 'grocery', R: 'hang', facing: -0.4, look: -0.5, bare: undefined }, su(5.15, 0.16, mzEnd(f))); break;
    case 'ab2': { const z = mzEnd(f); milo({ expr: f < 2045 ? 'worried' : 'curious', L: 'grocery', R: 'hang', step: q(((2072 - f) / 30 / 1.6) % 1, 2), look: f < 2045 ? 0.5 * Math.sin(f * 0.08) : -0.1, bare: undefined, ...(f >= 2050 ? { expr: 'happy' } : {}) }, su(5.15, 0.16, z)); break; }
  }
  return out; };
export const fxAt = () => [];
