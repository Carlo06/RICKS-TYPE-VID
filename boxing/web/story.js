// ROUND ONE -- "What if you had to fight a heavyweight champion using only your footwork?" Narrator 1.2x + Milo's lines (Little Dude II), 97.8 s, 2935 frames.
// Hero: MILO (outfit 'milo') with red gloves. Champion: 'champ' (huge, black gloves). Set: championship ring BOX (part_world10.js).
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { BOX } from './places.js';
import { TK } from './talk.js';
export const FPS = 30, DECK = 0, TOTAL = 2935;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const al = off(BOX);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vd = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';
const RH = 0.9, RS = 3.05;                       // canvas height, half-size inside the ropes
const RG = '#d22a2a', BG = '#1c1c22';            // Milo's red gloves, the champion's black gloves
const HS = 0.85, CS = 1.3, FS = 1.0, KS = 0.95;  // Milo / champion / referee / coach card scales
const STOOL = [-2.42, 2.42];                     // Milo's seat in the red corner (card sits just in front of the stool)
const BSTOOL = [2.42, -2.42];

// [id, a, b, light]
const T = [
  ['a1', 0, 52, 'tense'], ['a2', 53, 97, 'ring'], ['a3', 98, 150, 'hot'], ['a4', 151, 226, 'cool'],
  ['b1', 227, 311, 'ring'], ['b2', 312, 379, 'cool'],
  ['c1', 380, 439, 'hot'], ['c2', 440, 506, 'ring'],
  ['d1', 507, 535, 'warm'], ['d2', 536, 591, 'hot'],
  ['e1', 592, 648, 'tense'], ['e2', 649, 701, 'cool'], ['e3', 702, 742, 'warm'],
  ['f1', 743, 799, 'ring'], ['f2', 800, 855, 'cool'],
  ['g1', 856, 925, 'ring'], ['g2', 926, 965, 'tense'],
  ['h1', 966, 1055, 'cool'], ['h2', 1056, 1129, 'cool'],
  ['i1', 1130, 1169, 'warm'], ['i2', 1170, 1225, 'hot'],
  ['j1', 1226, 1273, 'tense'], ['j2', 1274, 1323, 'red'], ['j3', 1324, 1396, 'warm'],
  ['k1', 1397, 1445, 'tense'], ['k2', 1446, 1539, 'ring'],
  ['l1', 1540, 1587, 'cool'], ['l2', 1588, 1643, 'tense'],
  ['m1', 1644, 1699, 'tense'], ['m2', 1700, 1772, 'hot'],
  ['n1', 1773, 1809, 'tense'], ['n2', 1810, 1849, 'cool'],
  ['o1', 1850, 1886, 'red'], ['o2', 1887, 1938, 'red'],
  ['p1', 1939, 1991, 'hot'], ['p2', 1992, 2020, 'tense'],
  ['q1', 2021, 2057, 'hot'], ['q2', 2058, 2110, 'red'],
  ['r1', 2111, 2157, 'cool'], ['r2', 2158, 2230, 'warm'], ['r3', 2231, 2284, 'hot'], ['r4', 2285, 2355, 'ring'],
  ['s1', 2356, 2416, 'warm'], ['s2', 2417, 2444, 'hot'], ['s3', 2445, 2516, 'ring'],
  ['t1', 2517, 2570, 'tense'], ['t2', 2571, 2604, 'warm'], ['t3', 2605, 2679, 'ring'], ['t4', 2680, 2739, 'cool'],
  ['u1', 2740, 2804, 'warm'], ['u2', 2805, 2846, 'tense'], ['u3', 2847, 2898, 'red'], ['u4', 2899, 2934, 'tense'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights (indoor arena: spotlight truss over the ring, dark bowl) ----------
const RING = { az: 35, el: 76, sky: '#d6dcee', ground: '#2a3050', hemi: 1.05, sun: '#fff4e2', sunI: 2.6, fog: '#100e16', fogNear: 30, fogFar: 120, skyTop: '#06060a', skyHor: '#141020', sat: 1.15, vig: 0.4, shadowExt: 9, candles: false, clouds: false, bloom: 1.8, gain: '#fff8f0', sunSize: 0 };
export const LIGHTS = {
  ring: { ...RING },
  warm: { ...RING, az: 120, sun: '#ffe6c4', hemi: 1.0, gain: '#fff0dc', sat: 1.2, bloom: 1.9 },
  cool: { ...RING, az: 250, sun: '#eef2ff', hemi: 1.1, sky: '#cfd8f4', gain: '#f2f6ff', sat: 1.1 },
  hot: { ...RING, az: 300, el: 70, sun: '#fff0d0', sunI: 2.9, hemi: 1.0, gain: '#fff4e4', sat: 1.22, bloom: 2.2, vig: 0.44 },
  tense: { ...RING, az: 200, el: 66, sun: '#ffeedd', sunI: 2.3, hemi: 0.84, gain: '#fff2ea', sat: 1.12, vig: 0.5, bloom: 1.9 },
  red: { ...RING, az: 160, el: 72, sun: '#ffd8c8', sunI: 2.4, hemi: 0.8, gain: '#ffe4da', sat: 1.18, vig: 0.54, bloom: 2.0 },
  dim: { ...RING, az: 215, el: 58, sun: '#fff2e0', sunI: 2.6, hemi: 0.62, gain: '#f4ecf0', sat: 1.08, vig: 0.58, bloom: 2.0 },
};
export const lightFor = (S, f) => { f = f ?? S.a; const L = { ...LIGHTS[S.light] };
  if (S.id === 'q1') L.sat = 0.85;                                   // bullet time: drained colour
  return L; };
const TINT = { tense: '#fff4ee', cool: '#f4f6ff', red: '#fff0ec', dim: '#f0ecf2' };

// ---------- camera rig: orbit about a target (local ring coords; yaw 0 = camera on +z looking -z, screen right = +x) ----------
// Measured heights above the canvas: Milo eyes 1.40 / top 1.64 (sitting 1.10 / 1.34); champion eyes 2.14 / top 2.50 (CS 1.3); ref eyes 1.65.
const RAD = Math.PI / 180;
const orb = (t, yaw, p, d, fov, free) => { const y = yaw * RAD, pp = p * RAD, dir = [Math.sin(y) * Math.cos(pp), Math.sin(pp), Math.cos(y) * Math.cos(pp)];
  if (!free && t[1] + d * dir[1] < RH + 1.5) { let dm = d; for (const k of [0, 2]) if (Math.abs(dir[k]) > 1e-4) { const lim = (Math.sign(dir[k]) * 2.82 - t[k]) / dir[k]; if (lim > 0) dm = Math.min(dm, lim); }
    if (dm < d) { fov = Math.min(84, 2 * Math.atan(Math.tan(fov * RAD / 2) * d / dm) / RAD); d = dm; } }   // keep the camera inside the ropes: dolly in + widen instead
  return { pos: al(t[0] + d * dir[0], t[1] + d * dir[1], t[2] + d * dir[2]), look: al(...t), fov }; };
const LV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => lerp(v, b[i], u)) : lerp(a, b, u));
// O(f, f0, f1, [t, yaw, pitch, dist, fov] start, ... end, ease)
const O = (f, f0, f1, A, B, ease = 'smooth', free) => { const u = E[ease](ramp(f, f0, f1)); return orb(LV(A[0], B[0], u), LV(A[1], B[1], u), LV(A[2], B[2], u), LV(A[3], B[3], u), LV(A[4], B[4], u), free); };
const M0 = [-0.75, 0.45];
const mY = (y) => RH + y;
const ZS = -1.6;                                              // side-view fight line (camera on +z, inside the ropes)
// ECU on Milo sitting on his stool (scene 1 + the loop end): camera towards ring centre, the red corner pad behind him
const a1cam = (t) => orb([STOOL[0] + 0.02, mY(1.22), STOOL[1] - 0.02], 135 + 0.04 * t, 3 - 0.02 * t, 1.25 - 0.0035 * t, 40 - 0.03 * t);
// put B behind A along a camera yaw (depth back, side offset to screen right)
const behind = (A, yaw, back, side) => { const y = yaw * RAD; return [A[0] - Math.sin(y) * back + Math.cos(y) * side, A[1] - Math.cos(y) * back - Math.sin(y) * side]; };
const I1Y = 20, K1Y = 315;

// ---------- choreography (pure functions of f) ----------
const bounce = (f, amp = 0.035, sp = 0.36) => amp * Math.abs(Math.sin(f * sp));
const pk = (f, f0, up = 4, hold = 4, dn = 8) => (f < f0 ? 0 : f < f0 + up ? E.easeOut((f - f0) / up) : f < f0 + up + hold ? 1 : 1 - E.smooth((f - f0 - up - hold) / dn));
// circling (g1): the champion turns at centre while Milo orbits him
const CIRC = (f) => { const u = E.smooth(ramp(f, 860, 960)); return -125 + 200 * u; };   // Milo's angle (deg) around the champion
const circP = (f) => { const a = CIRC(f) * RAD; return [0.1 + 1.45 * Math.cos(a), 0.1 + 1.45 * Math.sin(a)]; };
// side-view lunge study (h1/h2)
const lunge = (f) => E.easeOut(ramp(f, 1010, 1024)) - 0.25 * E.smooth(ramp(f, 1030, 1050));
const hX = (f) => { const c = lerp(0.75, 0.1, lunge(f)) - 0.5 * E.smooth(ramp(f, 1080, 1110)); const m = lerp(-0.55, -1.05, E.easeOut(ramp(f, 1012, 1022))) - 0.12 * Math.floor(clamp((f - 1060) / 14, 0, 4)) - 0.12 * E.smooth(((f - 1060) % 14) / 8) * (f > 1060 && f < 1116 ? 1 : 0); return { c, m }; };
// cornering (l1-o2): Milo is pushed into the neutral corner (-x,-z)
const CORN = [-2.45, -2.45];
const cornU = (f) => E.smooth(ramp(f, 1540, 1900));
const miloCorner = (f) => [lerp(-0.9, CORN[0] + 0.15, cornU(f)), lerp(0.2, CORN[1] + 0.15, cornU(f))];
const champCorner = (f) => [lerp(0.9, CORN[0] + 1.25, cornU(f)), lerp(0.6, CORN[1] + 1.25, cornU(f))];
// the pivot (r2): Milo arcs around the punch and out past the champion's shoulder
const PIV = (f) => E.smooth(ramp(f, 2166, 2212));
const pivotM = (f) => { const a = (-135 + 150 * PIV(f)) * RAD, c = [CORN[0] + 1.15, CORN[1] + 1.15]; return [c[0] + 0.95 * Math.cos(a) * (1 - 0.1 * PIV(f)), c[1] + 0.95 * Math.sin(a)]; };

