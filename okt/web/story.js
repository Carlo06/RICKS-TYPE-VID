// Shot plan for "Oktoberfest" — timed to voice.mp3 (1.2x, 59.69 s, 30 fps, 1791 frames).
import { camFromKeys, idle, blinkAt, q, M as E, ramp, lerp, clamp, walk } from './motion.js';
import { MEADOW, STREET, PALACE, MODERN } from './places.js';
export const FPS = 30, TOTAL = 1791, DECK = 0;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const mw = off(MEADOW), st = off(STREET), pl = off(PALACE), md = off(MODERN);

// [id, a, b, light, posA, lookA, posB, lookB, fov]
const T = [
  ['h1', 0, 29, 'palace', pl(0.3, 1.6, -5.8), pl(0, 1.55, -11), pl(0.12, 1.6, -6.5), pl(0, 1.55, -11), 46],
  ['h2', 30, 56, 'street', st(1.6, 1.4, -8.5), st(-1.4, 1.5, -16), st(1.2, 1.45, -9.6), st(-1.4, 1.5, -16), 52],
  ['h3', 57, 108, 'street', st(0.6, 0.9, -1.5), st(0, 4, -60), st(0.4, 1.0, -3.6), st(0, 4, -60), 60],
  ['h4', 109, 178, 'modern', md(-2.2, 1.5, 8.5), md(4, 7, -80), md(-1.7, 1.55, 5.5), md(4, 7, -80), 56],
  ['gate', 179, 242, 'modern', md(1.5, 2.2, 51), md(0, 7.5, 22), md(1.0, 2.6, 47.5), md(0, 7.8, 22), 60],
  ['hall', 243, 287, 'palace', pl(0, 1.7, 4.5), pl(0, 3.4, -15), pl(0, 1.8, 2), pl(0, 3.4, -15), 54],
  ['ludwig', 288, 323, 'palace', pl(-0.15, 1.7, -8.9), pl(-0.6, 1.62, -11.2), pl(-0.25, 1.7, -9.3), pl(-0.6, 1.62, -11.2), 46],
  ['therese', 324, 355, 'palace', pl(1.15, 1.6, -8.9), pl(0.6, 1.55, -11.2), pl(1.0, 1.6, -9.3), pl(0.6, 1.55, -11.2), 46],
  ['walk', 356, 408, 'palace', pl(0, 1.5, -1.4), pl(0, 1.6, -10), pl(0, 1.5, -2.6), pl(0, 1.6, -10), 52],
  ['palace', 409, 428, 'palace', pl(-6.2, 2.4, 7), pl(2, 3, -8), pl(-5.8, 2.6, 6.2), pl(2, 3, -8), 56],
  ['munich', 429, 477, 'street', st(-3.2, 6.2, 6), st(1, 1.5, -32), st(-2.7, 5.4, 3), st(1, 1.5, -32), 56],
  ['dance', 478, 512, 'street', st(2.8, 1.3, -19.5), st(-0.3, 1.4, -25), st(2.3, 1.35, -20.6), st(-0.3, 1.4, -25), 50],
  ['finale', 513, 541, 'palace', pl(0.9, 1.65, -3.4), pl(2.9, 1.8, -7.4), pl(1.25, 1.65, -4.1), pl(2.9, 1.8, -7.4), 50],
  ['board', 542, 593, 'palace', pl(1.66, 2.3, -3.29), pl(3.17, 2.25, -7.42), pl(1.76, 2.3, -3.57), pl(3.17, 2.25, -7.42), 44],
  ['beer', 594, 639, 'palace', pl(0.2, 1.6, -4.0), pl(1.6, 1.7, -7.3), pl(0.35, 1.6, -4.4), pl(1.6, 1.7, -7.3), 50],
  ['reveal', 640, 657, 'palace', pl(1.8, 1.95, -3.66), pl(3.17, 2.0, -7.42), pl(1.86, 1.9, -3.85), pl(3.17, 2.0, -7.42), 44],
  ['race', 658, 680, 'meadow', mw(-10.9, 0.55, 5.2), mw(-8.4, 1.2, -0.6), mw(2.3, 0.55, 5.2), mw(4.8, 1.2, -0.6), 58],
  ['cal', 681, 719, 'cal', pl(-7.55, 2.0, 4.62), pl(-8.9, 2.0, 4.5), pl(-7.72, 2.0, 4.55), pl(-8.9, 2.0, 4.5), 44],
  ['crowd', 720, 767, 'meadow', mw(-38, 5, 27), mw(32, 5, -130), mw(-33, 4.4, 23), mw(32, 5, -130), 56],
  ['track', 768, 787, 'meadow', mw(-6, 1.2, 4.6), mw(-6, 1.4, -6), mw(5, 1.2, 4.6), mw(5, 1.4, -6), 54],
  ['royal', 788, 837, 'meadow', mw(1.3, 2.0, -8.4), mw(0, 2.75, -15), mw(1.0, 2.1, -9.3), mw(0, 2.75, -15), 50],
  ['sign', 838, 872, 'meadow', mw(12.27, 2.0, 13.78), mw(14, 2.1, 7), mw(12.39, 2.0, 13.3), mw(14, 2.1, 7), 46],
  ['bride', 873, 900, 'meadow', mw(16.2, 1.7, 10.6), mw(15.6, 1.65, 7.6), mw(16.0, 1.7, 10.1), mw(15.6, 1.65, 7.6), 46],
  ['enjoy', 901, 955, 'meadow', mw(-3, 1.5, 17.5), mw(-3, 1.6, 8), mw(-3.4, 1.5, 15.8), mw(-3, 1.6, 8), 52],
  ['again', 956, 1020, 'meadow', mw(-40, 2.4, 20.5), mw(-40, 2.1, 9), mw(-40, 2.4, 19.8), mw(-40, 2.1, 9), 50],
  ['y1811', 1021, 1058, 'fair', mw(-30, 2.4, 38.5), mw(-30, 3.6, 24), mw(-30, 2.6, 37), mw(-30, 3.6, 24), 56],
  ['returned', 1059, 1094, 'fair', mw(-25.5, 1.6, 30.5), mw(-32, 1.5, 16), mw(-26.2, 1.6, 29.0), mw(-32, 1.5, 16), 54],
  ['cows', 1095, 1148, 'fair', mw(-36.4, 1.5, 25.6), mw(-36, 1.0, 16.8), mw(-36.1, 1.45, 24.6), mw(-36, 1.0, 16.8), 56],
  ['produce', 1149, 1196, 'fair', mw(-24.4, 1.45, 25.8), mw(-24, 1.15, 19.5), mw(-24.2, 1.45, 25.0), mw(-24, 1.15, 19.5), 54],
  ['likethat', 1197, 1227, 'fair', mw(-28.5, 1.2, 37.5), mw(-30, 4.4, 24.1), mw(-28.8, 1.3, 36.5), mw(-30, 4.4, 24.1), 56],
  ['wedding2', 1228, 1263, 'meadow', mw(-1.6, 2.3, -10.2), mw(0, 2.6, -14.6), mw(-1.3, 2.4, -10.8), mw(0, 2.6, -14.6), 52],
  ['annual', 1264, 1310, 'meadow', mw(-17.2, 1.7, 12.7), mw(-18, 1.75, 7.2), mw(-17.3, 1.7, 12.2), mw(-18, 1.75, 7.2), 48],
  ['funny', 1311, 1342, 'twist', mw(-9.7, 1.6, 4.9), mw(-10, 1.6, 2.9), mw(-9.75, 1.6, 4.6), mw(-10, 1.6, 2.9), 46],
  ['original', 1343, 1391, 'twist', mw(-14.6, 1.7, 4.7), mw(-4, 2.4, -14), mw(-13.6, 1.8, 4.5), mw(-4, 2.4, -14), 58],
  ['tents', 1392, 1408, 'modern', md(-2, 1.6, 4), md(-23.4, 11, -10), md(-3, 1.8, 2.5), md(-23.4, 11, -10), 58],
  ['rides', 1409, 1439, 'modern', md(3.6, 1.4, -1.6), md(13, 14, -80), md(4.2, 1.6, -2.8), md(13, 15, -80), 58],
  ['today', 1440, 1497, 'modern', md(1.6, 1.55, -19.6), md(-1, 1.6, -27), md(1.25, 1.55, -20.7), md(-1, 1.6, -27), 50],
  ['later', 1498, 1535, 'twist', mw(-18.4, 1.6, 14.6), mw(-18.3, 1.7, 7.2), mw(-18.4, 1.6, 14.1), mw(-18.3, 1.7, 7.2), 54],
  ['nexttime', 1536, 1586, 'modern', md(3.0, 1.6, 36.5), md(0.5, 1.9, 29.5), md(2.5, 1.6, 35), md(0.5, 1.9, 29.5), 52],
  ['gate2', 1587, 1612, 'modern', md(-6, 5, 46), md(0, 8.5, 22), md(-4, 5.5, 44), md(0, 8.5, 22), 62],
  ['remember', 1613, 1630, 'modern', md(1.9, 1.6, 32.6), md(1.4, 1.65, 30), md(1.8, 1.6, 32.2), md(1.4, 1.65, 30), 44],
  ['royals', 1631, 1688, 'palace', pl(-0.6, 1.5, -7.4), pl(0, 1.45, -11), pl(-0.4, 1.55, -8.1), pl(0, 1.45, -11), 46],
  ['married', 1689, 1726, 'palace', pl(1.9, 1.15, -8.4), pl(0, 1.75, -11.2), pl(1.6, 1.2, -8.8), pl(0, 1.75, -11.2), 50],
  ['horses', 1727, 1790, 'meadow', mw(-13.4, 0.9, 5.0), mw(-9.9, 1.3, -1), mw(14.9, 0.9, 5.0), mw(18.4, 1.3, -1), 56],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const IN = { clouds: false, skyTop: '#1a1410', skyHor: '#1a1410' };
export const LIGHTS = {
  palace: { ...IN, az: 60, el: 40, sky: '#ffe8c8', ground: '#6a3a2a', hemi: 1.3, sun: '#ffe0b0', sunI: 1.3, fog: '#2a1a10', fogNear: 25, fogFar: 70, sat: 1.12, gain: '#fff4e4', vig: 0.26, candleGlow: 1.0, shadowExt: 16, bloom: 1.1 },
  cal: { ...IN, az: 80, el: 30, sky: '#eef2ff', ground: '#6a4a3a', hemi: 1.35, sun: '#f6f0e4', sunI: 1.2, fog: '#2a2018', fogNear: 25, fogFar: 70, sat: 1.08, vig: 0.22, candleGlow: 0.3, shadowExt: 16, bloom: 0.9 },
  street: { az: 140, el: 38, sky: '#cfe0ff', ground: '#8a7a60', hemi: 1.25, sun: '#fff0d0', sunI: 1.6, fog: '#c8d8f0', fogNear: 60, fogFar: 700, skyTop: '#3a78d8', skyHor: '#d8e8ff', sat: 1.12, vig: 0.18, shadowExt: 40, candles: false, bloom: 0.8 },
  meadow: { az: 235, el: 22, sky: '#d8e0ff', ground: '#8a8a50', hemi: 1.2, sun: '#ffd8a0', sunI: 1.8, fog: '#e0d8c8', fogNear: 120, fogFar: 1500, skyTop: '#3a70d0', skyHor: '#ffe2b8', sunDisc: '#fff0d0', sunSize: 0.004, sat: 1.12, vig: 0.2, shadowExt: 40, candles: false, bloom: 0.9, mtn: '#f2e8e0' },
  fair: { az: 110, el: 16, sky: '#d0dcff', ground: '#7a7a58', hemi: 1.25, sun: '#ffe0b8', sunI: 1.7, fog: '#d8dcec', fogNear: 80, fogFar: 1200, skyTop: '#4a80d8', skyHor: '#f6e0c8', sat: 1.1, vig: 0.2, shadowExt: 40, candles: false, bloom: 0.9, mtn: '#f0e0e4' },
  twist: { az: 235, el: 22, sky: '#d8dcec', ground: '#7a7a60', hemi: 1.2, sun: '#f2e8d8', sunI: 1.4, fog: '#d8d8d8', fogNear: 120, fogFar: 1200, skyTop: '#6a88c0', skyHor: '#e8e4dc', sat: 0.98, vig: 0.34, shadowExt: 40, candles: false, bloom: 0.6, mtn: '#e8e8ec' },
  modern: { az: 255, el: 4, sky: '#a8a0e0', ground: '#5a4a60', hemi: 1.1, sun: '#ff9a6a', sunI: 0.9, fog: '#6a5a8a', fogNear: 90, fogFar: 1000, skyTop: '#1c2462', skyHor: '#ff9a72', sunDisc: '#ffc090', sunSize: 0.004, sat: 1.15, gain: '#fff0f0', vig: 0.26, shadowExt: 40, candleGlow: 1.1, bloom: 1.3, mtn: '#9a8ab0' },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const C = {}; for (const [id, a, b, , pA, lA, pB, lB, fov] of T) C[id] = [{ f: a, pos: pA, look: lA, fov }, { f: b, pos: pB, look: lB, fov, ease: ['h1', 'h2', 'h3', 'h4'].includes(id) ? 'easeOut' : 'linear' }];
const KICKS = [{ f: 658, a: 0.03 }, { f: 1311, a: 0.02 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(C[S.id], f, { kicks: KICKS }); c.flash = f >= 658 && f < 661 ? 0.35 * (1 - (f - 658) / 3) : 0; return c; };

// ---------- lens ----------
const dist = (a, c) => Math.hypot(a[0] - c[0], a[1] - c[1], a[2] - c[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f); const fo = (p, k = 7) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'h1': case 'royals': return fo(pl(0, 1.5, -11), 6);
    case 'ludwig': return fo(pl(-0.6, 1.6, -11.2), 7); case 'therese': return fo(pl(0.6, 1.55, -11.2), 7);
    case 'h2': return fo(st(-1.4, 1.5, -15), 5); case 'dance': return fo(st(-0.3, 1.4, -24.5), 6);
    case 'board': case 'reveal': return fo(pl(3.17, 2.2, -7.42), 6); case 'cal': return fo(pl(-8.9, 2.0, 4.5), 7); case 'beer': return fo(pl(1.0, 1.6, -6.6), 6);
    case 'finale': return fo(pl(2.0, 1.6, -7.0), 6); case 'royal': case 'wedding2': return fo(mw(0, 2.7, -14.6), 5);
    case 'sign': return fo(mw(14, 2.1, 7), 6); case 'bride': return fo(mw(15.6, 1.6, 7.6), 6); case 'again': return fo(mw(-40, 2.0, 9), 5);
    case 'cows': return fo(mw(-36.2, 1.2, 18), 6); case 'produce': return fo(mw(-24, 1.2, 19.3), 6); case 'annual': case 'later': return fo(mw(-18, 1.9, 7.3), 6);
    case 'funny': return fo(mw(-10, 1.6, 2.9), 7); case 'today': return fo(md(-0.6, 1.6, -26), 5); case 'remember': return fo(md(1.4, 1.6, 30), 7);
    case 'nexttime': return fo(md(0.5, 1.7, 30), 4); case 'married': return fo(pl(0, 1.6, -11.2), 5);
  }
  return { focus: 10, cinf: 0 }; };

// ---------- world state ----------
export const worldAt = (f) => { const S = shotAt(f), W = {}, id = S.id;
  if (['h1', 'royals', 'married'].includes(id)) W.confetti = pl(0, 0.2, -10.5);
  if (['h2', 'h3', 'munich', 'dance'].includes(id)) W.confetti = st(0, 0.5, id === 'h3' ? -4 : id === 'munich' ? -14 : -18);
  if (['finale', 'board', 'beer', 'reveal'].includes(id)) W.board = { x: f < 552 ? 0 : f < 575 ? 1 : f < 615 ? 2 : 3, reveal: f >= 648 };
  if (id === 'cal') W.cal = true;
  if (['y1811', 'returned', 'cows', 'produce', 'likethat'].includes(id)) { W.fair = true; W.arch = id === 'likethat' ? String(1811 + Math.floor((f - 1197) / 3)) : '1811'; }
  if (id === 'annual') W.years = String(1822 + Math.floor((f - 1264) / 2));
  if (id === 'later') W.years = String(Math.min(1899, 1810 + Math.floor((f - 1498) * 2.4)));
  if (['funny', 'original', 'later'].includes(id)) W.cheer = false;
  return W; };

// ---------- actors (2D cards) ----------
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => Tn.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), tilt: q(I.tilt, 1), bob: q(I.bob, 3), ...o, headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
const TINT = { palace: '#fff0dc', cal: '#fff8f0', street: '#ffffff', meadow: '#fff4e6', fair: '#fff6ee', twist: '#f2f0ee', modern: '#ffe2d8' };
const HCOAT = [['#7a4a2a', '#2a1a12'], ['#3a2a22', '#141010'], ['#c8b8a8', '#6a5a50'], ['#a8582a', '#4a2412']], SILK = ['#d0303a', '#2e7ed0', '#f2c84a', '#3a9a5a'];
export const actorsAt = (f, Tn) => {
  const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cam = camAt(f).pos;
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, ...ex }));
  const cheer = (k) => Math.sin(f * 0.35 + k) > 0 ? 'up' : 'wave';
  const horse = (i, x, z) => { const ph = Math.floor((f * 0.5 + i * 1.3)) % 4, [c1, c2] = HCOAT[i % 4], key = 'h' + i + ph;
    out.push({ key, draw: (p) => horseCard(p, ph, c1, c2, SILK[i % 4]), x, y: 0, z, s: 1.0, wide: true, tint, flip: cam[2] < z }); };
  const couple = (ex, ez, o = {}) => { A('ludwig', 11, { expr: o.le || 'happy', L: o.lL || 'hang', R: o.lR || 'wave', wv: f * 0.4, look: 0.3, blush: o.blush }, [ex - 0.55, o.y || 0, ez]);
    A('therese', 12, { expr: o.te || 'happy', L: o.tL || 'wave', R: o.tR || 'hang', wv: f * 0.4 + 1, look: -0.3, blush: true }, [ex + 0.55, o.y || 0, ez]); };
  switch (id) {
    case 'h1': case 'royals': couple(pl(0, 0, -11)[0], -11, {}); A('bav5', 31, { expr: 'happy', L: cheer(0), R: cheer(1), wv: f * 0.5 }, pl(-1.5, 0, -12.8)); A('herald', 32, { expr: 'smile_closed', L: 'hang', R: cheer(2), wv: f * 0.5 }, pl(1.55, 0, -12.7)); break;
    case 'married': couple(pl(0, 0, -11)[0], -11, { lL: 'up', tR: 'up' }); A('bav5', 31, { expr: 'happy', L: 'up', R: 'up' }, pl(-2.4, 0, -12.6)); A('bav4', 34, { expr: 'happy', L: 'wave', R: 'hang', wv: f * 0.5 }, pl(2.7, 0, -12.4)); break;
    case 'h2': A('bav1', 41, { expr: 'happy', L: 'hang', R: 'stein' }, st(-2.4, 0, -14)); A('bav2', 42, { expr: 'happy', L: cheer(1), R: 'hang', wv: f * 0.5, step: q((f * 0.06) % 1, 2) }, st(-0.7, 0, -15.6));
      A('bav3', 43, { expr: 'smile', L: 'stein', R: 'hang' }, st(-3.8, 0, -17.6)); A('bav4', 44, { expr: 'happy', L: 'hang', R: cheer(2), wv: f * 0.5 }, st(0.8, 0, -18.2)); break;
    case 'h3': { const ppl = ['bav2', 'bav5', 'bav3', 'bav1', 'bav6', 'bav4']; for (let i = 0; i < 6; i++) A(ppl[i], 150 + i, { expr: 'happy', L: i % 2 ? cheer(i) : 'stein', R: cheer(i + 1), wv: f * 0.5 + i }, st([-1.3, 1.2, -0.3, 2.2, -2.3, 0.8][i], 0, -7 - i * 1.6)); break; }
    case 'munich': { const ppl = ['bav1', 'bav2', 'bav3', 'bav4', 'bav5', 'bav6']; for (let i = 0; i < 12; i++) { const x = ((i * 37) % 9) - 4.5, z = -6 - i * 3.2;
        A(ppl[i % 6], 50 + i, { expr: i % 3 ? 'happy' : 'smile', L: i % 2 ? cheer(i) : 'hang', R: i % 3 === 0 ? 'stein' : cheer(i + 1), wv: f * 0.5 + i }, st(x, 0, z)); } break; }
    case 'dance': { const sp = Math.floor(f / 6) % 2; A('bav3', 61, { expr: 'happy', L: 'up', R: 'wave', wv: f * 0.6, step: q((f * 0.08) % 1, 2) }, st(-1.0, 0, -24.6), { flip: !!sp }); A('bav2', 62, { expr: 'happy', blush: true, L: 'wave', R: 'up', wv: f * 0.6, step: q((f * 0.08 + 0.5) % 1, 2) }, st(0.3, 0, -24.4), { flip: !sp });
      A('bav6', 63, { expr: 'smile', L: 'stein', R: 'hang' }, st(2.0, 0, -26.5)); A('bav4', 64, { expr: 'happy', L: 'hang', R: 'wave', wv: f * 0.5 }, st(-2.6, 0, -27.2)); break; }
    case 'h4': case 'today': { const dz = id === 'today' ? -26.5 : -2, ox = -0.8; A('lederhosen', 71, { expr: 'happy', L: 'hang', R: 'stein' }, md(-0.9 + ox, 0, dz)); A('dirndl', 72, { expr: 'happy', blush: true, L: 'stein', R: 'hang' }, md(0.7 + ox, 0, dz - 0.6));
      A('modern4', 73, { expr: 'smile_closed', L: 'stein', R: 'hang' }, md(-2.7 + ox, 0, dz - 4)); A('modern3', 74, { expr: 'happy', L: cheer(1), R: 'hang', wv: f * 0.5 }, md(2.4 + ox, 0, dz - 4.6)); break; }
    case 'gate': for (let i = 0; i < 6; i++) { const k = walk(f, 179, 1.1), z = 44.5 - i * 1.5 - (f - 179) * 0.03; A(['lederhosen', 'dirndl', 'modern3', 'modern4', 'lederhosen', 'dirndl'][i], 80 + i, { expr: 'happy', L: 'hang', R: i % 2 ? 'wave' : 'hang', wv: f * 0.4, step: q((k.phase + i * 0.3) % 1, 2) }, md(-2.6 + (i % 3) * 2.6, 0, z)); } break;
    case 'hall': couple(PALACE[0], pl(0, 0, -14)[2], { y: 0.7 }); A('herald', 32, { expr: 'smile_closed', L: 'hang', R: 'hang' }, pl(-3.4, 0, -11)); A('bav5', 31, { expr: 'smile', L: 'hang', R: 'hang' }, pl(3.3, 0, -10.5)); break;
    case 'ludwig': A('ludwig', 11, { expr: f < 312 ? 'smile' : 'happy', L: 'hang', R: 'hang', look: 0.2, headTilt: 4 }, pl(-0.6, 0, -11.2)); A('therese', 12, { expr: 'smile_closed', L: 'hang', R: 'hang', look: -0.6 }, pl(0.6, 0, -11.4)); break;
    case 'therese': A('therese', 12, { expr: 'happy', blush: true, L: 'hang', R: 'hang', look: -0.2, headTilt: -5 }, pl(0.6, 0, -11.2)); A('ludwig', 11, { expr: 'smile_closed', L: 'hang', R: 'hang', look: 0.6 }, pl(-0.6, 0, -11.4)); break;
    case 'walk': { const t = ramp(f, 356, 408), k = walk(f, 356, 0.9), z = lerp(-11, -7.2, t); couple(PALACE[0], pl(0, 0, z)[2], { lR: 'wave', tL: 'wave' });
      for (const [w, x, zz, sd] of [['bav5', -2.4, -6, 31], ['bav2', -2.6, -9, 33], ['herald', 2.4, -6.5, 32], ['bav4', 2.6, -9.5, 34]]) A(w, sd, { expr: 'happy', L: cheer(sd), R: 'hang', wv: f * 0.5 }, pl(x, 0, zz)); break; }
    case 'palace': couple(PALACE[0], pl(0, 0, -6)[2], {}); break;
    case 'finale': A('herald', 32, { expr: 'smirk', L: 'hang', R: 'present', look: 0.6 }, pl(2.0, 0, -7.0)); A('bav1', 41, { expr: 'curious', L: 'stein', R: 'hang', look: 0.5 }, pl(0.2, 0, -7.6)); break;
    case 'beer': A('bav1', 41, { expr: f < 615 ? 'curious' : 'worried', sweat: f >= 615, L: 'hang', R: 'steinLow', look: 0.6, headTilt: f >= 615 ? -6 : 0 }, pl(1.0, 0, -6.6)); break;
    case 'race': for (let i = 0; i < 4; i++) horse(i, -9 + (f - 658) * 0.6 - i * 2.4 + (i % 2) * 0.8, -1.6 + i * 1.0); break;
    case 'track': for (let i = 0; i < 4; i++) horse(i, -7 + (f - 768) * 0.58 - i * 2.4 + (i % 2) * 1.0, -1.8 + i * 1.1); break;
    case 'horses': for (let i = 0; i < 4; i++) horse(i, -11 + (f - 1727) * 0.45 - i * 1.7 + (i % 2) * 0.8, -1.6 + i * 1.0); break;
    case 'crowd': for (let i = 0; i < 4; i++) horse(i, -40 + (f - 720) * 0.6 - i * 3, -1.8 + i * 1.1); break;
    case 'royal': couple(0, mw(0, 0, -14.6)[2], { y: 1.4 }); A('herald', 32, { expr: 'smile_closed', L: 'hang', R: 'hang' }, mw(-2.6, 1.4, -15.4)); break;
    case 'wedding2': couple(0, mw(0, 0, -14.6)[2], { y: 1.4, lL: 'up', tR: 'up' }); break;
    case 'sign': break;
    case 'bride': A('therese', 12, { expr: 'happy', blush: true, L: 'hang', R: 'wave', wv: f * 0.4, look: 0.2, headTilt: -6 }, mw(15.6, 0, 7.6)); break;
    case 'enjoy': for (let i = 0; i < 6; i++) A(['bav1', 'bav2', 'bav3', 'bav4', 'bav6', 'bav5'][i], 90 + i, { expr: i % 2 ? 'happy' : 'amazed', L: cheer(i), R: i % 3 ? cheer(i + 2) : 'stein', wv: f * 0.5 + i }, mw(-4.9 + i * 0.75, 0, 9.5 + (i % 2) * 1.1)); break;
    case 'again': A('bav1', 41, { expr: 'happy', L: 'up', R: 'hang' }, mw(-41.6, 0, 12)); A('bav4', 44, { expr: 'happy', L: 'hang', R: 'up' }, mw(-38.4, 0, 12)); A('bav6', 46, { expr: 'amazed', L: cheer(3), R: cheer(4), wv: f * 0.5 }, mw(-40, 0, 12.8), { s: 0.8 }); break;
    case 'y1811': for (let i = 0; i < 3; i++) { const k = walk(f, 1021, 1.0); A(['farmerA', 'farmerB', 'bav3'][i], 100 + i, { expr: 'happy', L: 'hang', R: i === 1 ? 'wave' : 'hang', wv: f * 0.4, step: q((k.phase + i * 0.33) % 1, 2) }, mw(-31.5 + i * 1.5, 0, 26.5 - (f - 1021) * 0.03)); } break;
    case 'returned': for (let i = 0; i < 5; i++) { const k = walk(f, 1059, 1.0); A(['farmerA', 'bav2', 'bav3', 'farmerB', 'bav1'][i], 110 + i, { expr: 'happy', L: 'hang', R: i % 2 ? 'wave' : 'hang', wv: f * 0.4, step: q((k.phase + i * 0.2) % 1, 2) }, mw(-33 + (i % 3) * 1.4, 0, 21 - i * 1.4 - (f - 1059) * 0.04)); } break;
    case 'cows': out.push({ key: 'cowA' + q(Math.sin(f * 0.35) * 0.5 + 0.5, 3), draw: (p) => cowCard(p, Math.sin(f * 0.35) * 0.5 + 0.5, blinkAt(f, 81), 81), x: mw(-37.9, 0, 17.2)[0], y: 0, z: 17.2, s: 1.05, tint });
      out.push({ key: 'cowB' + q(Math.sin(f * 0.3 + 1) * 0.5 + 0.5, 3), draw: (p) => cowCard(p, Math.sin(f * 0.3 + 1) * 0.5 + 0.5, blinkAt(f, 84), 84), x: mw(-34.1, 0, 17.2)[0], y: 0, z: 17.2, s: 1.05, tint, flip: true });
      A('farmerA', 100, { expr: f < 1120 ? 'smile' : 'happy', L: 'hip', R: 'thumb', look: -0.4 }, mw(-36, 0, 19.4)); break;
    case 'produce': A('farmerB', 101, { expr: 'happy', blush: true, L: 'present', R: 'hang', look: 0.3 }, mw(-24.8, 0, 21.2)); break;
    case 'annual': for (let i = 0; i < 3; i++) A(['bav1', 'bav2', 'bav6'][i], 120 + i, { expr: 'happy', L: cheer(i), R: cheer(i + 1), wv: f * 0.5 }, mw(-18.9 + i * 0.75, 0, 9.4 + (i % 2) * 0.3), { s: 0.72 }); break;
    case 'funny': A('bav1', 41, { expr: 'sly', L: 'hang', R: 'steinLow', look: 0.0, headTilt: 6 }, mw(-10, 0, 2.9)); break;
    case 'original': A('bav1', 41, { expr: f < 1366 ? 'curious' : 'worried', L: 'shrug', R: 'shrug', look: 0.3 }, mw(-12.9, 0, 1.65)); break;
    case 'later': A('bav1', 41, { expr: 'snore', L: 'cross', R: 'cross', look: 0, headTilt: -10 }, mw(-19.2, 0, 10.2), { s: 0.85 }); break;
    case 'nexttime': A('lederhosen', 71, { expr: 'happy', L: 'point', R: 'stein', look: -0.4 }, md(-0.4, 0, 30.4)); A('dirndl', 72, { expr: f < 1566 ? 'curious' : 'smirk', L: 'hang', R: 'hip', look: -0.6 }, md(1.4, 0, 30.0)); break;
    case 'remember': A('dirndl', 72, { expr: 'smirk', L: 'up', R: 'hip', look: 0.2, headTilt: 5 }, md(1.4, 0, 30.0)); break;
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id;
  const dustAt = (x, z, k) => { const t = q(((f * 0.09 + k * 0.37) % 1), 3); out.push(FX('du' + k + t, (p) => Tn.fxDust(p, t, '#c8a878'), [x, 0.05, z], 0.5, { alpha: 0.8 })); };
  if (['race', 'track', 'horses', 'original', 'crowd'].includes(id)) for (const a of actorsAt(f, Tn)) if (a.wide) { dustAt(a.x - 1.1, a.z + 0.2, Math.round(a.z * 3)); }
  return out; };

