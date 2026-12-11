// Game 7 -- "Ten seconds left. The entire arena is waiting for you to fail." Voice 1.2x, 45.13 s; picture 1354 frames (0..1353).
// Hero: MILO (outfit 'milo'; sports stories use Milo). Set: packed arena ARN (part_world9.js). Teams: GOLD (us) vs VIOLET. No real league marks.
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { ARN } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 1349;   // v2 patch: tail trimmed to the end of the voice (was 1354)
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const al = off(ARN);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';
const HERO = 'milo';

// [id, a, b, light]
const T = [
  ['z1', 5000, 5059, 'spot'], ['z2', 5060, 5113, 'spot'],   // v3 intro "What if..." (rendered as frames 5000+, spliced before frame 0)
  ['a1', 0, 39, 'tense'], ['a2', 40, 64, 'arena'], ['a2b', 65, 83, 'warm'], ['a3', 84, 129, 'warm'],
  ['b1', 130, 150, 'arena'], ['b2', 151, 183, 'cool'],
  ['c1', 184, 221, 'warm'], ['c2', 222, 268, 'warm'],
  ['d1', 269, 306, 'arena'],
  ['e1', 307, 360, 'cool'], ['e2', 361, 388, 'arena'],
  ['f1', 389, 430, 'tense'], ['f2', 431, 461, 'tense'],
  ['g1', 462, 528, 'arena'], ['g2', 529, 591, 'warm'],
  ['h1', 592, 639, 'cool'], ['h2', 640, 704, 'arena'],
  ['i1', 705, 745, 'warm'],
  ['j1', 746, 776, 'arena'], ['j2', 777, 819, 'hot'],
  ['k1', 820, 842, 'hot'],
  ['l1', 843, 910, 'cool'],
  ['m1', 911, 941, 'tense'], ['m2', 942, 973, 'tense'],
  ['n1', 974, 1046, 'arena'],
  ['o1', 1047, 1091, 'tense'],
  ['p1', 1092, 1152, 'hot'], ['q1', 1153, 1217, 'hot'],
  ['r1', 1218, 1287, 'cool'],
  ['s1', 1288, 1348, 'tense'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights (indoor arena: overhead rig, dark roof, glossy floor) ----------
const ARENA = { az: 35, el: 76, sky: '#d6dcee', ground: '#4a3020', hemi: 1.05, sun: '#fff4e2', sunI: 2.5, fog: '#120e18', fogNear: 34, fogFar: 140, skyTop: '#06060a', skyHor: '#141020', sat: 1.15, vig: 0.38, shadowExt: 16, candles: false, clouds: false, bloom: 1.7, gain: '#fff8f0', sunSize: 0 };
export const LIGHTS = {
  arena: { ...ARENA },
  warm: { ...ARENA, az: 120, sun: '#ffe6c4', hemi: 1.0, gain: '#fff0dc', sat: 1.2, bloom: 1.8 },
  cool: { ...ARENA, az: 250, sun: '#eef2ff', hemi: 1.1, sky: '#cfd8f4', gain: '#f2f6ff', sat: 1.1 },
  hot: { ...ARENA, az: 300, el: 70, sun: '#fff0d0', sunI: 2.8, hemi: 1.0, gain: '#fff4e4', sat: 1.22, bloom: 2.1, vig: 0.42 },
  spot: { ...ARENA, az: 160, el: 84, sun: '#fff6e8', sunI: 3.0, hemi: 0.8, gain: '#fff6ee', sat: 1.15, vig: 0.52, bloom: 2.5 },
  tense: { ...ARENA, az: 200, el: 66, sun: '#ffeedd', sunI: 2.2, hemi: 0.82, gain: '#fff2ea', sat: 1.12, vig: 0.5, bloom: 1.9 },
};
const lerpHex = (a, b, t) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const lightFor = (S, f) => { f = f ?? S.a; const L = { ...LIGHTS[S.light] };
  if (S.id === 's1' && f >= 1325) { const k = (f >> 2) % 2 ? 1 : 0.35; L.gain = lerpHex('#fff2ea', '#ffb0a0', k); L.vig = 0.55; }   // red buzzer light pulsing on the face
  return L; };
const TINT = { tense: '#fff4ee', cool: '#f4f6ff' };

// ---------- game clock ----------
const CK = [[361, 10], [462, 9], [592, 7], [746, 6], [843, 4], [974, 3], [1092, 2], [1218, 1], [1325, 0]];
const remAt = (f) => { if (f < 361 || f >= 5000) return 10; if (f >= 1325) return 0; for (let i = 0; i < CK.length - 1; i++) { const [a, ra] = CK[i], [b, rb] = CK[i + 1]; if (f >= a && f < b) return ra + (rb - ra) * (f - a) / (b - a); } return 0; };
const clockTxt = (f) => '0:' + String(Math.ceil(remAt(f) - 1e-6)).padStart(2, '0');

// ---------- places (local to ARN; court centre = origin, x along the length, +z = near sideline) ----------
const MX = 12.3, MZ = 7.05, MX2 = 11.4;                 // Milo's corner spot, and after the side-step
const SX = (f) => (f < 1015 ? MX : lerp(MX, MX2, E.easeOut(ramp(f, 1015, 1032))));
const JUMP = (f) => (f < 1116 ? 0 : f < 1210 ? 0.62 * E.easeOut(ramp(f, 1116, 1138)) + 0.03 * ramp(f, 1138, 1210) : 0.65 * (1 - E.easeIn(ramp(f, 1218, 1240))));
const DJUMP = (f) => (f < 1124 ? 0 : f < 1205 ? 0.55 * E.easeOut(ramp(f, 1124, 1146)) - 0.04 * ramp(f, 1146, 1205) : 0.51 * (1 - E.easeIn(ramp(f, 1205, 1226))));
// the shot: release 1176, slow arc toward the rim; never lands before the loop
const REL = [11.45, 2.62, 6.98], RIM = [12.75, 3.22, 0.0];
const shotU = (f) => (f < 1176 ? -1 : 0.85 * Math.pow((f - 1176) / 177, 1.25));
const shotPos = (u) => [lerp(REL[0], RIM[0], u), lerp(REL[1], RIM[1], u) + 4 * 2.6 * u * (1 - u), lerp(REL[2], RIM[2], u)];
// r1 only: the ball path is laid out on screen so it stays inside the frame, peaks, then drops toward the board/rim at the right
const shotPosR = (f) => { const cm = camAt(f), B = camBasis(cm), t = ramp(f, 1218, 1287), sx = -0.15 + 0.62 * t, sy = -1.556 * t * t + 1.856 * t, d = 7.0 - 3.1 * t, hh = d * Math.tan(cm.fov * Math.PI / 360);
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh)); return [P[0] - ARN[0], P[1] - ARN[1], P[2] - ARN[2]]; };
// the pass: 770 -> 822
const PA = [10.3, 1.55, 0.75], PB = [12.24, 1.3, 6.85];
const passPos = (f) => { const u = E.linear(ramp(f, 770, 822)); return [lerp(PA[0], PB[0], u), lerp(PA[1], PB[1], u) + 0.35 * 4 * u * (1 - u), lerp(PA[2], PB[2], u)]; };
// sprint to the corner (g1)
const RUN0 = [8.2, 3.5], RUN1 = [MX, MZ];
const runP = (f) => { const u = E.smooth(ramp(f, 464, 512)); return [lerp(RUN0[0], RUN1[0], u), lerp(RUN0[1], RUN1[1], u), u]; };
const RN = vn([RUN1[1] - RUN0[1], 0, -(RUN1[0] - RUN0[0])]);   // perpendicular to the run, toward the court side
const RD = vn([RUN1[0] - RUN0[0], 0, RUN1[1] - RUN0[1]]);
// mirror shuffle (g2)
const SHUF = (f) => 0.27 * Math.sin((f - 529) * 0.17);

