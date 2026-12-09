// Ants -- "what if ants became as big as humans". voice at 1.2x, 69.55 s, 30 fps. 20 scenes from the user's direction, ~47 setups.
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { SUB, KIT, CX, MAC, LAB } from './places.js';
export const FPS = 30, DECK = 0;
export const CUTS = [[1.96, 2.34], [5.22, 5.34], [7.8, 7.96], [11.74, 11.98], [19.24, 19.5], [24.68, 24.76], [28.92, 28.98], [33.52, 33.72], [37.84, 37.98], [41.72, 41.92], [44.36, 44.46], [47.36, 47.44], [51.02, 51.26], [59.0, 59.1], [61.42, 61.62]], SPD = 1.05; // old-timeline seconds removed (pauses at cuts), then everything plays 1.05x
const OLD_END = 2087;
export const toOld = (fn) => { let o = fn / 30 * SPD; for (const [a, b] of CUTS) if (o >= a) o += b - a; return o * 30; };
export const toNew = (fo) => { let o = fo / 30, r = 0; for (const [a, b] of CUTS) { if (o >= b) r += b - a; else if (o > a) r += o - a; } return (o - r) / SPD * 30; };
export const TOTAL = Math.floor(toNew(OLD_END - 1)) + 1;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const su = off(SUB), ki = off(KIT), cq = off(CX), mc = off(MAC), lb = off(LAB);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const sec = (f, f0) => Math.max(0, (f - f0) / 30);
const LOT = (f) => ({ cx: -31 + 1.05 * sec(f, 528), kx: -25 + 1.0 * sec(f, 528) });   // lifted car / container x (CX local)
const CAR_TEAM = [[-1.05, 0.45], [1.0, 0.45], [-0.75, -0.45], [1.25, -0.45]], BOX_TEAM = [[-2.1, 0.62], [0.0, 0.62], [2.1, 0.62], [-1.6, -0.62], [0.6, -0.62], [2.6, -0.62]];

