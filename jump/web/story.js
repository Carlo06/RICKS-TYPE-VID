// Shot plan for "What if everyone on Earth jumped at once?" -- voice.mp3 at 1.2x, 63.84 s, 30 fps, 1915 frames.
// Wide/close alternation, faces change every 1-2 s, whip-pans + crash-ins, chalkboard cutaways, balance-scale gag, atom insert,
// red NOPE stamps, mission stage + trophy twist, loop back into frame 0.
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { CITY, SPACE, CLASS, FIELD, ER, SCALE, ATOM, SUN, STAGE } from './places.js';
export const FPS = 30, TOTAL = 1915, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const c = off(CITY), s = off(SPACE), k = off(CLASS), fd = off(FIELD), sc = off(SCALE.c), at = off(ATOM);
const panR = (th) => sc(SCALE.half * Math.cos(th), SCALE.half * Math.sin(th) - SCALE.hang, 0);

// [id, a, b, light, posA, lookA, posB, lookB, fov]
const T = [
  ['h1', 0, 38, 'city', c(0.2, 0.7, -8.6), c(0, 1.9, -12.3), c(0.1, 1.0, -9.3), c(0, 2.7, -12.3), 50],          // C launch
  ['h2', 39, 66, 'city', c(1.5, 30, 16), c(0, 0, -55), c(1.2, 26, 10), c(0, 0, -55), 56],                       // W city airborne
  ['h3', 67, 102, 'space', s(0, 4, 34), s(0, 3, 0), s(0, 4.5, 30), s(0, 3, 0), 46],                             // W Earth (whip in)
  ['notice', 103, 160, 'space', s(0, 1.5, 33), s(0, 2.2, 0), s(0, 1.6, 30.5), s(0, 2.2, 0), 46],                  // C Earth bored / yawn
  ['notice2', 161, 215, 'space', s(-30, 12, 44), s(4, 2, -6), s(-26, 10, 38), s(4, 2, -6), 50],                 // W Earth + moon
  ['imagine', 216, 252, 'city', c(3, 6, 2), c(0, 1, -40), c(2.2, 5, -2), c(0, 1, -40), 56],                     // W street crowd
  ['crouch', 253, 288, 'city', c(-0.3, 1.25, -9.9), c(-0.45, 1.3, -12.2), c(-0.3, 0.95, -10.2), c(-0.45, 1.0, -12.2), 48], // C crouch
  ['count', 289, 313, 'city', c(-0.6, 2.0, -23), c(0, 8.4, -45), c(-0.4, 2.4, -25.5), c(0, 8.6, -45), 52],    // billboard 1-2-3
  ['launch', 314, 340, 'city', c(0.8, 0.35, -6.4), c(0, 2.8, -30), c(0.6, 0.45, -8), c(0, 3.2, -30), 56],       // ground-level launch
  ['air', 341, 366, 'cityAir', c(-0.3, 1.9, -9.6), c(-0.45, 2.0, -12.2), c(-0.3, 2.2, -9.9), c(-0.45, 2.2, -12.2), 48], // C mid-air yell
  ['float', 367, 411, 'cityAir', c(-1.2, 34, 22), c(0, 0, -45), c(-0.8, 29, 15), c(0, 0, -45), 56],                // W everyone floating
  ['lounge', 412, 450, 'cityAir', c(1.9, 1.85, -10.4), c(1.8, 1.75, -13.3), c(1.85, 1.85, -10.7), c(1.8, 1.75, -13.3), 48], // C gag
  ['halo', 451, 483, 'space', s(0, 0, 40), s(0, 0, 0), s(0, 0, 36), s(0, 0, 0), 50],                            // W humanity halo
  ['physics', 484, 540, 'class', k(-1.0, 1.8, 6.2), k(-0.8, 2.2, -3.9), k(-0.9, 1.8, 4.8), k(-0.8, 2.2, -3.9), 58], // whip in
  ['push', 541, 610, 'board', k(0, 2.6, 2.0), k(0, 2.55, -3.88), k(0, 2.6, 1.5), k(0, 2.55, -3.88), 52],          // diagram
  ['opp', 611, 640, 'class', k(-2.1, 1.75, -0.5), k(-2.7, 1.7, -2.8), k(-2.15, 1.75, -0.75), k(-2.7, 1.7, -2.8), 48], // C prof
  ['billions', 641, 700, 'space', s(-6, 9, 26), s(0, 6.5, 0), s(-4, 8, 22), s(0, 6.5, 0), 50],
  ['pushq', 701, 743, 'space', s(0, 0.6, 31), s(0, 1.0, 0), s(0, 0.6, 30.5), s(0, 1.0, 0), 46],                 // crash-in (keys below)
  ['tech', 744, 783, 'class', k(-2.25, 1.75, -0.8), k(-2.7, 1.7, -2.8), k(-2.3, 1.75, -1.0), k(-2.7, 1.7, -2.8), 48], // C
  ['massive', 784, 850, 'space', sc(-30, 0, 38), sc(-4, -6, 0), sc(-26, -1, 33), sc(-4, -6, 0), 54],                  // W scale gag
  ['tiny', 851, 914, 'space', null, null, null, null, 48],                                                       // C humanity pan
  ['gather', 915, 990, 'field', fd(0, 3.6, 1.5), fd(0, 0, -30), fd(0, 7.5, 0), fd(0, 0, -40), 56],              // W ocean of people
  ['ruler', 991, 1031, 'field', fd(0.9, 0.85, -2.5), fd(0.85, 0.75, -5.4), fd(0.95, 0.85, -2.8), fd(0.85, 0.75, -5.4), 48], // C ruler
  ['nudge', 1032, 1062, 'space', s(5, 1, 26), s(0, 0.8, 0), s(3, 1, 18), s(0, 0.8, 0), 46],                     // push toward Earth
  ['atom', 1063, 1120, 'atom', at(0.6, 1.0, 11), at(0.6, 0.9, 0), at(0.5, 0.9, 8.6), at(0.5, 0.9, 0), 50],       // atom insert
  ['exagg', 1121, 1180, 'class', k(-2.2, 1.8, -0.9), k(-2.7, 1.75, -2.8), k(-2.25, 1.8, -1.1), k(-2.7, 1.75, -2.8), 48], // C
  ['spread', 1181, 1232, 'space', s(-20, 5, 28), s(0, 0, 0), s(-6, 3, 33), s(0, 0, 0), 50],                     // orbit around
  ['cancel', 1233, 1300, 'board', k(0, 2.6, 2.0), k(0, 2.55, -3.88), k(0, 2.6, 1.5), k(0, 2.55, -3.88), 52],     // diagram
  ['cancelW', 1301, 1339, 'class', k(-3.4, 1.9, 4.8), k(-0.8, 2.1, -3.9), k(-2.9, 1.9, 4.2), k(-0.8, 2.1, -3.9), 54],
  ['lands', 1340, 1380, 'city', c(0.5, 0.5, -7), c(0, 2.0, -30), c(0.4, 0.55, -7.6), c(0, 2.0, -30), 56],       // landing
  ['reversed', 1381, 1450, 'space', s(5, 1.2, 25), s(0, 0.8, 0), s(3.5, 1.0, 23), s(0, 0.8, 0), 46],             // C relief
  ['quake', 1451, 1490, 'class', k(1.5, 1.8, 0.55), k(1.45, 1.3, -1.4), k(1.48, 1.75, 0.3), k(1.45, 1.3, -1.4), 46], // seismograph + NOPE
  ['orbit', 1491, 1528, 'space', s(20, 75, 85), s(-40, 0, -25), s(14, 68, 76), s(-40, 0, -25), 58],             // orbit + NOPE
  ['days', 1529, 1577, 'class', k(-4.25, 3.45, -1.5), k(-4.6, 3.55, -3.9), k(-4.3, 3.47, -1.8), k(-4.6, 3.55, -3.9), 46], // clock + NOPE
  ['problem', 1578, 1640, 'field', fd(0.2, 1.45, -1.0), fd(0, 1.35, -6.8), fd(0.15, 1.45, -1.5), fd(0, 1.35, -6.8), 52], // chaos close
  ['chaosW', 1641, 1708, 'field', fd(-3, 2.6, -1.5), fd(2, 1.0, -16), fd(-2.2, 2.4, -2.5), fd(2, 1.0, -16), 56],
  ['mission', 1709, 1752, 'stage', fd(0, 2.3, 4.6), fd(0, 1.4, -30), fd(0, 2.8, 4.0), fd(0, 1.2, -30), 56],              // W crowd cheering
  ['mission2', 1753, 1800, 'stage', fd(0.3, 2.4, -1.8), fd(0, 3.2, 9), fd(0.2, 2.4, -0.6), fd(0, 3.2, 9), 56],   // stage + banner
  ['twist', 1801, 1860, 'twist', fd(-0.4, 2.8, 2.4), fd(0, 2.7, 8.6), fd(-0.25, 2.75, 3.1), fd(0, 2.7, 8.6), 52],  // trophy, deadpan
  ['plaque', 1861, 1907, 'twist', fd(0, 2.4, 4.4), fd(0, 2.5, 7.8), fd(0, 2.35, 5.4), fd(0, 2.5, 7.8), 46],     // crash-in on plaque
  ['loop', 1908, 1914, 'city', c(0.2, 0.7, -8.45), c(0, 1.85, -12.3), c(0.2, 0.7, -8.6), c(0, 1.9, -12.3), 50], // back into frame 0
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#1a1410', skyHor: '#1a1410' };
const SPC = { clouds: false, stars: 2, skyTop: '#04050c', skyHor: '#0a0e1e', az: 30, el: 25, sky: '#8098c8', ground: '#101018', hemi: 0.35, sun: '#fff4e0', sunI: 3.2, fog: '#000000', fogNear: 2000, fogFar: 5000, sat: 1.15, vig: 0.3, shadowExt: 30, candles: false, bloom: 1.2 };
export const LIGHTS = {
  city: { az: 130, el: 42, sky: '#cfe0ff', ground: '#8a8478', hemi: 1.25, sun: '#fff2d8', sunI: 1.7, fog: '#c8d8f0', fogNear: 60, fogFar: 700, skyTop: '#3a7ad8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.18, shadowExt: 40, candles: false, bloom: 0.8 },
  cityAir: { az: 150, el: 30, sky: '#e0e4ff', ground: '#8a8478', hemi: 1.3, sun: '#ffe6c0', sunI: 1.8, fog: '#d8e0f4', fogNear: 60, fogFar: 800, skyTop: '#4a7ae0', skyHor: '#ffe8d0', sat: 1.16, gain: '#fff8f0', vig: 0.2, shadowExt: 40, candles: false, bloom: 1.0 },
  space: { ...SPC },
  atom: { ...SPC, skyTop: '#060a1c', skyHor: '#101a38', sat: 1.2, bloom: 1.5 },
  class: { ...IN, az: -60, el: 35, sky: '#fff2dc', ground: '#6a5040', hemi: 1.35, sun: '#ffe8c8', sunI: 1.4, fog: '#3a3028', fogNear: 30, fogFar: 90, sat: 1.1, gain: '#fff6ea', vig: 0.24, shadowExt: 14, candles: false, bloom: 0.7 },
  board: { ...IN, az: -40, el: 40, sky: '#fff6e8', ground: '#6a5040', hemi: 1.4, sun: '#fff0d8', sunI: 1.2, fog: '#3a3028', fogNear: 30, fogFar: 90, sat: 1.05, vig: 0.2, shadowExt: 14, candles: false, bloom: 0.4 },
  field: { az: 235, el: 18, sky: '#d8e0ff', ground: '#8a8a50', hemi: 1.2, sun: '#ffd49a', sunI: 1.9, fog: '#f0dcc0', fogNear: 80, fogFar: 1400, skyTop: '#3a70d0', skyHor: '#ffdcb0', sunDisc: '#fff0d0', sunSize: 0.004, sat: 1.14, vig: 0.2, shadowExt: 40, candles: false, bloom: 0.9 },
  stage: { az: 250, el: 8, sky: '#c8b8f0', ground: '#7a6050', hemi: 1.35, sun: '#ff9a5a', sunI: 1.5, fog: '#8a6a8a', fogNear: 80, fogFar: 1000, skyTop: '#2a3a8a', skyHor: '#ffa070', sunDisc: '#ffc090', sunSize: 0.005, sat: 1.18, gain: '#fff0e8', vig: 0.26, shadowExt: 30, candleGlow: 1.1, bloom: 1.3 },
  twist: { az: 250, el: 8, sky: '#d0d0dc', ground: '#6a6060', hemi: 1.3, sun: '#e8d8d0', sunI: 1.2, fog: '#6a6070', fogNear: 80, fogFar: 1000, skyTop: '#3a4060', skyHor: '#a89a98', sat: 0.82, vig: 0.34, shadowExt: 30, candleGlow: 0.6, bloom: 0.7 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const C = {}; for (const [id, a, b, , pA, lA, pB, lB, fov] of T) if (pA) C[id] = [{ f: a, pos: pA, look: lA, fov }, { f: b, pos: pB, look: lB, fov, ease: ['h1', 'h2', 'h3', 'massive'].includes(id) ? 'easeOut' : 'linear' }];
C.pushq = [{ f: 701, pos: s(0, 0.6, 31), look: s(0, 1.0, 0), fov: 46 }, { f: 704, pos: s(0, 0.6, 30.6), look: s(0, 1.0, 0), fov: 46, ease: 'linear' },
  { f: 710, pos: s(0, 1.4, 25), look: s(0, 1.6, 0), fov: 46, ease: 'easeOut' }, { f: 743, pos: s(0, 1.4, 24.4), look: s(0, 1.6, 0), fov: 46, ease: 'linear' }];
C.nudge = [{ f: 1032, pos: s(5, 1, 26), look: s(0, 0.8, 0), fov: 46 }, { f: 1050, pos: s(4, 1, 22), look: s(0, 0.8, 0), fov: 46, ease: 'linear' }, { f: 1062, pos: s(0.6, 0.6, 11.4), look: s(0, 0.4, 0), fov: 46, ease: 'easeIn' }];
C.plaque = [{ f: 1861, pos: s(0, 0, 0), look: s(0, 0, 0), fov: 46 }]; // replaced below (stage coords)
C.plaque = [{ f: 1861, pos: fd(0, 2.5, 3.6), look: fd(0, 2.5, 7.8), fov: 46 }, { f: 1866, pos: fd(0, 2.35, 5.5), look: fd(0, 2.45, 7.8), fov: 46, ease: 'easeOut' }, { f: 1907, pos: fd(0, 2.32, 5.85), look: fd(0, 2.45, 7.8), fov: 46, ease: 'linear' }];
const TH = (f) => { const t = clamp((f - 815) / 22); return 0.42 * E.back(t, 2.2); };   // scale tilt (Earth side down)
C.tiny = (() => { const p = panR(0.42); return [{ f: 851, pos: [p[0] + 0.8, p[1] + 1.4, 6.6], look: [p[0], p[1] + 1.0, 0], fov: 48 }, { f: 914, pos: [p[0] + 0.4, p[1] + 1.35, 5.8], look: [p[0], p[1] + 1.0, 0], fov: 48, ease: 'linear' }]; })();
const KICKS = [{ f: 0, a: 0.025 }, { f: 319, a: 0.03 }, { f: 706, a: 0.03 }, { f: 827, a: 0.03 }, { f: 1367, a: 0.04 }, { f: 1462, a: 0.025 }, { f: 1500, a: 0.025 }, { f: 1546, a: 0.025 }, { f: 1803, a: 0.02 }, { f: 1864, a: 0.03 }];
const WHIPS = [{ f: 67, s: 1 }, { f: 484, s: -1 }, { f: 641, s: 1 }, { f: 1181, s: -1 }, { f: 1709, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
export const camAt = (f) => { const S = shotAt(f); const cm = camFromKeys(C[S.id], f, { kicks: KICKS }); cm.flash = 0; cm.whip = 0;
  if (S.id === 'loop') { const r = camFromKeys(C.h1, 0, {}); cm.pos = r.pos; cm.look = r.look; cm.fov = r.fov; }   // loop holds the exact frame-0 setup
  if (f >= 1801 && f < 1804) cm.flash = 0.3 * (1 - (f - 1801) / 3);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f); const fo = (p, kk = 7) => ({ focus: dist(Cm.pos, p), cinf: kk });
  switch (S.id) {
    case 'h1': case 'loop': return fo(c(0, 1.7, -12.3), 6); case 'crouch': return fo(c(-0.45, 1.2, -12.2), 7); case 'air': return fo(c(-0.45, 2.1, -12.2), 7); case 'lounge': return fo(c(1.6, 1.8, -13.3), 7);
    case 'count': return fo(c(7.9, 9, -34), 5); case 'opp': case 'tech': case 'exagg': return fo(k(-2.7, 1.7, -2.8), 7); case 'physics': case 'cancelW': return fo(k(-2.4, 1.7, -2.6), 4);
    case 'ruler': return fo(fd(0.85, 0.7, -5.4), 7); case 'problem': return fo(fd(0, 1.4, -6.6), 6); case 'quake': return fo(k(1.45, 1.45, -1.33), 6); case 'days': return fo(k(-4.6, 3.6, -3.9), 5);
    case 'twist': return fo(fd(0, 2.6, 8.4), 6); case 'plaque': return fo(fd(0, 2.3, 7.74), 6); case 'mission2': return fo(fd(0, 2.5, 8.8), 4);
  }
  return { focus: 10, cinf: 0 }; };

// ---------- world state ----------
const jumpY = (f, f0, h = 0.9, up = 10) => { if (f < f0) return 0; const t = (f - f0) / up; return t < 1 ? h * Math.sin(t * Math.PI / 2) : h + 0.05 * Math.sin((f - f0 - up) * 0.12); };
export const worldAt = (f) => { const S = shotAt(f), W = {}, id = S.id;
  // city crowd: standing -> crouch (268) -> launch (319) -> float -> land (1340-1367)
  const cityAir = f < 103 ? Math.max(0, jumpY(f + 6, 0, 0.7, 12)) : f < 268 ? 0 : f < 319 ? 0 : f < 1340 ? jumpY(f, 319, 0.9, 12) : f < 1367 ? 0.9 * (1 - E.easeIn((f - 1340) / 27)) : 0;
  const cityPose = f < 103 ? (f < -4 ? 0 : 3) : f < 262 ? 2 : f < 319 ? 0 : f < 1367 ? 3 : 2;
  W.crowd = { city: { air: id === 'loop' ? 0 : cityAir, pose: id === 'loop' ? 0 : cityPose }, field: { air: 0, pose: 2 } };
  if (id === 'ruler') W.crowd.field = { air: jumpY(f, 1003, 0.3, 6) * (f < 1022 ? 1 : 0), pose: f >= 1003 && f < 1022 ? 1 : 2 };
  if (id === 'problem' || id === 'chaosW') W.crowd.field = { chaos: true };
  if (id === 'mission' || id === 'mission2') W.crowd.field = { cheer: true };
  if (['count', 'launch', 'imagine', 'crouch', 'h1', 'h2', 'loop', 'air', 'float', 'lounge', 'lands'].includes(id)) { const fb = id === 'loop' ? f - 1915 : f, n = fb < 291 ? '' : f < 299 ? '1' : f < 304 ? '2' : f < 315 ? '3' : 'JUMP!', f0 = n === '1' ? 291 : n === '2' ? 299 : n === '3' ? 304 : 315; W.bill = { n, k: n ? q(1 + 0.4 * clamp(1 - (fb - f0) / 4), 2) : 1 }; }
  if (id === 'physics') W.chalk = { mode: 'title', t: Math.min(30, f - 484) };
  if (id === 'push' || id === 'opp' || id === 'tech' || id === 'exagg') W.chalk = { mode: 'push', t: Math.min(80, f - 541) };
  if (id === 'cancel' || id === 'cancelW') W.chalk = { mode: 'cancel', t: Math.min(80, f - 1233) };
  if (['quake', 'days', 'physics', 'cancelW'].includes(id)) W.seis = f % 60;
  const spin = id === 'days' ? (f < 1546 ? E.easeOut((f - 1529) / 17) * 6 : 6) : 0;
  W.clock = { h: q(10 / 6 * Math.PI + spin * 0.5, 2), m: q(Math.PI / 3 + spin * 6.283, 2) };
  if (id === 'massive' || id === 'tiny') W.tilt = TH(f);
  if (id === 'orbit') W.orbit = true;
  if (id === 'ruler') W.ruler = true;
  return W; };

// ---------- actors (2D cards) ----------
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => Tn.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const TINT = { city: '#ffffff', cityAir: '#fff8f0', space: '#f4f4ff', atom: '#ffffff', class: '#fff4e6', board: '#ffffff', field: '#fff2e2', stage: '#ffe0cc', twist: '#ecebef' };
const MOODS = ['happy', 'laugh', 'amazed', 'yell', 'happy', 'smirk', 'laugh'];
const cyc = (f, seed, list = MOODS, per = 40) => list[Math.floor((f + seed * 17) / per) % list.length];
const PEOPLE = ['jA', 'jB', 'jC', 'jD', 'jE', 'jF', 'civ1', 'civ2', 'modern3', 'photo', 'kid', 'mom', 'aide'];
export const actorsAt = (f, Tn) => {
  const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cam = camAt(f).pos;
  const ft = id === 'loop' ? f - 1915 : f;
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(ft, seed, o), pos, { tint, ...ex }));
  // city heroes: crouch then launch at 0 (hook) / 319 (story), float, land at 1367
  const heroY = (f0) => jumpY(ft, f0, 0.9, 12);
  const crouchK = (f0) => clamp(1 - Math.abs(ft - (f0 - 6)) / 8) * (ft < f0 ? 1 : 0);
  const earthC = () => s(0, 0, 0);
  // Earth's face: a big card just in front of the planet, facing the camera
  const earthFaceA = (expr, o = {}) => { const e = earthC(), d = [cam[0] - e[0], 0, cam[2] - e[2]], L = Math.hypot(d[0], d[2]), r = ER + 0.25, S_ = o.s || 11;
    const pos = [e[0] + d[0] / L * r, e[1] - 0.475 * 2.25 * S_ + (o.dy || 0), e[2] + d[2] / L * r], bl = blinkAt(f, 7) && !['yawn', 'relief', 'panic'].includes(expr) ? 1 : 0;
    out.push({ key: 'earth' + expr + bl + (o.sweat ? 's' : '') + (o.lines ? q(f * 0.6 % 6, 0) : ''), draw: (p) => earthFace(p, expr, bl, o, f), x: pos[0], y: pos[1], z: pos[2], s: S_, blob: false, shadow: false, order: 4, tint: '#ffffff' }); };
  // tiny people standing on the planet's visible limb (angle a from the top, clockwise), facing the camera
  const onEarth = (n, spanA, seedB, o = {}) => { for (let i = 0; i < n; i++) { const a = n === 1 ? 0 : -spanA / 2 + spanA * i / (n - 1), sd = seedB + i, rr = ER + 0.02 + (o.air ? o.air(i) : 0) + (o.hop ? Math.abs(Math.sin(ft * 0.3 + i * 1.7)) * o.hop : 0);
      const e = earthC(); A(PEOPLE[i % PEOPLE.length], sd, { expr: o.expr ? o.expr(i) : cyc(ft, sd, MOODS, 24), L: o.arms || 'up', R: o.arms || 'up', wv: ft * 0.5 + i }, [e[0] + Math.sin(a) * rr, e[1] + Math.cos(a) * rr, e[2] + 0.4], { s: o.s || 0.42, roll: -a, blob: false, tint: '#ffffff' }); } };
  const guest = (who, seed, pos, o = {}) => A(who, seed, { expr: cyc(ft, seed), L: o.L || 'up', R: o.R || 'wave', wv: ft * 0.5 + seed, blush: seed % 3 === 0, ...o }, pos, o.ex || {});
  switch (id) {
    case 'h1': case 'loop': { const y = heroY(0), cr = crouchK(0);
      A('jA', 21, { expr: ft < 0 ? 'focused' : ft < 22 ? 'yell' : 'laugh', crouch: q(cr, 2), L: ft < 0 ? 'hang' : 'up', R: ft < 0 ? 'hang' : 'up' }, c(-0.45, y, -12.2), { ground: 0 });
      A('jB', 22, { expr: ft < 0 ? 'smirk' : ft < 18 ? 'amazed' : 'laugh', blush: true, crouch: q(cr, 2), L: ft < 0 ? 'hang' : 'up', R: ft < 0 ? 'hang' : 'wave', wv: ft * 0.5 }, c(0.6, heroY(2), -12.7), { ground: 0 });
      for (const [w, x, z, sd] of [['jC', -1.8, -15, 23], ['jF', 1.9, -15.5, 24], ['jD', -0.2, -17, 25]]) A(w, sd, { expr: cyc(ft, sd, MOODS, 16), crouch: q(crouchK(2), 2), L: ft < 2 ? 'hang' : 'up', R: ft < 2 ? 'hang' : 'up' }, c(x, heroY(2), z), { ground: 0 }); break; }
    case 'h2': case 'float': for (let i = 0; i < 18; i++) { const x = ((i * 37) % 7) - 3.5, z = -10 - i * 3.1, y = id === 'h2' ? jumpY(f + 6, 0, 0.7, 12) : 0.9 + 0.08 * Math.sin(f * 0.1 + i); guest(PEOPLE[i % PEOPLE.length], 40 + i, c(x, y, z), { L: 'up', R: 'up', ex: { ground: 0 } }); } break;
    case 'h3': earthFaceA(f < 85 ? 'curious' : 'scared'); onEarth(9, 1.1, 60, { hop: 0.5, arms: 'up' }); break;
    case 'notice': earthFaceA(f < 122 ? 'bored' : f < 146 ? 'yawn' : 'deadpan'); onEarth(11, 0.9, 70, { hop: 0.35, arms: 'up' }); break;
    case 'notice2': earthFaceA(f < 190 ? 'smug' : 'bored'); break;
    case 'imagine': for (let i = 0; i < 14; i++) { const x = ((i * 29) % 7) - 3.5, z = -9 - i * 3; guest(PEOPLE[i % PEOPLE.length], 80 + i, c(x, 0, z), { L: 'hang', R: i % 3 ? 'hang' : 'wave', expr: cyc(f, 80 + i, ['happy', 'curious', 'smirk', 'amazed'], 30) }); } break;
    case 'crouch': { const cr = clamp((f - 262) / 14); A('jA', 21, { expr: f < 270 ? 'curious' : 'focused', crouch: q(E.smooth(cr), 2), L: 'hang', R: f < 262 ? 'hang' : 'hip' }, c(-0.45, 0, -12.2)); break; }
    case 'count': for (let i = 0; i < 6; i++) A(PEOPLE[i], 90 + i, { expr: 'focused', crouch: 1, L: 'hang', R: 'hang', look: 0.6 }, c(-1.5 + i * 0.9 + (i % 2) * 0.3, 0, -21 - (i % 3) * 1.6), {}); break;
    case 'launch': { for (let i = 0; i < 7; i++) { const y = jumpY(f, 319 + (i % 3), 0.9, 12), cr = clamp(1 - (f - 314) / 5) * (f < 319 ? 1 : 0); A(PEOPLE[i], 100 + i, { expr: f < 319 ? 'focused' : cyc(f, 100 + i, ['yell', 'laugh', 'amazed'], 10), crouch: q(cr, 2), L: f < 319 ? 'hang' : 'up', R: f < 319 ? 'hang' : 'up' }, c(-2.2 + i * 0.75, y, -12 - (i % 3) * 1.5), { ground: 0 }); } break; }
    case 'air': A('jA', 21, { expr: f < 352 ? 'yell' : 'laugh', L: 'up', R: 'up' }, c(-0.45, heroY(319), -12.2), { ground: 0 }); A('jB', 22, { expr: f < 356 ? 'amazed' : 'laugh', blush: true, L: 'wave', R: 'up', wv: f * 0.5 }, c(0.55, jumpY(f, 321, 0.9, 12), -13.0), { ground: 0 }); break;
    case 'lounge': { const y = 0.95 + 0.05 * Math.sin(f * 0.1); A('jC', 23, { expr: f < 430 ? 'squint' : 'smirk', L: 'cup', R: 'hip' }, c(2.75, y + 0.65, -13.3), { roll: q(1.35, 2), ground: 0 });
      A('jF', 24, { expr: f < 436 ? 'amazed' : 'laugh', blush: true, L: 'up', R: 'up' }, c(0.3, 0.9 + 0.06 * Math.sin(f * 0.12 + 1), -15.4), { ground: 0 }); break; }
    case 'halo': earthFaceA(f < 466 ? 'amazed' : 'happy'); { const n = 24; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = ER + 1.4 + 0.25 * Math.sin(f * 0.1 + i), e = earthC();
        A(PEOPLE[i % PEOPLE.length], 120 + i, { expr: cyc(f, 120 + i, MOODS, 20), L: 'up', R: 'up' }, [e[0] + Math.sin(a) * rr, e[1] + Math.cos(a) * rr, e[2] + 1], { s: 0.5, roll: -a, blob: false, tint: '#ffffff' }); } } break;
    case 'physics': A('prof', 31, { expr: f < 513 ? 'smirk' : 'amazed', L: 'hang', R: f < 500 ? 'hang' : 'point', look: 0.5 }, k(-2.2, 0, -2.6)); break;
    case 'opp': A('prof', 31, { expr: f < 625 ? 'amazed' : 'happy', L: 'point', R: 'hang', look: 0.4, headTilt: 4 }, k(-2.7, 0, -2.8), { flip: true }); break;
    case 'tech': A('prof', 31, { expr: f < 766 ? 'squint' : 'smirk', L: f < 766 ? 'shrug' : 'hang', R: f < 766 ? 'shrug' : 'thumb', look: 0 }, k(-2.7, 0, -2.8)); break;
    case 'exagg': A('prof', 31, { expr: f < 1150 ? 'sly' : 'smirk', blush: f >= 1150, L: 'hang', R: 'up', look: 0.2, headTilt: f < 1150 ? 5 : -4 }, k(-2.7, 0, -2.8)); break;
    case 'cancelW': A('prof', 31, { expr: f < 1320 ? 'happy' : 'laugh', L: 'hang', R: 'point', look: 0.5 }, k(-2.4, 0, -2.6)); break;
    case 'billions': earthFaceA(f < 672 ? 'curious' : 'worried', { sweat: f >= 690 }); onEarth(25, 1.5, 140, { hop: 0.45, arms: 'up', s: 0.36 }); break;
    case 'pushq': earthFaceA(f < 706 ? 'worried' : 'panic', { sweat: true, lines: f >= 706 }); break;
    case 'massive': case 'tiny': { const p = panR(TH(f)); const n = 7; for (let i = 0; i < n; i++) { const sd = 160 + i, x = p[0] - 2.6 + i * 0.86, z = p[2] + ((i % 2) ? -0.8 : 0.9), up = f > 827;
        A(PEOPLE[i % PEOPLE.length], sd, { expr: !up ? cyc(f, sd, ['happy', 'smirk', 'curious'], 20) : cyc(f, sd, ['scared', 'panic', 'amazed'], 12), sweat: up && i % 2 === 0, L: up ? 'up' : 'hang', R: up ? 'up' : 'wave', wv: f * 0.5 + i }, [x, p[1] + 0.25 + (up ? Math.abs(Math.sin(f * 0.3 + i)) * 0.25 : 0), z], { s: 0.75 }); } break; }
    case 'gather': for (let i = 0; i < 9; i++) guest(PEOPLE[i % PEOPLE.length], 190 + i, fd(-4 + i * 1.0, 0, -5.0 - (i % 2) * 0.6), { L: i % 2 ? 'up' : 'wave', R: 'up' }); break;
    case 'ruler': { const y = jumpY(f, 1003, 0.3, 6) * (f < 1022 ? 1 : 0) * (f < 1016 ? 1 : (1022 - f) / 6); A('jA', 21, { expr: f < 1003 ? 'focused' : f < 1018 ? 'yell' : 'amazed', crouch: q(clamp(1 - Math.abs(f - 999) / 4), 2), L: f < 1003 ? 'hang' : 'up', R: f < 1003 ? 'hang' : 'up' }, fd(0.55, y, -5.35), { ground: 0 }); break; }
    case 'nudge': earthFaceA(f < 1048 ? 'curious' : 'squint'); break;
    case 'spread': { earthFaceA(f < 1210 ? 'happy' : 'smug'); const n = 30; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, e = earthC(), rr = ER + 0.02 + Math.abs(Math.sin(f * 0.3 + i * 1.3)) * 0.4;
        A(PEOPLE[i % PEOPLE.length], 170 + i, { expr: cyc(f, 170 + i, MOODS, 18), L: 'up', R: 'up' }, [e[0] + Math.sin(a) * rr, e[1] + Math.cos(a) * rr, e[2] + 0.4], { s: 0.4, roll: -a, blob: false, tint: '#ffffff' }); } break; }
    case 'lands': { for (let i = 0; i < 7; i++) { const y = f < 1367 ? 0.9 * (1 - E.easeIn((f - 1340) / 27)) : 0; A(PEOPLE[i], 100 + i, { expr: f < 1367 ? cyc(f, 100 + i, ['amazed', 'laugh'], 12) : i % 2 ? 'dazed' : 'shock', lines: f >= 1367 && i % 3 === 0 ? f * 0.6 : 0, crouch: q(f >= 1367 ? clamp(1 - (f - 1367) / 8) * 0.8 : 0, 2), L: f < 1367 ? 'up' : 'hang', R: f < 1367 ? 'up' : 'hang' }, c(-2.2 + i * 0.75, y, -12 - (i % 3) * 1.5), { ground: 0 }); } break; }
    case 'reversed': earthFaceA(f < 1414 ? 'relief' : 'smile'); break;
    case 'orbit': earthFaceA('deadpan', { s: 14 }); break;
    case 'problem': { const jumpAt = (f0, h = 0.45) => (f >= f0 && f < f0 + 14) ? Math.sin((f - f0) / 14 * Math.PI) * h : 0;
      A('jA', 21, { expr: f < 1590 ? 'yell' : 'shock', L: 'up', R: 'up', lines: f > 1590 ? f * 0.6 : 0 }, fd(-1.15, jumpAt(1584), -6.4), { ground: 0 });
      A('jC', 23, { expr: 'snore', L: 'hang', R: 'hang', headTilt: 12 }, fd(-0.35, 0, -6.9));
      A('jD', 25, { expr: f < 1612 ? 'focused' : 'curious', L: 'hang', R: 'phone' }, fd(0.45, 0, -6.6));
      A('jB', 22, { expr: f < 1622 ? 'focused' : 'laugh', crouch: q(clamp((f - 1600) / 10) * (f < 1622 ? 1 : 0), 2), L: f < 1622 ? 'hang' : 'up', R: f < 1622 ? 'hang' : 'up' }, fd(1.25, jumpAt(1622), -6.5), { ground: 0 }); break; }
    case 'chaosW': break;
    case 'mission': for (let i = 0; i < 9; i++) guest(PEOPLE[i % PEOPLE.length], 200 + i, fd(-4 + i * 1.0, Math.abs(Math.sin(f * 0.25 + i)) * 0.2, -4.6 - (i % 2) * 0.7), { L: 'up', R: 'up', expr: cyc(f, 200 + i, ['laugh', 'yell', 'happy', 'amazed'], 12), ex: { ground: 0 } }); break;
    case 'mission2': for (const [w, x, sd] of [['jA', -1.4, 21], ['prof', 0, 31], ['jB', 1.4, 22]]) A(w, sd, { expr: cyc(f, sd, ['laugh', 'yell', 'happy'], 14), blush: sd === 22, L: 'up', R: 'up', wv: f * 0.5 }, fd(x, 1.3 + Math.abs(Math.sin(f * 0.25 + sd)) * 0.2, 9.0), { ground: 1.3 }); break;
    case 'twist': A('prof', 31, { expr: f < 1835 ? 'happy' : 'squint', L: 'hang', R: 'present', look: -0.3 }, fd(1.25, 1.3, 8.8), { ground: 1.3 });
      A('jA', 21, { expr: f < 1826 ? 'happy' : f < 1846 ? 'curious' : 'dead', L: 'hang', R: f < 1826 ? 'up' : 'hang' }, fd(-1.2, 1.3, 8.9), { ground: 1.3 });
      A('jB', 22, { expr: f < 1830 ? 'amazed' : 'squint', L: 'hang', R: 'hang' }, fd(-2.1, 1.3, 9.4), { ground: 1.3 }); break;
  }
  return out;
};

// ---------- Earth face (drawn on a big transparent card) ----------
const EF = { // eyes: open|half|closed|happy|shock|dot ; brows: [l, r] angle ; mouth
  curious: ['open', [-0.2, 0.2], 'o'], scared: ['shock', [-0.35, 0.35], 'wave'], bored: ['half', [0, 0], 'flat'], yawn: ['closed', [0.15, -0.15], 'O'], deadpan: ['dot', [0, 0], 'flat'],
  smug: ['half', [0.25, -0.1], 'smirk'], amazed: ['shock', [-0.3, 0.3], 'grin'], happy: ['happy', [-0.15, 0.15], 'grin'], worried: ['open', [-0.35, 0.35], 'wave'], panic: ['shock', [-0.45, 0.45], 'O'],
  squint: ['half', [0.15, -0.15], 'flat'], relief: ['closed', [-0.2, 0.2], 'smile'], smile: ['happy', [-0.1, 0.1], 'smile'],
};
const earthFace = (p, expr, blink, o, f) => { const g = p.g, INK = '#14121a'; const [eye, br, mouth] = EF[expr] || EF.deadpan; g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const ex = [222, 378], ey = 470;
  for (let i = 0; i < 2; i++) { const x = ex[i], sd = i ? 1 : -1;
    // brow
    g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); const by = ey - 74, v = br[0], inX = x - sd * 38, outX = x + sd * 38; g.moveTo(outX, by - v * 40); g.lineTo(inX, by + v * 40); g.stroke();
    const e = blink ? 'closed' : eye;
    if (e === 'closed') { g.lineWidth = 12; g.beginPath(); g.arc(x, ey - 6, 30, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); continue; }
    if (e === 'happy') { g.lineWidth = 12; g.beginPath(); g.arc(x, ey + 14, 30, 1.15 * Math.PI, 1.85 * Math.PI); g.stroke(); continue; }
    if (e === 'dot') { g.fillStyle = INK; g.beginPath(); g.arc(x, ey, 12, 0, 7); g.fill(); continue; }
    const rx = 40, ry = e === 'shock' ? 52 : 46; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x, ey, rx, ry, 0, 0, 7); g.fill(); g.lineWidth = 9; g.strokeStyle = INK; g.stroke();
    const pr = e === 'shock' ? 10 : 18; g.fillStyle = INK; g.beginPath(); g.arc(x + 4, ey + 6, pr, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x + 9, ey - 1, pr * 0.35, 0, 7); g.fill();
    if (e === 'half') { g.fillStyle = '#3a7a4a'; g.beginPath(); g.ellipse(x, ey, rx + 5, ry + 5, 0, Math.PI, 0); g.fill(); g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(x - rx - 2, ey); g.lineTo(x + rx + 2, ey); g.stroke(); } }
  const my = 600; g.strokeStyle = INK; g.lineWidth = 14; g.fillStyle = '#5a1e28';
  if (mouth === 'flat') { g.beginPath(); g.moveTo(255, my); g.lineTo(345, my); g.stroke(); }
  if (mouth === 'o') { g.beginPath(); g.ellipse(300, my, 20, 24, 0, 0, 7); g.fill(); g.stroke(); }
  if (mouth === 'O') { g.beginPath(); g.ellipse(300, my + 6, 42, 54, 0, 0, 7); g.fill(); g.stroke(); }
  if (mouth === 'wave') { g.beginPath(); g.moveTo(240, my); for (let x = 240; x <= 360; x += 4) g.lineTo(x, my + Math.sin((x - 240) / 120 * Math.PI * 3) * 10); g.stroke(); }
  if (mouth === 'grin') { g.beginPath(); g.moveTo(230, my - 14); g.quadraticCurveTo(300, my + 90, 370, my - 14); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(250, my - 10, 100, 16); }
  if (mouth === 'smile') { g.beginPath(); g.arc(300, my - 30, 56, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke(); }
  if (mouth === 'smirk') { g.beginPath(); g.moveTo(255, my + 4); g.quadraticCurveTo(320, my + 14, 352, my - 18); g.stroke(); }
  // cheeks
  g.fillStyle = 'rgba(255,120,140,.35)'; for (const x of [180, 420]) { g.beginPath(); g.ellipse(x, 560, 34, 20, 0, 0, 7); g.fill(); }
  if (o.sweat) { g.fillStyle = '#8fd0ff'; g.strokeStyle = INK; g.lineWidth = 7; const sy = 380 + ((f * 3) % 60); g.beginPath(); g.moveTo(470, sy - 40); g.quadraticCurveTo(500, sy + 10, 470, sy + 20); g.quadraticCurveTo(440, sy + 10, 470, sy - 40); g.fill(); g.stroke(); }
  if (o.lines) { g.strokeStyle = INK; g.lineWidth = 9; for (let i = 0; i < 3; i++) { const a = -2.3 + i * 0.35, r0 = 175 + ((f + i * 3) % 6) * 2; g.beginPath(); g.moveTo(300 + Math.cos(a) * r0, 430 + Math.sin(a) * r0); g.lineTo(300 + Math.cos(a) * (r0 + 50), 430 + Math.sin(a) * (r0 + 50)); g.stroke();
      g.beginPath(); g.moveTo(300 - Math.cos(a) * r0, 430 + Math.sin(a) * r0); g.lineTo(300 - Math.cos(a) * (r0 + 50), 430 + Math.sin(a) * (r0 + 50)); g.stroke(); } }
  g.restore(); };

