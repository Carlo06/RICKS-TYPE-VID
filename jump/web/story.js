// Jump v2 -- shot plan follows the user's 20-scene direction. voice.mp3 at 1.2x, 63.84 s, 30 fps, 1915 frames.
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, spline } from './motion.js';
import { CITY, SPACE, CLASS, FIELD, ER, ATOM, PARK, BEACH, STAD, PLAT, STUDIO, CUT, CR } from './places.js';
export const FPS = 30, TOTAL = 1915, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const c = off(CITY), s = off(SPACE), k = off(CLASS), fd = off(FIELD), at = off(ATOM), pk = off(PARK), bc = off(BEACH), st = off(STAD), pf = off(PLAT), sd = off(STUDIO), cu = off(CUT);
// vector helpers
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / vl(a));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const S0 = s(0, 0, 0);
// hook geometry: the dense crowd patch faces direction D; the camera dives at it
const D = vn([0, 0.3, 1]), TF = vn(vs([0, 1, 0], vm(D, D[1]))), PP = va(S0, vm(D, ER));
const CAM0 = { pos: va(S0, vm(D, 34)), look: s(0, 2.6, 0), fov: 46 };
// tiny-person-beside-Earth rigs: person floats above a limb point; camera pulls back exponentially
const rig = (U, h, dir) => { const u = vn(U), d = vn(vs(dir, vm(u, vd(dir, u)))); return { p: va(S0, vm(u, ER + h)), u, d }; };
const RIG_M = rig([1, 0.5, 0.35], 0.25, [-0.3, 0, 1]);           // scene 9
const RIG_D = rig([0.7, 0.6, 0.4], 0.22, [-0.4, 0.1, 1]);        // scene 19 (disappointed)
const RIG_F = rig(va(vm(vn(vs([0, 1, 0], vm(D, D[1]))), 0.75), [0.66, 0, 0]), 0.2, D);     // scene 20: ends exactly on the frame-0 camera