// ---------- camera ----------
const C = {
  a2: (f) => O(f, 53, 97, [[M0[0], mY(0.25), M0[1]], 20, 4, 1.05, 46], [[M0[0], mY(0.3), M0[1]], 34, 5, 0.95, 46]),
  a3: (f) => O(f, 98, 150, [[0.4, mY(1.35), -0.9], 10, -8, 3.4, 56], [[0.4, mY(1.4), -0.9], 4, -5, 3.0, 52]),
  a4: (f) => O(f, 151, 226, [[STOOL[0] + 0.02, mY(1.2), STOOL[1] - 0.02], 118, 5, 1.6, 40], [[STOOL[0] + 0.02, mY(1.2), STOOL[1] - 0.02], 132, 4, 1.42, 38]),
  b1: (f) => O(f, 227, 311, [[-0.02, mY(1.3), -1.5], -4, 5, 4.2, 60], [[-0.02, mY(1.3), -1.5], 4, 6, 3.9, 58]),
  b2: (f) => O(f, 312, 379, [[-0.9, mY(0.95), 0.3], 28, -6, 2.3, 52], [[-0.9, mY(0.95), 0.3], 12, -3, 2.1, 50]),
  c1: (f) => O(f, 380, 439, [[2.2, mY(1.75), -2.2], -45, -22, 3.0, 64], [[2.2, mY(1.85), -2.2], -36, -18, 2.6, 60]),
  c2: (f) => O(f, 440, 506, [[0.3, mY(0.6), -0.3], 148, 34, 12, 56], [[0.2, mY(0.8), -0.2], 136, 30, 8.5, 56], 'smooth', true),
  d2: (f) => { const u = E.smooth(ramp(f, 536, 591)); return { pos: al(-0.4 + 0.2 * u, mY(0.32), 2.4), look: al(0.7, mY(1.35 + 0.1 * u), -1.3), fov: 66 - 4 * u }; },
  e1: (f) => { const y = 138; return O(f, 592, 648, [[-0.3, mY(1.2), 0.2], y, 27, 3.6, 50], [[-0.3, mY(1.2), 0.2], y - 4, 28, 3.4, 48]); },
  e2: (f) => O(f, 649, 701, [[-0.95, mY(1.2), 0.65], -12, 2, 1.9, 44], [[-0.95, mY(1.2), 0.75], -4, 2, 1.75, 42]),
  e3: (f) => O(f, 702, 742, [[-0.95, mY(1.2), 0.75], 18, 4, 1.55, 42], [[-0.95, mY(1.2), 0.75], 8, 3, 1.4, 40]),
  f1: (f) => O(f, 743, 799, [[0.05, mY(0.95), ZS], -4, -3, 4.4, 58], [[-0.45, mY(0.95), ZS], 4, -2, 4.3, 58], 'linear'),
  f2: (f) => O(f, 800, 855, [[-0.35, mY(1.2), ZS], 2, 3, 4.4, 62], [[-0.35, mY(1.2), ZS], -4, 4, 4.2, 60]),
  g1: (f) => O(f, 856, 925, [[0.1, mY(0.3), 0.1], 10, 72, 7.4, 52], [[0.1, mY(0.3), 0.1], 40, 70, 7.0, 52]),
  g2: (f) => O(f, 926, 965, [[-0.2, mY(1.55), -0.2], 22, 6, 3.6, 54], [[-0.3, mY(1.5), -0.3], 34, 5, 3.4, 56]),
  h1: (f) => O(f, 966, 1055, [[0.12, mY(1.15), ZS], 0, 4, 4.4, 62], [[-0.3, mY(1.15), ZS], 0, 4, 4.4, 62], 'linear'),
  h2: (f) => O(f, 1056, 1129, [[-0.3, mY(1.15), ZS], 0, 4, 4.4, 62], [[-0.75, mY(1.15), ZS], 0, 4, 4.4, 62], 'linear'),
  i1: (f) => O(f, 1130, 1169, [[-0.9, mY(1.2), 0.6], I1Y + 6, 3, 1.75, 44], [[-0.9, mY(1.2), 0.6], I1Y - 2, 2, 1.55, 42]),
  i2: (f) => O(f, 1170, 1225, [[0.0, mY(1.1), ZS], 12, 2, 4.4, 58], [[-0.05, mY(1.1), ZS], -2, 3, 4.3, 58]),
  j1: (f) => O(f, 1226, 1273, [[-0.9, mY(1.2), 0.3], 10, 2, 1.6, 42], [[-0.9, mY(1.18), 0.3], 2, 1, 1.45, 40]),
  j2: (f) => O(f, 1274, 1323, [[-0.9, mY(0.2), 0.3], 16, 6, 0.95, 46], [[-0.9, mY(0.24), 0.3], 6, 8, 0.85, 44]),
  j3: (f) => O(f, 1324, 1396, [[-0.9, mY(0.85), 0.3], -16, 2, 2.6, 48], [[-0.9, mY(0.85), 0.3], -6, 3, 2.35, 48]),
  k1: (f) => O(f, 1397, 1445, [[-0.6, mY(1.85), 0.6], K1Y, 0, 2.0, 40], [[-0.6, mY(1.88), 0.6], K1Y + 6, 0, 1.7, 38]),
  k2: (f) => O(f, 1446, 1539, [[0.0, mY(1.3), 0.1], -100, 3, 4.6, 56], [[0.0, mY(1.3), 0.1], -88, 3, 4.2, 56]),
  l1: (f) => O(f, 1540, 1587, [[-0.5, mY(0.2), -0.4], 45, 58, 8.0, 54], [[-0.7, mY(0.2), -0.6], 45, 56, 7.0, 54], 'smooth', true),
  l2: (f) => { const m = miloCorner(f), c = champCorner(f); return orb([lerp(m[0], c[0], 0.6), mY(1.2), lerp(m[1], c[1], 0.6)], 135 - 90, 2, 4.4, 60); },
  m1: (f) => { const u = E.smooth(ramp(f, 1644, 1699)), d = lerp(5.6, 3.6, u), fov = 2 * Math.atan(Math.tan(22 * RAD) * 5.6 / d) / RAD; const m = miloCorner(f); return orb([m[0], mY(1.3), m[1]], 55, 2, d, fov, true); },
  m2: (f) => { const m = miloCorner(f), c = champCorner(f), t = [lerp(m[0], c[0], 0.45), mY(1.25), lerp(m[1], c[1], 0.45)]; return O(f, 1700, 1772, [t, 45 - 70, 4, 4.4, 64], [t, 45 - 50, 4, 4.2, 64]); },
  n1: (f) => { const m = miloCorner(f); return O(f, 1773, 1809, [[m[0], mY(1.3), m[1]], 45, 3, 1.4, 40], [[m[0], mY(1.3), m[1]], 52, 2, 1.3, 38]); },
  n2: (f) => { const m = miloCorner(f); return O(f, 1810, 1849, [[m[0], mY(0.32), m[1]], 30, 4, 1.4, 46], [[m[0], mY(0.42), m[1]], 55, 10, 1.25, 46]); },
  o1: (f) => { const m = miloCorner(f); return O(f, 1850, 1886, [[m[0] + 0.05, mY(1.15), m[1] + 0.05], 75, -14, 2.0, 54], [[m[0] + 0.05, mY(1.2), m[1] + 0.05], 62, -12, 1.8, 52]); },
  o2: (f) => O(f, 1887, 1938, [[CORN[0] + 0.9, mY(1.25), CORN[1] + 0.9], 112, 3, 4.3, 64], [[CORN[0] + 0.9, mY(1.3), CORN[1] + 0.9], 102, 2, 4.0, 62]),
  p1: (f) => { const u = E.smooth(ramp(f, 1939, 1991)); return { pos: al(CORN[0] - 0.5, mY(2.75), CORN[1] - 0.5), look: al(-0.9, mY(1.35 + 0.2 * u), -0.9), fov: 62 - 4 * u }; },
  p2: (f) => { const m = miloCorner(f); return O(f, 1992, 2020, [[m[0], mY(1.3), m[1]], 40, 2, 1.35, 38], [[m[0], mY(1.3), m[1]], 46, 1, 1.22, 36]); },
  q1: (f) => { const m = miloCorner(f); return O(f, 2021, 2057, [[m[0] + 0.1, mY(1.3), m[1] + 0.1], 70, 3, 1.3, 40], [[m[0] + 0.1, mY(1.3), m[1] + 0.1], 56, 2, 1.18, 38], 'linear'); },
  q2: (f) => { const c = champCorner(f); return O(f, 2058, 2110, [[c[0], mY(1.75), c[1]], 218, -20, 2.4, 62], [[c[0], mY(1.9), c[1]], 230, -22, 2.1, 62], 'smooth', true); },
  r1: (f) => O(f, 2111, 2157, [[CORN[0] + 1.0, mY(0.3), CORN[1] + 1.0], 225, 74, 5.4, 54], [[CORN[0] + 1.0, mY(0.3), CORN[1] + 1.0], 240, 72, 5.0, 54], 'smooth', true),
  r2: (f) => O(f, 2158, 2230, [[CORN[0] + 1.3, mY(1.1), CORN[1] + 1.1], 108, 4, 3.9, 52], [[CORN[0] + 1.4, mY(1.1), CORN[1] + 1.3], 100, 4, 3.7, 52]),
  r3: (f) => { const u = E.smooth(ramp(f, 2231, 2284)); return { pos: al(0.9 - 0.2 * u, mY(0.45), 0.5 - 0.2 * u), look: al(-1.7, mY(1.25), -1.7), fov: 62 - 3 * u }; },
  r4: (f) => O(f, 2285, 2355, [[-0.8, mY(0.9), -0.8], 30, 18, 6.4, 54], [[-0.6, mY(0.95), -0.6], 42, 14, 5.4, 52]),
  s1: (f) => O(f, 2356, 2416, [[-0.4, mY(1.0), 0.6], 22, 3, 2.35, 46], [[-0.4, mY(1.0), 0.6], 8, 3, 2.05, 44]),
  s2: (f) => O(f, 2417, 2444, [[-1.2, mY(1.5), -1.1], 50, -10, 4.4, 60], [[-0.6, mY(1.5), -0.5], 44, -10, 3.9, 60], 'easeOut'),
  s3: (f) => O(f, 2445, 2516, [[0.1, mY(1.1), ZS], 8, 3, 4.4, 58], [[0.0, mY(1.1), ZS], -6, 3, 4.3, 58], 'linear'),
  t1: (f) => O(f, 2517, 2570, [[-0.3, mY(0.9), 0.3], 20, 6, 2.6, 46], [[-0.3, mY(0.82), 0.3], 10, 10, 2.3, 46]),
  t3: (f) => O(f, 2605, 2679, [[0, mY(0.6), 0], 40, 42, 9.5, 56], [[0, mY(0.7), 0], 58, 36, 8.0, 56]),
  t4: (f) => { const u = E.smooth(ramp(f, 2680, 2739)); return { pos: al(-1.2 + 0.4 * u, 6.0 + 0.6 * u, 9.0 - 1.2 * u), look: al(0, 11.5, 2.81), fov: 44 - 4 * u }; },
  u1: (f) => O(f, 2740, 2804, [[STOOL[0] + 0.15, mY(1.15), STOOL[1] + 0.05], 128, 6, 2.6, 48], [[STOOL[0] + 0.15, mY(1.15), STOOL[1] + 0.05], 140, 5, 2.2, 44]),
  u2: (f) => O(f, 2805, 2846, [[BSTOOL[0] - 0.1, mY(1.3), BSTOOL[1] + 0.1], -45, 2, 4.4, 50], [[BSTOOL[0] - 0.1, mY(1.55), BSTOOL[1] + 0.1], -50, 0, 3.6, 48]),
  u3: (f) => O(f, 2847, 2898, [[BSTOOL[0] - 0.2, mY(1.85), BSTOOL[1] + 0.2], -45, -4, 2.0, 40], [[BSTOOL[0] - 0.2, mY(1.92), BSTOOL[1] + 0.2], -40, -3, 1.45, 38]),
};
const KICKS = [{ f: 0, a: 0.02 }, { f: 26, a: 0.03 }, { f: 128, a: 0.04 }, { f: 510, a: 0.025 }, { f: 612, a: 0.03 }, { f: 1018, a: 0.025 }, { f: 2040, a: 0.02 }, { f: 2262, a: 0.04 }, { f: 2452, a: 0.03 }, { f: 2471, a: 0.03 }, { f: 2575, a: 0.025 }];
const WHIPS = [{ f: 98, s: 1 }, { f: 536, s: -1 }, { f: 743, s: 1 }, { f: 926, s: -1 }, { f: 1397, s: 1 }, { f: 2231, s: -1 }, { f: 2417, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { a1: 0.5, u4: 0.4, a3: 0.3, d2: 0.45, e1: 0.3, i2: 0.35, j1: 0.3, m2: 0.3, n1: 0.35, o1: 0.4, p1: 0.25, p2: 0.4, q2: 0.35, r3: 0.45, s2: 0.4, s3: 0.25, t1: 0.3, t3: 0.2, u1: 0.25 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'a1') cm = a1cam(f);
  else if (id === 'u4') { const A_ = a1cam(f - TOTAL), u = E.smooth(ramp(f, 2899, 2926)), B_ = orb([STOOL[0] + 0.02, mY(1.05), STOOL[1] - 0.02], 150, 6, 2.4, 44);
    cm = { pos: LV(B_.pos, A_.pos, u), look: LV(B_.look, A_.look, u), fov: lerp(B_.fov, A_.fov, u) }; }
  else if (id === 'd1') { const u = E.smooth(ramp(f, 507, 535)); cm = { pos: al(0.62 + 0.08 * u, 1.08, 5.65 - 0.12 * u), look: al(0.42, 0.98, 4.85), fov: 40 - 3 * u }; }
  else if (id === 't2') { const u = E.smooth(ramp(f, 2571, 2604)); cm = { pos: al(0.25 - 0.1 * u, 1.12, 5.7 - 0.1 * u), look: al(0.42, 1.0, 4.85), fov: 44 - 3 * u }; }
  else cm = C[id](f);
  for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (id === 'r3') cm.roll += -4; if (id === 'c1') cm.roll += 3; if (id === 'q2') cm.roll += -3; if (id === 'o2') cm.roll += 2;
  const sh = SHAKE[id] || 0; if (sh) { cm.pos = va(cm.pos, [0.014 * sh * Math.sin(f * 1.7), 0.012 * sh * Math.sin(f * 2.3 + 1), 0.012 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.45 * sh * Math.sin(f * 0.9); }
  if (id === 'p1' || id === 'm1') { const t = f * 0.21; cm.pos = va(cm.pos, [0.006 * Math.sin(t * 3), 0, 0.006 * Math.cos(t * 2)]); }
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  if (f >= 2571 && f < 2575) cm.flash = 0.35 * (1 - (f - 2571) / 4);   // the bell
  if (f >= 507 && f < 511) cm.flash = 0.3 * (1 - (f - 507) / 4);
  return cm; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)); let rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); const r = (cm.roll || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return { fw, rt: va(vm(rt, c), vm(up, s)), up: va(vm(up, c), vm(rt, -s)) }; };
const scr = (cm, sx, sy, hFrac, d = 3) => { const B = camBasis(cm), hh = d * Math.tan(cm.fov * Math.PI / 360), s = hFrac * 2 * hh / 2.25;
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh - 1.125 * s)); return { pos: P, s }; };
const proj = (cm, P) => { const B = camBasis(cm), r = vs(P, cm.pos), z = vd(r, B.fw), hh = z * Math.tan(cm.fov * Math.PI / 360); return [540 + 540 * vd(r, B.rt) / (hh * 0.5625), 960 - 960 * vd(r, B.up) / hh]; };
const pl = (cm, x, y, z) => proj(cm, al(x, y, z)).map((v) => Math.round(v));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------- positions per shot (local x, z) ----------
const MP = (f, id) => {
  switch (id) {
    case 'a1': case 'a4': case 'u1': case 'u4': return STOOL; case 'a2': return M0;
    case 'b1': return [-0.68, -1.3]; case 'b2': return [-0.9, 0.3]; case 'a3': return M0;
    case 'c2': return [-2.2, 2.2];
    case 'd2': return [lerp(-0.2, 0.0, E.smooth(ramp(f, 536, 572))), lerp(0.1, -0.1, E.smooth(ramp(f, 536, 572)))];
    case 'e1': return [-0.3, 0.2];
    case 'e2': case 'e3': { const u = E.easeOut(ramp(f, 650, 660)); return [-0.95, lerp(0.55, 0.75, u)]; }
    case 'f1': { const u = E.easeOut(ramp(f, 768, 790)); return [lerp(-0.45, -1.05, u), ZS]; }
    case 'f2': return [-1.2, ZS];
    case 'g1': case 'g2': return circP(f);
    case 'h1': case 'h2': return [hX(f).m, ZS];
    case 'i1': return [-0.9, 0.6];
    case 'i2': return [-0.6 + 0.1 * Math.sin(f * 0.21), ZS + 0.06 * Math.sin(f * 0.13)];
    case 'j1': case 'j2': case 'j3': return [-0.9, 0.3];
    case 'k1': return behind([-0.6, 0.6], K1Y, 3.6, 0.85); case 'k2': return [-1.1, -0.1];
    case 's1': case 's2': return [-0.4, 0.6];
    case 's3': { const d = 0.3 * E.easeOut(ramp(f, 2446, 2456)) - 0.25 * E.smooth(ramp(f, 2460, 2470)) - 0.18 * E.easeOut(ramp(f, 2468, 2476)); return [-0.55 - d, ZS]; }
    case 't1': case 't2': return [-0.3, 0.3];
    case 't3': case 't4': return [-1.0, 0.4];
    case 'r2': case 'r1': case 'r3': return pivotM(f);
    case 'r4': return [lerp(pivotM(2230)[0], -0.2, E.smooth(ramp(f, 2285, 2320))), lerp(pivotM(2230)[1], -0.1, E.smooth(ramp(f, 2285, 2320)))];
    default: return miloCorner(f);
  } };