// [id, a, b, light]
const T = [
  ['a1', 0, 45, 'subDay'], ['a2', 46, 69, 'subDay'], ['a3', 70, 117, 'subDay'], ['a4', 118, 159, 'subDay'],
  ['b1', 160, 204, 'kitDay'], ['b2', 205, 238, 'kitDay'],
  ['c1', 239, 295, 'subDay2'], ['c2', 296, 329, 'subDay2'], ['c3', 330, 358, 'subDay2'],
  ['d1', 359, 397, 'subNoon'], ['d2', 398, 425, 'subNoon'], ['d3', 426, 439, 'subNoon'],
  ['e1', 440, 469, 'city'], ['e2', 470, 496, 'city'], ['f1', 497, 527, 'city2'], ['g1', 528, 551, 'lot'], ['g2', 552, 584, 'lot'],
  ['h1', 585, 645, 'macro'], ['h2', 646, 714, 'macro2'],
  ['i1', 715, 742, 'macro2'], ['i2', 743, 805, 'lab'], ['i3', 806, 868, 'lab'],
  ['j1', 869, 913, 'lab'], ['j2', 914, 1011, 'labScreen'],
  ['k1', 1012, 1074, 'labRed'], ['k2', 1075, 1138, 'labRed'],
  ['l1', 1139, 1206, 'lab'], ['l2', 1207, 1257, 'lab'],
  ['m1', 1258, 1333, 'labWarm'], ['m2', 1334, 1379, 'forest'], ['m3', 1380, 1422, 'forest'],
  ['n1', 1423, 1469, 'yard'], ['n2', 1470, 1487, 'yard'],
  ['o1', 1488, 1517, 'trash'], ['o2', 1518, 1537, 'trash'],
  ['p1', 1538, 1579, 'sunset'], ['p2', 1580, 1639, 'sunset'], ['p3', 1640, 1698, 'sunset2'],
  ['q1', 1699, 1739, 'dusk'], ['q2', 1740, 1772, 'dusk'],
  ['r1', 1773, 1814, 'evening'], ['r2', 1815, 1848, 'evening'],
  ['s1', 1849, 1914, 'late'], ['s2', 1915, 1973, 'late'],
  ['t1', 1974, 2029, 'night'], ['t3', 2030, 2049, 'night'], ['t2', 2050, 2086, 'night'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
const shotAt_ = (f) => f < 0 ? SHOTS[0] : SHOTS.find((x) => f >= x.a && f < x.b + 1) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false };
const SUBD = { az: 210, el: 40, sky: '#d4e4ff', ground: '#8a9a70', hemi: 1.2, sun: '#fff0d4', sunI: 2.0, fog: '#d4e4f6', fogNear: 70, fogFar: 460, skyTop: '#3f86e0', skyHor: '#dcecff', sat: 1.12, vig: 0.2, shadowExt: 30, candles: false, bloom: 0.8 };
const LABL = { ...IN, candles: false, az: 80, el: 68, sky: '#6a8ac8', ground: '#0a1020', hemi: 0.8, sun: '#e8f0ff', sunI: 2.3, fog: '#0a1224', fogNear: 25, fogFar: 80, skyTop: '#08101e', skyHor: '#0e1a30', sat: 1.15, vig: 0.34, shadowExt: 9, bloom: 1.4 };
export const LIGHTS = {
  subDay: { ...SUBD }, subDay2: { ...SUBD, az: 200, el: 34, sun: '#ffe8c8', gain: '#fffaf2' }, subNoon: { ...SUBD, az: 160, el: 55, sunI: 2.1, sat: 1.1 },
  kitDay: { ...IN, candles: false, az: -90, el: 30, sky: '#fff2de', ground: '#b89870', hemi: 1.3, sun: '#ffd89a', sunI: 2.6, fog: '#f6ecd8', fogNear: 40, fogFar: 260, skyTop: '#6aa6f0', skyHor: '#ffe6c4', sat: 1.12, vig: 0.22, shadowExt: 9, bloom: 1.0 },
  city: { az: 130, el: 42, sky: '#cfe0ff', ground: '#8a8478', hemi: 1.25, sun: '#fff2d8', sunI: 1.8, fog: '#c8d8f0', fogNear: 60, fogFar: 600, skyTop: '#3a7ad8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.18, shadowExt: 45, candles: false, bloom: 0.8 },
  city2: { az: 165, el: 48, sky: '#cfe0ff', ground: '#8a8478', hemi: 1.25, sun: '#fff2d8', sunI: 1.9, fog: '#c8d8f0', fogNear: 60, fogFar: 600, skyTop: '#3a7ad8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.2, shadowExt: 30, candles: false, bloom: 0.8 },
  lot: { az: 210, el: 34, sky: '#d8e4f8', ground: '#8a8478', hemi: 1.2, sun: '#ffe6c4', sunI: 2.0, fog: '#d8dce8', fogNear: 50, fogFar: 500, skyTop: '#4a86d8', skyHor: '#f0e8dc', sat: 1.14, vig: 0.22, shadowExt: 30, candles: false, bloom: 0.9, gain: '#fff8ee' },
  macro: { az: 220, el: 22, sky: '#e8f4d8', ground: '#7a5a3a', hemi: 1.15, sun: '#ffe0a8', sunI: 2.4, fog: '#cfe2b8', fogNear: 12, fogFar: 140, skyTop: '#8ac0e8', skyHor: '#f0f4d8', sat: 1.22, vig: 0.28, shadowExt: 10, candles: false, bloom: 1.3, gain: '#fff8ea' },
  macro2: { az: 160, el: 26, sky: '#e8f4d8', ground: '#7a5a3a', hemi: 1.1, sun: '#ffd898', sunI: 2.5, fog: '#d8e4b8', fogNear: 12, fogFar: 140, skyTop: '#8ac0e8', skyHor: '#f6f0d0', sat: 1.22, vig: 0.3, shadowExt: 10, candles: false, bloom: 1.4, gain: '#fff6e4' },
  lab: { ...LABL }, labScreen: { ...LABL, hemi: 0.6, sunI: 1.6 }, labRed: { ...LABL, sun: '#ffd8d0', gain: '#ffeee8', sat: 1.18 }, labWarm: { ...LABL, sun: '#fff0d8', hemi: 0.95, gain: '#fff6ea' },
  forest: { az: 250, el: 30, sky: '#d8ecd0', ground: '#5a5038', hemi: 1.05, sun: '#ffe8c0', sunI: 2.0, fog: '#b0c8a8', fogNear: 30, fogFar: 240, skyTop: '#5a98d8', skyHor: '#d8e8d0', sat: 1.14, vig: 0.26, shadowExt: 40, candles: false, bloom: 1.0 },
  yard: { az: -90, el: 32, sky: '#dfe8ff', ground: '#8a9a70', hemi: 1.2, sun: '#ffe6c0', sunI: 2.1, fog: '#d8e4f0', fogNear: 50, fogFar: 300, skyTop: '#4a8ae0', skyHor: '#e8eef8', sat: 1.14, vig: 0.22, shadowExt: 26, candles: false, bloom: 0.9 },
  trash: { ...SUBD, az: 240, el: 24, sun: '#ffdca8', sunI: 2.2, gain: '#fff4e4', sat: 1.16 },
  sunset: { az: 195, el: 7, sky: '#ffc8a0', ground: '#6a5a50', hemi: 1.0, sun: '#ff9a50', sunI: 2.3, fog: '#f0a880', fogNear: 60, fogFar: 380, skyTop: '#5a6ab8', skyHor: '#ffb070', sunDisc: '#ffd090', sunSize: 0.02, sat: 1.2, vig: 0.28, shadowExt: 36, bloom: 1.4, gain: '#fff0e0', lampsOn: true, candles: true },
  sunset2: { az: 195, el: 4, sky: '#ffb890', ground: '#5a4a48', hemi: 0.95, sun: '#ff8a40', sunI: 2.1, fog: '#e89870', fogNear: 60, fogFar: 360, skyTop: '#4a5aa8', skyHor: '#ff9a60', sat: 1.22, vig: 0.32, shadowExt: 20, bloom: 1.5, gain: '#ffeedd', lampsOn: true, candles: true },
  dusk: { az: 190, el: 2, sky: '#7080b8', ground: '#30303c', hemi: 0.9, sun: '#ff8a6a', sunI: 0.8, fog: '#4a5478', fogNear: 40, fogFar: 260, skyTop: '#1e2a5a', skyHor: '#e08a7a', sat: 1.1, vig: 0.34, shadowExt: 30, bloom: 1.5, lampsOn: true, gain: '#e8eaff', candles: true },
  evening: { az: -90, el: 10, sky: '#ffd8b0', ground: '#5a4a40', hemi: 1.0, sun: '#ffb060', sunI: 2.4, fog: '#e8b088', fogNear: 60, fogFar: 380, skyTop: '#4a6ab8', skyHor: '#ffc080', sat: 1.18, vig: 0.28, shadowExt: 40, bloom: 1.3, gain: '#fff2e4', candles: false },
  late: { az: -90, el: 6, sky: '#ffc8a8', ground: '#4a3a38', hemi: 0.95, sun: '#ff9a48', sunI: 2.5, fog: '#e8a080', fogNear: 60, fogFar: 340, skyTop: '#3a4a98', skyHor: '#f08a60', sat: 1.2, vig: 0.32, shadowExt: 40, bloom: 0.9, gain: '#fff0e0', candles: false },
  night: { ...IN, az: 30, el: 62, sky: '#ffd8b0', ground: '#3a2a22', hemi: 0.95, sun: '#ffc888', sunI: 1.5, fog: '#1a1428', fogNear: 20, fogFar: 80, skyTop: '#050a18', skyHor: '#101c38', sat: 1.12, vig: 0.4, shadowExt: 8, bloom: 1.3, gain: '#fff4ea', candles: true },
  black: { ...IN, az: -90, el: 32, sky: '#000000', ground: '#000000', hemi: 0, sun: '#000000', sunI: 0, fog: '#000000', fogNear: 1, fogFar: 2, skyTop: '#000000', skyHor: '#000000', sat: 1, vig: 0, shadowExt: 8, bloom: 0, gain: '#000000', candles: false },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- swarm paths ----------
const pathLen = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + vl(vs(P[i], P[i - 1]))); return L; };
const pathAt = (P, Ls, s) => { s = clamp(s, 0, Ls[Ls.length - 1]); let i = 0; while (i < P.length - 2 && Ls[i + 1] < s) i++; const t = (s - Ls[i]) / ((Ls[i + 1] - Ls[i]) || 1); return { p: lerp3(P[i], P[i + 1], t), d: vn(vs(P[i + 1], P[i])) }; };
// o: n, gap, speed, t (s), lat (lateral spread m), v ('side'|'top'|'front'|'back'), s (scale), y (fixed y), loop, cell(i)->cell, stride
const march = (P, o) => { const Ls = pathLen(P), L = Ls[Ls.length - 1], out = [];
  for (let i = 0; i < o.n; i++) { let sp = o.loop !== false ? (((i * o.gap + o.speed * o.t + (o.s0 || 0)) % L) + L) % L : o.speed * o.t - i * o.gap + (o.s0 || 0); if (sp < 0 || sp > L) continue;
    const { p, d } = pathAt(P, Ls, sp), h = hash(i + (o.seed || 0)), side = [-d[2], 0, d[0]], lat = (h - 0.5) * (o.lat || 0), pos = va(p, vm(side, lat));
    out.push({ p: [pos[0], o.y ?? p[1], pos[2]], d, v: o.v || 'side', ph: (sp / (o.stride || 0.42) + h) % 1, s: (o.s || 1) * (0.9 + 0.2 * hash(i + 77)), c: o.cell ? o.cell(i, sp) : undefined, tint: o.tint, n: o.n_, g: o.g }); }
  return out; };
// grid of ants advancing as a block (rows x cols), heading dir; front = distance travelled
const block = (o) => { const out = []; for (let r = 0; r < o.rows; r++) for (let c = 0; c < o.cols; c++) { const k = r * o.cols + c, j = hash(k + 3) - 0.5, j2 = hash(k + 9) - 0.5;
    const x = o.x0 + c * o.dx + j * o.jit, z = o.front - r * o.dz + j2 * o.jit * 0.8; out.push({ p: su(x, o.y, z), d: o.d || [0, 0, 1], v: o.v, ph: (z / 0.42 + hash(k)) % 1, s: (o.s || 1) * (0.9 + 0.2 * hash(k + 5)), c: o.cell ? o.cell(k) : undefined, tint: o.tint, n: o.n_, g: o.g }); } return out; };

// ---------- cameras ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85;
const a1Z = (f) => -13.4 + 1.1 * sec(f, 0);
const TS = 0.04, TK = TS / 1.22;   // tiny kitchen ant scale; TK maps the frame-0 framing (giant ant s 1.22) onto it
const TA = (f) => ki(0.2, 0.0, -1.25 + 1.1 * TK * (f - 2086) / 30);   // ends at the same gait phase as frame 0
const c2Z = (f) => -4.8 + 1.0 * sec(f, 296), c3Z = (f) => -3.7 + 1.0 * sec(f, 330);
const C = {
  a1: [K(0, su(-0.5, 0.17, -10.2), su(1.1, 0.28, -12.4), 50), K(45, su(-0.95, 0.32, -10.0), su(1.1, 1.38, -11.5), 56)],
  a2: [K(46, su(7.1, 0.42, -3.4), su(3.3, 1.75, -10.3), 62), K(72, su(6.9, 0.4, -4.0), su(3.2, 1.85, -10.3), 60, 'linear')],
  a3: [K(73, su(5.62, 1.32, -5.85), su(5.15, 1.38, -7.9), 40), K(117, su(5.6, 1.32, -6.05), su(5.15, 1.4, -7.9), 38, 'linear')],
  a4: [K(118, su(5.9, 0.75, -8.0), su(3.0, 1.2, -10.3), 52), K(126, su(4.6, 1.05, -9.2), su(3.0, 1.22, -10.3), 42, 'easeOut'), K(162, su(4.5, 1.06, -9.28), su(3.0, 1.2, -10.3), 40, 'linear')],
  b1: [K(163, ki(-6.5, 0.45, -0.75), ki(0.3, 1.15, -2.05), 58), K(204, ki(-6.1, 0.5, -0.8), ki(0.3, 1.2, -2.05), 56, 'linear')],
  b2: [K(205, ki(-0.78, 1.73, -1.66), ki(0.45, 1.68, -1.9), 42), K(241, ki(-0.7, 1.74, -1.7), ki(0.45, 1.69, -1.9), 40, 'linear')],
  c1: [K(242, su(1.4, 1.3, 7.8), su(9.0, 1.35, 0.4), 50), K(295, su(2.6, 1.22, 5.6), su(7.0, 1.25, 0.8), 46, 'linear')],
  c2: [K(296, su(7.95, 1.95, 2.05), su(0.6, 0.9, -3.6), 50), K(329, su(7.85, 1.92, 1.95), su(0.6, 0.95, -3.0), 48, 'linear')],
  d1: [K(362, su(6.4, 1.05, 30.3), su(4.4, 0.95, 25.6), 44), K(397, su(6.25, 1.05, 29.9), su(4.4, 0.95, 25.6), 42, 'linear')],
  d2: [K(398, su(6.25, 1.05, 29.9), su(4.4, 0.95, 25.6), 42), K(408, su(5.4, 1.95, 30.6), su(-5.0, 0.9, 16.5), 50, 'easeOut'), K(425, su(5.6, 2.15, 31.4), su(-4.0, 0.9, 16.0), 54, 'smooth')],
  d3: [K(426, su(5.9, 1.2, 27.6), su(4.75, 1.1, 25.6), 46), K(430, su(5.5, 1.18, 26.9), su(4.75, 1.1, 25.6), 40, 'easeOut'), K(439, su(5.45, 1.18, 26.8), su(4.75, 1.1, 25.6), 38, 'linear')],
  e1: [K(440, cq(9, 46, 15), cq(0, 0, -1), 52), K(469, cq(4, 42, 17), cq(0, 0, 0), 50, 'linear')],
  e2: [K(470, cq(10.6, 0.75, 12.6), cq(1.5, 1.5, 0.4), 56), K(496, cq(10.2, 0.8, 11.4), cq(1.0, 1.6, 0.2), 54, 'linear')],
  f1: [K(497, cq(-4.0, 2.0, -12.6), cq(8, 7.5, -14.0), 58), K(527, cq(2.2, 11.2, -13.3), cq(8, 12.1, -14.0), 50, 'smooth')],
  g2: [K(552, cq(-10.5, 2.3, 11.0), cq(-26.5, 1.5, 26.5), 56), K(587, cq(-11.0, 2.2, 11.6), cq(-25.8, 1.5, 26.5), 54, 'linear')],
  h1: [K(588, mc(-2.7, 0.42, 2.3), mc(-1.2, 0.52, -1.0), 40), K(645, mc(-0.3, 0.4, 2.1), mc(0.7, 0.5, -1.0), 38, 'linear')],
  h2: [K(646, mc(-1.3, 0.3, 2.7), mc(1.0, 0.48, 0.4), 40), K(714, mc(-0.9, 0.34, 2.3), mc(0.4, 0.5, 0.4), 38, 'linear')],
  i1: [K(715, mc(0.8, 1.1, 0.2), mc(0.8, 0.55, -3.2), 40), K(727, mc(0.8, 1.08, 0.0), mc(0.8, 0.55, -3.2), 40, 'linear'), K(733, mc(0.8, 0.78, -1.75), mc(0.8, 0.58, -3.2), 36, 'easeOut'), K(745, mc(0.8, 0.77, -1.85), mc(0.8, 0.58, -3.2), 35, 'linear')],
  i2: [K(746, lb(2.07, 0.305, -1.93), lb(2.0, 0.286, -2.0), 42), K(762, lb(1.8, 1.32, 4.8), lb(1.0, 1.0, -1.8), 56, 'easeIn'), K(805, lb(1.5, 1.3, 4.6), lb(0.8, 1.0, -1.6), 56, 'smooth')],
  i3: [K(806, lb(1.5, 0.62, 2.6), lb(1.9, 0.78, -2.0), 46), K(871, lb(1.2, 0.56, 2.2), lb(1.9, 0.7, -2.0), 44, 'linear')],
  j1: [K(872, lb(1.75, 1.42, 3.0), lb(1.85, 0.86, -1.0), 54), K(913, lb(1.7, 1.38, 2.75), lb(1.85, 0.84, -1.1), 52, 'linear')],
  j2: [K(914, lb(0, 2.6, -0.8), lb(0, 2.6, -6.5), 58), K(1014, lb(0, 2.6, -1.3), lb(0, 2.6, -6.5), 56, 'linear')],
  k1: [K(1015, lb(2.75, 0.42, -0.25), lb(2.25, 0.68, -2.0), 42), K(1074, lb(2.4, 0.4, -0.55), lb(2.15, 0.62, -2.0), 40, 'linear')],
  k2: [K(1075, lb(-1.7, 1.45, 2.7), lb(0.8, 0.75, -1.4), 54), K(1141, lb(-1.35, 1.35, 2.35), lb(0.8, 0.7, -1.4), 52, 'linear')],
  l1: [K(1142, lb(2.0, 1.0, 1.7), lb(2.0, 0.8, -2.0), 52), K(1199, lb(2.0, 0.98, 1.4), lb(2.0, 0.8, -2.0), 50, 'linear')],
  l2: [K(1207, lb(0.7, 0.75, -0.3), lb(1.2, 0.68, -2.0), 44), K(1260, lb(3.1, 0.92, -0.35), lb(2.85, 0.85, -2.0), 44, 'smooth')],
  m1: [K(1261, lb(1.0, 1.5, 3.7), lb(1.2, 1.0, -1.5), 54), K(1334, lb(1.1, 1.45, 3.3), lb(1.2, 1.0, -1.5), 52, 'linear')],
  m2: [K(1335, su(2.4, 0.42, -163.5), su(0, 1.4, -178), 56), K(1379, su(2.1, 0.5, -164.0), su(0, 1.5, -178), 54, 'linear')],
  m3: [K(1380, su(2.1, 0.5, -164.0), su(0, 1.5, -178), 54), K(1400, su(2.4, 8, -163), su(0, 1, -178), 56, 'easeIn'), K(1425, su(3, 30, -152), su(0, 0, -174), 54, 'easeOut')],
  n1: [K(1426, ki(-2.2, 1.5, -17.5), ki(0, 1.35, -6), 52), K(1469, ki(-1.6, 1.55, -15.8), ki(0, 1.45, -5), 50, 'linear')],
  n2: [K(1470, ki(0.42, 1.42, -5.7), ki(0.4, 1.3, -3.05), 36), K(1487, ki(0.42, 1.4, -5.3), ki(0.4, 1.3, -3.05), 32, 'linear')],
  o1: [K(1488, su(2.5, 0.38, 15.3), su(4.4, 0.65, 10.1), 50), K(1517, su(4.1, 0.45, 14.7), su(5.0, 0.8, 10.1), 48, 'linear')],
  o2: [K(1518, su(5.25, 1.25, 15.5), su(8.1, 1.22, 14.2), 42), K(1540, su(5.4, 1.25, 15.3), su(8.1, 1.22, 14.2), 40, 'linear')],
  p1: [K(1541, su(-1.8, 1.4, 9.2), su(12.0, 2.7, -0.6), 50), K(1579, su(-0.8, 1.55, 7.8), su(12.0, 2.9, -0.6), 48, 'linear')],
  p2: [K(1580, su(5.0, 1.35, 0.9), su(10.6, 1.75, -1.5), 58), K(1639, su(5.5, 1.4, 0.6), su(10.6, 1.8, -1.5), 54, 'linear')],
  p3: [K(1640, su(8.75, 1.9, -2.7), su(10.9, 1.75, -2.7), 42), K(1698, su(9.1, 1.88, -2.7), su(10.9, 1.75, -2.7), 38, 'linear')],
  q2: [K(1740, su(1.6, 2.0, -31.6), su(-1.6, 0.9, -23.5), 42), K(1775, su(1.5, 1.95, -31.2), su(-1.6, 0.9, -23.5), 40, 'linear')],
  r2: [K(1815, su(-9, 24, 12), su(2, 0, -10), 52), K(1851, su(-8, 26, 13.5), su(2, 0, -9), 50, 'linear')],
  s1: [K(1852, su(4.2, 1.0, -108.5), su(-0.6, 1.6, -150), 50), K(1914, su(3.5, 0.95, -110.8), su(-0.6, 1.6, -150), 48, 'linear')],
  s2: [K(1915, su(1.62, 1.5, -121.6), su(1.5, 1.36, -118), 46), K(1960, su(1.56, 1.42, -119.5), su(1.5, 1.36, -118), 32, 'smooth'), K(1973, su(1.55, 1.42, -119.35), su(1.5, 1.36, -118), 30, 'linear')],
  t1: [K(1974, ki(-1.3, 1.25, 0.7), ki(0.35, 1.05, -1.8), 52), K(2029, ki(-1.1, 1.2, 0.45), ki(0.35, 1.05, -1.8), 50, 'linear')],
  t2: [],
  t3: [K(2030, ki(-0.78, 1.73, -1.66), ki(0.45, 1.7, -1.9), 42), K(2049, ki(-0.62, 1.74, -1.69), ki(0.45, 1.7, -1.9), 38, 'linear')],
  bk: [K(2086, ki(0.42, 2.17, -2.78), ki(0.4, 2.14, -3.5), 34), K(2093, ki(0.42, 2.17, -2.78), ki(0.4, 2.14, -3.5), 34)],
};
const KICKS = [{ f: 0, a: 0.03 }, { f: 860, a: 0.04 }, { f: 1067, a: 0.03 }, { f: 1112, a: 0.05 }, { f: 1438, a: 0.03 }, { f: 1500, a: 0.02 }, { f: 1582, a: 0.02 }, { f: 1677, a: 0.02 }, { f: 1971, a: 0.04 }];
const WHIPS = [{ f: 118, s: 1 }, { f: 160, s: -1 }, { f: 440, s: 1 }, { f: 585, s: -1 }, { f: 743, s: 1 }, { f: 1334, s: -1 }, { f: 1488, s: 1 }, { f: 1849, s: -1 }, { f: 1974, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const camAt_ = (f) => { const S = shotAt_(f); let cm;
  if (S.id === 'c3') { const z = c3Z(f), k = E.easeOut(clamp((f - 346) / 6)); cm = { pos: su(-3.0 + 1.2 * k, 0.42 + 0.25 * k, z - 0.3 + 0.2 * k), look: su(0.6, 0.85 + 0.2 * k, z + 0.25 + 0.35 * k), fov: 54 - 14 * k }; }
  else if (S.id === 'g1') { const x = LOT(f).cx, k = E.smooth((f - 528) / 24); cm = { pos: cq(x + 3.3 - 0.4 * k, 0.45, 26.6 - 0.3 * k), look: cq(x + 1.2, 1.25 + 0.15 * k, 23.7), fov: 52 }; }
  else if (S.id === 'q1') { const a = 0.45 + 0.6 * E.smooth((f - 1699) / 40), R = 6.6, c0 = su(0.3, 0.95, -46); cm = { pos: [c0[0] + R * Math.sin(a), c0[1] + 0.35, c0[2] + R * Math.cos(a)], look: c0, fov: 50 }; }
  else if (S.id === 't2') { const u = E.smooth(clamp((f - 2050) / 36)), A0 = TA(f), C0 = [-1.6, 0.15, 3.2], L0 = [-0.0, 0.26 - 0.02, 1.0 + 1.1 * 0], C1 = [-1.0, 0.55, 2.6];   // frame-0 offsets (a1 key 0) scaled to the tiny ant
      const c = lerp3(C1, C0, u); cm = { pos: va(A0, vm(c, TK)), look: va(A0, vm([0, 0.26, 1.0], TK)), fov: 50 }; }
    else if (S.id === 'r1') { const z = -40 + 1.2 * sec(f, 1776); cm = { pos: su(0.4, 0.55, z), look: su(0, 1.1, z - 12), fov: 56 }; }
  else cm = camFromKeys(C[S.id], f, { kicks: KICKS });
  if (['c3', 'g1', 'q1', 'r1'].includes(S.id)) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (S.id === 'r1') { cm.pos = va(cm.pos, [0, 0.02 * Math.sin(f * 0.8), 0]); cm.roll += 0.5 * Math.sin(f * 0.27); }
  if (S.id === 'i2' && f < 762) cm.near = 0.004 + 0.2 * clamp((f - 750) / 12);
  if (S.id === 't2') cm.near = 0.002;
  if (S.id === 'i2' && f >= 765 && f < 771) cm.flash = 0.3 * (1 - (f - 765) / 6);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)), rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); return { fw, rt, up }; };

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dofAt_ = (f) => { const S = shotAt_(f), Cm = camAt_(f); const fo = (p, kk = 7) => ({ focus: dist(Cm.pos, p), cinf: kk });
  switch (S.id) {
    case 'a1': return fo(su(1.1, 0.6, a1Z(f)), 6); case 'a3': return fo(su(5.3, 1.45, -7.9), 7); case 'a4': return fo(su(3.4, 1.25, -10.3), 6);
    case 'b2': return fo(ki(0.45, 1.75, -1.9), 7); case 'c2': return fo(su(0.6, 1.0, c2Z(f)), 4); case 'c3': return fo(su(0.6, 0.8, c3Z(f)), 4);
    case 'd1': return fo(su(4.75, 1.0, 25.6), 5); case 'd3': return fo(su(4.75, 1.1, 25.6), 7); case 'f1': return fo(cq(7.7, 12, -14), 4); case 'e2': return fo(cq(7.0, 1.3, 9.0), 4);
    case 'g1': return fo(cq(LOT(f).cx + 1.6, 0.85, 23.95), 6); case 'g2': return fo(cq(-15.9, 1.0, 17.6), 3);
    case 'h1': return fo(mc(-2.2 + 3.0 * sec(f, 588) / 1.93, 0.4, -1.0), 10); case 'h2': return fo(mc(1.7 - 1.6 * sec(f, 646) / 2.3, 0.4, 0.4), 10); case 'i1': return fo(mc(0.8, 0.6, -3.2), 10);
    case 'i2': return f < 762 ? { focus: dist(Cm.pos, lb(2.0, 0.29, -2.0)), cinf: 10, near: 0.4 } : { focus: 10, cinf: 0 };
    case 'i3': return fo(lb(1.9, 0.7, -2.0), 5); case 'j1': return f < 892 ? fo(lb(1.75, 0.98, 0.7), 7) : fo(lb(2.0, 0.8, -2.0), 7);
    case 'k1': return fo(lb(2.25, 0.7, -2.0), 8); case 'l2': return fo(lb(2.0, 0.8, -2.0), 5);
    case 'm2': return fo(su(0.9, 0.7, -166), 5); case 'n2': return fo(ki(0.45, 1.3, -3.05), 6); case 'o1': return fo(su(4.6, 0.7, 10.1), 5); case 'o2': return fo(su(8.1, 1.25, 14.2), 6);
    case 'p3': return fo(su(11.25, 1.6, -2.7), 6); case 'q2': return fo(su(-0.4, 0.3, -27.0), 6); case 's2': return fo(su(1.5, 1.45, -118), 7);
    case 't2': return { focus: dist(Cm.pos, va(TA(f), [0, 0.6 * TK, 0])), cinf: 6 }; case 't3': return fo(ki(0.45, 1.75, -1.9), 7);
  }
  return { focus: 10, cinf: 0 }; };

// ---------- world state ----------
const sideCells = (i) => i % 4; // cell chosen by gait in swarmUpdate when undefined
const worldAt_ = (f) => { const S = shotAt_(f), W = {}, id = S.id, t = f / 30;
  W.fence = 0; W.hypo = false;
  const SW = []; const push = (l) => { for (const a of l) SW.push(a); };
  // ---- suburb swarms ----
  if (id === 'd2') { push(march([su(-1.5, 0.02, -20), su(-1.0, 0.02, 12)], { n: 6, gap: 4.5, speed: 1.4, t: sec(f, 398) + 6, lat: 1.2, s: 1.0, loop: false, seed: 4 })); }
  if (id === 'c3' || id === 'c2') { /* lone ant only */ }
  if (id === 'r1') { const zc = -40 + 1.2 * sec(f, 1776), front = zc - 6.5; push(block({ rows: 12, cols: 5, x0: -3.2, dx: 1.6, dz: 2.4, front, y: 0.02, v: 'front', s: 1.0, jit: 0.35, cell: (k) => 12 + ((k + Math.floor(f / 4)) % 2) }));
    push(block({ rows: 10, cols: 1, x0: 5.2, dx: 0, dz: 2.6, front: front - 1.0, y: 0.16, v: 'front', s: 0.95, jit: 0.3, cell: (k) => 12 + ((k + Math.floor(f / 4)) % 2) })); push(block({ rows: 10, cols: 1, x0: -5.2, dx: 0, dz: 2.6, front: front - 1.4, y: 0.16, v: 'front', s: 0.95, jit: 0.3, cell: (k) => 12 + ((k + 1 + Math.floor(f / 4)) % 2) })); }
  if (id === 'r2') { const front = -2 + 1.4 * sec(f, 1815); push(block({ rows: 16, cols: 6, x0: -4.0, dx: 1.6, dz: 2.3, front, y: 0.05, v: 'top', s: 0.8, jit: 0.35, n_: [0, 1, 0], cell: (k) => 8 + ((k + Math.floor(f / 3)) % 4) }));
    for (const [x0, y] of [[5.1, 0.19], [-5.2, 0.19], [9.0, 0.18], [-8.5, 0.18], [12.0, 0.18], [-11.5, 0.18]]) push(block({ rows: 14, cols: 1, x0, dx: 0, dz: 2.5, front: front - 2 - Math.abs(x0) * 0.4, y, v: 'top', s: 0.78, jit: 0.4, n_: [0, 1, 0], cell: (k) => 8 + ((k + 2 + Math.floor(f / 3)) % 4) }));
    for (const a of SW) a.d = [0, 0, 1]; }
  if (id === 'm2' || id === 'm3') { const top = id === 'm3' && f >= 1398; const M0 = su(0, 0, -178);
    for (let h = 0; h < 5; h++) { const a = h * 1.26 + 0.4, hp = va(M0, [Math.cos(a) * 6.9, 1.4, Math.sin(a) * 6.9]), out = va(M0, [Math.cos(a) * 9.4, 0.15, Math.sin(a) * 9.4]);
      const P = [hp, out, va(M0, [Math.cos(a) * 9.4 * 0.4 + (h - 2) * 0.9, 0.15, 14]), su((h - 2) * 1.1, 0.15, -146), su((h - 2) * 1.6, 0.17, -128)];
      push(march(P, { n: 14, gap: 3.0, speed: 1.6, t: t, lat: 0.5, s: top ? 0.7 : 0.75, v: top ? 'top' : 'side', seed: h * 20, n_: [0, 1, 0], cell: (i) => (i % 5 === 0 ? 4 + (i % 2) : undefined) })); }
    if (top) for (const a of SW) { a.c = 8 + Math.floor(a.ph * 4) % 4; a.p[1] += 0.03; } }
  if (id === 's1' || id === 's2') { const front = -133 + 1.5 * sec(f, 1852); push(block({ rows: 14, cols: 9, x0: -8, dx: 2.0, dz: 2.6, front, y: 0.17, v: 'side', s: 0.95, jit: 0.8, d: [0, 0, 1] })); for (const a of SW) { const x = a.p[0] - SUB[0], z = a.p[2]; a.p[1] = Math.hypot(x, z + 128) < 12.8 ? 0.17 : z < -142 ? 0.15 : Math.abs(x) < 4.05 ? 0.02 : 0.16; } }
  if (id === 'p1' || id === 'p2') { // wall + roof + lawn ants on the hero house (facade x = 11.5)
    const up = (z, y0, sp, k) => ({ p: su(11.47, y0 + ((sp * t + k * 1.3) % 2.6), z), n: [-1, 0, 0], d: [0, 1, 0], v: 'wall', s: 0.55, c: 8 + (Math.floor(f / 3) + k) % 4 });
    SW.push(up(-4.55, 0.7, 0.35, 0), up(4.55, 0.9, 0.3, 1), up(-0.25, 0.9, 0.25, 2));
    for (let k = 0; k < 5; k++) { const lz = 1.6 + (k % 2) * 1.2, wz = -5.5 + k * 2.6 + ((t * 0.5 + k * 0.7) % 1.2), dz = k % 2 ? 1 : -1; SW.push({ p: su(16 - lz, 5.49 - lz * 0.404, wz), d: [0, 0, dz], v: 'side', s: 0.62, ph: (t * 1.2 + k * 0.3) % 1, blob: false }); }
    SW.push({ p: su(10.75, 2.94, 1.0 + 0.3 * Math.sin(t)), n: [0, 1, 0], d: [-0.2, 0, 1], v: 'wall', s: 0.6, c: 8 + Math.floor(f / 3) % 4 });
    SW.push({ p: su(11.47, 2.62, 7.2 + ((t * 0.5) % 3) - 1.5), n: [-1, 0, 0], d: [0, 0, 1], v: 'wall', s: 0.5, c: 8 + Math.floor(f / 3) % 4 });
    push(march([su(-2, 0.02, -8), su(6.5, 0.16, -6.0), su(10.3, 0.16, -5.2)], { n: 4, gap: 4.0, speed: 0.9, t, s: 0.85, seed: 30 })); }
  if (id === 'p3' && f >= 1650) { const k = clamp((f - 1650) / 14); SW.push({ p: su(11.47, 3.25 - 0.3 * k, -2.25), n: [-1, 0, 0], d: [0, -1, 0], v: 'wall', s: 0.55, c: 8 + Math.floor(f / 3) % 4 }); }
  if (id === 'q2') { /* hero ant card only */ }
  // ---- city ----
  if (id === 'e1') { const tc = sec(f, 440) + 4;
    push(march([cq(-0.8, 0.05, -90), cq(-0.8, 0.05, 90)], { n: 70, gap: 2.6, speed: 1.6, t: tc, s: 0.72, v: 'top', n_: [0, 1, 0], seed: 1, cell: (i, sp) => 8 + Math.floor((sp / 0.42) * 4) % 4 }));
    push(march([cq(0.8, 0.07, 90), cq(0.8, 0.07, -90)], { n: 70, gap: 2.6, speed: 1.6, t: tc + 1.3, s: 0.72, v: 'top', n_: [0, 1, 0], seed: 2, cell: (i, sp) => 8 + Math.floor((sp / 0.42) * 4) % 4 }));
    for (const [z, dir, y] of [[7.2, 1, 0.2], [-7.2, -1, 0.22]]) push(march([cq(-90 * dir, y, z), cq(90 * dir, y, z)], { n: 60, gap: 3.0, speed: 1.5, t: tc, s: 0.7, v: 'top', n_: [0, 1, 0], seed: 5 + z, cell: (i, sp) => 8 + Math.floor((sp / 0.42) * 4) % 4 }));
    for (const [x, dir, y] of [[7.2, -1, 0.21], [-7.2, 1, 0.23]]) push(march([cq(x, y, -90 * dir), cq(x, y, 90 * dir)], { n: 60, gap: 3.0, speed: 1.5, t: tc, s: 0.7, v: 'top', n_: [0, 1, 0], seed: 9 + x, cell: (i, sp) => 8 + Math.floor((sp / 0.42) * 4) % 4 })); }
  if (id === 'e2') { const tc = sec(f, 470) + 3; push(march([cq(40, 0.02, 0.7), cq(-40, 0.02, 0.7)], { n: 26, gap: 3.1, speed: 1.4, t: tc, s: 1.0, seed: 3 })); push(march([cq(-40, 0.02, -1.4), cq(40, 0.02, -1.4)], { n: 26, gap: 3.1, speed: 1.4, t: tc + 1.1, s: 1.0, seed: 8 }));
    push(march([cq(1.0, 0.02, 40), cq(1.0, 0.02, -40)], { n: 24, gap: 3.3, speed: 1.3, t: tc, s: 1.0, seed: 13 })); }
  if (id === 'f1') { const climb = (z, ph0, face = 'x', x) => { for (let k = 0; k < 13; k++) { const y = ((k * 3.0 + 0.9 * t + ph0) % 39) + 0.4; SW.push(face === 'x' ? { p: cq(7.97, y, z + 0.25 * Math.sin(y * 0.6 + k)), n: [-1, 0, 0], d: [0, 1, 0], v: 'wall', s: 0.7, c: 8 + (Math.floor(f / 3) + k) % 4 } : { p: cq(x + 0.25 * Math.sin(y * 0.6 + k), y, -7.97), n: [0, 0, 1], d: [0, 1, 0], v: 'wall', s: 0.7, c: 8 + (Math.floor(f / 3) + k) % 4 }); } };
    for (const [z, ph0] of [[-14.55, 0], [-13.45, 1.6]]) for (let k = 0; k < 13; k++) { const y = ((k * 3.0 + 0.9 * t + ph0) % 39) + 0.4; if (y > 10.2 && y < 13.6) continue; SW.push({ p: cq(7.97, y, z), n: [-1, 0, 0], d: [0, 1, 0], v: 'wall', s: 0.62, c: 8 + (Math.floor(f / 3) + k) % 4 }); } climb(0, 0.7, 'z', 10.2); climb(0, 2.1, 'z', 13.5); climb(0, 0.3, 'z', 17.2);
    push(march([cq(1.0, 0.02, 30), cq(1.0, 0.02, -14), cq(6.2, 0.16, -19.1)], { n: 8, gap: 3.4, speed: 1.3, t: sec(f, 497) + 3, s: 1.0, seed: 21 })); }
  if (id === 'g2' || id === 'g1') { const L_ = LOT(f); W.liftCar = [L_.cx, 0.18 + 1.02 + 0.015 * Math.sin(f * 0.5), 23.5, Math.PI / 2, 0.015 * Math.sin(f * 0.3)]; W.container = [L_.kx, 0.18 + 1.02, 29.5, Math.PI / 2]; }
  // ---- backyard ----
  if (id === 'n1' || id === 'n2') { const tc = t; push(march([ki(-12, 0, -19), ki(-4, 0, -12), ki(2, 0, -9), ki(9, 0, -13)], { n: 7, gap: 4.2, speed: 1.1, t: tc, s: 0.85, seed: 50, cell: (i) => 4 + (i % 2) }));
    push(march([ki(12, 0, -8), ki(4, 0, -16), ki(-2, 0, -20.5), ki(-12, 0, -17)], { n: 6, gap: 4.6, speed: 1.0, t: tc, s: 0.85, seed: 60, cell: (i) => 6 + (i % 2) }));
    push(march([ki(4.5, 0, -32), ki(4.6, 0, -22), ki(3.0, 0, -15)], { n: 4, gap: 4, speed: 1.2, t: tc, s: 0.9, seed: 70, loop: false, s0: 18 }));
    W.fence = id === 'n1' ? E.easeOut(clamp((f - 1432) / 10)) : 1; W.kitCurt = 0.55; }
  if (id === 'o1' || id === 'o2') { push(march([su(2.2, 0.02, 10.2), su(1.6, 0.02, -30)], { n: 6, gap: 3.6, speed: 1.2, t: sec(f, 1488) + 0.2, s: 0.9, seed: 80, loop: false, cell: (i) => 16 + (i % 2) }));
    W.binLid = E.back(clamp((f - 1496) / 7), 1.2); }
  // curtains, hotel sign, night
  if (id === 'p2') W.hotel = E.back(clamp((f - 1582) / 8), 2.2); else if (id === 'p1' || id === 'p3') W.hotel = id === 'p3' ? 1 : 0;
  if (id === 'p3') W.bayCurt = f < 1668 ? 0.45 : 0.45 + 0.55 * E.smooth(clamp((f - 1668) / 9)); else if (id === 'p1' || id === 'p2') W.bayCurt = 0.45;
  if (['t1', 't2', 't3', 'bk'].includes(id)) { W.night = true; W.kitCurt = 0.2; }
  if (id === 'b1' || id === 'b2') W.kitCurt = 0.2;
  // lab
  if (id === 'j1') W.labTable = true;
  if (id === 'j2') { const u = f - 914, k = u < 21 ? 1 + E.smooth(u / 21) : u < 36 ? 2 : 2 + E.smooth((u - 36) / 24); W.diag = { k: q(k, 1), sa: q(clamp(u / 10), 2), wa: q(clamp(u / 10), 2), warn: q(clamp((f - 985) / 6), 2), sag: q(clamp((k - 1.5) / 1.5) * 0.6, 1) }; }
  const tw = TINT[S.light] || '#ffffff'; for (const a of SW) { if (!a.tint) a.tint = tw; if ((a.v === 'side' || a.v === 'front' || a.v === 'back') && (a.s || 1) >= 0.8) a.s = (a.s || 1) * 1.15; }
  W.swarm = SW;
  return W; };

// ---------- 2D cards ----------
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const TINT = { subDay: '#ffffff', subDay2: '#fffaf2', subNoon: '#ffffff', kitDay: '#fff6ea', city: '#ffffff', city2: '#ffffff', lot: '#fff8f0', macro: '#fff6e4', macro2: '#fff4e0', lab: '#e8eeff', labScreen: '#e0e8ff', labRed: '#ffe8e4', labWarm: '#fff4ea',
  forest: '#f4fff0', yard: '#ffffff', trash: '#fff2e2', sunset: '#ffd8bc', sunset2: '#ffd0b0', dusk: '#c8ccf0', evening: '#ffe4c8', late: '#ffd4b4', night: '#ffeedd', black: '#000000' };
const cyc = (f, seed, list, per = 24) => list[Math.floor((f + seed * 17) / per) % list.length];
const INK = '#17131a';
const txt = (g, t, x, y, sz, col, ow = 14) => { g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = ow; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
// tag: rounded label with an arrow pointing down-left/right
const tagFX = (t, col, k, arrow = 0) => (p) => { const g = p.g; g.save(); g.translate(650, 560); g.scale(k, k); g.font = '900 96px Arial Black, Arial'; const w = g.measureText(t).width + 80;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-w / 2, -70, w, 140, 36); g.fill(); g.stroke();
  if (arrow) { g.beginPath(); g.moveTo(arrow * 40, 66); g.lineTo(arrow * 120, 230); g.lineTo(arrow * 110, 66); g.closePath(); g.fill(); g.stroke(); g.fillRect(arrow * 40 - 6 * arrow, 56, 76 * arrow, 16); }
  txt(g, t, 0, 4, 96, '#ffffff', 16); g.restore(); };
const antennaFX = (ph, len = 1) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; const b = [140, 40], e = [260 + 20 * Math.sin(ph), 380 * len], t_ = [180 + 30 * Math.sin(ph * 1.3), 560 * len];
  for (const [w, c] of [[30, '#0e090b'], [20, '#2a1f1d']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...b); g.lineTo(...e); g.lineTo(...t_); g.stroke(); }
  g.fillStyle = '#2a1f1d'; g.strokeStyle = '#0e090b'; g.lineWidth = 8; g.beginPath(); g.ellipse(t_[0], t_[1] + 20, 26, 40, 0.2, 0, 7); g.fill(); g.stroke(); g.restore(); };
