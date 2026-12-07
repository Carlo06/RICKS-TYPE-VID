// Shot plan for "The Second Moon" — timed to voice.mp3 (75.96 s, 30 fps, 2279 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp } from './motion.js';
import { hillY, TEL, LOOK, PR, LB, SP } from './places.js';
export const FPS = 30, TOTAL = 2279, DECK = 0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sp = (x, y, z) => add3(SP, [x, y, z]);
const tl = (x, z) => [TEL[0] + x, hillY(TEL[0] + x, TEL[2] + z), TEL[2] + z];
const lk = (x, z) => [LOOK[0] + x, hillY(LOOK[0] + x, LOOK[2] + z), LOOK[2] + z];
const pr = (x, y, z) => add3(PR, [x, y, z]);
const lb = (x, y, z) => add3(LB, [x, y, z]);

export const SHOTS = [
  { id: 'hook', a: 0, b: 103, light: 'night' },
  { id: 'beautiful', a: 104, b: 196, light: 'night' },
  { id: 'pictures', a: 197, b: 245, light: 'day' },
  { id: 'scientists', a: 246, b: 295, light: 'golden' },
  { id: 'world', a: 296, b: 395, light: 'space' },
  { id: 'nights', a: 396, b: 512, light: 'night2' },
  { id: 'lookaway', a: 513, b: 688, light: 'night' },
  { id: 'blame', a: 689, b: 762, light: 'night' },
  { id: 'sats', a: 763, b: 881, light: 'space' },
  { id: 'closer', a: 882, b: 984, light: 'dread' },
  { id: 'surface', a: 985, b: 1045, light: 'space' },
  { id: 'cracks', a: 1046, b: 1196, light: 'space' },
  { id: 'press', a: 1197, b: 1240, light: 'press' },
  { id: 'cover', a: 1241, b: 1289, light: 'dusk' },
  { id: 'observ', a: 1290, b: 1415, light: 'space' },
  { id: 'capture', a: 1416, b: 1532, light: 'space' },
  { id: 'lab', a: 1533, b: 1601, light: 'lab' },
  { id: 'opening', a: 1602, b: 1667, light: 'spaceRed' },
  { id: 'lines', a: 1668, b: 1765, light: 'spaceRed' },
  { id: 'hidden', a: 1766, b: 1865, light: 'spaceRed' },
  { id: 'worldsees', a: 1866, b: 2021, light: 'red' },
  { id: 'eye', a: 2022, b: 2084, light: 'spaceRed' },
  { id: 'watching', a: 2085, b: 2174, light: 'space' },
  { id: 'andnow', a: 2175, b: 2201, light: 'red' },
  { id: 'atus', a: 2202, b: 2278, light: 'spaceRed' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const base = { waterDeep: '#000', waterShal: '#000', glint: '#000' };
export const LIGHTS = {
  night: { ...base, night: true, az: 210, el: 38, sky: '#5a6ab0', ground: '#1c2236', hemi: 1.05, sun: '#a8bcff', sunI: 1.5, fog: '#1d2a5c', fogNear: 70, fogFar: 800, skyTop: '#060a26', skyHor: '#2b4080', sat: 1.12, vig: 0.3, stars: 1, gain: '#e8eeff', shadowExt: 16 },
  night2: { ...base, night: true, az: 230, el: 30, sky: '#4a5296', ground: '#16182a', hemi: 0.95, sun: '#9aa8f0', sunI: 1.3, fog: '#181f4a', fogNear: 60, fogFar: 700, skyTop: '#04061c', skyHor: '#222c66', sat: 1.08, vig: 0.34, stars: 1, gain: '#dde2ff', shadowExt: 16 },
  dread: { ...base, night: true, az: 200, el: 40, sky: '#7a5a9a', ground: '#24162a', hemi: 1.0, sun: '#ffb0a0', sunI: 1.5, fog: '#3a1d40', fogNear: 60, fogFar: 700, skyTop: '#12051a', skyHor: '#5a2448', sat: 1.12, vig: 0.34, stars: 0.7, gain: '#ffe6ea', shadowExt: 16 },
  red: { ...base, night: true, az: 190, el: 42, sky: '#c05040', ground: '#2a0e10', hemi: 1.05, sun: '#ff6a4a', sunI: 2.0, fog: '#4a1010', fogNear: 60, fogFar: 700, skyTop: '#1a0306', skyHor: '#8a2014', sat: 1.15, vig: 0.36, stars: 0.4, gain: '#fff0ea', shadowExt: 16 },
  day: { ...base, az: 140, el: 50, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 80, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.18, shadowExt: 14 },
  golden: { ...base, az: 20, el: 10, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.14, gain: '#fff2e2', vig: 0.26, shadowExt: 14 },
  dusk: { ...base, night: true, az: 300, el: 8, sky: '#8a6ab0', ground: '#3a2a40', hemi: 1.05, sun: '#ff9a7a', sunI: 1.9, fog: '#6a4a80', fogNear: 60, fogFar: 760, skyTop: '#241a5a', skyHor: '#e07a6a', sat: 1.14, vig: 0.28, stars: 0.5, shadowExt: 14 },
  space: { ...base, az: 25, el: 15, sky: '#5a6a90', ground: '#05060c', hemi: 0.45, sun: '#ffffff', sunI: 3.0, fog: '#000000', fogNear: 4000, fogFar: 5000, skyTop: '#020310', skyHor: '#0a1030', sat: 1.12, vig: 0.3, stars: 2, shadowExt: 40, clouds: false },
  spaceRed: { ...base, az: 30, el: 20, sky: '#a05050', ground: '#100406', hemi: 0.5, sun: '#ffe0d0', sunI: 2.8, fog: '#000000', fogNear: 4000, fogFar: 5000, skyTop: '#0a0206', skyHor: '#2a0608', sat: 1.15, vig: 0.34, stars: 2, shadowExt: 40, clouds: false },
  press: { ...base, az: 60, el: 55, sky: '#ffeedd', ground: '#5a4a3a', hemi: 1.15, sun: '#fff1dc', sunI: 2.2, fog: '#2a2f45', fogNear: 60, fogFar: 300, skyTop: '#2a2f45', skyHor: '#2a2f45', sat: 1.1, vig: 0.26, shadowExt: 10, clouds: false },
  lab: { ...base, az: 80, el: 60, sky: '#a0c4ff', ground: '#1a2030', hemi: 1.0, sun: '#cfe4ff', sunI: 1.7, fog: '#141a2a', fogNear: 60, fogFar: 300, skyTop: '#141a2a', skyHor: '#141a2a', sat: 1.1, vig: 0.3, gain: '#e8f2ff', shadowExt: 10, clouds: false },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const C = {
  hook: [{ f: 0, pos: [0.5, 0.55, 4.0], look: [-0.2, 4.6, -6], fov: 56 }, { f: 103, pos: [0.3, 0.5, 3.3], look: [-0.1, 5.0, -6], fov: 52, roll: -2 }],
  beautiful: [{ f: 104, pos: [0, 1.4, 5.2], look: [0, 1.6, -2], fov: 48 }, { f: 196, pos: [0.3, 2.6, 5.4], look: [0, 6.5, -16], fov: 52, ease: 'smooth' }],
  pictures: [{ f: 197, pos: [0.8, 0.9, 4.0], look: [0, 3.6, -3], fov: 50 }, { f: 245, pos: [0.5, 0.85, 3.4], look: [0, 3.8, -3], fov: 48 }],
  scientists: [{ f: 246, pos: add3(TEL, [1.6, 1.5, 6.2]), look: add3(TEL, [0.2, 1.9, 0]), fov: 46 }, { f: 295, pos: add3(TEL, [1.3, 1.45, 5.6]), look: add3(TEL, [0.2, 2.0, 0]), fov: 44 }],
  world: [{ f: 296, pos: sp(-18, 4, 46), look: sp(0, 3, 0), fov: 44 }, { f: 395, pos: sp(12, 6, 46), look: sp(0, 3, 0), fov: 42 }],
  nights: [{ f: 396, pos: add3(LOOK, [1.2, 1.2, 5.6]), look: add3(LOOK, [-0.3, 2.6, -3]), fov: 46 }, { f: 512, pos: add3(LOOK, [0.8, 1.1, 4.4]), look: add3(LOOK, [-0.2, 3.2, -3]), fov: 40 }],
  lookaway: [{ f: 513, pos: add3(TEL, [1.2, 1.5, 7.0]), look: add3(TEL, [-0.3, 2.9, -2]), fov: 50 }, { f: 688, pos: add3(TEL, [1.0, 1.45, 6.3]), look: add3(TEL, [-0.3, 3.0, -2]), fov: 48 }],
  blame: [{ f: 689, pos: add3(TEL, [0.6, 1.5, 6.0]), look: add3(TEL, [0.4, 1.6, 0.6]), fov: 44 }, { f: 762, pos: add3(TEL, [0.5, 1.45, 5.4]), look: add3(TEL, [0.4, 1.6, 0.6]), fov: 42, roll: 3 }],
  sats: [{ f: 763, pos: sp(12, 5, 44), look: sp(2, 9, 0), fov: 46 }, { f: 881, pos: sp(8, 4, 40), look: sp(1, 10, 0), fov: 46 }],
  closer: [{ f: 882, pos: [0, 0.8, 5.4], look: [0, 4.2, -10], fov: 54 }, { f: 984, pos: [0, 0.6, 5.0], look: [0, 4.8, -10], fov: 58, roll: 2 }],
  surface: [{ f: 985, pos: sp(6, 2, 50), look: sp(0, 0, 0), fov: 40 }, { f: 1045, pos: sp(3, 1, 36), look: sp(0, 0, 0), fov: 40 }],
  cracks: [{ f: 1046, pos: sp(3.5, 4.5, 25), look: sp(0, 0.8, 9.6), fov: 42 }, { f: 1196, pos: sp(1.2, 1.8, 19.5), look: sp(0, 0, 9.6), fov: 40, roll: -3 }],
  press: [{ f: 1197, pos: pr(0.9, 1.75, 6.6), look: pr(0, 2.6, -3), fov: 44 }, { f: 1240, pos: pr(0.5, 1.7, 5.8), look: pr(0, 2.6, -3), fov: 42 }],
  cover: [{ f: 1241, pos: [0, 1.4, 5.4], look: [0, 2.4, -4], fov: 50 }, { f: 1289, pos: [0, 1.3, 4.8], look: [0, 2.6, -4], fov: 48 }],
  observ: [{ f: 1290, pos: sp(16, 2, 50), look: sp(1, 7, 0), fov: 48 }, { f: 1415, pos: sp(-6, 3, 52), look: sp(1, 7, 0), fov: 48 }],
  capture: [{ f: 1416, pos: sp(1.3, 1.3, 39.5), look: sp(0, 0.2, 0), fov: 44 }, { f: 1532, pos: sp(0.8, 1.0, 36), look: sp(0, 1.0, 0), fov: 38 }],
  lab: [{ f: 1533, pos: lb(0, 1.8, 5.6), look: lb(0, 2.3, -3), fov: 44 }, { f: 1601, pos: lb(0, 2.2, 3.6), look: lb(0, 2.7, -3), fov: 40 }],
  opening: [{ f: 1602, pos: sp(0, 0, 37), look: sp(0, 0, 0), fov: 40 }, { f: 1667, pos: sp(0, 0, 31), look: sp(0, 0, 0), fov: 40 }],
  lines: [{ f: 1668, pos: sp(-20, 8, 30), look: sp(0, 0, 0), fov: 42 }, { f: 1765, pos: sp(-12, 5, 33), look: sp(0, 0, 0), fov: 42 }],
  hidden: [{ f: 1766, pos: sp(0, 1, 36), look: sp(0, 0, 0), fov: 42 }, { f: 1865, pos: sp(30, 7, 24), look: sp(0, 0, 0), fov: 42, path: [sp(18, 4, 34)] }],
  worldsees: [{ f: 1866, pos: [0, 0.7, 5.6], look: [0, 5.4, -10], fov: 60 }, { f: 2021, pos: [0, 0.55, 5.0], look: [0, 5.8, -10], fov: 62, roll: -2 }],
  eye: [{ f: 2022, pos: sp(0, 0, 36), look: sp(0, 0, 0), fov: 40 }, { f: 2050, pos: sp(0, 0, 28), look: sp(0, 0, 0), fov: 40, ease: 'easeOut' }, { f: 2084, pos: sp(0, 0, 26.5), look: sp(0, 0, 0), fov: 40 }],
  watching: [{ f: 2085, pos: sp(-10, -22, 60), look: sp(3, 12, -20), fov: 50 }, { f: 2174, pos: sp(-8, -21, 56), look: sp(3, 12, -20), fov: 48 }],
  andnow: [{ f: 2175, pos: add3(LOOK, [0.8, 1.3, 4.6]), look: add3(LOOK, [-0.2, 3.3, -4]), fov: 48 }, { f: 2201, pos: add3(LOOK, [0.7, 1.25, 4.2]), look: add3(LOOK, [-0.2, 3.3, -4]), fov: 47 }],
  atus: [{ f: 2202, pos: sp(0, 0, 30), look: sp(0, 0, 0), fov: 40 }, { f: 2278, pos: sp(0, 0, 14.5), look: sp(0, 0, 0), fov: 40, ease: 'easeIn' }],
};
const KICKS = [{ f: 579, a: 0.03 }, { f: 643, a: 0.03 }, { f: 676, a: 0.03 }, { f: 700, a: 0.03 }, { f: 718, a: 0.03 }, { f: 1495, a: 0.05 }, { f: 1640, a: 0.02 }, { f: 1700, a: 0.02 }, { f: 2038, a: 0.07 }, { f: 2044, a: 0.05 }, { f: 2230, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(C[S.id], f, { kicks: KICKS });
  let fl = 0;
  const flashAt = (a, n, k) => { if (f >= a && f < a + n) fl = Math.max(fl, k * (1 - (f - a) / n)); };
  flashAt(219, 5, 0.55); flashAt(1495, 6, 0.85); flashAt(2038, 5, 0.6); flashAt(1197, 3, 0.3); flashAt(1212, 3, 0.35); flashAt(1228, 3, 0.3);
  c.flash = fl;
  if (S.light.startsWith('space')) c.shadowAt = c.look;
  if (S.id === 'atus' && f > 2268) c.flash = -0; // keep
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(Cm.pos, [0, 1.8, -1.6]), cinf: 6 };
    case 'pictures': return { focus: dist(Cm.pos, [0, 1.8, -1]), cinf: 9 };
    case 'scientists': return { focus: dist(Cm.pos, add3(TEL, [0, 1.6, 1])), cinf: 7 };
    case 'nights': case 'andnow': return { focus: dist(Cm.pos, add3(LOOK, [0, 1.6, 0])), cinf: 6 };
    case 'blame': return { focus: dist(Cm.pos, add3(TEL, [0.2, 1.6, 0.6])), cinf: 8 };
    case 'press': return { focus: dist(Cm.pos, pr(0, 2, -2.6)), cinf: 8 };
    case 'lab': return { focus: dist(Cm.pos, lb(-0.8, 1.7, 0.8)), cinf: lerp(8, 2, ramp(f, 1570, 1601)) };
    case 'cover': return { focus: dist(Cm.pos, [0, 1.6, -1]), cinf: 6 };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), id = S.id, lt = f - S.a, d = S.b - S.a;
  const W = { sets: ['town'], m1: null, m2: null };
  const crackOn = (k) => ({ crack: k });
  switch (id) {
    case 'hook': { const pop = E.back(ramp(f, 16, 30)); W.m1 = { ndc: [-0.45, 0.5], s: 30 }; W.m2 = { ndc: [0.32, 0.7], s: 28 * Math.max(0.05, pop), halo: 0.35 + 0.8 * (1 - ramp(f, 22, 60)) }; break; }
    case 'beautiful': W.m1 = { ndc: [-0.38, 0.58], s: 27.0 }; W.m2 = { ndc: [0.34, 0.72], s: 23.4 }; break;
    case 'pictures': W.m1 = { ndc: [-0.42, 0.55], s: 27.0, halo: 0.12 }; W.m2 = { ndc: [0.38, 0.72], s: 23.4, halo: 0.1 }; break;
    case 'scientists': W.m1 = { ndc: [-0.45, 0.62], s: 27.0, halo: 0.2 }; W.m2 = { ndc: [0.25, 0.78], s: 23.4, halo: 0.2 };
      W.scope = { pos: TEL, yaw: Math.PI - 0.25, pitch: 0.55 }; break;
    case 'world': W.sets = ['space']; W.earthRot = f * 0.004; W.m1 = { pos: sp(-9, -15, -10), s: 2.6 }; W.m2 = { pos: sp(8, 15, -6), s: 2.6, rot: [0, -0.4, 0] }; break;
    case 'nights': { const k = ramp(f, 455, 495); W.spin = lt * 0.004; W.lightsOff = lt > 40; W.m2 = { ndc: [lerp(-0.15, 0.2, ramp(f, 396, 470)), 0.62], s: lerp(24, 32, E.smooth(k)), crack: 0.6 * Math.sin(k * Math.PI), halo: 0.4 }; W.m1 = { ndc: [lerp(0.5, -0.5, lt / d), 0.32], s: 27.0 }; break; }
    case 'lookaway': { const J = [[0.35, 0.55], [-0.4, 0.72], [0.5, 0.36], [-0.1, 0.8]]; const ji = f < 579 ? 0 : f < 643 ? 1 : f < 676 ? 2 : 3; W.m2 = { ndc: J[ji], s: 16, crack: [579, 643, 676].some((a) => f >= a && f < a + 4) ? 1.5 : 0.1 }; W.m1 = { ndc: [-0.55, 0.3], s: 27.0 };
      W.scope = { pos: TEL, yaw: Math.PI - 0.25, pitch: 0.6 }; break; }
    case 'blame': { const hits = [700, 718, 736]; let wob = 0; for (const h of hits) if (f >= h) wob += 0.12 * Math.exp(-(f - h) / 5) * Math.sin((f - h) * 1.3); W.scope = { pos: TEL, yaw: Math.PI - 0.25, pitch: 0.6, wobble: wob }; W.m2 = { ndc: [-0.2, 0.8], s: 28.8 }; break; }
    case 'sats': { W.sets = ['space']; W.earthRot = f * 0.004; const k = ramp(f, 770, 870), n = Math.max(2, Math.floor(k * 40) + 1), path = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40; path.push(sp(lerp(-5, 6, t) + Math.sin(t * 19) * 2.4, lerp(10, 21, t) + Math.cos(t * 13) * 2.4, -6 + Math.sin(t * 7) * 2)); }
      W.trail = path.slice(0, n); W.m2 = { pos: path[n - 1], s: 1.7, crack: 0.2 }; W.sat = { pos: sp(3, 4, 16), rot: [0.3, f * 0.004, 0.2] }; W.beam = { from: sp(3, 4, 16), to: path[n - 1], r: 1.3 }; W.m1 = { pos: sp(-16, -8, -12), s: 2.6 }; break; }
    case 'closer': W.m2 = { ndc: [0.02, 0.55], s: lerp(30, 110, E.smooth(ramp(f, 888, 980))), crack: 0.35, halo: 0.5 }; W.m1 = { ndc: [-0.7, 0.3], s: 25.2 }; break;
    case 'surface': W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, rot: [0.05, lt * 0.0008, 0], crack: 0.5 * ramp(f, 1000, 1045), halo: 0.2, base: 0.35 }; break;
    case 'cracks': W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: lerp(0.5, 1.6, E.smooth(ramp(f, 1080, 1160))), halo: 0.1, base: 0.35 }; break;
    case 'press': W.sets = ['press']; break;
    case 'cover': W.m2 = { ndc: [0.0, 0.72], s: 54.0, crack: 0.9, halo: 0.4 }; break;
    case 'observ': W.sets = ['space']; W.earthRot = 0.6 + f * 0.003; W.m2 = { pos: sp(3, 24, -10), s: 3.2, crack: 0.8 }; W.obsBeams = { k: ramp(f, 1296, 1400), target: sp(3, 24, -10) }; W.m1 = { pos: sp(-16, -8, -12), s: 2.6 }; break;
    case 'capture': W.sets = ['space']; W.earthPos = [-14, -16, 10]; W.earthRot = f * 0.003; W.sat = { pos: sp(0, 0, 30), look: sp(0, 2, -30), flash: f >= 1495 && f < 1505 ? 1 - (f - 1495) / 10 : 0 }; W.m2 = { pos: sp(0, 2, -30), s: 7, crack: 1.0, halo: 0.3 }; break;
    case 'lab': W.sets = ['lab']; break;
    case 'opening': { const o = 0.12 * E.smooth(ramp(f, 1612, 1667)); W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: 1.8, open: o, glow: o * 5, halo: 0.15, base: 0.35, eye: [0.25, Math.PI * 0.85] }; break; }
    case 'lines': { const o = lerp(0.12, 0.4, E.smooth(ramp(f, 1668, 1765))); W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: 2, open: o, glow: 0.8, halo: 0.1, base: 0.35, eye: [0.25, Math.PI * 0.85] }; break; }
    case 'hidden': { const o = lerp(0.4, 0.8, E.smooth(ramp(f, 1766, 1865))); W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: 2, open: o, glow: 0.9, halo: 0.1, base: 0.35, eye: [0.25, Math.PI * 0.85] }; break; }
    case 'worldsees': W.m2 = { ndc: [0.0, 0.56], s: lerp(150, 175, ramp(f, 1866, 2021)), crack: 2, open: 0.8, glow: 1, halo: 0.2, base: 0.4, eye: [0.3, Math.PI * 0.85] }; break;
    case 'eye': { const k = E.back(ramp(f, 2024, 2040), 1.2); W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: 2, open: 0.85, glow: 0.9, halo: 0.1, base: 0.35, eye: [lerp(0.25, 0, k), lerp(Math.PI * 0.85, 0, k)], pupil: lerp(1, 0.6, ramp(f, 2040, 2056)) }; break; }
    case 'watching': W.sets = ['space']; W.earthRot = f * 0.004; W.m2 = { pos: sp(6, 26, -45), s: 16, crack: 2, open: 0.85, glow: 0.9, halo: 0.1, base: 0.35, look: SP, pupil: 0.7 }; break;
    case 'andnow': W.spin = 0.2; W.m2 = { ndc: [0.04, 0.55], s: 198.0, crack: 2, open: 0.85, glow: 1, halo: 0.2, base: 0.4, look: 'cam', pupil: 0.7 }; break;
    case 'atus': { const k = E.smooth(ramp(f, 2204, 2220)); W.sets = ['space']; W.earth = false; W.m2 = { pos: SP, s: 10, crack: 2, open: 0.88, glow: 0.9, halo: 0.05, base: 0.35, eye: [lerp(-0.25, 0, k), lerp(0.5, 0, k)], pupil: lerp(0.6, 1.6, E.smooth(ramp(f, 2226, 2262))) }; break; }
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], lt = f - S.a;
  const tint = { night: '#c9d4ff', night2: '#b8c2f0', dread: '#e6c8e8', red: '#ffb8a8', golden: '#ffe2c8', dusk: '#f0d0e0', lab: '#dce8ff' }[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  switch (S.id) {
    case 'hook': A('hero', 3, { expr: f < 18 ? 'curious' : 'amazed', L: 'hang', R: f < 24 ? 'hang' : 'point', look: 0.3, headTilt: -4, facing: 0.3 }, [0, 0, -1.6]); break;
    case 'beautiful': {
      const crowd = [['civ1', 11, 'grin', 'up', 'up', [-1.6, -2.4]], ['photo', 12, 'amazed', 'cheek', 'cheek', [-1.0, -1.0]], ['hero', 3, 'smile_closed', 'hang', 'point', [0.2, -1.8]], ['civ3', 13, 'relief', 'belly', 'hang', [1.4, -1.2]], ['civ5', 14, 'amazed', 'wave', 'hang', [1.8, -2.9]], ['civ2', 15, 'smile', 'cross', 'cross', [-0.4, -3.6]], ['civ4', 16, 'grin', 'hang', 'up', [1.0, -4.2]]];
      crowd.forEach(([w, s, e, l, r, p]) => A(w, s, { expr: e, L: l, R: r, look: 0.2, headTilt: -3, wv: f * 0.3 }, [p[0], 0, p[1]])); break; }
    case 'pictures':
      A('photo', 12, { expr: f < 219 ? 'focused' : 'grin', R: 'phone', L: 'hang', flash: f >= 219 && f < 224 ? q(1 - (f - 219) / 5, 1) : 0, facing: 0.4, look: 0.5 }, [0, 0, -1]);
      A('civ4', 16, { expr: 'laugh', R: 'phone', L: 'thumb', flash: f >= 232 && f < 236 ? 0.8 : 0, facing: -0.4 }, [1.3, 0, -2.6]); break;
    case 'scientists':
      A('astro', 21, { expr: 'focused', L: 'scope', R: 'scope', facing: -0.6, look: -0.6 }, tl(-0.45, 1.25));
      A('sci', 22, { expr: 'curious', L: 'hang', R: 'chin', facing: -0.5, look: -0.5 }, tl(1.5, 0.9)); break;
    case 'nights': A('hero', 3, { expr: f < 470 ? 'curious' : 'worried', L: 'hang', R: 'hang', look: 0.4, headTilt: -5, sweat: f > 480 }, lk(0, 0)); break;
    case 'lookaway': {
      const away = f >= 545 && f < 612, after = f >= 646;
      A('astro', 21, { expr: after ? 'shock' : away ? 'whistle' : 'focused', L: after ? 'cheek' : 'scope', R: after ? 'cheek' : away ? 'hip' : 'scope', facing: away || after ? 0 : -0.6, look: away ? 0.2 : after ? 0.5 : -0.6, headTilt: after ? -4 : 0 }, tl(-0.45, 1.25)); break; }
    case 'blame': {
      const hit = [700, 718, 736].some((h) => f >= h - 4 && f < h + 2);
      A('astro', 21, { expr: f < 745 ? 'angry' : 'pained', L: 'hang', R: f < 745 ? (hit ? 'reach' : 'fist') : 'temple', swirl: q((f * 0.35) % 6.28, 1), facing: -0.4, look: -0.5 }, tl(-0.35, 1.1));
      A('sci', 22, { expr: f < 728 ? 'nervous' : 'worried', L: f < 728 ? 'hip' : 'hang', R: f < 728 ? 'thumb' : 'chin', facing: -0.6, look: -0.6 }, tl(1.3, 0.6)); break; }
    case 'closer': {
      [['civ1', 11, -1.3, -1.6], ['hero', 3, -0.2, -0.9], ['civ5', 14, 0.9, -1.8], ['civ3', 13, 1.6, -3.0], ['civ2', 15, -1.0, -3.6]].forEach(([w, s, x, z], i) => {
        const k = E.smooth(ramp(f, 900 + i * 8, 950 + i * 8)); A(w, s, { expr: k < 0.3 ? 'amazed' : 'scared', L: k > 0.5 && i % 2 ? 'cheek' : 'hang', R: k > 0.5 ? 'cheek' : 'hang', look: 0.2, headTilt: -5 }, [x, 0, z + k * 1.2]); }); break; }
    case 'press': {
      const g = Math.sin(lt * 0.35);
      A('official', 31, { expr: 'stern', R: g > 0 ? 'point' : 'fist', L: 'hang', facing: 0.2 }, pr(0, 0, -2.75));
      A('aide', 32, { expr: 'nervous', L: 'cross', R: 'cross' }, pr(-2.2, 0, -3.5));
      A('civ2', 15, { expr: 'shock', R: 'phone', L: 'hang', flash: lt % 15 < 3 ? 0.8 : 0, facing: -0.6 }, pr(-1.25, 0, 2.6));
      A('civ4', 16, { expr: 'worried', R: 'phone', L: 'hang', flash: (lt + 7) % 15 < 3 ? 0.8 : 0, facing: -0.6 }, pr(1.35, 0, 2.2)); break; }
    case 'cover':
      [['civ1', 11, -1.1, -1.2], ['photo', 12, 0.1, -0.6], ['civ3', 13, 1.2, -1.6], ['hero', 3, -0.4, -2.8], ['civ5', 14, 0.9, -3.3]].forEach(([w, s, x, z], i) => {
        const k = ramp(f, 1244 + i * 4, 1256 + i * 4); A(w, s, { expr: k > 0.5 ? (i === 1 ? 'worried' : 'pained') : 'scared', L: k > 0.5 ? 'cover' : 'hang', R: k > 0.5 && i !== 1 ? 'cover' : 'hang', look: i === 1 ? 0.6 : 0 }, [x, 0, z]); }); break;
    case 'lab': {
      const k = f > 1556;
      A('sci', 22, { expr: k ? 'shock' : 'focused', L: k ? 'cheek' : 'hang', R: k ? 'cheek' : 'chin', facing: 0.4 }, lb(-0.85, 0, 0.9));
      A('astro', 21, { expr: f > 1566 ? 'scared' : 'curious', L: 'hang', R: f > 1566 ? 'cheek' : 'point', facing: -0.5, look: -0.6 }, lb(1.05, 0, 0.2)); break; }
    case 'worldsees': {
      const crowd = [['hero', 3, -0.4, -1.0, 'shock', 'cheek', 'cheek'], ['civ1', 11, -1.7, -1.8, 'scared', 'cover', 'cover'], ['photo', 12, 1.0, -1.4, 'shock', 'hang', 'phone'], ['civ3', 13, 2.1, -2.6, 'pained', 'temple', 'hang'], ['civ5', 14, -1.0, -3.2, 'scared', 'up', 'up'], ['civ2', 15, 0.5, -3.8, 'shock', 'cheek', 'cheek'], ['civ4', 16, 1.6, -4.4, 'scared', 'hang', 'point']];
      crowd.forEach(([w, s, x, z, e, l, r], i) => { const k = ramp(f, 1880 + i * 6, 1890 + i * 6); A(w, s, { expr: k > 0.5 ? e : 'amazed', L: k > 0.5 ? l : 'hang', R: k > 0.5 ? r : 'hang', look: 0.1, headTilt: -5, swirl: q((f * 0.3) % 6.28, 1), sweat: i % 2 === 0 }, [x, 0, z]); }); break; }
    case 'andnow': A('hero', 3, { expr: 'scared', L: 'hang', R: 'hang', look: 0.3, headTilt: -6, sweat: true }, lk(0, 0)); break;
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'beautiful') for (let i = 0; i < 6; i++) { const t = q(((f * 0.02) + i / 6) % 1, 2); out.push(FX('st' + t, (p) => T.fxStars(p, t), [-2.6 + i * 1.05, 2.4 + (i % 2) * 0.5, -1.5 - (i % 3)], 0.45)); }
  if (S.id === 'blame') for (const h of [700, 718, 736]) if (f >= h && f < h + 8) { const t = q((f - h) / 8, 2); out.push(FX('b' + t, (p) => T.fxBurst(p, t), add3(TEL, [-0.15, 1.35, 0.9]), 0.6)); }
  if (S.id === 'blame' && f > 745) { const t = q(((f - 745) / 20) % 1, 2); out.push(FX('cr' + t, (p) => { p.g.translate(150, 400); T.fxCreak(p, t); }, add3(TEL, [0.0, 1.0, 0.4]), 0.5)); }
  if (S.id === 'lab' && f > 1556) { const t = q(Math.min(1, (f - 1556) / 10), 2); out.push(FX('lb' + t, (p) => T.fxBurst(p, t, '#ffe2a0'), lb(-0.85, 2.0, 1.0), 0.7)); }
  return out;
};