// ---------- 2D effects ----------
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const xStamp = (p, t) => { const g = p.g; g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(20,10,10,.6)'; g.lineWidth = 120; g.beginPath(); g.moveTo(80, 230); g.lineTo(520, 700); g.moveTo(520, 230); g.lineTo(80, 700); g.stroke();
  g.strokeStyle = '#e0202a'; g.lineWidth = 92; g.stroke(); g.fillStyle = '#e0202a'; g.fillRect(90, 790, 420, 130); g.fillStyle = '#ffffff'; g.font = '900 96px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 300, 857); g.restore(); };
const atomLabel = (p) => { const g = p.g; g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const txt = (t, y, sz, col) => { g.font = `900 ${sz}px Arial Black, Arial`; g.lineWidth = 16; g.strokeStyle = '#0a0a14'; g.strokeText(t, 330, y); g.fillStyle = col; g.fillText(t, 330, y); };
  txt('EARTH MOVES', 90, 66, '#ffffff'); txt('A TINY FRACTION', 170, 58, '#f2d86a'); txt('OF ONE ATOM', 245, 58, '#f2d86a');
  g.strokeStyle = '#0a0a14'; g.lineWidth = 30; g.lineCap = 'round'; g.beginPath(); g.moveTo(330, 290); g.quadraticCurveTo(320, 560, 120, 700); g.stroke(); g.strokeStyle = '#f2d86a'; g.lineWidth = 16; g.stroke();
  g.fillStyle = '#f2d86a'; g.beginPath(); g.moveTo(80, 728); g.lineTo(104, 650); g.lineTo(158, 708); g.closePath(); g.fill(); g.restore(); };
export const fxAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id;
  const front = (dist_, dy = -1.2) => { const cm = camAt(f), d = [cm.look[0] - cm.pos[0], cm.look[1] - cm.pos[1], cm.look[2] - cm.pos[2]], L = Math.hypot(...d), kk = Math.min(dist_, L * 0.7) / L; return [cm.pos[0] + d[0] * kk, cm.pos[1] + d[1] * kk + dy, cm.pos[2] + d[2] * kk]; };
  const stampAt = { quake: 1462, orbit: 1500, days: 1546 }[id];
  if (stampAt && f >= stampAt) { const cm0 = camAt(f), L0 = Math.min(2.6, 0.7 * Math.hypot(cm0.look[0] - cm0.pos[0], cm0.look[1] - cm0.pos[1], cm0.look[2] - cm0.pos[2])) / 2.6, sk = (1 + Math.max(0, 1 - (f - stampAt) / 4) * 0.7) * L0, pp = front(2.6, -1.2 * sk); out.push(FX('x' + id, (p) => xStamp(p, 'NOPE'), pp, sk, { order: 9 })); }
  if (id === 'atom' && f >= 1080) { const sk = Math.min(1, E.back((f - 1080) / 8)); out.push(FX('al' + q(sk, 2), (p) => { p.g.save(); p.g.translate(300, 1000); p.g.scale(sk, sk); p.g.translate(-300, -1000); atomLabel(p); p.g.restore(); }, at(1.25, -0.15, 0.6), 1.6, { order: 6 })); }
  const dustAt = (x, y, z, kk, t0) => { const t = q(clamp((f - t0) / 14), 2); if (t > 0 && t < 1) out.push(FX('du' + kk + t, (p) => Tn.fxDust(p, t, '#d8d0c4'), [x, y, z], 0.55, { alpha: 0.85 })); };
  if (id === 'launch') for (let i = 0; i < 7; i++) dustAt(c(-2.2 + i * 0.75, 0, 0)[0], 0.02, -12 - (i % 3) * 1.5 + 0.1, i, 319 + (i % 3));
  if (id === 'lands') for (let i = 0; i < 7; i++) dustAt(c(-2.2 + i * 0.75, 0, 0)[0], 0.02, -12 - (i % 3) * 1.5 + 0.1, i, 1367);
  if (id === 'problem') out.push(FX('zz' + q((f * 0.03) % 1, 2), (p) => Tn.fxZ(p, (f * 0.03) % 1), fd(-0.1, 1.5, -6.85), 0.6, { order: 6 }));
  return out; };