const checkFX = (k) => (p) => { const g = p.g; g.save(); g.translate(650, 520); g.scale(k, k); g.fillStyle = '#3ac86a'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.arc(0, 0, 210, 0, 7); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 46; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-100, 10); g.lineTo(-25, 90); g.lineTo(110, -80); g.stroke(); g.restore(); };
const ringFX = (p) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.arc(650, 560, 300, 0, 7); g.stroke(); g.strokeStyle = '#f2f4f8'; g.lineWidth = 16; g.stroke(); g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.moveTo(860, 770); g.lineTo(1040, 950); g.stroke(); g.strokeStyle = '#6a4a2a'; g.lineWidth = 30; g.stroke(); g.restore(); };
const stinkFX = (ph) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.strokeStyle = 'rgba(120,170,60,.85)'; g.lineWidth = 16; g.beginPath(); for (let i = 0; i <= 20; i++) { const y = 900 - i * 34, x = 500 + k * 150 + 40 * Math.sin(i * 0.6 + ph + k); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore(); };
const scrapFX_old = (seed) => (p) => { const g = p.g; g.save(); g.lineWidth = 10; g.strokeStyle = INK; const cols = ['#f2c84a', '#e8402a', '#7ab83a', '#f4f0e6', '#c89a4a'];
  for (let k = 0; k < 9; k++) { const x = 250 + ((k * 137 + seed * 31) % 800), y = 960 - ((k * 53) % 70); g.fillStyle = cols[k % 5]; g.beginPath(); if (k % 3 === 0) g.ellipse(x, y - 20, 40, 22, k, 0, 7); else { g.moveTo(x - 40, y); g.lineTo(x + 30, y - 50); g.lineTo(x + 50, y); g.closePath(); } g.fill(); g.stroke(); } g.restore(); };