// ---------- cameras ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85, PS = 1.0, DS = 1.04;          // hero / players / the defender card scales
const a1cam = (t) => ({ pos: al(MX2 - 0.02 - 0.0015 * t, 1.16, MZ + 1.7 - 0.004 * t), look: al(MX2 + 0.07, 1.1, MZ), fov: 40 - 0.03 * t });
const C = {
  z2: [K(5060, al(7.2, 0.9, 1.2), al(12.0, 2.45, 9.0), 66), K(5113, al(7.6, 0.95, 1.8), al(12.0, 2.35, 9.0), 62, 'linear')],
  a2: [K(40, al(-11.6, 1.6, 1.4), al(-5.55, 11.6, 0), 40), K(64, al(-11.4, 1.6, 1.3), al(-5.55, 11.4, 0), 37, 'linear')],
  a2b: [K(65, al(0.2, 1.5, -1.6), al(-5.6, 4.0, -14), 58), K(83, al(0.0, 1.45, -2.0), al(-5.6, 3.7, -14), 55, 'linear')],
  a3: [K(84, al(-5.05, 1.05, -5.3), al(-5.22, 0.85, -9.3), 56), K(129, al(-5.1, 1.1, -5.5), al(-5.2, 1.0, -9.2), 54, 'linear')],
  b1: [K(130, al(-1.9, 1.5, -4.1), al(-3.75, 1.1, -8.3), 54), K(150, al(-2.0, 1.5, -4.3), al(-3.8, 1.1, -8.3), 52, 'linear')],
  b2: [K(151, al(-11.0, 1.7, 0.6), al(-5.55, 11.8, 0), 36), K(183, al(-10.9, 1.7, 0.5), al(-5.55, 11.8, 0), 33, 'linear')],
  c1: [K(184, al(-3.25, 1.6, -5.5), al(-4.75, 1.3, -8.7), 48), K(221, al(-3.4, 1.58, -5.8), al(-4.75, 1.32, -8.7), 46, 'linear')],
  c2: [K(222, al(-4.45, 1.55, -6.6), al(-5.0, 1.45, -8.75), 46), K(268, al(-4.5, 1.55, -6.85), al(-5.0, 1.47, -8.75), 43, 'linear')],
  e1: [K(307, al(5.3, 1.5, -4.2), al(6.35, 1.2, -7.9), 50), K(360, al(5.45, 1.45, -4.5), al(6.4, 1.2, -7.9), 47, 'linear')],
  e2: [K(361, al(6.0, 1.7, -5.9), al(6.75, 1.65, -7.75), 46), K(388, al(6.05, 1.7, -6.1), al(6.75, 1.68, -7.75), 43, 'linear')],
  f1: [K(389, al(8.0, 1.5, 2.6), al(9.95, 1.35, 4.6), 58), K(430, al(8.1, 1.48, 2.75), al(9.95, 1.25, 4.6), 55, 'linear')],
  f2: [K(431, al(9.25, 1.2, 3.7), al(10.0, 1.55, 4.6), 46), K(461, al(9.3, 1.22, 3.8), al(10.0, 1.57, 4.6), 42, 'linear')],
  g2: [K(529, al(MX - 0.15, 1.85, 9.45), al(MX, 1.2, 5.6), 54), K(591, al(MX - 0.1, 1.8, 9.3), al(MX, 1.2, 5.6), 51, 'linear')],
  h1: [K(592, al(15.7, 1.35, -1.9), al(9.5, 1.0, 0.3), 46), K(639, al(15.6, 1.3, -1.8), al(9.9, 1.0, 0.3), 44, 'linear')],
  h2: [K(640, al(14.6, 1.8, 9.9), al(11.0, 1.1, 4.4), 58), K(704, al(14.5, 1.78, 9.8), al(10.9, 1.05, 4.1), 56, 'linear')],
  i1: [K(705, al(11.0, 1.45, 3.7), al(MX, 1.25, MZ), 50), K(745, al(11.1, 1.42, 3.95), al(MX, 1.3, MZ), 47, 'linear')],
  j1: [K(746, al(7.7, 1.65, 3.7), al(10.15, 1.3, 0.45), 54), K(776, al(7.8, 1.62, 3.6), al(10.2, 1.3, 0.5), 52, 'linear')],
  k1: [K(820, al(11.6, 0.7, 4.8), al(MX, 1.45, MZ), 50), K(842, al(11.65, 0.72, 4.95), al(MX, 1.5, MZ), 47, 'linear')],
  l1: [K(843, al(16.5, 3.0, 1.5), al(11.47, 1.0, 4.77), 78), K(910, al(16.4, 2.95, 1.6), al(11.5, 1.0, 4.9), 75, 'linear')],
  m1: [K(911, al(8.4, 1.45, 6.5), al(12.2, 1.4, 6.5), 54), K(941, al(8.55, 1.45, 6.5), al(12.2, 1.45, 6.5), 52, 'linear')],
  m2: [K(942, al(12.95, 1.6, 7.6), al(12.15, 1.62, 5.95), 44), K(973, al(12.9, 1.6, 7.5), al(12.15, 1.64, 5.95), 41, 'linear')],
  n1: [K(974, al(9.1, 1.45, 3.7), al(11.9, 1.1, 6.4), 54), K(1046, al(8.95, 1.45, 3.8), al(11.6, 1.1, 6.5), 52, 'linear')],
  o1: [K(1047, al(MX2 + 0.1, 0.5, MZ + 1.15), al(MX2, 0.28, MZ), 50), K(1091, al(MX2 + 0.08, 0.48, MZ + 1.05), al(MX2, 0.27, MZ), 48, 'linear')],
  p1: [K(1092, al(8.5, 0.5, 6.4), al(11.3, 1.8, 6.45), 64), K(1152, al(8.65, 0.5, 6.45), al(11.3, 2.3, 6.45), 62, 'linear')],
  q1: [K(1153, al(9.4, 2.7, 6.8), al(11.4, 2.6, 6.8), 46), K(1217, al(9.6, 2.8, 6.75), al(11.5, 3.2, 6.6), 44, 'linear')],
  r1: [K(1218, al(13.8, 2.9, -0.7), al(11.6, 3.3, 5.2), 57), K(1287, al(13.75, 2.95, -0.6), al(11.7, 3.65, 4.8), 54, 'linear')],
};
const KICKS = [{ f: 5000, a: 0.03 }, { f: 0, a: 0.02 }, { f: 362, a: 0.02 }, { f: 822, a: 0.035 }, { f: 1325, a: 0.03 }];
const WHIPS = [{ f: 389, s: 1 }, { f: 462, s: -1 }, { f: 843, s: 1 }, { f: 1218, s: -1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { z1: 0.6, z2: 0.25, a1: 0.45, s1: 0.45, d1: 0.25, g1: 0.5, j2: 0.4, l1: 0.3, o1: 0.35, p1: 0.3, f1: 0.25 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'z1') { const t = E.smooth(ramp(f, 5000, 5059)), d = 1.5 - 0.2 * t, U = [0.851, 0, 0.526];   // low ECU, looking up past his face to the scoreboard
    cm = { pos: al(MX2 + U[0] * d, 0.62, MZ + U[2] * d), look: al(MX2 - U[0] * 1.5, 2.38 + 0.08 * t, MZ - U[2] * 1.5), fov: 62 - 2 * t }; }
  else if (id === 'a1') cm = a1cam(f);
  else if (id === 's1') cm = a1cam(f - TOTAL);
  else if (id === 'd1') { const z = DZ(f), cz = -7.7 + 1.35 * ramp(f, 269, 306); cm = { pos: al(-3.0, 0.55, cz + 4.4), look: al(-3.05, 1.35, (cz + z) / 2), fov: 56 }; }
  else if (id === 'g1') { const [x, z] = runP(f); const P = [x, 0, z]; cm = { pos: al(...va(va(P, vm(RN, 4.6)), [-0.4 * RD[0], 1.3, -0.4 * RD[2]])), look: al(...va(va(P, vm(RD, 0.5)), [0, 1.05, 0])), fov: 52 }; }
  else if (id === 'j2') { const B = passPos(f), u = ramp(f, 777, 819), ud = E.smooth(ramp(f, 780, 822)), Dx = lerp(10.9, 11.95, ud), Dz = lerp(1.3, 5.5, ud); cm = { pos: al(6.9 + 0.4 * u, 1.8, 3.2 + 1.2 * u), look: al((B[0] + Dx) / 2, 1.3, (B[2] + Dz) / 2 + 0.3), fov: 64 }; }
  else cm = camFromKeys(C[id], f, { kicks: KICKS });
  if (id === 'q1' && f > 1196) { const b = al(...shotPos(shotU(f))), k = 0.8 * E.smooth(ramp(f, 1196, 1216)); cm.look = cm.look.map((v, i) => v + (b[i] - v) * k); }
  if (!C[id]) for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (id === 'q1') cm.roll += -3; if (id === 'p1') cm.roll += 2.5;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.02 * sh * Math.sin(f * 1.7), 0.016 * sh * Math.sin(f * 2.3 + 1), 0.016 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.5 * sh * Math.sin(f * 0.9); }
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
const DZ = (f) => -7.7 + 2.0 * ramp(f, 269, 306);     // d1 walk onto the court (z)
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)); let rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); const r = (cm.roll || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return { fw, rt: va(vm(rt, c), vm(up, s)), up: va(vm(up, c), vm(rt, -s)) }; };
const scr = (cm, sx, sy, hFrac, d = 3) => { const B = camBasis(cm), hh = d * Math.tan(cm.fov * Math.PI / 360), s = hFrac * 2 * hh / 2.25;
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh - 1.125 * s)); return { pos: P, s }; };
// screen <-> world helpers (pixels on the 1080 x 1920 frame)
const vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const proj = (cm, P) => { const B = camBasis(cm), r = vs(P, cm.pos), z = vd(r, B.fw), hh = z * Math.tan(cm.fov * Math.PI / 360); return [540 + 540 * vd(r, B.rt) / (hh * 0.5625), 960 - 960 * vd(r, B.up) / hh]; };
const unproj = (cm, px, py, P0) => { const B = camBasis(cm), d = vd(vs(P0, cm.pos), B.fw), hh = d * Math.tan(cm.fov * Math.PI / 360); return va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, (px - 540) / 540 * hh * 0.5625)), vm(B.up, (960 - py) / 960 * hh)); };
// c1: the coach's arm reaching onto Milo's collar, drawn over both cards (points in frame pixels)
let C1A = null;
const c1Anchors = () => { if (!C1A) { const c = camAt(200); C1A = [unproj(c, 505, 1040, al(-4.95, 1.4, -8.8)), unproj(c, 552, 1192, al(-4.6, 1.3, -8.45)), unproj(c, 645, 1214, al(-4.25, 1.4, -8.15))]; } return C1A; };
const coachArmFX = (pts, k = 1) => (p) => { const g = p.g, c = pts.map(([x, y]) => [650 + (x - 540) / 1.92, y / 1.92]); g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const [S, E_, H] = c, Hx = S[0] + (H[0] - S[0]) * k, Hy = S[1] + (H[1] - S[1]) * k, Ex = S[0] + (E_[0] - S[0]) * Math.min(1, k * 1.4), Ey = S[1] + (E_[1] - S[1]) * Math.min(1, k * 1.4);
  const path = () => { g.beginPath(); g.moveTo(S[0], S[1]); g.quadraticCurveTo(Ex, Ey, Hx, Hy); };
  path(); g.strokeStyle = INK; g.lineWidth = 10; g.stroke(); path(); g.strokeStyle = '#3c4152'; g.lineWidth = 5.5; g.stroke();
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 2.6; g.beginPath(); g.ellipse(Hx, Hy, 9, 8, -0.3, 0, 7); g.fill(); g.stroke();      // fist on the collar
  for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(Hx + 3 + i * 3.2, Hy - 6 + i * 1.5); g.quadraticCurveTo(Hx + 12 + i * 3, Hy - 1 + i * 2, Hx + 6 + i * 3.4, Hy + 6 + i * 1.2); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#fbf7f2'; g.stroke(); }
  g.restore(); };