// [id, a, b, light]
const T = [
  ['e0', 0, 40, 'space'], ['roof', 41, 72, 'city'], ['fld', 73, 102, 'fieldDay'], ['bil', 103, 160, 'city'], ['not', 161, 215, 'space'],
  ['park', 216, 262, 'park'], ['pcr', 263, 288, 'park'], ['cnt', 289, 313, 'park'], ['feet', 314, 340, 'park'], ['pair', 341, 366, 'parkAir'],
  ['flt', 367, 420, 'space'], ['flt2', 421, 483, 'space'], ['demo', 484, 540, 'studio'], ['push', 541, 590, 'park'], ['cut1', 591, 640, 'cut'],
  ['m1', 641, 666, 'city'], ['m2', 667, 692, 'beach'], ['m3', 693, 718, 'stad'], ['m4', 719, 743, 'fieldDay'], ['tech', 744, 783, 'lab'],
  ['mass', 784, 914, 'space'], ['plat', 915, 975, 'plat'], ['rul', 976, 1031, 'plat'], ['pj', 1032, 1052, 'plat'], ['vis', 1053, 1080, 'space'],
  ['atom', 1081, 1120, 'atom'], ['exa', 1121, 1150, 'lab'], ['exa2', 1151, 1180, 'lab'], ['spr', 1181, 1232, 'space'], ['can', 1233, 1339, 'diag'],
  ['land', 1340, 1360, 'parkAir'], ['shoe', 1361, 1380, 'park'], ['rev', 1381, 1450, 'cut'], ['q1', 1451, 1488, 'cityCalm'], ['q2', 1489, 1527, 'space'],
  ['q3', 1528, 1577, 'lab'], ['chA', 1578, 1625, 'parkLate'], ['chB', 1626, 1665, 'parkLate'], ['chC', 1666, 1708, 'parkLate'], ['cel1', 1709, 1735, 'parkLate'],
  ['cel2', 1736, 1760, 'stad'], ['dis', 1761, 1800, 'space'], ['fin', 1801, 1914, 'space'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#1a1410', skyHor: '#1a1410' };
const SPC = { clouds: false, stars: 2, skyTop: '#04050c', skyHor: '#0a0e1e', az: 30, el: 25, sky: '#8098c8', ground: '#101018', hemi: 0.35, sun: '#fff4e0', sunI: 3.2, fog: '#000000', fogNear: 2000, fogFar: 5000, sat: 1.15, vig: 0.3, shadowExt: 30, candles: false, bloom: 1.2 };
const PRK = { az: 120, el: 34, sky: '#d8e6ff', ground: '#7a8a60', hemi: 1.25, sun: '#fff0d4', sunI: 1.8, fog: '#d0e0f4', fogNear: 60, fogFar: 600, skyTop: '#3a80dc', skyHor: '#e0eeff', sat: 1.14, vig: 0.18, shadowExt: 18, candles: false, bloom: 0.8 };
export const LIGHTS = {
  space: { ...SPC }, cut: { ...SPC, az: 60, el: 30, skyTop: '#060a1e', skyHor: '#121a3a', sunI: 2.8, hemi: 0.6, bloom: 1.0 },
  diag: { ...SPC, az: 40, el: 20, skyTop: '#081028', skyHor: '#18244a', hemi: 0.7, sunI: 2.6, bloom: 1.0 },
  atom: { ...SPC, skyTop: '#060a1c', skyHor: '#101a38', sat: 1.2, bloom: 1.5 },
  city: { az: 130, el: 42, sky: '#cfe0ff', ground: '#8a8478', hemi: 1.25, sun: '#fff2d8', sunI: 1.7, fog: '#c8d8f0', fogNear: 60, fogFar: 700, skyTop: '#3a7ad8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.18, shadowExt: 40, candles: false, bloom: 0.8 },
  cityCalm: { az: 200, el: 26, sky: '#e8e0ff', ground: '#8a8478', hemi: 1.2, sun: '#ffe2c0', sunI: 1.6, fog: '#e8dcd8', fogNear: 50, fogFar: 600, skyTop: '#5a80c8', skyHor: '#ffe2cc', sat: 1.08, vig: 0.2, shadowExt: 20, candles: false, bloom: 0.9 },
  park: { ...PRK }, parkAir: { ...PRK, az: 150, el: 28, sun: '#ffe6c0', sat: 1.18, gain: '#fff8f0', bloom: 1.0 },
  parkLate: { ...PRK, az: 235, el: 16, sun: '#ffc888', sunI: 1.9, skyTop: '#3a6ad0', skyHor: '#ffd0a0', fog: '#f0d8c0', sat: 1.16, gain: '#fff4e8', vig: 0.22, bloom: 1.0 },
  beach: { az: 160, el: 58, sky: '#d8f0ff', ground: '#e8d8a8', hemi: 1.35, sun: '#ffffff', sunI: 2.0, fog: '#cfeaff', fogNear: 80, fogFar: 900, skyTop: '#1a7ae0', skyHor: '#d8f4ff', sat: 1.2, vig: 0.16, shadowExt: 40, candles: false, bloom: 0.9 },
  stad: { az: 250, el: 9, sky: '#a8b0f0', ground: '#4a5a40', hemi: 1.15, sun: '#ff9a5a', sunI: 1.4, fog: '#5a4a7a', fogNear: 100, fogFar: 900, skyTop: '#141e5a', skyHor: '#ff8a5a', sunDisc: '#ffc090', sunSize: 0.004, sat: 1.2, gain: '#fff0e8', vig: 0.26, shadowExt: 60, candles: true, candleGlow: 1.2, bloom: 1.4 },
  field: { az: 235, el: 18, sky: '#d8e0ff', ground: '#8a8a50', hemi: 1.2, sun: '#ffd49a', sunI: 1.9, fog: '#f0dcc0', fogNear: 80, fogFar: 1400, skyTop: '#3a70d0', skyHor: '#ffdcb0', sunDisc: '#fff0d0', sunSize: 0.004, sat: 1.14, vig: 0.2, shadowExt: 40, candles: false, bloom: 0.9 },
  fieldDay: { az: 70, el: 32, sky: '#d8e6ff', ground: '#8a9a60', hemi: 1.3, sun: '#fff0d0', sunI: 1.8, fog: '#d8e4f0', fogNear: 80, fogFar: 1200, skyTop: '#3a78d8', skyHor: '#e8f0ff', sat: 1.16, vig: 0.18, shadowExt: 40, candles: false, bloom: 0.8 },
  plat: { az: 25, el: 16, sky: '#f0d0ff', ground: '#c0a0a0', hemi: 1.3, sun: '#ffc890', sunI: 1.9, fog: '#f4c8c0', fogNear: 300, fogFar: 3000, skyTop: '#3a2a8a', skyHor: '#ffc0a0', sunDisc: '#fff0d0', sunSize: 0.005, sat: 1.16, gain: '#fff4f0', vig: 0.22, shadowExt: 40, candles: false, bloom: 1.1, clouds: true },
  studio: { ...IN, az: -50, el: 55, sky: '#ffffff', ground: '#c8d0dc', hemi: 1.5, sun: '#ffffff', sunI: 1.2, fog: '#dfe8f2', fogNear: 40, fogFar: 200, skyTop: '#dfe8f2', skyHor: '#dfe8f2', sat: 1.08, vig: 0.16, shadowExt: 10, candles: false, bloom: 0.6 },
  lab: { ...IN, az: -60, el: 35, sky: '#fff2dc', ground: '#6a5040', hemi: 1.35, sun: '#ffe8c8', sunI: 1.4, fog: '#3a3028', fogNear: 30, fogFar: 90, sat: 1.1, gain: '#fff6ea', vig: 0.24, shadowExt: 10, candles: false, bloom: 0.7 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const C = {
  e0: [K(0, CAM0.pos, CAM0.look, 46), K(22, va(S0, vm(D, 17)), va(S0, vm(D, 3)), 46, 'linear'), K(40, va(va(PP, vm(D, 1.05)), vm(TF, -1.25)), va(PP, vm(TF, 0.35)), 46, 'easeOut')],
  roof: [K(41, c(-6, 62, 34), c(0, 0, -70), 56), K(72, c(-3, 40, 12), c(0, 4, -70), 56, 'linear')],
  fld: [K(73, fd(-4, 9, 8), fd(0, 0, -45), 58), K(102, fd(-2, 7, 2), fd(0, 0, -45), 58, 'linear')],
  bil: [K(103, c(-1.5, 14, 10), c(0, 3, -60), 58), K(112, c(-1.4, 15, 8.5), c(0, 3, -60), 58), K(160, c(-0.6, 30, 2), c(0, 2, -70), 58, 'smooth')],
  not: [K(161, s(-9, 4, 31), s(0, 1.5, 0), 46), K(215, s(-6, 3, 28.5), s(0, 1.5, 0), 46, 'linear')],
  park: [K(216, pk(1.2, 0.55, 1.6), pk(0, 2.4, -14), 58), K(262, pk(0.4, 0.6, 0.6), pk(0, 2.4, -14), 58, 'linear')],
  pcr: [K(263, pk(-0.9, 0.5, -0.4), pk(0, 1.1, -6.5), 54), K(288, pk(-0.6, 0.45, -0.9), pk(0, 1.0, -6.5), 54, 'linear')],
  cnt: [K(289, pk(0.75, 0.75, -2.0), pk(0.35, 1.55, -4.3), 50), K(313, pk(0.65, 0.7, -2.3), pk(0.35, 1.6, -4.3), 50, 'linear')],
  feet: [K(314, pk(0.25, 0.14, -1.7), pk(0, 0.36, -5.2), 36), K(340, pk(0.15, 0.16, -2.0), pk(0, 0.42, -5.2), 36, 'linear')],
  pair: [K(341, pk(-1.3, 0.22, 0.9), pk(0.1, 2.3, -9), 62), K(366, pk(-0.8, 0.28, 0.3), pk(0.1, 2.45, -9), 62, 'linear')],
  flt: [K(367, va(va(PP, vm(D, 0.55)), vm(TF, -1.9)), va(va(PP, vm(TF, 1.0)), vm(D, 0.25)), 52), K(420, va(va(PP, vm(D, 0.6)), vm(TF, -1.4)), va(va(PP, vm(TF, 1.2)), vm(D, 0.25)), 52, 'linear')],
  flt2: [K(421, va(va(PP, vm(D, 0.8)), vm(TF, -1.3)), va(PP, vm(TF, 1.0)), 52), K(483, va(S0, vm(vn([-0.25, 0.25, 1]), 30)), S0, 46, 'easeIn')],
  demo: [K(484, sd(-1.0, 2.0, 3.6), sd(0, 1.9, -3), 52), K(540, sd(-0.6, 1.9, 2.9), sd(0, 1.8, -3), 52, 'linear')],
  push: [K(541, pk(0.75, 0.22, -2.8), pk(0.05, 0.3, -4.5), 40), K(590, pk(0.6, 0.24, -3.1), pk(0.05, 0.3, -4.5), 40, 'linear')],
  cut1: [K(591, cu(2.0, 4.0, 17.5), cu(0, 0.6, 0), 46), K(640, cu(1.2, 3.6, 15.5), cu(0, 0.8, 0), 46, 'linear')],
  m1: [K(641, c(3.2, 8, 6), c(0, 2, -40), 56), K(666, c(1.8, 9, 0), c(0, 2, -40), 56, 'linear')],
  m2: [K(667, bc(-3, 4.5, 9), bc(0, 1, -40), 56), K(692, bc(-1.5, 5.5, 5), bc(0, 1, -40), 56, 'linear')],
  m3: [K(693, st(-5, 4, -62), st(0, 12, -100), 58), K(718, st(3, 4.5, -66), st(0, 12, -100), 58, 'linear')],
  m4: [K(719, fd(0, 2.5, 4), fd(0, 1, -30), 56), K(743, fd(0, 22, 26), fd(0, 0, -80), 56, 'easeOut')],
  tech: [K(744, k(-1.65, 1.75, 3.4), k(-1.6, 1.5, -2.0), 50), K(783, k(-1.6, 1.75, 2.6), k(-1.6, 1.55, -2.0), 50, 'linear')],
  plat: [K(915, pf(-14, 34, 40), pf(0, 0, -150), 52), K(975, pf(-5, 9, 8), pf(0, 0, -60), 52, 'smooth')],
  rul: [K(976, pf(0.8, 0.95, -1.9), pf(0.75, 0.75, -5.4), 50), K(1031, pf(0.83, 0.93, -2.2), pf(0.75, 0.75, -5.4), 50, 'linear')],
  pj: [K(1032, pf(-2.4, 1.3, -1.0), pf(0, 1.3, -30), 56), K(1052, pf(-1.8, 1.6, -1.8), pf(0, 1.3, -30), 56, 'linear')],
  vis: [K(1053, s(4, 0.5, 25), s(5.5, 0.5, 0), 46), K(1070, s(4.6, 0.4, 22), s(6, 0.4, 0), 46, 'linear'), K(1080, s(9.2, -0.4, 4.5), s(9.8, -0.3, 0), 46, 'easeIn')],
  atom: [K(1081, at(0.6, 1.0, 11), at(0.6, 0.9, 0), 50), K(1120, at(0.5, 0.9, 8.6), at(0.5, 0.9, 0), 50, 'linear')],
  exa: [K(1121, k(-2.9, 1.7, 0.9), k(-1.6, 1.6, -2.0), 48), K(1150, k(-2.8, 1.7, 0.5), k(-1.6, 1.6, -2.0), 48, 'linear')],
  exa2: [K(1151, k(-1.8, 1.8, 0.1), k(-2.3, 1.75, -1.5), 46), K(1180, k(-1.85, 1.8, -0.1), k(-2.3, 1.75, -1.5), 46, 'linear')],
  can: [K(1233, s(0, 0, 44), s(0, 0, 0), 46), K(1339, s(0, 0, 39), s(0, 0, 0), 46, 'linear')],
  land: [K(1340, pk(-2.2, 2.0, 1.8), pk(0.2, 1.8, -14), 60), K(1360, pk(-1.8, 1.6, 1.2), pk(0.2, 1.4, -14), 60, 'linear')],
  shoe: [K(1361, pk(0.25, 0.14, -1.7), pk(0, 0.34, -5.2), 36), K(1380, pk(0.2, 0.13, -1.9), pk(0, 0.32, -5.2), 36, 'linear')],
  rev: [K(1381, cu(-6.0, 4.5, 15.5), cu(0, 0.6, 0), 46), K(1450, cu(-4.5, 4.0, 14.5), cu(0, 0.6, 0), 46, 'linear')],
  q1: [K(1451, c(1.6, 1.5, -6.0), c(-0.4, 1.1, -14), 50), K(1488, c(1.3, 1.45, -7.0), c(-0.4, 1.0, -14), 50, 'linear')],
  q2: [K(1489, s(11, 6, 42), s(11, 3, -12), 64), K(1527, s(9.5, 5.5, 39), s(11, 3, -12), 64, 'linear')],
  q3: [K(1528, k(-1.5, 2.3, 2.8), k(-1.7, 2.75, -3.0), 60), K(1577, k(-1.55, 2.3, 2.3), k(-1.7, 2.75, -3.0), 60, 'linear')],
  chA: [K(1578, pk(1.4, 1.55, -0.6), pk(0, 1.3, -5.5), 52), K(1625, pk(0.8, 1.5, -1.2), pk(0, 1.3, -5.5), 52, 'linear')],
  chB: [K(1626, pk(1.0, 0.85, -0.9), pk(-0.1, 0.55, -5.3), 52), K(1665, pk(0.7, 0.8, -1.4), pk(-0.1, 0.55, -5.3), 52, 'linear')],
  chC: [K(1666, pk(-2.8, 2.6, 1.8), pk(0.4, 1.0, -8), 58), K(1708, pk(-1.6, 2.2, 0.6), pk(0.4, 1.0, -8), 58, 'linear')],
  cel1: [K(1709, pk(0.2, 1.3, -1.2), pk(0, 1.7, -6), 54), K(1735, pk(0.1, 1.35, -1.8), pk(0, 1.7, -6), 54, 'linear')],
  cel2: [K(1736, st(-2, 1.4, -6), st(0, 9, -90), 58), K(1760, st(1, 1.8, -9), st(0, 9, -90), 58, 'linear')],
};
// orbiting camera around Earth (scene 13)
const orbitCam = (f) => { const t = (f - 1181) / 51, a = -0.7 + t * 0.9, r = 25 - t * 2; return { pos: s(Math.sin(a) * r, 4.5 - t * 1.5, Math.cos(a) * r), look: s(0, 0.5, 0), fov: 50 }; };
// exponential pull-back rigs
const pullRig = (R, f, a, b, d0, d1, endCam, pw = 1, h0 = 0.0058) => { const t = Math.pow(clamp((f - a) / (b - a)), pw), dist = d0 * Math.pow(d1 / d0, t);
  const head = va(R.p, [0, h0, 0]), endLook = endCam ? endCam.look : S0, endPos = endCam ? endCam.pos : va(S0, vm(R.d, d1));
  const w2 = d1 > 3 ? E.smooth(clamp((dist - 2) / (d1 - 2))) : 0, w3 = d1 > 3 ? E.smooth(clamp((dist - 0.6) / (d1 * 0.6))) : 0;
  return { pos: lerp3(va(head, vm(R.d, dist)), endPos, w2), look: lerp3(head, endLook, w3), fov: 46, near: Math.max(0.0008, dist * 0.04) }; };
const massCam = (f) => { const t = clamp((f - 784) / 126), e = 1 - (1 - t) * (1 - t), D_ = 0.045 * Math.pow(24 / 0.045, e), R_ = RIG_M, head = va(R_.p, [0, 0.0058, 0]), w = E.smooth(clamp((D_ - 4) / 14));
  return { pos: va(va(head, vm(R_.d, D_)), vm(R_.u, D_ * 0.25)), look: va(head, vm(R_.u, -0.45 * Math.min(D_, ER) * w)), fov: 46, near: Math.min(0.25, Math.max(0.0008, D_ * 0.04)) }; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)), rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); return { fw, rt, up }; };
const KICKS = [{ f: 0, a: 0.02 }, { f: 112, a: 0.03 }, { f: 319, a: 0.03 }, { f: 506, a: 0.02 }, { f: 556, a: 0.03 }, { f: 1034, a: 0.025 }, { f: 1367, a: 0.04 }, { f: 1595, a: 0.03 }, { f: 1803, a: 0.015 }];
const WHIPS = [{ f: 216, s: 1 }, { f: 484, s: -1 }, { f: 641, s: 1 }, { f: 1181, s: -1 }, { f: 1666, s: 1 }, { f: 1709, s: -1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
export const camAt = (f) => { const S = shotAt(f); let cm;
  if (S.id === 'spr') cm = orbitCam(f);
  else if (S.id === 'mass') cm = massCam(f);
  else if (S.id === 'dis') cm = pullRig(RIG_D, f, 1761, 1800, 0.05, 0.09);
  else if (S.id === 'fin') cm = pullRig(RIG_F, f, 1801, 1914, 0.034, 34, CAM0, 1.8);
  else cm = camFromKeys(C[S.id], f, { kicks: KICKS });
  if (['mass', 'dis', 'fin', 'spr'].includes(S.id)) { for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (d % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; } }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (S.id === 'fin' && f >= 1914) { cm.pos = CAM0.pos; cm.look = CAM0.look; cm.fov = 46; cm.near = 0.08; }
  if (['chA', 'chC'].includes(S.id)) { const sh = 0.025; cm.pos = va(cm.pos, [sh * Math.sin(f * 0.9), sh * Math.sin(f * 1.3 + 1), 0]); cm.roll += 1.2 * Math.sin(f * 0.37); }
  if (f >= 1801 && f < 1804) cm.flash = 0.3 * (1 - (f - 1801) / 3);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f); const fo = (p, kk = 7) => ({ focus: dist(Cm.pos, p), cinf: kk });
  switch (S.id) {
    case 'cnt': return fo(pk(0.15, 1.5, -4.3), 7); case 'pcr': return fo(pk(-0.2, 1.0, -4.6), 5); case 'feet': case 'shoe': return fo(pk(0, 0.3, -4.6), 6); case 'push': return fo(pk(0.05, 0.3, -4.5), 7);
    case 'tech': return fo(k(-2.2, 1.7, -1.5), 5); case 'exa': return fo(k(-2.3, 1.7, -1.5), 5); case 'exa2': return fo(k(-2.3, 1.85, -1.5), 7); case 'q3': return fo(k(-2.4, 2.4, -1.6), 4);
    case 'rul': return fo(pf(0.85, 0.7, -5.4), 7); case 'chA': return fo(pk(0, 1.4, -5.2), 5); case 'chB': return fo(pk(-0.1, 0.5, -4.9), 6); case 'cel1': return fo(pk(0, 1.6, -4.6), 6); case 'q1': return fo(c(-0.4, 1.2, -11), 5);
    case 'demo': return fo(sd(0.2, 1.8, -3), 3); case 'mass': case 'dis': case 'fin': { if (S.id === 'mass' && f > 820) return { focus: 10, cinf: 0 }; if (S.id === 'fin' && f > 1830) return { focus: 10, cinf: 0 }; const R = S.id === 'mass' ? RIG_M : S.id === 'dis' ? RIG_D : RIG_F; return { focus: dist(Cm.pos, R.p), cinf: 6, near: 0.3 }; }
  }
  return { focus: 10, cinf: 0 }; };

// ---------- world state ----------
const bell = (f, f0, dur, h) => (f >= f0 && f < f0 + dur) ? Math.sin((f - f0) / dur * Math.PI) * h : 0;
const jumpY = (f, f0, h = 0.9, up = 12) => { if (f < f0) return 0; const t = (f - f0) / up; return t < 1 ? h * Math.sin(t * Math.PI / 2) : h + 0.05 * Math.sin((f - f0 - up) * 0.12); };
const parkAirAt = (f) => f < 319 ? 0 : f < 1340 ? jumpY(f, 319, 0.9) : f < 1367 ? 0.9 * (1 - E.easeIn((f - 1340) / 27)) : 0;
export const worldAt = (f) => { const S = shotAt(f), W = {}, id = S.id;
  W.crowd = { city: { pose: 0 }, roof: { pose: 0 }, field: { pose: 0 }, park: { pose: 7 }, beach: { pose: 7 }, stad: { pose: 7 }, plat: { pose: 7 } };
  if (id === 'bil') { const a = jumpY(f, 112, 0.9, 10); W.crowd.city = { air: a, pose: f < 112 ? 0 : 3 }; W.crowd.roof = { air: a, pose: f < 112 ? 0 : 1 }; }
  if (['roof', 'e0', 'bil'].includes(id)) W.bill = { n: id === 'bil' && f >= 108 ? 'JUMP!' : '', k: 1 };
  if (['park', 'pcr', 'cnt', 'feet', 'pair', 'land', 'shoe'].includes(id)) W.crowd.park = { air: parkAirAt(f), pose: f < 268 ? 7 : f < 319 ? 0 : f < 1367 ? (id === 'land' ? 2 : 1) : 7 };
  if (id === 'm1') { W.crowd.city = { hop: 0.7, arr: true }; W.crowd.roof = { hop: 0.7, arr: true }; W.bill = { n: 'JUMP!', k: 1 }; }
  if (id === 'm2') W.crowd.beach = { hop: 0.7, arr: true };
  if (id === 'm3') W.crowd.stad = { hop: 0.6, arr: true };
  if (id === 'm4') W.crowd.field = { hop: 0.8, arr: true };
  if (id === 'fld') W.crowd.field = { pose: 0 };
  if (id === 'plat') W.crowd.plat = { pose: f < 952 ? 7 : 0 };
  if (id === 'rul') W.crowd.plat = { pose: 0 };
  if (id === 'pj') W.crowd.plat = { air: bell(f, 1034, 14, 0.3), pose: f >= 1034 && f < 1048 ? 1 : 0 };
  if (['chA', 'chB', 'chC'].includes(id)) W.crowd.park = { chaos: true };
  if (id === 'cel1') W.crowd.park = { cheer: true };
  if (id === 'cel2') W.crowd.stad = { cheer: true };
  if (id === 'q1') { W.crowd.city = { pose: 7 }; W.crowd.roof = { pose: 7 }; W.bill = { n: '', k: 1 }; }
  if (id === 'rul') W.ruler2 = true;
  // Earth + swarm
  const face = (spin = 0) => ({ dir: D, spin });
  if (id === 'e0') { W.face = face(f * 0.0008); W.swarm = { pose: 0, sz: 0.085 }; W.clS = 1 - 0.025 * E.smooth(clamp((f - 8) / 18)); }
  if (id === 'not') { W.face = face(0.4 + f * 0.0015); W.swarm = { pose: 2, hop: 0.03, sz: 0.085 }; }
  if (id === 'flt' || id === 'flt2') { W.face = face(0.02 + (f - 367) * 0.0002); W.swarm = { pose: 1, air: id === 'flt' ? 0.16 : 0.16 + 0.25 * clamp((f - 421) / 62), float: 1, sz: id === 'flt' ? 0.085 : 0.085 + 0.08 * clamp((f - 440) / 43) }; W.noCl = true; }
  if (id === 'spr') { W.earthRot = 1.2 + f * 0.003; W.swarm = { pose: 2, hop: 0.12, sz: 0.11 }; W.pins = clamp((f - 1186) / 10); }
  if (id === 'vis') W.earthOff = [0, 0, 0];
  if (id === 'q2') W.earthRot = 0.6 + f * 0.0025;
  if (['mass', 'dis'].includes(id)) W.earthRot = 0.3 + f * 0.0006;
  if (id === 'fin') { W.face = face(0); W.clRot = 0.4 + (f - 1914) * 0.0006; const g_ = E.smooth(clamp((f - 1893) / 19)); if (g_ > 0) W.swarm = { pose: 0, sz: 0.085 * g_ }; }
  if (id === 'can') W.earthRot = 2.2 + f * 0.002;
  if (!['q2', 'not', 'mass'].includes(id)) W.moon = id === 'can' ? false : W.moon;
  // studio platform dips while the scientist is in the air; cutaway Earth recoils / returns
  if (id === 'demo') W.gpDip = 0.16 * demoY(f) / 0.85;
  if (id === 'cut1') W.cutDy = -0.05 * clamp((f - 597) / 10);
  if (id === 'rev') W.cutDy = -0.05 * (1 - E.smooth(clamp((f - 1392) / 36)));
  // classroom boards
  W.chalk = { mode: 'push', t: 80 };
  if (['tech', 'exa', 'exa2', 'q3'].includes(id)) W.seis = f % 60;
  W.clock = { h: q(10 / 6 * Math.PI + f * 0.0004, 2), m: q(Math.PI / 3 + f * 0.0048, 2) };
  return W; };
const demoY = (f) => f < 506 ? 0 : f < 528 ? Math.sin((f - 506) / 22 * Math.PI) * 0.85 : 0;

// ---------- actors (2D cards) ----------
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => Tn.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const TINT = { space: '#f4f4ff', cut: '#f4f4ff', diag: '#ffffff', atom: '#ffffff', city: '#ffffff', cityCalm: '#fff6ee', park: '#ffffff', parkAir: '#fff8f0', parkLate: '#fff0e0', beach: '#ffffff', stad: '#ffe8dc', field: '#fff2e2', plat: '#fff0f0', studio: '#ffffff', lab: '#fff4e6' };
const MOODS = ['happy', 'laugh', 'amazed', 'yell', 'happy', 'smirk', 'laugh'];
const cyc = (f, seed, list = MOODS, per = 40) => list[Math.floor((f + seed * 17) / per) % list.length];
const PEOPLE = ['jA', 'jG', 'jB', 'jH', 'jC', 'jJ', 'jF', 'jK', 'jD', 'jL', 'jI', 'jM', 'jE', 'kid', 'mom'];
// park crowd: 3 rows of cards shoulder to shoulder (x, z, who, seed, scale)
const PARKCROWD = []; { let i = 0; for (const [z, n, x0] of [[-4.6, 7, -2.7], [-6.0, 8, -3.3], [-7.4, 9, -3.9]]) for (let j = 0; j < n; j++, i++) { const w = PEOPLE[(i * 7 + 3) % PEOPLE.length]; PARKCROWD.push([x0 + j * 0.9 + ((i * 37) % 10) * 0.02, z + ((i * 13) % 5) * 0.08, w, 300 + i, w === 'kid' ? 0.72 : 1]); } }
const FEET = [[-0.42, -4.7, 0], [0.02, -4.45, 1], [0.45, -4.8, 2], [-0.2, -5.6, 3], [0.7, -5.7, 4], [-0.85, -5.3, 5]];
export const actorsAt = (f, Tn) => {
  const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, ...ex }));
  const parkCrowd = (fn, skip = -1) => PARKCROWD.forEach(([x, z, w, sd, sc], i) => { if (i === skip) return; const r = fn(i, sd); if (r) A(w, sd, r.o, pk(x + (r.dx || 0), r.y || 0, z), { s: sc, ground: 0, roll: r.roll || 0 }); });
  switch (id) {
    case 'park': parkCrowd((i, sd) => ({ o: { expr: cyc(f, sd, ['happy', 'curious', 'smirk', 'laugh', 'focused'], 26), L: 'hang', R: i % 4 === 0 ? 'wave' : 'hang', wv: f * 0.4 + i, blush: i % 5 === 0 } })); break;
    case 'pcr': parkCrowd((i, sd) => { const cr = E.smooth(clamp((f - 264 - (i % 3)) / 10)); return { o: { expr: f < 270 ? cyc(f, sd, ['curious', 'happy', 'smirk'], 20) : 'focused', crouch: q(cr, 2), L: 'hang', R: 'hang' } }; }); break;
    case 'cnt': { const n = f < 291 ? 0 : f < 298 ? 1 : f < 304 ? 2 : 3;
      A('jC', 23, { expr: n < 3 ? 'focused' : 'yell', crouch: 0.35, L: 'hang', R: n ? 'count' : 'hang', n: Math.max(1, n), headTilt: n === 3 ? -4 : 0 }, pk(0.15, 0, -4.3), { ground: 0 });
      parkCrowd((i, sd) => i < 7 ? null : { o: { expr: 'focused', crouch: 1, L: 'hang', R: 'hang' } }); break; }
    case 'pair': case 'land': parkCrowd((i, sd) => { const y = parkAirAt(f + (i % 3)) * (0.85 + (i % 4) * 0.08), land = id === 'land';
        return { y, o: { expr: land ? (i % 3 === 0 ? 'scared' : i % 3 === 1 ? 'laugh' : 'worried') : cyc(f, sd, ['amazed', 'laugh', 'yell', 'happy'], 12), sweat: land && i % 3 === 0, L: land && i % 2 ? 'wave' : 'up', R: 'up', wv: f * 0.5 + i, blush: i % 4 === 0 }, roll: land ? 0.08 * Math.sin(f * 0.2 + i) : 0.05 * Math.sin(f * 0.15 + i) }; }); break;
    case 'demo': { const y = demoY(f), cr = clamp(1 - Math.abs(f - 502) / 5) * (f < 506 ? 1 : 0) + clamp(1 - Math.abs(f - 530) / 5) * (f >= 528 ? 0.6 : 0);
      A('prof', 31, { expr: f < 500 ? 'smirk' : f < 528 ? 'yell' : 'happy', crouch: q(cr, 2), L: y > 0.05 ? 'up' : 'hang', R: y > 0.05 ? 'up' : f < 496 ? 'point' : 'hang' }, sd(0.25, 1.28 - (worldAt(f).gpDip || 0) + y, -3.1), { ground: 1.28 - (worldAt(f).gpDip || 0) }); break; }
    case 'cut1': case 'rev': { const y = id === 'cut1' ? (f < 597 ? 0 : jumpY(f, 597, 0.9, 10)) : (f < 1390 ? 0.9 * (1 - E.easeIn((f - 1381) / 9)) : 0), dy = worldAt(f).cutDy || 0;
      A('jA', 21, { expr: id === 'cut1' ? (f < 597 ? 'focused' : 'yell') : f < 1392 ? 'shock' : 'happy', crouch: q(id === 'rev' ? clamp(1 - Math.abs(f - 1392) / 6) * 0.6 : clamp(1 - Math.abs(f - 594) / 4) * 0.7, 2), L: y > 0.05 ? 'up' : 'hang', R: y > 0.05 ? 'up' : 'hang' }, cu(0, CR + dy + y * 1.4, 0.2), { s: 0.6, ground: CR + dy, blob: false, tint: '#ffffff' }); break; }
    case 'tech': A('prof', 31, { expr: f < 760 ? 'happy' : f < 766 ? 'amazed' : 'shock', lines: f >= 766 ? f * 0.6 : 0, L: 'hang', R: f < 750 ? 'hang' : 'point', look: 0.6, headTilt: f >= 766 ? -5 : 0 }, k(-2.3, 0, -1.5)); break;
    case 'exa': A('prof', 31, { expr: f < 1136 ? 'squint' : 'curious', L: 'hang', R: 'ruler', rulerLen: 26, look: 0.7, headTilt: 6 }, k(-2.3, 0, -1.5)); break;
    case 'exa2': A('prof', 31, { expr: f < 1162 ? 'curious' : f < 1170 ? 'squint' : 'dazed', sweat: f >= 1166, L: 'hang', R: 'ruler', rulerLen: 26, look: f < 1160 ? -0.4 : 0.8, headTilt: f < 1160 ? 8 : -6 }, k(-2.3, 0, -1.5)); break;
    case 'mass': { const p = RIG_M.p; A('jA', 21, { expr: f < 820 ? 'amazed' : f < 860 ? 'curious' : f < 894 ? 'happy' : 'smirk', L: f < 860 ? 'hang' : 'wave', R: f < 830 ? 'cheek' : 'up', wv: f * 0.4 }, [p[0], p[1], p[2]], { s: 0.006, blob: false, shadow: false, tint: '#ffffff', ground: p[1] }); break; }
    case 'dis': { const p = RIG_D.p; A('prof', 31, { expr: f < 1780 ? 'focused' : 'worried', L: 'hang', R: 'ruler', rulerLen: 22, look: 0.5, headTilt: 5 }, p, { s: 0.006, blob: false, shadow: false, tint: '#ffffff' }); break; }
    case 'fin': { const p = RIG_F.p; A('prof', 31, { expr: f < 1846 ? 'squint' : f < 1880 ? 'dead' : 'squint', L: 'hang', R: 'ruler', rulerLen: 9, look: 0.3, headTilt: f > 1880 ? 6 : 0 }, p, { s: 0.006, blob: false, shadow: false, tint: '#ffffff' }); break; }
    case 'rul': { const y = bell(f, 1003, 16, 0.3); A('jA', 21, { expr: f < 1003 ? 'focused' : f < 1018 ? 'yell' : 'amazed', crouch: q(clamp(1 - Math.abs(f - 999) / 4) + (f < 995 ? 0.3 : 0), 2), L: y > 0.02 ? 'up' : 'hang', R: y > 0.02 ? 'up' : 'hang' }, pf(0.38, y, -5.35), { ground: 0 });
      A('jH', 42, { expr: f < 1003 ? 'focused' : 'laugh', crouch: q(f < 1003 ? 0.4 : 0, 2), L: bell(f, 1004, 16, 1) > 0.05 ? 'up' : 'hang', R: bell(f, 1004, 16, 1) > 0.05 ? 'up' : 'hang' }, pf(-0.3, bell(f, 1004, 16, 0.3), -6.0), { ground: 0 }); break; }
    case 'pj': for (let i = 0; i < 9; i++) { const y = bell(f, 1034 + (i % 2), 14, 0.3); A(PEOPLE[i], 400 + i, { expr: y > 0.02 ? cyc(f, 400 + i, ['yell', 'amazed', 'laugh'], 8) : 'focused', crouch: y > 0.02 ? 0 : 0.5, L: y > 0.02 ? 'up' : 'hang', R: y > 0.02 ? 'up' : 'hang' }, pf(-3.2 + i * 0.85, y, -6 - (i % 3) * 0.8), { ground: 0 }); } break;
    case 'can': { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, hop = bell(((f - 1236 - i * 4) % 30 + 30) % 30, 0, 14, 0.9) * (f > 1236 + i * 4 ? 1 : 0), rr = ER + 0.05 + hop;
        A(PEOPLE[i % PEOPLE.length], 120 + i, { expr: cyc(f, 120 + i, MOODS, 20), L: hop > 0.1 ? 'up' : 'hang', R: hop > 0.1 ? 'up' : 'hang' }, s(Math.sin(a) * rr, Math.cos(a) * rr - 0.0, 0.6), { s: 2.2, roll: -a, blob: false, tint: '#ffffff', shadow: false }); } break; }
    case 'q1': A('jE', 26, { expr: 'happy', L: 'hang', R: 'phone' }, c(-1.3, 0, -12.6)); A('jK', 27, { expr: cyc(f, 27, ['happy', 'smirk'], 20), L: 'hang', R: 'wave', wv: f * 0.3 }, c(0.9, 0, -13.4));
      A('jD', 25, { expr: f < 1470 ? 'curious' : 'smirk', crouch: 0.85, L: 'hang', R: 'point', look: 0.3, headTilt: 14 }, c(-0.2, 0, -11.2)); A('jL', 28, { expr: 'happy', L: 'hang', R: 'hang' }, c(1.9, 0, -15)); break;
    case 'q3': A('prof', 31, { expr: f < 1550 ? 'curious' : 'smirk', L: 'hang', R: f < 1556 ? 'hang' : 'thumb', look: 0.7 }, k(-2.4, 0, -1.6)); break;
    case 'chA': { const bump = (f0) => f < f0 ? -(f0 - f) * 0.04 : Math.max(0, 0.35 - (f - f0) * 0.03) * -1 + 0.35 * E.back(clamp((f - f0) / 10));
      A('jA', 21, { expr: f < 1595 ? 'laugh' : 'shock', lines: f >= 1595 && f < 1610 ? f * 0.6 : 0, L: 'up', R: 'wave', wv: f * 0.5 }, pk(-0.45 - (f < 1595 ? (1595 - f) * 0.012 : -0.15 * E.back(clamp((f - 1595) / 8))), 0, -5.0), { roll: f >= 1595 ? q(0.25 * Math.sin((f - 1595) * 0.35) * Math.exp(-(f - 1595) * 0.05), 2) : 0.1 * Math.sin(f * 0.3), ground: 0 });
      A('jC', 23, { expr: f < 1595 ? 'yell' : 'dazed', L: 'up', R: 'up' }, pk(0.45 + (f < 1595 ? (1595 - f) * 0.012 : 0.15 * E.back(clamp((f - 1595) / 8))), 0, -5.1), { roll: f >= 1595 ? q(-0.3 * Math.sin((f - 1595) * 0.3) * Math.exp(-(f - 1595) * 0.04), 2) : -0.1 * Math.sin(f * 0.3), ground: 0 });
      A('jB', 22, { expr: 'laugh', blush: true, L: 'belly', R: 'up' }, pk(1.4, 0, -6.2), { roll: q(0.12 * Math.sin(f * 0.5), 2) });
      A('jG', 44, { expr: f < 1610 ? 'scared' : 'laugh', L: 'up', R: 'wave', wv: f * 0.6 }, pk(-1.5, 0, -6.4), { roll: q(0.22 * Math.sin(f * 0.22), 2) });
      A('jJ', 45, { expr: 'laugh', L: 'hang', R: 'up' }, pk(0.2, 0, -7.4), { roll: q(-0.15 * Math.sin(f * 0.28 + 1), 2) }); break; }
    case 'chB': A('jD', 25, { expr: f < 1645 ? 'curious' : 'squint', crouch: 0.9, L: 'hang', R: 'point', look: 0.2, headTilt: 16 }, pk(-0.5, 0, -4.8));
      A('jI', 46, { expr: f < 1650 ? 'curious' : 'shock', crouch: 0.75, L: 'temple', R: 'hang', look: -0.3, headTilt: -12 }, pk(0.45, 0, -5.1));
      A('jH', 42, { expr: f < 1640 ? 'curious' : 'laugh', crouch: 0.5, L: 'hip', R: 'hang', headTilt: 10 }, pk(-1.3, 0, -5.6), { flip: true });
      A('jM', 47, { expr: 'dazed', L: 'hang', R: 'hang' }, pk(1.3, 0, -6.4), { roll: q(0.15 * Math.sin(f * 0.25), 2) }); break;
    case 'chC': parkCrowd((i, sd) => { const ph = (f * 0.06 + i * 0.37) % 1, wob = Math.sin(f * 0.25 + i * 1.7); return { o: { expr: cyc(f, sd, ['laugh', 'dazed', 'shock', 'laugh', 'happy'], 14), L: i % 2 ? 'up' : 'belly', R: i % 3 ? 'wave' : 'up', wv: f * 0.6 + i, lines: i % 5 === 0 ? f * 0.6 : 0 }, roll: q((i % 3 === 0 ? 0.3 : 0.12) * wob, 2), y: i % 4 === 1 ? bell(ph * 30, 0, 12, 0.35) : 0 }; }); break;
    case 'cel1': for (let i = 0; i < 7; i++) { const w = ['jH', 'jG', 'jB', 'jL', 'jA', 'jK', 'jJ'][i], hop = Math.abs(Math.sin(f * 0.28 + i * 1.3)) * 0.25;
        A(w, 500 + i, { expr: cyc(f, 500 + i, ['laugh', 'yell', 'happy', 'amazed'], 10), blush: i % 2 === 0, L: 'up', R: i % 2 ? 'wave' : 'up', wv: f * 0.6 + i }, pk(-2.0 + i * 0.66, hop, -4.6 - (i % 2) * 0.7), { ground: 0 }); } break;
    case 'cel2': for (let i = 0; i < 6; i++) { const w = ['jJ', 'jF', 'jL', 'jM', 'jI', 'jB'][i], hop = Math.abs(Math.sin(f * 0.3 + i)) * 0.3; A(w, 520 + i, { expr: cyc(f, 520 + i, ['yell', 'laugh', 'amazed'], 9), L: 'up', R: 'up' }, st(-2.2 + i * 0.9, hop, -12 - (i % 2) * 0.8), { ground: 0 }); } break;
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const INK = '#14121a';
const txt = (g, t, x, y, sz, col, ow = 14) => { g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = ow; g.strokeStyle = INK; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
// big arrow pointing up (rotate the card with roll); design canvas 600x1000, arrow from the bottom (y 975) up to 975-len
const arrowFX = (p, col, len = 700, w = 70) => { const g = p.g, x = 300, y0 = 975, y1 = 975 - len; g.save(); g.lineJoin = 'round';
  const pts = [[x - w / 2, y0], [x + w / 2, y0], [x + w / 2, y1 + w * 1.6], [x + w * 1.25, y1 + w * 1.6], [x, y1], [x - w * 1.25, y1 + w * 1.6], [x - w / 2, y1 + w * 1.6]];
  g.beginPath(); pts.forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fillStyle = col; g.fill(); g.lineWidth = 14; g.strokeStyle = INK; g.stroke(); g.restore(); };
const labelFX = (lines, opts = {}) => (p) => { const g = p.g; g.save(); lines.forEach(([t, sz, col], i) => txt(g, t, 650, (opts.y0 || 520) + i * (opts.lh || 150), sz, col, opts.ow || 22)); g.restore(); };
const feetFX = (p, i, pressed = 0) => { const g = p.g, PANTS = ['#3a4a6a', '#2e3550', '#6a4a8a', '#3b3f52', '#8a5a3a', '#2b2f3a'], SH = ['#e8402a', '#3a8ad0', '#f2c84a', '#4f9a6a', '#ffffff', '#e86a9a']; g.save(); g.lineJoin = 'round';
  for (const sdx of [-1, 1]) { const x = 300 + sdx * 66, sq = pressed * 18;
    g.fillStyle = PANTS[i % 6]; g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 24 - sdx * 10, 0); g.lineTo(x + 24 - sdx * 10, 0); g.lineTo(x + 34, 860 + sq); g.lineTo(x - 34, 860 + sq); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#f4f2ec'; g.fillRect(x - 36, 852 + sq, 72, 22); g.strokeRect(x - 36, 852 + sq, 72, 22);
    g.fillStyle = SH[i % 6]; g.beginPath(); g.ellipse(x + sdx * 8, 912 + sq * 0.5, 74 + sq, 50 - sq * 0.6, 0, Math.PI, 0); g.lineTo(x + sdx * 8 + 74 + sq, 950); g.lineTo(x + sdx * 8 - 74 - sq, 950); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x + sdx * 8 - 80 - sq, 940, 160 + 2 * sq, 34, 12); g.fill(); g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; for (let l = 0; l < 3; l++) { g.beginPath(); g.moveTo(x + sdx * 8 - 22, 884 + l * 14 + sq * 0.5); g.lineTo(x + sdx * 8 + 22, 878 + l * 14 + sq * 0.5); g.stroke(); } }
  g.restore(); };
