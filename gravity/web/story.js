// Gravity -- "what if gravity disappeared for 10 seconds". voice.mp3 at 1.2x, 66.93 s, 30 fps, 2008 frames. Shot plan follows the user's 20 scenes.
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { CITY, SPACE, ER, SUN, APT, HALL, OFFICE, COAST, UNDER } from './places.js';
export const FPS = 30, TOTAL = 1890, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const c = off(CITY), s = off(SPACE), ap = off(APT), hl = off(HALL), of = off(OFFICE), co = off(COAST), un = off(UNDER);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / vl(a));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const S0 = s(0, 0, 0);

// [id, a, b, light]
const T = [
  ['h1', 0, 36, 'kitchen'], ['h2', 37, 62, 'city'], ['h3', 63, 89, 'kitchen'],
  ['s1a', 90, 139, 'kitchen'], ['s1b', 140, 204, 'kitchen'], ['s2a', 205, 250, 'kitchen'], ['s2b', 251, 281, 'kitchen'],
  ['s3a', 282, 345, 'kitchenWarm'], ['s3b', 346, 381, 'kitchenWarm'], ['s4a', 382, 433, 'kitchenWarm'], ['s4b', 434, 482, 'kitchenWarm'],
  ['s5a', 483, 540, 'living'], ['s5b', 541, 598, 'living'], ['s6', 599, 633, 'city'], ['s7', 634, 684, 'city'],
  ['s8a', 685, 714, 'office'], ['s8b', 715, 744, 'office'], ['s9', 745, 819, 'living'], ['s10a', 820, 877, 'coast'], ['s10b', 878, 934, 'under'],
  ['s11a', 935, 985, 'city'], ['s11b', 986, 1046, 'space'], ['diag', 1047, 1122, 'spaceTop'], ['s13a', 1123, 1205, 'space'], ['s13b', 1206, 1287, 'space'],
  ['s14a', 1288, 1310, 'living'], ['s14b', 1311, 1338, 'living'], ['s15', 1339, 1422, 'kitchen'],
  ['s16a', 1423, 1440, 'kitchen'], ['s16b', 1441, 1456, 'kitchen'], ['s16c', 1457, 1470, 'living'], ['s16d', 1471, 1486, 'living'],
  ['s17a', 1487, 1537, 'wreck'], ['s17b', 1538, 1589, 'wreck'], ['s17c', 1590, 1650, 'city'], ['s17d', 1651, 1706, 'wreck'],
  ['s18a', 1707, 1750, 'coastStorm'], ['s18b', 1751, 1810, 'coastStorm'],
  ['p1', 1928, 2007, 'wreckLate'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
const shotAt_ = (f) => f < 0 ? SHOTS[0] : SHOTS.find((x) => f >= x.a && f < x.b + 1) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, candles: false };
const SPC = { clouds: false, stars: 2, skyTop: '#04050c', skyHor: '#0a0e1e', az: 30, el: 25, sky: '#8098c8', ground: '#101018', hemi: 0.35, sun: '#fff4e0', sunI: 3.2, fog: '#000000', fogNear: 2000, fogFar: 5000, sat: 1.15, vig: 0.3, shadowExt: 30, candles: false, bloom: 1.2 };
const KIT = { ...IN, az: -78, el: 24, sky: '#fff2de', ground: '#b89870', hemi: 1.3, sun: '#ffd89a', sunI: 2.7, fog: '#f6ecd8', fogNear: 40, fogFar: 260, skyTop: '#6aa6f0', skyHor: '#ffe6c4', sat: 1.12, vig: 0.2, shadowExt: 8, bloom: 1.0 };
const CTY = { az: 130, el: 42, sky: '#cfe0ff', ground: '#8a8478', hemi: 1.25, sun: '#fff2d8', sunI: 1.7, fog: '#c8d8f0', fogNear: 60, fogFar: 700, skyTop: '#3a7ad8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.18, shadowExt: 40, candles: false, bloom: 0.8 };
const CST = { az: 200, el: 38, sky: '#d8ecff', ground: '#8a9a70', hemi: 1.25, sun: '#fff4dc', sunI: 1.9, fog: '#cfe4f4', fogNear: 150, fogFar: 900, skyTop: '#2a78d8', skyHor: '#d8ecff', sat: 1.14, vig: 0.18, shadowExt: 120, candles: false, bloom: 0.8 };
export const LIGHTS = {
  kitchen: { ...KIT }, kitchenWarm: { ...KIT, az: -66, el: 20, sun: '#ffcf88', sunI: 2.5, gain: '#fff6ea', sat: 1.14 },
  living: { ...KIT, az: -100, el: 22, sun: '#ffe2b0', sunI: 2.4, sky: '#e8f0ff', hemi: 1.35 },
  memory: { ...KIT, az: -90, el: 20, sun: '#ffd8a0', sunI: 2.6, gain: '#fff0d8', lift: '#140a04', sat: 1.28, bloom: 1.8, vig: 0.38 },
  memoryCity: { ...CTY, sun: '#ffe2b0', gain: '#fff0d8', lift: '#140a04', sat: 1.28, bloom: 1.8, vig: 0.38, az: 210, el: 24 },
  wreck: { ...KIT, az: -55, el: 38, sun: '#fff4e4', sunI: 2.2, hemi: 1.2, sat: 1.0, gain: '#f6f6ff', vig: 0.26, bloom: 0.7 },
  wreckLate: { ...KIT, az: -60, el: 30, sun: '#ffe8cc', sunI: 2.1, hemi: 1.15, sat: 1.02, gain: '#f8f4ff', vig: 0.34, bloom: 0.7 },
  hall: { ...IN, az: 40, el: 70, sky: '#ffffff', ground: '#c8b8a0', hemi: 1.55, sun: '#fff4e4', sunI: 0.7, fog: '#e8e8e8', fogNear: 30, fogFar: 120, skyTop: '#e8e8e8', skyHor: '#e8e8e8', sat: 1.1, vig: 0.22, shadowExt: 8, bloom: 0.8 },
  city: { ...CTY }, cityStorm: { ...CTY, az: 160, el: 34, sky: '#c8d0dc', ground: '#6a6a70', hemi: 1.25, sun: '#f0f0f6', sunI: 1.25, fog: '#a8b2c0', fogNear: 60, fogFar: 480, skyTop: '#55657e', skyHor: '#b8c2d0', sat: 1.0, vig: 0.22, bloom: 0.6 },
  office: { ...CTY, az: 70, el: 38, sun: '#fff6e4', sunI: 1.9 },
  coast: { ...CST }, coastStorm: { ...CST, az: 160, el: 26, sky: '#bcc6d4', hemi: 1.15, sun: '#eef0f6', sunI: 1.15, fog: '#98a4b4', fogNear: 80, fogFar: 520, skyTop: '#4a5a74', skyHor: '#a4b0c0', sat: 1.0, vig: 0.24, bloom: 0.6 },
  under: { ...IN, az: 90, el: 80, sky: '#9ae0f0', ground: '#0a2a4a', hemi: 1.1, sun: '#c8f4ff', sunI: 1.4, fog: '#1a6890', fogNear: 3, fogFar: 46, skyTop: '#0a4070', skyHor: '#1a6890', sat: 1.12, vig: 0.3, shadowExt: 20, bloom: 1.2 },
  space: { ...SPC }, spaceTop: { ...SPC, az: 200, el: 70, sunI: 3.0, hemi: 0.6 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- story clocks ----------
const sec = (f, f0) => Math.max(0, (f - f0) / 30);
// apartment float state per shot
const aptF = (f, id) => {
  switch (id) {
    case 'h1': return { t: 3.2 + f / 30, th: 0.4 + f / 60 };
    case 'h3': return { t: 4 };
    case 's1a': return f < 118 ? null : { t: sec(f, 118) * 0.4, th: 0 };
    case 's1b': return { t: 0.85 + sec(f, 140) * 0.8, th: 0 };
    case 's2a': case 's2b': return { t: 3.0 + sec(f, 205), th: 0 };
    case 's3a': return null; case 's3b': return f < 352 ? null : { t: sec(f, 352), th: 0 };
    case 's4a': return { t: sec(f, 352), th: 0 }; case 's4b': case 's5a': case 's5b': return { t: sec(f, 352), th: sec(f, 436) };
    case 's9': return { t: 4.5 + sec(f, 745) };
    case 's14a': case 's14b': return { t: 7 };
    case 's15': return f < 1374 ? { t: 7 } : { t: 7, fall: clamp((f - 1374) / 15) };
    case 's16a': return { t: 7, fall: clamp((f - 1421) / 9) }; case 's16b': return { t: 7, fall: clamp((f - 1438) / 9) };
    case 's16c': return { t: 7, fall: clamp((f - 1455) / 10) }; case 's16d': return { wreck: true };
    case 's17a': case 'p1': return { wreck: true }; case 's17b': return { t: 7, fall: clamp((f - 1541) / 12) };
    case 's17d': return { wreck: true };
  }
  return null; };
const cityF = (f, id) => {
  switch (id) {
    case 'h2': return { t: 3 + sec(f, 37) }; case 's6': return { t: 1.2 + sec(f, 599) }; case 's7': return { t: 0.6 + sec(f, 634) }; case 's11a': return { t: 3.5 + sec(f, 935) };
    case 's17c': return { t: 7, fall: clamp((f - 1594) / 16) }; case 's18c': return { wreck: true };
  } return null; };
const crowdAir = (f, id) => { const cf = cityF(f, id); if (!cf) return null; if (cf.wreck) return { float: 0, drop: 1 }; const fl = Math.min(2.4, 0.25 + 0.32 * (cf.t || 0)); return { float: fl, drop: cf.fall || 0 }; };

// ---------- hero placement (apartment local coords) ----------
const HS = 0.85; // apartment character scale
// standing-at-island, then lifting off and drifting up
const s1Y = (f) => f < 146 ? 0.05 : f < 176 ? 0.05 + 0.03 * E.smooth((f - 146) / 10) : f < 183 ? 0.05 - 0.02 * Math.sin((f - 176) / 7 * Math.PI) : 0.05 + 0.45 * sec(f, 183);
const s2Y = (f) => 1.05 + 0.22 * (1 - Math.exp(-0.8 * sec(f, 205)));

// ---------- cameras ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const carZ = (f) => 26 - 9 * sec(f, 634);
const HPUSH = 1064, hallHero = (f) => { const t = sec(f, 1047), u = Math.max(0, sec(f, HPUSH)); return f < HPUSH ? [-0.05 + 0.04 * t, -3.0 - 0.1 * t] : [-0.027 - 0.45 * u, -3.057 - 0.4 * u]; };
const phoneAt = (f) => { const t = sec(f, 772); if (f < 772) { const h = 0.02 * Math.sin(f * 0.2); return { p: ap(2.05, 1.42 + h, -1.15), r: [0.3 + f * 0.01, 0.4, 0.2] }; }
  return { p: ap(2.05 + 0.55 * t, 1.42 + 0.08 * t, -1.15 - 0.42 * t), r: [0.3 + f * 0.01 + t * 2.2, 0.4 + t * 1.4, 0.2 + t * 0.9] }; };
const C = {
  h1: [K(-20, ap(0.15, 1.88, 1.25), ap(-0.6, 1.55, -2.4), 56), K(36, ap(0.5, 1.92, 1.6), ap(-0.6, 1.5, -2.4), 56, 'linear')],
  h2: [K(37, c(-4, 13, 14), c(0, 3, -40), 56), K(62, c(-2, 16, 6), c(0, 3, -48), 56, 'linear')],
  h3: [K(63, ap(3.6, 1.85, -3.4), ap(4.98, 1.95, -3.6), 32), K(89, ap(3.8, 1.88, -3.45), ap(4.98, 1.95, -3.6), 30, 'linear')],
  s1a: [K(90, ap(-1.85, 1.4, -0.85), ap(-2.0, 1.32, -2.35), 38), K(139, ap(-1.88, 1.41, -1.0), ap(-2.0, 1.33, -2.35), 38, 'linear')],
  s1b: [K(140, ap(-1.88, 1.41, -1.0), ap(-2.0, 1.33, -2.35), 38), K(162, ap(1.9, 2.35, 2.4), ap(-1.2, 0.95, -3.0), 58, 'easeOut'), K(204, ap(1.6, 2.2, 2.0), ap(-1.4, 1.05, -3.0), 56, 'linear')],
  s2a: [K(205, ap(0.35, 0.82, 0.7), ap(-0.3, 1.75, -1.8), 58), K(250, ap(0.25, 0.86, 0.45), ap(-0.3, 1.85, -1.8), 58, 'linear')],
  s2b: [K(251, ap(-0.15, 2.3, -0.45), ap(-0.3, 2.3, -1.8), 40), K(281, ap(-0.16, 2.4, -0.6), ap(-0.3, 2.42, -1.8), 40, 'linear')],
  s3a: [K(282, ap(2.4, 0.98, -2.05), ap(0.9, 0.95, -3.3), 44), K(345, ap(1.35, 1.12, -2.0), ap(0.9, 1.15, -3.35), 44, 'smooth')],
  s3b: [K(346, ap(2.95, 0.2, -2.6), ap(1.6, 0.32, -3.35), 50), K(381, ap(2.85, 0.22, -2.7), ap(1.6, 0.42, -3.35), 50, 'linear')],
  s4a: [K(382, ap(1.5, 0.9, -2.55), ap(1.15, 0.92, -2.78), 40), K(433, ap(1.32, 0.95, -2.38), ap(1.15, 0.98, -2.78), 40, 'linear')],
  s4b: [K(434, ap(2.6, 0.35, -1.15), ap(2.2, 1.4, -3.35), 54), K(482, ap(2.55, 0.4, -1.3), ap(2.2, 1.5, -3.35), 54, 'linear')],
  s5a: [K(483, ap(3.05, 1.2, -2.55), ap(3.45, 1.02, -5.0), 42), K(540, ap(3.15, 1.18, -2.85), ap(3.45, 1.05, -5.0), 42, 'linear')],
  s5b: [K(541, ap(1.6, 1.35, 1.4), ap(3.7, 1.05, -4.4), 60), K(598, ap(1.9, 1.33, 0.9), ap(3.7, 1.1, -4.5), 60, 'linear')],
  s6: [K(599, c(2.5, 3.6, 12), c(0, 4, -30), 60), K(633, c(-6, 22, -6), c(0, 3, -55), 60, 'smooth')],
  s8a: [K(685, of(1.5, 1.4, 6), of(0, 16, -14), 62), K(714, of(0.5, 1.6, 4.5), of(0, 18, -14), 62, 'linear')],
  s8b: [K(715, of(-0.6, 8.7, -11.6), of(-1.2, 8.4, -16.2), 46), K(744, of(-0.1, 8.7, -11.9), of(-0.7, 8.4, -16.2), 46, 'linear')],
  s10a: [K(820, co(-150, 62, 70), co(5, 0, -20), 54), K(877, co(-128, 52, 52), co(5, 0, -24), 54, 'linear')],
  s10b: [K(878, un(-1.5, 2.6, 6), un(0, 3.6, -10), 56), K(934, un(0.6, 2.9, 4), un(0, 3.8, -10), 56, 'linear')],
  s11a: [K(935, c(-2.7, 0.5, -25.4), c(-5.4, 4.2, -31.5), 64), K(985, c(-2.85, 0.48, -26.0), c(-5.4, 5.4, -31.5), 62, 'linear')],
  s14a: [K(1288, ap(3.5, 1.92, -3.75), ap(4.98, 1.95, -3.6), 34), K(1310, ap(3.95, 1.94, -3.7), ap(4.98, 1.95, -3.6), 30, 'easeIn')],
  s14b: [K(1311, ap(2.55, 1.6, -2.35), ap(2.6, 1.52, -3.3), 50), K(1326, ap(2.56, 1.6, -2.4), ap(2.6, 1.52, -3.3), 50, 'linear'), K(1338, ap(2.9, 1.9, -0.6), ap(2.6, 1.5, -3.3), 54, 'easeOut')],
  s15: [K(1339, ap(0.0, 2.5, 2.2), ap(2.4, 1.0, -3.4), 62), K(1372, ap(0.1, 2.5, 2.0), ap(2.4, 1.05, -3.4), 62, 'linear'), K(1388, ap(0.4, 1.05, 1.6), ap(2.4, 0.45, -3.2), 62, 'easeIn'), K(1422, ap(0.6, 1.0, 1.4), ap(2.4, 0.4, -3.2), 62, 'linear')],
  s16a: [K(1423, ap(1.75, 1.45, -1.6), ap(1.1, 0.82, -2.75), 46), K(1440, ap(1.7, 1.38, -1.7), ap(1.1, 0.8, -2.75), 44, 'linear')],
  s16b: [K(1441, ap(0.95, 0.6, 0.7), ap(-0.3, 0.3, -1.2), 48), K(1456, ap(0.9, 0.55, 0.55), ap(-0.3, 0.28, -1.2), 48, 'linear')],
  s16c: [K(1457, ap(2.7, 0.7, -0.2), ap(4.1, 0.75, -2.4), 54), K(1470, ap(2.75, 0.66, -0.35), ap(4.1, 0.6, -2.4), 54, 'linear')],
  s16d: [K(1471, ap(2.3, 1.35, -1.5), ap(2.15, 0.4, -3.9), 56), K(1486, ap(2.3, 1.2, -1.7), ap(2.15, 0.3, -3.9), 56, 'linear')],
  s17a: [K(1487, ap(1.65, 1.45, 0.25), ap(0.95, 0.3, -2.0), 56), K(1537, ap(1.55, 1.3, -0.05), ap(0.95, 0.3, -2.0), 54, 'linear')],
  s17b: [K(1538, ap(0.4, 1.1, 0.6), ap(2.4, 0.5, -3.4), 62), K(1589, ap(0.6, 1.05, 0.3), ap(2.4, 0.45, -3.4), 62, 'linear')],
  s17c: [K(1590, c(4.2, 1.4, 6), c(-0.5, 3.5, -22), 60), K(1650, c(3.8, 1.3, 3.5), c(-0.5, 2.2, -22), 60, 'linear')],
  s17d: [K(1651, ap(2.1, 1.15, 1.3), ap(2.9, 0.62, -3.7), 52), K(1706, ap(2.35, 0.98, -0.5), ap(2.8, 0.62, -3.6), 48, 'smooth')],
  s18a: [K(1707, co(-46, 10, 46), co(15, 0, -15), 58), K(1750, co(-40, 9, 38), co(15, 0, -18), 58, 'linear')],
  s18b: [K(1751, co(-150, 46, 70), co(-330, 0, -60), 60), K(1780, co(-165, 44, 60), co(-340, 0, -70), 60, 'linear')],
  s18c: [K(1781, c(2.5, 0.5, 8), c(0, 14, -40), 66), K(1810, c(2.2, 0.45, 6.5), c(0, 15, -40), 66, 'linear')],
  p1: [K(1928, ap(2.8, 1.3, 1.5), ap(2.5, 1.1, -1.7), 50), K(1984, ap(2.6, 1.4, -0.4), ap(2.5, 1.32, -1.7), 42, 'smooth'), K(1990, ap(2.58, 1.4, -0.5), ap(2.5, 1.3, -1.7), 42, 'linear')],
};
// s7: tracking the car; s9: follow the phone; s11b: pull out to space; s13: orbit
const H11 = vn([0.55, 0.62, 0.56]), D11 = vn(vs([-0.6, 0.2, 1], vm(H11, vd([-0.6, 0.2, 1], H11)))), P11 = va(S0, vm(H11, ER + 0.02));
const pullOut = (f) => { const t = clamp((f - 986) / 56), e = 1 - (1 - t) * (1 - t), D_ = 0.03 * Math.pow(26 / 0.03, e), head = va(P11, vm(H11, 0.0025)), w = E.smooth(clamp((D_ - 3) / 14));
  return { pos: va(va(head, vm(D11, D_)), vm(H11, D_ * 0.25)), look: va(head, vm(H11, -0.45 * Math.min(D_, ER) * w)), fov: 46, near: Math.min(0.25, Math.max(0.0005, D_ * 0.04)) }; };
const SUNL = vs(SUN, [5000, 0, 0]), R0 = Math.hypot(SUNL[0], SUNL[2]), A0 = Math.atan2(-SUNL[2], -SUNL[0]);
const earthPos = (f) => { const a = A0 + (f - 1123) * 0.0009; return [SUNL[0] + R0 * Math.cos(a), 0, SUNL[2] + R0 * Math.sin(a)]; };
const orbitCam = (f) => { const E_ = earthPos(f), ws = vs(E_, SUNL), u = vn(ws), side = vn(vx([0, 1, 0], u));
  if (f < 1206) { const t = (f - 1123) / 82, a = -0.55 + 0.5 * t, d = 62 - 6 * t; const dir = vn(va(vm(u, Math.cos(a)), vm(side, Math.sin(a)))); return { pos: va(s(...E_), va(vm(dir, d), [0, 20 - 4 * t, 0])), look: s(...lerp3(E_, SUNL, 0.45)), fov: 46 }; }
  const t = (f - 1206) / 81; return { pos: va(s(...E_), va(va(vm(u, 26 - 3 * t), vm(side, -14 + 4 * t)), [0, 5.5, 0])), look: s(...lerp3(E_, SUNL, 0.18)), fov: 48 }; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)), rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); return { fw, rt, up }; };
const KICKS = [{ f: 0, a: 0.02 }, { f: 183, a: 0.012 }, { f: 1374, a: 0.05 }, { f: 1429, a: 0.03 }, { f: 1446, a: 0.04 }, { f: 1478, a: 0.035 }, { f: 1500, a: 0.02 }, { f: 1547, a: 0.05 }, { f: 1600, a: 0.03 }, { f: 1662, a: 0.015 }];
const WHIPS = [{ f: -17, s: 1 }, { f: 1047, s: 1 }, { f: 37, s: 1 }, { f: 599, s: -1 }, { f: 820, s: 1 }, { f: 1123, s: -1 }, { f: 1590, s: 1 }, { f: 1707, s: -1 }, { f: 1861, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const camAt_ = (f) => { const S = shotAt_(f); let cm;
  if (S.id === 's7') { const z = carZ(f); const pk = E.smooth(clamp((f - 652) / 26)); cm = { pos: c(4.4 - 1.6 * pk, 1.3 - 0.75 * pk, z - 0.3 - 0.6 * sec(f, 634) * (1 - pk) - 7.2 * pk), look: c(-2, 1.0 + 0.5 * pk, z - 0.3 + 0.6 * pk), fov: 46 - 4 * pk }; }
  else if (S.id === 's9') { const P_ = phoneAt(f).p, t = clamp((f - 745) / 74); cm = { pos: va(P_, [-0.9 + 0.2 * t, 0.25, 1.35 - 0.2 * t]), look: va(P_, [0.05 - 0.25 * (1 - t), -0.15, 0]), fov: 54 }; }
  else if (S.id === 's11b') cm = pullOut(f);
  else if (S.id === 'diag') { const d = ER * (7.6 - 0.5 * clamp((f - 1047) / 75)); cm = { pos: va(S0, [0, d, 0.02 * d]), look: S0, fov: 50 }; }
  else if (S.id === 's4a') { const t = sec(f, 352), cp = ap(1.15 - 0.075 * t, 0.83 + 0.1 * t, -2.78 + 0.11 * t), a = 0.5 - 0.6 * clamp((f - 382) / 51); cm = { pos: va(cp, [Math.sin(a) * 0.62, 0.1, Math.cos(a) * 0.62]), look: va(cp, [0, 0.07, 0]), fov: 40 }; }
  else if (S.id === 's13a' || S.id === 's13b') cm = orbitCam(f);
  else cm = camFromKeys(C[S.id], f, { kicks: KICKS });
  if (['s7', 's9', 's11b', 's13a', 's13b'].includes(S.id)) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (d % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (S.id === 's7') { cm.pos = va(cm.pos, [0, 0.03 * Math.sin(f * 0.9), 0]); cm.roll += 0.8 * Math.sin(f * 0.31); }
  if (S.id === 's15' && f >= 1374 && f < 1380) cm.flash = 0.25 * (1 - (f - 1374) / 6);
  if (S.id === 'p1' && f >= 1970 && f < 1977) cm.roll += (f % 2 ? -1 : 1) * 1.4 * (1 - (f - 1970) / 7);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dofAt_ = (f) => { const S = shotAt_(f), Cm = camAt_(f); const fo = (p, kk = 7) => ({ focus: dist(Cm.pos, p), cinf: kk });
  switch (S.id) {
    case 'h1': return fo(ap(-0.6, 1.95, -2.25), 5); case 's1a': return fo(ap(-2.0, 1.42, -2.35), 5); case 's2b': return fo(ap(-0.3, 2.4, -1.8), 5);
    case 's3a': return fo(ap(0.9, 1.1, -3.35), 6); case 's3b': return fo(ap(1.6, 0.3, -3.35), 6); case 's4a': return { focus: 0.63, cinf: 8 }; case 's4b': return fo(ap(2.2, 1.6, -3.35), 5);
    case 's5a': return fo(ap(3.45, 1.1, -5.0), 7); case 's8b': return fo(of(-1.2, 8.4, -16.0), 6); case 's9': return fo(phoneAt(f).p, 6); case 's14a': return fo(ap(4.98, 1.95, -3.6), 4); case 'h3': return fo(ap(4.98, 1.95, -3.6), 4);
    case 's14b': return f < 1326 ? fo(ap(2.6, 1.65, -3.3), 6) : { focus: 10, cinf: 0 }; case 's16a': return fo(ap(1.15, 0.85, -2.75), 5); case 's16b': return fo(ap(-0.3, 0.3, -1.2), 5);
    case 's17a': return fo(ap(0.95, 0.2, -1.95), 5); case 's17d': return fo(ap(2.5, 0.65, -3.0), 4); case 'p1': return fo(ap(2.5, 1.35, -1.7), 5); case 's11a': return fo(c(-5.0, 1.8, -29.6), 4);
    case 's11b': return f < 1000 ? { focus: dist(Cm.pos, P11), cinf: 6, near: 0.3 } : { focus: 10, cinf: 0 };
  }
  return { focus: 10, cinf: 0 }; };

// ---------- world state ----------
const worldAt_ = (f) => { const S = shotAt_(f), W = {}, id = S.id;
  W.crowd = { city: { pose: 0 }, cityMid: { hide: true }, roof: { hide: true }, field: { pose: 0 }, park: { pose: 7 }, beach: { pose: 7 }, stad: { pose: 7 }, plat: { pose: 7 } };
  W.crowd.city = { hide: true };
  W.float = {}; const af = aptF(f, id); if (af) W.float.apt = af; const cf = cityF(f, id); if (cf) W.float.city = cf;
  if (['s8a', 's8b'].includes(id)) W.float.office = { t: 3 + sec(f, 685) };
  if (id === 's7') { const lf = E.smooth(clamp((f - 634) / 24)); W.car = { x: -2, y: 0.02 + 1.05 * lf + 0.05 * Math.sin(f * 0.21) * lf, z: carZ(f), pitch: -0.07 * lf + 0.025 * Math.sin(f * 0.17) * lf, roll: 0.13 * lf * Math.sin(f * 0.09 + 0.6), yaw: 0.08 * Math.sin(sec(f, 640) * 1.3) * lf }; }
  // coffee blob
  if (['s4a', 's4b'].includes(id)) W.coffee = { t: Math.max(0, sec(f, 388) * 1.6) };
  if (id === 'h1') W.coffee = { t: 2.5 + f / 30 };
  if (['s14a', 's14b', 's15', 's16a', 's16b', 's16c', 's16d'].includes(id)) W.coffee = { t: 3.5, fall: 0 };
  if ((id === 's15' && f >= 1374) || ['s16a', 's16b', 's16c', 's16d'].includes(id)) { W.cupDrop = 0; W.puddle = 0; W.shards = false; }
  if (id === 's17a') { const k = clamp((f - 1488) / 12); W.cupDrop = k; W.coffee = k < 1 ? { t: 3.5, fall: 0 } : null; W.puddle = k < 1 ? 0 : E.easeOut(clamp((f - 1500) / 10)); W.shards = f >= 1500; if (!W.coffee) delete W.coffee; }
  if (id === 's9') W.phone = phoneAt(f);
  if (id === 'diag') { W.earthRot = 0.5 + (f - 1047) * 0.012; W.earthTilt = 0; W.moon = false; W.noCl = false; }
  // seas
  if (id === 's10a') W.sea = { g: 0.3 + 0.7 * E.smooth(clamp((f - 820) / 45)), gt: 1, drops: 0.7 * E.smooth(clamp((f - 826) / 16)), lt: sec(f, 820) + 1.2 };
  if (id === 's18a' || id === 's18b') W.sea = { storm: 1, g: 0.25, gt: 1 };
  if (id === 's10b') W.under = { t: sec(f, 878) };
  // Earth + Sun
  if (id === 's11b') { W.earthRot = 0.9; W.moon = false; }
  if (id === 's13a' || id === 's13b') { W.earthOff = earthPos(f); W.earthRot = 1.2 + f * 0.002; W.orbit = { op: 0.55 }; W.moon = false; }
  // wall clock: 10-second sector
  if (['h3', 's14b', 's15', 's5b', 's9', 's1b', 's2a'].includes(id)) { const sv = id === 'h3' ? 6 + (f - 63) * 0.12 : id === 's14a' ? 7.6 + (f - 1288) * 0.1 : id === 's14b' ? 9.9 : id === 's15' ? Math.min(10, 9.9 + (f - 1339) * 0.01) : Math.min(9, sec(f, 140) * 0.8 + 0.5);
    W.aclock = { s: q(sv, 1), warn: id === 's14a' || id === 's14b' || id === 's15', timer: ['h3', 's14a', 's14b', 's15'].includes(id) }; }
  return W; };

// ---------- 2D cards: people, dog, fish ----------
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => Tn.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const TINT = { kitchen: '#fff6ea', kitchenWarm: '#fff2e0', living: '#fff6ee', memory: '#fff0dc', memoryCity: '#fff0dc', wreck: '#f8f8ff', wreckLate: '#f6f4ff', hall: '#ffffff', city: '#ffffff', cityStorm: '#e4e8f0', office: '#ffffff', coast: '#ffffff', coastStorm: '#e8ecf4', under: '#d8f4ff', space: '#ffffff' };
const cyc = (f, seed, list, per = 24) => list[Math.floor((f + seed * 17) / per) % list.length];
const PEOPLE = ['jA', 'jG', 'jB', 'jH', 'jC', 'jJ', 'jF', 'jK', 'jD', 'jL', 'jI', 'jM', 'jE'];
const INK = '#17131a';
// brown dog with floppy ears, front view. o: {mode: 'float'|'sit'|'land', ph, expr: 'confused'|'happy'|'dazed'|'worried', blink, look}
const dogCard = (p, o) => { const g = p.g, lw = 10, BR = '#a0663a', DK = '#5e3820', LT = '#e2b88a'; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
  const ph = o.ph || 0, sit = o.mode === 'sit', land = o.mode === 'land', fl = o.mode === 'float';
  const by = sit ? 760 : land ? 840 : 700, hx = 175, hy = sit ? 520 : land ? 700 : 560;
  const leg = (x, y, ang, len = 150) => { g.save(); g.translate(x, y); g.rotate(ang); g.fillStyle = BR; g.beginPath(); g.roundRect(-20, -10, 40, len, 20); g.fill(); g.stroke(); g.fillStyle = LT; g.beginPath(); g.ellipse(-6, len - 6, 28, 18, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
  // far legs (darker) then tail
  const legs = (far) => { const d = far ? 18 : 0, ys = by + 40;
    if (fl) { leg(250 + d, ys, 0.45 * Math.sin(ph + (far ? 1.6 : 0))); leg(420 + d, ys, -0.45 * Math.sin(ph + (far ? 4.7 : 3.1))); }
    else if (land) { leg(250 + d, ys - 20, far ? 1.2 : 1.45, 140); leg(430 + d, ys - 20, far ? -1.2 : -1.45, 140); }
    else if (sit) { leg(260 + d, ys - 20, 0.08, 170); g.save(); g.translate(420 + d, ys + 30); g.fillStyle = BR; g.beginPath(); g.ellipse(0, 0, 70, 52, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
    else { leg(250 + d, ys, 0.05); leg(430 + d, ys, -0.05); } };
  g.filter = 'brightness(0.78)'; legs(true); g.filter = 'none';
  const tb = sit ? [470, by + 20] : [495, by - 10]; g.lineWidth = 34; g.beginPath(); g.moveTo(tb[0], tb[1]); g.quadraticCurveTo(tb[0] + 70, tb[1] - 20 + 25 * Math.sin(ph * 1.5), tb[0] + 60 + 20 * Math.sin(ph * 1.5), tb[1] - 110); g.stroke(); g.strokeStyle = BR; g.lineWidth = 20; g.stroke(); g.strokeStyle = INK; g.lineWidth = lw;
  // body (horizontal bean; sitting = tilted)
  g.save(); g.translate(sit ? 360 : 345, by); if (sit) g.rotate(-0.55); g.fillStyle = BR; g.beginPath(); g.ellipse(0, 0, 165, 82, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = LT; g.beginPath(); g.ellipse(-10, 40, 95, 34, 0, 0, 7); g.fill(); g.restore();
  legs(false);
  // neck + collar
  g.fillStyle = BR; g.beginPath(); g.moveTo(hx + 10, hy + 40); g.lineTo(hx + 120, by - 50); g.lineTo(hx + 90, by + 30); g.lineTo(hx - 10, hy + 90); g.closePath(); g.fill();
  g.strokeStyle = '#d23a3a'; g.lineWidth = 22; g.beginPath(); g.moveTo(hx + 55, hy + 40); g.lineTo(hx + 20, hy + 110); g.stroke(); g.strokeStyle = INK; g.lineWidth = lw; g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(hx + 30, hy + 122, 14, 0, 7); g.fill(); g.stroke();
  // head + long snout
  g.fillStyle = BR; g.beginPath(); g.ellipse(hx, hy, 92, 82, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = LT; g.beginPath(); g.moveTo(hx - 40, hy - 10); g.bezierCurveTo(hx - 120, hy - 20, hx - 165, hy + 5, hx - 160, hy + 40); g.bezierCurveTo(hx - 155, hy + 75, hx - 90, hy + 80, hx - 30, hy + 62); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.ellipse(hx - 158, hy + 18, 22, 17, -0.2, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(hx - 164, hy + 12, 6, 4, 0, 0, 7); g.fill();
  const ex = o.expr || 'confused', ly = o.look ?? 0;
  g.lineWidth = 7; g.beginPath(); if (ex === 'happy') { g.moveTo(hx - 140, hy + 52); g.quadraticCurveTo(hx - 95, hy + 82, hx - 55, hy + 50); g.stroke(); g.fillStyle = '#e86a7a'; g.beginPath(); g.ellipse(hx - 92, hy + 78, 16, 22, 0.2, 0, Math.PI); g.fill(); g.stroke(); }
  else if (ex === 'worried' || ex === 'confused') { g.moveTo(hx - 135, hy + 60); g.quadraticCurveTo(hx - 115, hy + 48, hx - 95, hy + 60); g.quadraticCurveTo(hx - 75, hy + 70, hx - 55, hy + 56); g.stroke(); }
  else { g.moveTo(hx - 135, hy + 58); g.lineTo(hx - 60, hy + 58); g.stroke(); } g.lineWidth = lw;
  // eye
  const exx = hx - 20, eyy = hy - 18; if (o.blink) { g.beginPath(); g.moveTo(exx - 22, eyy); g.lineTo(exx + 22, eyy); g.stroke(); }
  else if (ex === 'dazed') { g.lineWidth = 7; g.beginPath(); for (let a = 0; a < 12; a += 0.3) g.lineTo(exx + Math.cos(a) * a * 1.8, eyy + Math.sin(a) * a * 1.8); g.stroke(); g.lineWidth = lw; }
  else { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(exx, eyy, 26, ex === 'worried' ? 34 : 30, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(exx - 8 + 4 * (o.lx || 0), eyy + 12 * ly, 12, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(exx - 4, eyy + 12 * ly - 5, 4, 0, 7); g.fill(); }
  if (ex === 'confused' || ex === 'worried') { g.lineWidth = 9; g.beginPath(); g.moveTo(exx - 30, eyy - 38); g.lineTo(exx + 22, eyy - 52); g.stroke(); g.lineWidth = lw; }
  // floppy ear (flaps up when floating)
  const flap = fl ? -0.5 - 0.35 * Math.sin(ph * 0.8) : land ? -0.3 : 0.08; g.save(); g.translate(hx + 30, hy - 55); g.rotate(flap); g.fillStyle = DK; g.beginPath(); g.moveTo(-25, 0); g.bezierCurveTo(-10, -30, 55, -25, 60, 20); g.bezierCurveTo(70, 90, 60, 150, 30, 165); g.bezierCurveTo(0, 175, -20, 140, -15, 90); g.bezierCurveTo(-12, 50, -30, 25, -25, 0); g.fill(); g.stroke(); g.restore();
  if (o.q) { g.font = '900 150px Arial Black, Arial'; g.textAlign = 'center'; g.lineWidth = 14; g.strokeText('?', 300, hy - 130); g.fillStyle = '#f2c84a'; g.fillText('?', 300, hy - 130); }
  g.restore(); };
const fishCard = (p, col, ph) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12; const y = 600;
  g.fillStyle = col; g.beginPath(); g.moveTo(470, y); g.lineTo(560, y - 70 + 15 * Math.sin(ph)); g.lineTo(560, y + 70 + 15 * Math.sin(ph)); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(320, y, 170, 95, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(300, y - 30, 110, 30, 0, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 8; for (const x of [330, 380]) { g.beginPath(); g.arc(x, y, 60, -0.8, 0.8); g.stroke(); }
  g.fillStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(215, y - 25, 30, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(207, y - 22, 13, 0, 7); g.fill();
  g.beginPath(); g.moveTo(165, y + 25); g.quadraticCurveTo(180, y + 38, 196, y + 30); g.stroke(); g.restore(); };
const actorsAt_ = (f, Tn) => {
  const S = shotAt_(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, ...ex }));
  const hero = (o, pos, ex = {}) => A('hero', 11, o, pos, { s: HS, ...ex });
  const flail = (k = 0) => ({ L: Math.floor((f + k) / 5) % 2 ? 'up' : 'wave', R: Math.floor((f + k) / 5) % 2 ? 'wave' : 'up', wv: f * 0.7, kick: f * 0.45 });
  const dog = (o, pos, sc = 0.62, ex = {}) => out.push({ key: 'dog' + JSON.stringify(o), draw: (p) => dogCard(p, o), x: pos[0], y: pos[1], z: pos[2], s: sc, tint, ...ex });
  const people = (list) => list.forEach(([who, sd, pos, o, ex]) => A(who, sd, o, pos, ex || {}));
  const ped = (who, sd, pos, o, roll, ex = {}) => A(who, sd, o, pos, { roll: q(roll, 2), ground: 0, ...ex });
  const floaters = (base, list) => list.forEach(([who, x, y, z, r, k], i) => ped(who, 21 + i + base, c(x, y + 0.15 * Math.sin(f * 0.07 + i * 1.9), z), { expr: cyc(f, 21 + i, ['yell', 'laugh', 'shock', 'amazed'], 18 + i * 3), ...flail(k) }, r + 0.12 * Math.sin(f * 0.05 + i)));
  switch (id) {
    case 'h1': hero({ expr: f < 14 ? 'shock' : cyc(f, 3, ['yell', 'shock'], 10), lines: f * 0.6, sweat: true, ...flail(), L: 'up', R: 'wave' }, ap(-0.6, 0.7 + 0.04 * Math.sin(f * 0.2), -2.25), { roll: q(0.12 * Math.sin(f * 0.12), 2), ground: 0 });
      dog({ mode: 'float', ph: f * 0.5, expr: 'confused', look: 0.6 }, ap(2.6, 1.1, -4.6), 0.48, { blob: false, roll: q(0.2 * Math.sin(f * 0.1), 2) }); break;
    case 'h2': floaters(0, [['jA', -2.5, 1.2, -14, 0.3, 3], ['jF', 1.8, 2.0, -18, -0.4, 7], ['jC', 3.5, 1.5, -10, 0.6, 1], ['jH', -1.0, 2.6, -24, -0.2, 5], ['jB', -5.2, 0.6, -16, 0.15, 2], ['jK', 5.3, 0.9, -22, -0.3, 4], ['jJ', 0.5, 3.4, -30, 1.0, 6], ['jE', -4.8, 1.8, -34, -0.7, 8]]); break;
    case 's1a': hero({ expr: f < 112 ? 'happy' : f < 122 ? 'curious' : 'amazed', L: 'hang', R: f < 115 ? 'spoon' : 'hang', look: f > 122 ? 0.5 : 0, headTilt: f > 125 ? -6 : 0 }, ap(-2.0, 0.05 + 0.015 * Math.sin(f * 0.15), -2.35), { ground: 0 }); break;
    case 's1b': { const y = s1Y(f), cr = f >= 176 && f < 183 ? Math.sin((f - 176) / 7 * Math.PI) : 0;
      hero({ expr: f < 170 ? 'curious' : f < 183 ? 'focused' : cyc(f, 5, ['laugh', 'amazed', 'laugh'], 14), crouch: q(cr * 0.6, 2), L: f >= 183 ? 'up' : 'hang', R: f >= 183 ? 'up' : 'hang', kick: f >= 186 ? f * 0.25 : undefined, kickAmp: 0.5 }, ap(-2.0 + 1.0 * E.smooth(clamp((f - 183) / 30)), y, -2.35 + 0.4 * E.smooth(clamp((f - 183) / 30))), { ground: 0 }); break; }
    case 's2a': hero({ expr: cyc(f, 7, ['worried', 'yell', 'worried'], 16), L: 'reach', lift: 0.0, R: 'wave', wv: f * 0.6, kick: f * 0.5, sweat: f > 225 }, ap(-0.3, s2Y(f), -1.8), { ground: 0, roll: q(0.08 * Math.sin(f * 0.15), 2) }); break;
    case 's2b': hero({ expr: f < 266 ? 'worried' : 'scared', sweat: true, L: 'reach', R: 'reach', kick: f * 0.5 }, ap(-0.3, s2Y(f), -1.8), { ground: 0 }); break;
    case 's3a': hero({ expr: f < 318 ? 'happy' : cyc(f, 9, ['smirk', 'happy'], 14), crouch: 0.9, L: 'hang', R: f % 40 < 18 ? 'spoon' : 'hang', look: 0.2 }, ap(0.9, 0.05, -3.16)); break;
    case 's3b': { const y = f < 352 ? 0 : Math.min(0.42, 0.08 * E.smooth((f - 352) / 8) + 0.3 * sec(f, 358)); hero({ expr: f < 360 ? 'curious' : 'amazed', crouch: f < 360 ? 0.9 : 0.4, L: f < 360 ? 'hang' : 'up', R: f < 360 ? 'hang' : 'wave', wv: f * 0.4, kick: f >= 360 ? f * 0.3 : undefined, kickAmp: 0.6 }, ap(1.6, 0.02 + y, -3.35), { ground: 0 }); break; }
    case 's4a': break;
    case 's4b': hero({ expr: f < 450 ? 'amazed' : 'shock', lines: f > 450 ? f * 0.6 : 0, crouch: 0.6, L: 'up', R: 'hang', kick: f * 0.3, kickAmp: 0.6 }, ap(2.2, 0.72 + 0.12 * sec(f, 434), -3.35), { ground: 0, roll: q(0.06 * Math.sin(f * 0.1), 2) }); break;
    case 's5a': dog({ mode: 'float', ph: f * 0.55, expr: f < 515 ? 'confused' : 'worried', look: 0.8, lx: Math.sin(f * 0.05), blink: blinkAt(f, 61), q: f > 520 }, ap(3.45, 0.72 + 0.05 * Math.sin(f * 0.12), -5.0), 0.5, { roll: q(0.1 * Math.sin(f * 0.08), 2), ground: 0.55 }); break;
    case 's5b': dog({ mode: 'float', ph: f * 0.55, expr: 'worried', look: 0.8 }, ap(3.45, 0.78 + 0.05 * Math.sin(f * 0.12), -5.0), 0.5, { roll: q(0.1 * Math.sin(f * 0.08), 2), ground: 0.55 });
      hero({ expr: cyc(f, 13, ['worried', 'curious'], 20), L: 'reach', R: 'wave', wv: f * 0.5, kick: f * 0.3, kickAmp: 0.7 }, ap(2.0, 1.25 + 0.03 * Math.sin(f * 0.15), -1.9), { ground: 0, roll: q(-0.25 + 0.05 * Math.sin(f * 0.1), 2) }); break;
    case 's6': floaters(10, [['jA', -5.2, 1.4, -12, 0.4, 2], ['jG', 5.4, 2.2, -20, -0.6, 4], ['jK', -5.6, 3.0, -30, 1.0, 6], ['jJ', 5.2, 1.0, -8, 0.2, 1], ['jB', 0.5, 2.6, -16, -0.3, 3], ['jM', -2.6, 0.8, -6, 0.5, 5], ['jD', 3.2, 3.6, -26, -1.1, 7], ['jI', -1.5, 4.2, -36, 0.8, 9]]); break;
    case 's7': { const z = carZ(f), cy_ = worldAt_(f).car.y; A('driver', 33, { expr: cyc(f, 33, ['scared', 'yell', 'shock'], 12), L: 'up', R: 'up', sweat: true, lines: f * 0.6 }, c(-1.65, cy_ + 0.48, z - 0.1), { s: 0.56, blob: false, shadow: false });
      floaters(20, [['jB', -5.8, 1.6, z - 6, 0.5, 2], ['jM', -6.0, 2.4, z - 12, -0.7, 5], ['jF', -5.4, 0.7, z - 3, 0.2, 1], ['jH', -6.4, 3.2, z - 16, 1.1, 4]]); break; }
    case 's8a': for (let i = 0; i < 12; i++) { const fl = 1 + (i % 6), x = -10 + (i * 3.7) % 20 + 0.9 * Math.sin(f * 0.04 + i * 1.3), y = fl * 3.5 + 0.6 + 0.045 * (f - 685) + 0.25 * Math.sin(f * 0.11 + i), z = -14.8 - (i % 3) * 1.2; A(['office', 'jE', 'jK', 'jD', 'jF', 'jI'][i % 6], 40 + i, { expr: cyc(f, 40 + i, ['shock', 'yell', 'scared', 'amazed'], 14), ...flail(i) }, of(x, y, z), { roll: q(0.6 * Math.sin(i * 1.7) + (i % 2 ? 1 : -1) * 0.03 * (f - 685), 2), blob: false, s: 1.3 }); } break;
    case 's8b': { const x = -1.2 + 0.004 * (f - 715); A('office', 41, { expr: cyc(f, 41, ['scared', 'yell'], 10), sweat: true, L: 'reach', lift: -0.2, R: 'wave', wv: f * 0.6, kick: f * 0.5 }, of(x, 8.3 + 0.05 * Math.sin(f * 0.2), -15.55), { roll: q(-0.55 + 0.08 * Math.sin(f * 0.15), 2), blob: false });
      A('jK', 44, { expr: 'shock', ...flail(3) }, of(2.6, 7.9, -18.6), { roll: 0.5, blob: false }); break; }
    case 's9': { const t = sec(f, 745); hero({ expr: f < 770 ? 'focused' : f < 780 ? 'shock' : cyc(f, 15, ['worried', 'squint'], 16), L: 'hang', R: f < 778 ? 'hip' : 'wave', wv: f * 0.4, kick: f * 0.25, kickAmp: 0.5 }, ap(1.5 + 0.05 * t, 0.5, -1.05), { ground: 0, roll: q(-0.15 + 0.03 * Math.sin(f * 0.1), 2) }); break; }
    case 's10b': for (let i = 0; i < 7; i++) { const dir = i % 2 ? 1 : -1, x = dir * (-9 + ((f * (0.06 + i * 0.012) + i * 3.1) % 18)), y = 1.5 + i * 0.75 + 0.2 * Math.sin(f * 0.1 + i), z = -3 - (i * 2.3) % 12;
        out.push({ key: 'fish' + i + Math.floor(f / 3) % 4, draw: (p) => fishCard(p, ['#f2a03a', '#e8402a', '#f2c84a', '#3ab0d0', '#e86a9a', '#8a5ad0', '#f2a03a'][i], Math.floor(f / 3) % 4 * 1.57), x: un(x, y, z)[0], y: un(x, y, z)[1], z: un(x, y, z)[2], s: 0.55 + (i % 3) * 0.2, tint, flip: dir > 0, blob: false, shadow: false }); } break;
    case 's11a': A('hero', 11, { expr: f < 955 ? 'scared' : f < 972 ? 'squint' : 'curious', L: 'cross', R: 'cross', look: -0.8, headTilt: -8, kick: f * 0.2, kickAmp: 0.4 }, c(-5.0, 0.25 + 0.08 * Math.sin(f * 0.1), -29.6), { s: 0.9, blob: true, ground: 0, roll: q(0.05 * Math.sin(f * 0.07), 2) }); floaters(30, [['jC', -7.2, 2.6, -34, 0.6, 2], ['jG', -2.6, 3.4, -35, -0.5, 4], ['jK', -7.8, 5.2, -39, 1.2, 6], ['jA', -2.2, 1.0, -33.5, 0.25, 1]]); break;
    case 's11b': { if (f > 989) break; const p = va(P11, [0, 0, 0]); A('hero', 11, { expr: 'curious', L: 'wave', R: 'hang', wv: f * 0.4 }, p, { s: 0.0011, blob: false, shadow: false, tint: '#ffffff' }); break; }
    case 's13a': case 's13b': break; case 's13_old': { const E_ = earthPos(f); const cm_ = camAt_(f), B_ = camBasis(cm_), hp = va(va(va(s(...E_), vm(B_.rt, -ER * 1.25)), vm(B_.up, ER * 0.55)), vm(B_.fw, -ER * 0.3)); A('hero', 11, { expr: 'amazed', L: 'wave', R: 'hang', wv: f * 0.3 }, hp, { s: 0.55, blob: false, shadow: false, tint: '#ffffff', roll: 0.3 }); break; }
    case 's14b': hero({ expr: f < 1320 ? 'laugh' : f < 1326 ? 'curious' : 'scared', lines: f >= 1326 ? f * 0.6 : 0, sweat: f >= 1326, L: f < 1320 ? 'up' : 'reach', R: f < 1320 ? 'wave' : 'up', wv: f * 0.4, kick: f * 0.3 }, ap(2.6, 0.45, -3.3), { ground: 0 }); break;
    case 's15': { const fl = f < 1374 ? 0 : clamp((f - 1374) / 15), y = 0.55 * (1 - fl * fl); hero({ expr: f < 1374 ? 'scared' : 'yell', sweat: true, lines: f * 0.6, ...flail() }, ap(2.6, y + 0.03 * Math.sin(f * 0.2), -1.6), { ground: 0, roll: q(f < 1374 ? 0.1 * Math.sin(f * 0.1) : 0.4 * fl, 2) });
      dog({ mode: f < 1380 ? 'float' : 'land', ph: f * 0.6, expr: f < 1374 ? 'worried' : 'dazed' }, ap(3.45, 0.55 + 0.4 * (1 - fl * fl), -5.0), 0.5, { ground: 0.55 }); break; }
    case 's16d': { const fl = clamp((f - 1471) / 7), y = 0.7 * (1 - fl * fl); hero({ expr: f < 1478 ? 'yell' : 'dazed', crouch: f < 1478 ? 0 : 1, ...(f < 1478 ? flail() : { L: 'hang', R: 'hang' }) }, ap(2.85, f < 1478 ? 0.08 + y : 0, -3.9), { ground: 0, roll: q(f < 1478 ? 0.3 : 0.1 * Math.sin((f - 1478) * 0.8) * Math.exp(-(f - 1478) * 0.2), 2) }); break; }
    case 's17a': hero({ expr: f < 1502 ? 'dazed' : f < 1512 ? 'shock' : 'squint', crouch: 1, L: 'hang', R: f < 1502 ? 'hang' : 'temple' }, ap(1.22, 0, -1.75), { ground: 0, roll: q(0.04 * Math.sin(f * 0.2), 2) }); break;
    case 's17d': case 'p1': {
      const sit = id === 's17d'; const ex = id === 's17d' ? (f < 1675 ? 'dazed' : 'squint') : (f < 1955 ? 'squint' : f < 1970 ? 'stubborn' : 'dazed');
      const lk = id === 'p1' && f >= 1958 && f < 1970 ? -0.8 : 0; const pos = sit ? ap(2.45, 0, -3.0) : ap(2.5, 0, -1.7);
      hero({ expr: ex, crouch: sit ? 1 : 0, L: 'hang', R: id === 'p1' && f < 1960 ? 'shrug' : 'hang', look: lk, headTilt: lk ? -8 : 0, sweat: id === 'p1', lines: id === 'p1' && f >= 1970 ? f * 0.6 : 0, crouch: id === 'p1' && f >= 1970 && f < 1976 ? 0.25 * Math.sin((f - 1970) / 6 * Math.PI) : (sit ? 1 : 0) }, pos, { ground: 0 });
      const dl = id === 's17d' ? clamp((f - 1655) / 7) : 1; dog({ mode: id === 's17d' && f < 1668 ? (dl < 1 ? 'float' : 'land') : 'stand', ph: f * 0.5, expr: id === 's17d' && f < 1690 ? 'dazed' : 'worried', blink: blinkAt(f, 61), look: 0.3 }, ap(3.45, 0.6 + 0.9 * (1 - dl * dl), -4.9), 0.5, { ground: 0.55 }); break; }
    case 's17c': { const L_ = [['jA', -2.45, -10, 0.5, 1], ['jF', 0.95, -12, -0.4, 3], ['jC', 3.65, -9, 0.7, 5], ['jH', -3.25, -16, -0.6, 2], ['jB', 4.9, -14, 0.4, 4], ['jK', -2.8, -21, -0.8, 6], ['jJ', 1.65, -18, 1.0, 7]];
      L_.forEach(([who, x, z, r, k], i) => { const t0 = 1594 + (i % 4) * 2, dr = clamp((f - t0) / 14), y = (1.0 + (i % 3) * 0.55) * (1 - dr * dr), down = dr >= 1;
        ped(who, 40 + i, c(x, y + 0.02, z), down ? { expr: ['dazed', 'squint', 'dazed', 'worried'][i % 4], crouch: i % 2 ? 1 : 0.8, L: i % 3 ? 'hang' : 'temple', R: 'hang' } : { expr: i % 2 ? 'yell' : 'scared', ...flail(k) }, down ? 0 : r); }); break; }
    case 's19a': hero({ expr: cyc(f, 19, ['laugh', 'happy', 'laugh'], 15), blush: true, L: 'up', R: 'reach', lift: 0.6, kick: f * 0.2, kickAmp: 0.5 }, ap(1.2 + 0.4 * sec(f, 1811), 0.5 + 0.08 * Math.sin(f * 0.08), -2.4), { ground: 0, roll: q(-0.3 + 0.3 * Math.sin(f * 0.05), 2) });
      dog({ mode: 'float', ph: f * 0.5, expr: 'happy', look: 0 }, ap(3.2, 1.1, -4.6), 0.5, { roll: q(0.3 * Math.sin(f * 0.06), 2), ground: 0.55 }); break;
    case 's19b': people([['jA', 21, c(-1.5, 2.2 + 0.2 * Math.sin(f * 0.1), -10), { expr: 'laugh', blush: true, L: 'up', R: 'up', kick: f * 0.2 }, { roll: 0.5, ground: 0 }], ['jB', 22, c(1.4, 3.0, -13), { expr: 'happy', L: 'wave', R: 'up', wv: f * 0.4 }, { roll: -0.8, ground: 0 }],
      ['jJ', 23, c(-0.2, 4.2, -18), { expr: 'laugh', L: 'up', R: 'wave', wv: f * 0.5 }, { roll: 2.6, ground: 0 }], ['jK', 24, c(2.6, 1.6, -8), { expr: 'amazed', L: 'up', R: 'up' }, { roll: 0.2, ground: 0 }]]); break;
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const txt = (g, t, x, y, sz, col, ow = 14) => { g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = ow; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
const labelFX = (lines, opts = {}) => (p) => { const g = p.g; g.save(); lines.forEach(([t, sz, col], i) => txt(g, t, 650, (opts.y0 || 520) + i * (opts.lh || 150), sz, col, opts.ow || 22)); g.restore(); };
const xFX = (k) => (p) => { const g = p.g; g.save(); g.translate(650, 520); g.scale(k, k); g.lineCap = 'round'; for (const a of [0.8, -0.8]) { g.save(); g.rotate(a); g.fillStyle = INK; g.fillRect(-330, -58, 660, 116); g.fillStyle = '#e8302a'; g.fillRect(-312, -40, 624, 80); g.restore(); } g.restore(); };
const arrowUpFX = (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; const x = 650, y0 = 900, y1 = 260, w = 90; const pts = [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1 + w * 1.6], [x + w * 1.25, y1 + w * 1.6], [x, y1], [x - w * 1.25, y1 + w * 1.6], [x - w / 2, y1 + w * 1.6]];
  g.setLineDash([]); g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = '#7ad0ff'; g.fill(); g.lineWidth = 16; g.strokeStyle = INK; g.stroke(); txt(g, 'TO SPACE?', 650, 170, 120, '#ffffff', 22); g.restore(); };
const splashFX = (t) => (p) => { const g = p.g; g.save(); g.fillStyle = '#5a321a'; g.strokeStyle = INK; g.lineWidth = 6; const rr = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
  if (t < 0.55) { const k = t / 0.55, w = 90 + 150 * k, h = 130 * Math.sin(Math.PI * k); g.beginPath(); g.moveTo(300 - w, 960); for (let i = 0; i <= 9; i++) { const x = 300 - w + (2 * w) * i / 9, sp = (i % 2 ? 0.55 : 1) * h * (0.7 + 0.6 * rr(i)); g.lineTo(x, 960 - sp); } g.lineTo(300 + w, 960); g.closePath(); g.fill(); g.stroke(); }
  for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + (rr(i) - 0.5) * 2.4, v = 380 + 520 * rr(i + 7), x = 300 + Math.cos(a) * v * t, y = 940 + Math.sin(a) * v * t + 1100 * t * t; if (y > 975) continue; const sz = (8 + 22 * rr(i + 3)) * (1 - 0.4 * t);
    g.beginPath(); g.ellipse(x, y, sz, sz * 1.25, a + Math.PI / 2, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
const bowlFX = (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#fbf8f0'; g.beginPath(); g.ellipse(300, 700, 210, 52, 0, 0, 7); g.fill(); g.stroke();
  const cc = ['#e8a040', '#d88a30', '#f2c060']; for (let i = 0; i < 16; i++) { g.fillStyle = cc[i % 3]; g.beginPath(); g.arc(150 + (i * 37) % 300, 690 + ((i * 53) % 30) - 15, 20, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); }
  g.lineWidth = 14; g.fillStyle = '#e8402a'; g.beginPath(); g.moveTo(90, 700); g.bezierCurveTo(100, 900, 500, 900, 510, 700); g.bezierCurveTo(440, 760, 160, 760, 90, 700); g.fill(); g.stroke(); g.restore(); };
const bookFX = (col) => (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#fbf8f0'; g.beginPath(); g.roundRect(150, 640, 320, 230, 14); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.roundRect(130, 620, 320, 230, 18); g.fill(); g.stroke(); g.fillStyle = '#f2c84a'; g.fillRect(200, 690, 180, 26); g.restore(); };
const cloudFX = (col, a = 0.9) => (p) => { const g = p.g; g.save(); g.globalAlpha = a; for (const [x, y, r] of [[300, 760, 150], [180, 800, 110], [420, 800, 115], [250, 690, 120], [360, 680, 110], [120, 860, 70], [480, 860, 75], [300, 860, 120]]) { const gr = g.createRadialGradient(x, y - r * 0.3, r * 0.2, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.65, col); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); };
const ER_ = 10;
const diagFX = (u, r) => (p) => { const g = p.g, cx = 650, cy = 500; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  // spin arrow around the planet
  const sp = clamp((u - 4) / 12); if (sp > 0) { const R_ = r + 34, a0 = 0.15 * Math.PI, a1 = a0 + sp * 0.62 * Math.PI; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.arc(cx, cy, R_, -a1, -a0); g.stroke(); g.strokeStyle = '#7ad0ff'; g.lineWidth = 12; g.stroke();
    const ex = cx + R_ * Math.cos(a1), ey = cy - R_ * Math.sin(a1), tx = -Math.sin(a1), ty = -Math.cos(a1); g.fillStyle = '#7ad0ff'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(ex + tx * 34, ey + ty * 34); g.lineTo(ex - ty * 22, ey + tx * 22); g.lineTo(ex + ty * 22, ey - tx * 22); g.closePath(); g.fill(); g.stroke(); }
  const top = cy - r, slide = Math.max(0, u - 34), th = slide * 0.024, hx = cx - r * th; // hero keeps going straight at the same speed
  // the spot he was standing on curves away with the spinning Earth
  if (u >= 34) { const a = Math.PI / 2 + th, mx = cx + r * Math.cos(a), my = cy - r * Math.sin(a); g.fillStyle = '#e8402a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(mx, my, 11, 0, 7); g.fill(); g.stroke(); }
  const ar = clamp((u - 18) / 14); if (ar > 0) { const x1 = cx - 250 * ar; g.setLineDash([18, 16]); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 40, top); g.lineTo(cx - 270, top); g.stroke(); g.setLineDash([]);
    g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(hx, top); g.lineTo(Math.min(hx - 10, x1 + 30), top); g.stroke(); g.strokeStyle = '#f2c84a'; g.lineWidth = 16; g.stroke();
    g.fillStyle = '#f2c84a'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x1 - 6, top); g.lineTo(x1 + 44, top - 30); g.lineTo(x1 + 44, top + 30); g.closePath(); g.fill(); g.stroke();
    if (u > 26) txt(g, '1,000 MPH', cx - 110, top - 62, 64, '#f2c84a', 16); }
  if (u >= 10) { const k = q(E.back(clamp((u - 10) / 6)), 2), hr = 24 * k; g.fillStyle = '#f2c84a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.roundRect(hx - 15 * k, top - 4, 30 * k, 34 * k, 10); g.fill(); g.stroke(); g.fillStyle = '#fbf7f2'; g.beginPath(); g.arc(hx, top - 20 * k, hr, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; for (const d of [-8, 8]) { g.beginPath(); g.arc(hx + d * k, top - 22 * k, 3.5 * k, 0, 7); g.fill(); } }
  g.restore(); };
const timesUpFX = (k, ph = 0) => (p) => { const g = p.g; g.save(); const rg = g.createRadialGradient(650, 500, 80, 650, 500, 640); rg.addColorStop(0, 'rgba(40,8,8,0.35)'); rg.addColorStop(1, 'rgba(12,4,10,0.82)'); g.fillStyle = rg; g.fillRect(0, 0, 1300, 1000);
  const rr = (i) => ((Math.sin(i * 12.9898 + ph * 7.1) * 43758.5453) % 1 + 1) % 1; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2 + (rr(i) - 0.5) * 0.08, r0 = 150 + 120 * rr(i + 3), r1 = 1100, w = 0.012 + 0.02 * rr(i + 9); g.fillStyle = ['rgba(255,210,74,0.85)', 'rgba(255,106,58,0.8)', 'rgba(255,255,255,0.7)'][i % 3]; g.beginPath(); g.moveTo(650 + Math.cos(a) * r0, 500 + Math.sin(a) * r0); g.lineTo(650 + Math.cos(a - w) * r1, 500 + Math.sin(a - w) * r1); g.lineTo(650 + Math.cos(a + w) * r1, 500 + Math.sin(a + w) * r1); g.closePath(); g.fill(); }
  g.restore(); g.save(); g.translate(650, 500); g.scale(0.6 * k, 0.6 * k); g.rotate(-0.06); g.lineJoin = 'round';
  g.fillStyle = '#e8402a'; g.strokeStyle = INK; g.lineWidth = 22; g.beginPath(); g.roundRect(-430, -170, 860, 340, 40); g.fill(); g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.setLineDash([26, 18]); g.beginPath(); g.roundRect(-400, -140, 800, 280, 28); g.stroke(); g.setLineDash([]);
  txt(g, "TIME'S UP!", 0, -40, 150, '#ffffff', 22); txt(g, 'GRAVITY: ON', 0, 85, 92, '#f2c84a', 18); g.restore(); };
const crackFX = (p) => { const g = p.g; g.save(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(300 + Math.cos(a) * 120, 600 + Math.sin(a) * 120); g.lineTo(300 + Math.cos(a) * 240, 600 + Math.sin(a) * 240); g.stroke(); } g.restore(); };
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const fxAt_ = (f, Tn) => { const S = shotAt_(f), out = [], id = S.id;
  const dust = (pos, kk, t0, sc = 0.3, col = '#e8dcc4') => { const t = q(clamp((f - t0) / 14), 2); if (t > 0 && t < 1) out.push(FX('du' + kk + t, (p) => Tn.fxDust(p, t, col), pos, sc, { alpha: 0.85 })); };
  const stars = (pos, kk, t0, sc = 0.3) => { const t = q(((f - t0) / 24) % 1, 2); if (f >= t0) out.push(FX('st' + kk + t, (p) => Tn.fxStars(p, t), pos, sc, { order: 7 })); };
  const label = (key, lines, pos, sc, o = {}) => out.push(FX('lb' + key + sc, labelFX(lines, o), pos, sc, { wide: true, order: 8, ...o.ex }));
  if (id === 's1a' && f >= 115) { const t = sec(f, 115); out.push(FX('sp' + q(t, 1), (p) => { const g = p.g; g.save(); g.translate(300, 500); g.rotate(0.6 + t * 1.2); g.fillStyle = '#c8ccd2'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.roundRect(-16, -200, 32, 300, 16); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -230, 52, 70, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }, ap(-1.72, 1.0 + 0.12 * t, -2.2), 0.14, { order: 6 })); }
  if (id === 's16a') dust(ap(1.0, 0.8, -2.7), 'tb', 1430, 0.22);
  const bowlAt = (pos) => out.push(FX('bowl', bowlFX, pos, 0.11, { order: 5, roll: q(0.15 * Math.sin(f * 0.08), 2) }));
  if (id === 's1a') bowlAt(ap(-1.74, 0.93 + (f > 118 ? 0.08 * sec(f, 118) : 0), -2.1)); if (id === 's1b' && f < 165) bowlAt(ap(-1.74, 0.98 + 0.1 * sec(f, 140), -2.1)); if (id === 's2b') bowlAt(ap(-0.13, 1.9 + 0.04 * Math.sin(f * 0.1), -1.35));
  if (id === 's3a') bowlAt(ap(0.9, 0.755, -2.86));
  if (id === 's16b') dust(ap(-0.3, 0.02, -1.35), 'c', 1446, 0.28);
  if (id === 's16c') dust(ap(4.2, 0.02, -2.5), 'b', 1462, 0.3);
  if (id === 's16d') { dust(ap(2.85, 0.05, -4.15), 'h', 1478, 0.38); stars(ap(2.6, 0.9, -3.8), 'h', 1480, 0.35); }
  if (id === 's17a') { if (f >= 1500) { const t = q(clamp((f - 1500) / 14), 2); if (t < 1) out.push(FX('spl2' + t, splashFX(t), ap(0.6, 0.0, -1.78), 0.26, { order: 7 })); }
    stars(ap(1.95, 0.5, -1.9), 'a', 1488, 0.28); }
  if (id === 's17b') for (const [x, z, k] of [[0.9, -1.8, 0], [3.5, -3.5, 1], [-0.1, -2.6, 2], [0.9, -3.4, 3], [2.8, -3.8, 4]]) dust(ap(x, 0.02, z), 'fb' + k, 1547 + k, 0.42);
  if (id === 's17c') for (let k = 0; k < 4; k++) dust(c([-2.45, 0.95, 3.65, -3.25][k], 0.02, [-10, -12, -9, -16][k]), 'cd' + k, 1606 + k, 0.7, '#d8d4cc');
  if (id === 's17c' && f > 1612) stars(c(-2.45, 1.9, -10), 'c1', 1612, 0.35);
  if (id === 's17d' && f >= 1662) dust(ap(3.45, 0.6, -5.0), 'dg', 1662, 0.5);
  if (id === 's18c') for (let k = 0; k < 8; k++) { const t = ((f * 0.025 + k * 0.137) % 1), x = 9 - 18 * t; out.push(FX('lf' + k + Math.floor(f / 2) % 6, (p) => Tn.fxLeaf(p, ['#c8a040', '#f4f2ec', '#8a6a4a'][k % 3]), c(x, 2 + (k % 4) * 1.3 + Math.sin(f * 0.2 + k), -6 - k * 1.5), 0.2, { roll: f * 0.3 + k, order: 6 })); }
  if (id === 's11b' && f >= 992) { const cm = camAt_(f), B = camBasis(cm), L = 0.6, sc = 0.11 * pop(f, 992), tgt = va(va(cm.pos, vm(B.fw, L)), vm(B.up, L * 0.08));
    out.push(FX('ar', arrowUpFX, va(tgt, vm(B.up, -455 * 0.00225 * 0.11)), 0.11, { wide: true, order: 8, face: true, over: true, alpha: q(clamp((f - 992) / 7), 2) }));
    if (f >= 1012) { const k = pop(f, 1012, 5), sx = 0.11; out.push(FX('x' + q(k, 2), xFX(k), va(va(tgt, vm(B.up, -455 * 0.00225 * sx)), vm(B.fw, -0.02)), sx, { wide: true, order: 9, face: true, over: true })); } }
  if (id === 'diag') { const cm = camAt_(f), d = vl(vs(cm.pos, S0)), r = 0.6 * Math.tan(Math.asin(ER / d)) / (0.00225 * 0.2487), B = camBasis(cm), u = f - 1047;
    out.push(FX('dg' + u + '_' + Math.round(r), diagFX(u, r), va(va(cm.pos, vm(B.fw, 0.6)), vm(B.up, -0.475 * 2.25 * 0.2487)), 0.2487, { wide: true, order: 9, face: true, over: true })); }
  if (id === 's10a') { for (let k = 0; k < 7; k++) { const t = sec(f, 820), y = 22 + (k % 3) * 9 + 5 * t; out.push(FX('cl' + k, cloudFX('#eef4fa', 0.85), co(-70 + k * 22, y, -10 - (k % 4) * 22), 14 + (k % 3) * 4, { order: 4 })); }
    for (let k = 0; k < 10; k++) { const t = sec(f, 820), y = 1 + ((k * 0.37) % 1) * 6 + 3.2 * t; out.push(FX('mi' + k, cloudFX('#dfeef8', 0.7), co(-95 + k * 13, y, 10 - (k % 5) * 14), 4 + (k % 3), { order: 4 })); } }
  if (id === 's18a' || id === 's18b') for (let k = 0; k < 8; k++) { const t = sec(f, 1707), x = -120 + k * 32 + 14 * t; out.push(FX('sc' + k, cloudFX('#eef4fa', 0.85), co(x, 26 + (k % 3) * 7 + 2.5 * t, -30 - (k % 4) * 25), 16 + (k % 3) * 5, { order: 4 })); }
  if (id === 'p1' && f >= 1958) { const HX = 2.5, HY = 1.43; let x = HX, y, rl, sq = 1;
    if (f < 1970) { const k = (f - 1958) / 12; y = 2.15 - (2.15 - HY) * k * k; rl = 0.25 * k; }
    else if (f < 1980) { const u = f - 1970; y = HY + 0.07 * Math.abs(Math.sin(u / 10 * Math.PI * 1.5)) * Math.exp(-u * 0.25); rl = 0.12 * Math.sin(u * 0.9) * Math.exp(-u * 0.2); sq = u < 2 ? 0.8 : 1; }
    else { const u = (f - 1980) / 30; x = HX + 0.35 * u * 30 / 10; y = HY - 0.5 * 9.8 * u * u * 1.6 - 0.05 * (f - 1980) / 10; rl = -0.35 - 0.18 * (f - 1980); }
    out.push(FX('bk' + q(x, 2) + q(y, 2) + q(rl, 2) + sq, bookFX('#2e5ea8'), ap(x, y, -1.62), 0.12, { order: 6, roll: q(rl, 2), sy: sq }));
    if (f >= 1970) stars(ap(HX, 1.62, -1.6), 'p', 1970, 0.3); }
  if (id === 's14a' && f >= 1290) { const cm = camAt_(f), B = camBasis(cm), k = pop(f, 1290, 5), sc = 2 * 0.6 * Math.tan(cm.fov * Math.PI / 360) / 2.25;
    out.push(FX('tu' + k + '_' + (f % 3), timesUpFX(k, f % 3), va(va(cm.pos, vm(B.fw, 0.6)), vm(B.up, -0.475 * 2.25 * sc)), sc, { wide: true, order: 9, face: true, over: true })); }
  return out; };

// ---------- v2 timeline: new (voice) frame -> story frame; the last 17 frames replay the hook so the video loops ----------
export const oldF = (n) => n < 680 ? n : n < 744 ? 680 + (n - 680) * 60 / 64 : n < 1810 ? n - 4 : 1928 + (n - 1810);
const LOOP0 = 1991, vf = (f) => (f >= LOOP0 ? f - 2008 : f);
export const shotAt = (f) => shotAt_(vf(f));
export const camAt = (f) => camAt_(vf(f));
export const dofAt = (f) => dofAt_(vf(f));
export const worldAt = (f) => worldAt_(vf(f));
export const actorsAt = (f, Tn) => actorsAt_(vf(f), Tn);
export const fxAt = (f, Tn) => fxAt_(vf(f), Tn);
if (typeof window !== 'undefined') window.__oldF = (n) => Math.round(oldF(n) * 100) / 100;