const scrapFX = (seed) => (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const ink = (w = 9) => { g.strokeStyle = INK; g.lineWidth = w; g.stroke(); };
  // soda can
  g.save(); g.translate(330, 930); g.rotate(-1.35); g.fillStyle = '#e8402a'; g.beginPath(); g.roundRect(-46, -80, 92, 160, 14); g.fill(); ink(); g.fillStyle = '#f4f0e6'; g.fillRect(-46, -14, 92, 26); g.fillStyle = '#c8ccd4'; g.beginPath(); g.ellipse(0, -80, 46, 12, 0, 0, 7); g.fill(); ink(6); g.restore();
  // banana peel
  g.fillStyle = '#f2d04a'; for (const a of [-0.9, -0.1, 0.7]) { g.save(); g.translate(560, 930); g.rotate(a); g.beginPath(); g.moveTo(-18, 0); g.quadraticCurveTo(-34, -70, 0, -120); g.quadraticCurveTo(30, -70, 18, 0); g.closePath(); g.fill(); ink(8); g.restore(); }
  g.fillStyle = '#7a5a2a'; g.beginPath(); g.ellipse(560, 935, 26, 16, 0, 0, 7); g.fill(); ink(7);
  // apple core
  g.fillStyle = '#f4ecd2'; g.beginPath(); g.moveTo(760, 860); g.quadraticCurveTo(735, 905, 760, 950); g.lineTo(800, 950); g.quadraticCurveTo(825, 905, 800, 860); g.closePath(); g.fill(); ink(8);
  g.fillStyle = '#d8342a'; for (const y of [852, 958]) { g.beginPath(); g.ellipse(780, y, 44, 18, 0, 0, 7); g.fill(); ink(8); } g.strokeStyle = '#5a3a1a'; g.lineWidth = 8; g.beginPath(); g.moveTo(780, 836); g.lineTo(790, 805); g.stroke();
  // crumpled paper + fish bone
  g.fillStyle = '#f6f6f2'; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 48 + (i % 2 ? 12 : -6); g.lineTo(980 + r * Math.cos(a), 910 + r * Math.sin(a)); } g.closePath(); g.fill(); ink(8);
  g.strokeStyle = '#9a9aa4'; g.lineWidth = 5; for (const [a, b, c, d] of [[950, 895, 1000, 925], [965, 930, 1010, 900]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }
  g.strokeStyle = '#f0ece0'; g.lineWidth = 12; g.beginPath(); g.moveTo(170, 960); g.lineTo(60, 960); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(80 + i * 24, 930); g.lineTo(80 + i * 24, 990); g.stroke(); }
  g.fillStyle = '#f0ece0'; g.beginPath(); g.moveTo(170, 960); g.lineTo(205, 930); g.lineTo(205, 990); g.closePath(); g.fill(); g.restore(); };
