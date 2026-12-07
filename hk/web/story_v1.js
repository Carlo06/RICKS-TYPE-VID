// Shot plan for "Hinterkaifeck" — timed to voice.mp3 (1.2x, 69.38 s, 30 fps, 2082 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { FARM, ROOM, ATTIC, BARN, MEM } from './places.js';
export const FPS = 30, TOTAL = 2082, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const fm = off(FARM), rm = off(ROOM), at = off(ATTIC), bn = off(BARN), mm = off(MEM);

export const SHOTS = [
  { id: 'open', a: 0, b: 120, light: 'dusk' },
  { id: 'family', a: 121, b: 242, light: 'lamp' },
  { id: 'bavaria', a: 243, b: 449, light: 'day' },
  { id: 'prints', a: 450, b: 590, light: 'morning' },
  { id: 'noback', a: 591, b: 657, light: 'morning' },
  { id: 'footsteps', a: 658, b: 709, light: 'lamp' },
  { id: 'attic', a: 710, b: 827, light: 'attic' },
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
  { id: 'question', a: 1859, b: 1904, light: 'attic' },
  { id: 'yard', a: 1905, b: 1955, light: 'night' },
  { id: 'end', a: 1956, b: 2081, light: 'spring' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#1a1410', skyHor: '#1a1410' };
export const LIGHTS = {
  dusk: { az: 250, el: 6, sky: '#9aa8c8', ground: '#5a6070', hemi: 1.05, sun: '#ffb8a0', sunI: 0.9, fog: '#8a94ac', fogNear: 90, fogFar: 1300, skyTop: '#34445f', skyHor: '#d6a8a2', sunDisc: '#ffd8b8', sunSize: 0.004, sat: 0.8, gain: '#e8eeff', vig: 0.34, shadowExt: 40, candles: false },
  day: { az: 160, el: 30, sky: '#d8e0ec', ground: '#8a909a', hemi: 1.3, sun: '#f4f6fa', sunI: 1.0, fog: '#c8d0dc', fogNear: 140, fogFar: 1500, skyTop: '#7f92b2', skyHor: '#dfe4ec', sat: 0.8, vig: 0.22, shadowExt: 40, candles: false },
  overcast: { az: 200, el: 25, sky: '#d0d6e0', ground: '#7a808a', hemi: 1.3, sun: '#eef0f4', sunI: 0.7, fog: '#bcc4d0', fogNear: 100, fogFar: 1100, skyTop: '#8a94a8', skyHor: '#d4d8e0', sat: 0.72, vig: 0.26, shadowExt: 40, candles: false },
  morning: { az: 120, el: 14, sky: '#c8d4ec', ground: '#7a8494', hemi: 1.2, sun: '#ffe2c8', sunI: 1.5, fog: '#c0cce0', fogNear: 70, fogFar: 1000, skyTop: '#6a84b0', skyHor: '#e8dcd4', sat: 0.82, vig: 0.24, shadowExt: 30, candles: false },
  night: { night: true, az: 200, el: 40, sky: '#6a80b0', ground: '#20242e', hemi: 0.95, sun: '#a8bcff', sunI: 0.9, fog: '#0c1220', fogNear: 40, fogFar: 600, skyTop: '#04060e', skyHor: '#18223a', stars: 1, sunDisc: '#e8ecf4', sunSize: 0.002, sat: 0.85, gain: '#dfe6ff', vig: 0.45, shadowExt: 40, candles: false },
  gray: { az: 190, el: 28, sky: '#c4cad4', ground: '#6a707a', hemi: 1.2, sun: '#e8ecf2', sunI: 0.6, fog: '#b0b8c4', fogNear: 60, fogFar: 900, skyTop: '#7a8494', skyHor: '#c4c8d0', sat: 0.62, vig: 0.32, shadowExt: 40, candles: false },
  lamp: { ...IN, az: 40, el: 55, sky: '#ffc890', ground: '#3a2418', hemi: 0.95, sun: '#ffb870', sunI: 0.8, fog: '#1a100a', fogNear: 8, fogFar: 30, sat: 0.95, gain: '#fff0dc', vig: 0.46, candleGlow: 1.0, shadowExt: 8 },
  inday: { ...IN, az: 250, el: 30, sky: '#d8dce4', ground: '#5a4a3a', hemi: 1.25, sun: '#dfe6f2', sunI: 0.7, fog: '#3a3430', fogNear: 10, fogFar: 40, sat: 0.78, gain: '#f2f4f8', vig: 0.32, candleGlow: 0.0, shadowExt: 8 },
  attic: { ...IN, az: 30, el: 60, sky: '#7a90c8', ground: '#2a2018', hemi: 0.9, sun: '#9ab4ff', sunI: 0.5, fog: '#0a0c14', fogNear: 6, fogFar: 26, sat: 0.85, gain: '#e0e6ff', vig: 0.55, candleGlow: 1, beamOp: 0.14, shadowExt: 10 },
  atticL: { ...IN, az: 30, el: 60, sky: '#ffc890', ground: '#2a2018', hemi: 0.8, sun: '#ffc890', sunI: 0.5, fog: '#120c08', fogNear: 6, fogFar: 26, sat: 0.9, gain: '#fff0e0', vig: 0.5, candleGlow: 1, beamOp: 0.04, shadowExt: 10 },
  barn: { ...IN, az: 200, el: 35, sky: '#d0d8e4', ground: '#4a3a2a', hemi: 1.15, sun: '#e8eef8', sunI: 0.5, fog: '#2a2622', fogNear: 10, fogFar: 40, sat: 0.74, gain: '#f0f2f6', vig: 0.36, candleGlow: 0.8, shadowExt: 12 },
  spring: { az: 230, el: 16, sky: '#d0d8d8', ground: '#6a7458', hemi: 1.25, sun: '#ffe8cc', sunI: 1.5, fog: '#c8d0cc', fogNear: 80, fogFar: 700, skyTop: '#7a90a8', skyHor: '#e8e0d0', sat: 0.8, vig: 0.3, shadowExt: 30, candles: false },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'lampout') { const k = ramp(f, 1232, 1246); L.hemi = lerp(0.95, 0.35, k); L.sunI = lerp(0.8, 0.15, k); L.candleGlow = lerp(1, 0, k); L.vig = lerp(0.46, 0.7, k); }
  if (S.id === 'footsteps') { L.hemi = 0.8; }
  if (S.id === 'end') { const k = ramp(f, 2050, 2081); L.gain = '#f2f0ea'; L.vig = lerp(0.3, 0.6, k); }
  return L;
};

// ---------- cameras ----------
const C = {
  open: [{ f: 0, pos: fm(70, 95, 190), look: fm(-4, 2, 0), fov: 48 }, { f: 60, pos: fm(14, 22, 52), look: fm(-4.5, 4, 4), fov: 46, path: [fm(40, 50, 110)] }, { f: 120, pos: fm(-4.8, 4.25, 8.2), look: fm(-4.8, 4.1, 5), fov: 40 }],
  family: [{ f: 121, pos: rm(1.3, 1.6, 1.9), look: rm(-2.0, 1.0, -2.1), fov: 52 }, { f: 242, pos: rm(0.5, 1.4, -0.1), look: rm(-0.9, 1.2, -1.9), fov: 46 }],
  bavaria: [{ f: 243, pos: fm(380, 70, 640), look: fm(300, 10, 480), fov: 52 }, { f: 449, pos: fm(55, 26, 95), look: fm(-3, 4, 0), fov: 46, path: [fm(300, 80, 420), fm(160, 60, 260)] }],
  prints: [{ f: 450, pos: fm(-59.6, 0.6, -17.4), look: fm(-49, 0.0, -11.2), fov: 50 }, { f: 545, pos: fm(-34.0, 0.75, -2.4), look: fm(-28, 0.5, 2.2), fov: 48 }, { f: 590, pos: fm(-31.8, 1.3, -0.6), look: fm(-28.2, 1.35, 3.2), fov: 44 }],
  noback: [{ f: 591, pos: fm(-19.5, 6.5, 11), look: fm(-28, 0.3, -0.5), fov: 52 }, { f: 657, pos: fm(-17, 15, 15), look: fm(-36, 0, -8), fov: 54 }],
  footsteps: [{ f: 658, pos: rm(0.8, 1.25, 1.2), look: rm(-2.1, 1.25, -2.1), fov: 52 }, { f: 680, pos: rm(0.7, 1.3, 1.3), look: rm(-1.6, 1.6, -1.2), fov: 52 }, { f: 709, pos: rm(0.6, 1.4, 2.4), look: rm(-0.6, 2.6, 1.6), fov: 52 }],
  attic: [{ f: 710, pos: at(-0.4, 0.45, 6.6), look: at(-0.2, 0.3, 2), fov: 54 }, { f: 827, pos: at(-0.3, 0.85, -3.2), look: at(0.1, 0.6, -7.5), fov: 52 }],
  climb: [{ f: 828, pos: at(0.9, 1.75, 2.35), look: at(0.9, 0.2, 4.5), fov: 52 }, { f: 882, pos: at(0.9, 1.6, 2.6), look: at(0.9, 1.0, 4.5), fov: 48 }],
  nobody: [{ f: 883, pos: at(-1.4, 1.6, 2.6), look: at(0.4, 1.4, 0.8), fov: 50 }, { f: 905, pos: at(-0.9, 1.6, -1.2), look: at(0.4, 1.45, 0.8), fov: 46 }, { f: 922, pos: at(0.3, 1.55, -0.6), look: at(0.4, 1.5, 0.8), fov: 34 }],
  paper: [{ f: 923, pos: rm(-1.9, 1.35, -1.55), look: rm(-1.95, 0.82, -1.9), fov: 44 }, { f: 958, pos: rm(-1.95, 1.25, -1.62), look: rm(-1.95, 0.82, -1.9), fov: 40 }, { f: 959, pos: rm(0.9, 1.5, 0.9), look: rm(-1.0, 1.25, -1.6), fov: 50 }, { f: 1010, pos: rm(-0.2, 1.42, -0.5), look: rm(-0.9, 1.35, -1.6), fov: 40 }],
  refuse: [{ f: 1011, pos: fm(-0.6, 1.6, 16.8), look: fm(-0.7, 1.4, 12.2), fov: 46 }, { f: 1080, pos: fm(-0.2, 1.8, 17.6), look: fm(-1.2, 1.5, 11.5), fov: 48 }, { f: 1134, pos: fm(4, 5.5, 30), look: fm(-3.5, 2.2, 7), fov: 52 }],
  maid: [{ f: 1135, pos: fm(14, 4.5, 50), look: fm(2, 1.6, 26), fov: 50 }, { f: 1220, pos: fm(3.5, 2.2, 27), look: fm(-3, 1.5, 12), fov: 48 }],
  lampout: [{ f: 1221, pos: rm(0.4, 1.5, 0.6), look: rm(-2.1, 1.4, -1.9), fov: 50 }, { f: 1250, pos: rm(0.2, 1.5, 0.3), look: rm(-2.1, 1.45, -1.9), fov: 46 }],
  night: [{ f: 1251, pos: fm(26, 7, 46), look: fm(-1, 4, 2), fov: 48 }, { f: 1312, pos: fm(20, 5.5, 36), look: fm(1, 3, 3), fov: 46 }],
  later: [{ f: 1313, pos: fm(46, 22, 80), look: fm(0, 3, 10), fov: 50 }, { f: 1374, pos: fm(10, 3.5, 34), look: fm(-1, 1.6, 16), fov: 48 }],
  inv: [{ f: 1375, pos: fm(-2.5, 1.0, 19), look: fm(-4.5, 2.2, 6), fov: 50 }, { f: 1453, pos: fm(-3.8, 1.5, 12.5), look: fm(-4.8, 2.0, 5.5), fov: 44 }],
  active: [{ f: 1454, pos: bn(-2.4, 1.5, 6.2), look: bn(1.8, 1.0, 0.0), fov: 52 }, { f: 1538, pos: bn(-0.6, 1.6, -0.4), look: bn(2.4, 1.1, -4.6), fov: 48, path: [bn(-1.6, 1.55, 3.0)] }],
  stayed: [{ f: 1539, pos: rm(-1.85, 1.22, -1.25), look: rm(-2.0, 0.82, -1.9), fov: 42 }, { f: 1651, pos: rm(1.7, 1.75, 2.5), look: rm(-1.3, 1.15, -1.6), fov: 52 }],
  loft: [{ f: 1652, pos: at(0.3, 1.1, -3.0), look: at(-1.6, 0.6, -6.2), fov: 52 }, { f: 1725, pos: at(-0.6, 1.05, -4.1), look: at(-2.0, 0.4, -6.4), fov: 50 }, { f: 1767, pos: at(-2.0, 1.75, -4.8), look: at(-2.3, 0.05, -6.5), fov: 46 }],
  rope: [{ f: 1768, pos: at(0.95, 1.6, 4.0), look: at(1.85, 2.2, 6.6), fov: 50 }, { f: 1858, pos: at(1.05, 1.45, 4.5), look: at(1.95, 0.25, 6.75), fov: 50 }],
  question: [{ f: 1859, pos: at(-1.5, 1.3, 2.5), look: at(1.6, 2.1, -2.0), fov: 52 }, { f: 1904, pos: at(0.9, 2.0, -1.4), look: at(2.1, 2.3, -2.0), fov: 40 }],
  yard: [{ f: 1905, pos: fm(3.5, 1.5, 18.5), look: fm(-3, 4.6, 4), fov: 52 }, { f: 1955, pos: fm(2.8, 1.45, 17.0), look: fm(-3, 4.8, 4), fov: 50 }],
  end: [{ f: 1956, pos: mm(0.4, 1.4, 3.8), look: mm(0, 1.4, 0), fov: 46 }, { f: 2081, pos: mm(6, 9, 38), look: mm(-2, 3, -40), fov: 56, ease: 'smooth' }],
};
const KICKS = [{ f: 1282, a: 0.03 }, { f: 1454, a: 0.04 }, { f: 1727, a: 0.02 }];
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
    case 'family': return fo(rm(-0.8, 1.2, -1.9), 7);
    case 'prints': return fo(Cm.look, 6);
    case 'footsteps': return fo(rm(-1.6, 1.3, -2.5), 6);
    case 'climb': return fo(at(0.9, 0.8, 4.5), 7);
    case 'nobody': return fo(at(0.4, 1.4, 0.8), 8);
    case 'paper': return f < 959 ? fo(rm(-1.95, 0.82, -1.9), 10) : fo(rm(-0.9, 1.3, -1.6), 7);
    case 'refuse': return fo(fm(-0.7, 1.4, 12.4), 4);
    case 'lampout': return fo(rm(-2.1, 1.4, -1.9), 6);
    case 'inv': return fo(fm(-4.2, 1.6, 9.5), 5);
    case 'active': return fo(Cm.look, 5);
    case 'stayed': return f < 1580 ? fo(rm(-2.0, 0.82, -1.9), 10) : fo(rm(-1.4, 1.2, -1.6), 6);
    case 'loft': return fo(at(-2.3, 0.3, -6.5), 8);
    case 'rope': return fo(at(1.9, 1.2, 6.7), 6);
    case 'question': return fo(at(2.1, 2.3, -2.0), 6);
    case 'end': return fo(mm(0, 1.2, 0), f < 1990 ? 8 : 2);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
const ALL = 14;
export const worldAt = (f) => {
  const S = shotAt(f), W = {}, id = S.id;
  const ext = ['open', 'bavaria', 'prints', 'noback', 'refuse', 'maid', 'night', 'later', 'inv', 'yard'].includes(id);
  if (ext) { W.smoke = id === 'night' || id === 'yard' || id === 'later' || id === 'inv' ? 0 : 1; W.lit = 0; }
  switch (id) {
    case 'open': W.lit = 6; W.sil = { x: 0.28 * Math.sin(f * 0.035) }; W.snow = 0.8; break;
    case 'bavaria': W.snow = 0.6; W.snowSize = 0.09; break;
    case 'prints': case 'noback': W.prints = true; break;
    case 'refuse': W.prints = false; break;
    case 'maid': W.smoke = 1; break;
    case 'night': W.lit = Math.max(0, Math.round(lerp(9, 0, ramp(f, 1253, 1280)))); W.upLit = f < 1266; W.snow = 0.5; if (f >= 1278 && f < 1300) W.shade = { pos: fm(lerp(3.5, 8.5, ramp(f, 1278, 1300)), 0, 5.6), s: 1.9, op: 0.55 * Math.sin(Math.PI * ramp(f, 1278, 1300)) }; break;
    case 'later': case 'inv': W.upLit = false; W.snow = 0.25; break;
    case 'yard': W.upLit = false; W.snow = 0.3; if (f >= 1918 && f < 1945) W.shade = { pos: fm(lerp(-9, 0, ramp(f, 1916, 1948)), 0.0, 7.6), s: 2.0, op: 0.8 * Math.sin(Math.PI * ramp(f, 1916, 1948)) }; break;
    case 'family': W.news = false; break;
    case 'footsteps': W.ceil = { x: lerp(-2.6, 0.2, ramp(f, 662, 705)), op: 0.55 }; break;
    case 'attic': W.hatch = 0.5; break;
    case 'climb': W.hatch = 0.8; W.lantern = at(1.05, lerp(-1.6, 0.0, E.smooth(ramp(f, 832, 878))) + 1.85, 4.45); break;
    case 'nobody': W.hatch = 0.5; W.lantern = at(0.62, 2.0, 0.8); break;
    case 'paper': W.roomDay = true; W.news = f < 959; W.fire = true; break;
    case 'lampout': W.glowMul = 1 - ramp(f, 1232, 1246); break;
    case 'stayed': W.roomDay = true; W.dishes = true; break;
    case 'active': break;
    case 'loft': W.rope = true; W.lantern = at(-3.55, 2.05, -5.2); break;
    case 'rope': W.rope = true; W.lantern = at(0.62, 2.05, 7.45); break;
    case 'question': W.rope = true; break;
    case 'end': W.ghost = { op: 0.5 * Math.sin(Math.PI * ramp(f, 1995, 2060)), pos: mm(-6, 9.5, -90) }; break;
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const SEAT = -0.27;
const TINT = { dusk: '#e2e4f0', lamp: '#ffe6cc', inday: '#f2f0ec', attic: '#c8d0f0', atticL: '#ffe2c4', barn: '#eceef2', gray: '#e2e6ec', night: '#b8c4e8', overcast: '#eef0f4', day: '#f4f6fa', morning: '#fff2e6', spring: '#ffffff' };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const fam = (exprs, looks = {}) => { // seated family at the table
    A('cazilia', 21, { expr: exprs[0], L: 'cross', R: 'cross', look: looks.c ?? 0.3, headTilt: looks.ht ?? 0 }, rm(-2.65, SEAT, -2.95));
    A('viktoria', 22, { expr: exprs[1], L: 'hang', R: 'hang', look: looks.v ?? 0.4, headTilt: looks.ht ?? 0 }, rm(-1.8, SEAT, -2.95));
    A('josef', 23, { expr: exprs[2], L: 'hang', R: 'hang', look: 0.3 }, rm(-1.25, 0.2, -2.98), { s: 0.55 });
    A('girl', 24, { expr: exprs[3], L: 'hang', R: 'hang', look: looks.g ?? 0.6, headTilt: looks.ht ?? 0 }, rm(-3.42, SEAT + 0.06, -2.1), { s: 0.82 }); };
  switch (id) {
    case 'family': { const notice = f > 196;
      fam(['worried', 'worried', 'curious', notice ? 'nervous' : 'worried'], { c: 0.5, v: notice ? -0.6 : 0.6 });
      A('andreas', 11, { expr: notice ? 'stern' : 'neutral', L: 'hang', R: 'hang', look: notice ? -0.85 : -0.2, facing: notice ? -0.4 : 0, headTilt: notice ? -4 : 0 }, rm(-0.78, SEAT, -1.9)); break; }
    case 'prints': { const k = ramp(f, 540, 590);
      A('andreasCoat', 12, { expr: f < 560 ? 'curious' : 'worried', L: 'hang', R: 'hang', tilt: q(lerp(14, 8, k), 1), look: -0.3, headTilt: 6 }, fm(-28.2, 0, 3.2)); break; }
    case 'noback': A('andreasCoat', 12, { expr: 'worried', L: 'hang', R: 'hang', look: -0.8, facing: -0.5 }, fm(-23.4, 0, 3.6)); break;
    case 'footsteps': { const up = f > 668;
      fam(up ? ['scared', 'scared', 'curious', 'scared'] : ['worried', 'worried', 'curious', 'nervous'], { ht: up ? -8 : 0, v: up ? 0.6 : 0.2 });
      A('andreas', 11, { expr: up ? 'stern' : 'worried', L: 'hang', R: 'hang', look: 0.2, headTilt: up ? -10 : 0 }, rm(-0.78, SEAT, -1.9)); break; }
    case 'climb': { const y = lerp(-1.6, 0.0, E.smooth(ramp(f, 832, 878))), k = walk(f, 832, 0.8);
      A('andreas', 11, { expr: 'focused', L: 'hang', R: 'lantern', look: 0, step: f < 872 ? q(k.phase, 2) : 0 }, at(0.9, y, 4.55), { blob: f > 868 }); break; }
    case 'nobody': A('andreas', 11, { expr: f < 905 ? 'curious' : 'squint', L: 'hang', R: 'lantern', look: f < 905 ? (Math.sin(f * 0.15) > 0 ? -0.7 : 0.7) : 0.5 }, at(0.4, 0, 0.8)); break;
    case 'paper': if (f >= 959) {
      A('andreas', 11, { expr: 'curious', L: 'paper', R: 'paper', look: 0, headTilt: 3 }, rm(-1.0, 0, -1.55));
      A('viktoria', 22, { expr: 'worried', L: 'hang', R: 'hang', look: 0.7 }, rm(-1.85, 0, -2.85)); A('cazilia', 21, { expr: 'nervous', L: 'cross', R: 'cross', look: 0.6 }, rm(-2.6, SEAT, -2.95)); } break;
    case 'refuse': { const walkOff = f > 1092, k = walk(f, 1092, 1.1), d = walkOff ? Math.min(1, (f - 1092) / 42) : 0;
      A('neighbor', 31, { expr: f < 1060 ? 'worried' : 'stern', L: f < 1050 ? 'point' : 'present', R: 'hang', look: 0.6, facing: 0.4 }, fm(-1.8, 0, 12.6));
      A('andreasCoat', 12, { expr: 'stubborn', L: 'hang', R: f < 1092 && f > 1040 ? 'no' : 'hang', wv: f * 0.5, headTilt: f > 1040 && f < 1090 ? 9 * Math.sin(f * 0.45) : 0, look: -0.5, facing: -0.3, step: walkOff ? q(k.phase, 2) : 0 },
        fm(lerp(0.0, -4.4, d), 0, lerp(12.4, 6.6, d))); break; }
    case 'maid': { const t = ramp(f, 1135, 1200), x = lerp(window_roadX(40) - 0.6, -2.4, t), z = lerp(38, 14.5, t), k = walk(f, 1135, 1.2), stop = f > 1200;
      A('maria', 41, { expr: 'smile', L: 'hang', R: 'bag', step: stop ? 0 : q(k.phase, 2), look: -0.4 }, fm(x, 0, z));
      A('sister', 42, { expr: 'smile', L: stop ? 'wave' : 'hang', R: 'hang', wv: f * 0.4, step: stop ? 0 : q(k.phase + 0.5, 2), look: 0.3 }, fm(x + 1.1, 0, z + 0.7));
      A('andreas', 11, { expr: 'neutral', L: 'hang', R: 'hang', look: 0.6 }, fm(-5.6, 0, 6.3)); A('viktoria', 22, { expr: 'smile_closed', L: f > 1190 ? 'wave' : 'hang', R: 'hang', wv: f * 0.4, look: 0.6 }, fm(-4.0, 0, 6.4)); break; }
    case 'lampout': fam(['neutral', 'neutral', 'snore', 'dazed'], { v: 0.2 }); A('andreas', 11, { expr: 'neutral', L: 'hang', R: 'hang', look: -0.3 }, rm(-0.78, SEAT, -1.9)); break;
    case 'later': { const k = walk(f, 1313, 1.2), t = ramp(f, 1313, 1374);
      A('farmer2', 51, { expr: 'worried', L: 'hang', R: 'hang', step: q(k.phase, 2), look: -0.3 }, fm(lerp(4, 0.2, t), 0, lerp(34, 19, t)));
      A('neighbor', 31, { expr: 'worried', L: 'hang', R: 'hang', step: q(k.phase + 0.5, 2) }, fm(lerp(2.5, -1.2, t), 0, lerp(32.5, 18, t)));
      A('farmer3', 52, { expr: 'nervous', L: 'hang', R: 'hang', step: q(k.phase + 0.25, 2), look: 0.3 }, fm(lerp(5.5, 1.6, t), 0, lerp(33, 18.4, t))); break; }
    case 'inv':
      A('gendarme', 61, { expr: 'stern', L: 'hang', R: 'hang', look: -0.3 }, fm(-3.2, 0, 10.2)); A('detective', 62, { expr: f < 1420 ? 'focused' : 'squint', L: 'clip', R: 'clip', look: -0.5 }, fm(-5.6, 0, 9.4));
      A('neighbor', 31, { expr: 'worried', L: 'cross', R: 'cross', look: 0.5 }, fm(-0.4, 0, 13.2)); break;
    case 'active': A('gendarme', 61, { expr: f < 1490 ? 'curious' : 'shock', L: 'lanternLow', R: 'hang', look: 0.8 }, bn(0.6, 0, -3.4)); break;
    case 'stayed': if (f > 1560) { A('detective', 62, { expr: 'focused', L: 'clip', R: 'clip', look: -0.4 }, rm(-0.4, 0, -1.4)); A('gendarme', 61, { expr: 'squint', L: 'hang', R: 'point', look: 0.8 }, rm(2.2, 0, 0.6)); } break;
    case 'loft': A('detective', 62, { expr: f < 1720 ? 'focused' : 'shock', L: 'point', R: 'hang', tilt: 12, look: -0.6 }, at(-1.2, -0.42, -6.2));
      A('gendarme', 61, { expr: 'worried', L: 'lantern', R: 'hang', look: -0.4 }, at(-3.2, 0, -5.2)); break;
    case 'rope': A('gendarme', 61, { expr: f < 1800 ? 'curious' : 'worried', L: 'lantern', R: 'hang', look: 0.7 }, at(0.4, 0, 7.5)); break;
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
  if (id === 'attic') for (let i = 0; i < 9; i++) { const a = 716 + i * 12; if (f >= a && f < a + 16) { const t = q((f - a) / 16, 2);
    out.push(FX('st' + i + t, (p) => T.fxDust(p, t, '#b8b0a0'), at(i % 2 ? 0.25 : -0.05, 0.02, lerp(1.6, -5.6, i / 8)), 0.13, { alpha: 0.55 })); } }
  if (id === 'active') for (let i = 0; i < 4; i++) { const t = q(((f * 0.02) + i / 4) % 1, 2); out.push(FX('hay' + i + t, (p) => T.fxDust(p, t, '#d8c07a'), bn(4.2, 0.7 + t * 0.4, -6 + i * 3.2), 0.25)); }
  if (id === 'stayed') { const t = q(((f * 0.02)) % 1, 2); out.push(FX('stm' + t, (p) => T.fxDust(p, t, '#e8e8ec'), rm(3.6, 1.0 + t * 0.4, 0.2), 0.3, { alpha: 0.6 })); }
  if (false) for (let i = 0; i < 5; i++) { const t = ((f * 0.006) + i / 5) % 1; out.push(FX('leaf' + i + q(t, 2), (p) => T.fxDust(p, q(t, 2), '#b8c890'), mm(-4 + t * 12, 0.6 + Math.sin(t * 9 + i) * 0.5, -1 + i * 0.8), 0.12, { alpha: 0.7 })); }
  return out;
};
