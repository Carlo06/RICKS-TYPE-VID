// Gravity x10 -- "What if Earth's gravity suddenly became ten times stronger?" Voice 1.2x, 42.66 s; picture 1280 frames (0..1279).
// Hero: the yellow-shirt / blue-shorts / red-cap man (outfit 'capman').
import { camFromKeys, idle, blinkAt, q, M as E, lerp, clamp } from './motion.js';
import { SUB, SQ, SPACE } from './places.js';
export const FPS = 30, DECK = 0, TOTAL = 1280;
const off = (o) => (x, y, z) => [o[0] + x, o[1] + y, o[2] + z];
const su = off(SUB), sq = off(SQ), sp = off(SPACE);
const va = (a, b) => a.map((v, i) => v + b[i]), vs = (a, b) => a.map((v, i) => v - b[i]), vm = (a, m) => a.map((v) => v * m), vl = (a) => Math.hypot(...a), vn = (a) => vm(a, 1 / (vl(a) || 1));
const vx = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const INK = '#1a1418';

// [id, a, b, light]
const T = [
  ['a1', 0, 46, 'day'], ['a2', 47, 89, 'day'], ['b1', 90, 150, 'day'], ['c1', 151, 203, 'dayLow'],
  ['d1', 204, 238, 'dayLow'], ['d2', 239, 275, 'day'], ['e1', 276, 330, 'med'], ['f1', 331, 379, 'gray'],
  ['g1', 380, 427, 'sky'], ['g2', 428, 475, 'sky2'], ['h1', 476, 523, 'alarm'], ['i1', 524, 563, 'dayLow'], ['i2', 564, 605, 'astro'],
  ['j1', 606, 645, 'dayLow'], ['j2', 646, 683, 'dayLow'], ['k1', 684, 744, 'day'], ['l1', 745, 798, 'tower'], ['m1', 799, 856, 'day'],
  ['n1', 857, 877, 'dayLow'], ['o1', 878, 922, 'skyChange'], ['p1', 923, 988, 'space'], ['q1', 989, 1052, 'diag'], ['r1', 1053, 1117, 'space2'],
  ['s1', 1118, 1184, 'dusk'], ['t1', 1185, 1279, 'day'],
];
export const SHOTS = T.map(([id, a, b, light]) => ({ id, a, b, light }));
export const shotAt = (f) => SHOTS.find((x) => f >= x.a && f <= x.b) || SHOTS[SHOTS.length - 1];