const pinFX = (p) => { const g = p.g; g.save(); g.translate(650, 560); g.rotate(-0.25); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12;
  for (const s of [-1, 1]) { g.fillStyle = '#d8a860'; g.beginPath(); g.roundRect(-150, s * 8 - (s < 0 ? 40 : 0), 300, 40, 12); g.fill(); g.stroke(); }
  g.strokeStyle = '#b8bcc4'; g.lineWidth = 14; g.beginPath(); g.arc(40, 0, 30, 0, 7); g.stroke(); g.restore(); };
const shadowFX = (p) => { const g = p.g; g.save(); g.filter = 'blur(18px)'; Tn_.drawAnt(p, { view: 'top', ph: 0.2 }); g.restore(); };
let Tn_ = null;

const actorsAt_ = (f, Tn) => { Tn_ = Tn;
  const S = shotAt_(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff'; if (id === 'bk') return out;
  const cm = camAt_(f), B = camBasis(cm);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, ...ex }));
  const hero = (o, pos, ex = {}) => A('antHero', 11, o, pos, { s: HS, ...ex });
  // giant ant card: dir = heading (world xz); auto-flip so the head leads on screen
  const ant = (o, pos, dir, s = 1, ex = {}) => { if (s >= 0.9 && !ex.noGA) s *= 1.22; const oo = {}; for (const k in o) oo[k] = typeof o[k] === 'number' ? q(o[k], 2) : o[k]; const v = o.view || 'side';
    const flip = v === 'side' || v === 'top' ? vd(dir, B.rt) < 0 : false; out.push({ key: 'ant' + JSON.stringify(oo), draw: (p) => Tn.drawAnt(p, oo), x: pos[0], y: pos[1], z: pos[2], s, wide: true, flip, tint, ...ex }); };
  const gait = (f0, speed, s = 1, sp = 1.2) => (sec(f, f0) * speed / (0.3375 * sp * s)) % 1;
  const W_ = worldAt_(f);
  const tV = Math.tan((cm.fov || 50) * Math.PI / 360), tH = tV * 0.5625, dF = Math.min(8, Math.max(0.6, dofAt_(f).focus || 4));
  const tag = (key, t, col, f0, sx, sy, wf = 0.6, d = dF) => { if (f < f0) return; const k = pop(f, f0, 7), wm = 2 * d * tH * wf, s_ = wm / ((t.length * 66 + 80) * 0.00225);
    const c = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * d * tH)), vm(B.up, sy * d * tV)), o = va(c, vm(B.up, -415 * 0.00225 * s_));
    out.push(FX(key + k, tagFX(t, col, k, 0), o, s_, { wide: true, order: 8, face: true, over: true })); };
  // head of a giant ant leaning into frame: H = world point of the head centre, roll tilts the card in its plane
  const headIn = (o, H, roll, s) => { const cx = 0.57 * s, cy = 0.79 * s, c = Math.cos(roll), sn = Math.sin(roll), ox = cx * c - cy * sn, oy = cx * sn + cy * c;
    const yaw = Math.atan2(cm.pos[0] - H[0], cm.pos[2] - H[2]), rx = [Math.cos(yaw), 0, -Math.sin(yaw)], org = va(va(H, vm(rx, -ox)), [0, -oy, 0]);
    const oo = {}; for (const k in o) oo[k] = typeof o[k] === 'number' ? q(o[k], 2) : o[k]; oo.view = 'side';
    out.push({ key: 'antH' + JSON.stringify(oo), draw: (p) => Tn.drawAnt(p, oo), x: org[0], y: org[1], z: org[2], s, wide: true, flip: false, roll, blob: false, shadow: false, tint, order: 3 }); };
  switch (id) {
    case 'a1': ant({ view: 'side', ph: gait(0, 1.1), sp: 1.2, ant: f * 0.15, mand: 0.2 + 0.2 * Math.sin(f * 0.3) }, su(1.1, 0.02, a1Z(f)), [0, 0, 1], 1.0); break;
    case 'a2': ant({ view: 'side', ph: gait(46, 0.55, 1.1, 1.0), sp: 1.0, ant: f * 0.18, look: q(-0.3 + 0.2 * Math.sin(f * 0.12), 2), mand: 0.3 + 0.3 * Math.sin(f * 0.4) }, su(3.0, 0.02, -11.6 + 0.55 * sec(f, 46)), [0, 0, 1], 1.1);
      hero({ expr: 'happy', look: 0.45, L: 'hang', R: 'phoneLow', step: (sec(f, 46) * 1.0 / 0.9) % 1 }, su(5.3, 0.16, -8.6 + 1.0 * sec(f, 46))); break;
    case 'a3': { const ex = f < 92 ? 'happy' : f < 100 ? 'curious' : f < 107 ? 'worried' : 'shock';
      hero({ expr: ex, look: f < 92 ? 0.45 : f < 100 ? 0 : -0.5, L: 'hang', R: f < 96 ? 'phoneLow' : 'hang', lines: f >= 107 ? f * 0.6 : 0, sweat: f >= 107, headTilt: f >= 100 ? -6 : 0 }, su(5.3, 0.16, -7.75));
      if (f >= 84) { const k = E.easeOut(clamp((f - 84) / 14)); headIn({ ph: 0.2, ant: f * 0.3, tap: 1, mand: 0.3 + 0.3 * Math.sin(f * 0.5) }, va(va(su(5.3, 1.42, -7.95), vm(B.rt, -0.42 + 0.1 * k)), [0, 1.05 - 0.62 * k, 0]), -0.55, 1.15); } break; }
    case 'a4': ant({ view: 'front', ph: 0.1, ant: f * 0.2, look: 0.6, mand: f < 138 ? 0.2 + 0.15 * Math.sin(f * 0.5) : 0.25 + 0.75 * E.back(clamp((f - 138) / 8)) }, su(2.95, 0.02, -10.3), [1, 0, 0], 0.95); break;
    case 'b1': { const sw = 0.04 * Math.sin(f * 0.25); ant({ view: 'back', ph: (f * 0.05) % 1, ant: f * 0.25, sp: 0.3 }, ki(-3.5 - 0.15 * (1 - E.smooth((f - 163) / 30)), 0, -2.3 + sw), [1, 0, 0], 0.95);
      hero({ expr: f < 186 ? 'scared' : 'terror', sweat: true, L: 'broomHold', R: 'broom', lines: f > 186 ? f * 0.6 : 0 }, ki(0.45, 0.485, -1.9), { blob: false }); break; }
    case 'b2': { const jab = f >= 215 && f < 226 ? Math.sin((f - 215) / 11 * Math.PI * 2) : 0;
      hero({ expr: f < 215 ? 'scared' : f < 228 ? 'yell' : 'terror', sweat: true, L: 'broomHold', R: 'broom', lines: f >= 228 ? f * 0.6 : 0 }, va(ki(0.45, 0.485, -1.9), [-0.06 * jab, 0, 0]), { blob: false });
      if (f >= 220) { const k = E.easeOut(clamp((f - 220) / 10)); headIn({ ph: 0.2, ant: f * 0.35, tap: 1, mand: 0.4 + 0.4 * Math.sin(f * 0.6) }, ki(0.3, 1.9, -2.6 + 0.35 * k), -0.1, 1.15); } break; }
    case 'c1': { const x = f < 283 ? 9.3 - 2.9 * clamp((f - 242) / 41) : 6.4, walking = f < 283;
      hero({ expr: f < 280 ? 'happy' : f < 286 ? 'curious' : 'worried', look: f < 280 ? 0.45 : -0.4, L: 'hang', R: f < 283 ? 'phoneLow' : 'hang', step: walking ? (f * 0.06) % 1 : 0, headTilt: f >= 283 ? -6 : 0 }, su(x, 0.165, 1.1));
      if (f >= 270) { const k = clamp((f - 270) / 25), cz = -3.5 + 8.5 * k, s_ = 1.5, X = [0, 0, 1], Y = [-1, 0, 0], Z = [0, 1, 0], c0 = su(7.2, 0.175, cz), pos = va(c0, vm(Y, -475 * 0.00225 * s_));
        out.push(FX('sh', shadowFX, pos, s_, { wide: true, basis: [X, Y, Z], tint: '#000000', alpha: 0.42, order: 1 })); } break; }
    case 'c2': hero({ L: 'hang', R: 'hang' }, su(6.4, 0.16, 1.1), { back: true }); ant({ view: 'side', ph: gait(296, 1.0, 1.1), sp: 1.2, ant: f * 0.15, mand: 0.2 }, su(0.6, 0.02, c2Z(f)), [0, 0, 1], 1.1); break;
    case 'c3': ant({ view: 'side', ph: gait(330, 1.0, 1.1), sp: 1.2, ant: f * 0.15, look: f > 345 ? -0.3 : 0, mand: f > 346 ? 0.6 + 0.3 * Math.sin(f * 0.6) : 0.2 }, su(0.6, 0.02, c3Z(f)), [0, 0, 1], 1.1); break;
    case 'd1': hero({ expr: f < 378 ? 'worried' : 'happy', crouch: 0.45, L: f < 392 ? 'hang' : 'hang', R: f >= 392 ? 'count' : 'hang', n: 1, look: f < 378 ? 0 : 0 }, su(4.75, 0.16, 25.6)); break;
    case 'd2': { hero({ expr: 'curious', crouch: 0.45, L: 'hang', R: 'hang' }, su(4.75, 0.16, 25.6));
      const em = (x, z, f0, dir, s_ = 1.0, view = 'side') => { const k = E.easeOut(clamp((f - f0) / 12)); ant({ view, ph: gait(f0, 0.8), sp: 1.0, ant: f * 0.2, look: -0.2 }, su(x, -1.1 + 1.12 * k, z), dir, s_); };
      em(-3.0, 18.0, 404, [1, 0, 0.3]); em(-9.6, 13.6, 408, [1, 0, 0.4], 1.0); em(-8.0, 23.0, 412, [1, 0, -0.2], 0.95); break; }
    case 'd3': hero({ expr: 'panic', crouch: 0.3, L: 'up', R: 'up', sweat: true, lines: f * 0.6 }, su(4.75, 0.16, 25.6)); break;
    case 'e2': hero({ expr: cyc(f, 3, ['shock', 'terror'], 10), L: 'cover', R: 'hang', sweat: true, lines: f * 0.6 }, cq(7.0, 0.16, 9.0), { s: HS });
      for (const [who, sd, p, L, R_] of [['jA', 21, cq(-7.4, 0.16, -7.2), 'up', 'up'], ['jC', 22, cq(-8.8, 0.16, -6.6), 'cover', 'hang'], ['jH', 23, cq(7.4, 0.16, -7.6), 'hang', 'phone'], ['jK', 24, cq(-7.0, 0.16, 8.2), 'cheek', 'cheek']]) A(who, sd, { expr: cyc(f, sd, ['shock', 'scared'], 14), L, R: R_ }, p, { s: 0.85 }); break;
    case 'f1': for (const [who, sd, z] of [['jB', 31, -14.55], ['jI', 32, -13.45]]) A(who, sd, { expr: cyc(f, sd, ['panic', 'terror'], 9), L: 'up', R: 'up', sweat: true, lines: f * 0.6, bob: q(0.04 * Math.abs(Math.sin(f * 0.5 + sd)), 2) }, cq(7.72, 11.25 + 0.05 * Math.abs(Math.sin(f * 0.45 + sd)), z), { s: 0.8, blob: false }); break;
    case 'g1': case 'g2': { const L_ = LOT(f), team = (x0, z0, T_, k0) => T_.forEach(([dx, dz], i) => ant({ view: 'side', ph: (gait(528, 1.05, 1.0) + i * 0.37 + k0) % 1, sp: 1.1, ant: f * 0.2 + i, tap: 1, mand: 0.55 + 0.1 * Math.sin(f * 0.4 + i) }, cq(x0 + dx, 0.18, z0 + dz), [1, 0, 0], 1.0, { noGA: true }));
      team(L_.cx, 23.5, CAR_TEAM, 0); team(L_.kx, 29.5, BOX_TEAM, 0.5); if (id === 'g1') break; }
      hero({ expr: cyc(f, 5, ['scared', 'shock'], 14), crouch: 0.5, L: 'hang', R: 'cheek', sweat: true }, cq(-15.9, 0.18, 17.6)); break;
    case 'h1': ant({ view: 'side', ph: gait(588, 1.55, 0.6), sp: 1.2, ant: f * 0.2, carry: 'leaf', mand: 0.7 }, mc(-2.2 + 3.0 * sec(f, 588) / 1.93, 0, -1.0), [1, 0, 0], 0.6); break;
    case 'h2': { ant({ view: 'side', ph: gait(646, 0.7, 0.6), sp: 1.2, ant: f * 0.2, carry: 'bug', mand: 0.8 }, mc(1.7 - 1.6 * sec(f, 646) / 2.3, 0, 0.4), [-1, 0, 0], 0.6);
      tag('tg', '10\u201350\u00d7 ITS WEIGHT', '#e8402a', 663, 0, 0.55, 0.8); break; }
    case 'i1': ant({ view: 'front', ph: 0.2, ant: f < 728 ? f * 0.25 : 728 * 0.25, look: f > 728 ? 0.3 : 0, mand: 0.1 }, mc(0.8, 0.2, -3.2), [0, 0, 1], 0.6, { blob: false }); break;
    case 'i2': { const g_ = f < 765 ? 0 : E.back(clamp((f - 765) / 24), 1.1), s_ = 0.012 + (1.22 - 0.012) * g_;
      ant({ view: 'side', ph: 0.2, ant: f * 0.2, mand: 0.2 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], s_, { noGA: true }); tag('hy', 'HYPOTHETICAL', '#e8862a', 772, 0, 0.8, 0.62);
      hero({ expr: f < 765 ? 'curious' : f < 785 ? 'shock' : 'amazed', L: f < 765 ? 'hang' : 'up', R: f < 765 ? 'hip' : 'up', lines: f >= 765 && f < 790 ? f * 0.6 : 0 }, lb(0.15, 0, 0.2));
      if (f >= 765 && f < 789) { const k = q((f - 765) / 24, 2); out.push(FX('bu' + k, (p) => Tn.fxBurst(p, k, '#bfe8ff', 12, 40, 240), lb(1.6, 0.4, -1.6), 1.6, { order: 7, alpha: q(1 - k, 2) })); } break; }
    case 'i3': { const sag = f < 820 ? 0 : f < 856 ? 0.55 * E.smooth((f - 820) / 36) : 0.55 + 0.4 * E.easeIn(clamp((f - 856) / 6)), tr = f;
      ant({ view: 'side', ph: 0.2 + 0.12 * Math.sin(f * 0.07), sp: 0.5, ant: f * 0.3, sag, trem: tr, stress: q(sag * 0.4, 2), sweat: f > 830, mand: 0.5 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0);
      hero({ expr: f < 835 ? 'curious' : f < 858 ? 'worried' : 'shock', L: 'hang', R: f < 835 ? 'hip' : 'cheek' }, lb(-0.6, 0, -1.3)); break; }
    case 'j1': { ant({ view: 'side', ph: (f * 0.09) % 1, sp: 1.2, ant: f * 0.3, mand: 0.2 }, lb(1.62 + 0.004 * (f - 872), 0.95, 0.75), [1, 0, 0], 0.07, { blob: false });
      ant({ view: 'side', ph: 0.2 + 0.1 * Math.sin(f * 0.08), sp: 0.4, ant: f * 0.3, sag: 0.6 + 0.08 * Math.sin(f * 0.2), trem: f, stress: 0.35, sweat: true, mand: 0.5 }, lb(2.1, 0.28, -2.0), [-1, 0, 0], 1.0);
      if (f < 892) tag('ez', 'EASY', '#3ac86a', 876, -0.3, 0.12, 0.36); tag('hy', 'HYPOTHETICAL', '#e8862a', 869, 0, 0.82, 0.62); tag('st', 'STRAINING', '#e8402a', 892, 0.1, 0.62, 0.8); break; }
    case 'j2': break;
    case 'k1': { const st = f < 1055 ? 0.35 : 0.35 + 0.65 * E.smooth((f - 1055) / 12), sag = 0.35 + 0.15 * clamp((f - 1015) / 59);
      ant({ view: 'side', ph: 0.25, sp: 0.4, ant: f * 0.3, sag, trem: f, stress: q(st, 2), mand: 0.4 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0); break; }
    case 'k2': { const sag = f < 1100 ? 0.5 : f < 1112 ? 0.5 + 0.5 * E.easeIn((f - 1100) / 12) : 1.0;
      ant({ view: 'side', ph: 0.25, sp: 0.4, ant: f * 0.3, sag, trem: f, stress: 0.9, sweat: true, mand: 0.6 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0);
      hero({ expr: f < 1112 ? 'worried' : 'scared', L: f < 1112 ? 'hang' : 'cover', R: f < 1112 ? 'cheek' : 'cover', sweat: f >= 1100 }, lb(-0.3, 0, -0.3)); break; }
    case 'l1': { ant({ view: 'side', ph: 0.25, sp: 0.4, ant: f * 0.2, sag: 0.45, cut: 1, shell: 10, stress: 0.3, mand: 0.3 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0);
      tag('lL', 'LEGS', '#f2c84a', 1145, 0.35, -0.55, 0.42); tag('lJ', 'JOINTS', '#e8402a', 1163, -0.35, -0.2, 0.5); tag('lS', 'OUTER SHELL', '#5ac8ff', 1185, 0.0, 0.62, 0.7); break; }
    case 'l2': { const m = E.smooth(clamp((f - 1222) / 16));
      ant({ view: 'side', ph: 0.25 + 0.1 * m, sp: 0.5, ant: f * 0.2, sag: 0.45 * (1 - m), cut: q(1 - 0.6 * m, 2), shell: q(10 + 26 * m, 0), thick: q(1 + 0.8 * m, 2), stress: q(0.3 * (1 - m), 2), mand: 0.3 }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0);
      if (f >= 1236) { const k = q(((f - 1236) / 24) % 1, 2); out.push(FX('sp' + k, (p) => Tn.fxStars(p, k), lb(2.0, 1.3, -1.7), 0.6, { order: 7 })); } break; }
    case 'm1': { ant({ view: 'side', ph: 0.2, sp: 0.5, ant: f * 0.2, thick: 1.8, shell: 36, mand: 0.3 + 0.2 * Math.sin(f * 0.2) }, lb(2.0, 0.28, -2.0), [-1, 0, 0], 1.0);
      A('scientist', 41, { expr: f < 1300 ? 'focused' : 'happy', L: f < 1300 ? 'clip' : 'clip', R: f < 1300 ? 'hang' : 'thumb' }, lb(0.5, 0, -0.2), { s: 0.88 });
      if (f >= 1303) { const k = pop(f, 1303, 7); out.push(FX('ck' + k, checkFX(k), lb(0.55, 1.95, -1.4), 0.38, { wide: true, order: 8, face: true, over: true })); } break; }
    case 'm2': { const x = 3.2 - 1.6 * sec(f, 1335); ant({ view: 'side', ph: gait(1335, 1.6, 1.1), sp: 1.2, ant: f * 0.2, mand: 0.3 }, su(x, 0.15, -166.2), [-1, 0, 0], 1.1); break; }
    case 'n1': hero({ expr: f < 1440 ? 'scared' : 'terror', L: 'curtain', R: 'curtain', sweat: true }, ki(0.45, 0, -3.05), { blob: false, shadow: false });
      for (const [x, z, ph0] of [[-1.9, -11.4, 0], [5.2, -15.4, 1.3]]) ant({ view: 'side', ph: 0.1 + 0.08 * Math.sin(f * 0.3 + ph0), sp: 0.4, ant: f * 0.25, look: 0.9 + 0.1 * Math.sin(f * 0.4 + ph0), mand: 0.4 + 0.4 * Math.sin(f * 0.5 + ph0), carry: 'dirt' }, ki(x, 0, z), [1, 0, 0], 0.95);
      if (f >= 1430) ant({ view: 'side', ph: gait(1430, 1.0), sp: 1.0, ant: f * 0.2, mand: 0.5 }, ki(4.6 - 0.3 * sec(f, 1430), 0, -21.0 + 1.1 * sec(f, 1430)), [0, 0, 1], 1.0); break;
    case 'n2': hero({ expr: 'terror', L: 'curtain', R: 'curtain', sweat: true, lines: f * 0.6 }, ki(0.45, 0, -3.05), { blob: false, shadow: false }); break;
    case 'o1': { const reach = E.smooth(clamp((f - 1490) / 6)); ant({ view: 'side', ph: 0.2, sp: 0.6, ant: f * 0.25, look: q(-0.9 * reach + (f > 1505 ? 1.4 * clamp((f - 1505) / 6) : 0), 2), mand: f < 1503 ? 0.9 : 0.4 + 0.4 * Math.sin(f * 0.8) }, su(3.75, 0.02, 10.05), [1, 0, 0], 1.05);
      if (f >= 1500) { const k = clamp((f - 1500) / 10); out.push(FX('sc' + q(k, 1), scrapFX(1), su(4.9, 0.16 + 0.3 * (1 - k), 10.6), 0.6, { wide: true, order: 4, alpha: 1 })); } break; }
    case 'o2': hero({ expr: 'yuck', L: 'hang', R: 'hang', blush: false }, su(8.1, 0.155, 14.2)); if (f >= 1521) { const k = pop(f, 1521, 6); out.push(FX('pin' + k, pinFX, va(va(su(8.1, 1.31, 14.2), vm(B.fw, -0.12)), vm(B.up, -0.934 * 0.15 * k)), 0.15 * Math.max(0.05, k), { wide: true, order: 7, face: true })); } out.push(FX('sk' + (Math.floor(f / 2) % 6), stinkFX(f * 0.3), va(su(7.75, 0.9, 13.4), [0, 0, 0]), 0.5, { wide: true, order: 6, face: true })); break;
    case 'p1': for (const [x, z, sd] of [[5.6, -5.0, 0], [8.6, 6.6, 1]]) ant({ view: 'side', ph: gait(1541, 0.6), sp: 1.0, ant: f * 0.2 + sd, mand: 0.3 }, su(x + 0.6 * sec(f, 1541), 0.16, z), [1, 0, 0.1], 0.95); break;
    case 'p2': ant({ view: 'side', ph: gait(1580, 0.5), sp: 0.8, ant: f * 0.2, mand: 0.3, look: -0.4 }, su(7.6 + 0.5 * sec(f, 1580), 0.16, 4.0), [1, 0, 0], 0.95); break;
    case 'p3': { hero({ expr: f < 1662 ? 'worried' : 'terror', look: f < 1660 ? 0 : -0.6, L: f < 1666 ? 'hang' : 'pull', R: f < 1666 ? 'hang' : 'pull', pullDir: 1, sweat: f > 1662, lines: f > 1662 && f < 1680 ? f * 0.6 : 0 }, su(11.25, 0.3, -2.7), { blob: false, shadow: false });
      if (f >= 1652) { const k = E.easeOut(clamp((f - 1652) / 10)); out.push(FX('ap' + q(k, 2) + (f % 6), antennaFX(f * 0.35, 0.9), su(10.68, 2.85 - 0.75 * k, -2.25), 0.5, { wide: true, order: 6, face: true })); } break; }
    case 'q1': ant({ view: 'side', ph: gait(1699, 0.3), sp: 0.5, ant: f * 0.12, look: 0.2 * Math.sin(f * 0.05), mand: 0.2 }, su(0.3, 0.02, -46 + 0.3 * sec(f, 1699)), [0, 0, 1], 1.1); break;
    case 'q2': { ant({ view: 'side', ph: 0.2, sp: 0.5, ant: f * 0.2, look: 0.7, tap: 1, mand: 0.2 }, su(0.2, 0.02, -27.0), [-1, 0, 0], 1.05);
      hero({ expr: 'scared', L: 'hang', R: 'cheek', sweat: true, look: 0.5 }, su(-3.4, 0.16, -19.3)); break; }
    case 'r1': ant({ view: 'front', ph: (f * 0.12) % 1, ant: f * 0.25, mand: 0.4 + 0.5 * Math.abs(Math.sin(f * 0.25)), look: 0.2 }, su(0.1, 0.02, -40 + 1.2 * sec(f, 1776) - 4.6), [0, 0, 1], 1.1); break;
    case 'r2': hero({ expr: 'terror', L: 'cover', R: 'cover', sweat: true }, su(7.0, 0.16, -4.0), { face: true }); break;
    case 's1': hero({ L: 'hang', R: 'hang' }, su(1.5, 0.17, -118), { back: true }); break;
    case 's2': hero({ expr: f < 1935 ? 'scared' : 'terror', sweat: f > 1930, lines: f > 1944 ? f * 0.6 : 0, L: 'hang', R: 'hang', look: -0.2 }, su(1.5, 0.17, -118)); break;
    case 't1': { const lift = Math.floor(f / 7) % 2; hero({ expr: f < 2000 ? 'scared' : 'terror', sweat: true, L: 'broomHold', R: 'broom', step: lift ? 0.25 : 0.75, look: 0.7, headTilt: -4 }, ki(0.45, 0.485, -1.9), { blob: false });
      ant({ view: 'side', ph: gait(1974, 1.1, 1.0), sp: 1.2, ant: f * 0.25, mand: 0.2 }, TA(f), [0, 0, 1], TS, { noGA: true, shadow: false }); break; }
    case 't2': ant({ view: 'side', ph: (((f - 2086) / 30 * 1.1 / (0.3375 * 1.2 * 1.0)) % 1 + 1) % 1, sp: 1.2, ant: (f - 2086) * 0.15, mand: 0.2 + 0.2 * Math.sin((f - 2086) * 0.3) }, TA(f), [0, 0, 1], TS, { noGA: true, shadow: false }); break;
    case 't3': hero({ expr: 'terror', sweat: true, lines: f * 0.6, L: 'broomHold', R: 'broom', look: 0.6 }, ki(0.45, 0.485, -1.9), { blob: false }); break;
  }
  return out; };
const fxAt_ = (f, Tn) => [];

export const shotAt = (f) => shotAt_(toOld(f));
export const camAt = (f) => camAt_(toOld(f));
export const dofAt = (f) => dofAt_(toOld(f));
export const worldAt = (f) => worldAt_(toOld(f));
export const actorsAt = (f, Tn) => actorsAt_(toOld(f), Tn);
export const fxAt = (f, Tn) => fxAt_(toOld(f), Tn);
if (typeof window !== 'undefined') window.__oldF = undefined;
