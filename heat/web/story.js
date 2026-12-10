// Heat -- "the sunlight hits your skin like a burning lamp" (what if the Sun got 2x hotter, one man's day). Voice 1.2x, 47.66 s; picture 1432 frames (0..1431).
// Hero: the yellow-shirt / blue-shorts / red-cap man (outfit 'capman').
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { SUB, LIV } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 1432;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const su = off(SUB), lv = off(LIV);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sec = (f, f0) => Math.max(0, (f - f0) / 30);
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';

// [id, a, b, light]
const T = [
  ['a1', 0, 49, 'street'], ['a2', 50, 76, 'streetSun'],
  ['b1', 77, 132, 'streetRun'], ['b2', 133, 184, 'roomIn'],
  ['c1', 185, 247, 'roomNoon'], ['c2', 248, 300, 'roomNoon'], ['c3', 301, 341, 'furnace'],
  ['d1', 342, 389, 'roomNoon'], ['d2', 390, 432, 'roomRed'], ['d3', 433, 480, 'roomFan'],
  ['e1', 481, 515, 'roomFan'], ['e2', 516, 558, 'roomNoon'],
  ['f1', 559, 633, 'dizzy'], ['f2', 634, 674, 'dizzy'],
  ['g1', 675, 717, 'roomNoon'], ['g2', 718, 768, 'roomNoon'],
  ['h1', 769, 823, 'roomDark'], ['h2', 824, 847, 'roomDark'], ['h3', 848, 870, 'roomDark'], ['h4', 871, 911, 'roomDark'],
  ['i1', 912, 975, 'roomDark2'], ['i2', 976, 1020, 'roomDark2'], ['i3', 1021, 1094, 'roomDark2'],
  ['j1', 1095, 1132, 'floor'], ['j2', 1133, 1179, 'medical'], ['j3', 1180, 1246, 'floor'],
  ['k1', 1247, 1279, 'floor'], ['k2', 1280, 1316, 'roomDoor'],
  ['l1', 1317, 1352, 'streetWide'], ['l2', 1353, 1392, 'morning'], ['l3', 1393, 1413, 'sunECU'],
  ['m1', 1414, 1431, 'street'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights (each scene gets its own look) ----------
const STREET = { az: -13, el: 28, sky: '#ffd8a8', ground: '#a07040', hemi: 1.1, sun: '#ffb870', sunI: 3.0, fog: '#f0b878', fogNear: 40, fogFar: 420, skyTop: '#d88a4a', skyHor: '#ffd59a', sat: 1.2, vig: 0.3, shadowExt: 20, candles: false, bloom: 1.5, sunDisc: '#fff2d0', sunSize: 0.02, gain: '#fff0e0', clouds: false };
const ROOM = { az: 160, el: 35, sky: '#ffe0b8', ground: '#6a4a30', hemi: 1.2, sun: '#ffc890', sunI: 2.0, fog: '#e8b890', fogNear: 30, fogFar: 200, skyTop: '#e8a060', skyHor: '#ffe0b0', sat: 1.15, vig: 0.3, shadowExt: 8, candles: false, clouds: false, bloom: 1.3, gain: '#fff0e0' };
export const LIGHTS = {
  street: { ...STREET }, streetSun: { ...STREET, sunSize: 0.05, bloom: 1.8 }, streetRun: { ...STREET, sunSize: 0.035, bloom: 1.7 },
  streetWide: { ...STREET, sunSize: 0.06, bloom: 1.9, skyTop: '#c87a3a', fog: '#f4b070', fogNear: 30, fogFar: 300, vig: 0.4 },
  sunECU: { ...STREET, sunSize: 0.015, bloom: 2.2, skyTop: '#e0702a', skyHor: '#ffc070', vig: 0.42 },
  roomIn: { ...ROOM }, roomNoon: { ...ROOM, sun: '#ffb070', sunI: 2.3, hemi: 1.0, vig: 0.34 },
  furnace: { ...ROOM, az: 120, el: 20, sun: '#ff8a3a', sunI: 2.8, hemi: 0.9, sat: 1.25, vig: 0.4, gain: '#ffe0c8', bloom: 1.6 },
  roomRed: { ...ROOM, hemi: 0.9, sun: '#ff9a5a', vig: 0.42, gain: '#ffd8c8' }, roomFan: { ...ROOM, az: 200, el: 40, sun: '#ffc080', hemi: 1.1 },
  dizzy: { ...ROOM, az: 140, sat: 1.05, vig: 0.5, sun: '#ffb070', hemi: 1.0 },
  roomDark: { ...ROOM, hemi: 0.6, sunI: 1.6, sun: '#ff9a50', vig: 0.5, bloom: 1.4, gain: '#ffe4cc' },
  roomDark2: { ...ROOM, az: 190, el: 30, hemi: 0.62, sunI: 1.7, sun: '#ff8a40', vig: 0.5, bloom: 1.4, gain: '#ffe0c4' },
  floor: { ...ROOM, az: 150, el: 22, hemi: 0.55, sunI: 1.6, sun: '#ff8a40', vig: 0.55, bloom: 1.4, gain: '#ffdcc0' },
  medical: { ...ROOM, hemi: 0.2, sunI: 0.2, skyTop: '#000000', skyHor: '#000000', fog: '#000000', vig: 0.6 },
  roomDoor: { ...ROOM, az: 165, el: 20, hemi: 0.75, sunI: 3.0, sun: '#ffa050', vig: 0.4, bloom: 2.0, gain: '#fff0dc' },
  morning: { ...ROOM, az: 170, el: 12, hemi: 0.7, sunI: 2.6, sun: '#ffb060', vig: 0.45, bloom: 1.9, gain: '#ffe8d0' },
};
// shots that show the sun get a sun direction built from their camera (dx, dy in screen units)
const SUNCAM = { a2: [0.0, 0.35], b1: [0.05, 0.62], l1: [-0.15, 0.32], l3: [0.0, 0.3] };
export const lightFor = (S, f) => { const L = { ...LIGHTS[S.light] }, o = SUNCAM[S.id];
  if (o) { const cm = camAt(f ?? S.a), B = camBasis(cm), h = Math.tan(cm.fov * Math.PI / 360), d = vn(va(va(B.fw, vm(B.rt, o[0] * h * 0.5625)), vm(B.up, o[1] * h)));
    L.el = Math.asin(d[1]) * 180 / Math.PI; L.az = Math.atan2(d[2], d[0]) * 180 / Math.PI; }
  return L; };
const TINT = { medical: '#ffffff', morning: '#fff2e4', dizzy: '#fff4ee' };

// ---------- motion helpers ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85;
// a1 (and the loop end m1): chest-up close-up of the man shielding his eyes on the walkway. t in frames from 0.
const HERO0 = su(7.6, 0.16, 1.1);
const a1cam = (t) => ({ pos: su(9.3 - 0.006 * t, 1.52, 1.62 - 0.002 * t), look: su(7.6, 1.6, 1.1), fov: 38 - 0.03 * t });
const RUNX = (f) => 7.6 + 3.95 * E.smooth(ramp(f, 79, 118)) ;     // b1 sprint up the walkway to the door (x 11.4)
// lying body: feet F, head direction h, face normal n, fall angle a (0 standing, PI/2 flat)
const LIFT = 0.19;
const lieBasis = (h, n, a) => { const Y = vn(va(vm([0, 1, 0], Math.cos(a)), vm(h, Math.sin(a)))), X = vx(Y, n); return [X, Y, n]; };
const F0 = lv(1.15, 0, 0.05), H0 = [-1, 0, 0], N0 = [0, 0, 1];                       // collapse spot on the rug, head toward the door side
const fallA = (f) => (Math.PI / 2) * E.easeIn(ramp(f, 1100, 1111)) - 0.06 * Math.sin(Math.PI * ramp(f, 1111, 1117));
const headAt = (F, h, a) => va(F, va(vm(lieBasis(h, [0, 0, 1], a)[1], 1.47), [0, LIFT * Math.sin(a), 0]));
const CAP_LAND = lv(-0.45, 0, 0.55);
// k1 crawl: head moves toward the door in pulls
const HC = vn([-0.63, 0, -0.77]), NC = vn([-0.77, 0, 0.63]);
const crawlHead = (f) => { const u = ramp(f, 1247, 1279), pulls = (u * 3) % 1, k = Math.floor(u * 3) + E.smooth(clamp(pulls * 1.6)); return va(lv(-0.35, LIFT, 0.05), vm(HC, 0.2 * Math.min(3, k))); };
const C = {
  a2: [K(50, su(5.7, 1.0, 1.35), su(10.1, 3.27, 0.77), 54), K(76, su(5.6, 0.98, 1.36), su(10.1, 3.4, 0.77), 50, 'linear')],
  b2: [K(133, lv(-1.95, 1.5, -1.0), lv(-3.05, 1.35, -2.72), 46), K(184, lv(-2.05, 1.48, -1.25), lv(-3.05, 1.37, -2.72), 42, 'linear')],
  c1: [K(185, lv(0.8, 1.9, -1.05), lv(0.8, 1.3, -2.9), 62), K(247, lv(0.8, 1.85, -1.25), lv(0.8, 1.32, -2.9), 60, 'linear')],
  c2: [K(248, lv(1.9, 1.75, 2.9), lv(-0.9, 1.0, -0.8), 54), K(300, lv(1.6, 1.7, 2.5), lv(-0.95, 1.0, -0.6), 52, 'linear')],
  c3: [K(301, lv(-0.45, 1.5, 1.6), lv(-1.2, 1.45, -0.3), 46), K(309, lv(-0.95, 1.48, 0.75), lv(-1.2, 1.45, -0.3), 40, 'easeOut'), K(341, lv(-1.0, 1.48, 0.62), lv(-1.2, 1.45, -0.3), 38, 'linear')],
  d1: [K(342, lv(0.25, 1.3, 1.75), lv(0.2, 1.25, 0.3), 44), K(389, lv(0.22, 1.3, 1.5), lv(0.2, 1.25, 0.3), 42, 'linear')],
  d2: [K(390, lv(0.42, 1.0, 1.95), lv(0.2, 1.3, 0.3), 40), K(432, lv(0.4, 1.02, 1.75), lv(0.2, 1.3, 0.3), 37, 'linear')],
  d3: [K(433, lv(-0.5, 1.45, -0.55), lv(2.45, 1.15, -0.63), 52), K(480, lv(-0.35, 1.43, -0.56), lv(2.45, 1.15, -0.63), 48, 'linear')],
  e1: [K(481, lv(2.4, 1.45, 0.75), lv(2.45, 1.42, -0.35), 40), K(515, lv(2.42, 1.45, 0.6), lv(2.45, 1.42, -0.35), 38, 'linear')],
  e2: [K(516, lv(-1.45, 1.4, -2.15), lv(-1.55, 1.36, -3.0), 42), K(558, lv(-1.5, 1.38, -2.4), lv(-1.55, 1.38, -3.0), 38, 'linear')],
  f2: [K(634, lv(-2.4, 1.45, 1.5), lv(-3.3, 1.38, 0.2), 44), K(674, lv(-2.5, 1.45, 1.3), lv(-3.3, 1.38, 0.2), 41, 'linear')],
  g1: [K(675, lv(3.6, 0.35, 0.4), lv(2.7, 1.7, -2.8), 56), K(717, lv(3.55, 0.35, 0.2), lv(2.7, 1.75, -2.8), 53, 'linear')],
  g2: [K(718, lv(1.9, 1.7, -0.2), lv(3.05, 2.3, -2.84), 42), K(768, lv(2.0, 1.75, -0.45), lv(3.05, 2.32, -2.84), 38, 'linear')],
  h1: [K(769, lv(-3.4, 2.35, 3.4), lv(0.6, 0.9, -1.4), 60), K(823, lv(-3.1, 2.25, 3.0), lv(0.6, 0.95, -1.4), 57, 'linear')],
  h2: [K(824, lv(1.15, 0.3, 1.8), lv(0.38, 2.3, -0.05), 58), K(847, lv(1.1, 0.3, 1.7), lv(0.38, 2.35, -0.05), 56, 'linear')],
  h3: [K(848, lv(-0.25, 1.45, 1.95), lv(0.65, 1.42, 0.55), 46), K(870, lv(-0.2, 1.45, 1.8), lv(0.65, 1.42, 0.55), 43, 'linear')],
  h4: [K(871, lv(3.5, 2.4, 3.4), lv(-0.4, 0.8, -1.0), 60), K(911, lv(3.35, 2.3, 3.1), lv(-0.4, 0.85, -1.0), 57, 'linear')],
  i1: [K(912, lv(-0.75, 1.2, 0.35), lv(-0.75, 1.15, -1.35), 44), K(975, lv(-0.75, 1.2, 0.1), lv(-0.75, 1.15, -1.35), 41, 'linear')],
  i2: [K(976, lv(-0.6, 1.1, 1.3), lv(-1.05, 0.8, -1.5), 52), K(1020, lv(-0.62, 1.08, 1.15), lv(-1.05, 0.8, -1.5), 49, 'linear')],
  i3: [K(1021, lv(1.25, 1.0, 0.5), lv(-0.8, 0.95, -1.45), 52), K(1094, lv(1.05, 1.0, 0.35), lv(-0.8, 0.95, -1.45), 50, 'linear')],
  j1: [K(1095, lv(0.25, 0.35, 3.15), lv(0.25, 0.75, 0.05), 66), K(1132, lv(0.25, 0.33, 3.0), lv(0.25, 0.6, 0.05), 64, 'linear')],
  j2: [K(1133, lv(0.0, 1.5, 2.0), lv(0.0, 1.5, 0.0), 50), K(1179, lv(0.0, 1.5, 1.9), lv(0.0, 1.5, 0.0), 50, 'linear')],
  j3: [K(1180, lv(-0.24, 0.6, 2.05), lv(-0.22, 0.2, 0.1), 46), K(1246, lv(-0.26, 0.58, 1.9), lv(-0.22, 0.2, 0.1), 42, 'linear')],
  k2: [K(1280, lv(-1.6, 1.25, -0.4), lv(-2.85, 1.0, -3.4), 50), K(1316, lv(-1.7, 1.22, -0.6), lv(-2.85, 1.05, -3.4), 46, 'linear')],
  l1: [K(1317, su(1.5, 1.4, -7.5), su(13, 4.6, 0.0), 56), K(1352, su(1.6, 1.45, -7.2), su(13, 4.8, 0.0), 54, 'linear')],
  l2: [K(1353, lv(0.15, 0.6, 1.35), lv(-3.0, -0.5, -3.0), 50), K(1392, lv(0.08, 0.58, 1.24), lv(-3.0, -0.45, -3.0), 47, 'linear')],
  l3: [K(1393, su(4.0, 1.2, -4.0), su(13, 6.0, 0.0), 31), K(1413, su(4.05, 1.2, -3.95), su(13, 6.1, 0.0), 27, 'linear')],
};
const KICKS = [{ f: 0, a: 0.02 }, { f: 52, a: 0.03 }, { f: 129, a: 0.04 }, { f: 309, a: 0.04 }, { f: 398, a: 0.02 }, { f: 411, a: 0.02 }, { f: 424, a: 0.02 }, { f: 537, a: 0.03 }, { f: 744, a: 0.04 }, { f: 1110, a: 0.06 }, { f: 1290, a: 0.03 }];
const WHIPS = [{ f: 185, s: 1 }, { f: 481, s: -1 }, { f: 675, s: 1 }, { f: 871, s: -1 }, { f: 1317, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { a1: 0.25, b1: 0.6, c3: 0.3, d2: 0.35, e1: 0.25, f2: 0.4, g1: 0.5, h3: 0.4, i3: 0.4, k1: 0.3, k2: 0.3, m1: 0.25 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'a1') cm = a1cam(f);
  else if (id === 'm1') cm = a1cam(f - TOTAL);
  else if (id === 'b1') { const x = Math.min(RUNX(f), 9.4); cm = { pos: su(x - 2.4, 1.25, 1.55), look: su(x + 2.5, 1.55, 1.05), fov: 52 }; }
  else if (id === 'f1') { const t = f - 559, w = ramp(f, 559, 600); cm = { pos: lv(-2.55, 1.55 - 0.03 * Math.sin(t * 0.21), 0.65), look: lv(-4.0, 1.45 + 0.12 * Math.sin(t * 0.13), 0.15 + 0.5 * Math.sin(t * 0.09)), fov: 54, roll: (4 + 6 * w) * Math.sin(t * 0.11) }; }
  else if (id === 'k1') { const hd = crawlHead(f); cm = { pos: va(va(hd, vm(NC, 3.0)), va(vm(HC, -0.6), [0, 0.2, 0])), look: va(hd, va(vm(HC, -0.6), [0, 0.05, 0])), fov: 62 }; }
  else cm = camFromKeys(C[id], f, { kicks: KICKS });
  if (!C[id]) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (id === 'j3') cm.roll += -12; if (id === 'l2') cm.roll += 4;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.02 * sh * Math.sin(f * 1.7), 0.016 * sh * Math.sin(f * 2.3 + 1), 0.016 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.5 * sh * Math.sin(f * 0.9); }
  if (f >= 744 && f < 748) cm.flash = -0.0;                                           // (power cut reads by the lights going out)
  if (f >= 1288 && f < 1300) cm.flash = 0.45 * (1 - (f - 1288) / 12);                  // blinding light through the door
  if (f >= 1353 && f < 1359) cm.flash = 0.3 * (1 - (f - 1353) / 6);                   // next morning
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
    case 'a1': case 'm1': return fo(su(7.6, 1.5, 1.1), 3); case 'b2': return fo(lv(-3.0, 1.45, -2.75), 3); case 'c3': return fo(lv(-1.2, 1.45, -0.3), 3.5);
    case 'd1': case 'd2': return fo(lv(0.2, 1.3, 0.3), 3); case 'd3': return fo(lv(2.45, 1.3, -0.3), 3); case 'e1': return fo(lv(2.45, 1.42, -0.35), 3.5); case 'e2': return fo(lv(-1.55, 1.38, -2.99), 3);
    case 'f1': return { focus: 1.4, cinf: 2 + 10 * ramp(f, 590, 625) };
    case 'f2': return fo(lv(-3.3, 1.4, 0.2), 4 + 3 * Math.abs(Math.sin(f * 0.15)));
    case 'g2': return fo(lv(3.1, 2.42, -2.84), 3); case 'h3': return fo(lv(0.65, 1.42, 0.55), 3); case 'i1': return fo(lv(-0.75, 1.0, -1.35), 3);
    case 'i2': return fo(lv(-0.9, 0.9, -1.4), 2 + 4 * ramp(f, 1000, 1015));
    case 'j3': return fo(lv(-0.25, 0.2, 0.1), 3.5 + 2 * Math.abs(Math.sin(f * 0.07)));
    case 'k2': return fo(lv(-2.35, 1.0, -2.25), 2); case 'l2': return fo(lv(-0.45, 0.08, 0.55), 3.5);
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
// fans: integrate speed so they spin down smoothly when the power dies (f 744)
const fanSpeed = (f, v0) => (f < 744 ? v0 : v0 * Math.max(0, 1 - (f - 744) / 60) ** 2);
const fanAng = (f, v0) => { if (f < 744) return f * v0; const d = Math.min(60, f - 744); return 744 * v0 + v0 * (60 / 3) * (1 - (1 - d / 60) ** 3); };
export const worldAt = (f) => { const S = shotAt(f), id = S.id, L = S.light, W = { crowd: HIDE, hypo: false, fence: 0, wind: 0.02, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.0, cloudCol: '#f6e4d0', earths: [0, 0], rays: [0, 0], ir: [0, 0], heat: 0, flare: 0 };
  W.temp = 47; W.door = id === 'b1' ? (f < 112 ? 0 : f < 124 ? 1.4 * E.easeOut(ramp(f, 112, 117)) : 1.4 * (1 - E.easeIn(ramp(f, 124, 129)))) : 0;
  W.curt = id === 'c1' ? E.smooth(ramp(f, 196, 232)) : f < 185 ? 0 : 1; W.curtGlow = W.curt * (f >= 744 ? 1.15 : 1);
  W.power = f < 744; W.acAir = f < 744; W.acTxt = '18°';
  W.cfanAng = fanAng(f, 0.5); W.sfanAng = fanAng(f, 0.9); W.sfanOsc = f < 744 ? f : 744;
  W.inTemp = f < 185 ? 33 : f < 342 ? 36 : f < 516 ? 38 : f < 559 ? Math.round(38 + 6 * E.smooth(ramp(f, 520, 552))) : f < 912 ? 44 : 46 + Math.round(2 * ramp(f, 912, 1100));
  W.clock = f < 185 ? -1.4 : f < 559 ? 0.02 * sec(f, 185) : f < 1340 ? 0.5 + 0.004 * sec(f, 559) : -5.0;
  W.fdoor = id === 'k2' ? E.easeOut(ramp(f, 1284, 1298)) : id === 'l2' ? 1 : 0; W.doorGlow = id === 'l2' ? 0.8 : 1;
  W.glass = true;
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const heatFX = (ph, col = '255,200,140') => (p) => { const g = p.g; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const x0 = 120 + i * 120, a = 0.3 * Math.sin(Math.PI * ((ph + i * 0.27) % 1)); g.strokeStyle = `rgba(${col},${a.toFixed(2)})`; g.lineWidth = 16; g.beginPath();
    for (let y = 0; y <= 600; y += 20) { const yy = 880 - y - ((ph + i * 0.27) % 1) * 160, x = x0 + 26 * Math.sin(y * 0.03 + ph * 12 + i); y ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } g.restore(); };
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
const heartFX = (b) => (p) => { const g = p.g; g.save(); g.translate(300, 520); const s = 1 + 0.28 * b; g.scale(s, s); g.lineJoin = 'round';
  if (b > 0.2) { g.strokeStyle = `rgba(255,255,255,${(0.8 * b).toFixed(2)})`; g.lineWidth = 14; g.lineCap = 'round'; for (const a of [-2.4, -0.7, 0.7, 2.4]) { g.beginPath(); g.moveTo(Math.cos(a) * 260, Math.sin(a) * 220 - 20); g.lineTo(Math.cos(a) * 330, Math.sin(a) * 280 - 20); g.stroke(); } }
  g.fillStyle = '#e8302a'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(-260, 10, -220, -200, -110, -200); g.bezierCurveTo(-40, -200, 0, -150, 0, -100); g.bezierCurveTo(0, -150, 40, -200, 110, -200); g.bezierCurveTo(220, -200, 260, 10, 0, 170); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(-110, -120, 40, 26, -0.6, 0, 7); g.fill(); g.restore(); };
const capFX = (rot = 0) => (p) => { const g = p.g; g.save(); g.translate(300, 900); g.rotate(rot); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = INK;
  g.fillStyle = '#b8242a'; g.beginPath(); g.ellipse(150, 40, 190, 34, 0.05, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#d8302a'; g.beginPath(); g.moveTo(-200, 50); g.bezierCurveTo(-210, -150, 150, -170, 170, 40); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 8; g.beginPath(); g.moveTo(-20, -110); g.quadraticCurveTo(-30, -20, -10, 46); g.stroke();
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(-20, -118, 22, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
const dropsFX = (ph) => (p) => { const g = p.g; g.save(); g.fillStyle = '#bfe6ff'; g.strokeStyle = INK; g.lineWidth = 6;
  for (let i = 0; i < 9; i++) { const a = -2.6 + i * 0.65, t = (ph + i * 0.37) % 1, r = 150 + 300 * t, x = 300 + Math.cos(a) * r, y = 380 + Math.sin(a) * r * 0.7 + 260 * t * t;
    g.globalAlpha = 1 - t; g.beginPath(); g.moveTo(x, y - 26); g.quadraticCurveTo(x + 16, y + 4, x, y + 12); g.quadraticCurveTo(x - 16, y + 4, x, y - 26); g.fill(); g.stroke(); } g.restore(); };
// POV: own arm reaching from the bottom right toward the wall
const armFX = (k, sw) => (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; const hx = 300 - 140 * k + 14 * sw, hy = 520 - 180 * k;
  g.strokeStyle = INK; g.lineWidth = 120; g.beginPath(); g.moveTo(640, 1080); g.quadraticCurveTo(520, 760, hx + 40, hy + 90); g.stroke(); g.strokeStyle = '#fbf7f2'; g.lineWidth = 92; g.stroke();
  g.fillStyle = '#f2c230'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.moveTo(470, 1100); g.lineTo(560, 860); g.lineTo(700, 900); g.lineTo(700, 1100); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(hx, hy, 80, 96, -0.5, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 4; i++) { const a = -2.2 + i * 0.32; g.beginPath(); g.moveTo(hx + Math.cos(a) * 60, hy + Math.sin(a) * 70); g.lineTo(hx + Math.cos(a) * 150, hy + Math.sin(a) * 160); g.lineWidth = 50; g.strokeStyle = INK; g.stroke(); g.lineWidth = 30; g.strokeStyle = '#fbf7f2'; g.stroke(); }
  g.beginPath(); g.moveTo(hx + 50, hy + 30); g.lineTo(hx + 120, hy - 30); g.lineWidth = 48; g.strokeStyle = INK; g.stroke(); g.lineWidth = 28; g.strokeStyle = '#fbf7f2'; g.stroke(); g.restore(); };
// medical: glowing figure on a dark field, organs turning red (no text)
const medFX = (k, t) => (p) => { const g = p.g; g.save(); const bg = g.createRadialGradient(300, 470, 40, 300, 500, 620); bg.addColorStop(0, '#16263c'); bg.addColorStop(1, '#03060c'); g.fillStyle = bg; g.fillRect(-20, -20, 640, 1040);
  g.strokeStyle = 'rgba(90,150,210,.10)'; g.lineWidth = 2; for (let y = 0; y < 1000; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(600, y); g.stroke(); }
  const body = new Path2D(); body.ellipse(300, 150, 62, 76, 0, 0, 7); body.moveTo(262, 220); body.roundRect(258, 214, 84, 40, 14); body.roundRect(190, 244, 220, 330, 90);
  body.roundRect(140, 260, 56, 300, 28); body.roundRect(404, 260, 56, 300, 28); body.roundRect(212, 540, 76, 400, 34); body.roundRect(312, 540, 76, 400, 34);
  g.fillStyle = 'rgba(120,180,240,.14)'; g.fill(body); g.shadowColor = 'rgba(120,190,255,.9)'; g.shadowBlur = 24; g.strokeStyle = 'rgba(150,205,255,.85)'; g.lineWidth = 5; g.stroke(body); g.shadowBlur = 0;
  const pulse = 0.55 + 0.45 * Math.sin(t * 0.5), red = (a) => `rgba(255,${Math.round(70 - 40 * k)},${Math.round(50 - 30 * k)},${(a * (0.35 + 0.65 * k) * (0.75 + 0.25 * pulse)).toFixed(2)})`;
  const organ = (draw, a, blur) => { g.save(); g.shadowColor = red(1); g.shadowBlur = blur; g.fillStyle = red(a); g.beginPath(); draw(); g.fill(); g.restore(); };
  organ(() => g.ellipse(300, 140, 44, 40, 0, 0, 7), 0.9, 40); for (const s of [-1, 1]) organ(() => g.ellipse(300 + s * 52, 330, 38, 66, s * 0.12, 0, 7), 0.55, 24);
  organ(() => { g.moveTo(318, 390); g.bezierCurveTo(268, 350, 270, 312, 300, 318); g.bezierCurveTo(318, 300, 352, 318, 318, 390); }, 0.95, 36);
  organ(() => g.ellipse(270, 430, 64, 30, -0.2, 0, 7), 0.6, 22); for (const s of [-1, 1]) organ(() => g.ellipse(300 + s * 50, 470, 16, 26, 0, 0, 7), 0.75, 20); organ(() => g.ellipse(300, 510, 58, 40, 0, 0, 7), 0.4, 18);
  g.strokeStyle = `rgba(120,255,170,${(0.6 - 0.25 * k).toFixed(2)})`; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); for (let x = 40; x <= 560; x += 8) { const ph = (x / 520 + t * 0.06) % 1, beat = ph > 0.45 && ph < 0.55 ? Math.sin((ph - 0.45) * 31.4 * 2) * 70 * (1 - 0.8 * k) : 0, y = 900 - beat; x === 40 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ...ex }));
  const man = (o, pos, ex = {}) => A('capman', 11, o, pos, ex);
  const lines = (a, b) => (f > a && f < b ? q(f * 0.6, 0) : 0), ph = (n = 0.08) => q((f * n) % 1, 2), stepR = (v, f0) => q((sec(f, f0) * v / 1.6) % 1, 2);
  const heat = (pos, s = 0.6, k = 'h', col) => out.push(FX(k + (f % 24), heatFX(((f % 24) / 24), col), pos, s, { face: true, order: 6 }));
  const lying = (o, F, h, n, a, ex = {}) => { const B = lieBasis(h, n, a); A('capman', 11, o, va(F, [0, LIFT * Math.sin(Math.max(0, a)), 0]), { basis: B, shadow: false, blob: false, ...ex }); };
  const hero0 = () => { man({ expr: 'pained', sweat: true, drip: ph(0.07), flush: 1, steam: q((f * 0.05) % 1, 2), L: 'hang', R: 'visor', wet: 0.4, facing: 0.15, look: 0.1, headTilt: -4 }, HERO0);
    for (let k = 0; k < 3; k++) heat(su(6.2 - 0.9 * k, 0.2, 0.3 + 0.8 * k), 0.8, 'ah' + k); };
  switch (id) {
    case 'a1': case 'm1': hero0(); break;
    case 'a2': man({ L: 'hang', R: 'visor' }, HERO0, { back: true }); for (let k = 0; k < 3; k++) heat(su(9.5 + 0.8 * k, 0.4, 0.5 + 0.5 * k), 0.9, 'a2h' + k); break;
    case 'b1': { const x = RUNX(f), inDoor = ramp(f, 116, 121); if (f < 122) man({ L: 'run', R: 'run', step: stepR(4.2, 77), wet: 0.6 }, su(x, 0.16 + 0.14 * ramp(x, 10.1, 10.6), 1.1), { back: true, alpha: q(1 - inDoor, 2) });
      for (let k = 0; k < 3; k++) heat(su(8.0 + 1.1 * k, 0.3, 0.4 + 0.5 * (k % 2)), 0.8, 'b1h' + k); break; }
    case 'b2': man({ expr: f < 150 ? 'shock' : 'pained', sweat: true, drip: ph(0.07), flush: q(0.2 + 0.8 * E.smooth(ramp(f, 150, 176)), 2), steam: f > 165 ? ph(0.05) : 0, wet: 0.6, L: 'hang', R: f < 150 ? 'hang' : 'cheek', lines: lines(133, 146), facing: 0.1, look: 0.15, headTilt: 4 }, lv(-3.0, 0, -2.72)); break;
    case 'c1': man({ L: 'curtain', R: 'curtain' }, lv(0.8, 0, -2.45), { back: true }); break;
    case 'c2': man({ expr: 'hot', sweat: true, drip: ph(0.06), flush: 0.8, wet: 0.7, L: 'hang', R: 'wipe', wipe: q((f * 0.1) % 1, 2), facing: 0.3, look: 0.4 }, lv(-1.2, 0, -0.3));
      for (let k = 0; k < 3; k++) heat(lv(-1.9 + 0.7 * k, 0.1, -0.1), 0.9, 'c2h' + k); break;
    case 'c3': man({ expr: 'pained', sweat: true, drip: ph(0.08), flush: 1, steam: ph(0.06), tongue: f > 318, wet: 0.8, L: 'hang', R: 'fanHand', fanPh: q(f * 0.9 % 6.28, 1), fanCol: '#fbf7f2', facing: 0.1, look: 0.1, headTilt: -5 }, lv(-1.2, 0, -0.3));
      for (let k = 0; k < 2; k++) heat(lv(-1.7 + 1.0 * k, 0.6, -0.9), 0.8, 'c3h' + k); break;
    case 'd1': man({ expr: f < 366 ? 'yuck' : 'annoyed', sweat: true, drip: ph(0.06), flush: 0.8, wet: 1, L: 'shirt', R: 'shirt', facing: 0, look: 0 }, lv(0.2, 0, 0.3)); break;
    case 'd2': { const bt = (f - 390) % 13, b = bt < 3 ? 1 - bt / 3 : 0; man({ expr: f < 410 ? 'scared' : 'panic', sweat: true, drip: ph(0.08), flush: 0.85, wet: 1, L: 'belly', R: 'hang', facing: 0, look: 0, bob: q(0.006 * b, 3) }, lv(0.2, 0, 0.3));
      out.push(FX('hrt' + q(b, 1), heartFX(q(b, 1)), lv(0.2, 0.76, 0.38), 0.22, { face: true, order: 7 })); break; }
    case 'd3': man({ expr: 'relief', sweat: true, drip: ph(0.06), flush: 0.7, wet: 1, L: 'hang', R: 'hang', gust: q((f * 0.05) % 1, 2), gustDir: -1, facing: 0, look: 0, headTilt: 6 }, lv(2.45, 0, -0.32)); break;
    case 'e1': man({ expr: f < 500 ? 'worried' : 'pained', sweat: true, drip: ph(0.12), flush: 0.9, wet: 1, steam: ph(0.05), L: 'hang', R: 'wipe', wipe: q((f * 0.14) % 1, 2), facing: 0, look: 0 }, lv(2.45, 0, -0.35));
      out.push(OV('drp' + ph(0.06), dropsFX(ph(0.06)), cm, 0, 0.18, 0.55)); break;
    case 'f1': { const k = E.smooth(ramp(f, 575, 612)); out.push(OV('arm' + q(k, 2) + q(Math.sin(f * 0.2), 1), armFX(k, Math.sin(f * 0.2)), cm, 0.32, -0.28, 1.0)); break; }
    case 'f2': man({ expr: 'dazed', sweat: true, drip: ph(0.06), flush: 0.9, wet: 1, L: 'stop', R: 'temple', swirl: q((f * 0.15) % 6.28, 1), facing: -0.3, look: -0.2, tilt: q(5 * Math.sin(f * 0.12), 1), headTilt: q(8 * Math.sin(f * 0.09), 1) }, lv(-3.3, 0, 0.2)); break;
    case 'g1': { const st = Math.sin(f * 0.3); man({ expr: 'pained', sweat: true, drip: ph(0.07), flush: 0.9, wet: 1, crouch: q(0.18 + 0.06 * st, 2), L: 'stop', R: 'remote', facing: 0.4, look: 0.5, tilt: q(-6 + 4 * st, 1) }, lv(2.55, 0, -2.2)); break; }
    case 'g2': break;
    case 'h1': man({ expr: f < 790 ? 'shock' : 'scared', sweat: true, drip: ph(0.06), flush: 0.9, wet: 1, L: 'hang', R: 'remote', facing: 0.4, look: 0.5 }, lv(0.4, 0, 0.55)); break;
    case 'h2': man({ expr: 'scared', sweat: true, drip: ph(0.07), flush: 0.9, wet: 1, L: 'hang', R: 'remote', facing: -0.2, look: -0.1, headTilt: 8 }, lv(0.3, 0, 0.6)); break;
    case 'h3': { const pr = (f % 8) < 3 ? 1 : 0; man({ expr: f < 858 ? 'panic' : 'terror', sweat: true, drip: ph(0.08), flush: 0.95, wet: 1, L: 'hang', R: 'remote', press: pr, lines: lines(850, 866), facing: 0.5, look: 0.7 }, lv(0.65, 0, 0.55)); break; }
    case 'h4': man({ expr: 'pained', sweat: true, drip: ph(0.06), flush: 1, wet: 1, steam: ph(0.04), L: 'hang', R: 'remote', facing: 0, look: 0, tilt: -3 }, lv(0.4, 0, 0.5));
      for (let k = 0; k < 5; k++) heat(lv(-1.6 + 0.9 * k, 0.3 + 0.4 * (k % 2), -0.6 + 0.4 * (k % 3)), 1.0, 'h4h' + k); break;
    case 'i1': { const t = 39.4 + 1.8 * E.smooth(ramp(f, 920, 968)); man({ expr: f < 945 ? 'pained' : 'dazed', sit: true, sweat: true, drip: ph(0.07), flush: 1, wet: 1, steam: ph(0.05), L: 'hang', R: 'temple', swirl: f > 945 ? q((f * 0.12) % 6.28, 1) : 0, facing: 0, look: 0, headTilt: -6 }, lv(-0.75, 0.08, -1.35));
      out.push(OVT('bt' + q(t, 1) + pop(f, 916, 6), cm, 0, 0.85, 0.06, t.toFixed(1) + '°C', t >= 40 ? '#e8302a' : '#ff8a1e', '#ffffff', pop(f, 916, 6))); break; }
    case 'i2': { const k = E.smooth(ramp(f, 980, 1000)), miss = ramp(f, 1000, 1008); man({ expr: f < 1004 ? 'pained' : 'dazed', sit: true, sweat: true, drip: ph(0.06), flush: 1, wet: 1, L: 'reach', lift: q(-0.2 - 0.55 * k + 0.45 * miss, 2), R: 'hang', facing: -0.4, look: -0.6, headTilt: q(-6 + 10 * miss, 1) }, lv(-0.75, 0.08, -1.35)); break; }
    case 'i3': { const up = E.smooth(ramp(f, 1024, 1046)), buck = E.easeOut(ramp(f, 1052, 1060)) * (1 - 0.5 * E.smooth(ramp(f, 1062, 1085))), sit = f < 1030;
      man({ expr: f < 1050 ? 'pained' : 'terror', sit, sweat: true, drip: ph(0.06), flush: 1, wet: 1, crouch: sit ? 0 : q(0.42 * (1 - up) + 0.32 * buck + 0.05, 2), L: 'stop', R: f < 1050 ? 'hang' : 'reach', lift: 0, facing: -0.2, look: -0.3, tilt: q(8 * buck * Math.sin(f * 0.5), 1) }, lv(-0.75, sit ? 0.08 : 0, -1.35)); break; }
    case 'j1': { const a = fallA(f), cap = f < 1104; lying({ expr: f < 1104 ? 'terror' : 'dead', sweat: true, drip: ph(0.06), flush: 1, wet: 1, nocap: !cap, L: f < 1104 ? 'up' : 'hang', R: f < 1104 ? 'up' : 'hang', facing: 0, look: 0, tilt: f < 1100 ? q(6 * Math.sin(f * 0.6), 1) : 0 }, F0, H0, N0, a);
      if (!cap) { const u = E.easeOut(ramp(f, 1104, 1116)), h0 = headAt(F0, H0, fallA(1104)), land = CAP_LAND, y = Math.max(0, lerp(h0[1] + 0.15, 0, u) + 0.5 * Math.sin(Math.PI * u) - (f > 1116 ? 0 : 0)), bnc = f > 1116 ? 0.05 * Math.abs(Math.sin((f - 1116) * 0.6)) * Math.exp(-(f - 1116) * 0.3) : 0;
        out.push(FX('cap' + q(u * 6, 1), capFX(q((1 - u) * 6, 1)), [lerp(h0[0], land[0], u), y + bnc, lerp(h0[2], land[2], u)], 0.2, { order: 6 })); } break; }
    case 'j2': { const k = E.smooth(ramp(f, 1138, 1172)); out.push(OV('med' + q(k, 2) + (f % 60), medFX(k, f), cm, 0, 0, 1.06 + 0.04 * ramp(f, 1133, 1179), { order: 9 })); break; }
    case 'j3': lying({ expr: 'dead', blink: 0.6, sweat: true, drip: ph(0.04), flush: 1, wet: 1, nocap: true, L: 'reach', lift: 0, R: 'hang', facing: 0, look: 0 }, F0, H0, N0, Math.PI / 2);
      out.push(FX('capL', capFX(0), CAP_LAND, 0.2, { order: 6 })); break;
    case 'k1': { const hd = crawlHead(f), F = va(hd, va(vm(HC, -1.47), [0, -LIFT, 0])); lying({ expr: 'pained', sweat: true, drip: ph(0.05), flush: 1, wet: 1, nocap: true, L: 'hang', R: 'reach', lift: q(0.3 + 0.3 * Math.sin(f * 0.3), 2), facing: 0.3, look: 0.4 }, F, HC, NC, Math.PI / 2);
      out.push(FX('capL', capFX(0), CAP_LAND, 0.2, { order: 6 })); break; }
    case 'k2': man({ L: 'reach', lift: q(0.2 + 0.25 * E.smooth(ramp(f, 1280, 1290)), 2), R: 'stop', crouch: 0.38, nocap: true }, lv(-2.3, 0, -2.25), { back: true }); break;
    case 'l1': for (let k = 0; k < 6; k++) heat(su(3 + 2.2 * k, 0.2, -3 + 1.4 * (k % 3)), 1.3, 'l1h' + k); break;
    case 'l2': out.push(FX('capL', capFX(0), CAP_LAND, 0.2, { order: 6 })); break;
    case 'l3': for (let k = 0; k < 3; k++) heat(su(10.5 + 0.7 * k, 3.4, 0.2 + 0.5 * k), 1.2, 'l3h' + k, '255,230,190'); break;
  }
  return out; };
export const fxAt = () => [];