const objFX = (p, kind) => { const g = p.g; g.save(); g.lineWidth = 12; g.strokeStyle = INK; g.lineJoin = 'round';
  if (kind === 0) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300, 820, 140, 0, 7); g.fill(); for (const [a, col] of [[0, '#e8402a'], [2.1, '#3a8ad0'], [4.2, '#f2c84a']]) { g.fillStyle = col; g.beginPath(); g.moveTo(300, 820); g.arc(300, 820, 140, a, a + 1.0); g.closePath(); g.fill(); } g.beginPath(); g.arc(300, 820, 140, 0, 7); g.stroke(); }
  if (kind === 1) { g.fillStyle = '#5cae44'; g.beginPath(); g.ellipse(300, 860, 120, 60, 0.4, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(200, 900); g.lineTo(400, 820); g.stroke(); }
  if (kind === 2) { g.fillStyle = '#f4f2ec'; g.beginPath(); g.moveTo(210, 700); g.lineTo(390, 700); g.lineTo(360, 960); g.lineTo(240, 960); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#e8402a'; g.fillRect(228, 780, 145, 60); g.strokeRect(228, 780, 145, 60); }
  if (kind === 3) { g.fillStyle = '#f2c84a'; g.beginPath(); g.ellipse(300, 900, 110, 50, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8302a'; g.beginPath(); g.ellipse(300, 885, 70, 28, 0, 0, 7); g.fill(); }
  if (kind === 4) { g.fillStyle = '#8a8478'; g.beginPath(); g.ellipse(300, 930, 70, 44, 0.2, 0, 7); g.fill(); g.stroke(); }
  g.restore(); };
const ringFX = (p, t) => { const g = p.g; g.save(); g.globalAlpha = 1 - t; g.strokeStyle = '#ffffff'; g.lineWidth = 26 * (1 - t) + 4; g.beginPath(); g.ellipse(300, 900, 80 + t * 240, (80 + t * 240) * 0.22, 0, 0, 7); g.stroke(); g.restore(); };
const meterFX = (p, v, label, col = '#e8402a') => { const g = p.g; g.save(); g.fillStyle = '#1e2236'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(70, 260, 460, 520, 40); g.fill(); g.stroke();
  g.fillStyle = '#f8f6ee'; g.beginPath(); g.arc(300, 560, 190, Math.PI, 0); g.closePath(); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2b2f3a'; for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; g.beginPath(); g.moveTo(300 + Math.cos(a) * 165, 560 + Math.sin(a) * 165); g.lineTo(300 + Math.cos(a) * 190, 560 + Math.sin(a) * 190); g.stroke(); }
  const a = Math.PI + v * Math.PI; g.strokeStyle = col; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, 560); g.lineTo(300 + Math.cos(a) * 170, 560 + Math.sin(a) * 170); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(300, 560, 18, 0, 7); g.fill();
  txt(g, label[0], 300, 330, 52, '#f2d86a', 10); txt(g, label[1], 300, 690, 58, '#ffffff', 10); g.restore(); };
const readoutFX = (p) => { const g = p.g; g.save(); g.fillStyle = '#10141e'; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(40, 320, 1220, 360, 40); g.fill(); g.stroke(); g.fillStyle = '#0a2a18'; g.fillRect(90, 400, 1120, 220);
  g.font = '900 60px Arial Black, Arial'; g.textAlign = 'center'; g.fillStyle = '#f2d86a'; g.fillText('EARTH MOVED', 650, 375); g.font = '900 86px Courier New, monospace'; g.fillStyle = '#5aff8a'; g.fillText('0.000000000000025 m', 650, 540); g.restore(); };
const magFX = (p) => { const g = p.g; g.save(); g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 70; g.beginPath(); g.moveTo(440, 640); g.lineTo(560, 900); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 44; g.stroke();
  g.fillStyle = 'rgba(200,235,255,.25)'; g.strokeStyle = INK; g.lineWidth = 46; g.beginPath(); g.arc(300, 420, 230, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#d8dce4'; g.lineWidth = 26; g.stroke(); g.restore(); };
const ghostFX = (p) => { const g = p.g; g.save(); g.setLineDash([34, 24]); g.strokeStyle = '#7ad0ff'; g.lineWidth = 14; g.beginPath(); g.arc(300, 500, 268, 0, 7); g.stroke(); g.restore(); };
const confFX = (p, f, seed) => { const g = p.g, r = (i) => ((Math.sin(i * 91.7 + seed) * 43758.5) % 1 + 1) % 1; g.save(); for (let i = 0; i < 40; i++) { const x = r(i) * 600, y = (r(i + 50) * 1000 + f * (6 + r(i + 9) * 8)) % 1000; g.fillStyle = ['#e8402a', '#f2c84a', '#3a8ad0', '#4f9a6a', '#e86a9a'][i % 5]; g.save(); g.translate(x, y); g.rotate(f * 0.2 + i); g.fillRect(-10, -5, 20, 10); g.restore(); } g.restore(); };
const atomLabel = (p) => { const g = p.g; g.save(); txt(g, 'EARTH MOVES', 330, 90, 66, '#ffffff', 16); txt(g, 'A TINY FRACTION', 330, 170, 58, '#f2d86a', 16); txt(g, 'OF ONE ATOM', 330, 245, 58, '#f2d86a', 16);
  g.strokeStyle = INK; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(330, 290); g.quadraticCurveTo(320, 560, 120, 700); g.stroke(); g.strokeStyle = '#f2d86a'; g.lineWidth = 16; g.stroke();
  g.fillStyle = '#f2d86a'; g.beginPath(); g.moveTo(80, 728); g.lineTo(104, 650); g.lineTo(158, 708); g.closePath(); g.fill(); g.restore(); };
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
export const fxAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id;
  const dust = (pos, kk, t0, sc = 0.3) => { const t = q(clamp((f - t0) / 14), 2); if (t > 0 && t < 1) out.push(FX('du' + kk + t, (p) => Tn.fxDust(p, t, '#d8d0c4'), pos, sc, { alpha: 0.85 })); };
  const arrowAt = (key, col, pos, sc, roll = 0, len = 700) => out.push(FX('ar' + key + col + len, (p) => arrowFX(p, col, len), pos, sc, { roll, order: 7 }));
  const label = (key, lines, pos, sc, o = {}) => out.push(FX('lb' + key + sc, labelFX(lines, o), pos, sc, { wide: true, order: 8, ...o.ex }));
  if (id === 'feet' || id === 'shoe') { FEET.forEach(([x, z, i]) => { const t0 = 319 + (i % 3), y = id === 'feet' ? (f < t0 ? 0 : 0.95 * Math.sin(clamp((f - t0) / 12) * Math.PI / 2)) : (f < 1367 + (i % 2) ? 0.95 * (1 - E.easeIn((f - 1352) / (15 + (i % 2)))) : 0);
      const pr = id === 'feet' ? clamp(1 - Math.abs(f - (t0 - 2)) / 3) : clamp(1 - (f - 1367) / 5) * (f >= 1367 ? 1 : 0); out.push(FX('ft' + i + q(pr, 1), (p) => feetFX(p, i, pr), pk(x, Math.max(0, y), z), 0.62, { order: 3 }));
      dust(pk(x, 0.01, z + 0.05), 'f' + i, id === 'feet' ? t0 : 1367, 0.26); });
    if (id === 'feet') [[-0.15, -4.2, 0, 0.5], [0.35, -4.1, 2, 0.6], [-0.6, -4.3, 1, 0.45], [0.75, -4.4, 3, 0.4], [0.1, -4.05, 4, 0.35]].forEach(([x, z, kind, h], i) => { const t = f - 319 - i, y = t < 0 ? 0 : Math.max(0, h * Math.sin(t / 10 * Math.PI)) * Math.pow(0.55, Math.floor(t / 10));
      out.push(FX('ob' + kind, (p) => objFX(p, kind), pk(x, y, z), kind === 0 ? 0.11 : 0.07, { roll: q(t > 0 ? t * 0.15 * (i % 2 ? 1 : -1) : 0, 2), order: 4 })); }); }
  if (id === 'demo') { const y = demoY(f), dip = (y / 0.85); if (y > 0.05) { arrowAt('u', '#e8402a', sd(1.15, 1.6, -2.9), 0.55 * clamp(y / 0.4), 0, 700); arrowAt('d', '#3a8ad0', sd(-0.75, 1.05, -1.3), -0.4 * Math.max(0.35, dip), 0, 700);
      label('u', [['YOU ↑', 130, '#ffffff']], sd(1.15, 2.7, -2.9), 0.75); label('d', [['EARTH ↓', 120, '#7ad0ff']], sd(-0.6, -0.4, -1.3), 0.6); } }
  if (id === 'push') { const pr = clamp(1 - Math.abs(f - 556) / 6) + (f > 556 && f < 566 ? 0.6 : 0), y = f < 566 ? 0 : 0.9 * Math.sin(clamp((f - 566) / 12) * Math.PI / 2);
    out.push(FX('pf' + q(Math.min(1, pr), 1), (p) => feetFX(p, 0, Math.min(1, pr)), pk(0.05, y, -4.5), 0.62, { order: 3 }));
    for (let r_ = 0; r_ < 3; r_++) { const t = q(clamp((f - 556 - r_ * 7) / 16), 2); if (t > 0 && t < 1) out.push(FX('rg' + t, (p) => ringFX(p, t), pk(0.05, 0.005, -4.45), 0.5, { order: 4, alpha: 0.9 })); }
    if (f >= 556) { const k_ = pop(f, 556); arrowAt('p', '#e8402a', pk(0.05, 0.5, -4.2), -0.28 * k_, 0, 650); if (f >= 580) label('p', [['PUSH!', 150, '#ffffff']], pk(-0.32, 0.36, -4.3), 0.14 * pop(f, 580)); }
    dust(pk(0.05, 0.01, -4.4), 'p', 556, 0.28); }
  if (id === 'cut1' || id === 'rev') { const dy = worldAt(f).cutDy || 0; { const cp = camAt(f).pos, ce = cu(0, 0, 0), dv = vs(cp, ce), dd = vl(dv), dir = vm(dv, 1 / dd), o = 3.3, r = CR * dd / Math.sqrt(dd * dd - CR * CR) * (dd - o) / dd, sc = r / (0.268 * 2.25), pos = va(ce, vm(dir, o)); pos[1] -= 0.475 * 2.25 * sc; out.push(FX('gh', ghostFX, pos, sc, { order: 3, alpha: 0.8 })); }
    if (id === 'cut1' && f >= 600) { arrowAt('u2', '#e8402a', cu(1.0, CR + 0.4, 0.6), 0.8 * pop(f, 600)); label('u2', [['YOU ↑', 120, '#ffffff']], cu(2.3, CR + 0.4, 0.6), 1.4 * pop(f, 602)); }
    if (id === 'cut1' && f >= 606) { arrowAt('d2', '#3a8ad0', cu(0, -CR - 0.15 + dy, 0.6), -0.5 * pop(f, 606), 0, 500); label('d2', [['EARTH ↓', 110, '#7ad0ff'], ['(A TINY BIT)', 80, '#f2d86a']], cu(0, -6.3, 0.6), 1.5 * pop(f, 610), { y0: 450, lh: 130 }); }
    if (id === 'rev' && f >= 1396) { arrowAt('r2', '#3a8ad0', cu(0, -CR - 1.6 + dy, 0.6), 0.5 * pop(f, 1396), 0, 500); label('r2', [['EARTH ↑', 110, '#7ad0ff'], ['BACK TO START', 80, '#f2d86a']], cu(0, -6.3, 0.6), 1.5 * pop(f, 1426), { y0: 450, lh: 130 }); } }
  if (id === 'tech' && f >= 758) { const v = 0.03 + 0.015 * Math.sin(f * 0.8); out.push(FX('mt' + q(v, 3), (p) => meterFX(p, v, ['EARTH MOVED', 'TINY!']), k(-0.75, 1.15, -1.0), 0.32 * pop(f, 758), { order: 6 })); }
  if (id === 'q3') out.push(FX('mtq' + (f % 2), (p) => meterFX(p, 0.002, ['EARTH', 'STABLE'], '#4f9a6a'), k(-0.75, 1.15, -1.0), 0.32, { order: 6 }));
  if (id === 'vis') { out.push(FX('mg', magFX, s(9.7, -1.55, 2.2), 1.25, { order: 6 })); if (f >= 1056) label('v', [['HOW FAR DOES', 110, '#ffffff'], ['EARTH MOVE?', 120, '#f2d86a']], s(4.2, 1.2, 6), 2.4 * pop(f, 1056), { lh: 150, y0: 440 }); }
  if (id === 'atom' && f >= 1093) { const sk = Math.min(1, E.back((f - 1093) / 8)); out.push(FX('al' + q(sk, 2), (p) => { p.g.save(); p.g.translate(300, 1000); p.g.scale(sk, sk); p.g.translate(-300, -1000); atomLabel(p); p.g.restore(); }, at(1.25, -0.15, 0.6), 1.6, { order: 6 })); }
  if (id === 'can') { const n = 10; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3, t0 = 1240 + i * 4; if (f < t0) continue; const shrink = 1 - E.smooth(clamp((f - 1292 - (i % 5) * 2) / 22)), rr = (ER - 3.0) * (44 - 9) / 44;
      if (shrink > 0.02) arrowAt('c' + i + q(shrink, 2), i % 2 ? '#e8402a' : '#ff8a3a', s(Math.sin(a) * rr, Math.cos(a) * rr, 9), 1.7 * pop(f, t0) * shrink, Math.PI - a, 600); }
    if (f >= 1296) label('cx', [['CANCEL OUT!', 130, '#f2d86a']], s(0, -2.6, 13), 4.2 * pop(f, 1296)); if (f >= 1306) label('cx2', [['NET PUSH ≈ 0', 110, '#ffffff']], s(0, -6.2, 13), 3.4 * pop(f, 1306)); }
  if (id === 'cel1' || id === 'cel2') out.push(FX('cf' + f, (p) => confFX(p, f, 3), id === 'cel1' ? pk(0, 0.1, -3.4) : st(0, 0.1, -10), 1.0, { order: 8, s: id === 'cel1' ? 1.05 : 2.0 }));
  if (id === 'fin' || id === 'dis') { const R_ = id === 'fin' ? RIG_F : RIG_D, t0 = id === 'fin' ? 1812 : 1770; if (f >= t0) { const side = vn(vx(R_.u, R_.d)); out.push(FX('ro' + q(pop(f, t0), 2), readoutFX, va(va(R_.p, vm(side, 0.0085)), vm(R_.u, 0.0045)), 0.0042 * pop(f, t0), { wide: true, order: 7 })); } }
  if (id === 'mass' && f >= 894) { const cm = camAt(f), B = camBasis(cm), L = 0.6, sc = 0.15 * pop(f, 894), tgt = va(va(cm.pos, vm(B.fw, L)), vm(B.up, L * 0.2));
    label('ms' + q(sc, 3), [['TINY!', 140, '#f2d86a']], va(tgt, vm(B.up, -455 * 0.00225 * sc)), sc); }
  return out; };