const CP = (f, id) => {
  switch (id) {
    case 'a3': return [0.4, -0.9];
    case 'b1': return [0.6, -1.6];
    case 'c1': case 'c2': return [2.2, -2.2];
    case 'd2': { const u = 0.7 * E.easeIn(ramp(f, 538, 585)) + 0.3 * E.smooth(ramp(f, 538, 585)); return [lerp(1.2, 0.55, u), lerp(-2.4, -0.75, u)]; }
    case 'e1': case 'e2': case 'e3': return [0.6, -0.15];
    case 'f1': { const u = E.easeOut(ramp(f, 746, 760)); return [lerp(0.45, 0.1, u), ZS - 0.1]; }
    case 'f2': return [0.25, ZS - 0.1];
    case 'g1': case 'g2': return [0.1, 0.1];
    case 'h1': case 'h2': return [hX(f).c, ZS - 0.1];
    case 'i1': return behind([-0.9, 0.6], I1Y, 2.4, 0.2);
    case 'i2': return [0.55, ZS - 0.1];
    case 'j3': return [1.4, -1.2];
    case 'k1': return [-0.6, 0.6];
    case 'g2': return [0.25, -0.1];
    case 'k2': return [0.9 - 0.35 * E.smooth(ramp(f, 1490, 1535)), 0.35 - 0.2 * E.smooth(ramp(f, 1490, 1535))];
    case 'r1': case 'r2': { const u = E.easeIn(ramp(f, 2190, 2228)); const c = champCorner(2100); return [lerp(c[0], c[0] - 0.55, u), lerp(c[1], c[1] - 0.55, u)]; }
    case 'r3': { const c = champCorner(2100), u = E.easeOut(ramp(f, 2231, 2262)); return [lerp(c[0] - 0.55, CORN[0] + 0.2, u), lerp(c[1] - 0.55, CORN[1] + 0.2, u)]; }
    case 'r4': return [CORN[0] + 0.2, CORN[1] + 0.2];
    case 's1': return [CORN[0] + 0.25, CORN[1] + 0.25];
    case 's2': { const u = E.smooth(ramp(f, 2420, 2444)); return [lerp(CORN[0] + 0.3, 0.55, u), lerp(CORN[1] + 0.3, 0.05, u)]; }
    case 's3': return [0.7, ZS - 0.1];
    case 't1': return behind([-0.3, 0.3], 15, 3.4, 1.2);
    case 't3': return [1.1, -0.6];
    case 'u2': case 'u3': return BSTOOL;
    default: return champCorner(f);
  } };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000; full-frame overlay maps frame px -> X = 650 + (px - 540) / 1.92, Y = py / 1.92) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const cX = (px) => 650 + (px - 540) / 1.92, cY = (py) => py / 1.92;
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
// HUD panel: thin neon frame, two lines (split-physics study)
const hudFX = (t1, t2, col, k = 1) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(110); const w = Math.max(g.measureText(t1).width, g.measureText(t2).width * 0.62) + 110, h = 330;
  g.fillStyle = 'rgba(8,10,18,0.82)'; g.strokeStyle = col; g.lineWidth = 14; g.shadowColor = col; g.shadowBlur = 30; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 36); g.fill(); g.stroke(); g.shadowBlur = 0;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(t1, 0, -60); g.font = font(68); g.fillStyle = '#ffffff'; g.fillText(t2, 0, 80); g.restore(); };
