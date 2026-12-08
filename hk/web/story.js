// Shot plan for "Hinterkaifeck" — timed to voice.mp3 (1.2x, 69.38 s, 30 fps, 2082 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { FARM, ROOM, ATTIC, BARN, MEM } from './places.js';
export const FPS = 30, TOTAL = 2082, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const fm = off(FARM), rm = off(ROOM), at = off(ATTIC), bn = off(BARN), mm = off(MEM);

export const SHOTS = [
  { id: 'hook', a: 0, b: 55, light: 'night' },
  { id: 'open', a: 56, b: 120, light: 'night' },
  { id: 'family', a: 121, b: 242, light: 'lamp' },
  { id: 'cal', a: 243, b: 300, light: 'inday' },
  { id: 'famout', a: 301, b: 353, light: 'day' },
  { id: 'bavaria', a: 354, b: 396, light: 'day' },
  { id: 'notice', a: 397, b: 449, light: 'morning' },
  { id: 'prints', a: 450, b: 590, light: 'morning' },
  { id: 'noback', a: 591, b: 657, light: 'morning' },
  { id: 'footsteps', a: 658, b: 709, light: 'lamp' },
  { id: 'attic', a: 710, b: 768, light: 'attic' },
  { id: 'above', a: 769, b: 827, light: 'lamp' },
  { id: 'climb', a: 828, b: 882, light: 'atticL' },
  { id: 'nobody', a: 883, b: 922, light: 'atticL' },
  { id: 'paper', a: 923, b: 1010, light: 'inday' },
  { id: 'refuse', a: 1011, b: 1134, light: 'day' },
  { id: 'maid', a: 1135, b: 1220, light: 'overcast' },
  { id: 'lampout', a: 1221, b: 1250, light: 'lamp' },
  { id: 'night', a: 1251, b: 1312, light: 'night' },
  { id: 'later', a: 1313, b: 1374, light: 'gray' },
  { id: 'inv', a: 1375, b: 1453, light: 'gray' },
  { id: 'active', a: 1454, b: 1538, light: 'barn' },
  { id: 'stayed', a: 1539, b: 1651, light: 'inday' },
  { id: 'loft', a: 1652, b: 1767, light: 'atticL' },
  { id: 'rope', a: 1768, b: 1858, light: 'atticL' },
  { id: 'question', a: 1859, b: 1904, light: 'atticL' },
  { id: 'yard', a: 1905, b: 1955, light: 'night' },
  { id: 'end', a: 1956, b: 2081, light: 'spring' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#1a1410', skyHor: '#1a1410' };
export const LIGHTS = {
  dusk: { mtn: '#e8c8d8', az: 250, el: 6, sky: '#a8a0e0', ground: '#5a5a90', hemi: 1.15, sun: '#ffa070', sunI: 1.2, fog: '#8a7ab8', fogNear: 90, fogFar: 1300, skyTop: '#1e2c78', skyHor: '#ff9a6a', sunDisc: '#ffd0a0', sunSize: 0.005, sat: 1.18, gain: '#fff0f0', vig: 0.26, shadowExt: 40, candles: false, bloom: 1.0 },
  day: { az: 160, el: 30, sky: '#c8dcff', ground: '#8a90b0', hemi: 1.3, sun: '#fff2dc', sunI: 1.35, fog: '#b4cdf0', fogNear: 140, fogFar: 1500, skyTop: '#2f6fd8', skyHor: '#d4e8ff', sat: 1.13, vig: 0.16, shadowExt: 40, candles: false, bloom: 0.7 },
  overcast: { az: 230, el: 14, sky: '#d0d8ff', ground: '#8a80a0', hemi: 1.2, sun: '#ffcf96', sunI: 1.6, fog: '#d4c8e0', fogNear: 100, fogFar: 1100, skyTop: '#3a6ad0', skyHor: '#ffd2a8', sat: 1.18, vig: 0.18, shadowExt: 40, candles: false, bloom: 1.0 },
  morning: { mtn: '#f4e0e0', az: 120, el: 12, sky: '#c4d4ff', ground: '#7a7ca8', hemi: 1.2, sun: '#ffc890', sunI: 1.8, fog: '#c8c8ec', fogNear: 70, fogFar: 1000, skyTop: '#3462c0', skyHor: '#ffcfa0', sat: 1.18, vig: 0.18, shadowExt: 30, candles: false, bloom: 1.0 },
  night: { night: true, mtn: '#3c4670', az: 200, el: 40, sky: '#5c6cc0', ground: '#1c2244', hemi: 1.15, sun: '#a8baff', sunI: 1.1, fog: '#161c40', fogNear: 40, fogFar: 700, skyTop: '#060a24', skyHor: '#2a3468', stars: 1, sunDisc: '#f0f0ff', sunSize: 0.003, sat: 1.18, gain: '#e8e6ff', vig: 0.34, shadowExt: 40, candles: false, bloom: 1.3 },
  gray: { mtn: '#c8d0e0', az: 190, el: 24, sky: '#b4c8f0', ground: '#6a7298', hemi: 1.2, sun: '#f0f4ff', sunI: 0.9, fog: '#a8bce0', fogNear: 60, fogFar: 900, skyTop: '#4a68b0', skyHor: '#c8d8f4', sat: 1.04, vig: 0.24, shadowExt: 40, candles: false, bloom: 0.6 },
  lamp: { ...IN, az: 40, el: 55, sky: '#ffb060', ground: '#4a2418', hemi: 1.0, sun: '#ffa850', sunI: 1.0, fog: '#2a1408', fogNear: 8, fogFar: 30, sat: 1.13, gain: '#fff0d8', vig: 0.34, candleGlow: 1.2, shadowExt: 8, bloom: 1.2 },
  inday: { ...IN, az: 250, el: 30, sky: '#e0e8ff', ground: '#6a4a3a', hemi: 1.3, sun: '#ffe2b8', sunI: 1.0, fog: '#3a3430', fogNear: 10, fogFar: 40, sat: 1.06, gain: '#fff8f0', vig: 0.24, candleGlow: 0.0, shadowExt: 8, bloom: 0.9 },
  attic: { ...IN, lift: '#0c0c22', az: 30, el: 60, sky: '#6a7cff', ground: '#3a3060', hemi: 1.4, sun: '#8aa4ff', sunI: 0.7, fog: '#0a0a24', fogNear: 6, fogFar: 26, sat: 1.18, gain: '#e4e6ff', vig: 0.3, candleGlow: 1.2, beamOp: 0.22, shadowExt: 10, bloom: 1.3 },
  atticL: { ...IN, lift: '#140c08', az: 30, el: 60, sky: '#ffb060', ground: '#4a2a20', hemi: 1.35, sun: '#ffb070', sunI: 0.6, fog: '#1a0c18', fogNear: 6, fogFar: 26, sat: 1.16, gain: '#fff0e0', vig: 0.3, candleGlow: 1.3, beamOp: 0.1, shadowExt: 10, bloom: 1.3 },
  barn: { ...IN, az: 200, el: 35, sky: '#e8eeff', ground: '#6a4a36', hemi: 1.6, sun: '#ffd8a0', sunI: 0.8, fog: '#2a2622', fogNear: 10, fogFar: 40, sat: 1.08, gain: '#fff4e8', vig: 0.28, candleGlow: 1.0, shadowExt: 12, bloom: 1.1 },
  spring: { az: 230, el: 14, sky: '#c8e0ff', ground: '#5a6a48', hemi: 1.2, sun: '#ffd49a', sunI: 1.7, fog: '#d0e0e8', fogNear: 80, fogFar: 700, skyTop: '#2f6ad8', skyHor: '#ffe0b0', sat: 1.20, vig: 0.2, shadowExt: 30, candles: false, bloom: 1.0 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'lampout') { const k = ramp(f, 1232, 1246); L.hemi = lerp(1.0, 0.45, k); L.sunI = lerp(1.0, 0.2, k); L.candleGlow = lerp(1.2, 0, k); L.vig = lerp(0.34, 0.6, k); L.sky = k > 0.5 ? '#6a6aff' : L.sky; }
  if (S.id === 'footsteps') { const k = ramp(f, 682, 700); L.hemi = lerp(0.9, 1.6, k); L.sunI = lerp(1.0, 1.4, k); L.lift = k > 0 ? '#1a1008' : undefined; }
  if (S.id === 'end') { const k = ramp(f, 2050, 2081); L.vig = lerp(0.2, 0.5, k); }
  return L;
};

// ---------- cameras ----------
const C = {
  hook: [{ f: 0, pos: fm(-3.2, 1.7, 31), look: fm(-4.6, 4.1, 5), fov: 46 }, { f: 55, pos: fm(-3.5, 1.9, 26.5), look: fm(-4.6, 4.1, 5), fov: 46, ease: 'linear' }],
  open: [{ f: 56, pos: fm(-5.4, 2.6, 14.0), look: fm(-4.8, 4.1, 5), fov: 46 }, { f: 120, pos: fm(-5.2, 3.2, 10.6), look: fm(-4.8, 4.15, 5), fov: 46, ease: 'linear' }],
  cal: [{ f: 243, pos: rm(-0.55, 1.5, -2.5), look: rm(-0.45, 1.55, -3.43), fov: 42 }, { f: 300, pos: rm(-0.5, 1.52, -2.72), look: rm(-0.45, 1.55, -3.43), fov: 42 }],
  famout: [{ f: 301, pos: fm(-6.8, 2.2, 14.4), look: fm(-6.3, 1.2, 8.4), fov: 58 }, { f: 353, pos: fm(-5.9, 2.2, 14.3), look: fm(-6.3, 1.2, 8.4), fov: 58 }],
  notice: [{ f: 397, pos: fm(-11.6, 1.6, -6.6), look: fm(-30, 1.3, -14.2), fov: 50 }, { f: 449, pos: fm(-11.9, 1.6, -7.0), look: fm(-30, 1.3, -14.2), fov: 50 }],
  family: [{ f: 121, pos: rm(1.4, 1.75, 2.0), look: rm(-2.0, 1.0, -2.1), fov: 58 }, { f: 178, pos: rm(0.4, 1.45, 0.2), look: rm(-1.9, 1.1, -2.2), fov: 50 },
    { f: 179, pos: rm(0.0, 1.2, 0.5), look: rm(-0.8, 1.38, -1.9), fov: 50 }, { f: 242, pos: rm(-0.3, 1.28, -0.1), look: rm(-0.8, 1.38, -1.9), fov: 46 }],
  bavaria: [{ f: 354, pos: fm(-4.5, 3.0, 17), look: fm(-4, 2, 6), fov: 56 }, { f: 396, pos: fm(46, 46, 105), look: fm(-4, 2, 4), fov: 56, ease: 'smooth', path: [fm(8, 14, 40)] }],
  prints: [{ f: 450, pos: fm(-29.3, 1.4, 1.6), look: fm(-28.2, 1.55, 3.2), fov: 46 }, { f: 487, pos: fm(-29.15, 1.4, 1.8), look: fm(-28.2, 1.55, 3.2), fov: 46 },
    { f: 488, pos: fm(-45.6, 0.42, -8.6), look: fm(-60, 0.7, -17.4), fov: 54 }, { f: 547, pos: fm(-48.6, 0.42, -10.4), look: fm(-60, 0.7, -17.4), fov: 54 },
    { f: 548, pos: fm(-30.4, 0.8, 0.6), look: fm(-28.2, 1.55, 3.2), fov: 56 }, { f: 590, pos: fm(-30.0, 0.85, 0.9), look: fm(-28.2, 1.55, 3.2), fov: 56 }],
  noback: [{ f: 591, pos: fm(-23, 7.5, 13), look: fm(-30, 0.3, -1), fov: 56 }, { f: 657, pos: fm(-23.5, 9, 14), look: fm(-31, 0, -2.5), fov: 56 }],
  footsteps: [{ f: 658, pos: rm(0.8, 1.25, 1.2), look: rm(-2.1, 1.25, -2.1), fov: 56 }, { f: 680, pos: rm(0.5, 1.3, 0.8), look: rm(-1.6, 1.6, -1.6), fov: 52 }, { f: 709, pos: rm(0.5, 1.0, 1.3), look: rm(-1.6, 1.9, -1.6), fov: 56 }],
  attic: [{ f: 710, pos: at(-0.4, 0.35, 6.6), look: at(-0.2, 0.3, 2), fov: 62 }, { f: 768, pos: at(-0.35, 0.5, 3.4), look: at(-0.1, 0.35, -1), fov: 62 }],
  above: [{ f: 769, pos: rm(0.3, 0.75, 0.9), look: rm(-1.3, 2.2, -1.6), fov: 60 }, { f: 827, pos: rm(0.15, 0.8, 0.55), look: rm(-1.3, 2.25, -1.6), fov: 60, ease: 'linear' }],
  climb: [{ f: 828, pos: at(0.9, 1.75, 2.35), look: at(0.9, 0.2, 4.5), fov: 56 }, { f: 882, pos: at(0.9, 1.55, 2.75), look: at(0.9, 1.0, 4.5), fov: 48 }],
  nobody: [{ f: 883, pos: at(-1.4, 1.6, 2.6), look: at(0.4, 1.4, 0.8), fov: 50 }, { f: 922, pos: at(0.3, 1.55, -0.6), look: at(0.4, 1.5, 0.8), fov: 34 }],
  paper: [{ f: 923, pos: rm(-1.9, 1.35, -1.55), look: rm(-1.95, 0.82, -1.9), fov: 44 }, { f: 958, pos: rm(-1.95, 1.18, -1.66), look: rm(-1.95, 0.82, -1.9), fov: 38 },
    { f: 959, pos: rm(0.6, 1.0, 0.8), look: rm(-1.0, 1.4, -1.6), fov: 56 }, { f: 1010, pos: rm(-0.1, 1.12, 0.0), look: rm(-1.0, 1.4, -1.6), fov: 50 }],
  refuse: [{ f: 1011, pos: fm(1.4, 1.75, 14.6), look: fm(-1.7, 1.5, 12.6), fov: 52 }, { f: 1070, pos: fm(0.7, 1.7, 13.9), look: fm(-1.8, 1.55, 12.6), fov: 46 },
    { f: 1071, pos: fm(-1.6, 0.9, 15.0), look: fm(-0.1, 1.65, 12.4), fov: 54 }, { f: 1100, pos: fm(-1.3, 1.0, 14.5), look: fm(-0.2, 1.65, 12.4), fov: 50 }, { f: 1134, pos: fm(1.0, 3.0, 19), look: fm(-3.6, 1.6, 7.5), fov: 56 }],
  maid: [{ f: 1135, pos: fm(9, 2.2, 36), look: fm(2, 1.5, 25), fov: 52 }, { f: 1180, pos: fm(7.5, 2.0, 31), look: fm(0, 1.5, 21), fov: 52 },
    { f: 1181, pos: fm(-0.4, 1.3, 18.6), look: fm(-1.9, 1.55, 14.8), fov: 52 }, { f: 1220, pos: fm(-0.9, 1.4, 17.4), look: fm(-1.9, 1.55, 14.8), fov: 46 }],
  lampout: [{ f: 1221, pos: rm(0.4, 1.5, 0.6), look: rm(-2.1, 1.4, -1.9), fov: 52 }, { f: 1250, pos: rm(0.0, 1.45, 0.0), look: rm(-2.1, 1.45, -1.9), fov: 46 }],
  night: [{ f: 1251, pos: fm(16, 3.5, 30), look: fm(-2, 3.8, 4), fov: 54 }, { f: 1281, pos: fm(14, 3.2, 27), look: fm(-2, 3.8, 4), fov: 54 },
    { f: 1282, pos: fm(-1.5, 0.5, 15.5), look: fm(-4.2, 4.2, 5), fov: 62 }, { f: 1312, pos: fm(-2.4, 0.9, 13.2), look: fm(-4.4, 4.2, 5), fov: 56 }],
  later: [{ f: 1313, pos: fm(10, 2.4, 40), look: fm(1, 1.6, 22), fov: 52 }, { f: 1374, pos: fm(7, 2.0, 29), look: fm(-1, 1.6, 16), fov: 52 }],
  inv: [{ f: 1375, pos: fm(-7.4, 0.6, 15.0), look: fm(-4.2, 2.1, 9.4), fov: 58 }, { f: 1412, pos: fm(-6.8, 0.75, 13.8), look: fm(-4.2, 2.0, 9.4), fov: 54 },
    { f: 1413, pos: fm(-4.3, 1.6, 11.9), look: fm(-5.6, 1.6, 9.4), fov: 46 }, { f: 1453, pos: fm(-4.7, 1.62, 11.2), look: fm(-5.6, 1.62, 9.4), fov: 42 }],
  active: [{ f: 1454, pos: bn(-2.4, 1.5, 6.2), look: bn(1.8, 1.0, 0.0), fov: 58 }, { f: 1495, pos: bn(-2.2, 1.5, 5.3), look: bn(2.0, 1.0, -1.2), fov: 52 },
    { f: 1496, pos: bn(-0.6, 1.25, -1.5), look: bn(0.6, 1.55, -3.4), fov: 52 }, { f: 1538, pos: bn(-0.2, 1.35, -2.1), look: bn(0.6, 1.55, -3.4), fov: 46 }],
  stayed: [{ f: 1539, pos: rm(-0.8, 2.0, -0.5), look: rm(-2.0, 0.8, -1.95), fov: 54 }, { f: 1589, pos: rm(-1.15, 1.7, -0.95), look: rm(-2.0, 0.8, -1.95), fov: 50 },
    { f: 1590, pos: rm(1.8, 0.8, 2.6), look: rm(-0.6, 1.5, -1.6), fov: 58 }, { f: 1651, pos: rm(1.2, 1.0, 1.6), look: rm(-0.4, 1.5, -1.4), fov: 52 }],
  loft: [{ f: 1652, pos: at(0.35, 1.6, -3.4), look: at(-2.1, 0.8, -6.6), fov: 56 }, { f: 1705, pos: at(0.1, 1.55, -3.8), look: at(-2.1, 0.8, -6.6), fov: 56, ease: 'linear' },
    { f: 1706, pos: at(-1.45, 0.55, -5.5), look: at(-2.05, 2.33, -6.75), fov: 54 }, { f: 1726, pos: at(-1.5, 0.6, -5.65), look: at(-2.05, 2.33, -6.75), fov: 54, ease: 'linear' },
    { f: 1727, pos: at(-1.15, 2.6, -5.0), look: at(-2.3, 0.05, -6.5), fov: 50 }, { f: 1767, pos: at(-1.25, 2.45, -5.15), look: at(-2.3, 0.05, -6.5), fov: 50, ease: 'linear' }],
  rope: [{ f: 1768, pos: at(1.2, 0.5, 4.6), look: at(1.85, 2.3, 6.6), fov: 60 }, { f: 1812, pos: at(1.25, 0.8, 5.0), look: at(1.9, 1.8, 6.65), fov: 54 },
    { f: 1813, pos: at(1.3, 1.45, 5.5), look: at(0.45, 1.5, 7.45), fov: 50 }, { f: 1858, pos: at(1.1, 1.45, 6.0), look: at(0.45, 1.5, 7.45), fov: 46 }],
  question: [{ f: 1859, pos: at(0.0, 1.35, -3.6), look: at(-2.3, 0.5, -6.6), fov: 50 }, { f: 1904, pos: at(-0.6, 1.2, -4.5), look: at(-2.3, 0.45, -6.6), fov: 50, ease: 'linear' }],
  yard: [{ f: 1905, pos: fm(3.5, 1.2, 18.5), look: fm(-3, 4.6, 4), fov: 58 }, { f: 1955, pos: fm(2.6, 1.3, 16.4), look: fm(-3, 4.8, 4), fov: 54 }],
  end: [{ f: 1956, pos: mm(0.3, 1.2, 2.6), look: mm(0, 1.2, 0), fov: 50 }, { f: 2081, pos: mm(6, 9, 38), look: mm(-2, 3, -40), fov: 58, ease: 'smooth' }],
};
for (const [k, v] of Object.entries(C)) { if (k === 'end' || k === 'bavaria') continue; const orig = v.map((x) => ({ ...x }));
  for (let i = 1; i < v.length; i++) { const a = orig[i - 1], b = orig[i]; if (b.f - a.f <= 1) continue; v[i].fov = v[i - 1].fov;
    v[i].pos = a.pos.map((x, j) => x + 0.6 * (b.pos[j] - x)); v[i].ease = v[i].ease || 'smooth'; } }
const KICKS = [{ f: 1282, a: 0.03 }, { f: 1454, a: 0.04 }];
export const camAt = (f) => {
  const S = shotAt(f);
  let c;
  if (S.id === 'nobody') { const a = lerp(2.6, 4.9, E.smooth(ramp(f, 883, 922))), r = lerp(2.6, 1.7, E.smooth(ramp(f, 883, 922)));
    c = { pos: at(0.4 + Math.cos(a) * r, lerp(1.7, 1.55, ramp(f, 883, 922)), 0.8 + Math.sin(a) * r), look: at(0.4, 1.45, 0.8), fov: lerp(48, 38, ramp(f, 883, 922)) }; }
  else c = camFromKeys(C[S.id], f, { kicks: KICKS });
  let fl = 0; const flashAt = (a, n, k) => { if (f >= a && f < a + n) fl = Math.max(fl, k * (1 - (f - a) / n)); };
  flashAt(1454, 3, 0.3); c.flash = fl;
  return c;
};

// ---------- lens ----------
const dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f);
  const fo = (p, k = 8) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'family': return f < 179 ? fo(rm(-0.8, 1.2, -1.9), 7) : fo(rm(-0.8, 1.4, -1.9), 9);
    case 'footsteps': return fo(rm(-1.6, 1.3, -2.5), 6);
    case 'climb': return fo(at(0.9, 0.8, 4.5), 7);
    case 'nobody': return fo(at(0.4, 1.4, 0.8), 8);
    case 'paper': return f < 959 ? fo(rm(-1.95, 0.82, -1.9), 10) : fo(rm(-1.0, 1.4, -1.55), 8);
    case 'refuse': return f < 1071 ? fo(fm(-1.8, 1.5, 12.6), 7) : f < 1100 ? fo(fm(-0.1, 1.6, 12.4), 7) : fo(fm(-0.7, 1.4, 12.4), 4);
    case 'lampout': return fo(rm(-2.1, 1.4, -1.9), 6);
    case 'inv': return f < 1413 ? fo(fm(-4.2, 1.6, 9.5), 5) : fo(fm(-5.6, 1.6, 9.4), 8);
    case 'active': return f < 1496 ? fo(Cm.look, 5) : fo(bn(0.6, 1.5, -3.4), 8);
    case 'stayed': return f < 1590 ? { focus: 10, cinf: 0 } : fo(rm(-0.4, 1.4, -1.4), 6);
    case 'loft': return f < 1706 ? fo(at(-2.1, 0.5, -6.4), 6) : f < 1727 ? fo(at(-2.05, 2.3, -6.75), 6) : fo(at(-2.3, 0.15, -6.5), 7);
    case 'above': return fo(rm(-1.2, 1.3, -1.9), 5);
    case 'rope': return f < 1813 ? fo(at(1.9, 1.6, 6.7), 6) : fo(at(0.45, 1.5, 7.5), 8);
    case 'question': return fo(at(-2.3, 0.3, -6.5), 6);
    case 'hook': case 'open': return { focus: 10, cinf: 0 };
    case 'cal': return fo(rm(-0.45, 1.55, -3.43), 9);
    case 'famout': return fo(fm(-6.4, 1.4, 8.4), 5);
    case 'notice': return fo(fm(-13.55, 1.5, -7.9), 6);
    case 'end': return fo(mm(0, 1.1, 0), f < 1990 ? 8 : 2);
    case 'maid': return f >= 1181 ? fo(fm(-1.9, 1.5, 14.8), 7) : { focus: 10, cinf: 0 };
    case 'prints': return f < 488 || f >= 548 ? fo(fm(-28.2, 1.5, 3.2), 7) : fo(fm(-48, 0.3, -11), 5);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
const ALL = 14;
export const worldAt = (f) => {
  const S = shotAt(f), W = {}, id = S.id;
  const ext = ['hook', 'open', 'famout', 'notice', 'bavaria', 'prints', 'noback', 'refuse', 'maid', 'night', 'later', 'inv', 'yard'].includes(id);
  if (ext) { W.smoke = id === 'night' || id === 'yard' || id === 'later' || id === 'inv' ? 0 : 1; W.lit = 0; }
  switch (id) {
    case 'hook': case 'open': W.lit = 0; W.upLit = true; W.snow = 0.6; W.snowSize = 0.06; W.smoke = 1; break;
    case 'bavaria': W.snow = 0.6; W.snowSize = 0.09; break;
    case 'prints': case 'noback': W.prints = true;  break;
    case 'notice': W.prints = false;  W.snow = 0.4; break;
    case 'famout': W.snow = 0.3; break;
    case 'cal': W.roomDay = true; break;
    case 'refuse': W.prints = false; break;
    case 'maid': W.smoke = 1; break;
    case 'night': W.lit = Math.max(0, Math.round(lerp(9, 0, ramp(f, 1253, 1280)))); W.upLit = f < 1266; W.snow = 0.5; break;
    case 'later': case 'inv': W.upLit = false; W.snow = 0.25; break;
    case 'yard': W.upLit = false; W.snow = 0.3; break;
    case 'family': W.news = false; break;
    case 'attic': W.hatch = 0.5; break;
    case 'climb': W.hatch = 0.8; W.lantern = at(1.05, lerp(-1.6, 0.0, E.smooth(ramp(f, 832, 878))) + 1.85, 4.45); break;
    case 'nobody': W.hatch = 0.5; W.lantern = at(0.62, 2.0, 0.8); break;
    case 'paper': W.roomDay = true; W.news = f < 959; W.fire = true; break;
    case 'lampout': W.glowMul = 1 - ramp(f, 1232, 1246); break;
    case 'stayed': W.roomDay = true; W.dishes = true; break;
    case 'active': break;
    case 'loft': W.gapLight = 6; W.loftLamp = 3; if (f >= 1727) W.beamOp = 0.04; if (f < 1706) W.lantern = at(-0.72, 1.55, -7.25); break;
    case 'rope': W.rope = true; W.lantern = at(0.62, 2.05, 7.45); break;
    case 'question': W.gapLight = 6; W.loftLamp = 2; W.beamOp = 0.1; break;
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const SEAT = -0.27;
const TINT = { dusk: '#ffe0d8', lamp: '#ffdcb0', inday: '#fff6ee', attic: '#c0c8ff', atticL: '#ffd8b0', barn: '#fff0e4', gray: '#e8eeff', night: '#b4baff', overcast: '#ffecd8', day: '#ffffff', morning: '#ffead8', spring: '#fff8f0' };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const fam = (exprs, looks = {}) => { // seated family at the table
    A('cazilia', 21, { expr: exprs[0], L: 'cross', R: 'cross', look: looks.c ?? 0.3, headTilt: looks.ht ?? 0 }, rm(-2.65, SEAT, -2.95));
    A('viktoria', 22, { expr: exprs[1], L: 'hang', R: 'hang', look: looks.v ?? 0.4, headTilt: looks.ht ?? 0 }, rm(-1.8, SEAT, -2.95));
    A('josef', 23, { expr: exprs[2], L: 'hang', R: 'hang', look: 0.3 }, rm(-1.25, 0.2, -2.98), { s: 0.55 });
    A('girl', 24, { expr: exprs[3], L: 'hang', R: 'hang', look: looks.g ?? 0.6, headTilt: looks.ht ?? 0 }, rm(-3.42, SEAT + 0.06, -2.1), { s: 0.82 }); };
  switch (id) {
    case 'famout': { const w = f * 0.4;
      A('andreas', 11, { expr: 'smile', L: 'hang', R: 'hang', look: 0.3 }, fm(-7.65, 0, 8.4)); A('cazilia', 21, { expr: 'happy', L: 'cross', R: 'cross', look: 0.2 }, fm(-6.9, 0, 8.3));
      A('viktoria', 22, { expr: 'smile_closed', L: 'wave', R: 'hang', wv: w, look: -0.2 }, fm(-6.1, 0, 8.4)); A('girl', 24, { expr: 'happy', L: 'hang', R: 'wave', wv: w + 1, look: -0.3 }, fm(-5.4, 0, 8.6), { s: 0.82 });
      A('josef', 23, { expr: 'happy', L: 'hang', R: 'hang', look: 0 }, fm(-4.9, 0, 8.8), { s: 0.55 }); break; }
    case 'notice': A('andreasCoat', 12, { expr: f < 412 ? 'curious' : 'worried', sweat: f >= 412, L: 'hang', R: 'hang', look: -0.8, facing: -0.5, headTilt: f < 412 ? 0 : -5 }, fm(-13.55, 0, -7.9)); break;
    case 'family': { const notice = f > 196;
      fam(['smile_closed', 'smile', 'happy', notice ? 'nervous' : 'smile'], { c: 0.5, v: notice ? -0.6 : 0.6 });
      A('andreas', 11, { expr: f < 179 ? 'smile' : notice ? (f < 214 ? 'panic' : 'glare') : 'neutral', L: 'hang', R: 'hang', look: notice ? -0.85 : -0.2, facing: notice ? -0.4 : 0, headTilt: notice ? -8 : 0, sweat: notice, lines: notice && f < 214 ? Math.floor(f / 3) * 1.2 : 0 }, rm(-0.78, SEAT, -1.9)); break; }
    case 'prints':
      if (f < 488 || f >= 548) A('andreasCoat', 12, { expr: f < 468 ? 'curious' : f < 548 ? 'panic' : 'worried', L: 'hang', R: f < 548 ? 'hang' : 'point', tilt: 6, look: -0.5, headTilt: f < 468 ? 6 : -6, sweat: f >= 468, lines: f >= 468 && f < 488 ? Math.floor(f / 3) * 1.2 : 0 }, fm(-28.2, 0, 3.2)); break;
    case 'noback': A('andreasCoat', 12, { expr: 'worried', L: 'hang', R: 'hang', look: -0.8, facing: -0.5, sweat: true }, fm(-23.4, 0, 3.6)); break;
    case 'footsteps': { const up = f > 668;
      fam(up ? ['terror', 'panic', 'curious', 'terror'] : ['worried', 'worried', 'curious', 'nervous'], { ht: up ? -8 : 0, v: up ? 0.6 : 0.2 });
      A('andreas', 11, { expr: up ? 'panic' : 'worried', L: 'hang', R: 'hang', look: 0.2, headTilt: up ? -12 : 0, sweat: up, lines: up ? Math.floor(f / 3) * 1.2 : 0 }, rm(-0.78, SEAT, -1.9)); break; }
    case 'above': fam(['terror', 'panic', 'curious', 'terror'], { ht: -10, c: 0.2, v: 0.5, g: 0.4 });
      A('andreas', 11, { expr: f < 795 ? 'worried' : 'panic', L: 'hang', R: 'hang', look: 0.1, headTilt: -12, sweat: f >= 795 }, rm(-0.78, SEAT, -1.9)); break;
    case 'climb': { const y = lerp(-1.6, 0.0, E.smooth(ramp(f, 832, 878))), k = walk(f, 832, 0.8);
      A('andreas', 11, { expr: 'focused', L: 'hang', R: 'lantern', look: 0, step: f < 872 ? q(k.phase, 2) : 0 }, at(0.9, y, 4.55), { blob: f > 868 }); break; }
    case 'nobody': A('andreas', 11, { sweat: f >= 905, expr: f < 905 ? 'worried' : 'panic', L: 'hang', R: 'lantern', look: f < 905 ? (Math.sin(f * 0.15) > 0 ? -0.7 : 0.7) : 0.5 }, at(0.4, 0, 0.8)); break;
    case 'paper': if (f >= 959) {
      A('andreas', 11, { expr: f < 985 ? 'curious' : 'glare', L: 'paper', R: 'paper', look: f < 985 ? 0 : -0.6, headTilt: f < 985 ? 3 : -6 }, rm(-1.0, 0, -1.55));
      A('viktoria', 22, { expr: 'worried', L: 'hang', R: 'hang', look: 0.7, sweat: true }, rm(-1.85, 0, -2.85)); A('cazilia', 21, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.6 }, rm(-2.6, SEAT, -2.95)); } break;
    case 'refuse': { const walkOff = f > 1092, k = walk(f, 1092, 1.1), d = walkOff ? Math.min(1, (f - 1092) / 42) : 0;
      A('neighbor', 31, { expr: f < 1060 ? 'worried' : f < 1100 ? 'panic' : 'stern', sweat: f >= 1060, L: f < 1050 ? 'point' : 'present', R: 'hang', look: 0.6, facing: 0.4 }, fm(-1.8, 0, 12.6));
      A('andreasCoat', 12, { expr: f < 1092 ? 'glare' : 'stubborn', steam: f >= 1071 && f < 1100 ? Math.floor(f / 2) * 0.24 : 0, L: 'hang', R: f < 1092 && f > 1040 ? 'no' : 'hang', wv: f * 0.5, headTilt: f > 1040 && f < 1090 ? 9 * Math.sin(f * 0.45) : 0, look: -0.5, facing: -0.3, step: walkOff ? q(k.phase, 2) : 0 },
        fm(lerp(0.0, -4.4, d), 0, lerp(12.4, 6.6, d))); break; }
    case 'maid': { const t = ramp(f, 1135, 1200), x = lerp(window_roadX(40) - 0.6, -2.4, t), z = lerp(38, 14.5, t), k = walk(f, 1135, 1.2), stop = f > 1200;
      A('maria', 41, { expr: 'happy', blush: true, L: 'hang', R: 'bag', step: stop ? 0 : q(k.phase, 2), look: -0.4 }, fm(x, 0, z));
      A('sister', 42, { expr: 'smile_closed', blush: true, L: stop ? 'wave' : 'hang', R: 'hang', wv: f * 0.4, step: stop ? 0 : q(k.phase + 0.5, 2), look: 0.3 }, fm(x + 1.1, 0, z + 0.7));
      A('andreas', 11, { expr: 'neutral', L: 'hang', R: 'hang', look: 0.6 }, fm(-5.6, 0, 6.3)); A('viktoria', 22, { expr: 'smile_closed', L: f > 1190 ? 'wave' : 'hang', R: 'hang', wv: f * 0.4, look: 0.6 }, fm(-4.0, 0, 6.4)); break; }
    case 'lampout': fam(['neutral', 'neutral', 'snore', 'dazed'], { v: 0.2 }); A('andreas', 11, { expr: 'neutral', L: 'hang', R: 'hang', look: -0.3 }, rm(-0.78, SEAT, -1.9)); break;
    case 'later': { const k = walk(f, 1313, 1.2), t = ramp(f, 1313, 1374);
      A('farmer2', 51, { expr: 'worried', L: 'hang', R: 'hang', step: q(k.phase, 2), look: -0.3 }, fm(lerp(4, 0.2, t), 0, lerp(34, 19, t)));
      A('neighbor', 31, { expr: 'worried', L: 'hang', R: 'hang', step: q(k.phase + 0.5, 2) }, fm(lerp(2.5, -1.2, t), 0, lerp(32.5, 18, t)));
      A('farmer3', 52, { expr: 'nervous', L: 'hang', R: 'hang', step: q(k.phase + 0.25, 2), look: 0.3 }, fm(lerp(5.5, 1.6, t), 0, lerp(33, 18.4, t))); break; }
    case 'inv':
      A('gendarme', 61, { expr: 'stern', L: 'hang', R: 'hang', look: -0.3 }, fm(-3.2, 0, 10.2)); A('detective', 62, { expr: f < 1413 ? 'focused' : f < 1432 ? 'squint' : 'sly', L: 'clip', R: 'clip', look: f < 1432 ? -0.5 : 0.4, headTilt: f < 1432 ? 0 : 6 }, fm(-5.6, 0, 9.4));
      A('neighbor', 31, { expr: 'worried', L: 'cross', R: 'cross', look: 0.5 }, fm(-0.4, 0, 13.2)); break;
    case 'active': for (const [z, sd] of [[-5.2, 81], [-2.0, 82], [1.2, 83], [4.4, 84]]) { const ch = q(Math.sin(f * 0.35 + sd) * 0.5 + 0.5, 3), bl = blinkAt(f, sd);
        out.push({ key: 'cow' + sd + ch + bl, draw: (p) => cowCard(p, ch, bl, sd), x: bn(2.4, 0, z)[0], y: bn(0, 0, 0)[1], z: bn(0, 0, z)[2], s: 1.15, tint, flip: sd % 2 === 0 }); }
      A('gendarme', 61, { expr: f < 1496 ? 'curious' : 'panic', sweat: f >= 1496, lines: f >= 1496 && f < 1520 ? Math.floor(f / 3) * 1.2 : 0, L: 'lanternLow', R: 'hang', look: 0.8 }, bn(0.6, 0, -3.4)); break;
    case 'stayed': if (f >= 1590) { A('detective', 62, { expr: f < 1620 ? 'focused' : 'worried', L: 'clip', R: 'clip', look: -0.4, sweat: f >= 1620 }, rm(-0.4, 0, -1.4)); A('gendarme', 61, { expr: 'squint', L: 'hang', R: 'point', look: 0.8 }, rm(2.2, 0, 0.6)); } break;
    case 'loft': if (f < 1706) { A('detective', 62, { expr: f < 1684 ? 'focused' : 'squint', L: 'point', R: 'hang', tilt: 8, look: -0.6 }, at(-0.75, 0, -5.55));
      A('gendarme', 61, { expr: 'worried', L: 'lantern', R: 'hang', look: -0.5 }, at(-0.4, 0, -7.25)); } break;
    case 'rope': A('gendarme', 61, { expr: f < 1813 ? 'curious' : 'terror', sweat: f >= 1813, L: 'lantern', R: 'hang', look: 0.7 }, at(0.4, 0, 7.5)); break;
  }
  return out;
};
const window_roadX = (z) => Math.sin(z * 0.008) * 30 + z * 0.12;

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const crow = (p, t) => { const g = p.g, w = Math.sin(t * Math.PI * 2); g.save(); g.fillStyle = '#16141a'; g.beginPath(); g.ellipse(300, 500, 46, 18, 0, 0, 7); g.fill(); g.beginPath(); g.arc(348, 492, 14, 0, 7); g.fill();
  g.beginPath(); g.moveTo(360, 490); g.lineTo(384, 496); g.lineTo(360, 500); g.fill(); g.beginPath(); g.moveTo(256, 500); g.lineTo(226, 486); g.lineTo(230, 514); g.fill();
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(290, 496); g.quadraticCurveTo(300 + s * 40, 496 - 90 * w, 240 + s * 10, 496 - 120 * w); g.lineTo(320, 500); g.fill(); } g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], id = S.id;
  const crows = (cx, cy, cz, n, rad, s, seed = 1) => { for (let i = 0; i < n; i++) { const a = f * 0.012 * (i % 2 ? 1 : -1) + i * 2.1 + seed, t = q(((f * 0.12 + i * 0.37) % 1), 3);
    out.push(FX('crow' + t, (p) => crow(p, t), [cx + Math.cos(a) * rad * (0.7 + 0.1 * i), cy + 4 * Math.sin(f * 0.02 + i), cz + Math.sin(a) * rad], s, { flip: Math.sin(a) > 0, order: 6 })); } };
  if (id === 'open') crows(fm(-5, 26, -6)[0], 26, -6, 5, 18, 1.2);
  if (id === 'bavaria') crows(30, 40, 30, 6, 40, 2.4, 3);
  if (id === 'maid' || id === 'later') crows(0, 18, -10, 4, 14, 1.0, 5);
  if (id === 'footsteps') for (let i = 0; i < 3; i++) { const a = 668 + i * 12; if (f >= a && f < a + 18) { const t = q((f - a) / 18, 2), x = lerp(-2.4, 0, (a - 662) / 43);
    out.push(FX('dd' + i + t, (p) => T.fxDust(p, t, '#d8c8a8'), rm(x, 2.25 - t * 0.6, -1.2 + i * 0.3), 0.35)); } }
  if (id === 'above') for (let i = 0; i < 4; i++) { const a = 772 + i * 13; if (f >= a && f < a + 20) { const t = q((f - a) / 20, 2);
    out.push(FX('ab' + i + t, (p) => T.fxDust(p, t, '#d8c8a8'), rm(-2.0 + i * 0.5, 2.4 - t * 0.7, -1.5 + (i % 2) * 0.4), 0.35)); } }
  if (id === 'active') for (let i = 0; i < 4; i++) { const t = q(((f * 0.02) + i / 4) % 1, 2); out.push(FX('hay' + i + t, (p) => T.fxDust(p, t, '#d8c07a'), bn(4.2, 0.7 + t * 0.4, -6 + i * 3.2), 0.25)); }
  if (id === 'stayed') { const t = q(((f * 0.02)) % 1, 2); out.push(FX('stm' + t, (p) => T.fxDust(p, t, '#e8e8ec'), rm(3.6, 1.0 + t * 0.4, 0.2), 0.3, { alpha: 0.6 })); }
  if (false) for (let i = 0; i < 5; i++) { const t = ((f * 0.006) + i / 5) % 1; out.push(FX('leaf' + i + q(t, 2), (p) => T.fxDust(p, q(t, 2), '#b8c890'), mm(-4 + t * 12, 0.6 + Math.sin(t * 9 + i) * 0.5, -1 + i * 0.8), 0.12, { alpha: 0.7 })); }
  return out;
};