// ---------- 2D horse (side view, galloping, with rider), drawn on a wide 1300x1000 card ----------
const horseCard = (p, ph, coat, dark, silk) => { const g = p.g, INK = '#17131a', lw = 9; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const leg = (hx, hy, kx, ky, fx, fy, col) => { g.strokeStyle = INK; g.lineWidth = 46 + lw * 2; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(fx, fy); g.stroke(); g.strokeStyle = col; g.lineWidth = 46; g.stroke();
    g.fillStyle = '#2a2220'; g.beginPath(); g.ellipse(fx + 8, fy + 6, 28, 18, 0, 0, 7); g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = INK; g.stroke(); };
  // gallop poses: [front-near, front-far, hind-near, hind-far] knee/foot offsets
  const P4 = [[[60, 140, 170, 230], [40, 150, 140, 250], [-40, 150, -150, 240], [-30, 160, -120, 250]], [[-10, 160, -40, 300], [10, 160, 30, 300], [10, 150, 40, 300], [-10, 160, 0, 300]],
    [[20, 170, 30, 310], [60, 150, 140, 240], [-60, 130, -180, 210], [-10, 160, -30, 305]], [[90, 110, 210, 160], [70, 120, 180, 180], [-80, 110, -200, 150], [-60, 120, -170, 170]]][ph];
  const bob = [0, 14, 6, -10][ph], by = 590 + bob;
  // far legs (darker) behind body
  leg(800, by + 40, 800 + P4[1][0], by + 40 + P4[1][1] * 0.7, 800 + P4[1][2], Math.min(975, by + P4[1][3] * 1.25), dark);
  leg(430, by + 40, 430 + P4[3][0], by + 40 + P4[3][1] * 0.7, 430 + P4[3][2], Math.min(975, by + P4[3][3] * 1.25), dark);
  // tail
  g.fillStyle = dark; g.beginPath(); g.moveTo(330, by - 60); g.quadraticCurveTo(200, by - 40 + bob, 150, by + 90 - bob * 2); g.quadraticCurveTo(250, by + 10, 330, by - 10); g.fill(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  // body + neck + head
  g.fillStyle = coat; g.beginPath(); g.ellipse(620, by, 300, 128, -0.04, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(820, by - 90); g.quadraticCurveTo(900, by - 250, 990, by - 300); g.lineTo(1060, by - 250); g.quadraticCurveTo(960, by - 140, 930, by - 10); g.closePath(); g.fill(); g.stroke();
  g.save(); g.translate(1040, by - 260); g.rotate(0.62); g.beginPath(); g.ellipse(40, 0, 120, 52, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = dark; g.beginPath(); g.ellipse(140, 6, 24, 30, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = coat; for (const dx of [0, 26]) { g.beginPath(); g.moveTo(985 + dx, by - 300); g.lineTo(1000 + dx, by - 370); g.lineTo(1025 + dx, by - 300); g.closePath(); g.fill(); g.stroke(); }
  g.fillStyle = INK; g.beginPath(); g.arc(1060, by - 255, 11, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(1064, by - 259, 4, 0, 7); g.fill();
  g.fillStyle = dark; g.beginPath(); g.moveTo(830, by - 110); g.quadraticCurveTo(890, by - 260, 990, by - 310); g.quadraticCurveTo(930, by - 230 + bob, 870, by - 80); g.closePath(); g.fill();
  // saddle cloth + near legs
  g.fillStyle = silk; g.beginPath(); g.roundRect(560, by - 120, 150, 120, 14); g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = INK; g.stroke(); g.lineWidth = lw;
  leg(780, by + 50, 780 + P4[0][0], by + 50 + P4[0][1] * 0.7, 780 + P4[0][2], Math.min(975, by + P4[0][3] * 1.25), coat);
  leg(450, by + 50, 450 + P4[2][0], by + 50 + P4[2][1] * 0.7, 450 + P4[2][2], Math.min(975, by + P4[2][3] * 1.25), coat);
  // rider: crouched, silk jacket, cap
  const rx = 650, ry = by - 150; g.fillStyle = '#f2efe6'; g.beginPath(); g.moveTo(rx - 20, ry + 20); g.quadraticCurveTo(rx + 60, ry + 60, rx + 110, ry + 120); g.lineWidth = 34 + lw * 2; g.strokeStyle = INK; g.stroke(); g.lineWidth = 34; g.strokeStyle = '#f2efe6'; g.stroke();
  g.fillStyle = '#2a2220'; g.beginPath(); g.ellipse(rx + 118, ry + 128, 30, 16, 0.4, 0, 7); g.fill(); g.lineWidth = lw * 0.8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = silk; g.lineWidth = lw; g.save(); g.translate(rx + 10, ry - 70); g.rotate(0.7); g.beginPath(); g.ellipse(0, 0, 110, 62, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  g.strokeStyle = INK; g.lineWidth = 26 + lw * 2; g.beginPath(); g.moveTo(rx + 40, ry - 100); g.lineTo(rx + 160, ry - 60); g.lineTo(rx + 230, ry - 30); g.stroke(); g.strokeStyle = silk; g.lineWidth = 26; g.stroke();
  g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(rx + 230, ry - 30); g.lineTo(1050, by - 230); g.stroke();
  g.fillStyle = '#fbf7f2'; g.lineWidth = lw; g.beginPath(); g.ellipse(rx + 90, ry - 175, 62, 70, 0.2, 0, 7); g.fill(); g.stroke();
  g.fillStyle = silk; g.beginPath(); g.ellipse(rx + 85, ry - 215, 64, 40, 0.2, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.ellipse(rx + 150, ry - 200, 36, 10, 0.25, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; for (const dx of [0, 34]) { g.beginPath(); g.arc(rx + 100 + dx, ry - 172, 7, 0, 7); g.fill(); } g.lineWidth = 5; g.beginPath(); g.arc(rx + 118, ry - 140, 16, 0.2, Math.PI - 0.2); g.stroke();
  g.restore(); };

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
  const head = () => { g.moveTo(215, 390); g.quadraticCurveTo(300, 345, 385, 390); g.quadraticCurveTo(400, 500, 372, 590); g.lineTo(228, 590); g.quadraticCurveTo(200, 500, 215, 390); };
  shape(head, '#f2ece2'); g.save(); g.beginPath(); head(); g.clip(); g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(seed % 2 ? 250 : 350, 420, 55, 62, 0.3, 0, 7); g.fill(); g.restore();
  g.beginPath(); head(); g.lineWidth = lw; g.strokeStyle = INK; g.stroke();
  // prize rosette
  g.fillStyle = '#2e7ed0'; g.beginPath(); g.arc(420, 640, 46, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f2c84a'; g.beginPath(); g.arc(420, 640, 24, 0, 7); g.fill(); g.stroke();
  for (const dx of [-16, 16]) { g.fillStyle = '#2e7ed0'; g.beginPath(); g.moveTo(420 + dx - 12, 680); g.lineTo(420 + dx + 12, 680); g.lineTo(420 + dx + 6, 760); g.lineTo(420 + dx, 740); g.lineTo(420 + dx - 6, 760); g.closePath(); g.fill(); g.stroke(); }
  const my = 575 + chew * 8; shape(() => g.ellipse(300 + (chew - 0.5) * 10, my, 92, 52, 0, 0, 7), '#f0b4aa');
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(300 + s * 32 + (chew - 0.5) * 10, my - 8, 10, 14, 0, 0, 7); g.fill(); }
  for (const s of [-1, 1]) { if (blink) { g.beginPath(); g.moveTo(300 + s * 52 - 16, 455); g.lineTo(300 + s * 52 + 16, 455); g.lineWidth = 7; g.stroke(); }
    else { g.beginPath(); g.arc(300 + s * 52, 455, 13, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(300 + s * 52 + 4, 450, 4, 0, 7); g.fill(); g.fillStyle = INK; } }
  g.restore(); };
