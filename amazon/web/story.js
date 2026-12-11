// Amazon -- "One wrong turn in the Amazon -- and your guide vanishes." Voice 1.2x, 55.4 s; picture 1662 frames (0..1661).
// Hero: the yellow-shirt / blue-shorts / red-cap man (outfit 'capman'). Set: rainforest JNG (part_world8.js).
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { JNG } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 1662;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const jl = off(JNG);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';

// [id, a, b, light]
const T = [
  ['a1', 0, 49, 'day'], ['a2', 50, 88, 'day'],
  ['b1', 89, 131, 'day'], ['b2', 132, 172, 'dayDeep'],
  ['c1', 173, 235, 'dayDeep'],
  ['d1', 236, 265, 'day'], ['d2', 266, 348, 'day'],
  ['e1', 349, 414, 'dayDeep'],
  ['f1', 415, 457, 'humid'], ['f2', 458, 513, 'humid'],
  ['g1', 514, 540, 'afternoon'], ['g2', 541, 591, 'afternoon'],
  ['h1', 592, 639, 'hot'], ['h2', 640, 690, 'hot'], ['h3', 691, 723, 'afternoon'],
  ['i1', 724, 786, 'tense'], ['i2', 787, 808, 'tense'],
  ['j1', 809, 872, 'tense'], ['j2', 873, 922, 'tenseDark'],
  ['k1', 923, 993, 'tense'], ['k2', 994, 1057, 'tense'],
  ['l1', 1058, 1122, 'dusk'], ['l2', 1123, 1149, 'night'], ['l3', 1150, 1195, 'night'], ['l4', 1196, 1252, 'night'],
  ['m1', 1253, 1316, 'night'], ['m2', 1317, 1369, 'night'],
  ['n1', 1370, 1411, 'morning'], ['n2', 1412, 1440, 'morning'], ['n3', 1441, 1477, 'morning'],
  ['o1', 1478, 1516, 'morning'], ['p1', 1517, 1586, 'morningDay'],
  ['q1', 1587, 1625, 'day'], ['q2', 1626, 1661, 'day'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const DAY = { az: 40, el: 62, sky: '#e2f2cc', ground: '#4a5a2a', hemi: 1.3, sun: '#fff2cc', sunI: 2.7, fog: '#a9bd92', fogNear: 7, fogFar: 75, skyTop: '#cfe6c0', skyHor: '#eef6e2', sat: 1.15, vig: 0.3, shadowExt: 14, candles: false, clouds: false, bloom: 1.4, gain: '#fffaf0', sunSize: 0 };
export const LIGHTS = {
  day: { ...DAY },
  dayDeep: { ...DAY, az: 120, el: 55, hemi: 1.15, fog: '#98ae86', fogNear: 5, fogFar: 60, sat: 1.12 },
  humid: { ...DAY, az: 200, el: 50, hemi: 1.15, sun: '#fff0c0', fog: '#b4c09a', fogNear: 4, fogFar: 55, gain: '#fff6e4' },
  afternoon: { ...DAY, az: 250, el: 28, sun: '#ffc070', sunI: 2.6, hemi: 1.0, sky: '#f0e0b0', fog: '#a8a878', fogNear: 5, fogFar: 60, gain: '#fff0dc', sat: 1.2, vig: 0.36 },
  hot: { ...DAY, az: 230, el: 40, sun: '#ffd080', sunI: 2.8, hemi: 1.05, sky: '#f4e8b8', fog: '#c0b888', fogNear: 4, fogFar: 50, gain: '#fff0d8', sat: 1.22, vig: 0.38, bloom: 1.6 },
  tense: { ...DAY, az: 300, el: 30, sun: '#f0e0b0', sunI: 1.9, hemi: 0.85, sky: '#c8d8b0', ground: '#2a3418', fog: '#6e8062', fogNear: 4, fogFar: 45, sat: 1.05, vig: 0.45, gain: '#f4f8ea' },
  tenseDark: { ...DAY, az: 300, el: 24, sun: '#e0d0a0', sunI: 1.5, hemi: 0.7, sky: '#b8c8a0', ground: '#222c14', fog: '#4e6048', fogNear: 3, fogFar: 36, sat: 1.0, vig: 0.5, gain: '#eef4e4' },
  dusk: { ...DAY, az: 260, el: 7, sun: '#ff8a4a', sunI: 2.2, hemi: 0.75, sky: '#c89a88', ground: '#1e2018', fog: '#4a4c52', fogNear: 4, fogFar: 45, skyTop: '#2a3448', skyHor: '#d8885a', sat: 1.15, vig: 0.48, gain: '#ffe8dc', bloom: 1.5 },
  night: { ...DAY, az: 60, el: 55, sun: '#9ab8ff', sunI: 1.25, hemi: 0.62, sky: '#6080c0', ground: '#141c2a', fog: '#18263a', fogNear: 4, fogFar: 36, skyTop: '#0a1430', skyHor: '#1e3054', sat: 0.98, vig: 0.48, gain: '#d4e0ff', bloom: 1.7 },
  morning: { ...DAY, az: 110, el: 16, sun: '#ffe0a8', sunI: 2.6, hemi: 1.05, sky: '#f0ecd0', ground: '#4a4a2e', fog: '#cfd4bc', fogNear: 4, fogFar: 50, skyTop: '#d8e4d0', skyHor: '#fbf2dc', gain: '#fff6e8', bloom: 1.6, sat: 1.1 },
  morningDay: { ...DAY, az: 90, el: 35, sun: '#fff0c8', hemi: 1.2, fog: '#b8c8a0', gain: '#fffaf0' },
};
const lerpHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const mixL = (A, B, t) => { const o = {}; for (const k in A) o[k] = typeof A[k] === 'number' ? A[k] + ((B[k] ?? A[k]) - A[k]) * t : typeof A[k] === 'string' && A[k][0] === '#' && B[k] ? lerpHex(A[k], B[k], t) : A[k]; return o; };
export const lightFor = (S, f) => { f = f ?? S.a;
  if (S.id === 'l1') return mixL(LIGHTS.dusk, LIGHTS.night, E.smooth(ramp(f, 1070, 1118)));
  if (S.id === 'g1') return mixL(LIGHTS.dayDeep, LIGHTS.afternoon, E.smooth(ramp(f, 516, 536)));
  return { ...LIGHTS[S.light] }; };
const TINT = { night: '#b4c4ee', dusk: '#f2dccc', tenseDark: '#e4ece0', morning: '#fff6ea' };

// ---------- motion helpers ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85;
// a1 (and the loop end q2): extreme close-up of the shocked face in the clearing. t in frames from 0.
const a1cam = (t) => ({ pos: jl(0.24 - 0.002 * t, 1.52, 1.55 - 0.003 * t), look: jl(0, 1.45, 0), fov: 40 - 0.03 * t });
const LIFT = 0.19;
const lieBasis = (h, n, a) => { const Y = vn(va(vm([0, 1, 0], Math.cos(a)), vm(h, Math.sin(a)))), X = vx(Y, n); return [X, Y, n]; };
const RUNP = (f) => -24 + 17.5 * ramp(f, 1517, 1586);                            // p1 sprint x
const RUNQ = (f) => -5.2 + 4.4 * E.easeOut(ramp(f, 1587, 1610));                  // q1 bursts into the clearing, stops
const WALKE = (f) => 3 + 6 * ramp(f, 349, 414);                                  // e1 walk x
const BACKZ = (f) => 0.3 + 2.0 * E.smooth(ramp(f, 926, 958));                     // k1 backing away (z)
const C = {
  a2: [K(50, jl(-0.6, 1.58, 2.2), jl(-2.0, 1.2, -5.0), 52), K(88, jl(-0.62, 1.56, 2.05), jl(-2.1, 1.15, -5.0), 49, 'linear')],
  b1: [K(89, jl(1.8, 1.05, 5.0), jl(-0.2, 1.3, 0), 54), K(131, jl(1.7, 1.05, 4.7), jl(-0.2, 1.32, 0), 52, 'linear')],
  b2: [K(132, jl(2.8, 2.6, 7.0), jl(0, 1.2, 0), 54), K(172, jl(4.2, 8.5, 11.5), jl(0, 0.6, 0), 56)],
  d1: [K(236, jl(-0.2, 1.25, 2.0), jl(-3.4, 1.05, -3.6), 52), K(265, jl(-0.5, 1.25, 1.5), jl(-3.4, 1.1, -3.6), 49, 'linear')],
  d2: [K(266, jl(-3.2, 1.55, -2.55), jl(-3.9, 1.1, -4.6), 44), K(348, jl(-3.25, 1.55, -2.7), jl(-3.9, 1.1, -4.6), 41, 'linear')],
  f1: [K(415, jl(26.4, 1.25, 4.6), jl(24, 0.75, 0.5), 52), K(457, jl(26.0, 1.2, 4.2), jl(24, 0.75, 0.5), 49, 'linear')],
  f2: [K(458, jl(24.75, 0.32, 2.3), jl(24, 0.5, 0.55), 50), K(513, jl(24.65, 0.3, 2.0), jl(24, 0.42, 0.55), 46, 'linear')],
  g1: [K(514, jl(16.5, 0.5, 20.5), jl(12.2, 3.4, 14.4), 62), K(540, jl(16.2, 0.55, 20.0), jl(12.2, 3.0, 14.4), 60, 'linear')],
  g2: [K(541, jl(12.9, 0.95, 17.5), jl(12.1, 0.72, 14.9), 46), K(591, jl(12.8, 0.92, 17.25), jl(12.1, 0.7, 14.9), 43, 'linear')],
  h1: [K(592, jl(20.35, 1.5, 1.05), jl(20, 1.42, -0.3), 42), K(639, jl(20.3, 1.5, 0.9), jl(20, 1.42, -0.3), 40, 'linear')],
  h2: [K(640, jl(20.14, 1.4, 0.95), jl(20, 1.38, -0.3), 38), K(690, jl(20.12, 1.4, 0.85), jl(20, 1.38, -0.3), 36, 'linear')],
  h3: [K(691, jl(31.6, 0.6, 3.6), jl(28.2, 1.0, 0.1), 54), K(723, jl(31.4, 0.6, 3.4), jl(28.6, 1.0, 0.1), 52, 'linear')],
  i1: [K(724, jl(36.5, 1.6, 2.9), jl(35.6, 0.95, -6), 52), K(786, jl(36.45, 1.55, 2.6), jl(35.6, 0.95, -6), 49, 'linear')],
  i2: [K(787, jl(36.6, 1.15, -3.3), jl(36, 0.98, 0.3), 62), K(793, jl(36.5, 1.15, -3.0), jl(36, 1.0, 0.3), 50, 'easeOut'), K(808, jl(36.5, 1.15, -2.9), jl(36, 1.0, 0.3), 49, 'linear')],
  j1: [K(809, jl(36.15, 1.6, 3.7), jl(37.3, 1.0, -8.6), 50), K(872, jl(36.15, 1.56, 3.4), jl(37.6, 1.0, -8.6), 48, 'linear')],
  j2: [K(873, jl(37.4, 1.6, 1.6), jl(39.5, 0.9, -8.8), 46), K(922, jl(37.6, 1.5, 0.2), jl(41, 0.8, -9.2), 42, 'linear')],
  k1: [K(923, jl(36.5, 1.25, -2.9), jl(36, 0.95, 1.5), 52), K(993, jl(36.5, 1.25, -2.6), jl(36, 0.85, 2.3), 50, 'linear')],
  k2: [K(994, jl(40.4, 0.95, 1.95), jl(36.1, 0.7, 1.8), 52), K(1057, jl(40.1, 0.92, 1.9), jl(36.1, 0.55, 1.8), 50, 'linear')],
  l1: [K(1058, jl(50.6, 0.5, 5.6), jl(47.6, 3.4, -2), 62), K(1122, jl(50.3, 0.55, 5.2), jl(47.6, 3.0, -2), 60, 'linear')],
  l2: [K(1123, jl(51.2, 1.7, 4.8), jl(48, 1.0, -1), 56), K(1149, jl(51.0, 1.65, 4.5), jl(48, 1.0, -1), 54, 'linear')],
  l3: [K(1150, jl(48.3, 1.45, 1.6), jl(48, 1.35, 0), 46), K(1195, jl(48.28, 1.45, 1.45), jl(48, 1.35, 0), 44, 'linear')],
  l4: [K(1196, jl(48.9, 1.3, 4.3), jl(47.6, 1.0, -6), 52), K(1252, jl(48.8, 1.28, 3.9), jl(47.6, 1.0, -6), 49, 'linear')],
  m1: [K(1253, jl(48.0, 1.6, 20.0), jl(47.8, 0.9, 14.2), 52), K(1316, jl(48.0, 1.45, 19.2), jl(47.8, 0.8, 14.2), 50, 'linear')],
  m2: [K(1317, jl(47.5, 1.2, 18.6), jl(47.95, 0.45, 14.6), 52), K(1369, jl(47.5, 1.15, 18.2), jl(47.95, 0.45, 14.6), 49, 'linear')],
  n1: [K(1370, jl(49.8, 1.35, 19.6), jl(47.9, 0.8, 14.4), 54), K(1411, jl(49.5, 1.3, 19.0), jl(47.9, 0.8, 14.4), 52, 'linear')],
  n2: [K(1412, jl(47.9, 0.95, 15.9), jl(47.6, 0.75, 14.9), 44), K(1440, jl(47.9, 0.95, 15.8), jl(47.6, 0.75, 14.9), 42, 'linear')],
  n3: [K(1441, jl(48.6, 1.6, 17.6), jl(47.7, 0.7, 14.9), 54), K(1477, jl(50.5, 7.5, 23.5), jl(47.7, 0.5, 14.9), 58)],
  o1: [K(1478, jl(47.9, 1.06, 16.45), jl(47.65, 1.02, 15.0), 44), K(1516, jl(47.88, 1.06, 16.3), jl(47.65, 1.02, 15.0), 41, 'linear')],
  q1: [K(1587, jl(-6.8, 1.55, 0.7), jl(1.5, 1.2, -0.6), 56), K(1625, jl(-5.2, 1.6, 0.6), jl(1.5, 1.2, -0.6), 54, 'linear')],
};
const KICKS = [{ f: 0, a: 0.02 }, { f: 89, a: 0.03 }, { f: 266, a: 0.02 }, { f: 787, a: 0.04 }, { f: 960, a: 0.03 }, { f: 1008, a: 0.05 }, { f: 1123, a: 0.03 }, { f: 1490, a: 0.03 }, { f: 1626, a: 0.03 }];
const WHIPS = [{ f: 173, s: 1 }, { f: 349, s: -1 }, { f: 592, s: 1 }, { f: 724, s: -1 }, { f: 1058, s: 1 }, { f: 1517, s: -1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { a1: 0.3, b1: 0.3, f1: 0.4, f2: 0.3, h2: 0.25, i2: 0.35, k1: 0.25, k2: 0.4, l3: 0.3, p1: 0.7, q1: 0.4, q2: 0.3, o1: 0.2 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'a1') cm = a1cam(f);
  else if (id === 'q2') cm = a1cam(f - TOTAL);
  else if (id === 'c1') { const a = 0.2 + 1.1 * E.smooth(ramp(f, 173, 235)); cm = { pos: jl(Math.sin(a) * 4.4, 1.7, Math.cos(a) * 4.4), look: jl(0, 1.0, 0), fov: 54 }; }
  else if (id === 'e1') { const x = WALKE(f); cm = { pos: jl(x - 0.4, 1.15, 4.4), look: jl(x + 0.4, 0.95, 0), fov: 52 }; }
  else if (id === 'p1') { const x = RUNP(f); cm = { pos: jl(x - 3.4, 1.4, 0.7), look: jl(x + 3, 1.15, -0.1), fov: 56 }; }
  else cm = camFromKeys(C[id], f, { kicks: KICKS });
  if (!C[id]) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (id === 'k2') cm.roll += -3 * E.smooth(ramp(f, 1000, 1012)); if (id === 'j2') cm.roll += 2;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.02 * sh * Math.sin(f * 1.7), 0.016 * sh * Math.sin(f * 2.3 + 1), 0.016 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.5 * sh * Math.sin(f * 0.9); }
  if (f >= 514 && f < 520) cm.flash = 0.3 * (1 - (f - 514) / 6);                       // hours pass
  if (f >= 1370 && f < 1377) cm.flash = 0.35 * (1 - (f - 1370) / 7);                   // next morning
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)); let rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); const r = (cm.roll || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return { fw, rt: va(vm(rt, c), vm(up, s)), up: va(vm(up, c), vm(rt, -s)) }; };
const scr = (cm, sx, sy, hFrac, d = 3) => { const B = camBasis(cm), hh = d * Math.tan(cm.fov * Math.PI / 360), s = hFrac * 2 * hh / 2.25;
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh - 1.125 * s)); return { pos: P, s }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'a1': case 'q2': return fo(jl(0, 1.47, 0), 4);
    case 'a2': return fo(jl(-1.3, 1.3, -4.6), 2.5); case 'b1': return fo(jl(0, 1.3, 0), 2); case 'c1': return fo(jl(0, 1.2, 0), 2);
    case 'd1': return fo(jl(-3.5, 1.1, -3.7), 2); case 'd2': return { focus: 0.6, cinf: 6 };
    case 'e1': return fo(jl(WALKE(f), 1.0, 0), 2.5); case 'f1': return fo(jl(24, 0.8, 0.6), 2); case 'f2': return fo(jl(24, 0.3, 0.6), 4);
    case 'g2': return fo(jl(12, 1.0, 14.95), 3); case 'h1': return fo(jl(20, 1.45, -0.3), 3.5); case 'h2': return fo(jl(20, 1.38, -0.3), 4);
    case 'h3': return fo(jl(28.3, 1.0, 0.2), 2); case 'i1': return fo(jl(36, 1.0, 0.3), 1.5); case 'i2': return fo(jl(36, 1.0, 0.3), 2.5);
    case 'j1': return fo(jl(36, 0.9, -8.6), 2); case 'j2': return fo(jl(40, 0.9, -8.8), 2.5); case 'k1': return fo(jl(36, 1.0, BACKZ(f)), 2.5); case 'k2': return fo(jl(36, 0.6, 2.2), 2.5);
    case 'l3': return fo(jl(48, 1.4, 0), 3.5); case 'm2': return fo(jl(47.7, 0.3, 15.12), 2.5); case 'n2': return { focus: 0.6, cinf: 6 };
    case 'o1': return fo(jl(47.65, 1.02, 15.0), 4); case 'p1': return fo(jl(RUNP(f), 1.1, 0), 2);
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
export const worldAt = (f) => { const S = shotAt(f), id = S.id, L = S.light; const W = { crowd: HIDE, hypo: false, fence: 0, wind: 0.02, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.0, cloudCol: '#f6e4d0', earths: [0, 0], rays: [0, 0], ir: [0, 0], heat: 0, flare: 0 };
  // other sets' hooks keep their defaults
  W.temp = 30; W.door = 0; W.curt = 0; W.curtGlow = 0; W.power = true; W.acAir = false; W.acTxt = ''; W.cfanAng = 0; W.sfanAng = 0; W.sfanOsc = 0; W.inTemp = 24; W.clock = 0; W.fdoor = 0; W.doorGlow = 0; W.glass = false;
  const night = L === 'night' || (id === 'l1' && f > 1095);
  W.jng = { on: true, shake: (id === 'i1' ? E.smooth(ramp(f, 735, 745)) : 0) + (id === 'i2' ? 0.6 : 0) + (id === 'j1' ? 0.7 * (1 - ramp(f, 850, 872)) + 0.5 : 0) + (id === 'j2' ? 0.3 * (1 - ramp(f, 873, 900)) : 0),
    shaft: { day: 0.09, dayDeep: 0.07, humid: 0.06, afternoon: 0.1, hot: 0.1, tense: 0.035, tenseDark: 0.02, dusk: id === 'l1' ? 0.05 * (1 - ramp(f, 1060, 1100)) : 0, night: 0, morning: 0.17, morningDay: 0.11 }[L] ?? 0.08,
    night, eyes: id === 'l2' || id === 'l4' || (id === 'l1' && f > 1105), mist: L === 'morning' ? 0.32 : 0 };
  if (id === 'g1') W.jng.shaft = 0.06 + 0.08 * Math.abs(Math.sin(f * 0.25));
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
// speech bubble (wide card): text, scale k, alpha a
const bubbleFX = (txt, k = 1, a = 1, side = -1) => (p) => { const g = p.g; g.save(); g.globalAlpha = a; g.translate(650, 430); g.scale(k, k); g.lineJoin = 'round'; g.font = font(140);
  const w = g.measureText(txt).width + 140, h = 260; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 16;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 110); g.moveTo(side * 60, h / 2 - 6); g.lineTo(side * 150, h / 2 + 130); g.lineTo(side * -40, h / 2 - 6); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(side > 0 ? -30 : -60, h / 2 - 22, 100, 24);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 8); g.restore(); };