// q1: the defender's contesting arm, from his shoulder to the reaching hand (frame pixels; ppm = pixels per metre at the hand)
const ARMX = 0.52;
const armFX = (S, P, ppm, HD) => (p) => { const g = p.g, c = (v) => [650 + (v[0] - 540) / 1.92, v[1] / 1.92], s = c(S), h = c(P), m = ppm / 1.92; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (HD) { const hc = c(HD), r = HD[2] / 1.92; g.beginPath(); g.rect(0, 0, 1300, 1000); g.ellipse(hc[0], hc[1], r * 1.04, r * 1.04, 0, 0, Math.PI * 2, true); g.clip('evenodd'); }   // the arm passes behind his head
  const dx = h[0] - s[0], dy = h[1] - s[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, e = [h[0] - ux * 0.035 * m, h[1] - uy * 0.035 * m];
  g.strokeStyle = INK; g.lineWidth = 0.062 * m; g.beginPath(); g.moveTo(s[0], s[1]); g.lineTo(e[0], e[1]); g.stroke(); g.strokeStyle = '#fbf7f2'; g.lineWidth = 0.047 * m; g.stroke();
  const w0 = [e[0] - ux * 0.16 * m, e[1] - uy * 0.16 * m], w1 = [e[0] - ux * 0.11 * m, e[1] - uy * 0.11 * m];
  g.strokeStyle = INK; g.lineWidth = 0.065 * m; g.beginPath(); g.moveTo(...w0); g.lineTo(...w1); g.stroke(); g.strokeStyle = '#4a2a7a'; g.lineWidth = 0.05 * m; g.stroke();   // violet wristband
  for (const [a, l] of [[-1.25, 120], [-0.95, 140], [-0.65, 132], [-0.35, 110], [0.35, 80]]) { const fx_ = h[0] + Math.cos(a) * l * 0.000675 * m, fy = h[1] + Math.sin(a) * l * 0.000675 * m;
    g.strokeStyle = INK; g.lineWidth = 0.03 * m; g.beginPath(); g.moveTo(h[0], h[1]); g.lineTo(fx_, fy); g.stroke(); g.strokeStyle = '#fbf7f2'; g.lineWidth = 0.018 * m; g.stroke(); }
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 0.008 * m; g.beginPath(); g.ellipse(h[0], h[1], 0.04 * m, 0.035 * m, 0, 0, 7); g.fill(); g.stroke();
  g.restore(); };
// blinding stadium spotlight glare (soft radial bloom card)
const glareFX = (k) => (p) => { const g = p.g, r = g.createRadialGradient(650, 500, 0, 650, 500, 480); r.addColorStop(0, 'rgba(255,255,250,1)'); r.addColorStop(0.12, 'rgba(255,250,230,0.95)'); r.addColorStop(0.35, 'rgba(255,236,200,0.35)'); r.addColorStop(1, 'rgba(255,230,190,0)');
  g.save(); g.globalAlpha = k; g.fillStyle = r; g.fillRect(0, 0, 1300, 1000); g.strokeStyle = 'rgba(255,250,235,0.35)'; g.lineWidth = 10; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2; g.beginPath(); g.moveTo(650 + Math.cos(a) * 90, 500 + Math.sin(a) * 90); g.lineTo(650 + Math.cos(a) * 420, 500 + Math.sin(a) * 420); g.stroke(); } g.restore(); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'z1': return fo(al(MX2, 1.15, MZ), 5); case 'z2': return { focus: 14, cinf: 0 };
    case 'a1': case 's1': return fo(al(MX2, 1.12, MZ), 4.5);
    case 'a2': return { focus: 12, cinf: 0 }; case 'a2b': return fo(al(-3.0, 3.5, -13), 1);
    case 'a3': return fo(al(-5.22, 1.0, -9.2), 2.5); case 'b1': return fo(al(-4.2, 1.2, -8.3), 2); case 'b2': return { focus: 9, cinf: 1 };
    case 'c1': return fo(al(-4.9, 1.4, -8.75), 2.5); case 'c2': return fo(al(-5.0, 1.5, -8.75), 3.5);
    case 'd1': return fo(al(-3.05, 1.2, DZ(f)), 2.5); case 'e1': return fo(al(6.3, 1.2, -7.9), 2.5); case 'e2': return fo(al(6.75, 1.7, -7.75), 3.5);
    case 'f1': return fo(al(10.0, 1.4, 4.65), 2.5); case 'f2': return fo(al(10.0, 1.6, 4.65), 4);
    case 'g1': { const [x, z] = runP(f); return fo(al(x, 1.1, z), 2.5); }
    case 'g2': return fo(al(MX, 1.2, 5.95), 2.5); case 'h1': return fo(al(8.5 + 3.3 * ramp(f, 592, 639), 1.0, 0.35), 1.5); case 'h2': return fo(al(11.2, 1.1, 3.5), 1.5);
    case 'i1': return fo(al(MX, 1.4, MZ), 3); case 'j1': return fo(al(10.15, 1.4, 0.4), 2.5); case 'j2': return fo(al(...passPos(f)), 3);
    case 'k1': return fo(al(MX, 1.4, MZ), 3.5); case 'l1': return fo(al(12.0, 1.1, 6.3), 1.5);
    case 'm1': return fo(al(12.2, 1.4, 6.5), 2.5); case 'm2': return fo(al(12.15, 1.65, 5.95), 4); case 'n1': return fo(al(SX(f), 1.1, MZ), 2.5);
    case 'o1': return fo(al(MX2, 0.4, MZ), 5); case 'p1': return fo(al(11.3, 1.9, 6.6), 2.5); case 'q1': return fo(al(11.4, 2.75, 6.7), 4.5);
    case 'r1': return fo(al(...shotPosR(f)), 2);
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
export const worldAt = (f) => { const S = shotAt(f), id = S.id; const W = { hypo: false, fence: 0, wind: 0.02, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.0, cloudCol: '#f6e4d0', earths: [0, 0], rays: [0, 0], ir: [0, 0], heat: 0, flare: 0 };
  W.temp = 30; W.door = 0; W.curt = 0; W.curtGlow = 0; W.power = true; W.acAir = false; W.acTxt = ''; W.cfanAng = 0; W.sfanAng = 0; W.sfanOsc = 0; W.inTemp = 24; W.clock = 0; W.fdoor = 0; W.doorGlow = 0; W.glass = false;
  W.jng = { on: false };
  const intro = f >= 5000;
  const frozen = id === 'r1' || id === 's1' || id === 'a1' || id === 'q1';
  const CR = frozen ? { pose: 1 } : f < 361 ? { cheer: true } : { hop: 0.14 };
  W.crowd = new Proxy({}, { get: (t, k) => (k === 'arena' ? CR : { hide: true }) });
  let ball = null, glow = 0;
  if (f >= 770 && f < 822 && (id === 'j1' || id === 'j2' || id === 'k1')) { ball = passPos(f); glow = id === 'j2' ? 0.5 : 0.3; }
  if (shotU(f) >= 0 && id !== 's1') { ball = id === 'r1' ? shotPosR(f) : shotPos(shotU(f)); glow = id === 'r1' ? 0.35 : 0.2; }
  W.arena = { on: true, clock: clockTxt(f), home: 98, away: 99, msg: f < 361 || intro ? 'DOWN BY 1' : 'GAME 7', msgCol: f < 361 || intro ? '#ff5a4a' : '#ffffff', buzz: f >= 1325 && !intro, flashes: f >= 361, beams: id === 'z1' ? 0.09 : intro ? 0.05 : id === 'a1' || id === 's1' ? 0.04 : 0.025,
    ball: ball ? ball : null, ballGlow: glow };
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
const bubbleFX = (txt, k = 1, a = 1, side = -1) => (p) => { const g = p.g; g.save(); g.globalAlpha = a; g.translate(650, 430); g.scale(k, k); g.lineJoin = 'round'; g.font = font(120);
  const w = g.measureText(txt).width + 140, h = 240; g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 16;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 100); g.moveTo(side * 60, h / 2 - 6); g.lineTo(side * 150, h / 2 + 130); g.lineTo(side * -40, h / 2 - 6); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(side > 0 ? -30 : -60, h / 2 - 22, 100, 24);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 8); g.restore(); };
