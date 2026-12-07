// Shot plan for "The Great Molasses Flood" — timed to voice.mp3 (1.2x, 64.52 s, 30 fps, 1936 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { TANK, TR, TH, TFRONT, EL_Z, EL_Y, HOUSE } from './places.js';
export const FPS = 30, TOTAL = 1936, DECK = 0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const tz = (x) => TANK[2] + Math.sqrt(Math.max(0, TR * TR - x * x)); // z of the tank wall at x

export const SHOTS = [
  { id: 'hook', a: 0, b: 101, light: 'winter' },
  { id: 'syrup', a: 102, b: 164, light: 'winter' },
  { id: 'northend', a: 165, b: 234, light: 'winter' },
  { id: 'tank', a: 235, b: 394, light: 'day' },
  { id: 'groan', a: 395, b: 497, light: 'dusk' },
  { id: 'leaking', a: 498, b: 635, light: 'day' },
  { id: 'kids', a: 636, b: 763, light: 'day' },
  { id: 'complain', a: 764, b: 845, light: 'overcast' },
  { id: 'warm', a: 846, b: 930, light: 'warm' },
  { id: 'rivets', a: 931, b: 1016, light: 'warm' },
  { id: 'wall', a: 1017, b: 1168, light: 'warm' },
  { id: 'railway', a: 1169, b: 1225, light: 'warm' },
  { id: 'building', a: 1226, b: 1297, light: 'warm' },
  { id: 'memorial', a: 1298, b: 1361, light: 'somber' },
  { id: 'rescuers', a: 1362, b: 1533, light: 'cold' },
  { id: 'wrong', a: 1534, b: 1577, light: 'explain' },
  { id: 'thin', a: 1578, b: 1701, light: 'explain' },
  { id: 'balloon', a: 1702, b: 1783, light: 'day' },
  { id: 'knew', a: 1784, b: 1840, light: 'golden' },
  { id: 'didnt', a: 1841, b: 1886, light: 'golden' },
  { id: 'painted', a: 1887, b: 1935, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  winter: { az: 200, el: 26, sky: '#c4d6f2', ground: '#8a8272', hemi: 1.15, sun: '#fff3e2', sunI: 2.4, fog: '#cfdcec', fogNear: 80, fogFar: 900, skyTop: '#4a86d4', skyHor: '#d2e2f2', sat: 1.1, vig: 0.2, shadowExt: 26 },
  day: { az: 140, el: 48, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 80, fogFar: 900, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.18, shadowExt: 24 },
  overcast: { az: 160, el: 40, sky: '#c8ccd8', ground: '#7a746a', hemi: 1.35, sun: '#f2eee8', sunI: 1.4, fog: '#c4c8d2', fogNear: 60, fogFar: 700, skyTop: '#8a98b4', skyHor: '#d0d4de', sat: 1.02, vig: 0.22, shadowExt: 20 },
  warm: { az: 110, el: 30, sky: '#d0dcf0', ground: '#9a8a6a', hemi: 1.15, sun: '#fff0c8', sunI: 2.8, fog: '#e4e6e0', fogNear: 90, fogFar: 950, skyTop: '#3a7ad4', skyHor: '#f2e4c8', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.14, gain: '#fff8ee', vig: 0.2, shadowExt: 30 },
  golden: { az: 70, el: 12, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760, skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.14, gain: '#fff2e2', vig: 0.26, shadowExt: 22 },
  dusk: { night: true, az: 290, el: 8, sky: '#8a6ab0', ground: '#3a2a40', hemi: 1.05, sun: '#ff9a7a', sunI: 1.9, fog: '#6a4a80', fogNear: 60, fogFar: 760, skyTop: '#241a5a', skyHor: '#e07a6a', sat: 1.14, vig: 0.28, stars: 0.4, shadowExt: 24 },
  somber: { night: true, az: 120, el: 24, sky: '#a0b0d8', ground: '#5a5a6a', hemi: 1.7, sun: '#e0c8e0', sunI: 1.8, fog: '#4a5070', fogNear: 40, fogFar: 500, skyTop: '#1a1e3a', skyHor: '#7a6a8a', sat: 0.82, vig: 0.36, stars: 0.3, gain: '#e8e8f4', shadowExt: 18 },
  cold: { night: true, az: 220, el: 30, sky: '#8aa0e0', ground: '#3a4466', hemi: 1.5, sun: '#c8d8ff', sunI: 2.0, fog: '#2a3a6a', fogNear: 50, fogFar: 600, skyTop: '#0a1030', skyHor: '#3a5090', sat: 1.0, vig: 0.3, stars: 0.8, gain: '#e4ecff', shadowExt: 18 },
  explain: { night: true, az: 210, el: 40, sky: '#7a8ad0', ground: '#3a4466', hemi: 1.45, sun: '#b8ccff', sunI: 2.0, fog: '#1d2a5c', fogNear: 70, fogFar: 700, skyTop: '#060a26', skyHor: '#2b4080', sat: 1.1, vig: 0.3, stars: 1, gain: '#e8eeff', shadowExt: 22 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const C = {
  hook: [{ f: 0, pos: [22, 1.0, 5.3], look: [6, 5.2, -1.5], fov: 62 }, { f: 101, pos: [24, 0.9, 5.4], look: [7, 5.6, -1.5], fov: 58, roll: -3 }],
  syrup: [{ f: 102, pos: [10.4, 1.75, 5.2], look: [10, 1.8, 2], fov: 36 }, { f: 164, pos: [10.3, 1.75, 4.6], look: [10, 1.8, 2], fov: 34 }],
  northend: [{ f: 165, pos: [24, 6, 2], look: [0, 6, -24], fov: 54 }, { f: 234, pos: [30, 32, 12], look: [-2, 3, -30], fov: 52, path: [[28, 19, 4]] }],
  tank: [{ f: 235, pos: [9, 1.0, -10.6], look: [1, 3.2, -14], fov: 62 }, { f: 320, pos: [9, 1.2, -10.6], look: [0, 14, -18], fov: 68 }, { f: 394, pos: [16, 21, 0], look: [-1, 14, -24], fov: 50, path: [[12, 13, -10.6]] }],
  groan: [{ f: 395, pos: [-4.2, 1.4, -8.0], look: [-2.2, 3.2, -15], fov: 58 }, { f: 497, pos: [-4.0, 1.4, -8.4], look: [-2.2, 3.8, -15], fov: 56, roll: 3 }],
  leaking: [{ f: 498, pos: [2.2, 5, -10.4], look: [0, 6.5, -14], fov: 50 }, { f: 635, pos: [2.6, 2.2, -10.0], look: [0, 3, -14], fov: 52 }],
  kids: [{ f: 636, pos: [4.0, 1.3, -8.2], look: [4.0, 1.9, -14], fov: 54 }, { f: 763, pos: [4.0, 1.3, -8.7], look: [4.0, 2.0, -14], fov: 52 }],
  complain: [{ f: 764, pos: [-0.6, 1.6, 5.0], look: [-0.8, 1.7, -1.5], fov: 50 }, { f: 803, pos: [-0.3, 1.6, 4.6], look: [-0.3, 1.7, -1.5], fov: 48 }, { f: 845, pos: [0.4, 1.6, 4.2], look: [0.6, 1.7, -1.5], fov: 44 }],
  warm: [{ f: 846, pos: [6.2, 1.3, 3.6], look: [6, 3.6, -8], fov: 48 }, { f: 930, pos: [6.0, 1.4, 3.2], look: [6, 3.0, -8], fov: 46 }],
  rivets: [{ f: 931, pos: [4.5, 3, -10.4], look: [0, 5, -14], fov: 52 }, { f: 1016, pos: [6.5, 2.5, -10.2], look: [0, 5, -14.5], fov: 58, roll: 4 }],
  wall: [{ f: 1017, pos: [33, 1.3, 4.6], look: [17, 4.0, -1.2], fov: 60 }, { f: 1168, pos: [36, 1.2, 4.8], look: [22, 3.8, -1.2], fov: 62, roll: -3 }],
  railway: [{ f: 1169, pos: [15, 2.8, 3.2], look: [-1, 4.3, -8], fov: 52 }, { f: 1225, pos: [13, 2.6, 2.8], look: [-1, 3.8, -8], fov: 50, roll: 3 }],
  building: [{ f: 1226, pos: [31, 3.6, -3], look: [16, 3.2, -17], fov: 48 }, { f: 1297, pos: [30, 3.4, -4], look: [18, 2.8, -16], fov: 46 }],
  memorial: [{ f: 1298, pos: [6.5, 2.1, 3.6], look: [2.6, 0.9, -1], fov: 44 }, { f: 1361, pos: [5.4, 1.9, 2.6], look: [2.8, 0.9, -1], fov: 40 }],
  rescuers: [{ f: 1362, pos: [1.8, 1.6, 3.6], look: [0.3, 1.3, -1.2], fov: 52 }, { f: 1533, pos: [-0.8, 1.6, 3.4], look: [-0.3, 1.3, -1.2], fov: 50 }],
  wrong: [{ f: 1534, pos: [6.2, 1.6, -7.4], look: [3.2, 2.8, -15], fov: 54 }, { f: 1577, pos: [5.8, 1.6, -7.9], look: [3.4, 2.6, -15], fov: 50 }],
  thin: [{ f: 1578, pos: [4.0, 1.5, -8.2], look: [3.9, 2.0, -14], fov: 52 }, { f: 1701, pos: [4.0, 1.5, -8.8], look: [3.9, 2.2, -14], fov: 48 }],
  balloon: [{ f: 1702, pos: [-6.1, 1.75, 1.6], look: [-6, 1.85, -2.5], fov: 40 }, { f: 1783, pos: [-6.0, 1.75, 1.0], look: [-6, 1.85, -2.5], fov: 38 }],
  knew: [{ f: 1784, pos: [4.6, 1.5, -8.2], look: [4.0, 2.2, -14], fov: 48 }, { f: 1840, pos: [4.4, 1.5, -8.8], look: [4.0, 2.2, -14], fov: 45 }],
  didnt: [{ f: 1841, pos: [4.4, 1.5, -8.4], look: [4.2, 2.1, -14], fov: 48 }, { f: 1886, pos: [5.2, 1.5, -8.4], look: [5.2, 2.1, -14], fov: 48 }],
  painted: [{ f: 1887, pos: [4.0, 1.5, -8.4], look: [4.0, 2.6, -14], fov: 54 }, { f: 1935, pos: [4.0, 1.4, -8.9], look: [4.0, 5.6, -14], fov: 68 }],
};
const KICKS = [{ f: 947, a: 0.03 }, { f: 957, a: 0.03 }, { f: 962, a: 0.04 }, { f: 996, a: 0.06 }, { f: 1030, a: 0.04 }, { f: 1180, a: 0.05 }, { f: 1205, a: 0.04 }, { f: 1240, a: 0.05 }, { f: 1758, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(C[S.id], f, { kicks: KICKS });
  let fl = 0;
  const flashAt = (a, n, k) => { if (f >= a && f < a + n) fl = Math.max(fl, k * (1 - (f - a) / n)); };
  flashAt(846, 6, 0.7); flashAt(1534, 5, 0.4);
  c.flash = fl;
  if (S.id === 'wall') c.shadowAt = [28, 0, 0];
  if (S.id === 'northend' || S.id === 'tank') c.shadowAt = [0, 0, -14];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f);
  switch (S.id) {
    case 'hook': return { focus: dist(Cm.pos, [15, 1.4, 0.6]), cinf: 5 };
    case 'syrup': return { focus: dist(Cm.pos, [10, 1.8, 2]), cinf: 10 };
    case 'kids': return { focus: dist(Cm.pos, [4.0, 1.6, -12.8]), cinf: 8 };
    case 'complain': return { focus: dist(Cm.pos, [lerp(-1.6, 0.8, ramp(f, 795, 815)), 1.6, -1.2]), cinf: 8 };
    case 'warm': return { focus: dist(Cm.pos, [6, 1.6, -1]), cinf: 7 };
    case 'memorial': return { focus: dist(Cm.pos, [2.8, 0.9, -0.6]), cinf: 9 };
    case 'rescuers': return { focus: dist(Cm.pos, [0, 1.4, -0.6]), cinf: 7 };
    case 'thin': case 'knew': case 'didnt': return { focus: dist(Cm.pos, [4.0, 1.6, -12.4]), cinf: 8 };
    case 'balloon': return { focus: dist(Cm.pos, [-6, 1.8, -2.5]), cinf: 10 };
    case 'wrong': return { focus: dist(Cm.pos, [4.6, 1.6, -10.8]), cinf: 6 };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), id = S.id, lt = f - S.a;
  const W = { tank: { streak: 0 } };
  switch (id) {
    case 'hook': W.wave = { x: lerp(-3, 5, lt / 101), h: 9.5 }; W.tank.burst = 1; break;
    case 'syrup': break;
    case 'tank': break;
    case 'groan': W.tank.wobble = 0.012 * Math.sin(f * 0.5) * (0.4 + 0.6 * Math.abs(Math.sin(f * 0.07))); break;
    case 'leaking': W.tank.streak = E.smooth(ramp(f, 524, 620)); break;
    case 'kids': case 'complain': case 'warm': W.tank.streak = 1; break;
    case 'rivets': { W.tank.streak = 1; W.tank.wobble = 0.02 * ramp(f, 931, 975) * Math.sin(f * 0.9); W.rivets = 944; W.tank.burst = 0.35 * E.easeOut(ramp(f, 990, 1016)); break; }
    case 'wall': W.tank.burst = 1; W.wave = { x: lerp(-8, 19, E.smooth(ramp(f, 1017, 1168)) * 0.6 + ramp(f, 1017, 1168) * 0.4), h: 7.6 }; break;
    case 'railway': W.tank.burst = 1; W.flood = lerp(0.6, 2.4, E.easeOut(ramp(f, 1169, 1200))); W.el = { sag: E.easeOut(ramp(f, 1176, 1210)) }; break;
    case 'building': W.tank.burst = 1; W.el = { sag: 1 }; W.flood = 2.0; W.house = { shove: E.back(ramp(f, 1234, 1268), 0.8) }; break;
    case 'memorial': W.tank.burst = 1; W.el = { sag: 1 }; W.house = { shove: 1 }; W.flood = 0.85; W.cap = [lerp(3.2, 2.6, lt / 63), 0.86, -0.6]; break;
    case 'rescuers': W.tank.burst = 1; W.el = { sag: 1 }; W.house = { shove: 1 }; W.flood = 0.95; break;
    case 'wrong': W.tank.burst = 1; W.el = { sag: 1 }; W.house = { shove: 1 }; W.flood = 0.25; break;
    case 'thin': W.tank.wobble = f > 1599 && f < 1650 ? 0.03 * Math.sin((f - 1599) * 0.8) * (1 - (f - 1599) / 51) : 0; break;
    case 'balloon': break;
    case 'knew': case 'didnt': W.tank.streak = 1; break;
    case 'painted': W.tank.streak = 1; W.tank.paint = E.smooth(ramp(f, 1890, 1924)); break;
    case 'northend': break;
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], lt = f - S.a;
  const tint = { dusk: '#f0d0e0', somber: '#c8cce0', cold: '#c9d4ff', explain: '#c9d4ff', golden: '#ffe2c8', warm: '#fff4e4' }[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const run = (f0, sp) => q(((f - f0) / 30 * sp / 1.6) % 1, 2);
  switch (S.id) {
    case 'hook': A('newsboy', 3, { expr: 'shock', L: 'run', R: 'run', step: run(0, 4.2), look: 0.2, headTilt: 4, sweat: true }, [14.5 + lt * 0.04, Math.abs(Math.sin(f * 0.55)) * 0.06, 2.0]);
      A('neighW', 41, { expr: 'scared', L: 'up', R: 'up', step: run(4, 4) }, [11.0 + lt * 0.04, 0, 0.2]); break;
    case 'syrup': { const land = f >= 112; A('newsboy', 3, { expr: f < 112 ? 'curious' : f < 128 ? 'shock' : 'lick', L: 'hang', R: f > 132 ? 'chin' : 'hang', goo: land, look: f < 112 ? 0 : 0.3, headTilt: land && f < 118 ? -6 : 0 }, [10, 0, 2]); break; }
    case 'northend': { [['worker2', 51, 6, 2.2, 1.2], ['neighW', 41, -3, -2.5, -1.1], ['kidB', 62, 14, 4.5, 1.4]].forEach(([w, s, x0, z, sp]) => { const k = walk(f, 165, Math.abs(sp)); A(w, s, { expr: 'smile', L: 'hang', R: 'hang', step: q(k.phase, 2) }, [x0 + Math.sign(sp) * k.dist, 0, z]); }); break; }
    case 'tank': A('worker', 52, { expr: f < 290 ? 'curious' : 'amazed', L: 'hang', R: f < 290 ? 'hang' : 'point', look: 0.4, headTilt: -6, facing: -0.3 }, [4.2, 0, -12.2]); break;
    case 'groan': { const hit = Math.sin(f * 0.07) > 0.6; A('worker', 52, { expr: hit ? 'scared' : 'worried', L: 'hang', R: hit ? 'cheek' : 'hang', look: 0.4, headTilt: -5, sweat: hit }, [-3.2, 0, -12.0]);
      A('worker2', 51, { expr: hit ? 'shock' : 'nervous', L: hit ? 'cheek' : 'hang', R: hit ? 'cheek' : 'chin', look: 0.3, headTilt: -4 }, [-1.6, 0, -12.9]); break; }
    case 'kids': {
      [['kidA', 61, 3.0], ['kidB', 62, 4.0], ['kidC', 63, 5.0]].forEach(([w, s, x], i) => A(w, s, { expr: ['grin', 'laugh', 'smile'][(i + Math.floor(f / 25)) % 3], L: i === 1 ? 'up' : 'hang', R: 'cup', cupFill: f > 690 + i * 15, look: 0.4, headTilt: -4, wv: f * 0.3 }, [x, 0, tz(x) + 1.0])); break; }
    case 'complain': {
      const boss = f >= 800;
      A('neighW', 41, { expr: 'angry', L: 'hip', R: 'point', facing: 0.5, look: 0.6 }, [-1.5, 0, -1.2]);
      A('neighM', 42, { expr: f < 785 ? 'stubborn' : 'angry', L: 'fist', R: 'point', facing: 0.4, look: 0.6 }, [-0.6, 0, -2.2]);
      A('boss', 71, { expr: boss ? (f > 822 ? 'smirk' : 'relief') : 'neutral', L: boss && f > 818 ? 'shrug' : 'cross', R: boss && f > 818 ? 'shrug' : 'cross', facing: -0.3, look: boss ? -0.1 : -0.5, headTilt: boss && f > 818 ? 6 : 0 }, [0.9, 0.02 * (boss && f > 818 ? Math.sin((f - 818) * 0.6) : 0), -1.4]); break; }
    case 'warm': A('neighM', 42, { expr: f < 885 ? 'relief_open' : 'dazed', L: 'wave', R: 'hip', wv: f * 0.6, sweat: true, look: 0.3, headTilt: -3 }, [6, 0, -1]);
      A('kidA', 61, { expr: 'grin', L: 'up', R: 'up' }, [3.6, 0, -2.4]); break;
    case 'rivets': A('worker', 52, { expr: f < 945 ? 'curious' : 'shock', L: f < 945 ? 'hang' : 'cheek', R: f < 945 ? 'point' : 'cheek', look: 0.4, headTilt: -6, sweat: f > 950 }, [3.0, 0, -12.6 + 0.5]); break;
    case 'wall': {
      [['newsboy', 3, 25, 1.6, 4.6], ['neighW', 41, 23.5, -0.4, 4.2], ['kidB', 62, 22, 2.4, 4.4], ['worker2', 51, 26.5, 0.6, 4.8]].forEach(([w, s, x0, z, sp], i) => {
        const x = x0 + (lt / 30) * sp * 0.22; A(w, s, { expr: i % 2 ? 'scared' : 'shock', L: i === 1 ? 'up' : 'run', R: i === 1 ? 'up' : 'run', step: run(1017 + i * 7, sp), sweat: true, headTilt: (i % 2 ? -1 : 1) * 4 }, [x, Math.abs(Math.sin((f + i * 5) * 0.55)) * 0.07, z]); }); break; }
    case 'rescuers': {
      [['sailor', 81, -1.0, -0.6, 'reach', 'reach'], ['fireman', 82, 0.3, -1.8, 'lift', 'reach'], ['sailor', 83, 1.1, 0.2, 'hang', 'reach']].forEach(([w, s, x, z, l, r], i) => {
        const wd = Math.sin((f + i * 20) * 0.08); A(w, s, { expr: i === 1 ? 'stubborn' : 'pained', L: l, R: r, lift: 0.3 + 0.2 * wd, look: 0.2 * wd, tilt: q(wd * 4, 1) }, [x + (lt / 171) * -0.6 + wd * 0.05, -0.05 + 0.03 * Math.abs(wd), z], { blob: false }); }); break; }
    case 'wrong': A('newsboy', 3, { expr: 'dazed', L: 'hang', R: 'temple', swirl: q((f * 0.35) % 6.28, 1), look: 0.4, headTilt: -5 }, [4.6, 0, -10.8]); break;
    case 'thin': A('inspector', 91, { expr: f < 1640 ? 'snore' : 'dazed', L: 'clip', R: 'clip', headTilt: f < 1640 ? 12 : 0, tilt: f < 1640 ? -4 : 0 }, [4.8, 0, tz(4.8) + 1.4]);
      A('worker', 52, { expr: f < 1599 ? 'smile' : 'shock', L: 'hang', R: f < 1599 ? 'thumb' : 'cheek', look: -0.4 }, [2.9, 0, tz(2.9) + 0.9]); break;
    case 'balloon': { const pop = f >= 1758; A('kidC', 63, { expr: pop ? (f < 1770 ? 'shock' : 'dazed') : 'squint', L: pop ? 'cheek' : 'blow', R: pop ? 'cheek' : 'blow', goo: pop }, [-6, 0, -2.5]); break; }
    case 'knew': A('boss', 71, { expr: f < 1805 ? 'nervous' : 'whistle', L: 'cross', R: 'cross', look: f < 1805 ? -0.6 : 0.2, facing: -0.3 }, [4.0, 0, tz(4.0) + 1.5]); break;
    case 'didnt': { const k = ramp(f, 1858, 1886); A('boss', 71, { expr: 'smirk', L: 'hip', R: f < 1856 ? 'shrug' : 'thumb', step: k > 0 ? q((f * 0.05) % 1, 2) : 0, facing: 0.3 }, [4.0 + k * 1.6, 0, tz(4.0) + 1.5]); break; }
    case 'painted': {
      A('worker', 52, { expr: 'whistle', L: 'hang', R: 'brush', tilt: q(Math.sin(f * 0.35) * 5, 1) }, [2.6, 0, tz(2.6) + 0.8]);
      A('worker2', 51, { expr: 'smile_closed', L: 'brush', R: 'hang', tilt: q(Math.sin(f * 0.35 + 1) * 5, 1) }, [5.5, 0, tz(5.5) + 0.8]);
      A('boss', 71, { expr: f < 1915 ? 'grin' : 'smirk', L: 'hip', R: 'thumb', facing: 0.1 }, [4.0, 0, tz(4.0) + 2.0]); break; }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const goo = (p) => { p.ell(300, 500, 46, 70, '#4f240c', 10); p.ell(285, 470, 12, 18, '#c98a5a', 0); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'syrup' && f < 113) out.push(FX('gd', goo, [10, lerp(4.0, 1.8, ramp(f, 102, 112)), 2.02], 0.35));
  if (S.id === 'syrup' && f >= 112 && f < 122) { const t = q((f - 112) / 10, 2); out.push(FX('sp' + t, (p) => T.fxSplash(p, t), [10, 1.95, 2.05], 0.5)); }
  if (S.id === 'groan') { const t = q(((f - 395) / 22) % 1, 2); out.push(FX('cr' + t, (p) => { p.g.translate(150, 400); T.fxCreak(p, t); }, [-0.6, 5.2, tz(-0.6) + 0.4], 1.6)); }
  if (S.id === 'kids') for (let i = 0; i < 3; i++) { const x = [3.0, 4.0, 5.0][i], per = 20 + i * 4, ph = ((f + i * 9) % per) / per; out.push(FX('dr', goo, [x + 0.12, lerp(3.4, 1.95, ph * ph), tz(x) + 0.8], 0.16)); }
  if (S.id === 'kids') for (let i = 0; i < 4; i++) { const t = q(((f * 0.02) + i / 4) % 1, 2); out.push(FX('st' + t, (p) => T.fxStars(p, t), [2.4 + i * 1.1, 2.6 + (i % 2) * 0.4, -12.6], 0.4)); }
  if (S.id === 'rivets') for (const h of [947, 957, 962, 996]) if (f >= h && f < h + 8) { const t = q((f - h) / 8, 2); out.push(FX('b' + h + t, (p) => T.fxBurst(p, t, '#fff3b0'), [((h * 7) % 5) - 2, 4 + (h % 3), tz(0) + 0.3], 1.0)); }
  if (S.id === 'railway' || S.id === 'building') { const a = S.id === 'railway' ? 1180 : 1240; if (f >= a && f < a + 16) { const t = q((f - a) / 16, 2); out.push(FX('du' + t, (p) => T.fxDust(p, t, '#7a4a22'), S.id === 'railway' ? [-2, 3.2, EL_Z + 1] : [HOUSE[0] + 3, 2.2, HOUSE[2] + 3.6], 3.2)); } }
  if (S.id === 'thin' && f < 1640) { const t = q(((f - 1578) / 40) % 1, 2); out.push(FX('z' + t, (p) => T.fxZ(p, t), [5.1, 1.9, tz(4.8) + 1.5], 0.7)); }
  if (S.id === 'balloon') {
    const hcY = (975 - T.headCenter(63)) * 0.00225, k = E.smooth(ramp(f, 1704, 1757)), r = q(30 + 150 * k, 0);
    if (f < 1758) out.push(FX('bl' + r, (p) => { p.ell(300, 500, r, r * 1.08, '#7a3a14', 9); p.ell(300 - r * 0.35, 500 - r * 0.4, r * 0.22, r * 0.14, '#e8b080', 0); p.poly([[300, 500 + r * 1.08], [292, 518 + r * 1.08], [308, 518 + r * 1.08]], '#7a3a14', 5); }, [-6 + 0.18 + r * 0.0021, hcY - 0.28 - 475 * 0.00225 * 0.95, -2.1], 0.95, { order: 6 }));
    else if (f < 1772) { const t = q((f - 1758) / 14, 2); out.push(FX('pb' + t, (p) => T.fxBurst(p, t, '#c98a5a'), [-6, hcY - 0.25 - 475 * 0.00225 * 1.3, -2.1], 1.3)); }
  }
  if (S.id === 'painted' && f >= 1923 && f < 1935) { const t = q((f - 1923) / 12, 2); out.push(FX('pt' + t, (p) => T.fxStars(p, t), [4.0, 2.6, tz(4.0) + 2.1], 0.6)); }
  return out;
};
