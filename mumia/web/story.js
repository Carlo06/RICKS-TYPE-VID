// Shot plan for "Corpse Medicine" — timed to voice.mp3 (1.2x, 63.97 s, 30 fps, 1919 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { SHOP, SQ, PAL, EG, LAB, HOME } from './places.js';
export const FPS = 30, TOTAL = 1919, DECK = 0;
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const pa = (x, y, z) => add3(PAL, [x, y, z]), eg = (x, y, z) => add3(EG, [x, y, z]), lb = (x, y, z) => add3(LAB, [x, y, z]), hm = (x, y, z) => add3(HOME, [x, y, z]);

export const SHOTS = [
  { id: 'door', a: 0, b: 123, light: 'shop' },
  { id: 'jar', a: 124, b: 224, light: 'shop' },
  { id: 'horror', a: 225, b: 268, light: 'spooky' },
  { id: 'real', a: 269, b: 412, light: 'town' },
  { id: 'why', a: 413, b: 478, light: 'shop' },
  { id: 'theories', a: 479, b: 688, light: 'study' },
  { id: 'blood', a: 689, b: 751, light: 'shop' },
  { id: 'skull', a: 752, b: 865, light: 'study' },
  { id: 'mumiaJar', a: 866, b: 950, light: 'shop' },
  { id: 'egypt', a: 951, b: 1068, light: 'desert' },
  { id: 'strangest', a: 1069, b: 1218, light: 'palace' },
  { id: 'blood2', a: 1219, b: 1295, light: 'town2' },
  { id: 'epilepsy', a: 1296, b: 1393, light: 'study' },
  { id: 'evidence', a: 1394, b: 1489, light: 'lab' },
  { id: 'critics', a: 1490, b: 1600, light: 'overcast' },
  { id: 'changed', a: 1601, b: 1689, light: 'dim' },
  { id: 'bitter', a: 1690, b: 1767, light: 'shop' },
  { id: 'remember', a: 1768, b: 1859, light: 'candle' },
  { id: 'swallow', a: 1860, b: 1918, light: 'shop' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
export const LIGHTS = {
  shop: { az: 10, el: 35, sky: '#ffe2b8', ground: '#7a5a3a', hemi: 1.5, sun: '#ffe0b0', sunI: 1.2, fog: '#3a2a20', fogNear: 30, fogFar: 300, skyTop: '#4a80c8', skyHor: '#c8dcf0', sat: 1.12, gain: '#fff4e4', vig: 0.28, shadowExt: 8, clouds: false },
  study: { az: 10, el: 35, sky: '#ffd8a0', ground: '#6a4a30', hemi: 1.35, sun: '#ffc890', sunI: 1.1, fog: '#2a1a14', fogNear: 30, fogFar: 300, skyTop: '#3a3060', skyHor: '#806080', sat: 1.12, gain: '#fff0dc', vig: 0.34, shadowExt: 8, clouds: false, candleGlow: 0.9 },
  spooky: { night: true, az: 10, el: 30, sky: '#7a5ab0', ground: '#1a1030', hemi: 0.9, sun: '#b090ff', sunI: 1.4, fog: '#1a1030', fogNear: 20, fogFar: 200, skyTop: '#0a0620', skyHor: '#3a2060', sat: 1.1, gain: '#e0d0ff', vig: 0.45, shadowExt: 8, clouds: false, candleGlow: 1.0 },
  town: { az: 140, el: 42, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 80, fogFar: 700, skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.12, vig: 0.18, shadowExt: 30, candles: false },
  town2: { az: 230, el: 30, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#ffe6c8', sunI: 2.5, fog: '#cadcf0', fogNear: 80, fogFar: 700, skyTop: '#4a86d4', skyHor: '#d2e2f2', sat: 1.12, vig: 0.2, shadowExt: 14, candles: false },
  overcast: { az: 160, el: 40, sky: '#c8ccd8', ground: '#7a746a', hemi: 1.35, sun: '#f2eee8', sunI: 1.4, fog: '#c4c8d2', fogNear: 60, fogFar: 600, skyTop: '#8a98b4', skyHor: '#d0d4de', sat: 1.0, vig: 0.24, shadowExt: 16, candles: false },
  desert: { az: 60, el: 50, sky: '#f2dcb0', ground: '#c8a060', hemi: 1.2, sun: '#fff0d0', sunI: 2.9, fog: '#f2dcb8', fogNear: 120, fogFar: 1100, skyTop: '#3a8ae0', skyHor: '#f8e4c0', sunDisc: '#fffbe8', sunSize: 0.004, sat: 1.15, vig: 0.18, shadowExt: 14, candles: false },
  palace: { az: 20, el: 40, sky: '#ffe0b0', ground: '#6a3a2a', hemi: 1.45, sun: '#ffe4b8', sunI: 1.4, fog: '#3a1a14', fogNear: 40, fogFar: 300, skyTop: '#3a3060', skyHor: '#806080', sat: 1.15, gain: '#fff2e0', vig: 0.28, shadowExt: 10, clouds: false },
  candle: { az: 20, el: 30, sky: '#ffb070', ground: '#2a1410', hemi: 0.95, sun: '#ffb070', sunI: 1.4, fog: '#1a0c08', fogNear: 20, fogFar: 120, skyTop: '#1a0c08', skyHor: '#1a0c08', sat: 1.15, gain: '#ffe8d0', vig: 0.5, shadowExt: 8, clouds: false, candleGlow: 1.0 },
  lab: { az: 80, el: 60, sky: '#e8f2ff', ground: '#8a96a8', hemi: 1.5, sun: '#f4f8ff', sunI: 1.4, fog: '#dfe8f2', fogNear: 60, fogFar: 300, skyTop: '#dfe8f2', skyHor: '#dfe8f2', sat: 1.05, gain: '#f4f8ff', vig: 0.16, shadowExt: 10, clouds: false, candles: false },
  dim: { az: 10, el: 35, sky: '#c8b090', ground: '#4a3a2a', hemi: 1.2, sun: '#d8c0a0', sunI: 0.9, fog: '#2a1a14', fogNear: 30, fogFar: 300, skyTop: '#3a3060', skyHor: '#806080', sat: 0.8, gain: '#e8e0d4', vig: 0.4, shadowExt: 8, clouds: false, candleGlow: 0.4 },
  home: { az: 120, el: 45, sky: '#e8f0ff', ground: '#a89070', hemi: 1.45, sun: '#fff4e0', sunI: 1.6, fog: '#e0e8f0', fogNear: 60, fogFar: 300, skyTop: '#e0e8f0', skyHor: '#e0e8f0', sat: 1.12, vig: 0.18, shadowExt: 8, clouds: false, candles: false },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'horror') { const fl = (f > 236 && f < 240) || (f > 246 && f < 249); L.gain = fl ? '#ffffff' : L.gain; L.hemi = fl ? 2.4 : L.hemi; }
  if (S.id === 'changed') { const k = ramp(f, 1610, 1689); L.hemi = lerp(1.3, 0.7, k); L.candleGlow = lerp(0.6, 0.05, k); }
  return L;
};

// ---------- cameras ----------
const C = {
  door: [{ f: 0, pos: [1.3, 1.55, 0.05], look: [1.3, 1.58, -1.2], fov: 36 }, { f: 46, pos: [1.3, 1.56, -0.15], look: [1.3, 1.6, -1.2], fov: 34 }, { f: 123, pos: [0.3, 1.65, 2.6], look: [0.7, 1.5, -1.2], fov: 50 }],
  jar: [{ f: 124, pos: [0.85, 1.6, 1.1], look: [1.0, 1.55, -1.5], fov: 46 }, { f: 224, pos: [1.05, 1.55, 0.5], look: [1.15, 1.55, -1.4], fov: 42 }],
  horror: [{ f: 225, pos: [2.6, 1.5, 3.0], look: [0.6, 1.6, -1.5], fov: 54 }, { f: 268, pos: [2.4, 1.45, 2.6], look: [0.6, 1.7, -1.5], fov: 50, roll: -4 }],
  real: [{ f: 269, pos: [2.2, 1.7, 12.5], look: [0.3, 2.6, 4.6], fov: 50 }, { f: 412, pos: [4, 9, 24], look: [0, 3.5, 8], fov: 54, path: [[3, 4, 18]] }],
  why: [{ f: 413, pos: [-0.4, 1.6, 3.0], look: [-0.2, 1.7, 0], fov: 42 }, { f: 478, pos: [-0.3, 1.6, 2.6], look: [-0.2, 1.7, 0], fov: 40 }],
  theories: [{ f: 479, pos: [-0.3, 1.75, 2.4], look: [-3.4, 1.8, -1.2], fov: 52 }, { f: 570, pos: [-0.5, 1.75, 2.1], look: [-3.5, 1.85, -1.2], fov: 50 }, { f: 688, pos: [-0.4, 1.7, 2.8], look: [-3.0, 1.6, -0.6], fov: 52 }],
  blood: [{ f: 689, pos: [0.4, 1.5, 2.4], look: [0.2, 1.6, -0.2], fov: 44 }, { f: 751, pos: [0.4, 1.4, 2.1], look: [0.2, 1.7, -0.2], fov: 42 }],
  skull: [{ f: 752, pos: [-0.2, 1.75, 0.7], look: [0.0, 1.3, -1.25], fov: 46 }, { f: 805, pos: [-0.1, 1.7, 0.4], look: [0.0, 1.3, -1.25], fov: 44 }, { f: 865, pos: [0.6, 1.7, 1.6], look: [0.3, 1.6, -1.4], fov: 46 }],
  mumiaJar: [{ f: 866, pos: [1.3, 1.6, 1.2], look: [1.3, 1.3, -1.2], fov: 44 }, { f: 950, pos: [1.3, 1.42, 0.0], look: [1.3, 1.36, -1.2], fov: 32, ease: 'easeIn' }],
  egypt: [{ f: 951, pos: eg(2, 3, 9), look: eg(0, 4, -40), fov: 52 }, { f: 1068, pos: eg(1, 1.6, 2.8), look: eg(-1.0, 1.0, -1.8), fov: 48, path: [eg(2, 2.2, 6)] }],
  strangest: [{ f: 1069, pos: pa(0, 1.7, 4.2), look: pa(0, 1.7, -1.4), fov: 50 }, { f: 1150, pos: pa(-0.6, 1.6, 3.6), look: pa(-0.6, 1.6, -1.4), fov: 46 }, { f: 1218, pos: pa(0.4, 1.6, 3.4), look: pa(0.4, 1.6, -1.4), fov: 44 }],
  blood2: [{ f: 1219, pos: [1, 1.5, 24], look: [0.4, 1.7, 18], fov: 46 }, { f: 1295, pos: [1, 1.4, 23.2], look: [0.4, 1.9, 18], fov: 48 }],
  epilepsy: [{ f: 1296, pos: [-1.0, 1.6, 1.8], look: [-2.6, 1.6, -1.0], fov: 46 }, { f: 1393, pos: [-1.3, 1.55, 1.3], look: [-2.6, 1.6, -1.0], fov: 42 }],
  evidence: [{ f: 1394, pos: lb(0.4, 1.7, 2.6), look: lb(-0.4, 1.5, -2.0), fov: 48 }, { f: 1489, pos: lb(0.6, 1.6, 1.9), look: lb(0.2, 1.4, -2.2), fov: 44 }],
  critics: [{ f: 1490, pos: [0.4, 1.6, 14.2], look: [0.4, 1.9, 6], fov: 52 }, { f: 1600, pos: [0.8, 1.5, 13.4], look: [0.6, 1.9, 6], fov: 50 }],
  changed: [{ f: 1601, pos: [1.0, 1.75, -1.2], look: [1.3, 1.55, -3.7], fov: 44 }, { f: 1689, pos: [1.2, 1.7, -2.0], look: [1.3, 1.6, -3.7], fov: 40 }],
  bitter: [{ f: 1690, pos: [0.95, 1.6, 2.1], look: [0.9, 1.55, -0.9], fov: 46 }, { f: 1767, pos: [0.95, 1.6, 1.6], look: [0.9, 1.6, -0.9], fov: 44 }],
  remember: [{ f: 1768, pos: [0.85, 1.65, 0.9], look: [0.95, 1.55, -1.6], fov: 46 }, { f: 1859, pos: [0.95, 1.6, 0.4], look: [1.0, 1.55, -1.6], fov: 42, roll: 3 }],
  swallow: [{ f: 1860, pos: [0.95, 1.6, 2.0], look: [0.9, 1.55, -0.9], fov: 46 }, { f: 1918, pos: [1.0, 1.6, 1.4], look: [0.95, 1.6, -0.9], fov: 42, ease: 'easeOut' }],
};
const KICKS = [{ f: 183, a: 0.03 }, { f: 237, a: 0.05 }, { f: 1268, a: 0.03 }, { f: 1423, a: 0.03 }, { f: 1768, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f), c = camFromKeys(C[S.id], f, { kicks: KICKS });
  let fl = 0;
  const flashAt = (a, n, k) => { if (f >= a && f < a + n) fl = Math.max(fl, k * (1 - (f - a) / n)); };
  flashAt(237, 3, 0.7); flashAt(247, 2, 0.5); flashAt(951, 6, 0.5); flashAt(1394, 5, 0.5); 
  c.flash = fl;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f);
  const fo = (p, k = 8) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'door': return f < 50 ? fo([1.3, 1.45, -1.2], 10) : { focus: 10, cinf: 0 };
    case 'jar': return fo([1.1, 1.5, -1.5], 8);
    case 'mumiaJar': return fo([1.3, 1.35, -1.2], 12);
    case 'why': return fo([-0.2, 1.7, -0.3]);
    case 'theories': return fo([-3.2, 1.6, -1.2], 6);
    case 'blood': return fo([0.2, 1.6, -0.2]);
    case 'skull': return f < 840 ? fo([0, 1.2, -1.2], 10) : fo([0.3, 1.5, -1.4], 7);
    case 'strangest': return fo(pa(0, 1.6, -0.6), 7);
    case 'blood2': return fo([0.4, 1.7, 18.6], 7);
    case 'epilepsy': return fo([-2.6, 1.6, -0.6], 7);
    case 'evidence': return fo(lb(-0.2, 1.4, -1.4), 7);
    case 'changed': return fo([1.3, 1.6, -3.6], 10);
    case 'bitter': case 'swallow': return fo([0.6, 1.6, -0.3], 8);
    case 'remember': return fo([1.3, 1.45, -1.2], 10);
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
// mini mummy popping out of the MUMIA jar: rise = how far its head top is above the rim (m)
const MUM_S = 0.3, MUM_TOP = 1.62, MUM_H = 0.56, MUM_FEET = MUM_TOP - MUM_H;
const mumRise = (f) => {
  if (f < 60) return f < 14 ? -1 : f < 46 ? 0.17 * E.back(ramp(f, 14, 22), 1.6) : 0.17 * (1 - E.easeIn(ramp(f, 46, 52))) - (f >= 52 ? 1 : 0);
  if (f >= 183 && f <= 268) return 0.42 * E.back(ramp(f, 183, 192), 1.4);
  if (f >= 1893) return 0.42 * E.back(ramp(f, 1893, 1902), 1.4);
  return -1;
};
export const worldAt = (f) => {
  const S = shotAt(f), id = S.id, lt = f - S.a;
  const W = {};
  const COUNTER_JAR = [1.3, 1.08, -1.2];
  switch (id) {
    case 'door': { const rat = f < 15 ? Math.sin(f * 2.1) : 0, r = mumRise(f); W.jar = { pos: COUNTER_JAR, turn: 0, wob: 0.03 * rat, lid: { y: Math.max(0.012 * Math.abs(rat), 0.6 * r), rz: 0.08 * rat + (r > 0.02 ? 0.35 : 0) } }; break; }
    case 'jar': case 'horror': { const r = mumRise(f); W.jar = { pos: COUNTER_JAR, turn: 0, lid: { y: r > 0 ? 0.35 * r : 0, x: r > 0 ? 0.25 * r : 0, rz: r > 0.02 ? 0.6 : 0 } }; break; }
    case 'why': case 'blood': case 'bitter': W.jar = { pos: COUNTER_JAR, turn: 0.15 }; break;
    case 'remember': { const k = E.smooth(ramp(f, 1772, 1790)); W.jar = { pos: COUNTER_JAR, turn: 0.15, lid: { y: 0.14 * Math.sin(Math.PI * k) - 0.545 * E.easeIn(k), x: k * 0.42, rz: 0 } }; break; }
    case 'swallow': { const r = mumRise(f); W.jar = { pos: COUNTER_JAR, turn: 0.15, lid: { x: 0.42, y: -0.545 } }; break; }
    case 'strangest': W.labJar = pa(-0.25, 0.99, -1.8); break;
    case 'mumiaJar': W.jar = { pos: COUNTER_JAR, turn: 0.15 * Math.sin(f * 0.05) }; break;
    case 'skull': { const k = ramp(f, 765, 840); W.mortar = { pos: [0, 1.08, -1.25], grind: f * 0.5, powder: k }; W.skull = k < 0.98 ? { pos: [0, 1.08 + 0.22 - k * 0.3, -1.25], s: lerp(1.4, 0.05, E.easeIn(k)), rx: Math.sin(f * 0.5) * 0.2 * (1 - k), ry: Math.cos(f * 0.5) * 0.3 } : null; W.jar = { pos: COUNTER_JAR, turn: Math.PI }; break; }
    case 'egypt': W.lid = E.easeOut(ramp(f, 1015, 1040)); break;
    case 'evidence': W.labJar = lb(0.2, 0.98, -2.1); break;
    case 'changed': W.jar = { pos: [1.3, 1.74, -3.62], turn: 0.1 }; break;
    case 'epilepsy': W.jar = { pos: [-2.0, 1.08, -1.25], turn: -0.6 }; break;
  }
  return W;
};

// ---------- actors (2D cards) ----------
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], lt = f - S.a;
  const tint = { spooky: '#c8b0ff', candle: '#ffd0a8', dim: '#d8d0c8', study: '#ffeedd', overcast: '#eef0f4' }[S.light] || '#ffffff';
  const A = (who, seed, o, pos, ex = {}) => out.push(R(T, who, life(f, seed, o), pos, { tint, ...ex }));
  const APO = [0.4, 0, -2.2];
  const mini = (f) => { return; const r = mumRise(f); if (r < -0.05) return; const big = r > 0.25;
    A('mummy', 41, { expr: big ? 'grin' : 'dazed', L: big ? 'up' : 'hang', R: big ? 'wave' : 'hang', wv: f * 0.5, look: big ? 0 : 0.6 * Math.sin(f * 0.25) }, [1.3, MUM_FEET + r, -1.2], { s: MUM_S, blob: false, shadow: false }); };
  switch (S.id) {
    case 'door': mini(f); if (f > 50) { A('apoth', 11, { expr: f < 90 ? 'smile' : 'grin', L: 'hang', R: f > 75 ? 'wave' : 'hang', wv: f * 0.35, facing: -0.2 }, APO);
      A('customer', 13, { expr: f < 95 ? 'curious' : 'nervous', L: 'hang', R: 'hang', look: 0.5 }, [-0.15, 0, 0.6]); } break;
    case 'jar': mini(f); A('apoth', 11, { expr: f < 183 ? 'grin' : 'laugh', L: 'present', R: f > 190 ? 'up' : 'hang', facing: 0.3, look: 0.4 }, [0.55, 0, -2.1]); break;
    case 'horror': mini(f); A('apoth', 11, { expr: 'grin', L: 'up', R: 'up', headTilt: -6 }, [0.4, 0, -2.2]);
      A('customer', 13, { expr: f < 236 ? 'scared' : 'shock', L: 'cheek', R: 'cheek', sweat: true }, [1.6, 0, 0.6]); break;
    case 'real': { A('apoth', 11, { expr: 'grin', L: 'present', R: 'wave', wv: f * 0.3 }, [1.0, 0, 5.0]);
      [['customer', 13, -0.1, 6.0, 'vial'], ['lady', 21, 0.35, 7.1, 'hang'], ['noble', 22, -0.2, 8.2, 'thumb'], ['oldman', 51, 0.3, 9.3, 'hang']].forEach(([w, s, x, z, r], i) => A(w, s, { expr: i === 0 ? 'grin' : 'smile', L: 'hang', R: r, look: -0.3, headTilt: 3 * Math.sin((f + i * 11) * 0.12) }, [x, 0.03 * Math.abs(Math.sin((f + i * 7) * 0.25)), z]));
      [['lady', 23, -5, 15, 0.9], ['critic3', 24, 6, 17, -0.8]].forEach(([w, s, x0, z, sp]) => { const k = walk(f, 269, Math.abs(sp)); A(w, s, { expr: 'smile', L: 'hang', R: 'hang', step: q(k.phase, 2) }, [x0 + Math.sign(sp) * k.dist, 0, z]); }); break; }
    case 'why': A('customer', 13, { expr: 'dazed', L: 'hang', R: 'temple', swirl: q((f * 0.35) % 6.28, 1), look: 0.3 }, [-0.2, 0, -0.3]); break;
    case 'theories': { const pt = f > 571; A('doctor', 31, { expr: f < 545 ? 'focused' : 'stern', L: 'hang', R: pt ? 'point' : 'chin', facing: -0.5, look: -0.5, flip: true }, [-3.7, 0, -1.2]);
      A('patient', 12, { expr: f < 620 ? 'curious' : 'amazed', L: 'hang', R: 'hang', look: -0.3, blush: f > 640 }, [-1.8, 0, 0.3]); break; }
    case 'blood': { const drink = f < 718; A('patient', 12, { expr: drink ? 'relief' : 'grin', L: drink ? 'hang' : 'up', R: drink ? 'vial' : 'up', blush: !drink }, [0.2, drink ? 0 : 0.08 * Math.abs(Math.sin((f - 718) * 0.4)), -0.2]); break; }
    case 'skull': A('apoth', 11, { expr: 'focused', L: 'grind', R: 'grind', grind: q((f * 0.5) % 6.28, 1) }, [0, 0, -2.0]);
      if (f > 800) A('doctor', 31, { expr: 'stern', L: 'hang', R: 'quill', facing: -0.3 }, [1.5, 0, -0.8]); break;
    case 'mumiaJar': A('apoth', 11, { expr: 'grin', L: 'present', R: 'thumb', facing: 0.3 }, [0.4, 0, -2.2]); break;
    case 'egypt': if (f > 1036) { const k = E.back(ramp(f, 1036, 1050)); A('mummy', 41, { expr: f < 1050 ? 'dazed' : 'smile', L: 'hang', R: 'wave', wv: f * 0.4 }, eg(-1.2 + 0.25, -1.6 + k * 1.05, -1.75), { blob: false }); } break;
    case 'strangest': {
      const dk = f > 1170;
      A('noble', 22, { expr: dk ? 'lick' : 'relief', L: 'hip', R: 'cup', cupFill: true, facing: 0.2, look: 0.2 }, pa(-0.7, 0, -0.6));
      A('lady', 21, { expr: dk ? 'smile_closed' : 'smile', L: 'cup', R: 'hang', cupFill: true, facing: -0.2 }, pa(0.8, 0, -0.9));
      A('doctor', 31, { expr: 'smile_closed', L: 'present', R: 'hang', headTilt: f > 1126 && f < 1160 ? 12 : 3, tilt: f > 1126 && f < 1160 ? -8 : 0 }, pa(2.0, 0, -0.2)); break; }
    case 'blood2': { const go = f > 1262; A('oldman', 51, { expr: go ? 'grin' : 'relief', L: go ? 'up' : 'hang', R: go ? 'up' : 'vial', blush: go }, [0.4, go ? 0.22 * Math.abs(Math.sin((f - 1262) * 0.3)) : 0, 18.6]); break; }
    case 'epilepsy': A('doctor', 31, { expr: 'stern', L: 'hang', R: 'present', facing: 0.4, look: 0.4 }, [-3.2, 0, -1.4]);
      A('patient', 12, { expr: f < 1345 ? 'nervous' : 'pained', L: 'hang', R: 'spoon', spoonCol: '#ece6da', look: -0.3 }, [-2.0, 0, -0.5]); break;
    case 'evidence': { const shake = f > 1420; A('scientist', 61, { expr: shake ? 'stern' : 'focused', L: 'hip', R: shake ? 'point' : 'chin', headTilt: shake ? 7 * Math.sin(f * 0.5) : 0, facing: -0.3 }, lb(-0.45, 0, -1.0)); break; }
    case 'critics': { [['critic1', 71, -1.2, 7.0, 'point', 'fist', 'angry'], ['critic2', 72, 0.2, 6.4, 'clip', 'clip', 'stern'], ['critic3', 73, 1.4, 7.2, 'fist', 'point', 'angry']].forEach(([w, s, x, z, l, r, e], i) => A(w, s, { expr: e, L: l, R: r, wv: f * 0.3, headTilt: 3 * Math.sin((f + i * 9) * 0.3) }, [x, 0, z]));
      A('apoth', 11, { expr: 'nervous', L: 'cross', R: 'cross', sweat: true }, [2.4, 0, 4.9]); break; }
    case 'changed': A('apoth', 11, { expr: f < 1640 ? 'worried' : 'pained', L: 'hang', R: 'hang', look: -0.5, facing: -0.3 }, [2.2, 0, -2.9]); break;
    case 'bitter': A('apoth', 11, { expr: 'smile', L: 'present', R: 'hang', facing: 0.3 }, [0.2, 0, -2.2]);
      A('customer', 13, { expr: f < 1736 ? 'stubborn' : 'yuck', L: 'hang', R: 'spoon', spoonCol: '#5a3a1a', headTilt: f < 1736 ? -4 : 8 }, [0.6, 0, -0.3]); break;
    case 'remember': A('apoth', 11, { expr: f < 1800 ? 'focused' : 'grin', R: 'hang', L: f > 1790 ? 'present' : 'hang', facing: 0.35, look: 0.5 }, [0.72, 0, -2.0]); break;
    case 'swallow': { const gulp = f >= 1880, pop = f >= 1893; mini(f);
      A('customer', 13, { expr: pop ? 'shock' : gulp ? 'yuck' : 'nervous', L: pop ? 'cheek' : 'hang', R: pop ? 'cheek' : 'spoon', spoonCol: '#efe6d0', sweat: pop, look: pop ? 0.5 : 0 }, [0.6, 0, -0.3]); break; }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const redX = (p) => { p.band([[170, 330], [430, 670]], '#e02a2a', 46, 10, 'round'); p.band([[430, 330], [170, 670]], '#e02a2a', 46, 10, 'round'); };
const web = (p) => { const g = p.g; g.save(); g.strokeStyle = '#f2f2f2'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); g.beginPath(); g.moveTo(300, 300); g.lineTo(300 + Math.cos(a) * 260, 300 - Math.sin(a) * 260); g.stroke(); }
  for (let k = 1; k <= 5; k++) { g.beginPath(); for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6), r = k * 50; const x = 300 + Math.cos(a) * r, y = 300 - Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } g.restore(); };