// broadcast-style score bug: DOWN BY 1 | 0:10
const bugFX = (clk) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.lineJoin = 'round';
  g.fillStyle = 'rgba(14,12,22,0.86)'; g.strokeStyle = '#f2c230'; g.lineWidth = 10; g.beginPath(); g.roundRect(-560, -120, 1120, 240, 40); g.fill(); g.stroke();
  g.textBaseline = 'middle'; g.font = font(120); g.textAlign = 'left'; g.fillStyle = '#ffffff'; g.fillText('DOWN BY 1', -510, 6);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(205, -80, 10, 160);
  g.font = '900 150px "Courier New", monospace'; g.textAlign = 'center'; g.fillStyle = '#ff4a3a'; g.fillText(clk, 385, 10); g.restore(); };
// big LED countdown pop
const timerFX = (txt, k = 1) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.fillStyle = 'rgba(8,6,12,0.9)'; g.strokeStyle = '#ff3a2a'; g.lineWidth = 14; g.beginPath(); g.roundRect(-330, -150, 660, 300, 50); g.fill(); g.stroke();
  g.font = '900 230px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff2a1a'; g.shadowBlur = 40; g.fillStyle = '#ff5040'; g.fillText(txt, 0, 12); g.restore(); };
// "inches" measure: double arrow + label (wide card)
const inchFX = (k) => (p) => { const g = p.g; g.save(); g.translate(650, 520); g.scale(k, k); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 30; g.beginPath(); g.moveTo(-190, 0); g.lineTo(190, 0); g.stroke(); g.strokeStyle = '#f2c230'; g.lineWidth = 16; g.stroke();
  for (const sd of [-1, 1]) { g.fillStyle = '#f2c230'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.moveTo(sd * 250, 0); g.lineTo(sd * 170, -55); g.lineTo(sd * 170, 55); g.closePath(); g.fill(); g.stroke(); }
  g.font = font(120); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = INK; g.strokeText('INCHES', 0, -140); g.fillStyle = '#ffffff'; g.fillText('INCHES', 0, -140); g.restore(); };