// the unseen animal: soft dark silhouette, never clear enough to name (wide card)
const animalFX = (ph, a) => (p) => { const g = p.g; g.save(); g.globalAlpha = a; g.filter = 'blur(10px)'; g.fillStyle = 'rgba(10,14,8,0.94)'; g.strokeStyle = 'rgba(10,14,8,0.94)'; g.lineCap = 'round';
  g.beginPath(); g.ellipse(640, 640, 400, 150, 0.02, 0, 7); g.fill(); g.beginPath(); g.ellipse(470, 610, 220, 150, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(1040, 600, 135, 100, 0.2, 0, 7); g.fill(); g.lineWidth = 46; g.beginPath(); g.moveTo(260, 640); g.quadraticCurveTo(120, 720, 60, 560); g.stroke();
  g.lineWidth = 70; for (let k = 0; k < 4; k++) { const x0 = [330, 470, 800, 920][k], s = Math.sin(ph * 6.28 + k * 1.7 + (k % 2) * 3.1); g.beginPath(); g.moveTo(x0, 700); g.lineTo(x0 + 50 * s, 960); g.stroke(); }
  g.filter = 'none'; g.globalAlpha = a * 0.85; g.fillStyle = '#f2d060'; g.beginPath(); g.ellipse(1110, 580, 9, 6, 0, 0, 7); g.fill(); g.restore(); };
const insectsFX = (ph) => (p) => { const g = p.g; g.save(); for (let i = 0; i < 18; i++) { const a = ph * 6.28 * (i % 2 ? 1.3 : -1.1) + i * 0.9, r = 150 + 80 * Math.sin(i * 2.3 + ph * 6.28), x = 300 + Math.cos(a) * r * 1.1, y = 520 + Math.sin(a) * r * 0.85;
    g.fillStyle = 'rgba(190,210,240,0.35)'; g.beginPath(); g.ellipse(x - 7, y - 9, 9, 5, -0.6, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 7, y - 9, 9, 5, 0.6, 0, 7); g.fill();
    g.fillStyle = INK; g.beginPath(); g.ellipse(x, y, 6, 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(26,20,24,.5)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - Math.cos(a) * 22, y - Math.sin(a) * 16); g.lineTo(x - Math.cos(a) * 40, y - Math.sin(a) * 30); g.stroke(); } g.restore(); };
const vineFX = (k = 1) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [y0, w] of [[930, 1], [962, 0.9], [900, 0.8]]) { g.strokeStyle = INK; g.lineWidth = 13; g.beginPath(); g.moveTo(170, y0 + 10); g.bezierCurveTo(240, y0 - 40 * k, 320, y0 + 40 * k, 430, y0 - 6); g.stroke(); g.strokeStyle = '#4e7a2a'; g.lineWidth = 8 * w; g.stroke(); }
  for (const [x, y, r] of [[230, 905, 0.4], [350, 945, -0.5], [400, 915, 0.9], [285, 958, 2.2]]) { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#5e9c32'; g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.ellipse(0, -14, 9, 18, 0, 0, 7); g.fill(); g.stroke(); g.restore(); }
  g.restore(); };