const yuck = (p, t) => { for (let i = 0; i < 3; i++) { const x0 = 170 + i * 130, pts = []; for (let k = 0; k <= 8; k++) pts.push([x0 + 22 * Math.sin(k * 1.4 + t * 6.28 + i), 640 - k * 40 - t * 30]); p.stroke(pts, 16, '#6ab04c'); } };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'jar' && f >= 183 && f < 199) { const t = q((f - 183) / 16, 2); out.push(FX('jb' + t, (p) => T.fxBurst(p, t, '#fff3b0'), [1.3, 1.25, -1.0], 0.8)); }
  if (S.id === 'swallow' && f >= 1893 && f < 1909) { const t = q((f - 1893) / 16, 2); out.push(FX('mb' + t, (p) => T.fxBurst(p, t, '#fff3b0'), [1.3, 1.25, -1.0], 0.8)); }
  if (S.id === 'door' && f < 15) { const t = q((f % 5) / 5, 2); out.push(FX('rt' + t, (p) => T.fxDust(p, t, '#e6dcc4'), [1.3, 1.62, -1.1], 0.1)); }
  for (const [a, b] of [[14, 50], [183, 215], [1893, 1918]]) if (f >= a && f < b) for (let i = 0; i < 2; i++) { const t = q(((f - a) / 16 + i / 2) % 1, 2); out.push(FX('bd' + i + t, (p) => T.fxDust(p, t, '#e6dcc4'), [1.3 + (i ? 0.07 : -0.05), 1.64 + t * 0.1, -1.1], 0.14)); }
  if ((S.id === 'bitter' && f >= 1738) || (S.id === 'swallow' && f >= 1880 && f < 1893)) out.push(FX('yk' + q((f % 12) / 12, 1), (p) => yuck(p, (f % 12) / 12), [1.05, 1.7, -0.2], 0.45));
  if (S.id === 'mumiaJar') for (let i = 0; i < 4; i++) { const t = q(((f * 0.025) + i / 4) % 1, 2); out.push(FX('ms' + t, (p) => T.fxStars(p, t), [0.9 + i * 0.28, 1.2 + (i % 2) * 0.2, -1.0], 0.35)); }
  if (S.id === 'theories' && f > 571) for (let i = 0; i < 5; i++) { const t = ((f - 571) * 0.02 + i / 5) % 1; out.push(FX('tr' + q(t, 2), (p) => T.fxStars(p, q(t, 2)), [lerp(-4.6, -2.0, t), lerp(1.4, 0.6, t) + Math.sin(t * Math.PI) * 0.3, lerp(-1.6, -0.3, t)], 0.4)); }
  if (S.id === 'blood' && f >= 722 && f < 740) { const t = q((f - 722) / 18, 2); out.push(FX('bb' + t, (p) => T.fxBurst(p, t, '#ff8080'), [0.2, 0.6, -0.1], 1.4)); }
  if (S.id === 'skull' && f > 765 && f < 845) { const t = q(((f - 765) / 14) % 1, 2); out.push(FX('pf' + t, (p) => T.fxDust(p, t, '#f4eedc'), [0, 1.05, -1.15], 0.22)); }
  if (S.id === 'blood2' && f > 1262) for (let i = 0; i < 4; i++) { const t = q(((f * 0.03) + i / 4) % 1, 2); out.push(FX('bs' + t, (p) => T.fxStars(p, t), [-0.5 + i * 0.6, 1.8 + (i % 2) * 0.3, 18.4], 0.5)); }
  if (S.id === 'evidence' && f >= 1423) { const k = q(E.back(ramp(f, 1423, 1433), 1.6), 2); out.push(FX('x', redX, lb(0.2, 0.75 + (1 - k) * 0.3, -1.9), 0.55 * Math.max(0.05, k), { order: 7 })); }
  if (S.id === 'changed') { out.push(FX('web', web, [1.05, 1.15, -3.45], 0.6)); for (let i = 0; i < 3; i++) { const t = ((f * 0.01) + i / 3) % 1; out.push(FX('dd' + i, (p) => p.ell(300, 500, 12, 12, '#e8e0d0', 0), [1.0 + i * 0.25, lerp(2.4, 1.6, t), -3.3], 0.3)); } }
  return out;
};