// the defender's reaching fingertips (insert close-up), k 0..1 reach
const handFX = (k) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const ex = 330 + 110 * k, ey = 560 - 60 * k;
  g.strokeStyle = INK; g.lineWidth = 92; g.beginPath(); g.moveTo(40, 990); g.lineTo(ex - 40, ey + 40); g.stroke(); g.strokeStyle = '#fbf7f2'; g.lineWidth = 70; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 96; g.beginPath(); g.moveTo(140, 870); g.lineTo(190, 815); g.stroke(); g.strokeStyle = '#4a2a7a'; g.lineWidth = 74; g.stroke();   // violet wristband
  for (const [a, l] of [[-1.25, 120], [-0.95, 140], [-0.65, 132], [-0.35, 110], [0.35, 80]]) { const fx_ = ex + Math.cos(a) * l, fy = ey + Math.sin(a) * l;
    g.strokeStyle = INK; g.lineWidth = 44; g.beginPath(); g.moveTo(ex, ey); g.lineTo(fx_, fy); g.stroke(); g.strokeStyle = '#fbf7f2'; g.lineWidth = 26; g.stroke(); }
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.ellipse(ex, ey, 70, 62, -0.6, 0, 7); g.fill(); g.stroke(); g.restore(); };
// trembling lines next to the legs
const shakeFX = (ph) => (p) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 300 + sd * (150 + i * 26), y = 800 + i * 40 + 8 * Math.sin(ph * 6.28 + i); g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + sd * 14, y, x, y + 30); g.stroke(); } g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const COUNTS = [[361, '0:10'], [462, '0:09'], [592, '0:07'], [746, '0:06'], [843, '0:04'], [974, '0:03'], [1092, '0:02'], [1218, '0:01']];

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ...ex }));
  const man = (o, pos, ex = {}) => A(HERO, 11, o, pos, ex);
  const P = (who, seed, o, pos, ex = {}) => A(who, seed, o, pos, { s: PS, ...ex });
  const D = (o, pos, ex = {}) => A('opp', 31, o, pos, { s: DS, ...ex });
  const lines = (a, b) => (f > a && f < b ? q(f * 0.6, 0) : 0), ph = (n = 0.08) => q((f * n) % 1, 2), stepW = (v, f0) => q(((f - f0) / 30 * v / 1.6) % 1, 2);
  const fx = (k, d, pos, s, ex = {}) => out.push(FX(k, d, pos, s, ex));
  const ecu = (o) => man({ expr: 'horror', sweat: true, drip: ph(0.06), flush: 0.4, lines: q(f * 0.6, 0), L: 'hang', R: 'hang', facing: 0.05, look: 0.1, headTilt: 2, ...o }, al(MX2, 0, MZ));
  switch (id) {
    case 'z1': ecu({ expr: f < 5030 ? 'terror' : 'horror', wet: 0.35, flush: 0.5 });
      for (const [sx, sy, h, k] of [[-0.55, 0.8, 0.5, 1], [0.45, 0.93, 0.42, 0.85]]) { const a = q(0.82 + 0.12 * Math.sin(f * 0.7 + sx * 5), 2); out.push(OV('gl' + k + a, glareFX(k), cm, sx, sy, h, { wide: true, order: 3, alpha: a })); }
      break;
    case 'z2': man({ expr: 'horror', sweat: true, drip: ph(0.08), flush: 0.5, lines: q(f * 0.6, 0), L: 'hang', R: 'hang', facing: -0.2, look: -0.3 }, al(MX2, 0, MZ));   // alone against the whole arena
      for (const [sx, sy, h, k] of [[-0.6, 0.92, 0.3, 0.8], [0.55, 0.85, 0.26, 0.7]]) { const a = q(0.7 + 0.1 * Math.sin(f * 0.6 + sx * 4), 2); out.push(OV('gl' + k + a, glareFX(k), cm, sx, sy, h, { wide: true, order: 3, alpha: a })); }
      break;
    case 'a1': ecu({ expr: f < 14 ? 'horror' : 'terror' }); break;
    case 's1': ecu({ expr: f < 1300 ? 'desperate' : f < 1330 ? 'dread' : 'horror', wet: 0.4 }); break;
    case 'a2b': { // the far side: gold bench + standing crowd
      for (const [w, sd, x] of [['mate2', 23, -4.6], [HERO, 11, -5.22], ['mate3', 27, -5.84]]) A(w, sd, { expr: w === HERO ? 'dread' : 'worried', sit: true, L: 'hang', R: 'hang' }, al(x, -0.11, -9.22), { s: w === HERO ? HS : PS * 0.95 });
      P('coach', 41, { expr: 'focused', L: 'cross', R: 'cross' }, al(-3.95, 0, -8.7)); break; }
    case 'a3': { const up = E.smooth(ramp(f, 104, 114)), wz = -9.22 + 0.55 * E.smooth(ramp(f, 116, 129));
      man({ expr: f < 100 ? 'dread' : f < 116 ? 'startled' : 'horror', sweat: true, drip: ph(0.06), flush: 0.45, sit: up < 0.35, crouch: up >= 0.35 ? q(0.3 * (1 - up), 2) : 0, L: up > 0.2 ? 'cheek' : 'hang', R: up > 0.2 ? 'cheek' : 'hang', lines: lines(104, 122), step: f > 116 ? stepW(1.4, 116) : 0 },
        al(-5.22, up < 0.35 ? -0.11 : lerp(-0.08, 0, up), wz));
      A('mate2', 23, { expr: f < 110 ? 'worried' : 'scared', sit: true, L: 'hang', R: 'hang', facing: -0.4, look: -0.5 }, al(-4.6, -0.11, -9.22), { s: PS * 0.95 });
      A('mate3', 27, { expr: 'worried', sit: true, L: 'hang', R: 'thumb', facing: 0.4, look: 0.5 }, al(-5.84, -0.11, -9.22), { s: PS * 0.95 }); break; }
    case 'b1': { const x = lerp(-4.95, -4.15, ramp(f, 130, 146)), z = lerp(-8.6, -8.3, ramp(f, 130, 146));
      man({ expr: 'dread', sweat: true, drip: ph(0.06), flush: 0.45, L: 'hang', R: 'hang', step: f < 146 ? stepW(1.4, 130) : 0, facing: 0.5, look: 0.6 }, al(x, 0, z));
      P('ref', 51, { expr: 'focused', L: 'hang', R: 'wave', facing: -0.4, look: -0.5 }, al(-3.3, 0, -8.0)); break; }
    case 'b2': break;
    case 'c1': { man({ L: 'hang', R: 'hang' }, al(-4.25, 0, -8.15), { back: true });
      P('coach', 41, { expr: 'yell', L: 'hang', R: 'hang', facing: 0.3, look: 0.4, tilt: 4 }, al(-4.95, 0, -8.8));
      const k = q(E.back(ramp(f, 186, 194)), 2), pts = c1Anchors().map((P_) => proj(cm, P_).map((v) => Math.round(v)));
      out.push(OV('ca' + k + pts.flat().join(','), coachArmFX(pts, k), cm, 0, 0, 1, { wide: true, order: 9, tint })); break; }
    case 'c2': { const pt = f >= 236; P('coach', 41, { expr: pt ? 'angry' : 'yell', L: 'grab', R: pt ? 'point' : 'hang', facing: 0.2, look: pt ? 0.7 : 0.2, headTilt: pt ? 5 : 0 }, al(-5.0, 0, -8.75));
      const b1 = pop(f, 222), b2 = pop(f, 238);
      if (f < 238) out.push(OV('gb' + b1, bubbleFX('GET OPEN!', b1, 1, -1), cm, 0.1, 0.62, 0.32, { wide: true }));
      else out.push(OV('tb' + b2, bubbleFX('TAKE THE SHOT!', b2 * 0.9, 1, -1), cm, 0.05, 0.62, 0.32, { wide: true })); break; }
    case 'd1': { const z = DZ(f);
      man({ expr: f < 288 ? 'dread' : 'weary', sweat: true, drip: ph(0.07), flush: 0.5, L: 'hang', R: 'hang', step: stepW(1.6, 269), facing: 0, look: 0.2 }, al(-3.05, 0, z));
      P('opp2', 33, { expr: 'smirk', L: 'cross', R: 'cross' }, al(-3.8, 0, -7.1)); P('mate', 21, { expr: 'focused', L: 'hip', R: 'hip' }, al(-2.3, 0, -7.2)); D({ expr: 'glare', L: 'hang', R: 'hang' }, al(-3.2, 0, -9.6), { s: DS }); break; }
    case 'e1': { const giv = f >= 334;
      P('mate', 21, { expr: 'focused', L: 'hold', R: 'hold', ball: giv ? 'chest' : undefined, facing: 0.4, look: 0.5 }, al(6.0, 0, -8.05));
      P('ref', 51, { expr: 'focused', L: 'hold', R: 'hold', ball: giv ? undefined : 'chest', facing: -0.5, look: -0.6 }, al(6.75, 0, -7.75));
      A('opp3', 37, { expr: 'smirk', sit: true, L: 'cross', R: 'cross' }, al(7.7, -0.11, -9.22), { s: PS * 0.95 }); break; }
    case 'e2': P('ref', 51, { expr: 'yell', L: f < 368 ? 'up' : 'point', R: 'blow', facing: -0.2, look: -0.2, lines: lines(361, 372) }, al(6.75, 0, -7.75)); break;
    case 'f1': { const dn = E.easeOut(ramp(f, 395, 410)); D({ expr: f < 410 ? 'glare' : 'smirk', L: dn > 0.3 ? 'defend' : 'hang', R: dn > 0.3 ? 'defend' : 'hang', crouch: q(0.22 * dn, 2), facing: -0.2, look: -0.4 }, al(10.0, 0, 4.65)); break; }
    case 'f2': D({ expr: f < 446 ? 'smirk' : 'sly', L: 'defend', R: 'defend', crouch: 0.22, facing: -0.3, look: -0.5 }, al(10.0, 0, 4.65));
      out.push(OVT('bd' + pop(f, 436), cm, 0, 0.66, 0.06, 'BEST DEFENDER', '#4a2a7a', '#ffffff', pop(f, 436))); break;
    case 'g1': { const [x, z, u] = runP(f), runs = u < 0.98, Pm = [x, 0, z], Dp = va(va(Pm, vm(RN, 0.6)), vm(RD, 1.05));
      man({ expr: f < 490 ? 'desperate' : 'grimace', sweat: true, drip: ph(0.1), flush: 0.6, L: runs ? 'run' : 'hang', R: runs ? 'run' : 'hang', step: runs ? stepW(7, 464) : 0, tilt: runs ? -11 : 0, facing: 0.8, look: 0.8 }, al(...Pm));
      D({ expr: 'glare', solidArm: true, L: runs ? 'run' : 'defend', R: runs ? 'run' : 'defend', step: runs ? stepW(7, 470) : 0, crouch: runs ? 0 : 0.2, facing: 0.6, look: 0.4 }, al(...Dp)); break; }
    case 'g2': { const s = SHUF(f), s2 = SHUF(f - 3);
      man({ L: 'hang', R: 'hang', step: q(((f - 529) * 0.03) % 1, 2), crouch: 0.1 }, al(MX + s, 0, MZ), { back: true });
      D({ expr: f < 560 ? 'glare' : 'smirk', L: 'defend', R: 'defend', crouch: 0.22, step: q(((f - 526) * 0.03) % 1, 2), facing: 0, look: q(0.3 * Math.sign(s2), 1) }, al(MX + s2, 0, 5.95)); break; }
    case 'h1': { const x = lerp(6.6, 9.9, ramp(f, 592, 639)), bo = q(Math.abs(Math.sin(f * 0.28)), 2);
      P('mate', 21, { expr: 'angry', L: 'run', R: 'dribble', ball: 'dribble', bounce: bo, step: stepW(5, 592), tilt: 6, facing: 0.6, look: 0.6 }, al(x, 0, 0.35));
      P('opp2', 33, { expr: 'glare', L: 'defend', R: 'defend', crouch: 0.2, step: stepW(4, 592), facing: -0.6, look: -0.6 }, al(x + 0.9, 0, -0.55)); break; }
    case 'h2': { const u = E.smooth(ramp(f, 652, 690)), runs = u > 0.02 && u < 0.98, dp = [lerp(MX - 0.25, 10.75, u), 0, lerp(5.95, 0.95, u)];
      man({ L: 'hang', R: 'hang', crouch: 0.08 }, al(MX, 0, MZ), { back: true });
      D({ expr: 'glare', L: runs ? 'run' : u >= 0.98 ? 'block' : 'defend', R: runs ? 'run' : u >= 0.98 ? 'defend' : 'defend', step: runs ? stepW(6, 652) : 0, crouch: runs ? 0 : 0.18, facing: -0.6, look: -0.6 }, al(...dp));
      P('mate', 21, { expr: 'grimace', L: 'hold', R: 'hold', ball: 'chest', facing: 0.4, look: 0.5 }, al(10.1, 0, 0.35));
      P('opp2', 33, { expr: 'angry', L: 'block', R: 'defend', crouch: 0.12, facing: 0.4, look: 0.4 }, al(9.55, 0, 0.95)); break; }
    case 'i1': man({ expr: f < 722 ? 'desperate' : 'hopeful', sweat: true, drip: ph(0.08), flush: 0.55, L: 'wave', R: 'wave', wv: q(f * 0.55, 2), bob: q(0.035 * Math.abs(Math.sin(f * 0.275)), 3), tilt: q(4 * Math.sin(f * 0.5), 1), lines: lines(712, 735), facing: -0.3, look: -0.4 }, al(MX, 0, MZ)); break;
    case 'j1': { const thrown = f >= 770;
      P('mate', 21, { expr: thrown ? 'yell' : 'grimace', L: thrown ? 'reach' : 'hold', R: thrown ? 'point' : 'hold', ball: thrown ? undefined : 'chest', facing: 0.5, look: 0.7 }, al(10.15, 0, 0.4));
      D({ expr: 'angry', L: 'block', R: 'defend', crouch: 0.1, facing: -0.4, look: -0.4 }, al(10.75, 0, 0.75));
      P('opp2', 33, { expr: 'glare', L: 'defend', R: 'block', crouch: 0.12, facing: 0.3, look: 0.3 }, al(9.7, 0, -0.25)); break; }
    case 'j2': { const u = E.smooth(ramp(f, 780, 822)), runs = u < 0.98;
      D({ expr: 'angry', L: 'run', R: 'run', step: stepW(8, 780), tilt: -8, facing: 0.6, look: 0.6 }, al(lerp(10.9, 11.95, u), 0, lerp(1.3, 5.5, u)));
      if (f > 806) man({ expr: 'startled', sweat: true, flush: 0.5, L: 'catch', R: 'catch' }, al(MX, 0, MZ)); break; }
    case 'k1': { const got = f >= 822; man({ expr: got ? (f < 832 ? 'startled' : 'focused') : 'startled', sweat: true, drip: ph(0.08), flush: 0.55, L: 'catch', R: 'catch', ball: got ? 'catch' : undefined, lines: lines(822, 834), facing: 0.1, look: 0.2 }, al(MX, 0, MZ)); break; }
    case 'l1': { const u = E.smooth(ramp(f, 866, 902)), runs = u < 0.97;
      man({ expr: f < 885 ? 'scared' : 'horror', sweat: true, drip: ph(0.08), flush: 0.6, L: 'hold', R: 'hold', ball: 'chest', facing: -0.4, look: -0.5 }, al(MX, 0, MZ));
      D({ expr: 'angry', bandUp: true, L: runs ? 'run' : 'block', R: runs ? 'run' : 'grab', step: runs ? stepW(8, 866) : 0, tilt: runs ? -7 : 0, facing: 0.5, look: 0.5 }, al(lerp(12.0, 12.15, u), 0, lerp(2.6, 5.95, u)));
      P('mate', 21, { expr: 'worried', L: 'hang', R: 'hang' }, al(9.9, 0, 0.6)); P('opp2', 33, { expr: 'glare', L: 'hip', R: 'hip' }, al(9.3, 0, 0.1)); break; }
    case 'm1': { const fk = f >= 917 && f < 931;
      man({ expr: fk ? 'focused' : 'dread', sweat: true, drip: ph(0.08), flush: 0.6, L: fk ? 'shoot' : 'hold', R: fk ? 'shoot' : 'hold', ball: fk ? 'up' : 'chest', crouch: fk ? 0 : 0.1, facing: -0.5, look: -0.6 }, al(MX, 0, MZ));
      D({ expr: f < 928 ? 'glare' : 'smirk', L: f >= 922 ? 'block' : 'defend', R: 'defend', crouch: 0.2, facing: 0.5, look: 0.6 }, al(12.15, 0, 6.05)); break; }
    case 'm2': D({ expr: f < 956 ? 'smirk' : 'sly', L: 'defend', R: f >= 950 ? 'no' : 'defend', crouch: 0.18, headTilt: q(6 * Math.sin(f * 0.4), 1), facing: 0.3, look: 0.4 }, al(12.15, 0, 5.95)); break;
    case 'n1': { const x = SX(f), dr = false, bo = dr ? q(Math.sin(Math.PI * ramp(f, 1004, 1022)), 2) : 0, lunge = E.easeOut(ramp(f, 1026, 1044));
      man({ expr: f < 1010 ? 'focused' : f < 1030 ? 'grimace' : 'dread', sweat: true, drip: ph(0.08), flush: 0.6, L: dr ? 'hang' : 'hold', R: dr ? 'dribble' : 'hold', ball: dr ? 'dribble' : 'chest', bounce: dr ? bo : undefined, step: f > 1015 && f < 1032 ? stepW(4, 1015) : 0, crouch: 0.1, tilt: f > 1015 && f < 1032 ? 8 : 0, facing: -0.3, look: -0.4 }, al(x, 0, MZ));
      D({ expr: f < 1030 ? 'smirk' : 'startled', solidArm: true, L: 'defend', R: lunge > 0.2 ? 'block' : 'defend', crouch: 0.2, tilt: q(-6 * lunge, 1), facing: 0.4, look: 0.4 }, al(lerp(12.15, 11.55, lunge), 0, 5.95)); break; }
    case 'o1': { const jit = 0.007 * Math.sin(f * 2.3), cc = f >= 1066;
      man({ expr: 'dread', sweat: true, flush: 0.6, L: 'hold', R: 'hold', ball: 'chest', crouch: 0.12, concrete: cc, tilt: q(1.2 * Math.sin(f * 1.9), 1) }, al(MX2 + jit, 0, MZ));
      fx('sh' + ph(0.25), shakeFX(ph(0.25)), al(MX2, 0, MZ + 0.04), HS, { face: true, order: 7 });
      if (cc) out.push(OVT('cc' + pop(f, 1068), cm, 0, 0.62, 0.06, 'CONCRETE', '#8a8a86', '#ffffff', pop(f, 1068))); break; }
    case 'p1': { const y = JUMP(f), up = f >= 1119, ri = f >= 1110 && !up, rk = q(E.smooth(ramp(f, 1110, 1119)), 2); man({ expr: f < 1119 ? 'dread' : f < 1136 ? 'grimace' : 'focused', sweat: true, drip: ph(0.08), flush: 0.6, L: up ? 'shoot' : ri ? 'rise' : 'hold', R: up ? 'shoot' : ri ? 'rise' : 'hold', ball: up ? 'up' : ri ? 'rise' : 'chest', rk: ri ? rk : undefined, crouch: f < 1116 ? q(0.25 * ramp(f, 1100, 1116), 2) : 0, facing: -0.3, look: -0.5 }, al(MX2, y, MZ));
      D({ expr: 'angry', solidArm: true, L: f >= 1122 ? 'block' : 'defend', R: 'defend', crouch: f < 1124 ? 0.2 : 0, facing: 0.4, look: 0.5 }, al(MX2 - 0.05, DJUMP(f), 5.95)); break; }
    case 'q1': { const y = JUMP(f), rel = f >= 1176; man({ expr: rel ? 'startled' : 'focused', sweat: true, drip: ph(0.06), flush: 0.6, L: 'shoot', R: 'shoot', ball: rel ? undefined : 'up', facing: -0.3, look: -0.4 }, al(MX2, y, MZ));
      const rz = 0.35 * E.smooth(ramp(f, 1162, 1176)), Dq = al(MX2 + 0.1, DJUMP(f) + rz, 6.5);   // raised so his head + shoulder stay in frame under the contesting arm
      D({ expr: f < 1185 ? 'angry' : 'horror', solidArm: true, L: f >= 1178 ? 'hang' : 'block', R: 'defend', facing: 0.4, look: 0.5 }, Dq);
      if (f >= 1178) { const b = shotPos(shotU(Math.min(f, 1192))), B = camBasis(cm), hp = va(al(...b), va(vm(B.rt, -0.22), [0, -0.13, 0])), k = q(E.smooth(ramp(f, 1178, 1190)), 2);
        const M = 0.000675, palm = va(hp, va(vm(B.rt, (330 + 110 * k - 300) * M - 0.14), vm(B.up, (1000 - (560 - 60 * k)) * M - 0.16))), sh = va(Dq, va([0, 1.2, 0], vm(B.rt, ARMX))),
          z = vd(vs(palm, cm.pos), B.fw), ppm = 960 / (z * Math.tan(cm.fov * Math.PI / 360)), S_ = proj(cm, sh).map(Math.round), P_ = proj(cm, palm).map(Math.round), pp = q(ppm, 0);
        const hw = va(Dq, [0, 1.636, 0]), hz = vd(vs(hw, cm.pos), B.fw), HD = [...proj(cm, hw).map(Math.round), Math.round(0.28 * 960 / (hz * Math.tan(cm.fov * Math.PI / 360)))];
        out.push(OV('arm' + S_.join(',') + ',' + P_.join(',') + ',' + pp + ',' + HD.join(','), armFX(S_, P_, pp, HD), cm, 0, 0, 1, { wide: true, order: 7 }));
        if (f >= 1192) fx('in' + pop(f, 1192), inchFX(pop(f, 1192) * 0.9), va(al(...b), va(vm(B.rt, -0.1), [0, 0.16, 0])), 0.16, { face: true, wide: true, order: 8 }); } break; }
    case 'r1': man({ expr: 'horror', L: f < 1240 ? 'shoot' : 'hang', R: f < 1240 ? 'shoot' : 'hang' }, al(MX2, JUMP(f), MZ));
      D({ expr: 'horror', L: 'hang', R: 'hang' }, al(MX2 - 0.6, DJUMP(f), 6.1)); break;
  }
  // score bug in the top corner during scenes 1-2 (frames 0-183)
  if (f < 184 || f >= 5000) out.push(OV('bug' + clockTxt(f), bugFX(clockTxt(f)), cm, 0.5, 0.875, 0.2, { wide: true, order: 9 }));
  // LED countdown pops on each spoken count
  for (const [f0, t] of COUNTS) if (f >= f0 && f < f0 + 34) { const k = pop(f, f0, 5), a = q(1 - ramp(f, f0 + 28, f0 + 34), 2); out.push(OV('tm' + t + k + a, timerFX(t, k), cm, 0, id === 'r1' ? 0.74 : 0.6, 0.2, { wide: true, order: 9, alpha: a })); }
  return out; };
export const fxAt = () => [];