// 2D cow card (front view), drawn in the same ink style as the people
const cowCard = (p, chew, blink, seed) => { const g = p.g, INK = '#17131a', lw = 9; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const shape = (fn, fill) => { g.beginPath(); fn(); g.fillStyle = fill; g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); };
  for (const x of [205, 395]) shape(() => g.roundRect(x - 26, 760, 52, 205, 20), '#f2ece2');
  for (const x of [205, 395]) shape(() => g.roundRect(x - 30, 930, 60, 42, 12), '#3a2c26');
  shape(() => g.ellipse(300, 690, 190, 150, 0, 0, 7), '#f2ece2');
  g.save(); g.beginPath(); g.ellipse(300, 690, 186, 146, 0, 0, 7); g.clip(); g.fillStyle = '#7a4a2a'; for (const [x, y, a, b] of [[170, 640, 70, 55], [420, 730, 60, 70], [300, 800, 55, 30]]) { g.beginPath(); g.ellipse(x + (seed % 3) * 8, y, a, b, 0.4, 0, 7); g.fill(); } g.restore();
  g.beginPath(); g.ellipse(300, 690, 190, 150, 0, 0, 7); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  for (const s of [-1, 1]) { shape(() => { g.moveTo(300 + s * 70, 395); g.quadraticCurveTo(300 + s * 150, 380, 300 + s * 160, 320); g.quadraticCurveTo(300 + s * 125, 360, 300 + s * 62, 368); }, '#ece2c4');
    shape(() => g.ellipse(300 + s * 132, 430, 52, 24, s * 0.35, 0, 7), '#f2ece2'); }
  shape(() => { g.moveTo(215, 390); g.quadraticCurveTo(300, 345, 385, 390); g.quadraticCurveTo(400, 500, 372, 590); g.lineTo(228, 590); g.quadraticCurveTo(200, 500, 215, 390); }, '#f2ece2');
  g.save(); g.beginPath(); g.moveTo(215, 390); g.quadraticCurveTo(300, 345, 385, 390); g.quadraticCurveTo(400, 500, 372, 590); g.lineTo(228, 590); g.quadraticCurveTo(200, 500, 215, 390); g.clip();
  g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(seed % 2 ? 250 : 350, 420, 55, 62, 0.3, 0, 7); g.fill(); g.restore();
  g.beginPath(); g.moveTo(215, 390); g.quadraticCurveTo(300, 345, 385, 390); g.quadraticCurveTo(400, 500, 372, 590); g.lineTo(228, 590); g.quadraticCurveTo(200, 500, 215, 390); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  const my = 575 + chew * 8; shape(() => g.ellipse(300 + (chew - 0.5) * 10, my, 92, 52, 0, 0, 7), '#f0b4aa');
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 32 + (chew - 0.5) * 10, my - 8, 10, 14, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { if (blink) { g.beginPath(); g.moveTo(300 + s * 52 - 16, 455); g.lineTo(300 + s * 52 + 16, 455); g.lineWidth = 7; g.stroke(); }
    else { g.beginPath(); g.arc(300 + s * 52, 455, 13, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300 + s * 52 + 4, 450, 4, 0, 7); g.fill(); g.fillStyle = INK; } }
  g.restore(); };