// ---------- lights ----------
const DAY = { az: 120, el: 38, sky: '#e0ecff', ground: '#7a6a50', hemi: 1.15, sun: '#fff2dc', sunI: 2.7, fog: '#cfe0f0', fogNear: 60, fogFar: 420, skyTop: '#4a8ee0', skyHor: '#d8ecff', sat: 1.15, vig: 0.32, shadowExt: 18, candles: false, clouds: true, bloom: 1.3, gain: '#fffaf2', sunSize: 0 };
const IN = { az: 160, el: 70, sky: '#f4f0e0', ground: '#6a5a4a', hemi: 1.15, sun: '#fff0d8', sunI: 2.2, fog: '#3a3530', fogNear: 25, fogFar: 70, skyTop: '#2a2420', skyHor: '#3a3028', sat: 1.12, vig: 0.42, shadowExt: 6, candles: false, clouds: false, bloom: 1.6, gain: '#fff6e8', sunSize: 0 };
const BLACK = { ...IN, hemi: 0.2, sunI: 0.2, skyTop: '#000000', skyHor: '#000000', fog: '#000000', vig: 0.5 };
export const LIGHTS = {
  day: { ...DAY }, dayLow: { ...DAY, az: 150, el: 30, sun: '#ffeccc', gain: '#fff6ea', vig: 0.38 },
  gray: { ...DAY, az: 150, el: 30, vig: 0.4 },
  sky: { ...DAY, az: 60, el: 50, skyTop: '#2e78d8', skyHor: '#bfe0ff', bloom: 1.5 }, sky2: { ...DAY, az: 250, el: 40, skyTop: '#2a6ad0', skyHor: '#c8e4ff', bloom: 1.5, vig: 0.4 },
  alarm: { ...DAY, az: 150, el: 30, gain: '#ffd8cc', sat: 1.25, vig: 0.55, bloom: 1.6 },
  tower: { ...DAY, az: 200, el: 55, skyTop: '#3a6ab0', skyHor: '#c8d8ec', fog: '#c8d4e4', sat: 1.08, vig: 0.42 },
  skyChange: { ...DAY, az: 160, el: 22 }, dusk: { ...DAY, az: 230, el: 16, sun: '#ffb27a', sunI: 2.4, skyTop: '#3a5aa8', skyHor: '#f8c898', hemi: 0.95, gain: '#fff0e4', vig: 0.42, bloom: 1.7 },
  space: { ...IN, clouds: false, stars: 2, skyTop: '#000000', skyHor: '#03040a', az: 150, el: 15, sky: '#8098c8', ground: '#101018', hemi: 0.35, sun: '#fff4e0', sunI: 3.0, fog: '#000000', fogNear: 3000, fogFar: 6000, sat: 1.15, vig: 0.3, bloom: 1.4, shadowExt: 30 },
  med: { ...BLACK, vig: 0.6 }, astro: { ...BLACK }, diag: { ...BLACK },
};
LIGHTS.space2 = { ...LIGHTS.space, az: 120, el: 20 };
export const lightFor = (S, f) => { const L = { ...LIGHTS[S.light] }; f = f ?? S.a;
  if (S.id === 'f1') { const k = E.smooth(ramp(f, 336, 372)); L.sat = lerp(1.15, 0.0, k); L.vig = lerp(0.4, 1.05, k); L.gain = k > 0.5 ? '#e8e8e8' : L.gain; }
  if (S.id === 'o1') { const k = E.smooth(ramp(f, 884, 918)); const mix = (a, b) => { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
    L.skyTop = mix('#4a8ee0', '#14245a'); L.skyHor = mix('#d8ecff', '#7aa0d8'); L.fog = mix('#cfe0f0', '#8aa4c8'); L.sunI = lerp(2.7, 1.8, k); L.hemi = lerp(1.15, 0.85, k); }
  return L; };
const TINT = { alarm: '#ffe8e2' };

// ---------- camera ----------
const K = (f, pos, look, fov = 50, ease) => ({ f, pos, look, fov, ...(ease ? { ease } : {}) });
const HS = 0.85, HX = 5.15, HZ = 3.0, HP = su(HX, 0.16, HZ);
const a1cam = (t) => ({ pos: su(2.85 + 0.003 * t, 1.42, 2.75), look: su(HX, 1.3, 3.05), fov: 42 - 0.035 * t });
// lying body: feet F, head direction h, face normal n (toward the street camera), fall angle a
const LIFT = 0.19, F0 = su(HX, 0.16, HZ), H0 = [0, 0, -1], N0 = [-1, 0, 0];
const lieBasis = (h, n, a) => { const Y = vn(va(vm([0, 1, 0], Math.cos(a)), vm(h, Math.sin(a)))), X = vx(Y, n); return [X, Y, n]; };
const fallA = (f) => f < 178 ? 0.06 * E.smooth(ramp(f, 166, 178)) : (Math.PI / 2) * E.easeIn(ramp(f, 178, 188)) - 0.07 * Math.sin(Math.PI * ramp(f, 188, 195));
const HEAD = su(HX, 0.16 + LIFT + 0.02, HZ - 1.25), CHEST = su(HX, 0.16 + LIFT + 0.02, HZ - 0.95);
const C = {
  a2: [K(47, su(2.0, 0.32, 8.2), su(5.3, 1.45, 2.6), 58), K(89, su(2.15, 0.34, 7.7), su(5.3, 1.4, 2.6), 54, 'linear')],
  b1: [K(90, su(2.35, 1.3, 1.6), su(HX, 1.15, 2.75), 46), K(150, su(2.5, 1.25, 1.75), su(HX, 1.1, 2.75), 43, 'linear')],
  c1: [K(151, su(2.3, 0.32, 4.4), su(HX, 0.8, 2.5), 58), K(203, su(2.45, 0.3, 4.2), su(HX, 0.55, 2.4), 56, 'linear')],
  d1: [K(204, su(2.9, 1.05, 1.55), su(HX, 0.45, 1.85), 44), K(238, su(3.0, 1.0, 1.6), su(HX, 0.45, 1.85), 41, 'linear')],
  d2: [K(239, su(1.2, 1.1, -4.5), su(11.5, 2.8, 0.8), 52), K(275, su(1.35, 1.1, -4.1), su(11.5, 2.6, 0.8), 50, 'linear')],
  f1: [K(331, su(HX - 0.25, 0.42, HZ - 1.5), su(HX + 5, 3.6, HZ - 3.0), 62), K(379, su(HX - 0.25, 0.42, HZ - 1.5), su(HX + 5, 3.9, HZ - 2.4), 64, 'linear')],
  g1: [K(380, su(3.5, 1.0, 4.5), su(4.5, 14, -10), 62), K(427, su(3.5, 1.0, 4.5), su(5.0, 14.5, -10), 60, 'linear')],
  g2: [K(428, su(2.0, 1.2, 6.0), su(-3, 12, -6), 50), K(475, su(2.0, 1.2, 6.0), su(-2.4, 12.4, -6), 46, 'linear')],
  h1: [K(476, su(2.6, 0.9, 1.5), su(HX, 0.45, 1.85), 46), K(489, su(3.1, 0.75, 1.6), su(HX, 0.45, 1.85), 42, 'easeOut'), K(523, su(3.2, 0.72, 1.62), su(HX, 0.45, 1.85), 40, 'linear')],
  i1: [K(524, su(2.2, 1.5, 2.3), su(HX, 0.3, 2.2), 50), K(563, su(2.35, 1.45, 2.25), su(HX, 0.3, 2.2), 48, 'linear')],
  j1: [K(606, su(3.0, 0.62, 1.7), su(HX, 0.45, 1.75), 42), K(645, su(3.1, 0.6, 1.72), su(HX, 0.45, 1.75), 39, 'linear')],
  j2: [K(646, su(3.0, 0.95, 2.4), su(HX, 0.45, 1.95), 46), K(683, su(3.1, 0.9, 2.35), su(HX, 0.45, 1.95), 43, 'linear')],
  k1: [K(684, su(1.6, 0.5, 2.9), su(-2.75, 0.45, 7.0), 46), K(744, su(1.4, 0.45, 3.4), su(-2.75, 0.4, 7.0), 42, 'linear')],
  l1: [K(745, sq(11.5, 1.2, 1.5), sq(18, 16, -3.3), 72), K(798, sq(11.8, 1.2, 1.0), sq(18, 17, -3.3), 68, 'linear')],
  m1: [K(799, su(3.4, 1.3, -34.8), su(-5.0, 3.6, -42.6), 54), K(856, su(3.2, 1.25, -35.3), su(-5.0, 3.4, -42.6), 52, 'linear')],
  n1: [K(857, su(4.45, 0.3, -4.35), su(5.3, 0.22, -5.6), 40), K(877, su(4.5, 0.3, -4.4), su(5.3, 0.22, -5.6), 38, 'linear')],
  o1: [K(878, su(0.0, 0.9, 16), su(0.0, 9.0, -40), 62), K(922, su(0.0, 0.85, 14.5), su(0.0, 9.5, -40), 60, 'linear')],
  p1: [K(923, sp(10, 6, 44), sp(0, 0, 0), 50), K(988, sp(8, 5, 38), sp(0, 0, 0), 50, 'linear')],
  r1: [K(1053, sp(4, -2, 64), sp(4, 30, 0), 60), K(1117, sp(4, -2, 60), sp(4, 30, 0), 60, 'linear')],
  s1: [K(1118, su(2.8, 0.9, 1.6), su(HX, 0.5, 1.7), 44), K(1184, su(2.95, 0.85, 1.62), su(HX, 0.5, 1.7), 41, 'linear')],
};
const KICKS = [{ f: 0, a: 0.02 }, { f: 61, a: 0.06 }, { f: 188, a: 0.07 }, { f: 262, a: 0.05 }, { f: 485, a: 0.05 }, { f: 660, a: 0.04 }, { f: 714, a: 0.05 }, { f: 812, a: 0.05 }];
const WHIPS = [{ f: 90, s: 1 }, { f: 331, s: -1 }, { f: 684, s: 1 }, { f: 799, s: -1 }, { f: 1118, s: 1 }];
const yawAbout = (pos, look, a) => { const dx = look[0] - pos[0], dz = look[2] - pos[2], cs = Math.cos(a), sn = Math.sin(a); return [pos[0] + dx * cs - dz * sn, look[1], pos[2] + dx * sn + dz * cs]; };
const SHAKE = { a2: 0.4, c1: 0.4, h1: 0.5, i2: 0.6, l1: 0.6, k1: 0.3 };
export const camAt = (f) => { const S = shotAt(f), id = S.id; let cm;
  if (typeof window !== 'undefined' && window.__cam) return { flash: 0, whip: 0, roll: 0, ...window.__cam };
  if (id === 'a1') cm = a1cam(f);
  else if (id === 't1') cm = a1cam(f - TOTAL);
  else if (C[id]) cm = camFromKeys(C[id], f, { kicks: KICKS });
  else cm = { pos: su(3, 1.5, 3), look: su(5, 1.5, 3), fov: 50 };     // full-screen overlay shots
  for (const kk of KICKS) { const d = f - kk.f; if (d >= 0 && d < 7) cm.roll = (cm.roll || 0) + (Math.round(d) % 2 ? -1 : 1) * kk.a * (1 - d / 7) * 20; }
  cm.flash = 0; cm.whip = 0; cm.roll = cm.roll || 0;
  if (id === 'd1' || id === 'h1' || id === 's1' || id === 'j1') cm.roll += -6; if (id === 'l1') cm.roll += 4;
  const sh = (SHAKE[id] || 0) * (id === 'a2' ? ramp(f, 60, 62) : id === 'c1' ? ramp(f, 186, 188) * (1 - ramp(f, 188, 200)) : 1);
  if (sh) { cm.pos = va(cm.pos, [0.02 * sh * Math.sin(f * 1.7), 0.016 * sh * Math.sin(f * 2.3 + 1), 0.016 * sh * Math.sin(f * 1.3 + 2)]); cm.roll += 0.6 * sh * Math.sin(f * 0.9); }
  if (f >= 61 && f < 67) cm.flash = 0.35 * (1 - (f - 61) / 6);
  if (f >= 188 && f < 192) cm.flash = 0.2 * (1 - (f - 188) / 4);
  for (const w of WHIPS) { const d = f - w.f; if (d >= -3 && d < 0) { const kk = (d + 4) / 4; cm.look = yawAbout(cm.pos, cm.look, w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } else if (d >= 0 && d < 3) { const kk = (3 - d) / 3; cm.look = yawAbout(cm.pos, cm.look, -w.s * 0.45 * kk * kk); cm.whip = 90 * kk; } }
  return cm; };
const camBasis = (cm) => { const fw = vn(vs(cm.look, cm.pos)); let rt = vn(vx(fw, [0, 1, 0])), up = vx(rt, fw); const r = (cm.roll || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
  return { fw, rt: va(vm(rt, c), vm(up, s)), up: va(vm(up, c), vm(rt, -s)) }; };
const scr = (cm, sx, sy, hFrac, d = 3) => { const B = camBasis(cm), hh = d * Math.tan(cm.fov * Math.PI / 360), s = hFrac * 2 * hh / 2.25;
  const P = va(va(va(cm.pos, vm(B.fw, d)), vm(B.rt, sx * hh * 0.5625)), vm(B.up, sy * hh - 1.125 * s)); return { pos: P, s }; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const S = shotAt(f), Cm = camAt(f), fo = (p, k = 3) => ({ focus: dist(Cm.pos, p), cinf: k });
  switch (S.id) {
    case 'a1': case 't1': return fo(su(HX, 1.4, HZ), 4); case 'b1': return fo(su(HX, 1.3, HZ), 3.5);
    case 'd1': case 'h1': case 'j1': case 's1': return fo(HEAD, 4); case 'j2': return fo(CHEST, 4); case 'i1': return fo(CHEST, 2.5);
    case 'f1': return { focus: 3, cinf: 1 + 5 * ramp(f, 340, 375) };
    case 'k1': return fo(su(-2.75, 0.5, 7.0), 2.5); case 'n1': return fo(su(5.3, 0.4, -5.0), 4);
    default: return { focus: 10, cinf: 0 };
  } };

// ---------- world ----------
const HIDE = new Proxy({}, { get: () => ({ hide: true }) });
export const worldAt = (f) => { const S = shotAt(f), id = S.id; const W = { crowd: HIDE, hypo: false, fence: 0, wind: 0.03, windDir: [0.6, 0, 0.8], windSpd: 1, debris: 0, cloudSpd: 0.0, cloudCol: '#f6f6fa', earths: [0, 0], rays: [0, 0], ir: [0, 0], heat: 0, flare: 0 };
  W.temp = 24; W.door = 0; W.curt = 0; W.curtGlow = 0; W.power = true; W.acAir = false; W.acTxt = ''; W.cfanAng = 0; W.sfanAng = 0; W.sfanOsc = 0; W.inTemp = 24; W.clock = 0; W.fdoor = 0; W.doorGlow = 0; W.glass = false;
  W.jng = { on: false }; W.arena = { on: false }; W.box = { on: false }; W.kh = {};
  W.squash = f >= 712 ? E.back(ramp(f, 712, 722)) : 0;
  W.limb = id === 'm1' ? (f < 811 ? 0.3 * ramp(f, 800, 811) : 0.3 + 0.7 * ramp(f, 811, 830)) : f > 856 ? 1 : 0;
  if (id === 'm1') W.wind = 0.12;
  W.panes = id === 'l1' ? 1 : 0; W.crack = id === 'l1' ? 0.33 * E.smooth(ramp(f, 760, 785)) : 0;
  W.atmo = id === 'p1' ? lerp(1.16, 1.025, E.smooth(ramp(f, 930, 978))) : id === 'r1' ? 1.025 : 1.1;
  W.jup = id === 'r1' ? sp(0, 75, -70) : null;
  W.spin = 0.4 + f * 0.0015; W.cloudSpd = id === 'o1' ? -0.002 : 0;
  return W; };

// ---------- FX drawers (600 x 1000 design canvas; wide cards 1300 x 1000) ----------
const font = (n) => `900 ${n}px Arial Black, Arial`;
const tagFX = (t1, col, fg = '#ffffff', k = 1, t2) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.scale(k, k); g.lineJoin = 'round';
  g.font = font(150); const w = Math.max(g.measureText(t1).width, t2 ? g.measureText(t2).width : 0) + 120, h = t2 ? 380 : 220;
  g.fillStyle = col; g.strokeStyle = INK; g.lineWidth = 16; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 60); g.fill(); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (t2) { g.fillText(t1, 0, -82); g.fillText(t2, 0, 88); } else g.fillText(t1, 0, 8); g.restore(); };
// G-force dial: needle value v (0..10)
const gaugeFX = (v, hot) => (p) => { const g = p.g; g.save(); g.translate(300, 430); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = '#1e2430'; g.strokeStyle = INK; g.lineWidth = 18; g.beginPath(); g.arc(0, 0, 265, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(0, 0, 228, 0, 7); g.fill();
  const A = (x) => Math.PI * (0.75 + 1.5 * x / 10);
  g.lineWidth = 34; for (const [a, b, c] of [[0, 3, '#3aa85a'], [3, 7, '#f2c230'], [7, 10, '#e8302a']]) { g.strokeStyle = c; g.beginPath(); g.arc(0, 0, 188, A(a), A(b)); g.stroke(); }
  g.strokeStyle = INK; for (let k = 0; k <= 10; k++) { const a = A(k); g.lineWidth = k % 5 ? 6 : 10; g.beginPath(); g.moveTo(Math.cos(a) * 150, Math.sin(a) * 150); g.lineTo(Math.cos(a) * 205, Math.sin(a) * 205); g.stroke(); }
  g.fillStyle = INK; g.font = font(44); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const k of [0, 5, 10]) { const a = A(k); g.fillText(String(k), Math.cos(a) * 112, Math.sin(a) * 112); }
  g.font = font(54); g.fillText('G', 0, 120);
  const a = A(clamp(v / 10) * 10); g.strokeStyle = INK; g.lineWidth = 26; g.beginPath(); g.moveTo(-Math.cos(a) * 30, -Math.sin(a) * 30); g.lineTo(Math.cos(a) * 196, Math.sin(a) * 196); g.stroke();
  g.strokeStyle = hot ? '#e8302a' : '#e86a1e'; g.lineWidth = 12; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill();
  g.restore(); g.save(); g.translate(300, 830); const txt = (v >= 9.95 ? '10' : v < 1.05 ? '1' : v.toFixed(1)) + ' G'; g.font = font(150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.lineWidth = 26; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = hot ? '#ff4a3a' : '#ffffff'; g.fillText(txt, 0, 0); g.restore(); };
const horseFX = (ph) => (p) => { const g = p.g; g.save(); g.translate(300, 560); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = 14; const B = '#9a5a2e', D = '#5a3418';
  for (const [x, s] of [[-150, 1], [-100, -1], [120, 1], [170, -1]]) { g.fillStyle = s > 0 ? B : '#7a4520'; g.beginPath(); g.roundRect(x - 22, 20, 44, 250, 18); g.fill(); g.stroke(); g.fillStyle = D; g.beginPath(); g.roundRect(x - 26, 250, 52, 34, 8); g.fill(); g.stroke(); }
  g.fillStyle = B; g.beginPath(); g.ellipse(0, 0, 230, 120, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(150, -60); g.quadraticCurveTo(210, -200, 250, -300); g.lineTo(330, -250); g.quadraticCurveTo(300, -140, 230, 40); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(300, -290, 110, 56, 0.45, 0, 7); g.fill(); g.stroke(); g.fillStyle = D; g.beginPath(); g.moveTo(170, -150); g.quadraticCurveTo(190, -300, 250, -330); g.lineTo(230, -260); g.quadraticCurveTo(200, -200, 200, -120); g.fill();
  g.beginPath(); g.moveTo(-220, -30); g.quadraticCurveTo(-330, 40 + 20 * Math.sin(ph * 6.28), -300, 200); g.lineWidth = 34; g.strokeStyle = D; g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(300, -310, 16, 0, 7); g.fill(); g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(305, -310, 8, 0, 7); g.fill();
  g.beginPath(); g.moveTo(240, -330); g.lineTo(255, -385); g.lineTo(275, -335); g.fillStyle = B; g.lineWidth = 10; g.fill(); g.stroke(); g.restore(); };
const arrowFX = (k) => (p) => { const g = p.g; g.save(); g.translate(300, 500); g.lineJoin = 'round'; g.globalAlpha = k; g.fillStyle = '#e8302a'; g.strokeStyle = INK; g.lineWidth = 16;
  g.beginPath(); g.moveTo(-60, -440); g.lineTo(60, -440); g.lineTo(60, 200); g.lineTo(150, 200); g.lineTo(0, 440); g.lineTo(-150, 200); g.lineTo(-60, 200); g.closePath(); g.fill(); g.stroke(); g.restore(); };
const puffFX = (t, col = '220,214,204') => (p) => { const g = p.g; g.save(); for (let i = 0; i < 9; i++) { const a = -Math.PI + (i / 8) * Math.PI, r = 60 + 240 * t, x = 300 + Math.cos(a) * r * 1.3, y = 900 + Math.sin(a) * r * 0.5, s = 60 + 70 * t;
    g.fillStyle = `rgba(${col},${(0.85 * (1 - t)).toFixed(2)})`; g.beginPath(); g.arc(x, y, s, 0, 7); g.fill(); } g.restore(); };
const starsFX = (ph) => (p) => { const g = p.g; g.save(); g.translate(300, 500); g.lineJoin = 'round'; for (let i = 0; i < 4; i++) { const a = ph * 6.28 + i * 1.57, x = Math.cos(a) * 200, y = Math.sin(a) * 60;
    g.save(); g.translate(x, y); g.fillStyle = '#ffd84a'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 26 : 62, b = k * 0.628 - 1.57; g.lineTo(Math.cos(b) * r, Math.sin(b) * r); } g.closePath(); g.fill(); g.stroke(); g.restore(); } g.restore(); };
// medical: heart pumping, blood arrow climbs toward the brain and stalls; head dims
const medFX = (k, t) => (p) => { const g = p.g; g.save(); const bg = g.createRadialGradient(300, 470, 40, 300, 500, 620); bg.addColorStop(0, '#16263c'); bg.addColorStop(1, '#03060c'); g.fillStyle = bg; g.fillRect(-20, -20, 640, 1040);
  g.strokeStyle = 'rgba(90,150,210,.10)'; g.lineWidth = 2; for (let y = 0; y < 1000; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(600, y); g.stroke(); }
  const body = new Path2D(); body.ellipse(300, 150, 62, 76, 0, 0, 7); body.moveTo(262, 220); body.roundRect(258, 214, 84, 40, 14); body.roundRect(190, 244, 220, 330, 90);
  body.roundRect(140, 260, 56, 300, 28); body.roundRect(404, 260, 56, 300, 28); body.roundRect(212, 540, 76, 400, 34); body.roundRect(312, 540, 76, 400, 34);
  g.fillStyle = 'rgba(120,180,240,.14)'; g.fill(body); g.shadowColor = 'rgba(120,190,255,.9)'; g.shadowBlur = 24; g.strokeStyle = 'rgba(150,205,255,.85)'; g.lineWidth = 5; g.stroke(body); g.shadowBlur = 0;
  const b = Math.max(0, Math.sin(t * 0.7)) ** 3, br = 1 - 0.85 * k; // brain glow fades
  g.save(); g.shadowColor = `rgba(255,150,200,${br.toFixed(2)})`; g.shadowBlur = 40; g.fillStyle = `rgba(255,140,190,${(0.85 * br).toFixed(2)})`; g.beginPath(); g.ellipse(300, 132, 46, 38, 0, 0, 7); g.fill(); g.restore();
  g.save(); g.translate(300, 350); g.scale(0.42 + 0.06 * b, 0.42 + 0.06 * b); g.shadowColor = '#ff3a2a'; g.shadowBlur = 50; g.fillStyle = '#e8302a'; g.beginPath(); g.moveTo(0, 170); g.bezierCurveTo(-260, 10, -220, -200, -110, -200); g.bezierCurveTo(-40, -200, 0, -150, 0, -100); g.bezierCurveTo(0, -150, 40, -200, 110, -200); g.bezierCurveTo(220, -200, 260, 10, 0, 170); g.closePath(); g.fill(); g.restore();
  // blood arrow: climbs from the heart, falls back short of the head
  const top = 300 - 190 * Math.min(1, k * 1.6) + 60 * Math.max(0, k - 0.62) / 0.38; g.strokeStyle = '#ff3a2a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(300, 300); g.lineTo(300, top); g.stroke();
  g.fillStyle = '#ff3a2a'; g.beginPath(); g.moveTo(272, top + 6); g.lineTo(328, top + 6); g.lineTo(300, top - 34); g.fill();
  if (k > 0.62) { const a = Math.min(1, (k - 0.62) / 0.15); g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.beginPath(); g.moveTo(250, 190); g.lineTo(350, 250); g.moveTo(350, 190); g.lineTo(250, 250); g.stroke(); g.globalAlpha = 1; }
  g.restore(); };
// fighter jet (wide card 1300 x 1000), nose to the right, pilot head in the canopy
const jetFX = (fl) => (p) => { const g = p.g; g.save(); g.translate(650, 500); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 14;
  g.fillStyle = `rgba(255,${150 + 60 * fl | 0},60,.9)`; g.beginPath(); g.moveTo(-520, -30); g.lineTo(-640 - 80 * fl, 0); g.lineTo(-520, 30); g.fill();
  g.fillStyle = '#8a96a6'; g.beginPath(); g.moveTo(-60, 10); g.lineTo(-300, 230); g.lineTo(-200, 240); g.lineTo(120, 40); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-430, -40); g.lineTo(-520, -230); g.lineTo(-440, -230); g.lineTo(-330, -40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#a8b4c2'; g.beginPath(); g.moveTo(-530, -50); g.lineTo(300, -60); g.quadraticCurveTo(520, -40, 600, 0); g.quadraticCurveTo(520, 40, 300, 60); g.lineTo(-530, 50); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#8a96a6'; g.beginPath(); g.moveTo(-460, 20); g.lineTo(-560, 130); g.lineTo(-480, 130); g.lineTo(-380, 30); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#9ad0f0'; g.beginPath(); g.moveTo(140, -55); g.quadraticCurveTo(250, -170, 380, -50); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fbf7f2'; g.beginPath(); g.ellipse(250, -95, 34, 40, 0, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.fillStyle = '#2e5a2e'; g.beginPath(); g.ellipse(244, -112, 38, 26, 0, Math.PI, 0); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.arc(262, -92, 5, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.beginPath(); g.moveTo(252, -70); g.lineTo(272, -72); g.stroke();
  g.fillStyle = '#e8302a'; g.beginPath(); g.arc(-150, 0, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-150, 0, 12, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 10; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-620 - k * 40, -90 + k * 70); g.lineTo(-900 - k * 60, -90 + k * 70); g.stroke(); }
  g.restore(); };
// astronaut lying back in a launch seat inside the capsule, rocket rumble lines
const astroFX = (t) => (p) => { const g = p.g; g.save(); g.fillStyle = '#0a0e18'; g.fillRect(-20, -20, 640, 1040);
  g.fillStyle = '#2a3240'; g.beginPath(); g.ellipse(300, 470, 330, 420, 0, 0, 7); g.fill(); g.strokeStyle = '#4a5468'; g.lineWidth = 12; g.stroke();
  g.fillStyle = '#9ad0ff'; g.strokeStyle = '#c8d0dc'; g.lineWidth = 16; g.beginPath(); g.arc(300, 200, 70, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(285, 185, 4, 0, 7); g.arc(320, 215, 3, 0, 7); g.fill();
  g.save(); g.translate(300 + 3 * Math.sin(t * 2.1), 560 + 3 * Math.sin(t * 2.9)); g.rotate(-0.12); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 12;
  g.fillStyle = '#5a6272'; g.beginPath(); g.roundRect(-250, 40, 500, 70, 30); g.fill(); g.stroke(); g.beginPath(); g.roundRect(-270, -60, 70, 150, 26); g.fill(); g.stroke();
  g.fillStyle = '#f4f4f0'; g.beginPath(); g.roundRect(-150, -40, 260, 90, 40); g.fill(); g.stroke(); g.beginPath(); g.roundRect(90, -30, 170, 60, 28); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(-60, -70, 140, 40, 20); g.fill(); g.stroke();
  g.fillStyle = '#f4f4f0'; g.beginPath(); g.arc(-200, -10, 62, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f2b048'; g.beginPath(); g.ellipse(-188, -14, 40, 36, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e8302a'; g.beginPath(); g.arc(-50, -5, 14, 0, 7); g.fill(); g.restore();
  g.strokeStyle = 'rgba(255,190,120,.6)'; g.lineWidth = 8; for (let k = 0; k < 6; k++) { const y = 760 + k * 30 + 8 * Math.sin(t * 3 + k); g.beginPath(); g.moveTo(80 + 20 * (k % 2), y); g.lineTo(520 - 20 * (k % 2), y); g.stroke(); }
  g.restore(); };
const slabFX = (cr) => (p) => { const g = p.g; g.save(); g.translate(300, 820); g.lineJoin = 'round'; g.fillStyle = '#9a9a96'; g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.moveTo(-230, -150); g.lineTo(230, -150); g.lineTo(250, 140); g.lineTo(-250, 140); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#b8b8b2'; g.beginPath(); g.moveTo(-230, -150); g.lineTo(230, -150); g.lineTo(200, -110); g.lineTo(-200, -110); g.closePath(); g.fill();
  const r = (i) => (Math.sin(i * 91.7) * 4378.5) % 1; g.fillStyle = 'rgba(60,60,58,.5)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(-220 + Math.abs(r(i)) * 440, -100 + Math.abs(r(i + 7)) * 230, 4 + Math.abs(r(i + 3)) * 6, 0, 7); g.fill(); }
  if (cr) { g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, -150); g.lineTo(-10, -60); g.lineTo(-50, 20); g.lineTo(-20, 140); g.stroke(); }
  g.fillStyle = '#ffffff'; g.font = font(66); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeStyle = INK; g.strokeText('RIBS', 0, 10); g.fillText('RIBS', 0, 10); g.restore(); };
const birdFX = (ph, flap) => (p) => { const g = p.g; g.save(); g.translate(300, 880); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
  g.fillStyle = '#e8a03a'; for (const x of [-25, 25]) { g.beginPath(); g.moveTo(x, 40); g.lineTo(x, 95); g.stroke(); }
  g.fillStyle = '#8a90a0'; g.beginPath(); g.ellipse(0, 0, 110, 70, -0.15, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6a7080'; g.beginPath(); g.moveTo(-100, 0); g.lineTo(-180, -30); g.lineTo(-170, 30); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#7a8090'; g.beginPath(); g.arc(95, -70, 50, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#3a9a8a'; g.beginPath(); g.ellipse(70, -25, 30, 16, 0, 0, 7); g.fill();
  g.fillStyle = '#f2c230'; g.beginPath(); g.moveTo(140, -80); g.lineTo(185, -66); g.lineTo(140, -56); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(108, -82, 13, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(112, -82, 6, 0, 7); g.fill();
  const a = -0.2 - 1.2 * flap * (0.5 + 0.5 * Math.sin(ph * 6.28)); g.save(); g.translate(-10, -30); g.rotate(a); g.fillStyle = '#9aa0b0'; g.lineWidth = 10; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-80, -150, -200, -140); g.quadraticCurveTo(-120, -40, -40, 20); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.7)'; if (flap > 0.5) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(-150 + k * 30, -200 - 20 * Math.sin(ph * 9 + k), 8, 0, 7); g.fill(); }
  g.restore(); };
// Everest (at 10 G) vs Mars: air-pressure bars on a dark panel
const everestFX = (k, t) => (p) => { const g = p.g; g.save(); const bg = g.createLinearGradient(0, 0, 0, 1000); bg.addColorStop(0, '#0a1428'); bg.addColorStop(1, '#1a2a4a'); g.fillStyle = bg; g.fillRect(-20, -20, 640, 1040);
  g.fillStyle = '#ffffff'; g.font = font(44); g.textAlign = 'center'; g.textBaseline = 'middle'; g.translate(300, 500); g.scale(0.8, 0.8); g.translate(-300, -500); g.fillText('AIR AT THE TOP', 300, 60); g.translate(0, -90);
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 10;
  g.fillStyle = '#5a6a80'; g.beginPath(); g.moveTo(20, 470); g.lineTo(150, 190); g.lineTo(200, 250); g.lineTo(280, 470); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(112, 272); g.lineTo(150, 190); g.lineTo(200, 250); g.lineTo(176, 262); g.lineTo(158, 240); g.lineTo(136, 270); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#d8603a'; g.beginPath(); g.arc(450, 330, 120, 0, 7); g.fill(); g.stroke(); g.fillStyle = 'rgba(120,40,20,.5)'; for (const [x, y, r] of [[410, 300, 22], [480, 370, 16], [470, 280, 12], [420, 380, 10]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#ffffff'; g.font = font(40); g.fillText('EVEREST', 150, 500); g.fillText('MARS', 450, 500); g.font = font(30); g.fillStyle = '#ffb08a'; g.fillText('AT 10 G', 150, 540);
  const base = 800, hE = 4 * k, hM = 200 * k; g.fillStyle = '#3a4a64'; g.fillRect(70, base - 200, 160, 200); g.fillRect(370, base - 200, 160, 200);
  g.fillStyle = '#5ab8ff'; g.fillRect(70, base - hE, 160, hE); g.fillStyle = '#ff8a5a'; g.fillRect(370, base - hM, 160, hM); g.strokeRect(70, base - 200, 160, 200); g.strokeRect(370, base - 200, 160, 200);
  if (k > 0.95) { g.save(); g.translate(150, 690); g.rotate(-0.12); g.font = font(40); g.lineWidth = 10; g.strokeStyle = INK; g.strokeText('THINNER!', 0, 0); g.fillStyle = '#ffe14a'; g.fillText('THINNER!', 0, 0); g.restore(); }
  g.restore(); };
const capFX = (rot = 0) => (p) => { const g = p.g; g.save(); g.translate(300, 900); g.rotate(rot); g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = INK;
  g.fillStyle = '#b8242a'; g.beginPath(); g.ellipse(150, 40, 190, 34, 0.05, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#d8302a'; g.beginPath(); g.moveTo(-200, 50); g.bezierCurveTo(-210, -150, 150, -170, 170, 40); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.strokeStyle = INK; g.lineWidth = 10; g.beginPath(); g.ellipse(-20, -118, 22, 14, 0, 0, 7); g.fill(); g.stroke(); g.restore(); };
const FX = (key, draw, pos, s_, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s: s_, blob: false, shadow: false, order: 5, ...extra });
const OV = (key, draw, cm, sx, sy, h, extra = {}) => { const P = scr(cm, sx, sy, h, 3); return FX(key, draw, P.pos, P.s, { face: true, over: true, order: 8, ...extra }); };
const OVT = (key, cm, sx, sy, box, t1, col, fg, k, t2) => OV(key, tagFX(t1, col, fg, k, t2), cm, sx, sy, box / (t2 ? 0.38 : 0.22), { wide: true });
const pop = (f, f0, d = 6) => (f < f0 ? 0 : q(E.back(clamp((f - f0) / d)), 2));
const R = (Tn, who, o, pos, extra = {}) => ({ key: who + (extra.back ? 'B' : '') + JSON.stringify(o), draw: (p) => (extra.back ? Tn.romanBack : Tn.romanFront)(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const life = (f, seed, o) => { const I = idle(f, seed); return { seed, blink: blinkAt(f, seed), bob: q(I.bob, 3), ...o, tilt: q(I.tilt + (o.tilt || 0), 1), headTilt: q(I.headTilt + (o.headTilt || 0), 1) }; };
// gauge needle over time
const gV = (f) => f < 22 ? 1 + 0.06 * Math.sin(f * 0.9) : f < 61 ? 1 + 9 * E.easeIn(ramp(f, 22, 61)) : 10 - 0.15 * Math.abs(Math.sin(f * 0.8));

// ---------- actors ----------
export const actorsAt = (f, Tn) => { const S = shotAt(f), out = [], id = S.id, tint = TINT[S.light] || '#ffffff', cm = camAt(f);
  const A = (who, seed, o, pos, ex = {}) => out.push(R(Tn, who, life(f, seed, o), pos, { tint, s: HS, ...ex }));
  const man = (o, pos = HP, ex = {}) => A('capman', 11, o, pos, ex);
  const ph = (n = 0.08) => q((f * n) % 1, 2);
  const lying = (o, a = Math.PI / 2, ex = {}) => { const B = lieBasis(H0, N0, a); A('capman', 11, o, va(F0, [0, LIFT * Math.sin(Math.max(0, a)), 0]), { basis: B, shadow: false, blob: false, ...ex }); };
  const gauge = (sx, sy, h, v, hot, k = 1) => out.push(OV('gg' + q(v, 1) + (hot ? 'h' : '') + q(k, 2), (p) => { const g = p.g; g.save(); g.translate(300, 500); g.scale(k, k); g.translate(-300, -500); gaugeFX(v, hot)(p); g.restore(); }, cm, sx, sy, h));
  const strain = { sweat: true, drip: ph(0.07), flush: 0.6 };
  switch (id) {
    case 'a1': { const st = f > 30; man({ expr: f < 26 ? 'whistle' : 'startled', L: 'hang', R: 'hang', facing: 0.2, look: st ? 0.5 : 0.25, headTilt: st ? -4 : 2 }); gauge(0.64, -0.12, 0.28, gV(f), gV(f) > 7, pop(f, 4, 8)); break; }
    case 'a2': { const hit = ramp(f, 60, 63) * (1 - 0.6 * ramp(f, 63, 80)); man({ expr: f < 61 ? 'shock' : 'terror', ...(f > 61 ? strain : {}), crouch: q(0.2 * hit, 2), L: f < 61 ? 'hang' : 'up', R: f < 61 ? 'hang' : 'up', lines: f > 61 && f < 80 ? q(f * 0.6, 0) : 0, facing: 0.1, look: 0.1 });
      gauge(0.48, 0.08, 0.3, gV(f), gV(f) > 7); break; }
    case 'b1': { const sag = E.smooth(ramp(f, 92, 112)); man({ expr: f < 118 ? 'shock' : 'pained', ...strain, flush: 0.7, crouch: q(0.06 + 0.1 * sag + 0.02 * Math.sin(f * 0.4), 2), L: 'belly', R: 'hang', facing: -0.2, look: -0.3, tilt: q(-3 * sag, 1) });
      out.push(OV('hrs' + ph(0.05), horseFX(ph(0.05)), cm, -0.58, 0.34, 0.24 * pop(f, 132, 7) + 0.001));
      out.push(OVT('kg' + pop(f, 100, 6), cm, -0.46, 0.0, 0.07, '700 KG', '#e8302a', '#ffffff', pop(f, 100, 6))); break; }
    case 'c1': { const a = fallA(f), bk = E.smooth(ramp(f, 154, 168)); lying({ expr: f < 170 ? 'pained' : f < 188 ? 'terror' : 'dazed', ...strain, crouch: f < 178 ? q(0.34 * bk, 2) : 0, L: f < 176 ? 'belly' : 'up', R: f < 176 ? 'stop' : 'up', facing: 0, look: 0, tilt: f < 178 ? q(5 * Math.sin(f * 0.7) * bk, 1) : 0 }, a);
      if (f >= 188) out.push(FX('pf' + q(ramp(f, 188, 203), 2), puffFX(q(ramp(f, 188, 203), 2)), su(HX - 0.2, 0.16, HZ - 0.8), 0.7, { face: true, order: 6 })); break; }
    case 'd1': lying({ expr: 'dazed', ...strain, L: 'hang', R: 'hang', facing: 0, look: 0 });
      out.push(FX('st' + ph(0.06), starsFX(ph(0.06)), va(HEAD, [-0.15, 0.25, 0]), 0.24, { face: true, order: 7 })); break;
    case 'd2': { const u = E.easeIn(ramp(f, 246, 262)), y = lerp(3.45, 0.16, u);
      if (f < 262) A('capman', 11, { expr: 'terror', L: 'up', R: 'up', lines: q(f * 0.6, 0) }, su(11.0, y, 0.4), { alpha: 0.85 });
      else out.push(FX('pf2' + q(ramp(f, 262, 275), 2), puffFX(q(ramp(f, 262, 275), 2)), su(11.0, 0.16, 0.4), 1.2, { face: true, order: 6 }));
      out.push(OV('arr' + q(pop(f, 242, 6), 2), arrowFX(pop(f, 242, 6)), cm, -0.62, -0.05, 0.34));
      out.push(OVT('rf' + pop(f, 258, 6), cm, 0.1, 0.62, 0.08, '= ROOF FALL', '#f2c230', '#1a1418', pop(f, 258, 6))); break; }
    case 'e1': { const k = E.smooth(ramp(f, 282, 324)); out.push(OV('med' + q(k, 2) + (f % 60), medFX(k, f), cm, 0, 0, 1.08, { order: 9 })); break; }
    case 'f1': lying({ expr: 'dazed', L: 'hang', R: 'hang' }); break;
    case 'g1': { const u = ramp(f, 384, 427); out.push(OV('jet' + q(u, 2), jetFX(ph(0.2)), cm, lerp(-1.6, 1.4, u), lerp(-0.05, 0.35, u), 0.2, { wide: true }));
      out.push(OVT('pl' + pop(f, 392, 6), cm, 0, -0.1, 0.07, 'FIGHTER PILOTS', '#2e5ea8', '#ffffff', pop(f, 392, 6))); break; }
    case 'g2': { const bk = Math.sin(f * 0.12) * 0.03; out.push(OV('jet2' + ph(0.2) + q(bk, 2), (p) => { const g = p.g; g.save(); g.translate(650, 500); g.rotate(-0.25 + bk); g.translate(-650, -500); jetFX(ph(0.2))(p); g.restore(); }, cm, 0.05, 0.12, 0.42, { wide: true }));
      out.push(OVT('9g' + pop(f, 430, 6), cm, -0.45, 0.48, 0.09, '9 G', '#e8302a', '#ffffff', pop(f, 430, 6)));
      out.push(OVT('sec' + pop(f, 458, 6), cm, 0.4, -0.1, 0.07, 'FOR SECONDS', '#1a1418', '#ffe14a', pop(f, 458, 6))); break; }
    case 'h1': lying({ expr: f < 500 ? 'horror' : 'grimace', ...strain, flush: 0.9, L: 'hang', R: 'hang' });
      gauge(0.5, 0.5, 0.28, 10, true, pop(f, 478, 5)); out.push(OVT('ns' + pop(f, 505, 6) + (f % 8 < 4 ? 'a' : 'b'), cm, -0.3, -0.12, 0.075, 'NONSTOP', f % 8 < 4 ? '#e8302a' : '#b81e1e', '#ffffff', pop(f, 505, 6))); break;
    case 'i1': lying({ expr: f < 548 ? 'worried' : 'focused', ...strain, L: 'hang', R: 'hang' });
      out.push(OVT('lf' + pop(f, 550, 6), cm, 0, 0.42, 0.08, 'LIE FLAT', '#3aa85a', '#ffffff', pop(f, 550, 6))); break;
    case 'i2': { out.push(OV('ast' + ph(0.1), astroFX(f * 0.5), cm, 0, 0, 1.08, { order: 9 })); out.push(OVT('ln' + pop(f, 581, 6), cm, 0, 0.78, 0.08, 'LIKE A LAUNCH', '#f2c230', '#1a1418', pop(f, 581, 6))); out[out.length - 1].order = 10; break; }
    case 'j1': { const br = 0.5 + 0.5 * Math.sin(f * 0.35); lying({ expr: 'exhausted', ...strain, steam: ph(0.06), L: 'hang', R: 'hang', bob: q(0.008 * br, 3) }); break; }
    case 'j2': { const dn = E.easeIn(ramp(f, 652, 662)); lying({ expr: f < 662 ? 'pained' : 'grimace', ...strain, L: 'hang', R: 'hang' });
      out.push(FX('slab' + (f > 662 ? 'c' : 'n'), slabFX(f > 662), va(CHEST, [-0.12, lerp(0.9, -0.12, dn), 0.06]), 0.26, { face: true, order: 7 })); break; }
    case 'k1': if (f >= 714) for (const dz of [-1.3, 1.3]) out.push(FX('tp' + dz + q(ramp(f, 714, 730), 2), puffFX(q(ramp(f, 714, 730), 2)), su(-1.75, 0.02, 7 + dz), 0.45, { face: true, order: 6 }));
      out.push(OVT('fl' + pop(f, 716, 6), cm, 0, 0.42, 0.08, 'FLAT!', '#e8302a', '#ffffff', pop(f, 716, 6))); break;
    case 'm1': out.push(OVT('cr' + pop(f, 813, 6), cm, 0.1, 0.45, 0.08, 'CRACK!', '#f2c230', '#1a1418', pop(f, 813, 6))); break;
    case 'n1': for (const [dx, dz, s] of [[-0.13, -5.7, 0.15], [0.09, -5.45, 0.14], [0.2, -5.85, 0.13]]) { const pp = q((f * 0.35 + dz) % 1, 2); out.push(FX('bd' + dz + pp, birdFX(pp, 1), su(5.3 + dx, 0.16 + 0.015 * Math.abs(Math.sin(f * 0.6 + dz)), dz), s, { face: true, order: 6 })); } break;
    case 'p1': out.push(OVT('air' + pop(f, 933, 6), cm, 0, 0.42, 0.08, 'AIR SQUASHED', '#2e78d8', '#ffffff', pop(f, 933, 6))); break;
    case 'q1': { const k = E.smooth(ramp(f, 995, 1030)); out.push(OV('ev' + q(k, 2), everestFX(k, f), cm, 0, 0, 1.08, { order: 9 })); break; }
    case 'r1': out.push(OVT('e1' + pop(f, 1058, 6), cm, -0.3, -0.62, 0.07, 'EARTH 1 G', '#3aa85a', '#ffffff', pop(f, 1058, 6)));
      out.push(OVT('j25' + pop(f, 1082, 6), cm, 0.2, 0.62, 0.08, 'JUPITER 2.5 G', '#c8945e', '#ffffff', pop(f, 1082, 6)));
      out.push(OVT('x10' + pop(f, 1102, 6), cm, 0, 0.05, 0.06, '10 G = 4x JUPITER', '#e8302a', '#ffffff', pop(f, 1102, 6))); break;
    case 's1': { const off_ = f > 1148; lying({ expr: 'weary', ...strain, nocap: off_, L: 'hang', R: 'hang' });
      if (off_) { const u = E.easeOut(ramp(f, 1148, 1162)); out.push(FX('capS' + q(u, 2), capFX(q(-0.3 + 1.6 * u, 2)), va(HEAD, [-0.05, -0.05 + 0.08 * Math.sin(Math.PI * u), -0.35 - 0.3 * u]), 0.2, { order: 6 })); }
      out.push(OVT('b1g' + pop(f, 1155, 6), cm, 0, 0.42, 0.08, 'BUILT FOR 1 G', '#3aa85a', '#ffffff', pop(f, 1155, 6))); break; }
    case 't1': { const k = ramp(f, 1185, 1200); man({ expr: f < 1245 ? 'nervous' : 'whistle', L: 'hang', R: 'hang', facing: 0.2, look: f < 1245 ? 0.5 : 0.25, headTilt: f < 1245 ? -4 : 2 });
      gauge(0.64, -0.12, 0.28, 1 + 0.06 * Math.sin(f * 0.9), false); break; }
  }
  return out; };
export const fxAt = () => [];