const painFX = (k) => (p) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 7; g.lineCap = 'round'; g.globalAlpha = k; for (let i = 0; i < 4; i++) { const a = -2.6 + i * 0.55; g.beginPath(); g.moveTo(300 + Math.cos(a) * 90, 860 + Math.sin(a) * 70); g.lineTo(300 + Math.cos(a) * 140, 860 + Math.sin(a) * 110); g.stroke(); } g.restore(); };
const mudFX = (ph) => (p) => { const g = p.g; g.save(); g.fillStyle = '#3a2614'; g.strokeStyle = INK; g.lineWidth = 5; for (let i = 0; i < 5; i++) { const t = (ph + i * 0.21) % 1, x = 210 + i * 45, y = 975 - 40 * t; g.globalAlpha = 1 - t; g.beginPath(); g.ellipse(x, y, 14 * (1 - t * 0.5), 10, 0, 0, 7); g.fill(); g.stroke(); } g.restore(); };
const bottleFX = () => (p) => { const g = p.g; g.save(); g.translate(300, 940); g.rotate(-1.5); g.lineJoin = 'round'; g.fillStyle = 'rgba(220,240,255,.6)'; g.strokeStyle = INK; g.lineWidth = 9;
  g.beginPath(); g.moveTo(-30, 70); g.lineTo(-30, -40); g.lineTo(-14, -66); g.lineTo(-12, -92); g.lineTo(12, -92); g.lineTo(14, -66); g.lineTo(30, -40); g.lineTo(30, 70); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#2a7ad0'; g.beginPath(); g.roundRect(-15, -112, 30, 22, 5); g.fill(); g.stroke(); g.restore(); };
// phone insert (screen-space): state 0 no signal, 1 no map, 2 battery 2%, 3 dead
const phoneFX = (st, bl) => (p) => { const g = p.g; g.save(); g.lineJoin = 'round';
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(300, 930, 230, 150, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#20232b'; g.beginPath(); g.roundRect(140, 110, 320, 720, 48); g.fill(); g.stroke();
  const sc = st === 3 ? '#0c0d10' : '#f4f6fa'; g.fillStyle = sc; g.beginPath(); g.roundRect(160, 140, 280, 660, 30); g.fill();
  g.fillStyle = '#20232b'; g.beginPath(); g.roundRect(250, 150, 100, 22, 11); g.fill();
  if (st < 3) { g.fillStyle = '#9aa0aa'; for (let i = 0; i < 4; i++) g.fillRect(180 + i * 12, 196 - i * 6, 8, 8 + i * 6); g.strokeStyle = '#e8302a'; g.lineWidth = 5; g.beginPath(); g.moveTo(232, 178); g.lineTo(248, 200); g.moveTo(248, 178); g.lineTo(232, 200); g.stroke();
    const bc = st === 2 ? '#e8302a' : '#2a2d36'; g.strokeStyle = bc; g.lineWidth = 3; g.strokeRect(372, 182, 40, 18); g.fillStyle = bc; g.fillRect(412, 187, 4, 8); g.fillRect(375, 185, st === 2 ? 4 : 8, 12);
    g.fillStyle = '#2a2d36'; g.font = font(20); g.textAlign = 'center'; g.fillText(st === 2 ? '2%' : '5%', 345, 198); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (st === 0) { g.strokeStyle = '#8a909a'; g.lineWidth = 10; g.lineCap = 'round'; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(300, 470, i * 42, -2.4, -0.74); g.stroke(); } g.fillStyle = '#8a909a'; g.beginPath(); g.arc(300, 470, 12, 0, 7); g.fill();
    g.strokeStyle = '#e8302a'; g.lineWidth = 16; g.beginPath(); g.moveTo(230, 330); g.lineTo(370, 470); g.moveTo(370, 330); g.lineTo(230, 470); g.stroke();
    g.fillStyle = '#e8302a'; g.font = font(48); g.fillText('NO', 300, 570); g.fillText('SIGNAL', 300, 630); }
  if (st === 1) { g.fillStyle = '#dfe3e8'; g.fillRect(160, 230, 280, 470); g.strokeStyle = '#c4cad2'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(160 + i * 40, 230); g.lineTo(160 + i * 40, 700); g.stroke(); g.beginPath(); g.moveTo(160, 230 + i * 60); g.lineTo(440, 230 + i * 60); g.stroke(); }
    g.fillStyle = '#e8302a'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(300, 400, 38, Math.PI, 0); g.lineTo(300, 480); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300, 400, 13, 0, 7); g.fill();
    g.fillStyle = '#2a2d36'; g.font = font(46); g.fillText('NO MAP', 300, 590); g.font = font(22); g.fillText('Offline - no data', 300, 640); }
  if (st === 2) { const on = bl ? 1 : 0.35; g.globalAlpha = on; g.strokeStyle = '#e8302a'; g.lineWidth = 16; g.strokeRect(205, 380, 170, 90); g.fillStyle = '#e8302a'; g.fillRect(375, 405, 18, 40); g.fillRect(215, 390, 14, 70); g.globalAlpha = 1;
    g.fillStyle = '#e8302a'; g.font = font(110); g.fillText('2%', 300, 590); g.font = font(26); g.fillStyle = '#2a2d36'; g.fillText('Battery low', 300, 665); }
  if (st === 3) { g.globalAlpha = bl ? 0.9 : 0.25; g.strokeStyle = '#e8302a'; g.lineWidth = 12; g.strokeRect(225, 430, 130, 70); g.fillStyle = '#e8302a'; g.fillRect(355, 450, 14, 30); g.globalAlpha = 1;
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.beginPath(); g.moveTo(170, 150); g.lineTo(300, 150); g.lineTo(170, 420); g.closePath(); g.fill(); }
  // thumb + fingers
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(120, 640, 50, 90, 0.3, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(478, 470 + i * 90, 46, 34, 0, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ...ex }));
  const man = (o, pos, ex = {}) => A('capman', 11, o, pos, ex);
  const lines = (a, b) => (f > a && f < b ? q(f * 0.6, 0) : 0), ph = (n = 0.08) => q((f * n) % 1, 2), stepW = (v, f0) => q(((f - f0) / 30 * v / 1.6) % 1, 2);
  const lying = (o, F, h, n, a, ex = {}) => { const B = lieBasis(h, n, a); A('capman', 11, o, va(F, [0, LIFT * Math.sin(Math.max(0, a)), 0]), { basis: B, shadow: false, blob: false, ...ex }); };
  const fx = (k, d, pos, s, ex = {}) => out.push(FX(k, d, pos, s, ex));
  const ecu = (o) => man({ expr: 'terror', sweat: true, drip: ph(0.06), flush: 0.35, lines: q(f * 0.6, 0), L: 'hang', R: 'hang', facing: 0.1, look: 0.15, headTilt: 3, ...o }, jl(0, 0, 0));
  switch (id) {
    case 'a1': ecu({ expr: f < 26 ? 'horror' : 'desperate' }); break;
    case 'q2': ecu({ wet: 0.5, expr: f < 1640 ? 'desperate' : 'horror' }); break;
    case 'a2': { man({ L: 'hang', R: 'hang' }, jl(0, 0, 0), { back: true }); const u = ramp(f, 50, 80), al = q(1 - E.smooth(ramp(f, 64, 78)), 2);
      if (al > 0) A('guide', 21, { L: 'run', R: 'run', step: stepW(2.4, 50) }, jl(-1.0 - 1.2 * u, 0, -3.8 - 1.6 * u), { back: true, alpha: al }); break; }
    case 'b1': man({ expr: f < 117 ? 'yell' : 'startled', sweat: true, drip: ph(0.06), flush: 0.4, L: 'cheek', R: 'cheek', facing: -0.5, look: -0.6, headTilt: -4 }, jl(0, 0, 0));
      if (f > 92) out.push(FX('bub' + pop(f, 93), bubbleFX('MATEO?!', pop(f, 93), 1, -1), jl(-0.55, 1.45, 0.1), 0.42, { face: true, wide: true, order: 7 })); break;
    case 'b2': { man({ expr: f < 152 ? 'pleading' : 'despair', sweat: true, flush: 0.4, L: 'cheek', R: 'cheek', facing: -0.3, look: -0.4 }, jl(0, 0, 0)); const k = ramp(f, 132, 168);
      for (let i = 0; i < 3; i++) { const t = clamp(k * 1.6 - i * 0.3); if (t > 0 && t < 1) out.push(FX('ech' + i + q(t, 2), bubbleFX('MATEO...', 1 - 0.55 * t, q(1 - t, 2), -1), jl(-0.8 - 1.4 * t - i * 0.4, 1.8 + 0.8 * t + i * 0.3, -0.6 - 2.5 * t), 0.5, { face: true, wide: true, order: 7 })); } break; }
    case 'c1': man({ L: 'hang', R: 'hang' }, jl(0, 0, 0), { back: true }); break;
    case 'd1': { const up = E.back(ramp(f, 238, 250)); man({ expr: f < 248 ? 'worried' : 'hopeful', sweat: true, flush: 0.4, L: 'hang', R: up > 0.3 ? 'phone' : 'hang', facing: -0.2, look: 0.2 }, jl(-3.5, 0, -3.7)); break; }
    case 'd2': { const st = f < 290 ? 0 : f < 311 ? 1 : 2; out.push(OV('ph' + st + ((f >> 3) % 2), phoneFX(st, (f >> 3) % 2), cm, 0.04, -0.08 + 0.01 * Math.sin(f * 0.15), 0.92, { order: 9 })); break; }
    case 'e1': { const x = WALKE(f); man({ expr: f < 382 ? 'stubborn' : 'weary', sweat: true, drip: ph(0.06), flush: 0.45, wet: 0.3, L: 'reach', lift: q(0.25 + 0.15 * Math.sin(f * 0.2), 2), R: 'stop', step: stepW(3.2, 349), facing: 0.7, look: 0.8 }, jl(x, 0, 0)); break; }
    case 'f1': { const st = Math.sin(f * 0.35); man({ expr: f < 436 ? 'pained' : 'grimace', sweat: true, drip: ph(0.07), flush: 0.55, wet: 0.5, mud: 0.6, L: 'stop', R: 'reach', lift: 0.1, crouch: q(0.2 + 0.05 * st, 2), tilt: q(7 * st, 1), facing: 0.3, look: 0.2 }, jl(24, -0.12, 0.6));
      fx('vine' + q(0.5 + 0.5 * st, 1), vineFX(q(0.5 + 0.5 * st, 1)), jl(24, -0.12, 0.64), HS, { face: true, order: 6 }); break; }
    case 'f2': { const d = 0.12 + 0.2 * E.smooth(ramp(f, 462, 505)); man({ expr: f < 480 ? 'grimace' : 'desperate', sweat: true, drip: ph(0.07), flush: 0.6, wet: 0.6, mud: 1, L: 'stop', R: 'stop', crouch: 0.15, tilt: q(3 * Math.sin(f * 0.5), 1), facing: 0, look: -0.3, lines: lines(482, 500) }, jl(24, -d, 0.6));
      fx('mb' + ph(0.05), mudFX(ph(0.05)), jl(24, -0.02, 0.66), HS, { face: true, order: 6 }); break; }
    case 'g1': man({ expr: 'exhausted', sit: true, sweat: true, flush: 0.6, wet: 0.7, dirt: 0.6, L: 'hang', R: 'glass', bottle: true, lvl: 0.15, facing: 0, look: 0 }, jl(12, -0.33, 15.05));
      out.push(OVT('hrs' + pop(f, 518), cm, 0, 0.72, 0.065, '+3 HOURS', '#f2c230', INK, pop(f, 518))); break;
    case 'g2': man({ expr: f < 566 ? 'thirsty' : 'despair', sit: true, sweat: true, drip: ph(0.06), flush: 0.65, wet: 0.8, dirt: 0.6, L: 'hang', R: 'glass', bottle: true, lvl: 0.12, facing: 0.15, look: 0.35, headTilt: 8 }, jl(12, -0.33, 15.05)); break;
    case 'h1': man({ expr: f < 616 ? 'hot' : 'exhausted', sweat: true, drip: ph(0.12), flush: 1, wet: 1, dirt: 0.6, steam: ph(0.05), L: 'hang', R: 'wipe', wipe: ph(0.1), facing: 0.1, look: 0.1 }, jl(20, 0, -0.3)); break;
    case 'h2': man({ expr: f < 666 ? 'thirsty' : 'exhausted', sweat: true, drip: ph(0.1), flush: 1, wet: 1, dirt: 0.6, steam: ph(0.05), L: 'hang', R: 'hang', facing: 0, look: 0, headTilt: -5 }, jl(20, 0, -0.3)); break;
    case 'h3': { const x = 27 + 2.4 * ramp(f, 691, 723); man({ expr: 'weary', sweat: true, drip: ph(0.08), flush: 0.9, wet: 1, dirt: 0.7, L: 'hang', R: 'hang', crouch: 0.16, step: stepW(1.8, 691), tilt: q(-4 + 3 * Math.sin(f * 0.25), 1), facing: 0.6, look: 0.5 }, jl(x, 0, 0.2)); break; }
    case 'i1': man({ L: 'hang', R: 'hang' }, jl(36, 0, 0.3), { back: true }); break;
    case 'i2': man({ expr: 'horror', sweat: true, drip: ph(0.06), flush: 0.6, wet: 1, dirt: 0.7, L: 'cross', R: 'cross', lines: q(f * 0.6, 0), facing: 0, look: 0 }, jl(36, 0, 0.3)); break;
    case 'j1': case 'j2': { man({ L: 'cross', R: 'cross' }, jl(36, 0, 0.3), { back: true }); const x = id === 'j1' ? 34 + 5 * ramp(f, 809, 872) : 39 + 4 * ramp(f, 873, 922), al = id === 'j1' ? E.smooth(ramp(f, 809, 822)) : 1 - E.smooth(ramp(f, 885, 912));
      if (al > 0.01) fx('ani' + q(f * 0.04 % 1, 2) + q(al, 2), animalFX(q(f * 0.04 % 1, 2), q(al, 2)), jl(x, -0.1, -8.6), 1.6, { face: true, wide: true, order: 4, alpha: 1 }); break; }
    case 'k1': { const z = BACKZ(f), sink = E.easeOut(ramp(f, 960, 972)); man({ expr: f < 943 ? 'dread' : f < 960 ? 'scared' : 'desperate', sweat: true, drip: ph(0.06), flush: 0.6, wet: 1, dirt: 0.7, mud: sink, L: 'stop', R: 'stop', step: f < 958 ? stepW(-1.6, 926) : 0, tilt: q(6 * sink, 1), lines: lines(962, 985), facing: 0, look: -0.2 }, jl(36, -0.14 * sink, z)); break; }
    case 'k2': { const a = 1.12 * E.easeIn(ramp(f, 996, 1008)) - 0.05 * Math.sin(Math.PI * ramp(f, 1008, 1016)), hurt = f > 1012;
      lying({ expr: hurt ? 'grimace' : 'startled', sweat: true, drip: ph(0.06), flush: 0.7, wet: 1, dirt: 0.8, mud: 1, scrape: hurt ? 1 : 0, L: f < 1004 ? 'up' : 'reach', R: f < 1004 ? 'up' : 'reach', lift: -0.2, facing: 0.4, look: 0.3 }, jl(36, -0.12, 2.4), [0, 0, -1], [1, 0, 0], a);
      if (hurt && f < 1050) fx('pn' + q(pop(f, 1012), 2), painFX(pop(f, 1012)), jl(36.05, 0.05, 2.0), 0.4, { face: true, order: 7 }); break; }
    case 'l1': man({ expr: f < 1090 ? 'worried' : 'despair', sweat: true, flush: 0.5, wet: 1, dirt: 0.8, scrape: 1, L: 'hang', R: 'hang', facing: 0.2, look: 0.6, headTilt: 10 }, jl(48, 0, 0)); break;
    case 'l2': man({ expr: 'horror', sweat: true, flush: 0.4, wet: 1, dirt: 0.8, scrape: 1, L: 'cross', R: 'cross', facing: -0.4, look: -0.6 }, jl(48, 0, 0)); break;
    case 'l3': man({ expr: f % 40 < 20 ? 'grimace' : 'annoyed', sweat: true, flush: 0.4, wet: 1, dirt: 0.8, L: 'hang', R: 'wipe', wipe: ph(0.18), facing: 0, look: 0, headTilt: q(5 * Math.sin(f * 0.3), 1) }, jl(48, 0, 0));
      fx('bug' + ph(0.025), insectsFX(ph(0.025)), jl(48, 0.6, 0.12), HS, { face: true, order: 7 }); break;
    case 'l4': man({ L: 'cross', R: 'cross' }, jl(48, 0, 0), { back: true }); fx('bug4' + ph(0.025), insectsFX(ph(0.025)), jl(48, 0.62, 0.05), HS * 0.9, { face: true, order: 7 }); break;
    case 'm1': { const u = ramp(f, 1253, 1290), x = 46.8 + 0.8 * u, cr = E.smooth(ramp(f, 1290, 1312)); man({ expr: f < 1285 ? 'exhausted' : 'sob', sweat: true, flush: 0.4, wet: 1, dirt: 0.9, scrape: 1, L: 'hang', R: cr > 0.2 ? 'reach' : 'hang', lift: -0.3, crouch: q(0.45 * cr, 2), step: u < 1 ? stepW(1.6, 1253) : 0, facing: 0.4, look: 0.2, tilt: q(-6 * cr, 1) }, jl(x, 0, 15.1)); break; }
    case 'm2': lying({ expr: 'pained', blink: 1, crouch: 0.35, sweat: true, flush: 0.3, wet: 1, dirt: 0.9, scrape: 1, L: 'cross', R: 'cross', facing: 0, look: 0 }, jl(48.5, 0, 15.12), [-1, 0, 0], [0, 0, 1], Math.PI / 2);
      if (f > 1330) out.push(FX('zz' + q((f * 0.04) % 1, 2), tagFX('z', 'rgba(0,0,0,0)', '#dfe8ff', 0.5 + 0.3 * ((f * 0.04) % 1)), jl(46.6, 0.55 + 0.35 * ((f * 0.04) % 1), 14.8), 0.18, { face: true, wide: true, order: 7 })); break;
    case 'n1': { const up = E.smooth(ramp(f, 1376, 1404)); man({ expr: f < 1395 ? 'dazed' : 'weary', blink: f < 1386 ? 0.8 : undefined, sit: true, sweat: true, flush: 0.3, wet: 0.6, dirt: 1, scrape: 1, L: 'hang', R: 'hang', facing: 0.1, look: 0, tilt: q(18 * (1 - up), 1), headTilt: q(-14 * (1 - up), 1) }, jl(47.6, -0.4 + 0.07 * up, 15.0));
      fx('btl', bottleFX(), jl(46.4, -0.02, 15.25), 0.3, { order: 6 }); break; }
    case 'n2': out.push(OV('ph3' + ((f >> 3) % 2), phoneFX(3, (f >> 3) % 2), cm, 0.04, -0.08 + 0.01 * Math.sin(f * 0.15), 0.92, { order: 9 })); break;
    case 'n3': man({ expr: f < 1458 ? 'despair' : 'sob', sit: true, sweat: true, flush: 0.3, wet: 0.6, dirt: 1, scrape: 1, L: 'hang', R: 'phone', facing: 0, look: 0.3 }, jl(47.6, -0.33, 15.0)); fx('btl', bottleFX(), jl(46.4, -0.02, 15.25), 0.3, { order: 6 }); break;
    case 'o1': { const t = E.smooth(ramp(f, 1488, 1500)); man({ expr: f < 1490 ? 'weary' : f < 1500 ? 'startled' : 'hopeful', sit: true, sweat: true, flush: 0.35, wet: 0.6, dirt: 1, L: 'hang', R: 'hang', facing: q(0.75 * t, 2), look: q(0.9 * t, 2), headTilt: q(8 * t, 1), lines: lines(1490, 1505) }, jl(47.6, -0.33, 15.0)); break; }
    case 'p1': { const x = RUNP(f); man({ L: 'run', R: 'run', step: stepW(9.5, 1517), dirt: 1 }, jl(x, 0, 0), { back: true }); break; }
    case 'q1': { const x = RUNQ(f), runs = f < 1606; man({ L: runs ? 'run' : 'hang', R: runs ? 'run' : 'hang', step: runs ? stepW(8, 1587) : 0, dirt: 1 }, jl(x, 0, 0), { back: true }); break; }
  }
  return out; };
export const fxAt = () => [];