// red NO PUNCHING stamp: crossed-out glove + word
const noPunchFX = (k = 1) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.rotate(-0.06); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(14,6,8,0.85)'; g.strokeStyle = '#ff3a2a'; g.lineWidth = 18; g.shadowColor = '#ff2a1a'; g.shadowBlur = 40; g.beginPath(); g.roundRect(-560, -170, 1120, 340, 50); g.fill(); g.stroke(); g.shadowBlur = 0;
  g.save(); g.translate(-390, 0); g.fillStyle = RG; g.strokeStyle = INK; g.lineWidth = 12; g.beginPath(); g.ellipse(0, -10, 95, 85, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(70, 25, 34, 28, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.fillRect(-70, 70, 140, 40); g.strokeRect(-70, 70, 140, 40); g.strokeStyle = '#ff3a2a'; g.lineWidth = 26; g.beginPath(); g.arc(0, 10, 140, 0, 7); g.stroke(); g.beginPath(); g.moveTo(-100, -90); g.lineTo(100, 110); g.stroke(); g.restore();
  g.font = font(118); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('NO', -200, -62); g.fillStyle = '#ff4a3a'; g.fillText('PUNCHING', -200, 72); g.restore(); };
// big glove flying through the frame with motion streaks (frame px; r = radius px; ang = travel direction)
const gloveFlyFX = (px, py, r, ang, col, streak = 1, a = 1) => (p) => { const g = p.g, x = cX(px), y = cY(py), R = r / 1.92, dx = Math.cos(ang), dy = Math.sin(ang); g.save(); g.globalAlpha = a; g.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const o = (i - 4) * R * 0.2, L = R * (2.2 + (i % 3) * 0.9) * streak; g.strokeStyle = `rgba(255,255,255,${0.16 + 0.05 * (i % 2)})`; g.lineWidth = R * 0.07;
    g.beginPath(); g.moveTo(x - dx * R * 0.6 - dy * o, y - dy * R * 0.6 + dx * o); g.lineTo(x - dx * (R * 0.6 + L) - dy * o, y - dy * (R * 0.6 + L) + dx * o); g.stroke(); }
  for (let k = 3; k >= 1; k--) { g.globalAlpha = a * 0.13 * streak; g.fillStyle = col; g.beginPath(); g.ellipse(x - dx * R * 0.45 * k, y - dy * R * 0.45 * k, R, R * 0.9, 0, 0, 7); g.fill(); }
  g.globalAlpha = a; g.translate(x, y); g.rotate(ang); g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = R * 0.07; g.beginPath(); g.ellipse(0, 0, R * 1.05, R * 0.9, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(R * 0.1, R * 0.62, R * 0.42, R * 0.3, 0.3, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.ellipse(-R * 0.1, -R * 0.42, R * 0.55, R * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = '#f4f2ec'; g.strokeStyle = INK; g.lineWidth = R * 0.05; g.beginPath(); g.roundRect(-R * 1.55, -R * 0.55, R * 0.5, R * 1.1, R * 0.1); g.fill(); g.stroke(); g.restore(); };
// speed lines streaking across the whole frame
const speedFX = (ph, a = 0.5, ang = 0) => (p) => { const g = p.g; g.save(); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineCap = 'round';
  for (let i = 0; i < 26; i++) { const y = ((i * 137.5 + ph * 900) % 1000), x = ((i * 211) % 1300), L = 120 + (i % 5) * 70; g.lineWidth = 2 + (i % 3) * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L * Math.cos(ang), y + L * Math.sin(ang)); g.stroke(); } g.restore(); };
// diagram overlay: arrows / dashed routes / X markers / labelled distance lines (all in frame px)
const diagFX = (items) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const it of items) { const k = it.k ?? 1; if (k <= 0) continue; g.globalAlpha = it.a ?? 1;
    if (it.t === 'path') { const P = it.pts.map(([x, y]) => [cX(x), cY(y)]), n = Math.max(2, Math.ceil(P.length * k)); const Q = P.slice(0, n);
      for (const [w, c] of [[(it.w || 9) + 7, INK], [it.w || 9, it.col]]) { g.strokeStyle = c; g.lineWidth = w; g.setLineDash(it.dash ? [22, 16] : []); g.beginPath(); Q.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
      g.setLineDash([]); if (it.head !== false && Q.length > 1) { const [x1, y1] = Q[Q.length - 1], [x0, y0] = Q[Q.length - 2], a = Math.atan2(y1 - y0, x1 - x0), s = (it.w || 9) * 2.6;
        g.fillStyle = it.col; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(x1 + Math.cos(a) * s, y1 + Math.sin(a) * s); g.lineTo(x1 + Math.cos(a + 2.4) * s, y1 + Math.sin(a + 2.4) * s); g.lineTo(x1 + Math.cos(a - 2.4) * s, y1 + Math.sin(a - 2.4) * s); g.closePath(); g.fill(); g.stroke(); } }
    else if (it.t === 'x') { const x = cX(it.x), y = cY(it.y), r = (it.r || 26) * k; g.strokeStyle = INK; g.lineWidth = 22; for (const s of [1, -1]) { g.beginPath(); g.moveTo(x - r, y - s * r); g.lineTo(x + r, y + s * r); g.stroke(); }
      g.strokeStyle = it.col || '#ff3a2a'; g.lineWidth = 12; for (const s of [1, -1]) { g.beginPath(); g.moveTo(x - r, y - s * r); g.lineTo(x + r, y + s * r); g.stroke(); } }
    else if (it.t === 'dist') { const [ax, ay] = [cX(it.a[0]), cY(it.a[1])], [bx, by] = [cX(it.b[0]), cY(it.b[1])], mx = ax + (bx - ax) * k, my = ay + (by - ay) * k;
      for (const [w, c] of [[16, INK], [8, it.col]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(ax, ay); g.lineTo(mx, my); g.stroke(); }
      for (const [x, y] of [[ax, ay], [mx, my]]) { g.fillStyle = it.col; g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); g.stroke(); }
      if (it.label && k > 0.6) { g.font = font(40); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INK; g.strokeText(it.label, (ax + bx) / 2, (ay + by) / 2 - 42); g.fillStyle = it.col; g.fillText(it.label, (ax + bx) / 2, (ay + by) / 2 - 42); } }
    else if (it.t === 'ring') { const x = cX(it.x), y = cY(it.y); g.strokeStyle = it.col; g.lineWidth = 8; g.setLineDash([14, 12]); g.beginPath(); g.ellipse(x, y, it.rx / 1.92 * k, it.ry / 1.92 * k, 0, 0, 7); g.stroke(); g.setLineDash([]); }
  } g.restore(); };
// energy bar HUD (j1): drains as he dodges
const energyFX = (lv, blink) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.lineJoin = 'round';
  g.fillStyle = 'rgba(8,10,18,0.85)'; g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath(); g.roundRect(-560, -150, 1120, 300, 40); g.fill(); g.stroke();
  g.font = font(80); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('ENERGY', -510, -70);
  const W = 1000, col = lv > 0.55 ? '#3ad07a' : lv > 0.3 ? '#f2c230' : '#ff3a2a'; g.fillStyle = '#202432'; g.fillRect(-500, 0, W, 90);
  g.fillStyle = blink ? '#ffffff' : col; g.fillRect(-500, 0, W * lv, 90); g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(-500, 0, W, 90);
  for (let i = 1; i < 10; i++) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-500 + i * 100 - 3, 0, 6, 90); }
  g.font = font(80); g.textAlign = 'right'; g.fillStyle = col; g.fillText(Math.round(lv * 100) + '%', 510, -70); g.restore(); };
// ringside bell on the timekeeper's table, struck by a small hammer
const bellFX = (hit, ring) => (p) => { const g = p.g; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#5a3a22'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(110, 840, 380, 130, 20); g.fill(); g.stroke();
  g.fillStyle = '#c8202a'; g.fillRect(130, 880, 340, 26);
  const gr = g.createRadialGradient(260, 560, 20, 300, 640, 260); gr.addColorStop(0, '#fff4c0'); gr.addColorStop(0.35, '#f2c84a'); gr.addColorStop(1, '#9a6a18'); g.fillStyle = gr;
  g.beginPath(); g.moveTo(130, 820); g.quadraticCurveTo(130, 470, 300, 450); g.quadraticCurveTo(470, 470, 470, 820); g.closePath(); g.fill(); g.lineWidth = 12; g.stroke();
  g.fillStyle = '#8a5a14'; g.beginPath(); g.ellipse(300, 820, 175, 26, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d9d9de'; g.beginPath(); g.arc(300, 440, 26, 0, 7); g.fill(); g.stroke();
  const a = -0.9 + 0.9 * hit; g.save(); g.translate(520, 360); g.rotate(a); g.fillStyle = '#7a4a26'; g.fillRect(-16, 0, 32, 300); g.strokeRect(-16, 0, 32, 300); g.fillStyle = '#d9d9de'; g.beginPath(); g.roundRect(-60, -40, 120, 70, 20); g.fill(); g.stroke(); g.restore();
  if (ring > 0) { g.strokeStyle = `rgba(255,240,190,${0.85 * ring})`; g.lineWidth = 12; for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(300, 620, 200 + i * 45 * (1.2 - ring * 0.2), -2.5, -0.6); g.stroke(); } }
  g.restore(); };
// water arc + droplets from the coach's bottle onto Milo
const waterFX = (k, ph) => (p) => { const g = p.g; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = 64; g.beginPath(); g.moveTo(-20, 20); g.lineTo(250, 120); g.stroke(); g.strokeStyle = '#2a2e3a'; g.lineWidth = 46; g.stroke();   // the coach's sleeve reaching in
  g.save(); g.translate(300, 120); g.rotate(2.2); g.fillStyle = '#e8f2ff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.roundRect(-45, -110, 90, 220, 24); g.fill(); g.stroke(); g.fillStyle = '#2a8ad0'; g.fillRect(-35, -30, 70, 70); g.restore();
  g.fillStyle = '#fbf7f2'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.ellipse(262, 124, 34, 30, 0, 0, 7); g.fill(); g.stroke();
  if (k > 0) { g.strokeStyle = 'rgba(150,205,255,0.9)'; g.lineWidth = 70 * k; g.beginPath(); g.moveTo(340, 210); g.quadraticCurveTo(330, 300, 310, 420); g.stroke();
    g.fillStyle = 'rgba(170,215,255,0.95)'; for (let i = 0; i < 22; i++) { const t = (i / 22 + ph) % 1, a = i * 2.39, x = 310 + Math.cos(a) * 200 * t, y = 430 + Math.sin(a) * 90 * t + 260 * t * t; g.beginPath(); g.ellipse(x, y, 13, 18, 0, 0, 7); g.fill(); } }
  g.restore(); };
// heat glow on burning legs (j2)
const burnFX = (a) => (p) => { const g = p.g, r = g.createRadialGradient(300, 840, 20, 300, 840, 260); r.addColorStop(0, `rgba(255,90,40,${0.55 * a})`); r.addColorStop(1, 'rgba(255,60,20,0)'); g.save(); g.fillStyle = r; g.fillRect(0, 500, 600, 500); g.restore(); };
// trembling lines next to the legs
const shakeFX = (ph) => (p) => { const g = p.g; g.save(); g.strokeStyle = INK; g.lineWidth = 8; g.lineCap = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) { const x = 300 + sd * (150 + i * 26), y = 800 + i * 40 + 8 * Math.sin(ph * 6.28 + i); g.beginPath(); g.moveTo(x, y - 30); g.quadraticCurveTo(x + sd * 14, y, x, y + 30); g.stroke(); } g.restore(); };
// soft radial vignette pulse (red danger frame)
const dangerFX = (a) => (p) => { const g = p.g, r = g.createRadialGradient(650, 500, 260, 650, 500, 760); r.addColorStop(0, 'rgba(200,20,20,0)'); r.addColorStop(1, `rgba(200,20,20,${a})`); g.save(); g.fillStyle = r; g.fillRect(0, 0, 1300, 1000); g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const OVF = (key, draw, cm, order = 8, extra = {}) => OV(key, draw, cm, 0, 0, 1, { wide: true, order, ...extra });
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };

// ---------- world ----------
const clk = (f) => { const s = Math.max(0, Math.round(180 * (1 - ramp(f, 510, 2573)))); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
export const dofAt = (f) => { const S = shotAt(f), id = S.id, Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  const m = MP(f, id), c = CP(f, id), Mf = al(m[0], mY(1.0), m[1]), Cf = al(c[0], mY(1.8), c[1]);
  switch (id) {
    case 'a1': case 'u4': case 'a4': case 'e3': case 'j1': case 'n1': case 'p2': return fo(Mf, 4.5);
    case 'a2': case 'j2': return fo(al(m[0], mY(0.12), m[1]), 4);
    case 'n2': return fo(al(m[0], mY(0.35), m[1]), 4);
    case 'a3': case 'c1': case 'q2': case 'u3': return fo(Cf, 3);
    case 'k1': { const u = E.smooth(ramp(f, 1418, 1432)); return { focus: lerp(dist(Cm.pos, Cf), dist(Cm.pos, Mf), u), cinf: 5 }; }
    case 'i1': return fo(Mf, 5);
    case 'q1': return fo(Mf, 3.5);
    case 'b2': case 'e2': case 'o1': case 'm1': return fo(Mf, 2.5);
    case 'd1': case 't2': return fo(al(0.42, 1.0, 4.85), 4);
    case 'c2': case 't3': case 'g1': case 'l1': case 'r1': case 't4': return { focus: 10, cinf: 0 };
    case 'u1': return fo(al(STOOL[0], mY(0.8), STOOL[1]), 2.5);
    case 'u2': return fo(al(BSTOOL[0], mY(1.4), BSTOOL[1]), 2);
    case 'o2': return fo(al(CORN[0] + 1, mY(1.6), CORN[1] + 1), 0.6);
    default: return fo(Mf, 1.5);
  } };
export const worldAt = (f) => { const S = shotAt(f), id = S.id; const W = { hypo: false, fence: 0, wind: 0.02, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.0, cloudCol: '#f6e4d0', earths: [0, 0], rays: [0, 0], ir: [0, 0], heat: 0, flare: 0 };
  W.temp = 30; W.door = 0; W.curt = 0; W.curtGlow = 0; W.power = true; W.acAir = false; W.acTxt = ''; W.cfanAng = 0; W.sfanAng = 0; W.sfanOsc = 0; W.inTemp = 24; W.clock = 0; W.fdoor = 0; W.doorGlow = 0; W.glass = false;
  W.jng = { on: false }; W.arena = { on: false };
  const erupt = (f >= 2285 && f < 2356) || f >= 2571 && f < 2805, jeer = f < 507, tense = f >= 1850 && f < 2111;
  const CR = q2(f) ? { pose: 1 } : erupt ? { cheer: true } : tense ? { hop: 0.06 } : jeer ? { hop: 0.1 } : { hop: 0.16 };
  W.crowd = new Proxy({}, { get: (t, k) => (k === 'arena' ? CR : { hide: true }) });
  const pre = f < 507, post = f >= 2740;
  W.box = { on: true, round: post ? (f >= 2805 ? 'ROUND 2' : 'END OF ROUND 1') : 'ROUND 1', clock: post ? (f >= 2805 ? '1:00' : '0:00') : pre ? '3:00' : clk(f),
    msg: id === 'c2' ? 'ODDS 1000 : 1' : pre ? 'HEAVYWEIGHT TITLE' : post ? (f >= 2805 ? 'COMING UP' : 'HE SURVIVED!') : 'NO PUNCHING ALLOWED',
    flashes: !pre, phones: f >= 1939 && f < 2111 || erupt, beams: id === 'o2' ? 0.1 : id === 'c2' || id === 't3' ? 0.07 : 0.05,
    ropeShake: id === 'm1' ? 0.8 : (f >= 2262 && f < 2356) ? 1.6 * (1 - ramp(f, 2262, 2356)) : 0, ropeSide: id === 'm1' ? 2 : 3,
    stools: [f < 507 || f >= 2740, f < 507 || f >= 2740] };
  if (id === 't4') { W.box.round = 'MILO'; W.box.clock = '0'; W.box.msg = 'PUNCHES THROWN'; }
  return W; };
const q2 = (f) => f >= 2021 && f < 2058;   // bullet time freezes the crowd

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ground: al(0, RH, 0)[1], ...ex }));
  const m = MP(f, id), c = CP(f, id);
  const sx = (P) => proj(cm, al(P[0], mY(1), P[1]))[0];
  const mDir = sx(c) >= sx(m) ? 1 : -1;            // +1: the champion is to Milo's screen-right
  const talk = q(TK[f] || 0, 1);
  const ph = (n = 0.08) => q((f * n) % 1, 2), stepW = (v, f0) => q(((f - f0) / 30 * v / 1.6) % 1, 2), lines = (a, b) => (f > a && f < b ? q(f * 0.6, 0) : 0);
  const fx = (k, d, pos, s, ex = {}) => out.push(FX(k, d, pos, s, ex));
  const ov = (k, d, ex = {}) => out.push(OVF(k, d, cm, ex.order || 8, ex));
  const hop = (amp = 0.035, sp = 0.36) => q(bounce(f, amp, sp), 3);
  // MILO (red gloves, guard up, always on his toes)
  const MI = (o, P = m, ex = {}) => { const y = ex.y ?? 0; delete ex.y; A('milo', 11, { gloves: RG, L: 'guard', R: 'guard', facing: q(0.35 * mDir, 2), look: q(0.5 * mDir, 2), talk, ...o }, al(P[0], RH + y, P[1]), ex); };
  // CHAMPION (huge, black gloves): punch arm is the one on Milo's side
  const CH = (o, P = c, ex = {}) => { const y = ex.y ?? 0; delete ex.y; A('champ', 31, { gloves: BG, gloveS: 1.08, solidArm: true, L: 'guard', R: 'guard', facing: q(-0.35 * mDir, 2), look: q(-0.5 * mDir, 2), ...o }, al(P[0], RH + y, P[1]), { s: CS, ...ex }); };
  const punch = (k, pose = 'punch', side = -mDir) => (side < 0 ? { Lb: pose, Lk: q(k, 2) } : { Rb: pose, Rk: q(k, 2) });
  const RF = (o, P, ex = {}) => A('ref', 51, { L: 'hang', R: 'hang', ...o }, al(P[0], RH, P[1]), { s: FS, ...ex });
  const CO = (o, P, ex = {}) => A('coach', 41, { L: 'hang', R: 'hang', ...o }, al(P[0], RH, P[1]), { s: KS, ...ex });
  const sitM = (o, ex = {}) => MI({ sit: true, L: 'guardLow', R: 'guardLow', ...o }, STOOL, { y: 0.02, ...ex });
  const dangle = (a) => q(0.5 + 0.5 * Math.sin(f * a), 2);
  switch (id) {
    case 'a1': case 'u4': { // ECU on the stool: terrified; a black glove rips past his nose
      const e = id === 'a1' ? (f < 22 ? 'dread' : f < 40 ? 'startled' : 'horror') : (f < 2915 ? 'dread' : 'horror');
      sitM({ expr: e, sweat: true, drip: ph(0.06), flush: 0.45, wet: 0.3, lines: lines(24, 46), facing: 0.05, look: id === 'a1' && f > 22 && f < 40 ? -0.6 : 0.1, L: 'guardLow', R: 'guardLow', tilt: q(id === 'a1' && f > 24 && f < 34 ? -6 : 0, 1) });
      if (id === 'a1' && f >= 14 && f <= 34) { const u = (f - 14) / 20, px = lerp(1350, -320, E.linear(u)), py = lerp(560, 640, u); ov('gf' + f, gloveFlyFX(px, py, 260, Math.PI, BG, 1.3), { order: 9 }); }
      if (id === 'u4' && f < 2912) CH({ expr: 'sly', L: 'guard', R: 'guard' }, BSTOOL, { tint: '#b8b8c0' });
      break; }
    case 'a2': { // footwork: sneakers tapping on the canvas under the stool
      MI({ expr: 'dread', sweat: true, step: q(((f - 53) * 0.06) % 1, 2), crouch: q(bounce(f, 0.04), 3) }, m, { y: hop(0.05) });
      if (f >= 76) out.push(OVT('fw' + pop(f, 76), cm, 0, 0.62, 0.06, 'FOOTWORK', '#2fd0e0', '#0a1420', pop(f, 76))); break; }
    case 'a3': { // one punch could knock you out: straight right into the lens
      const k = pk(f, 122, 5, 8, 12); CH({ expr: f < 120 ? 'glare' : 'yell', ...punch(k, 'punch', 1), facing: 0, look: 0, tilt: q(-6 * k, 1) });
      if (f >= 120 && f < 132) { const u = E.easeIn(ramp(f, 120, 129)); ov('cg' + f, gloveFlyFX(lerp(560, 540, u), lerp(820, 900, u), lerp(90, 900, u), -Math.PI / 2, BG, 0.6 + u, 1 - ramp(f, 129, 132)), { order: 9 }); }
      if (f >= 124 && f < 140) ov('kf' + f, speedFX(f * 0.07, 0.45 * (1 - ramp(f, 132, 140))), { order: 7 });
      if (f >= 128) out.push(OVT('ko' + pop(f, 128), cm, 0, 0.68, 0.065, 'K.O.', '#ff3a2a', '#ffffff', pop(f, 128))); break; }
    case 'a4': { // "Uh... can I go home now?"
      sitM({ expr: f < 178 ? 'nervous' : 'pleading', sweat: true, drip: ph(0.06), flush: 0.4, blush: f > 185, L: f > 182 ? 'thumb' : 'guardLow', R: 'guardLow', facing: 0.15, look: f > 182 && f < 200 ? -0.5 : 0.2, headTilt: q(4 * Math.sin(f * 0.12), 1) });
      break; }
    case 'b1': { // the rule: ref wags his finger, champion laughs and flexes
      const st = f >= 261;
      MI({ expr: f < 262 ? 'nervous' : 'shock', sweat: true, L: 'guardLow', R: 'guardLow', crouch: q(0.03 + bounce(f, 0.02), 3) }, m, { y: hop(0.02) });
      RF({ expr: st ? 'stern' : 'focused', L: 'hang', R: st ? 'no' : 'point', wv: q(f * 0.6, 2), facing: -0.4, look: -0.6 }, [-0.05, -2.2]);
      CH({ expr: f < 280 ? 'laugh' : 'smirk', L: 'flex', R: 'flex', tilt: q(3 * Math.sin(f * 0.4), 1), facing: -0.2, look: -0.4 });
      if (st) out.push(OV('np' + pop(f, 261), noPunchFX(pop(f, 261) * 0.95), cm, 0, 0.8, 0.28, { wide: true })); break; }
    case 'b2': { // only your feet: bouncing on his toes
      MI({ expr: f < 340 ? 'worried' : 'focused', sweat: true, L: 'guard', R: 'guard', look: 0, facing: 0.1, step: q(((f - 312) * 0.05) % 1, 2), crouch: q(bounce(f, 0.04, 0.36), 3) }, m, { y: hop(0.045, 0.36) });
      if (f >= 338) out.push(OVT('fo' + pop(f, 338), cm, 0, 0.82, 0.06, 'FEET ONLY', '#2fd0e0', '#0a1420', pop(f, 338))); break; }
    case 'c1': { // the champion in the blue corner, gloves pounding together
      const bang = Math.abs(Math.sin(f * 0.22)); CH({ expr: f < 410 ? 'glare' : 'sly', L: 'guardLow', R: 'guardLow', Lb: 'guard', Lk: q(bang, 2), Rb: 'guard', Rk: q(bang, 2), facing: 0.2, look: 0.3 }); break; }
    case 'c2': { // nobody thinks you'll last a minute
      MI({ expr: 'dread', sweat: true, L: 'guardLow', R: 'guardLow' }, m, { y: hop(0.02) });
      CH({ expr: 'smirk', L: 'flex', R: 'flex' });
      RF({ expr: 'focused', L: 'hip', R: 'hip' }, [0, 0]); break; }
    case 'd1': case 't2': { const f0 = id === 'd1' ? 510 : 2575, h = f < f0 - 4 ? ramp(f, f0 - 10, f0 - 4) * 0 : f < f0 ? 1 - (f0 - f) / 4 : 1 - E.smooth(ramp(f, f0, f0 + 8)), rg = f >= f0 ? 1 - ramp(f, f0, f0 + 24) : 0;
      fx('bell' + q(h, 2) + q(rg, 1), bellFX(clamp(h), rg), al(0.42, 0.75, 4.85), 0.26, { order: 4, tint });
      if (id === 't2' && f >= 2585) { const u = E.smooth(ramp(f, 2585, 2600)); out.push(OVT('bs' + pop(f, 2585), cm, 0, 0.7, 0.06, 'SAVED BY THE BELL', '#f2c230', '#1a1418', pop(f, 2585) * 0.72)); } break; }
    case 'd2': { // he charges: worm's-eye on the canvas
      const run = f >= 540 && f < 585; MI({ expr: f < 560 ? 'startled' : 'scared', sweat: true, step: q(((f - 536) * 0.05) % 1, 2), crouch: q(bounce(f, 0.03), 3) }, m, { y: hop(0.04), back: false });
      CH({ expr: 'angry', L: run ? 'run' : 'guard', R: run ? 'run' : 'guard', step: run ? stepW(7, 540) : 0, tilt: run ? -10 : 0 });
      if (f > 560) ov('sp' + (f % 6), speedFX(f * 0.09, 0.3), { order: 7 }); break; }
    case 'e1': { // OTS behind the champion: his first punch goes for the face
      const k = pk(f, 608, 5, 6, 12); CH({ ...punch(k, 'punch', -1), L: 'guard', R: 'guard' }, [1.0, -0.35], { back: true, flip: true });
      MI({ expr: f < 608 ? 'worried' : 'horror', sweat: true, lines: lines(606, 622), tilt: q(-7 * E.smooth(ramp(f, 640, 648)), 1), facing: 0.2, look: 0.3 }, m, { y: hop(0.03) }); break; }
    case 'e2': { // step left -- the glove sails past
      const k = E.easeOut(ramp(f, 650, 658)); MI({ expr: f < 652 ? 'horror' : f < 676 ? 'startled' : 'amazed', sweat: true, lines: lines(650, 668), tilt: q(10 * k - 8 * E.smooth(ramp(f, 668, 690)), 1), crouch: q(0.06 * k * (1 - ramp(f, 668, 690)), 2), facing: -0.2, look: q(f < 670 ? 0.6 : -0.1, 1) });
      if (f >= 650 && f <= 668) { const u = (f - 650) / 18; ov('ge' + f, gloveFlyFX(lerp(1300, 380, E.easeOut(u)), lerp(700, 640, u), 170, Math.PI, BG, 1.2, 1 - ramp(f, 664, 669)), { order: 9 }); }
      if (f >= 677) out.push(OVT('ms' + pop(f, 677), cm, 0.35, 0.64, 0.06, 'MISS!', '#ffffff', '#1a1418', pop(f, 677))); break; }
    case 'e3': // "Ha! Missed me!"
      MI({ expr: f < 716 ? 'laugh' : 'smirk', L: f > 712 ? 'point' : 'guardLow', R: 'guardLow', facing: 0.3, look: 0.6, headTilt: q(6 * Math.sin(f * 0.3), 1), tilt: q(3 * Math.sin(f * 0.25), 1) }, m, { y: hop(0.03) }); break;
    case 'f1': { // another punch -- slide backward (low lateral track)
      const k = pk(f, 748, 5, 5, 10); CH({ expr: 'angry', ...punch(k, 'hook'), tilt: q(-6 * k, 1) });
      const sl = f >= 765 && f < 792; MI({ expr: f < 760 ? 'startled' : 'focused', sweat: true, step: sl ? stepW(3, 765) : 0, crouch: q(0.06 * pk(f, 748, 4, 6, 10), 2), tilt: q(sl ? 6 : -10 * pk(f, 748, 4, 4, 10), 1) }, m, { y: hop(0.03) });
      if (sl) ov('sl' + (f % 6), speedFX(f * 0.07, 0.25), { order: 7 }); break; }
    case 'f2': { // stay out of reach: full extension stops short
      const k = pk(f, 822, 6, 22, 12); CH({ expr: k > 0.5 ? 'angry' : 'glare', ...punch(k), tilt: q(-7 * k, 1) });
      MI({ expr: 'focused', sweat: true, crouch: q(bounce(f, 0.03), 3) }, m, { y: hop(0.035) });
      if (k > 0.6) { const g0 = pl(cm, c[0] - 1.0, mY(1.55), c[1]), m0 = pl(cm, m[0] + 0.28, mY(1.0), m[1]); out.push(OVF('rd' + g0 + m0, diagFX([{ t: 'dist', a: [g0[0], 980], b: [m0[0], 980], col: '#2fd0e0', label: 'OUT OF REACH', k: ramp(f, 826, 834) }]), cm)); }
      break; }
    case 'g1': { // overhead: Milo circles, the champion keeps turning
      const a = CIRC(f), mv = f > 862 && f < 958;
      MI({ expr: 'focused', sweat: true, step: mv ? stepW(3, 860) : 0 }, m, { face: true });
      const lag = CIRC(f - 10), d = Math.cos(lag * RAD - Math.PI / 2);
      CH({ expr: 'angry', step: q(((f - 856) * 0.03) % 1, 2), facing: q(clamp(d * 0.9, -0.9, 0.9), 2) }, c, { face: true });
      const path = [], red = []; for (let i = 0; i <= 16; i++) { const aa = (a + 8 + i * 6) * RAD; path.push(pl(cm, 0.1 + 1.45 * Math.cos(aa), RH + 0.02, 0.1 + 1.45 * Math.sin(aa))); }
      for (let i = 0; i <= 10; i++) { const aa = (lag - 40 + i * 8) * RAD; red.push(pl(cm, 0.1 + 0.62 * Math.cos(aa), RH + 0.02, 0.1 + 0.62 * Math.sin(aa))); }
      out.push(OVF('ar' + Math.round(a) + Math.round(lag), diagFX([{ t: 'path', pts: path, col: '#f2d22a', w: 12, dash: true, k: ramp(f, 858, 872) }, { t: 'path', pts: red, col: '#ff3a2a', w: 10, k: ramp(f, 864, 878) }]), cm, 6));
      break; }
    case 'g2': { // he turns ... and Milo is already somewhere else
      const tn = E.smooth(ramp(f, 926, 944)); CH({ expr: f < 944 ? 'angry' : 'squint', look: q(lerp(0.7, -0.7, tn), 1), facing: q(lerp(0.4, -0.4, tn), 1), headTilt: q(f > 944 ? 6 : 0, 0) });
      if (f >= 945) MI({ expr: 'smirk', L: 'wave', R: 'guard', wv: q(f * 0.5, 2) }, [-1.25, -1.4], { y: hop(0.03) });
      if (f >= 950) out.push(OVT('qm' + pop(f, 950), cm, -0.05, 0.66, 0.05, '?!', '#ffffff', '#1a1418', pop(f, 950))); break; }
    case 'h1': case 'h2': { // split physics: long lunge vs short steps, distance line
      const H = hX(f), lg = lunge(f) > 0.05 && lunge(f) < 0.95; CH({ expr: lg ? 'yell' : 'angry', ...punch(pk(f, 1012, 6, 10, 14)), tilt: q(-12 * clamp(lunge(f)), 1), step: q(((f - 966) * 0.02) % 1, 2) });
      const ms = f > 1060 && f < 1116; MI({ expr: 'focused', sweat: true, step: ms ? q(((f - 1060) / 14) % 1, 2) : 0, crouch: q(bounce(f, 0.025), 3) }, m, { y: hop(0.03) });
      const gm = pl(cm, m[0], mY(0.95), 0), gc = pl(cm, c[0], mY(1.25), 0), items = [];
      if (f < 1004 || id === 'h2') items.push({ t: 'dist', a: [gm[0] + 60, gm[1]], b: [gc[0] - 150, gm[1]], col: '#2fd0e0', label: 'DISTANCE', k: ramp(f, 968, 980) });
      if (id === 'h1' && f >= 1012) { const a = pl(cm, 0.9, RH + 0.02, 0), b = pl(cm, 0.15, RH + 0.02, 0); items.push({ t: 'path', pts: [[a[0], a[1] + 20], [b[0], b[1] + 20]], col: '#ff3a2a', w: 14, k: ramp(f, 1012, 1022) }); }
      if (id === 'h2') for (let i = 0; i < 4; i++) { const x0 = -0.55 - 0.12 * i; if (f > 1060 + 14 * i) { const a = pl(cm, x0, RH + 0.02, 0), b = pl(cm, x0 - 0.1, RH + 0.02, 0); items.push({ t: 'path', pts: [[a[0], a[1] + 24], [b[0], b[1] + 24]], col: '#2fd0e0', w: 9, k: ramp(f, 1060 + 14 * i, 1068 + 14 * i) }); } }
      out.push(OVF('dg' + JSON.stringify(items.map((x) => [x.a, x.b, x.pts, q(x.k, 1)])), diagFX(items), cm, 7));
      if (id === 'h1' && f >= 1013) out.push(OV('hl' + pop(f, 1013), hudFX('LONG STEP', 'MOMENTUM FORWARD', '#ff4a3a', pop(f, 1013)), cm, 0.3, 0.7, 0.3, { wide: true }));
      if (id === 'h2' && f >= 1060) out.push(OV('hs' + pop(f, 1060), hudFX('SHORT STEP', 'DISTANCE MAINTAINED', '#2fd0e0', pop(f, 1060)), cm, -0.3, 0.7, 0.3, { wide: true }));
      break; }
    case 'i1': { // calm in the foreground, the champion swinging behind (shallow DOF)
      const k1 = pk(f, 1136, 4, 3, 7), k2 = pk(f, 1150, 4, 3, 7); CH({ expr: 'yell', ...(k2 > 0 ? punch(k2, 'hook', 1) : punch(k1, 'punch', -1)), tilt: q(-5 * Math.max(k1, k2), 1) });
      MI({ expr: 'smirk', L: 'guard', R: 'guard', tilt: q(5 * Math.sin(f * 0.25), 1), headTilt: q(4 * Math.sin(f * 0.25), 1), look: 0.2 }, m, { y: hop(0.025) }); break; }
    case 'i2': { // the flurry: every swing misses
      const hits = [1176, 1190, 1204, 1216], kk = hits.map((h) => pk(f, h, 3, 2, 6)), i = kk.findIndex((v) => v > 0), k = i >= 0 ? kk[i] : 0;
      CH({ expr: 'yell', ...(i >= 0 ? punch(k, i % 2 ? 'hook' : 'punch', i % 2 ? 1 : -1) : {}), tilt: q(-6 * k, 1), step: q(((f - 1170) * 0.04) % 1, 2) });
      MI({ expr: f < 1198 ? 'focused' : 'smirk', sweat: true, crouch: q(0.1 * (kk[1] + kk[3]), 2), tilt: q(8 * (kk[0] - kk[2]), 1) }, m, { y: hop(0.03) });
      for (const h of [1182, 1210]) if (f >= h && f < h + 12) out.push(OVT('mi' + h + pop(f, h, 4), cm, h === 1182 ? -0.4 : 0.4, 0.62, 0.05, 'MISS!', '#ffffff', '#1a1418', pop(f, h, 4))); break; }
    case 'j1': { // every dodge costs energy
      MI({ expr: f < 1250 ? 'weary' : 'exhausted', sweat: true, drip: ph(0.08), flush: 0.55, wet: 0.35, steam: q(ph(0.05), 2), L: 'guardLow', R: 'guardLow', crouch: q(0.04 + 0.02 * Math.sin(f * 0.3), 2) }, m, { y: hop(0.012, 0.3) });
      const lv = clamp(1 - 0.62 * E.smooth(ramp(f, 1232, 1268))); out.push(OV('en' + q(lv, 2) + (lv < 0.42 && f % 8 < 4), energyFX(lv, lv < 0.42 && f % 8 < 4), cm, 0, -0.62, 0.3, { wide: true })); break; }
    case 'j2': { // legs starting to burn (macro on the sneakers)
      const jit = 0.004 * Math.sin(f * 2.1); MI({ expr: 'grimace', sweat: true, drip: ph(0.09), step: q(((f - 1274) * 0.05) % 1, 2), crouch: q(0.05 + 0.02 * Math.sin(f * 0.5), 2) }, [m[0] + jit, m[1]]);
      fx('bn' + q(0.6 + 0.4 * Math.sin(f * 0.3), 1), burnFX(q(0.6 + 0.4 * Math.sin(f * 0.3), 1)), al(m[0], RH, m[1] + 0.02), HS, { face: true, order: 6, alpha: 1 });
      fx('sk' + ph(0.25), shakeFX(ph(0.25)), al(m[0], RH, m[1] + 0.03), HS, { face: true, order: 7 });
      if (f >= 1300) out.push(OVT('br' + pop(f, 1300), cm, 0, 0.64, 0.055, 'BURNING', '#ff5a2a', '#ffffff', pop(f, 1300))); break; }
    case 'j3': { // "Ow, ow, ow... my legs!" -- hopping from foot to foot
      const hp = Math.abs(Math.sin(f * 0.42)); MI({ expr: f < 1360 ? 'grimace' : 'sob', sweat: true, drip: ph(0.08), flush: 0.6, wet: 0.3, L: 'belly', R: 'belly', crouch: q(0.12 + 0.05 * hp, 2), step: q(((f - 1324) * 0.07) % 1, 2), tilt: q(6 * Math.sin(f * 0.21), 1), lines: lines(1324, 1390) }, m, { y: q(0.05 * hp, 3) });
      CH({ expr: 'smirk', L: 'guardLow', R: 'guardLow' }, behind([-0.9, 0.3], -10, 2.6, 0.42), { tint: '#c8c8d0' }); break; }
    case 'k1': { // the champion's eyes narrow ... focus racks to Milo behind
      CH({ expr: f < 1418 ? 'squint' : 'scheme', facing: -0.1, look: -0.3 });
      MI({ expr: 'weary', sweat: true, L: 'guardLow', R: 'guardLow' }, m, { y: hop(0.02) }); break; }
    case 'k2': { // he stops chasing: tap the temple ... then cut the ring off
      const sp = f >= 1484, k = E.smooth(ramp(f, 1484, 1496)); CH({ expr: sp ? 'sly' : 'scheme', L: sp ? 'guard' : 'guard', R: sp ? 'guard' : 'temple', Lb: 'defend', Lk: q(k, 2), Rb: sp ? 'defend' : undefined, Rk: sp ? q(k, 2) : 0, step: sp ? q(((f - 1490) * 0.03) % 1, 2) : 0 });
      MI({ L: 'guard', R: 'guard', step: q(((f - 1446) * 0.04) % 1, 2) }, m, { back: true, y: hop(0.025) }); break; }
    case 'l1': { // cutting off the escape routes: red X's, the cyan route narrows into the corner
      MI({ expr: 'worried', sweat: true }, m, { face: true }); CH({ expr: 'sly', L: 'defend', R: 'defend' }, c, { face: true });
      const X = [[1.2, -1.8, 1544], [-1.6, 1.4, 1552], [0.4, -2.4, 1560], [-2.4, 0.3, 1568]], items = X.map(([x, z, f0]) => { const P = pl(cm, x, RH, z); return { t: 'x', x: P[0], y: P[1], r: 34, k: pop(f, f0) }; });
      const route = []; for (let i = 0; i <= 12; i++) { const u = i / 12; route.push(pl(cm, lerp(m[0], CORN[0] + 0.1, u), RH, lerp(m[1], CORN[1] + 0.1, u))); }
      items.push({ t: 'path', pts: route, col: '#2fd0e0', w: lerp(26, 8, ramp(f, 1560, 1587)), k: ramp(f, 1562, 1580) });
      out.push(OVF('xr' + JSON.stringify(items.map((x) => [x.x, x.y, x.k, q(x.w || 0, 0)])), diagFX(items), cm, 6)); break; }
    case 'l2': { // slowly pushed toward the corner (low side track)
      MI({ expr: 'worried', sweat: true, drip: ph(0.07), step: q(((f - 1588) * 0.04) % 1, 2), look: 0.5 }, m, { y: hop(0.02) });
      CH({ expr: 'sly', L: 'defend', R: 'defend', step: q(((f - 1588) * 0.03) % 1, 2) }); break; }
    case 'm1': // the ring feels smaller (through the ropes, dolly zoom)
      MI({ expr: 'scared', sweat: true, drip: ph(0.08), flush: 0.5, lines: lines(1660, 1699), look: q(0.6 * Math.sin(f * 0.15), 1) }, m, { y: hop(0.015) });
      break;
    case 'm2': { // every direction ... already blocked
      const tries = [[1704, 1], [1722, -1], [1740, 1]], t = tries.filter(([f0]) => f >= f0).pop(), sd = t ? t[1] : 0, k = t ? pk(f, t[0], 5, 6, 8) : 0, B = camBasis(cm);
      const side = [B.rt[0] * 0.28 * sd * k, B.rt[2] * 0.28 * sd * k];
      MI({ expr: k > 0.5 ? 'startled' : 'desperate', sweat: true, drip: ph(0.08), flush: 0.55, tilt: q(8 * sd * k, 1), step: k > 0 ? stepW(3, t[0]) : 0 }, [m[0] + side[0], m[1] + side[1]]);
      const cb = [B.rt[0] * 0.22 * sd * k, B.rt[2] * 0.22 * sd * k]; CH({ expr: 'smirk', L: 'defend', R: 'defend', tilt: q(-5 * sd * k, 1) }, [c[0] + cb[0], c[1] + cb[1]]);
      for (const [f0, s_] of tries) if (f >= f0 + 4 && f < f0 + 18) { const P = proj(cm, al(m[0] + B.rt[0] * 0.5 * s_, mY(1.1), m[1] + B.rt[2] * 0.5 * s_)).map(Math.round); out.push(OVF('bx' + f0 + pop(f, f0 + 4, 4), diagFX([{ t: 'x', x: P[0], y: P[1], r: 46, k: pop(f, f0 + 4, 4) }]), cm)); }
      break; }
    case 'n1': // breathing heavier
      MI({ expr: 'exhausted', sweat: true, drip: ph(0.1), flush: 0.65, wet: 0.45, steam: q(ph(0.06), 2), L: 'guardLow', R: 'guardLow', crouch: q(0.05 + 0.03 * Math.sin(f * 0.4), 2), headTilt: q(5 * Math.sin(f * 0.4), 1) }, m, { y: q(0.012 * Math.sin(f * 0.4), 3) }); break;
    case 'n2': { // legs like concrete
      const cc = f >= 1826; MI({ expr: 'exhausted', sweat: true, concrete: cc, L: 'guardLow', R: 'guardLow', crouch: 0.08, tilt: q(1.2 * Math.sin(f * 1.9), 1) }, [m[0] + 0.006 * Math.sin(f * 2.3), m[1]]);
      fx('sh' + ph(0.25), shakeFX(ph(0.25)), al(m[0], RH, m[1] + 0.04), HS, { face: true, order: 7 });
      if (cc) out.push(OVT('cc' + pop(f, 1828), cm, 0, 0.6, 0.06, 'CONCRETE', '#8a8a86', '#ffffff', pop(f, 1828))); break; }
    case 'o1': { // low by the corner pad: the champion's shadow falls over him
      const sh = E.smooth(ramp(f, 1852, 1884)); MI({ expr: 'horror', sweat: true, drip: ph(0.08), flush: 0.6, lines: q(f * 0.6, 0), L: 'guard', R: 'guard', tilt: q(1.5 * Math.sin(f * 1.7), 1) }, m, { tint: '#' + [255, 244, 238].map((v) => Math.round(v * (1 - 0.55 * sh)).toString(16).padStart(2, '0')).join('') });
      break; }
    case 'o2': { // backlit silhouette looming over the cornered kid
      CH({ expr: 'glare', L: 'guardLow', R: 'guardLow', Lb: 'guard', Lk: q(E.smooth(ramp(f, 1900, 1920)), 2) }, c, { tint: '#5a5260' });
      MI({ expr: 'horror', sweat: true, L: 'guard', R: 'guard', crouch: 0.12, tilt: q(1.5 * Math.sin(f * 1.7), 1) }, m, { tint: '#9a96a6' }); break; }
    case 'p1': { // turnbuckle POV: trapped, the champion raises his glove, the crowd rises with phone lights
      MI({ L: 'guard', R: 'guard', crouch: 0.1 }, m, { back: true });
      const up = E.smooth(ramp(f, 1950, 1972)); CH({ expr: 'scheme', L: 'guard', R: 'guard', Rb: 'lift2', Rk: q(up, 2), facing: 0.1 }); break; }
    case 'p2': // "Uh-oh."
      MI({ expr: talk > 0 ? 'dread' : 'horror', sweat: true, drip: ph(0.1), flush: 0.6, wet: 0.4, L: 'guard', R: 'guard', lines: lines(2006, 2020) }, m);
      ov('dz' + q(0.25 + 0.1 * Math.sin(f * 0.5), 2), dangerFX(q(0.25 + 0.1 * Math.sin(f * 0.5), 2)), { order: 6 }); break;
    case 'q1': { // bullet time: the glove an inch from his face
      MI({ expr: 'horror', sweat: true, drip: 0.5, flush: 0.6, wet: 0.4, L: 'guard', R: 'guard', lines: 3 }, m);
      const u = ramp(f, 2021, 2057), Pg = proj(cm, al(m[0] + 0.55, mY(1.05), m[1] + 0.55)), Pf = proj(cm, al(m[0], mY(1.1), m[1]));
      const gx = lerp(1250, Pf[0] + 500, E.easeOut(u)), gy = lerp(Pf[1] + 80, Pf[1] + 40, u); ov('bt' + Math.round(gx) + Math.round(gy), gloveFlyFX(gx, gy, 330, Math.PI, BG, 1.6), { order: 9 });
      if (f >= 2030) out.push(OVT('in' + pop(f, 2030), cm, 0, 0.68, 0.055, 'ONE INCH', '#ff3a2a', '#ffffff', pop(f, 2030))); break; }
    case 'q2': { // the haymaker wind-up (low)
      const w = E.smooth(ramp(f, 2062, 2090)); CH({ expr: f < 2080 ? 'scheme' : 'yell', L: 'guard', R: 'guard', Rb: 'lift2', Rk: q(w, 2), tilt: q(4 * w, 1) });
      break; }
    case 'r1': { // top-down: the pivot plan (cyan curved arrow)
      const c0 = champCorner(2100), m0 = miloCorner(2100); MI({ expr: 'focused' }, m, { face: true }); CH({ expr: 'angry', L: 'guard', R: 'guard' }, c, { face: true });
      const arc = []; for (let i = 0; i <= 20; i++) { const a = (-135 + 150 * i / 20) * RAD, cc = [CORN[0] + 1.15, CORN[1] + 1.15]; arc.push(pl(cm, cc[0] + 0.95 * Math.cos(a), RH + 0.02, cc[1] + 0.95 * Math.sin(a))); }
      const st = pl(cm, m0[0] + 0.1, RH, m0[1] + 0.1), bk = pl(cm, CORN[0] - 0.1, RH, CORN[1] - 0.1);
      out.push(OVF('pv' + q(ramp(f, 2124, 2150), 1) + (f >= 2114), diagFX([{ t: 'path', pts: [st, bk], col: '#ff3a2a', w: 10, k: f >= 2114 ? 1 : 0 }, { t: 'x', x: (st[0] + bk[0]) / 2, y: (st[1] + bk[1]) / 2, r: 30, k: pop(f, 2118) }, { t: 'path', pts: arc, col: '#2fd0e0', w: 16, k: ramp(f, 2124, 2150) }]), cm, 6)); break; }
    case 'r2': { // the slip: pivot around the punch, past his shoulder (slowed)
      const k = pk(f, 2176, 10, 22, 16); CH({ expr: f < 2200 ? 'yell' : 'startled', ...punch(k), tilt: q(-9 * k - 6 * E.easeIn(ramp(f, 2200, 2230)), 1) });
      const mv = f > 2166 && f < 2212; MI({ expr: f < 2190 ? 'focused' : 'smirk', step: mv ? stepW(2.4, 2166) : 0, crouch: q(0.12 * Math.sin(Math.PI * PIV(f)), 2), tilt: q(10 * Math.sin(Math.PI * PIV(f)), 1) }, m);
      if (mv) { const B = camBasis(cm); out.push(OVF('wh' + (f % 4), speedFX(f * 0.05, 0.18), cm, 6)); } break; }
    case 'r3': { // his own momentum carries him past -- into the ropes
      const u = E.easeOut(ramp(f, 2231, 2262)); CH({ L: f < 2262 ? 'run' : 'reach', R: f < 2262 ? 'run' : 'reach', step: f < 2262 ? stepW(6, 2231) : 0, tilt: q(16 * u - 8 * ramp(f, 2262, 2284), 1) }, c, { back: true });
      MI({ expr: 'amazed', L: 'guard', R: 'guard', facing: 0.4, look: 0.6 }, [-1.15, -0.75], { y: hop(0.03) }); break; }
    case 'r4': { // the champion is the one out of position
      CH({ expr: 'dazed', L: 'reach', R: 'shrug', tilt: q(-8 + 3 * Math.sin(f * 0.3), 1), lines: lines(2285, 2340) });
      MI({ expr: f < 2320 ? 'amazed' : 'happy', L: 'guard', R: 'guard', step: q(((f - 2285) * 0.04) % 1, 2) }, m, { y: hop(0.035) }); break; }
    case 's1': // "Whoa! Over here, big guy!"
      MI({ expr: f < 2372 ? 'startled' : 'grin', L: f >= 2372 ? 'wave' : 'guard', R: f >= 2372 ? 'wave' : 'guard', wv: q(f * 0.55, 2), facing: -0.3, look: -0.5, headTilt: q(5 * Math.sin(f * 0.3), 1) }, [-0.4, 0.6], { y: hop(0.04) });
      CH({ expr: 'angry', L: 'reach', R: 'guard', tilt: -5 }, behind([-0.4, 0.6], 15, 4.0, 1.0), { tint: '#d8d8e0' }); break;
    case 's2': { // he attacks again (charge from the corner)
      CH({ expr: 'angry', L: 'run', R: 'run', step: stepW(7, 2417), tilt: -10 });
      ov('sc' + (f % 6), speedFX(f * 0.09, 0.3), { order: 7 }); break; }
    case 's3': { // left hook ... right hand ... dodges both
      const kh = pk(f, 2447, 5, 4, 9), kr = pk(f, 2466, 4, 4, 9); CH({ expr: 'yell', ...(kr > 0 ? punch(kr, 'punch', -1) : punch(kh, 'hook', -1)), tilt: q(-7 * Math.max(kh, kr), 1) });
      MI({ expr: f < 2490 ? 'focused' : 'grin', sweat: true, crouch: q(0.2 * pk(f, 2446, 4, 6, 8), 2), tilt: q(10 * pk(f, 2465, 4, 5, 9), 1) }, m, { y: f > 2478 ? hop(0.03) : 0 });
      for (const [f0, t] of [[2452, 'DUCK!'], [2471, 'SLIP!']]) if (f >= f0 && f < f0 + 16) out.push(OVT('dk' + f0 + pop(f, f0, 4), cm, f0 === 2452 ? -0.35 : 0.35, 0.64, 0.05, t, '#ffffff', '#1a1418', pop(f, f0, 4)));
      break; }
    case 't1': { // legs can barely keep going (wobble)
      const w = Math.sin(f * 0.35); MI({ expr: f < 2540 ? 'exhausted' : 'weary', sweat: true, drip: ph(0.1), flush: 0.65, wet: 0.45, steam: q(ph(0.06), 2), L: 'guardLow', R: 'guardLow', crouch: q(0.16 + 0.06 * w, 2), tilt: q(8 * w, 1) }, [m[0] + 0.04 * w, m[1]]);
      fx('s2' + ph(0.25), shakeFX(ph(0.25)), al(m[0] + 0.04 * w, RH, m[1] + 0.04), HS, { face: true, order: 7 });
      CH({ expr: 'sly', L: 'guard', R: 'guard', step: q(((f - 2517) * 0.03) % 1, 2) }, c, { tint: '#d0d0d8' }); break; }
    case 't3': { // ref between them, the arena erupts
      const k = E.back(ramp(f, 2606, 2620)); RF({ expr: 'yell', L: 'stop', R: 'stop', facing: 0 }, [0.05, -0.1]);
      MI({ expr: f < 2640 ? 'amazed' : 'happy', L: 'guardLow', R: 'guardLow', crouch: 0.1 }, m, { y: hop(0.015) });
      CH({ expr: 'annoyed', L: 'guardLow', R: 'guardLow' }); break; }
    case 't4': break;   // the jumbotron: PUNCHES THROWN 0
    case 'u1': { // "I'm alive! I'm ALIVE!" -- the coach pours water
      sitM({ expr: f < 2760 ? 'happy' : 'laugh', L: 'lift2', R: 'lift2', wet: 0.6, flush: 0.4, headTilt: q(6 * Math.sin(f * 0.25), 1), look: 0.1 });
      const k = ramp(f, 2748, 2756); fx('wt' + q(k, 1) + ph(0.07), waterFX(k, ph(0.07)), al(STOOL[0] - 0.05, RH + 0.75, STOOL[1] + 0.05), 0.55, { order: 6, tint }); break; }
    case 'u2': { // the champion rises from his stool and stares
      const up = E.smooth(ramp(f, 2812, 2832)); CH({ expr: 'glare', sit: up < 0.5, L: 'guardLow', R: 'guardLow', facing: -0.1, look: -0.2 }, BSTOOL, { y: up < 0.5 ? 0.02 : 0 });
      if (f >= 2814) out.push(OVT('r2' + pop(f, 2814), cm, 0, 0.66, 0.06, 'ROUND 2', '#f2c230', '#1a1418', pop(f, 2814))); break; }
    case 'u3': { // he knows your strategy ... and he's coming back
      const bang = Math.abs(Math.sin(f * 0.2)); CH({ expr: f < 2875 ? 'scheme' : 'sly', L: 'guardLow', R: 'guardLow', Lb: 'guard', Lk: q(bang, 2), Rb: 'guard', Rk: q(bang, 2), facing: -0.05, look: 0 }, BSTOOL); break; }
  }
  return out; };
export const fxAt = () => [];
