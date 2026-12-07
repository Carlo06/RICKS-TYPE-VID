// Shot plan for "The Cadaver Synod" — timed to voice.mp3 (1.2x, 58.04 s, 30 fps, 1742 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { BAS, CH, ROME, GRAVE, TIBER, PRISON } from './places.js';
export const FPS = 30, TOTAL = 1742, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const b = off(BAS), ch = off(CH), rm = off(ROME), gr = off(GRAVE), tb = off(TIBER), pr = off(PRISON);

export const SHOTS = [
  { id: 'trial', a: 0, b: 148, light: 'trial' },
  { id: 'rome', a: 149, b: 296, light: 'rome' },
  { id: 'enemies', a: 297, b: 424, light: 'chamber' },
  { id: 'successor', a: 425, b: 533, light: 'chamberDim' },
  { id: 'grave', a: 534, b: 618, light: 'night' },
  { id: 'dress', a: 619, b: 656, light: 'chamberDim' },
  { id: 'carry', a: 657, b: 702, light: 'court' },
  { id: 'throne', a: 703, b: 799, light: 'court' },
  { id: 'deacon', a: 800, b: 861, light: 'court' },
  { id: 'accuse', a: 862, b: 946, light: 'trial' },
  { id: 'silence', a: 947, b: 1072, light: 'trial' },
  { id: 'verdict', a: 1073, b: 1130, light: 'trial' },
  { id: 'docs', a: 1131, b: 1176, light: 'chamber' },
  { id: 'robes', a: 1177, b: 1214, light: 'trial' },
  { id: 'hand', a: 1215, b: 1290, light: 'chamber' },
  { id: 'shadows', a: 1291, b: 1316, light: 'chamber' },
  { id: 'tiber', a: 1317, b: 1391, light: 'river' },
  { id: 'backlash', a: 1392, b: 1457, light: 'chamberDim' },
  { id: 'prison', a: 1458, b: 1559, light: 'prison' },
  { id: 'tableau', a: 1560, b: 1639, light: 'trial' },
  { id: 'sunset', a: 1640, b: 1699, light: 'sunset' },
  { id: 'empty', a: 1700, b: 1741, light: 'empty' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#3a2a20', skyHor: '#3a2a20' };
export const LIGHTS = {
  trial: { ...IN, az: 30, el: 55, sky: '#ffcf9a', ground: '#3a2418', hemi: 1.0, sun: '#ffd8a8', sunI: 1.5, fog: '#2a1a12', fogNear: 25, fogFar: 90, sat: 1.12, gain: '#fff0dc', vig: 0.42, shadowExt: 14, candleGlow: 1.0, beamOp: 0.05 },
  court: { ...IN, az: 30, el: 55, sky: '#ffe0b8', ground: '#5a3a28', hemi: 1.35, sun: '#ffe4bc', sunI: 1.6, fog: '#3a2a1e', fogNear: 30, fogFar: 120, sat: 1.1, gain: '#fff4e6', vig: 0.3, shadowExt: 16, candleGlow: 0.85, beamOp: 0.0 },
  empty: { ...IN, az: 30, el: 55, sky: '#c8a888', ground: '#2a1a12', hemi: 0.6, sun: '#ffd8a8', sunI: 0.8, fog: '#1a100c', fogNear: 20, fogFar: 70, sat: 1.0, gain: '#f0e4d4', vig: 0.55, shadowExt: 14, candleGlow: 0.25, beamOp: 0.0 },
  chamber: { ...IN, az: 20, el: 40, sky: '#ffd8a0', ground: '#5a3a28', hemi: 1.3, sun: '#ffc890', sunI: 1.1, fog: '#2a1a14', fogNear: 20, fogFar: 80, sat: 1.12, gain: '#fff0dc', vig: 0.34, shadowExt: 8, candleGlow: 0.9 },
  chamberDim: { ...IN, az: 20, el: 40, sky: '#e8b888', ground: '#3a2418', hemi: 0.9, sun: '#ffb070', sunI: 0.9, fog: '#1a100c', fogNear: 15, fogFar: 60, sat: 1.1, gain: '#ffe8d0', vig: 0.48, shadowExt: 8, candleGlow: 1.0 },
  rome: { az: 130, el: 38, sky: '#c4d6f2', ground: '#9a8a6a', hemi: 1.15, sun: '#fff1dc', sunI: 2.6, fog: '#d2e0ee', fogNear: 120, fogFar: 900, skyTop: '#3f80d4', skyHor: '#d8e4f0', sat: 1.12, vig: 0.18, shadowExt: 40, candles: false },
  sunset: { az: 250, el: 10, sky: '#ffc8a0', ground: '#6a4a3a', hemi: 1.0, sun: '#ffb070', sunI: 2.6, fog: '#e8b898', fogNear: 120, fogFar: 900, skyTop: '#4a5aa0', skyHor: '#ffb080', sunDisc: '#fff0c0', sunSize: 0.006, sat: 1.15, gain: '#fff0e0', vig: 0.28, shadowExt: 30, candles: false },
  night: { night: true, az: 200, el: 40, sky: '#8aa0d0', ground: '#2a2a34', hemi: 1.25, sun: '#b8ccff', sunI: 1.2, fog: '#10182a', fogNear: 18, fogFar: 80, skyTop: '#060a1a', skyHor: '#1e2a48', stars: 1, sunDisc: '#f4f0e0', sunSize: 0.0025, sat: 1.05, gain: '#e8ecff', vig: 0.45, shadowExt: 10, candleGlow: 1.0, clouds: false },
  river: { az: 150, el: 35, sky: '#c8ccd8', ground: '#6a6a5a', hemi: 1.3, sun: '#f2eee8', sunI: 1.3, fog: '#c4c8d2', fogNear: 60, fogFar: 500, skyTop: '#8a98b4', skyHor: '#d0d4de', sat: 0.95, vig: 0.26, shadowExt: 20, candles: false },
  prison: { ...IN, az: 10, el: 60, sky: '#8aa0c8', ground: '#2a2420', hemi: 0.75, sun: '#ffb070', sunI: 0.5, fog: '#14100c', fogNear: 8, fogFar: 34, sat: 1.0, gain: '#f0e4d8', vig: 0.5, shadowExt: 8, candleGlow: 1.0 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'enemies') { const k = ramp(f, 398, 418); L.hemi = lerp(1.3, 0.85, k); L.candleGlow = lerp(0.9, 0.35, k); L.vig = lerp(0.34, 0.5, k); }
  if (S.id === 'prison') { const k = ramp(f, 1514, 1555); L.hemi = lerp(0.75, 0.4, k); L.candleGlow = lerp(1.0, 0.15, k); L.vig = lerp(0.5, 0.7, k); }
  if (S.id === 'shadows' && f < 1296) { L.candleGlow = 0.2; L.hemi = 0.6; }
  return L;
};

// ---------- cameras ----------
const C = {
  trial: [{ f: 0, pos: b(-0.15, 2.05, -0.6), look: b(-0.3, 1.5, -8), fov: 50 }, { f: 148, pos: b(-0.2, 1.85, -3.3), look: b(-0.2, 1.5, -8), fov: 44 }],
  rome: [{ f: 149, pos: rm(18, 46, 70), look: rm(0, 6, -10), fov: 54 }, { f: 296, pos: rm(2.5, 2.4, 8.5), look: rm(0, 1.9, -2), fov: 52, path: [rm(12, 22, 42)] }],
  enemies: [{ f: 297, pos: ch(-3.4, 2.2, 2.6), look: ch(0, 1.4, -0.9), fov: 50 }, { f: 424, pos: ch(3.2, 2.0, 2.9), look: ch(0, 1.4, -0.9), fov: 48, path: [ch(0, 2.3, 4.2)] }],
  successor: [{ f: 425, pos: ch(0, 1.52, -1.9), look: ch(0, 1.5, -3.55), fov: 34 }, { f: 450, pos: ch(0, 1.52, -1.8), look: ch(0, 1.5, -3.55), fov: 34 }, { f: 533, pos: ch(1.4, 1.9, 1.8), look: ch(0.6, 1.95, -3.0), fov: 52 }],
  grave: [{ f: 534, pos: gr(4.6, 1.2, 4.2), look: gr(0, 0.7, 0), fov: 52 }, { f: 594, pos: gr(3.4, 1.8, 3.0), look: gr(0, 0.2, 0), fov: 50 }, { f: 618, pos: gr(2.4, 2.5, 2.2), look: gr(0, -0.15, 0), fov: 48 }],
  dress: [{ f: 619, pos: ch(-3.0, 1.05, -1.7), look: ch(-3.0, 0.95, -3.5), fov: 36 }, { f: 656, pos: ch(-3.0, 1.75, -1.4), look: ch(-3.0, 1.95, -3.5), fov: 38 }],
  carry: [{ f: 657, pos: b(0.2, 2.0, 16.5), look: b(0, 1.6, 8), fov: 50 }, { f: 702, pos: b(0.2, 1.9, 10.5), look: b(0, 1.6, 2), fov: 50 }],
  throne: [{ f: 703, pos: b(2.4, 6.5, 12), look: b(0, 1.5, -6), fov: 54 }, { f: 745, pos: b(1.4, 3.6, 3.5), look: b(0, 1.4, -7), fov: 50 }, { f: 799, pos: b(0.4, 1.9, -3.4), look: b(0, 1.5, -8), fov: 46 }],
  deacon: [{ f: 800, pos: b(0.6, 1.85, -3.6), look: b(0.9, 1.7, -7.2), fov: 50 }, { f: 861, pos: b(1.05, 1.9, -5.2), look: b(1.3, 1.85, -7.3), fov: 40 }],
  accuse: [{ f: 862, pos: b(2.2, 2.5, -10.8), look: b(-0.7, 1.55, -5.0), fov: 50 }, { f: 946, pos: b(2.0, 2.4, -10.4), look: b(-0.7, 1.6, -5.2), fov: 44 }],
  silence: [{ f: 947, pos: b(0.2, 1.75, -5.0), look: b(0, 1.68, -8), fov: 44 }, { f: 1072, pos: b(0.12, 1.72, -6.2), look: b(0, 1.68, -8), fov: 34 }],
  verdict: [{ f: 1073, pos: b(-1.6, 2.4, 3.2), look: b(1.2, 1.5, -4.5), fov: 54 }, { f: 1130, pos: b(0.6, 1.85, -1.0), look: b(2.2, 1.8, -3.6), fov: 38 }],
  docs: [{ f: 1131, pos: ch(0.62, 2.35, -0.5), look: ch(0.62, 1.0, -0.66), fov: 40 }, { f: 1152, pos: ch(0.62, 2.3, -0.4), look: ch(0.62, 1.0, -0.66), fov: 38 }, { f: 1176, pos: ch(0.6, 2.0, 1.6), look: ch(-0.3, 1.8, -2.4), fov: 46 }],
  robes: [{ f: 1177, pos: b(0.5, 1.6, -5.6), look: b(0.15, 1.3, -8), fov: 40 }, { f: 1214, pos: b(0.5, 2.1, -3.2), look: b(0.2, 1.4, -8), fov: 50 }],
  hand: [{ f: 1215, pos: ch(-0.4, 1.65, 0.45), look: ch(-0.38, 1.04, -0.3), fov: 44 }, { f: 1290, pos: ch(-0.38, 1.52, 0.28), look: ch(-0.36, 1.04, -0.3), fov: 40 }],
  shadows: [{ f: 1291, pos: ch(-0.12, 1.8, 0.32), look: ch(-0.12, 1.04, -0.27), fov: 48 }, { f: 1316, pos: ch(-0.12, 1.7, 0.24), look: ch(-0.12, 1.04, -0.27), fov: 44 }],
  tiber: [{ f: 1317, pos: tb(4.5, 2.8, 20.5), look: tb(-1, 0.9, 10), fov: 50 }, { f: 1391, pos: tb(4.8, 2.3, 17.5), look: tb(1.4, -0.4, 8.2), fov: 46 }],
  backlash: [{ f: 1392, pos: ch(0, 1.52, 3.6), look: ch(0, 1.48, 2.0), fov: 36 }, { f: 1428, pos: ch(0, 1.52, 3.4), look: ch(0, 1.48, 2.0), fov: 34 }, { f: 1457, pos: ch(0.3, 2.3, 7.0), look: ch(0, 1.5, 1.4), fov: 54, ease: 'easeOut' }],
  prison: [{ f: 1458, pos: pr(0, 1.75, 3.2), look: pr(0, 1.6, -4), fov: 50 }, { f: 1504, pos: pr(0, 1.75, -1.2), look: pr(0, 1.6, -8), fov: 50 }, { f: 1505, pos: pr(0.25, 1.7, -17.4), look: pr(0, 1.6, -21.8), fov: 40 }, { f: 1559, pos: pr(0.2, 1.68, -18.2), look: pr(0, 1.58, -21.8), fov: 34 }],
  tableau: [{ f: 1560, pos: b(0.2, 2.0, -3.4), look: b(0, 1.6, -8), fov: 46 }, { f: 1639, pos: b(0, 9.5, 8.5), look: b(0, 1.2, -6), fov: 52 }],
  sunset: [{ f: 1640, pos: rm(-3, 4.5, 15), look: rm(0, 2.4, -4), fov: 52 }, { f: 1699, pos: rm(-1, 2.2, 6.5), look: rm(0, 1.7, -2), fov: 50 }],
  empty: [{ f: 1700, pos: b(0, 1.9, -4.5), look: b(0, 1.5, -8), fov: 42 }, { f: 1741, pos: b(0, 2.2, 6), look: b(0, 1.8, -8), fov: 52 }],
};
const KICKS = [{ f: 118, a: 0.04 }, { f: 703, a: 0.03 }, { f: 1109, a: 0.04 }, { f: 1291, a: 0.04 }, { f: 1429, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(C[S.id], f, { kicks: KICKS });
  let fl = 0;
  const flashAt = (a, n, k) => { if (f >= a && f < a + n) fl = Math.max(fl, k * (1 - (f - a) / n)); };
  flashAt(118, 3, 0.35); flashAt(1109, 3, 0.35); flashAt(1291, 4, 0.5); flashAt(1429, 3, 0.4);
  c.flash = fl;
  return c;
};

// ---------- lens ----------
const dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f);
  const fo = (p, k = 8) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'trial': return fo(b(0, 1.6, -7.9), 6);
    case 'successor': return fo(ch(0, 1.95, -3.6), f < 470 ? 10 : 5);
    case 'grave': return fo(gr(0, 0, 0), 6);
    case 'dress': return fo(ch(-3.0, 1.4, -3.5), 9);
    case 'deacon': return fo(b(1.3, 1.8, -7.2), 8);
    case 'accuse': return fo(b(-0.7, 1.7, -5.2), 6);
    case 'silence': return fo(b(0, 1.65, -7.9), 10);
    case 'verdict': return fo(b(2.2, 1.8, -3.6), 2.5);
    case 'docs': return f < 1155 ? fo(ch(0.62, 1.0, -0.66), 8) : fo(ch(-0.3, 1.8, -2.4), 6);
    case 'robes': return fo(b(0.2, 1.4, -7.9), 7);
    case 'hand': case 'shadows': return fo(ch(-0.15, 1.04, -0.27), 12);
    case 'backlash': return fo(ch(0, 1.9, 2.0), f < 1428 ? 10 : 5);
    case 'prison': return f < 1505 ? { focus: 10, cinf: 0 } : fo(pr(0, 1.7, -21.8), 9);
    case 'empty': return fo(b(0, 1.2, -8), 5);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f), W = {};
  switch (S.id) {
    case 'grave': W.lid = E.easeOut(ramp(f, 594, 610)); break;
    case 'docs': W.strike = E.easeOut(ramp(f, 1137, 1149)); break;
    case 'hand': W.hand = true; W.strike = 1; break;
    case 'shadows': W.hand = true; W.strike = 1; W.shadows = 0.85 * ramp(f, 1293, 1303); W.glowMul = f < 1296 ? 0.3 : 1; break;
    case 'enemies': case 'successor': case 'backlash': case 'dress': W.strike = 0; break;
    case 'tableau': W.banner = E.easeOut(ramp(f, 1598, 1622)); break;
    case 'empty': W.banner = 1; W.throneBeam = true; break;
    case 'tiber': {
      const rel = 1350;
      if (f < rel) { const bobY = 0.04 * Math.sin(f * 0.5), sw = f > 1332 ? Math.sin((f - 1332) * 0.5) * 0.4 * ramp(f, 1332, 1340) : 0; W.bundle = { pos: [0, 1.0 + bobY, 13.6 + sw * 0.6], rx: sw * 0.3 }; }
      else { const t = ramp(f, rel, 1362), x = 0.6 * Math.max(0, f - 1362) / 30; W.bundle = { pos: [x, t < 1 ? lerp(1.0, -0.2, t) + Math.sin(t * Math.PI) * 1.0 : -0.62 + 0.03 * Math.sin(f * 0.2), lerp(13.6, 8.5, E.easeOut(t))], rx: t * 0.6, ry: 0.2 * Math.sin(f * 0.05) }; }
      break; }
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const SEAT = -0.27; // card y offset for someone seated behind a seat front
const CORPSE = b(0, SEAT, -7.95);
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], id = S.id;
  const tint = { trial: '#ffe6cc', chamberDim: '#ffe0c4', night: '#c8d4ff', prison: '#e0d4c8', sunset: '#ffe0c8', empty: '#d8c8b8' }[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  // the corpse never moves on its own: no blink, no breathing, no sway
  const corpse = (o, pos, ex = {}, who = 'corpse') => out.push(R(T, who, { seed: 7, expr: 'dead', L: 'hang', R: 'hang', ...o }, pos, { tint, ...ex }));
  const bench = (list, look = 0, expr = 'stern') => list.forEach(([w, s, x, z, e], i) => A(w, s, { expr: e || expr, L: 'hang', R: 'hang', look }, b(x, SEAT - 0.05, z)));
  const CLERGY_L = [['cardinal1', 21, -2.5, -2.0], ['bishop', 22, -2.5, 0.2], ['cardinal2', 23, -2.5, 2.4], ['monk1', 24, -2.5, 4.6]];
  const CLERGY_R = [['cardinal2', 25, 2.5, -1.6], ['monk2', 26, 2.5, 0.6], ['cardinal1', 27, 2.5, 2.8], ['bishop', 28, 2.5, 5.0]];
  switch (id) {
    case 'trial': { const slam = f >= 112 && f < 126; corpse({}, CORPSE);
      A('stephen', 11, { expr: f < 105 ? 'yell' : 'angry', L: 'point', R: 'staff', raise: f < 112 ? q(ramp(f, 96, 110), 2) : 0, facing: 0.3 }, b(-0.95, 0, -5.6));
      A('deacon', 12, { expr: 'nervous', L: 'hang', R: 'hang', sweat: true, look: -0.4 }, b(1.1, 0, -7.1));
      bench(CLERGY_L, 0.4, 'shock'); bench(CLERGY_R, -0.4, 'shock'); break; }
    case 'rome': {
      [['cardinal1', 31, -2.6, -2.2, 'angry', 'point', 'fist'], ['cardinal2', 32, -1.6, -1.6, 'yell', 'fist', 'hang'], ['monk1', 33, -3.4, -1.2, 'stern', 'cross', 'cross']].forEach(([w, s, x, z, e, l, r]) => A(w, s, { expr: e, L: l, R: r, wv: f * 0.3, headTilt: 4 * Math.sin(f * 0.3 + s) }, rm(x, 0, z)));
      [['bishop', 34, 2.4, -2.0, 'angry', 'fist', 'point'], ['roman4', 35, 1.5, -1.5, 'yell', 'hang', 'fist'], ['monk2', 36, 3.3, -1.1, 'stern', 'cross', 'cross']].forEach(([w, s, x, z, e, l, r]) => A(w, s, { expr: e, L: l, R: r, headTilt: 4 * Math.sin(f * 0.3 + s) }, rm(x, 0, z)));
      [['monk1', 37, -9, 6, 1.6], ['roman1', 38, 9, 9, -1.8], ['roman3', 39, -10, 3, 1.4]].forEach(([w, s, x0, z, sp]) => { const k = walk(f, 149, Math.abs(sp)); A(w, s, { expr: 'focused', L: 'scroll', R: 'scroll', step: q(k.phase, 2) }, rm(x0 + Math.sign(sp) * k.dist, 0, z)); });
      [['roman2', 40, 6.5, 2.5], ['roman1', 41, -6.5, 1.8]].forEach(([w, s, x, z]) => A(w, s, { expr: 'curious', L: 'hang', R: 'hang', look: x > 0 ? -0.6 : 0.6 }, rm(x, 0, z))); break; }
    case 'enemies': {
      A('formosus', 41, { expr: f < 400 ? 'smile' : 'smile_closed', L: f < 380 ? 'present' : 'hang', R: 'hang', facing: 0.1 }, ch(0, 0, -1.75));
      [['cardinal1', 42, -1.9, 0.3, 'stern', 'cross', 'cross'], ['bishop', 43, -2.7, -0.4, 'angry', 'hip', 'point'], ['noble', 44, 1.9, 0.4, 'stern', 'cross', 'cross'], ['cardinal2', 45, 2.7, -0.3, 'scheme', 'chin', 'hang']].forEach(([w, s, x, z, e, l, r]) => A(w, s, { expr: e, L: l, R: r, look: x < 0 ? 0.5 : -0.5 }, ch(x, 0, z))); break; }
    case 'successor': { const turn = f > 500;
      A('stephen', 11, { expr: f < 470 ? 'scheme' : turn ? 'smirk' : 'stern', L: turn ? 'point' : 'hang', R: 'hang', look: turn ? 0.8 : 0, facing: turn ? 0.6 : 0 }, ch(0, 0, -3.55));
      A('monk1', 51, { expr: 'nervous', L: 'hang', R: 'hang', look: -0.5 }, ch(3.4, 0, 1.4)); A('monk2', 52, { expr: 'worried', L: 'cross', R: 'cross', look: -0.5 }, ch(4.1, 0, 2.3)); break; }
    case 'grave': { const open = f > 596;
      A('digger1', 61, { expr: 'focused', L: 'shovel', R: 'shovel', dig: q(open ? 0 : (Math.sin(f * 0.35) * 0.5 + 0.5), 2) }, gr(0.15, 0, 2.0));
      A('digger2', 62, { expr: open ? 'shock' : 'pained', L: open ? 'cheek' : 'shovel', R: open ? 'cheek' : 'shovel', dig: q(Math.sin(f * 0.35 + 1.5) * 0.5 + 0.5, 2) }, gr(-0.15, 0, -2.0));
      A('cardinal2', 63, { expr: 'nervous', L: 'cross', R: 'cross', sweat: true }, gr(-2.1, 0, 1.1)); A('monk1', 64, { expr: open ? 'scared' : 'worried', L: open ? 'cover' : 'hang', R: open ? 'cover' : 'hang' }, gr(-2.3, 0, -1.0));
      if (f > 598) corpse({}, gr(0, lerp(-1.75, 0.02, E.smooth(ramp(f, 600, 616))), 0.25), { blob: false }, 'corpseShroud'); break; }
    case 'dress': { const robed = f >= 630, hat = f >= 646;
      corpse({}, ch(-3.0, 0, -3.55), {}, robed ? (hat ? 'corpse' : 'corpseNoHat') : 'corpseShroud');
      A('monk1', 71, { expr: 'pained', L: 'hang', R: 'reach', lift: f > 638 ? 0.9 : 0.2, facing: 0.5, look: 0.6 }, ch(-3.9, 0, -3.2)); A('monk2', 72, { expr: 'nervous', L: 'reach', R: 'hang', lift: 0.3, facing: -0.5, look: -0.6, sweat: true }, ch(-2.1, 0, -3.2)); break; }
    case 'carry': { const z = lerp(12.5, 5.2, ramp(f, 657, 702)), bob = 0.03 * Math.abs(Math.sin(f * 0.5)), k = walk(f, 657, 1.4);
      corpse({}, b(0, 0.32 + bob, z - 0.1));
      A('monk1', 81, { expr: 'pained', L: 'hang', R: 'reach', lift: 0.3, step: q(k.phase, 2) }, b(-0.75, 0, z)); A('monk2', 82, { expr: 'nervous', L: 'reach', R: 'hang', lift: 0.3, step: q(k.phase + 0.5, 2) }, b(0.75, 0, z));
      CLERGY_L.concat(CLERGY_R).forEach(([w, s, x, zz]) => A(w, s, { expr: Math.abs(zz - z) < 3 ? 'shock' : 'stern', L: 'hang', R: 'hang', look: x < 0 ? 0.8 : -0.8, headTilt: x < 0 ? -6 : 6 }, b(x, SEAT - 0.05, zz))); break; }
    case 'throne': { const k = E.back(ramp(f, 756, 772), 1.1), y = f < 756 ? 0.3 : lerp(0.3, SEAT, k);
      corpse({}, b(0, y, -7.95));
      if (f < 790) { A('monk1', 81, { expr: 'pained', L: 'hang', R: 'reach', lift: 0.2 }, b(-0.85, 0, -7.4)); A('monk2', 82, { expr: 'nervous', L: 'reach', R: 'hang', lift: 0.2 }, b(0.85, 0, -7.4)); }
      A('stephen', 11, { expr: 'stern', L: 'hang', R: 'staff', facing: 0.3 }, b(-1.3, 0, -5.3));
      bench(CLERGY_L, 0.5, 'shock'); bench(CLERGY_R, -0.5, 'shock'); break; }
    case 'deacon': corpse({}, CORPSE);
      A('deacon', 12, { expr: f < 838 ? 'nervous' : 'worried', L: 'present', R: 'hang', sweat: true, look: f < 830 ? -0.6 : 0.2, facing: -0.3 }, b(1.3, 0, -7.2));
      A('stephen', 11, { expr: 'stern', L: 'cross', R: 'cross', look: 0.6 }, b(-1.6, 0, -5.0)); break;
    case 'accuse': corpse({}, CORPSE);
      A('stephen', 11, { expr: 'yell', L: 'point', R: f % 40 < 20 ? 'fist' : 'scroll', headTilt: 5 * Math.sin(f * 0.4) }, b(-0.7, 0, -5.2));
      bench(CLERGY_L.slice(0, 3), 0.3, 'stern'); bench(CLERGY_R.slice(0, 3), -0.3, 'stern'); break;
    case 'silence': corpse({}, CORPSE);
      A('stephen', 11, { expr: 'yell', L: 'point', R: 'fist', headTilt: 5 * Math.sin(f * 0.4) }, b(-1.55, 0, -9.2), { s: 0.95 });
      A('deacon', 12, { expr: 'nervous', L: 'hang', R: 'hang', look: Math.sin(f * 0.09) > 0 ? -0.8 : 0.8, sweat: true }, b(1.45, 0, -8.7)); break;
    case 'verdict': corpse({}, CORPSE);
      A('bishop', 91, { expr: f < 1105 ? 'stern' : 'yell', L: 'scroll', R: 'scroll' }, b(2.2, 0, -3.6));
      A('stephen', 11, { expr: 'smirk', L: 'hang', R: 'staff', facing: 0.3 }, b(-1.3, 0, -6.6));
      bench(CLERGY_L, 0.5, 'stern'); bench(CLERGY_R.slice(1), -0.3, 'stern'); break;
    case 'docs': A('cardinal1', 101, { expr: 'focused', L: 'hang', R: 'quill' }, ch(1.15, 0, -1.6)); A('monk2', 102, { expr: 'stern', L: 'clip', R: 'clip' }, ch(-1.3, 0, -1.6));
      A('stephen', 11, { expr: 'smirk', L: 'cross', R: 'cross' }, ch(-0.3, 0, -2.6)); break;
    case 'robes': { const off = f >= 1190; corpse({}, CORPSE, {}, off ? 'corpseBare' : 'corpse');
      A('monk1', 111, { expr: 'pained', L: 'hang', R: 'reach', lift: off ? 0.6 : 0.1, facing: 0.5 }, b(1.25, 0, -7.3));
      A('cardinal2', 112, { expr: 'shock', L: 'cover', R: 'cover' }, b(-1.4, 0, -6.4)); break; }
    case 'hand': A('cardinal1', 121, { expr: 'stern', L: 'hang', R: 'present', facing: -0.2 }, ch(0.95, 0, -1.55)); break;
    case 'shadows': break;
    case 'tiber': { if (f < 1352) { const sw = f > 1332 ? Math.sin((f - 1332) * 0.5) : 0;
        A('guard1', 131, { expr: 'pained', L: 'reach', R: 'hang', lift: q(0.3 + 0.3 * sw, 2), nohelmet: false }, tb(-1.05, 0, 13.6)); A('monk2', 132, { expr: 'nervous', L: 'hang', R: 'reach', lift: q(0.3 + 0.3 * sw, 2) }, tb(1.05, 0, 13.6)); }
      else { A('guard1', 131, { expr: 'worried', L: 'hang', R: 'hang', look: -0.3 }, tb(-1.05, 0, 13.6)); A('monk2', 132, { expr: 'shock', L: 'cheek', R: 'cheek' }, tb(1.05, 0, 13.6)); }
      break; }
    case 'backlash': { const scared = f >= 1428;
      A('stephen', 11, { expr: scared ? 'scared' : 'smirk', L: scared ? 'cheek' : 'hip', R: scared ? 'cheek' : 'staff', sweat: scared, look: scared ? 0.5 * Math.sin(f * 0.3) : 0 }, ch(0, 0, 2.0));
      [['cardinal1', 141, -1.5, 1.2, 'angry', 'point', 'fist'], ['cardinal2', 142, 1.5, 1.1, 'angry', 'fist', 'point'], ['guard1', 143, -2.6, 1.7, 'stern', 'hang', 'hang'], ['guard1', 144, 2.6, 1.8, 'stern', 'hang', 'hang'], ['bishop', 145, -0.6, -0.2, 'yell', 'point', 'hang'], ['monk2', 146, 0.8, -0.3, 'angry', 'fist', 'fist']]
        .forEach(([w, s, x, z, e, l, r]) => A(w, s, { expr: e, L: l, R: r, wv: f * 0.3, headTilt: 3 * Math.sin(f * 0.3 + s) }, ch(x, 0, z))); break; }
    case 'prison': {
      if (f < 1505) { const z = lerp(-4.5, -1.0, ramp(f, 1458, 1504)), k = walk(f, 1458, 1.0);
        A('stephenJail', 151, { expr: 'worried', L: 'cross', R: 'cross', step: q(k.phase, 2), headTilt: -6 }, pr(0, 0, z));
        A('guard1', 152, { expr: 'stern', L: 'hang', R: 'hang', step: q(k.phase + 0.5, 2) }, pr(-0.95, 0, z - 0.8)); A('guard1', 153, { expr: 'stern', L: 'hang', R: 'hang', step: q(k.phase, 2) }, pr(0.95, 0, z - 0.8));
        A('monk1', 154, { expr: 'stern', L: 'cross', R: 'cross', look: 0.6 }, pr(-1.3, 0, -1.4)); A('cardinal2', 155, { expr: 'stern', L: 'cross', R: 'cross', look: -0.6 }, pr(1.3, 0, -2.6)); }
      else A('stephenJail', 151, { expr: f < 1514 ? 'worried' : 'pained', L: 'hang', R: 'hang', headTilt: f < 1514 ? -4 : -10, blink: f > 1535 ? 1 : undefined }, pr(-0.1, 0, -21.8));
      break; }
    case 'tableau': corpse({}, CORPSE);
      A('stephen', 11, { expr: 'yell', L: 'point', R: 'staff' }, b(-1.25, 0, -5.4)); A('deacon', 12, { expr: 'nervous', L: 'present', R: 'hang', sweat: true }, b(1.35, 0, -7.0));
      bench(CLERGY_L, 0.4, 'stern'); bench(CLERGY_R, -0.4, 'stern'); break;
    case 'sunset': {
      [['cardinal1', 161, -1.4, -1.5, 'yell', 'point', 'fist'], ['bishop', 162, 0.2, -1.9, 'angry', 'fist', 'point'], ['cardinal2', 163, 1.6, -1.4, 'yell', 'point', 'hang']].forEach(([w, s, x, z, e, l, r]) => A(w, s, { expr: e, L: l, R: r, headTilt: 5 * Math.sin(f * 0.35 + s) }, rm(x, 0, z)));
      [['roman1', 164, -9, 4.5, 0.7, 'dazed'], ['roman2', 165, 8, 5.5, -0.6, 'pained'], ['roman3', 166, -7, 7.5, 0.5, 'dazed']].forEach(([w, s, x0, z, sp, e]) => { const k = walk(f, 1640, Math.abs(sp)); A(w, s, { expr: e, L: 'hang', R: 'hang', step: q(k.phase, 2), headTilt: -8 }, rm(x0 + Math.sign(sp) * k.dist, 0, z)); }); break; }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const fly = (p, t) => { const g = p.g; g.save(); g.fillStyle = '#1a1a1e'; g.beginPath(); g.ellipse(300, 500, 26, 18, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(220,235,255,.8)'; g.strokeStyle = '#1a1a1e'; g.lineWidth = 4;
  const w = 0.4 + 0.6 * Math.abs(Math.sin(t * 40)); for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 22, 476, 22, 34 * w, s * 0.6, 0, 7); g.fill(); g.stroke(); } g.restore(); };
const robe = (p) => { p.poly([[230, 330], [370, 330], [440, 860], [160, 860]], '#f4f0e6', 10); p.band([[300, 340], [300, 840]], '#f8f6f0', 26, 6); p.band([[240, 360], [300, 440], [360, 360]], '#f8f6f0', 22, 6); p.poly([[160, 860], [440, 860], [420, 900], [180, 900]], '#c9a040', 8); };
const knife = (p) => { p.poly([[300, 300], [322, 360], [322, 560], [278, 560], [278, 360]], '#cfd6de', 6); p.poly([[250, 560], [350, 560], [350, 590], [250, 590]], '#d9a845', 6); p.poly([[284, 590], [316, 590], [316, 700], [284, 700]], '#6a4428', 6); };
const angry = (p) => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; p.band([[300 + Math.cos(a) * 20, 500 + Math.sin(a) * 20], [300 + Math.cos(a) * 70, 500 + Math.sin(a) * 70]], '#e02a2a', 22, 0, 'round'); } };
const cricket = (p, t) => { const g = p.g; g.save(); g.fillStyle = '#4a6a2a'; g.beginPath(); g.ellipse(300, 520, 60, 26, 0, 0, 7); g.fill(); g.strokeStyle = '#2a3a1a'; g.lineWidth = 6; g.stroke(); g.beginPath(); g.arc(250, 512, 20, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(250, 495); g.lineTo(200, 430 - 10 * Math.sin(t * 30)); g.moveTo(258, 494); g.lineTo(230, 420); g.moveTo(330, 530); g.lineTo(380, 470 + 10 * Math.sin(t * 40)); g.lineTo(400, 545); g.stroke(); g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], id = S.id;
  const burst = (a, n, pos, s, col = '#fff3b0', key = 'b') => { if (f >= a && f < a + n) { const t = q((f - a) / n, 2); out.push(FX(key + a + t, (p) => T.fxBurst(p, t, col), pos, s)); } };
  if (id === 'trial') { burst(118, 14, b(-0.3, 0.0, -5.5), 0.9); if (f < 105) out.push(FX('ang', angry, b(-1.35, 2.35, -5.5), 0.3)); }
  if (id === 'grave') { if (f < 594) for (let i = 0; i < 2; i++) { const t = q(((f * 0.035) + i / 2) % 1, 2); out.push(FX('dirt' + i + t, (p) => T.fxDust(p, t, '#5a4030'), gr(i ? -0.5 : 0.5, 0.3 + t * 0.5, i ? -1.6 : 1.6), 0.3)); }
    burst(598, 14, gr(0.1, 0.1, 0), 0.6, '#c8d4ff'); }
  if (id === 'dress') { burst(629, 12, ch(-3.0, 0.9, -3.3), 1.3); burst(645, 10, ch(-3.0, 2.3, -3.3), 0.7); }
  if (id === 'throne') burst(767, 10, b(0, 0.6, -7.6), 0.9);
  if (id === 'silence') { const a = f * 0.09; out.push(FX('fly' + q(f % 6, 0), (p) => fly(p, f / 30), b(Math.cos(a) * 0.32, 2.05 + 0.1 * Math.sin(a * 2), -7.85 + Math.sin(a) * 0.25), 0.12, { order: 7 }));
    if (f > 990) out.push(FX('cr' + (f % 4), (p) => cricket(p, f / 30), b(0.75, 0.0, -6.9), 0.22)); }
  if (id === 'verdict') burst(1109, 14, b(2.2, 2.0, -3.5), 0.9);
  if (id === 'robes') { const t = ramp(f, 1186, 1200); if (f >= 1186) out.push(FX('robe' + q(t, 2), robe, b(lerp(0.05, 1.9, E.easeOut(t)), lerp(0.0, 0.25, t), -7.6), 0.9 * (1 - 0.3 * t), { roll: -0.6 * t, order: 4 })); burst(1188, 10, b(0, 1.5, -7.6), 0.8); }
  if (id === 'hand') out.push(FX('knife', knife, ch(1.32, 1.35, -1.25), 0.3, { roll: -0.3 }));
  if (id === 'tiber') { burst(1360, 16, tb(0.2, -0.6, 8.6), 1.6, '#cfe6ff', 's'); if (f >= 1360 && f < 1385) { const t = q((f - 1360) / 25, 2); out.push(FX('sp' + t, (p) => T.fxDust(p, t, '#eef6ff'), tb(0.2, -0.4, 8.6), 0.9)); } }
  if (id === 'backlash' && f >= 1428) burst(1429, 10, ch(0, 2.3, 2.1), 0.9, '#ff8a8a');
  return out;
};
