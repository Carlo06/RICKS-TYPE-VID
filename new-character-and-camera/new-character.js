// new-character.js: the 2.5D turnaround character (flat ink drawing that turns continuously with the camera).
// Numbers were measured on reference Shorts, frame by frame. Unit: head width W = 100. Body space: x = the
// character's left (screen right when it faces the camera), y = up, z = forward. Ground = 0, standing height = 311.
// Pure canvas 2D: every joint is projected through `view.proj`, so the same drawing works on a flat sheet (ortho) and
// inside a three.js camera (persp, see new-character-in-scene.js). Everything is a pure function of its inputs.
const D = Math.PI / 180;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const INK = '#000000';
export const M_PER_UNIT = 1.85 / 311;   // 1.85 m tall like the 3D red-cap guy
const rgb = (c) => { if (c[0] === '#') { if (c.length === 4) c = '#' + [...c.slice(1)].map((x) => x + x).join(''); const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; } return c.match(/[\d.]+/g).slice(0, 3).map(Number); };
export const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

// ---------- looks ----------
// The red-cap guy. Never recolour; nobody else wears red cap + yellow shirt + blue shorts.
export const CAPMAN = { shirt: '#f2c230', trim: '#c99a1c', bottom: 'shorts', pants: '#2f6fd0', hat: 'cap', hatCol: '#d8302a', hair: 'none', hairCol: '#2a1c14', skin: '#fbf7f2', vneck: true, fat: 0 };
export const CAST0 = { shirt: '#3f8fd6', trim: null, bottom: 'pants', pants: '#2b3350', hat: 'none', hatCol: '#444444', hair: 'short', hairCol: '#2a1c14', skin: '#fdf9f6', vneck: false, fat: 0,
  tie: null, buttons: null, vest: null, hivis: false, badge: false, glasses: false, moustache: false, belt: null, coat: null };

// ---------- skeleton ----------
export const DIM = { hipX: 11.5, hipY: 13, pel: 112, th: 98, neck: 92, shX: 23, shY: 80, thigh: 61, shin: 61, upper: 46, fore: 46, ank: 3.1, foot: 18, lw: 6.2, hand: 6.1, headUp: 36 };
/** Default stance. Arms: { s: space, p: [out, up, fwd], e: elbow pole [out, up, fwd] }, space 'sh' = from the shoulder (gravity), 'to' = shoulder, turns with the torso,
 *  'he' = from the head centre, 'ab' = body space. `out` is mirrored, so L and R can share numbers. Feet: ankle x,z from the ground point, y = lift. */
export const POSE0 = { dx: 0, dy: 0, crouch: 2, px: 0, pz: 0, lean: 0, side: 0, twist: 0, roll: 0, piv: 118, sq: 1, hYaw: 0, hPitch: 0, hRoll: 0, hx: 0, hy: 0, hz: 0,
  L: { s: 'sh', p: [12, -78, 5], e: [0.9, 0, -1] }, R: { s: 'sh', p: [12, -78, 5], e: [0.9, 0, -1] }, lf: [14, 0, 9], rf: [-14, 0, -7], lk: [0.15, 0, 1], rk: [-0.15, 0, 1], lt: 0, rt: 0, splay: 1 };
const rotBody = (P, v) => { let a = P.twist * D; const X = v[0] * Math.cos(a) + v[2] * Math.sin(a), Z = -v[0] * Math.sin(a) + v[2] * Math.cos(a);
  a = P.side * D; const X2 = X * Math.cos(a) + v[1] * Math.sin(a), Y2 = -X * Math.sin(a) + v[1] * Math.cos(a);
  a = P.lean * D; return [X2, -Z * Math.sin(a) + Y2 * Math.cos(a), Z * Math.cos(a) + Y2 * Math.sin(a)]; };
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const frames = (P) => { const piv = [P.px, DIM.pel + 6 - P.crouch, P.pz]; const at = (v) => add3(piv, rotBody(P, v));
  const neck = at([0, DIM.neck, 0]); const half = { ...P, lean: P.lean * 0.45, side: P.side * 0.5, twist: 0 };
  const head = add3(neck, rotBody(half, [P.hx, DIM.headUp + P.hy, 3 + P.hz])); return { piv, at, neck, head }; };
/** Pose with every hand resolved to body space, so any two poses can be mixed number by number (t may run past 0..1 for wind-up and overshoot). */
export function norm(p0) {
  if (p0.__n) return p0;
  const P = { ...POSE0, ...p0 }, F = frames(P), out = { __n: 1 };
  for (const k in P) if (k !== 'L' && k !== 'R') out[k] = Array.isArray(P[k]) ? [...P[k]] : P[k];
  for (const k of ['L', 'R']) { const q = k === 'L' ? 1 : -1, A = Array.isArray(P[k]) ? { p: P[k] } : P[k], s = A.s || 'sh', e = A.e || [0.7, 0, -1], v = [q * A.p[0], A.p[1], A.p[2]];
    const S = F.at([q * DIM.shX, DIM.shY, 0]);
    out[k + 'h'] = s === 'ab' ? v : s === 'he' ? add3(F.head, rotBody({ twist: P.hYaw, side: 0, lean: 0 }, v)) : s === 'to' ? add3(S, rotBody(P, v)) : add3(S, rotBody({ twist: P.twist, side: 0, lean: 0 }, v));
    out[k + 'e'] = [q * e[0], e[1], e[2]]; out[k + 'c'] = A.c ?? 0; }   // c: extra softness of the elbow
  return out;
}
export const blend = (a, b, t) => { const A = norm(a), B = norm(b), o = { __n: 1 }; for (const k in B) { const x = A[k], y = B[k]; o[k] = Array.isArray(y) ? y.map((v, i) => lerp(x[i], v, t)) : typeof y === 'number' ? lerp(x ?? y, y, t) : y; } return o; };
/** Add small offsets on top of a pose (breathing, sway, impacts). */
export const nudge = (p, d) => { const P = { ...norm(p) }; for (const k in d) P[k] = Array.isArray(d[k]) ? P[k].map((v, i) => v + d[k][i]) : (P[k] || 0) + d[k]; return P; };
const ik = (S, T, a, b, pole, stretch = 1.16) => { const d3 = [T[0] - S[0], T[1] - S[1], T[2] - S[2]]; let d = Math.hypot(...d3) || 1e-3; const u = d3.map((x) => x / d); const mx = (a + b) * stretch; let E = T;
  if (d > mx) { E = S.map((s, i) => s + u[i] * mx); d = mx; }
  if (d > a + b - 0.6) { const q = (d + 0.6) / (a + b); a *= q; b *= q; }
  const m = clamp((a * a - b * b + d * d) / (2 * d), -a, a), h = Math.sqrt(Math.max(0, a * a - m * m)); const pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2]; let v = pole.map((x, i) => x - pd * u[i]); const vl = Math.hypot(...v) || 1; v = v.map((x) => x / vl);
  return { mid: S.map((s, i) => s + u[i] * m + v[i] * h), end: E }; };
export function solve(p0, sinPsi = 0) {
  const P = norm(p0), F = frames(P); const J = { P, pel: F.at([0, -6, 0]), top: F.at([0, DIM.th - 6, 0]), piv: F.piv, head: F.head, neck: F.neck };
  for (const [k, q] of [['L', 1], ['R', -1]]) { const S = F.at([q * DIM.shX, DIM.shY, 0]), r = ik(S, P[k + 'h'], DIM.upper, DIM.fore, P[k + 'e']); J[k + 's'] = S; J[k + 'e'] = r.mid; J[k + 'h'] = r.end;
    const f = P[k === 'L' ? 'lf' : 'rf'], H = add3(F.piv, [q * DIM.hipX, 7, 0]), A = [f[0], f[1] + DIM.ank, f[2]], l = ik(H, A, DIM.thigh, DIM.shin, P[k === 'L' ? 'lk' : 'rk'], 1.06);
    J[k + 'hip'] = H; J[k + 'kn'] = l.mid; J[k + 'an'] = l.end; const sp = (lerp(52, 6, Math.abs(sinPsi)) * P.splay * q) * D, tp = P[k === 'L' ? 'lt' : 'rt'] * D;
    J[k + 'toe'] = add3(l.end, [DIM.foot * Math.sin(sp) * Math.cos(tp), DIM.foot * Math.sin(tp), DIM.foot * Math.cos(sp) * Math.cos(tp)]); }
  return J;
}

// ---------- views ----------
/** Flat view for sheets: yaw psi (0 front, 90 facing screen right, 180 back), camera elevation el, origin (cx, cy) px, k px per unit. */
export const ortho = (psi, el, cx, cy, k) => { const c = Math.cos(psi * D), s = Math.sin(psi * D), se = Math.sin(el * D);
  return { psi: () => psi, el: () => el, proj: ([x, y, z]) => { const X = x * c + z * s, Z = -x * s + z * c; return { x: cx + X * k, y: cy + (-y + Z * se) * k, k, z: Z }; } }; };

// ---------- drawing helpers ----------
const limb = (g, a, b, c, w, s = 0.42) => { g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(lerp(b.x, a.x, s), lerp(b.y, a.y, s)); g.quadraticCurveTo(b.x, b.y, lerp(b.x, c.x, s), lerp(b.y, c.y, s)); g.lineTo(c.x, c.y); g.stroke(); };
const line = (g, x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, 7); };
const lerpPts = (A, B, t) => A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]);

// ---------- head ----------
// contour as four cubic segments (top, facing cheek, chin, back of the skull): front view and side view, mixed by |sin(yaw)|
const HF = [[0, -42.6], [25, -42.6], [45.8, -27], [45.8, -2], [45.8, 20.5], [28.5, 43.8], [0, 43.8], [-28.5, 43.8], [-45.8, 20.5], [-45.8, -2], [-45.8, -27], [-25, -42.6], [0, -42.6]];
const HS = [[-3, -43], [21, -43], [45, -30], [45.4, -6], [45.2, 13], [27, 43.6], [2.5, 44], [-24, 44.4], [-46, 24], [-46, -1], [-46.2, -27], [-28, -43], [-3, -43]];
export function headPath(g, s) {
  const m = s < 0 ? -1 : 1, Q = lerpPts(HF, HS, Math.abs(s)); g.beginPath(); g.moveTo(m * Q[0][0], Q[0][1]);
  for (let i = 1; i < 13; i += 3) g.bezierCurveTo(m * Q[i][0], Q[i][1], m * Q[i + 1][0], Q[i + 1][1], m * Q[i + 2][0], Q[i + 2][1]); g.closePath();
}
// half width of the head at height y (for things that hug the contour)
const headHW = (y) => 45.8 * Math.sqrt(Math.max(0, 1 - ((y + 2) / (y < -2 ? 41 : 46)) ** 2));

// ---------- faces ----------
// eye: type per eye [screen left, screen right]; brow: [inner dy, outer dy] (+ = down), or [[l],[r]] for uneven brows; mouth: shape. skin: optional tint; fx: extras.
export const FACE25 = {
  neutral: { eye: 'lid', brow: [0, 0], mouth: 'dash' }, stern: { eye: 'lidV', brow: [4, -2], mouth: 'frown' }, grin: { eye: 'happy', brow: [-4, -3], mouth: 'grid' }, laugh: { eye: 'happy', brow: [-5, -4], mouth: 'laugh' },
  whistle: { eye: 'closed', brow: [-2, -4], mouth: 'o' }, nervous: { eye: 'O', brow: [-4, 3], mouth: 'wave', fx: 'sweat' }, shock: { eye: 'O', brow: [-8, -6], mouth: 'O' }, relief: { eye: 'happy', brow: [-3, 2], mouth: 'smileWide' },
  relief_open: { eye: 'happy', brow: [-3, 2], mouth: 'open' }, dazed: { eye: 'spiral', brow: [-4, 3], mouth: 'wave' }, pained: { eye: 'squeeze', brow: [5, -2], mouth: 'grid' }, smile: { eye: 'dot', brow: [-1, -1], mouth: 'smile' },
  smile_closed: { eye: 'happy', brow: [-1, -1], mouth: 'smile' }, lick: { eye: 'dot', brow: [0, -1], mouth: 'lick' }, panic: { eye: 'pin', brow: [-8, 5], mouth: 'O', fx: 'sweat' }, terror: { eye: 'pin', brow: [-8, 5], mouth: 'wave', fx: 'sweat' },
  glare: { eye: 'slitV', brow: [8, -5], mouth: 'frown' }, happy: { eye: 'happy', brow: [-4, -3], mouth: 'open' }, sly: { eye: ['lid', 'slit'], brow: [[-4, -5], [5, -2]], mouth: 'smirk' }, dead: { eye: 'closed', brow: [0, 0], mouth: 'o' },
  scheme: { eye: 'lidV', brow: [6, -4], mouth: 'smirkTeeth' }, yell: { eye: 'lidV', brow: [9, -5], mouth: 'yell' }, yuck: { eye: 'slit', brow: [5, -4], mouth: 'lick' }, smirk: { eye: 'lid', brow: [[0, 0], [-5, -4]], mouth: 'smirk' },
  snore: { eye: 'closed', brow: [0, 0], mouth: 'o', fx: 'zzz' }, stubborn: { eye: 'lidV', brow: [5, -3], mouth: 'frown' }, squint: { eye: 'slit', brow: [3, -1], mouth: 'dash' }, amazed: { eye: 'O', brow: [-8, -7], mouth: 'open' },
  scared: { eye: 'O', brow: [-7, 5], mouth: 'wave' }, worried: { eye: 'lidA', brow: [-6, 4], mouth: 'frown' }, curious: { eye: 'dot', brow: [[-1, 1], [-6, -4]], mouth: 'o' }, focused: { eye: 'slitV', brow: [4, -1], mouth: 'dash' },
  angry: { eye: 'lidV', brow: [8, -4], mouth: 'grid' }, sob: { eye: 'teary', brow: [-8, 6], mouth: 'cry', fx: 'tears' }, pleading: { eye: 'teary', brow: [-8, 6], mouth: 'pout' }, despair: { eye: 'lidA', brow: [-8, 6], mouth: 'wave' },
  weary: { eye: 'lidA', brow: [-4, 4], mouth: 'frown' }, grimace: { eye: 'squeeze', brow: [6, -4], mouth: 'grid' }, exhausted: { eye: 'tired', brow: [-3, 4], mouth: 'pant', fx: 'sweat' }, thirsty: { eye: 'tired', brow: [-5, 4], mouth: 'pant' },
  hopeful: { eye: 'sparkle', brow: [-7, -5], mouth: 'smile' }, horror: { eye: 'pin', brow: [-9, 5], mouth: 'gasp' }, dread: { eye: 'pin', brow: [-7, 5], mouth: 'grid', fx: 'gloom' }, desperate: { eye: 'O', brow: [-8, 6], mouth: 'cry' },
  startled: { eye: 'O', brow: [-9, -8], mouth: 'gasp' }, yawn: { eye: 'closed', brow: [-4, 2], mouth: 'O' }, hot: { eye: 'closed', brow: [-4, 3], mouth: 'pant', fx: 'sweat' }, annoyed: { eye: 'slitV', brow: [6, -3], mouth: 'frown' },
  regret: { eye: 'lidA', brow: [-7, 5], mouth: 'wave' }, sleep: { eye: 'closed', brow: [0, 0], mouth: 'smile', fx: 'zzz' }, rage: { eye: 'lidV', brow: [10, -5], mouth: 'yell', skin: '#a93fd6', fx: 'steam' }, cool: { eye: 'shades', brow: [-3, -3], mouth: 'smirkTeeth' },
  doubt: { eye: ['lid', 'lid'], brow: [[3, 1], [-7, -5]], mouth: 'dash' }, tears_laugh: { eye: 'happy', brow: [-5, -4], mouth: 'laugh', fx: 'joy' },
  puffed: { eye: 'O', brow: [-9, -7], mouth: 'pucker', cheeks: 1 },  // holding his breath
  // comedy face-snap rules (tools/COMEDY_FACE_RULES.md)
  unbothered: { eye: 'lid', brow: [0, 0], mouth: 'dash' }, sarcastic: { eye: ['O', 'O'], brow: [[2, -1], [-8, -6]], mouth: 'smirk' }, smuglaugh: { eye: 'happy', brow: [[-3, -1], [-7, -5]], mouth: 'laugh' }, panicgrit: { eye: 'pin', brow: [-9, 5], mouth: 'gridBig', fx: 'sweat3' },
};
const MOUTH_Y = 21, EYE_X = 13.5;
function eye(g, type, x, y, q, o) { // q = +1 for the right eye on screen; inner end is towards the nose
  const [lx, ly] = o.look, k = o.ink; g.strokeStyle = g.fillStyle = k;
  if (o.blink > 0.45 && !['happy', 'squeeze', 'closed', 'shades', 'spiral'].includes(type)) type = 'closed';
  const lid = (dyIn, dyOut, ry, drop = 0) => { const xi = x - q * 9.6, xo = x + q * 9.8, yi = y + dyIn, yo = y + dyOut; const px = x + lx * 3.2, py = y + (dyIn + dyOut) / 2 + 3.6 + drop + ly * 1.2;
    g.save(); g.beginPath(); g.moveTo(xi - q * 6, yi - (yo - yi) * 0.3); g.lineTo(xo + q * 6, yo + (yo - yi) * 0.3); g.lineTo(xo + q * 6, y + 30); g.lineTo(xi - q * 6, y + 30); g.closePath(); g.clip(); ell(g, px, py, 4.7, ry * 0.93); g.fill(); g.restore(); const mx = (xi + xo) / 2, my = (yi + yo) / 2, tx = q * 1.1; g.lineJoin = 'round'; g.beginPath(); g.moveTo(xi, yi - 0.7); g.quadraticCurveTo(mx, my - 2.7, xo + tx, yo - 1.1); g.lineTo(xo + tx * 0.4, yo + 1.5); g.quadraticCurveTo(mx, my + 0.5, xi, yi + 0.9); g.closePath(); g.fill(); g.lineWidth = 1.1; g.stroke(); };
  const ring = (r, pr, lw = 2.5, hl = true) => { ell(g, x, y + 1, r, r * 1.02); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = lw; g.stroke(); const m = r - pr - 2.6; g.fillStyle = k; const px = x + clamp(lx, -1, 1) * m, py = y + 1 + clamp(ly, -1, 1) * m; ell(g, px, py, pr, pr); g.fill(); if (hl && pr > 2.6) { g.fillStyle = '#fff'; ell(g, px - pr * 0.3, py - pr * 0.35, pr * 0.3, pr * 0.3); g.fill(); g.fillStyle = k; } };
  switch (type) {
    case 'lid': lid(0, 0, 6.6); break;
    case 'lidV': lid(2.4, -2.0, 6.4, 0.4); break;
    case 'lidA': lid(-2.2, 2.4, 6.2, 0.4); break;
    case 'slit': lid(0, 0, 3.4, -0.6); break;
    case 'slitV': lid(2.0, -1.4, 3.6, -0.4); break;
    case 'tired': lid(-1, 1.4, 4.6, -0.2); g.globalAlpha *= 0.75; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 6, y + 9.5); g.quadraticCurveTo(x, y + 12.5, x + 6, y + 9.5); g.stroke(); g.globalAlpha /= 0.75; break;
    case 'O': y += 1; ring(11, 3.5); break;
    case 'pin': y += 1; ring(12.2, 1.9, 2.6, false); break;
    case 'dot': ell(g, x + lx * 2, y + 1.5 + ly * 1.5, 4.4, 6.2); g.fill(); break;
    case 'closed': line(g, x - 9, y + 2, x + 9, y + 2, 2.7); break;
    case 'happy': g.lineWidth = 2.9; g.beginPath(); g.moveTo(x - 9, y + 4.5); g.bezierCurveTo(x - 6, y - 4, x + 6, y - 4, x + 9, y + 4.5); g.stroke(); break;
    case 'squeeze': g.lineWidth = 2.9; g.beginPath(); g.moveTo(x + q * 7, y - 4); g.lineTo(x - q * 6, y + 1.5); g.lineTo(x + q * 7, y + 7); g.stroke(); break;
    case 'spiral': g.lineWidth = 1.9; g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i * 0.36 * q + o.t * 0.25 * q, r = 0.6 + i * 0.235; const X = x + Math.cos(a) * r, Y = y + 1 + Math.sin(a) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); break;
    case 'teary': { ring(11.4, 6.2, 2.5, false); g.fillStyle = '#fff'; ell(g, x - 2.4 + lx, y - 1.6, 2.3, 2.5); g.fill(); ell(g, x + 2.4 + lx, y + 3.4, 1.3, 1.3); g.fill(); g.save(); ell(g, x, y + 1, 10.2, 10.4); g.clip(); g.fillStyle = 'rgba(120,205,250,.85)'; ell(g, x, y + 12.5, 11, 5.2 + Math.sin(o.t * 0.5) * 0.5); g.fill(); g.restore(); g.fillStyle = k; break; }
    case 'sparkle': { ell(g, x, y + 1, 9.2, 10.6); g.fill(); g.fillStyle = '#fff'; const st = (X, Y, r) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = i % 2 ? r * 0.36 : r; g.lineTo(X + Math.cos(a) * R, Y + Math.sin(a) * R); } g.fill(); }; st(x - 2.4, y - 2, 4.6); ell(g, x + 3, y + 5, 1.8, 1.8); g.fill(); g.fillStyle = k; break; }
    case 'shades': break;
  }
}
function brow(g, x, y, q, inner, outer, k) { const xi = x - q * 8, xo = x + q * 11, yi = y + inner * 0.8, yo = y + outer * 0.8, mx = (xi + xo) / 2, my = (yi + yo) / 2 - 2.6; g.fillStyle = g.strokeStyle = k; g.lineWidth = 0.9;
  g.beginPath(); g.moveTo(xi, yi - 2.0); g.quadraticCurveTo(mx, my - 3.6, xo, yo - 0.9); g.lineTo(xo + q * 0.4, yo + 0.9); g.quadraticCurveTo(mx, my + 2.6, xi, yi + 2.4); g.closePath(); g.fill(); g.stroke(); }
const TONGUE = '#c8384a', INNER = '#1c0408';
function mouth(g, type, y, o) { const k = o.ink; g.strokeStyle = g.fillStyle = k; g.lineWidth = 2.7;
  const shape = (path, tongue, teeth) => { g.beginPath(); path(); g.closePath(); g.fillStyle = k; g.fill(); g.lineWidth = 2.6; g.stroke(); g.save(); g.beginPath(); path(); g.closePath(); g.clip(); g.fillStyle = INNER; g.fill(); if (tongue) { g.fillStyle = TONGUE; ell(g, ...tongue); g.fill(); } if (teeth) { g.fillStyle = '#fff'; g.beginPath(); g.rect(...teeth); g.fill(); g.strokeStyle = k; g.lineWidth = 1.5; line(g, teeth[0], teeth[1] + teeth[3], teeth[0] + teeth[2], teeth[1] + teeth[3], 1.5); } g.restore(); g.fillStyle = g.strokeStyle = k; };
  const grid = (w, h, nx, ny) => { const j = o.tremble ? Math.sin(o.t * 2.6) * 0.5 : 0; g.beginPath(); g.roundRect(-w / 2 + j, y - h / 2, w, h, 3.4); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.8; g.stroke(); g.lineWidth = 1.9; for (let i = 1; i < nx; i++) line(g, -w / 2 + j + w * i / nx, y - h / 2, -w / 2 + j + w * i / nx, y + h / 2, 1.9); for (let i = 1; i < ny; i++) line(g, -w / 2 + j, y - h / 2 + h * i / ny, w / 2 + j, y - h / 2 + h * i / ny, 1.9); };
  switch (type) {
    case 'dash': g.beginPath(); g.moveTo(-5, y + 0.8); g.quadraticCurveTo(0, y - 2.6, 5.4, y - 0.2); g.quadraticCurveTo(0, y + 2.8, -5, y + 0.8); g.fill(); g.lineWidth = 1; g.stroke(); break;
    case 'frown': g.beginPath(); g.moveTo(-6, y + 2.4); g.quadraticCurveTo(0, y - 4.6, 6, y + 2.4); g.stroke(); break;
    case 'smile': g.beginPath(); g.moveTo(-8, y - 2); g.quadraticCurveTo(0, y + 6, 8, y - 2); g.stroke(); break;
    case 'smirk': g.beginPath(); g.moveTo(-8, y - 1.6); g.quadraticCurveTo(0, y + 5.4, 9.5, y - 3.6); g.quadraticCurveTo(2, y + 9, -8, y - 1.6); g.fill(); g.lineWidth = 1.7; g.stroke(); break;
    case 'smileWide': g.beginPath(); g.moveTo(-14, y - 3.5); g.quadraticCurveTo(0, y + 10, 14, y - 3.5); g.stroke(); line(g, -16, y - 2, -12.4, y - 5, 2.4); line(g, 16, y - 2, 12.4, y - 5, 2.4); break;
    case 'o': ell(g, 0, y, 3.6, 4.4); g.fill(); break;
    case 'O': shape(() => { g.moveTo(9.5, y + 1); g.bezierCurveTo(9.5, y + 14, -9.5, y + 14, -9.5, y + 1); g.bezierCurveTo(-9.5, y - 10, 9.5, y - 10, 9.5, y + 1); }, [0, y + 11, 7, 5]); break;
    case 'gasp': shape(() => { g.moveTo(8, y + 2); g.bezierCurveTo(8.6, y + 19, -8.6, y + 19, -8, y + 2); g.bezierCurveTo(-8, y - 9, 8, y - 9, 8, y + 2); }, [0, y + 15, 6, 5]); break;
    case 'open': shape(() => { g.moveTo(-13, y - 5); g.quadraticCurveTo(0, y - 2, 13, y - 5); g.bezierCurveTo(12, y + 14, -12, y + 14, -13, y - 5); }, [0, y + 11, 8, 6], [-14, y - 7, 28, 6]); break;
    case 'laugh': shape(() => { g.moveTo(-16, y - 6); g.quadraticCurveTo(0, y - 3, 16, y - 6); g.bezierCurveTo(15, y + 19, -15, y + 19, -16, y - 6); }, [0, y + 14, 10, 7], [-17, y - 8, 34, 7]); break;
    case 'grid': grid(23, 14.5, 4, 2); break;
    case 'gridBig': grid(33, 19, 6, 2); break;
    case 'smirkTeeth': shape(() => { g.moveTo(-15, y - 3); g.quadraticCurveTo(0, y + 3, 17, y - 6); g.bezierCurveTo(13, y + 11, -8, y + 11, -15, y - 3); }, null, [-17, y - 8, 36, 18]); g.lineWidth = 1.5; for (const X of [-8, -2.5, 3, 8.5]) line(g, X, y + 0.4 - Math.max(0, X) * 0.2, X, y + 7 - Math.max(0, X) * 0.35, 1.5); break;
    case 'yell': shape(() => { g.moveTo(-11, y - 7); g.quadraticCurveTo(0, y - 10, 11, y - 7); g.quadraticCurveTo(17, y + 4, 14, y + 12); g.quadraticCurveTo(0, y + 8.5, -14, y + 12); g.quadraticCurveTo(-17, y + 4, -11, y - 7); }, [0, y + 11, 9, 5], [-17, y - 11, 34, 6.5]); break;
    case 'cry': shape(() => { g.moveTo(-10, y + 9); g.bezierCurveTo(-13, y - 9, 13, y - 9, 10, y + 9); g.bezierCurveTo(6, y + 5, 3, y + 11, 0, y + 7.5); g.bezierCurveTo(-3, y + 11, -6, y + 5, -10, y + 9); }, [0, y + 8, 6, 4.4]); break;
    case 'wave': g.beginPath(); g.moveTo(-10, y + 1); for (let i = 1; i <= 20; i++) g.lineTo(-10 + i, y + 1 + Math.sin(i * 0.66 + (o.tremble ? o.t * 1.4 : 0)) * 2.5); g.stroke(); break;
    case 'pucker': g.lineWidth = 2.4; g.fillStyle = '#c8384a'; ell(g, 0, y + 1.6, 4.6, 3.6); g.fill(); g.stroke(); g.fillStyle = k; line(g, -2.4, y + 1.6, 2.4, y + 1.6, 2); break;
    case 'pout': g.beginPath(); g.moveTo(-6, y + 2); g.quadraticCurveTo(0, y - 5, 6, y + 2); g.stroke(); line(g, -2.4, y + 5.6, 2.4, y + 5.6, 2); break;
    case 'pant': shape(() => { g.moveTo(-9, y - 4); g.quadraticCurveTo(0, y - 7, 9, y - 4); g.bezierCurveTo(10, y + 8, -10, y + 8, -9, y - 4); }); g.fillStyle = '#e0697a'; g.beginPath(); g.moveTo(-5, y + 2); g.lineTo(-5, y + 9 + Math.sin(o.t * 0.7) * 1.6); g.quadraticCurveTo(0, y + 16 + Math.sin(o.t * 0.7) * 1.6, 5, y + 9 + Math.sin(o.t * 0.7) * 1.6); g.lineTo(5, y + 2); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); break;
    case 'lick': g.beginPath(); g.moveTo(-8, y - 2); g.quadraticCurveTo(0, y + 5, 8, y - 2); g.stroke(); g.fillStyle = '#e0697a'; g.beginPath(); g.ellipse(6, y + 3, 4, 5, -0.4, 0, 7); g.fill(); g.lineWidth = 1.8; g.stroke(); break;
    // lip-sync shapes (change every 2-4 frames while the character speaks)
    case 'v1': ell(g, 0, y, 5.2, 2.9); g.fill(); break;
    case 'v2': g.beginPath(); g.roundRect(-9.5, y - 3.6, 19, 7.6, 3.8); g.fill(); break;
    case 'v3': shape(() => { g.moveTo(8, y); g.bezierCurveTo(8, y + 9.5, -8, y + 9.5, -8, y); g.bezierCurveTo(-8, y - 6.5, 8, y - 6.5, 8, y); }, [0, y + 8, 6, 4]); break;
    case 'v4': ell(g, 0, y, 4.6, 5.4); g.fill(); break;
    case 'v5': shape(() => { g.moveTo(-11, y - 3.5); g.quadraticCurveTo(0, y - 5.5, 11, y - 3.5); g.bezierCurveTo(11, y + 7, -11, y + 7, -11, y - 3.5); }, null, [-13, y - 7, 26, 6]); break;
  }
}
export const TALK = { neutral: ['dash', 'v1', 'v2', 'v3', 'v4', 'v5'], mad: ['grid', 'v5', 'yell', 'yell', 'O', 'v5'] };
function drawFace(g, c, v, s, eyeY) {
  const F = FACE25[c.expr] || FACE25.neutral, ink = INK, o = { look: c.look || [0, 0], blink: c.blink || 0, ink, t: c.t || 0, tremble: /panic|terror|dread|scared|horror|grit|nervous/.test(c.expr) };
  const fx = 17 * s, py = -v.up * 13, sp = EYE_X * (1 - 0.26 * Math.abs(s)), nar = 1 - 0.16 * Math.abs(s), E = Array.isArray(F.eye) ? F.eye : [F.eye, F.eye], B = Array.isArray(F.brow[0]) ? F.brow : [F.brow, F.brow];
  g.save(); g.translate(fx, py); g.lineCap = g.lineJoin = 'round';
  const pup = (e) => (['O', 'pin', 'teary'].includes(e) ? 4 : 0);
  if (F.blush || c.blush) { g.fillStyle = `rgba(255,96,96,${0.42 * (c.blush || 1)})`; ell(g, -22 * (1 - 0.3 * Math.abs(s)), eyeY + 12, 7.5, 4.6); g.fill(); ell(g, 22 * (1 - 0.3 * Math.abs(s)), eyeY + 12, 7.5, 4.6); g.fill(); }
  const bdy = c.browUp || 0;
  if (E[0] !== 'shades') for (const q of [-1, 1]) { const i = q < 0 ? 0 : 1; g.save(); g.translate(q * sp, 0); g.scale(nar, 1); brow(g, 0, eyeY - 9.8 - pup(E[i]) - bdy, q, B[i][0], B[i][1], ink); g.restore(); }
  for (const q of [-1, 1]) { g.save(); g.translate(q * sp, 0); g.scale(nar, 1); eye(g, E[q < 0 ? 0 : 1], 0, eyeY, q, o); g.restore(); }
  if (E[0] === 'shades') { g.fillStyle = ink; for (const q of [-1, 1]) { g.beginPath(); g.moveTo(q * 2, eyeY - 6); g.lineTo(q * 25, eyeY - 7); g.quadraticCurveTo(q * 25, eyeY + 9, q * 13, eyeY + 9); g.quadraticCurveTo(q * 4, eyeY + 8, q * 2, eyeY - 6); g.fill(); } line(g, -40, eyeY - 6, 40, eyeY - 6, 3); g.strokeStyle = 'rgba(255,255,255,.8)'; line(g, -18, eyeY + 3, -11, eyeY - 4, 2); line(g, 8, eyeY + 3, 15, eyeY - 4, 2); }
  if (c.outfit.glasses) { g.strokeStyle = ink; for (const q of [-1, 1]) { ell(g, q * sp, eyeY + 1.5, 11.5, 11.5); g.lineWidth = 2; g.stroke(); } line(g, -2.5, eyeY, 2.5, eyeY, 2); }
  let m = F.mouth; if (c.talk) m = (/angry|yell|rage|glare|stern/.test(c.expr) ? TALK.mad : TALK.neutral)[clamp(Math.round(c.talk), 0, 5)]; if (c.mouth) m = c.mouth;
  if (F.cheeks) { const n = 1 - 0.3 * Math.abs(s), r = 13.5 + 0.8 * Math.sin((c.t || 0) * 0.9); for (const q of [-1, 1]) { const X = q * 28 * n, Y = eyeY + 24; g.fillStyle = '#ffffff'; ell(g, X, Y, r, r * 0.92); g.fill(); g.fillStyle = `rgba(255,92,92,${0.3 + 0.3 * (c.blush || 0)})`; ell(g, X, Y + 1, r * 0.78, r * 0.62); g.fill(); g.strokeStyle = ink; g.lineWidth = 2.3; g.beginPath(); q > 0 ? g.arc(X, Y, r, -2.5, 1.9) : g.arc(X, Y, r, Math.PI - 1.9, Math.PI + 2.5); g.stroke(); } }
  g.save(); g.translate(-s * 2.5, -v.up * 2); mouth(g, m, MOUTH_Y, o);
  if (c.outfit.moustache) { g.fillStyle = c.outfit.hairCol; g.strokeStyle = ink; g.lineWidth = 1.6; const y = MOUTH_Y - 5; g.beginPath(); g.moveTo(0, y - 3.5); g.bezierCurveTo(9, y - 7.5, 16, y - 2, 19, y + 5); g.bezierCurveTo(12, y + 3.4, 6, y + 5, 0, y + 1.6); g.bezierCurveTo(-6, y + 5, -12, y + 3.4, -19, y + 5); g.bezierCurveTo(-16, y - 2, -9, y - 7.5, 0, y - 3.5); g.fill(); g.stroke(); }
  g.restore(); g.restore();
}

// ---------- hats and hair ----------
const hull = (pts) => { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); } for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); } lo.pop(); up.pop(); return [...lo, ...up]; };
/** Baseball cap turned by yaw: puffy crown (narrower at the base, taller on the brim side), closed all round, seams, button, brim projected from 3D. y0 = base line. */
const CAPG = { ab: 38.5, am: 42, H: 26.5, L: 35, w: 0.985, drop: 4.6, camber: 6.6 };
function cap(g, c, v, s, co, L, part, y0) {
  const col = c.outfit.hatCol, dark = mix(col, '#2a0010', 0.32), t = clamp(0.62 * Math.sin(v.el * D), -0.24, 0.34), { ab, am, H } = CAPG, m = Math.abs(s), q = s < 0 ? -1 : 1;
  const hF = H + 2.5 * m, hB = H - 9 * m, rim = (X) => y0 + t * Math.sqrt(Math.max(0, ab * ab - X * X));      // front rim of the crown seen from above / below
  // facing side = +x before mirroring
  const crown = () => { g.beginPath(); const p = (x) => q * x, bx = am + 0.6; g.moveTo(p(-ab), y0); g.bezierCurveTo(p(-bx - 1), y0 - 7, p(-bx - 0.6 * (1 - m)), y0 - hB * 0.76, p(-am * 0.8), y0 - hB * 0.94); g.bezierCurveTo(p(-am * 0.58), y0 - hB - 3, p(-am * 0.22), y0 - (hB + hF) / 2 - 3.6, p(0), y0 - (hB + hF) / 2 - 3.4);
    g.bezierCurveTo(p(am * 0.26), y0 - (hB + hF) / 2 - 4, p(am * 0.6), y0 - hF - 2.4, p(am * 0.82), y0 - hF * 0.93); g.bezierCurveTo(p(bx + 1), y0 - hF * 0.72, p(bx + 1.2), y0 - 8, p(ab), y0); for (let i = 0; i <= 14; i++) { const X = ab * (1 - i / 7); g.lineTo(p(X), rim(X)); } g.closePath(); };
  const topY = y0 - (hB + hF) / 2 - 3.4, sy = Math.sin(v.psi * D), cy = Math.cos(v.psi * D), P = (x, z, d) => [x * cy + z * sy, y0 + t * (-x * sy + z * cy) + d];
  const out = [], inn = []; for (let i = -12; i <= 12; i++) { const u = i / 12, x = ab * CAPG.w * u, zi = Math.sqrt(ab * ab - x * x), e = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 4)), 0.5); out.push(P(x, zi + CAPG.L * e - 1.5 * (1 - e), CAPG.drop * e + CAPG.camber * u * u)); inn.unshift(P(x, zi - 5, u * u * CAPG.camber * 0.35 - 0.5)); }
  const hp = hull([...out.flatMap(([x, y]) => [[x, y - 0.8], [x, y + 1.5]]), ...inn]), brim = () => { g.beginPath(); hp.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
  g.lineCap = g.lineJoin = 'round';
  if (part === 'brimInk') { g.fillStyle = g.strokeStyle = INK; brim(); g.fill(); g.lineWidth = 6; g.stroke(); return; }
  if (part === 'brim') { const under = t < -0.03; brim(); g.fillStyle = under ? mix(col, '#1a0008', 0.55) : dark; g.fill(); g.save(); brim(); g.clip(); g.strokeStyle = mix(col, '#ffffff', under ? 0.1 : 0.4); g.lineWidth = 1.5; g.beginPath(); out.slice(2, -2).forEach((p, i) => (i ? g.lineTo(p[0], p[1] - 1.9) : g.moveTo(p[0], p[1] - 1.9))); g.stroke(); g.restore(); return; }
  if (part === 'crownInk') { g.fillStyle = g.strokeStyle = INK; crown(); g.fill(); g.lineWidth = 7; g.stroke(); ell(g, -s * 2, topY - 1.6, 5.2, 4); g.fill(); return; }
  g.save(); g.translate(L.x * 1.45, L.y * 1.45); crown(); g.clip(); const G = g.createLinearGradient(L.x * am, 0, -L.x * am, 0); G.addColorStop(0, mix(col, '#ffffff', 0.1)); G.addColorStop(0.22, col); G.addColorStop(0.64, col); G.addColorStop(1, mix(col, '#3a0020', 0.38)); g.fillStyle = G; g.fillRect(-60, y0 - 50, 120, 90);
  g.strokeStyle = mix(col, '#2a0010', 0.5); for (const lon of [0, 62, 122, 180, 238, 298]) { const k = Math.cos((lon + v.psi) * D); if (k < 0.1) continue; const n = Math.sin((lon + v.psi) * D); g.lineWidth = 1.3; g.beginPath(); g.moveTo(-s * 2, topY); g.bezierCurveTo(n * am * 0.7 - s, topY + 1.5, n * am * 1.04, y0 - H * 0.55, n * ab, y0 + t * k * ab); g.stroke(); }
  g.fillStyle = 'rgba(30,0,16,.26)'; g.beginPath(); for (let i = 0; i <= 14; i++) { const X = -ab + ab * i / 7; g.lineTo(X * 1.12, rim(X) - 4); } g.lineTo(60, y0 + 40); g.lineTo(-60, y0 + 40); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 1.8; const qx = Math.sign(L.x) || -1, hh = qx === q ? hF : hB; g.beginPath(); g.moveTo(qx * (am - 3.4), y0 - hh * 0.36); g.bezierCurveTo(qx * (am - 3.6), y0 - hh * 0.72, qx * am * 0.78, y0 - hh * 0.86, qx * am * 0.52, y0 - hh * 0.95); g.stroke(); g.restore();
}
/** Hair as a cap whose lower edge depends on longitude: fringe in front, sideburn at the temples, straight nape line behind (covers 55% of the back view). */
function hairPath(g, c, psi, L) { const st = c.outfit.hair, m = Math.sin(psi * D) < 0 ? -1 : 1, ap = Math.abs(((psi + 180) % 360 + 360) % 360 - 180);
  const back = [[0, 0.8], [45, 0.47], [90, 0.06], [120, -0.22], [150, -0.72], [172, -1.05]], front = [[0, 0.8], [30, 1.05]]; const at = (T) => { for (let i = 1; i < T.length; i++) if (ap <= T[i][0]) return lerp(T[i - 1][1], T[i][1], (ap - T[i - 1][0]) / (T[i][0] - T[i - 1][0])); return T[T.length - 1][1]; };
  const xb = -at(back) * 46, xf = at(front) * 46, nape = st === 'long' && ap > 97 ? 62 : 5, fr = st === 'part' ? -19 : st === 'fringe' ? -13 : st === 'bald' ? -60 : -21;  // facing right; mirrored below
  g.beginPath(); const X = (x) => m * x; g.moveTo(X(-60), -60); g.lineTo(X(-60), nape);
  if (ap > 171) { g.lineTo(X(60), nape); g.lineTo(X(60), -60); } else {
    g.lineTo(X(Math.max(-60, xb - 7)), nape); g.quadraticCurveTo(X(xb), nape - 1, X(xb + 1.5), nape - 12); g.quadraticCurveTo(X(xb + 2), fr + 5, X(xb + 10), fr + 1);
    if (xf < 47) { g.quadraticCurveTo(X(0), fr - (st === 'part' ? 9 : 4), X(xf - 10), fr + 2); g.quadraticCurveTo(X(xf), fr + 6, X(xf), nape - 14); g.lineTo(X(60), nape - 6); g.lineTo(X(60), -60); }
    else { g.quadraticCurveTo(X((xb + 46) / 2), fr - (st === 'part' ? 9 : 4), X(60), fr + 6); g.lineTo(X(60), -60); } }
  g.closePath(); }
function hair(g, c, v, s, L) { const col = c.outfit.hairCol; if (c.outfit.hair === 'none') return; g.save(); headPath(g, s); g.clip(); hairPath(g, c, v.psi, L); g.fillStyle = col; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.2; g.stroke(); hairPath(g, c, v.psi, L); g.clip();
  const lt = mix(col, '#ffffff', 0.28); g.strokeStyle = lt; const sh = 14 * s; g.globalAlpha = 0.75; for (const [y, w, a] of [[-33, 1.7, 1], [-28, 1.4, 0.8], [-22, 1.2, 0.6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(-26 + sh, y + 3); g.quadraticCurveTo(4 + sh, y - 9, 33 + sh * 0.6, y + 9 * a); g.stroke(); } g.globalAlpha = 1;
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.8; const q = L.x < 0 ? -1 : 1; g.beginPath(); g.moveTo(q * 40, -14); g.quadraticCurveTo(q * 36, -30, q * 20, -38); g.stroke(); g.restore(); }
function hatOther(g, c, v, s, co, L, part, y0) { // bowler / hard hat / beanie: dome + band + full brim
  if (c.outfit.hat === 'tophat') { const col = c.outfit.hatCol, t = clamp(Math.sin(v.el * D) + 0.07, -0.25, 0.5), H = 60, a = 37, b = 41, br = 60, cr = () => { g.beginPath(); g.moveTo(-a, y0); g.bezierCurveTo(-a + 3, y0 - 24, -a + 1, y0 - 44, -b, y0 - H); g.quadraticCurveTo(s * 2, y0 - H - 5 - 2 * Math.max(0, t) * a * 0.5, b, y0 - H); g.bezierCurveTo(a - 1, y0 - 44, a - 3, y0 - 24, a, y0); g.quadraticCurveTo(0, y0 + 2 * t * a * 0.9, -a, y0); g.closePath(); }, bm = () => { g.beginPath(); g.ellipse(s * 2, y0 + 1.5, br, Math.max(4.4, br * Math.abs(t)), 0, 0, 7); };
    if (part === 'ink') { g.fillStyle = g.strokeStyle = INK; g.lineJoin = 'round'; g.lineWidth = 7; cr(); g.fill(); g.stroke(); bm(); g.fill(); g.lineWidth = 5.6; g.stroke(); return; }
    bm(); g.fillStyle = mix(col, '#ffffff', 0.14); g.fill(); g.save(); g.translate(L.x, L.y); cr(); g.clip(); const G = g.createLinearGradient(L.x * a, 0, -L.x * a, 0); G.addColorStop(0, mix(col, '#ffffff', 0.36)); G.addColorStop(0.3, mix(col, '#ffffff', 0.06)); G.addColorStop(0.62, col); G.addColorStop(1, mix(col, '#000008', 0.55)); g.fillStyle = G; g.fillRect(-60, y0 - 80, 120, 120);
    g.fillStyle = c.outfit.bandCol || '#b5382c'; g.beginPath(); g.moveTo(-60, y0 - 15); g.quadraticCurveTo(0, y0 - 15 + 2 * t * a * 0.9, 60, y0 - 15); g.lineTo(60, y0 + 20); g.lineTo(-60, y0 + 20); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.2; const q = Math.sign(L.x) || -1; line(g, q * (a - 5), y0 - 22, q * (a - 4), y0 - H + 8, 2.2); g.restore(); return; }
  const T = c.outfit.hat, col = c.outfit.hatCol, t = clamp(Math.sin(v.el * D) + 0.07, -0.25, 0.5), H = T === 'beanie' ? 33 : T === 'hardhat' ? 34 : T === 'straw' ? 28 : 33, a = T === 'beanie' ? 43 : T === 'straw' ? 35 : 40, br = T === 'bowler' ? 53 : T === 'straw' ? 67 : T === 'hardhat' ? 46 : 0, front = T === 'hardhat' ? 10 : 2;
  const dome = () => { g.beginPath(); g.moveTo(-a, y0); g.bezierCurveTo(-a - 1, y0 - H * 0.8, -a * 0.62, y0 - H - 3, s * 2, y0 - H - 3); g.bezierCurveTo(a * 0.62, y0 - H - 3, a + 1, y0 - H * 0.8, a, y0); g.quadraticCurveTo(0, y0 + 2 * t * a * 0.9, -a, y0); g.closePath(); };
  const brim = () => { g.beginPath(); g.ellipse(s * front, y0 + 1.5, br, Math.max(3.4, br * Math.abs(t)), 0, 0, 7); };
  if (part === 'ink') { g.fillStyle = g.strokeStyle = INK; g.lineWidth = 7; dome(); g.fill(); g.stroke(); if (br) { brim(); g.fill(); g.lineWidth = 5.6; g.stroke(); } return; }
  if (br) { brim(); g.fillStyle = mix(col, '#100010', 0.25); g.fill(); g.strokeStyle = mix(col, '#ffffff', 0.45); g.lineWidth = 1.4; g.beginPath(); g.ellipse(s * front, y0 + 0.4, br - 2, Math.max(2.4, br * Math.abs(t) - 1), 0, 0.5, 2.5); g.stroke(); }
  g.save(); g.translate(L.x, L.y); dome(); g.clip(); const G = g.createLinearGradient(L.x * a, 0, -L.x * a, 0); G.addColorStop(0, mix(col, '#ffffff', 0.24)); G.addColorStop(0.35, col); G.addColorStop(0.62, col); G.addColorStop(1, mix(col, '#0a0014', 0.5)); g.fillStyle = G; g.fillRect(-60, y0 - 60, 120, 90);
  if (T === 'straw') { g.strokeStyle = mix(col, '#7a4a10', 0.4); g.lineWidth = 1.1; for (let i = -6; i <= 6; i++) { const X = a * Math.sin((i * 15 + v.psi % 15) * D); line(g, X * 0.55 + s * 2, y0 - H - 2, X, y0 + 6, 1.1); } for (const Y of [8, 14, 20]) { g.beginPath(); g.moveTo(-60, y0 - Y - 6); g.quadraticCurveTo(0, y0 - Y - 6 + 1.6 * t * a, 60, y0 - Y - 6); g.stroke(); } }
  if (T === 'bowler' || T === 'straw') { g.fillStyle = T === 'straw' ? (c.outfit.bandCol || '#b5382c') : mix(col, '#000000', 0.55); g.beginPath(); g.moveTo(-60, y0 - 9); g.quadraticCurveTo(0, y0 - 9 + 2 * t * a * 0.9, 60, y0 - 9); g.lineTo(60, y0 + 20); g.lineTo(-60, y0 + 20); g.fill(); }
  if (T === 'hardhat') { g.strokeStyle = mix(col, '#40200a', 0.45); g.lineWidth = 2; for (const lon of [-22, 0, 22, 158, 180, 202]) { const q = Math.cos((lon + v.psi) * D); if (q < 0) continue; const X = a * Math.sin((lon + v.psi) * D); g.beginPath(); g.moveTo(X * 0.4 + s * 2, y0 - H - 3); g.quadraticCurveTo(X * 1.02, y0 - H * 0.8, X, y0 + 4); g.stroke(); } }
  if (T === 'beanie') { g.fillStyle = mix(col, '#ffffff', 0.18); g.beginPath(); g.rect(-60, y0 - 11, 120, 30); g.fill(); g.strokeStyle = mix(col, '#000', 0.4); g.lineWidth = 1.4; for (let i = -5; i <= 5; i++) { const X = 43 * Math.sin((i * 16 + (v.psi % 16)) * D); line(g, X, y0 - 11, X, y0 + 8, 1.3); } line(g, -60, y0 - 11, 60, y0 - 11, 2); }
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 1.9; const q = Math.sign(L.x) || -1; g.beginPath(); g.moveTo(q * (a - 4), y0 - H * 0.35); g.quadraticCurveTo(q * (a - 5), y0 - H * 0.85, q * a * 0.42, y0 - H + 0.5); g.stroke(); g.restore(); }

// ---------- effects around the head ----------
const drop = (g, x, y, r, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -r * 1.7); g.bezierCurveTo(r * 0.5, -r * 0.7, r, -r * 0.1, r, r * 0.35); g.arc(0, r * 0.35, r, 0, Math.PI); g.bezierCurveTo(-r, -r * 0.1, -r * 0.5, -r * 0.7, 0, -r * 1.7); g.closePath(); g.fillStyle = '#5cc4f5'; g.fill(); g.strokeStyle = INK; g.lineWidth = 1.7; g.stroke(); g.fillStyle = '#fff'; ell(g, -r * 0.3, r * 0.15, r * 0.22, r * 0.36); g.fill(); g.restore(); };
const puff = (g, x, y, r) => { const B = [[0, 0, 1], [-0.85, 0.25, 0.68], [0.85, 0.2, 0.7], [-0.4, -0.55, 0.66], [0.45, -0.5, 0.7]]; g.fillStyle = g.strokeStyle = INK; for (const [a, b, q] of B) { ell(g, x + a * r, y + b * r, r * q + 1.6, r * q + 1.6); g.fill(); } g.fillStyle = '#fff'; for (const [a, b, q] of B) { ell(g, x + a * r, y + b * r, r * q, r * q); g.fill(); } g.fillStyle = 'rgba(150,150,190,.35)'; ell(g, x + 0.1 * r, y + 0.55 * r, r * 1.1, r * 0.36); g.fill(); };
function headFx(g, c, s, kind) { const t = c.t || 0; g.lineCap = g.lineJoin = 'round';
  if (kind === 'sweat' || kind === 'sweat3') { const N = kind === 'sweat' ? [[1, 0]] : [[1, 0], [-1, 9], [1, 17]]; for (const [q, o] of N) { const p = ((t + o) % 24) / 24; g.globalAlpha = 1 - sstep(0.75, 1, p); drop(g, q * (43 + (kind === 'sweat3' ? 9 * p : 0)) + 6 * s, -16 + 34 * p * p + (o === 17 ? -14 : 0), kind === 'sweat3' ? 5.4 : 4.8, q * -0.25); g.globalAlpha = 1; } }
  if (kind === 'joy') for (const q of [-1, 1]) for (const o of [0, 7]) { const p = ((t + o + (q > 0 ? 3 : 0)) % 14) / 14; g.globalAlpha = 1 - p * p; drop(g, q * (30 + 26 * p) + 14 * s, 2 - 18 * p + 34 * p * p, 4.6 * (1 - 0.3 * p), q * 1.1); g.globalAlpha = 1; }
  if (kind === 'steam') for (const q of [-1, 1]) for (const o of [0, 6, 12]) { const p = ((t * 0.9 + o) % 18) / 18; g.globalAlpha = 1 - sstep(0.7, 1, p); puff(g, q * (50 + 34 * p), -14 - 20 * p + 3 * Math.sin(o), 5 + 8 * p); g.globalAlpha = 1; }
  if (kind === 'zzz') for (const o of [0, 20, 40]) { const p = ((t + o) % 60) / 60, sz = 7 + 9 * p, x = 36 + 26 * p + 4 * Math.sin(p * 9), y = -34 - 44 * p; g.globalAlpha = sstep(0, 0.12, p) * (1 - sstep(0.8, 1, p)); g.strokeStyle = INK; const z = () => { g.beginPath(); g.moveTo(x - sz / 2, y - sz / 2); g.lineTo(x + sz / 2, y - sz / 2); g.lineTo(x - sz / 2, y + sz / 2); g.lineTo(x + sz / 2, y + sz / 2); g.stroke(); }; g.lineWidth = 5.6; z(); g.strokeStyle = '#fff'; g.lineWidth = 2.6; z(); g.globalAlpha = 1; }
  if (kind === 'lines') { g.strokeStyle = INK; for (const a of [-58, -36, -14, 14, 36, 58]) { const A = (a - 90) * D, w = 3.4 + (Math.abs(a) < 20 ? 0.6 : 0), r0 = 62 + (t % 4 < 2 ? 0 : 3); line(g, Math.cos(A) * r0, Math.sin(A) * r0, Math.cos(A) * (r0 + 13), Math.sin(A) * (r0 + 13), w); } }
}

// ---------- head assembly ----------
function drawHead(g, c, v, L) { // g is already at the head centre, 1 unit = 1 unit; v.psi view yaw of the head, v.el view elevation, v.up look-up amount (-1..1)
  const s = Math.sin(v.psi * D), co = Math.cos(v.psi * D), O = c.outfit, F = FACE25[c.expr] || {}, hat = O.hat, face = Math.abs(((v.psi + 180) % 360 + 360) % 360 - 180) <= 97;
  const Bk = Array.isArray((F.brow || [0])[0]) ? Math.min(...F.brow.map((b) => Math.min(...b))) : Math.min(...(F.brow || [0])), y0 = (hat === 'cap' ? -26.5 : -20) - v.up * 9 - (face ? clamp((-Bk - 2.5) * 1.15, 0, 7.5) : 0), skin = c.skinTint || (F.skin ? mix(O.skin, F.skin, c.tintK ?? 1) : O.skin), shade = mix(skin, '#8f78c4', 0.36);
  if (hat === 'cap' && co < 0.05) { cap(g, c, v, s, co, L, 'brimInk', y0); cap(g, c, v, s, co, L, 'brim', y0); }
  if (O.hair === 'bun' && hat === 'none') { g.fillStyle = INK; const bx = -s * 26, by = -48; ell(g, bx, by, 18.5, 16.5); g.fill(); g.fillStyle = O.hairCol; ell(g, bx + L.x, by + L.y, 14.8, 12.8); g.fill(); g.strokeStyle = mix(O.hairCol, '#fff', 0.4); g.lineWidth = 1.5; g.beginPath(); g.arc(bx, by, 9, 3.4, 4.9); g.stroke(); }
  if (O.hair === 'long') { const bx = -s * 9, lh = (e) => { g.beginPath(); g.moveTo(-46 + e + bx, -8); g.bezierCurveTo(-53 + e + bx, 24, -50 + e + bx, 46, -43 + e + bx, 60 - e); g.quadraticCurveTo(bx - 20, 67 - e, bx, 63 - e); g.quadraticCurveTo(bx + 20, 67 - e, 43 - e + bx, 60 - e); g.bezierCurveTo(50 - e + bx, 46, 53 - e + bx, 24, 46 - e + bx, -8); g.closePath(); }; g.fillStyle = g.strokeStyle = INK; lh(0); g.fill(); g.lineWidth = 4; g.stroke(); g.fillStyle = mix(O.hairCol, '#2a1020', 0.18); lh(2); g.fill(); g.strokeStyle = mix(O.hairCol, '#ffffff', 0.3); g.lineWidth = 1.5; line(g, bx - 40, 20, bx - 37, 52, 1.6); line(g, bx + 41, 24, bx + 38, 50, 1.4); }
  // ink silhouette, then the fill pushed towards the light: thin line on the lit side, thick on the shadow side
  g.fillStyle = g.strokeStyle = INK; g.lineJoin = 'round'; headPath(g, s); g.fill(); g.lineWidth = 8.8; g.stroke();
  g.save(); g.translate(L.x * 2.3, L.y * 2.3); headPath(g, s); g.clip();
  const G = g.createRadialGradient(L.x * 13, L.y * 13, 26, L.x * 13, L.y * 13, 62); G.addColorStop(0, skin); G.addColorStop(0.52, skin); G.addColorStop(0.8, mix(skin, shade, 0.5)); G.addColorStop(1, shade); g.fillStyle = G; g.fillRect(-60, -60, 120, 120);
  if (c.rim) { g.strokeStyle = c.rim; g.lineWidth = 2; g.lineCap = 'round'; const q = Math.sign(L.x) || -1; g.beginPath(); g.moveTo(q * 41.5, 4); g.quadraticCurveTo(q * 42, -20, q * 26, -33); g.stroke(); }
  if (F.fx === 'gloom' || c.gloom) { const G2 = g.createLinearGradient(0, -40, 0, 12); G2.addColorStop(0, 'rgba(40,50,110,.75)'); G2.addColorStop(1, 'rgba(40,50,110,0)'); g.fillStyle = G2; g.fillRect(-60, -60, 120, 80); }
  g.restore();
  hair(g, c, v, s, L);
  if (O.hair === 'long' && co < -0.4) { const bx = -s * 9, wv = (e) => { g.beginPath(); g.moveTo(-44 + e + bx * 0.4, -14); g.bezierCurveTo(-52 + e + bx, 20, -50 + e + bx, 44, -43 + e + bx, 58 - e); g.quadraticCurveTo(bx - 20, 65 - e, bx, 61 - e); g.quadraticCurveTo(bx + 20, 65 - e, 43 - e + bx, 58 - e); g.bezierCurveTo(50 - e + bx, 44, 52 - e + bx, 20, 44 - e + bx * 0.4, -14); g.closePath(); }; g.fillStyle = O.hairCol; wv(2.5); g.fill(); g.save(); wv(3); g.clip(); g.lineCap = 'round'; for (const [x, w, k] of [[-30, 1.8, 0.34], [-14, 1.5, 0.22], [4, 1.8, 0.3], [21, 1.5, 0.2], [34, 1.6, -0.3]]) { g.strokeStyle = k > 0 ? mix(O.hairCol, '#ffffff', k) : mix(O.hairCol, '#2a1020', -k); g.lineWidth = w; g.beginPath(); g.moveTo(x * 0.8 + bx * 0.4, -18); g.bezierCurveTo(x * 1.15 + bx, 8, x * 0.95 + bx, 30, x * 1.08 + bx, 56); g.stroke(); } g.restore(); }
  if (hat !== 'none' && O.hair !== 'none') { /* hair patches stay visible under the hat */ }
  if (hat !== 'none') { g.save(); headPath(g, s); g.clip(); g.fillStyle = 'rgba(40,20,60,.20)'; const t = clamp(Math.sin(v.el * D) + 0.05, -0.3, 0.55); g.beginPath(); g.moveTo(-60, y0 + 3); g.quadraticCurveTo(0, y0 + 9 + 60 * t + (co > 0 ? 9 * co : 0), 60, y0 + 3); g.lineTo(60, -60); g.lineTo(-60, -60); g.fill(); g.restore(); }
  if (face) { g.save(); headPath(g, s); g.clip(); drawFace(g, c, v, s, hat === 'none' ? 5 : 4.5); g.restore(); }
  if (O.whiskers) for (const st of [0, 1]) for (const q of [-1, 1]) { const A = (q * 74 + v.psi) * D, X = 43 * Math.sin(A), z = Math.cos(A); if (z < -0.35) continue; const w = 0.62 + 0.38 * Math.abs(z), out = Math.sign(X) || q; for (const [dx, dy, r] of [[0, 0, 9.5], [out * 3.5, 12, 11], [out * 1, 25, 10], [-out * 4, 34, 7.5]]) { ell(g, X + dx * w, dy - 2, (r + (st ? 0 : 3.4)) * w, r + (st ? 0 : 3.2)); g.fillStyle = st ? mix(O.hairCol, '#ffffff', 0.2) : INK; g.fill(); } if (st) { g.strokeStyle = mix(O.hairCol, '#5a5f80', 0.4); g.lineWidth = 1.5; for (const y of [4, 15, 26]) { g.beginPath(); g.arc(X + out * 2, y, 5 * w, 0.4, 2.2); g.stroke(); } } }
  if (hat === 'cap') { const above = Math.sin(v.el * D) > -0.02; if (co >= 0.05) { const B = () => { cap(g, c, v, s, co, L, 'brimInk', y0); cap(g, c, v, s, co, L, 'brim', y0); }; if (above) B(); cap(g, c, v, s, co, L, 'crownInk', y0); cap(g, c, v, s, co, L, 'crown', y0); if (!above) B(); } else { cap(g, c, v, s, co, L, 'crownInk', y0); cap(g, c, v, s, co, L, 'crown', y0); } }
  else if (hat !== 'none') { hatOther(g, c, v, s, co, L, 'ink', y0); hatOther(g, c, v, s, co, L, 'fill', y0); }
  if (face && F.fx === 'tears') { const t = c.t || 0, sp = EYE_X * (1 - 0.3 * Math.abs(s)); g.save(); headPath(g, s); g.clip(); for (const q of [-1, 1]) { const x = 17 * s + q * (sp + 3), y = 15; g.fillStyle = '#6cc9f6'; g.beginPath(); g.moveTo(x - 4, y); g.bezierCurveTo(x - 5 + Math.sin(t * 0.6), y + 14, x + q * 4 - 6, y + 24, x + q * 6 - 5, 50); g.lineTo(x + q * 6 + 6, 50); g.bezierCurveTo(x + q * 4 + 5, y + 24, x + 5 - Math.sin(t * 0.6), y + 14, x + 4, y); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.5; g.stroke(); } g.restore(); }
  for (const k of [F.fx, ...(c.fx || [])]) if (k && (face || k === 'steam' || k === 'zzz' || k === 'lines')) headFx(g, c, s, k);
}

// ---------- torso ----------
function torsoPath(g, tw, bw, h = 98) { g.beginPath(); g.moveTo(-bw, -30); g.bezierCurveTo(-bw + 0.4, -9, -bw + 9, 0, -bw * 0.4, 0); g.lineTo(bw * 0.4, 0); g.bezierCurveTo(bw - 9, 0, bw - 0.4, -9, bw, -30); g.bezierCurveTo(bw + 0.5, -50, tw + 4.2, -66, tw, -h + 18); g.bezierCurveTo(tw - 2.4, -h + 5, tw * 0.62, -h, 0, -h); g.bezierCurveTo(-tw * 0.62, -h, -tw + 2.4, -h + 5, -tw, -h + 18); g.bezierCurveTo(-tw - 4.2, -66, -bw - 0.5, -50, -bw, -30); g.closePath(); }
const TW = (fat) => 26 + 10.5 * fat, BW = (fat) => 30 + 19 * fat, beltY = (O) => (O.bottom === 'shorts' ? -36 : -25);      // half widths (shoulder, belly) and belt line
const hwAt = (tw, bw, y) => { const u = clamp((-y - 30) / 50); return lerp(bw, tw, u) + 2.6 * Math.sin(Math.PI * u); };
const shadeGrad = (g, col, L, w, dark = '#3a1030', k = 0.42) => { const q = Math.sign(L.x) || -1, G = g.createLinearGradient(q * w, 0, -q * w, 0); G.addColorStop(0, mix(col, '#ffffff', 0.3)); G.addColorStop(0.16, mix(col, '#ffffff', 0.16)); G.addColorStop(0.3, col); G.addColorStop(0.62, col); G.addColorStop(0.84, mix(col, dark, k * 0.7)); G.addColorStop(1, mix(col, dark, k)); return G; };
function shadeFill(g, col, L, w, y0, y1, dark, k) { g.fillStyle = shadeGrad(g, col, L, w, dark, k); g.fillRect(-90, y0, 180, y1 - y0); }
function drawTorso(g, c, v, L, stage) { // local: bottom centre = 0,0, up = -y
  const O = c.outfit, fat = O.fat || 0, tw = TW(fat), bw = BW(fat), wy = beltY(O), s = Math.sin(v.psi * D), co = Math.cos(v.psi * D), lon = (deg, y) => [hwAt(tw, bw, y) * 0.93 * Math.sin((deg + v.psi) * D), Math.cos((deg + v.psi) * D)];
  if (stage === 'ink') { g.fillStyle = g.strokeStyle = INK; g.lineJoin = 'round'; torsoPath(g, tw, bw); g.fill(); g.lineWidth = 7.2; g.stroke(); return; }
  g.save(); g.translate(L.x * 1.45, L.y * 1.45); torsoPath(g, tw, bw); g.clip();
  shadeFill(g, O.shirt, L, bw, -110, 10);
  g.lineCap = 'round';
  if (O.vest) for (const q of [-1, 1]) { // open vest / hi-vis panels
    g.fillStyle = O.vest; g.beginPath(); for (const y of [-100, -70, -40, 0]) { const [x] = lon(q * 24, y); y === -100 ? g.moveTo(x, y) : g.lineTo(x, y); } if (q * s > 0.94) { /* panel turned away */ } const e = q > 0 ? 90 : -90; g.lineTo(e, 0); g.lineTo(e, -100); g.closePath(); if (Math.cos((q * 24 + v.psi) * D) > -0.2 || co < 0) { g.fill(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(); } }
  if (O.vest && co < 0.1) { g.fillStyle = O.vest; g.globalAlpha = 1; g.fillRect(-90, -100, 180, 100); }
  if (O.vest && O.hivis) { g.fillStyle = '#f3f6c8'; g.globalAlpha = 0.95; for (const y of [-52, -30]) { g.fillRect(-90, y, 180, 7); } g.globalAlpha = 1; }
  if (O.bottom === 'shorts' || O.bottom === 'pants') { g.save(); g.beginPath(); g.rect(-90, wy, 180, 60); g.clip(); shadeFill(g, O.pants, L, bw, wy, 10, '#0a0a34', 0.46); g.restore(); g.strokeStyle = INK; line(g, -90, wy, 90, wy, 2.4); if (O.belt) { g.fillStyle = O.belt; g.fillRect(-90, wy - 3, 180, 6); line(g, -90, wy - 3, 90, wy - 3, 1.6); line(g, -90, wy + 3, 90, wy + 3, 1.6); const [bx, bc] = lon(0, wy); if (bc > 0) { g.fillStyle = '#e8c04a'; g.fillRect(bx - 5 * bc, wy - 4.5, 10 * bc, 9); g.lineWidth = 1.4; g.strokeRect(bx - 5 * bc, wy - 4.5, 10 * bc, 9); } } }
  if (O.buttons) { for (const y of [-72, -54, -36]) { const [x, z] = lon(0, y); if (z > 0.05) { g.fillStyle = O.buttons; ell(g, x, y, 2.9 * Math.max(0.4, z), 2.9); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.3; g.stroke(); } } const [x0] = lon(4, -90), [x1, z1] = lon(4, -30); if (z1 > 0) { g.globalAlpha = 0.5; line(g, x0, -92, x1, -28, 1.3); g.globalAlpha = 1; } }
  if (O.tie) { const [x, z] = lon(0, -80); if (z > -0.15) { const w = 5.6 * Math.max(0.35, z); g.fillStyle = O.tie; g.strokeStyle = INK; g.beginPath(); g.moveTo(x - w * 0.55, -92); g.lineTo(x + w * 0.55, -92); g.lineTo(x + w * 0.5, -80); g.lineTo(x + w, -46); g.lineTo(x, -39); g.lineTo(x - w, -46); g.lineTo(x - w * 0.5, -80); g.closePath(); g.fill(); g.lineWidth = 1.8; g.stroke(); } }
  if (O.badge) { const [x, z] = lon(30, -56); if (z > 0.1) { g.fillStyle = '#fff'; g.strokeStyle = INK; g.lineWidth = 1.6; g.beginPath(); g.roundRect(x - 5.5 * z, -60, 11 * z, 14, 1.6); g.fill(); g.stroke(); g.fillStyle = '#2f6fd0'; g.fillRect(x - 4 * z, -58, 8 * z, 3); } }
  if (O.vneck && co > -0.12) { const [x, z] = lon(0, -84), w = 9.5 * Math.max(0.28, co); g.fillStyle = mix(O.skin, '#8f78c4', 0.18); g.beginPath(); g.moveTo(x - w * 1.25, -100); g.lineTo(x, -73.5); g.lineTo(x + w * 1.25, -100); g.closePath(); g.fill(); g.strokeStyle = O.trim || mix(O.shirt, '#3a1030', 0.3); g.lineWidth = 3.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(x - w * 1.25, -100); g.lineTo(x, -73.5); g.lineTo(x + w * 1.25, -100); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.2; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(x - w * 1.25 - 1.9, -99); g.lineTo(x, -71); g.lineTo(x + w * 1.25 + 1.9, -99); g.stroke(); g.globalAlpha = 1; }
  // soft shade under the chin, thin rim line on the lit side
  g.fillStyle = 'rgba(40,10,50,.24)'; ell(g, v.hx || 0, -97, 40, 18.5); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.86)'; g.lineWidth = 1.9; const q = Math.sign(L.x) || -1; g.beginPath(); g.moveTo(q * (bw - 5.4), wy - 5); g.quadraticCurveTo(q * (bw - 4.2), -56, q * (tw - 4), -74); g.stroke();
  g.restore();
}
// shorts leg in the torso frame: hull of (its half of) the pelvis and a loose, nearly level hem on the thigh
function tubePts(H, K, sd, bw, fat) {
  let ux = K[0] - H[0], uy = K[1] - H[1]; const d = Math.hypot(ux, uy) || 1, w = Math.min(1, d / 24); ux = ux / d * w; uy = uy / d * w + (1 - w); let n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
  const len = Math.max(d * 0.285, 14), lev = 0.55 * Math.max(0, uy); let nx = lerp(uy, 1, lev), ny = lerp(-ux, 0, lev); n = Math.hypot(nx, ny) || 1; nx /= n; ny /= n;
  const out = clamp(H[0] / DIM.hipX, -1, 1), still = sstep(0.7, 0.9, uy), hw = lerp(13, lerp(22, 26.8, still), sd) + 8 * fat, ex = H[0] * (1 - 0.75 * sd * still) + ux * len * (1 - 0.7 * still * sd) + out * 1.9 * (1 - sd * still), ey = H[1] + uy * len, a0 = lerp(-bw, 0, Math.max(0, out)), a1 = lerp(bw, 0, Math.max(0, -out));
  // a raised thigh stops being half of the pelvis and becomes a soft sleeve around the thigh
  const r = sstep(0, 1, (0.72 - uy) / 0.55), rw = 11.5 + 5 * fat, hr = lerp(hw, 12.5 + 5 * fat, r), an = [[a0, -30], [a1, -30], [a0 * 0.985, -14], [a1 * 0.985, -14]], cap = []; if (r > 0) for (let i = 0; i <= 8; i++) { const t = Math.PI / 2 + i * Math.PI / 8, cx = Math.cos(t), cy = Math.sin(t); cap.push([H[0] + (ux * cx - uy * cy * 1) * rw, H[1] + 2 + (uy * cx + ux * cy) * rw]); }
  const base = [...(r < 1 ? an.map(([x, y]) => [lerp(x, H[0], r), lerp(y, H[1] + 2, r)]) : []), ...cap], pts = hull([...base, [ex - nx * hr, ey - ny * hr], [ex + nx * hr, ey + ny * hr]]); pts.r = r; pts.base = base; pts.a = Math.asin(clamp(ux, -1, 1)); pts.H = [H[0], H[1] + 2]; pts.up = uy; pts.hem = ey; pts.ends = [[ex - nx * hr, ey - ny * hr], [ex + nx * hr, ey + ny * hr]]; return pts;
}
const reshape = (t, ends, hem) => Object.assign(hull([...t.base, ...ends]), { r: t.r, a: t.a, H: t.H, up: t.up, base: t.base, ends, hem });
const polyPath = (g, P) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };

// ---------- hands and feet ----------
function hand(g, E, H, w, kind, q, up) { const k = H.k, r = DIM.hand * k, a = Math.atan2(H.y - E.y, H.x - E.x); g.fillStyle = g.strokeStyle = INK; g.lineCap = 'round'; ell(g, H.x, H.y, r, r); g.fill(); const at = (ang, r0, r1, wd) => { g.lineWidth = wd * k; g.beginPath(); g.moveTo(H.x + Math.cos(ang) * r0 * k, H.y + Math.sin(ang) * r0 * k); g.lineTo(H.x + Math.cos(ang) * r1 * k, H.y + Math.sin(ang) * r1 * k); g.stroke(); };
  const th = q * (Math.cos(a) >= 0 ? 1 : -1);
  if (kind === 'point') { at(a, 3, 15, 4); at(a - 1.3 * (Math.cos(a) >= 0 ? 1 : -1), 3, 8, 3.6); }
  else if (kind === 'thumb') at(-Math.PI / 2, 2, 12.5, 4.6);
  else if (kind === 'open') { for (const d of [-0.62, -0.2, 0.22, 0.64]) at(a + d, 4, 12.5, 3.3); at(a + 1.5 * th, 3, 10, 3.4); }
  else at(a - 1.15 * (Math.cos(a) >= 0 ? 1 : -1), 3.4, 7.6, 3.4); }

/** Draw the whole character. c: { outfit, pose, expr, look:[x,y], blink, talk 0..5, t (frame), light:[x,y] towards the light on screen, hands:{L,R}, held:[{hand,draw,over}], fx:[], rim, blush, headScale }.
 *  view: { proj(p)->{x,y,k,z}, psi(p)->deg, el(p)->deg }. Returns the projected joints (for props, framing and effects). */
export function drawChar(g, c0, view) {
  const c = { outfit: CAPMAN, pose: {}, expr: 'neutral', look: [0, 0], blink: 0, talk: 0, t: 0, light: [-0.75, -0.66], hands: {}, held: [], ...c0 }; c.outfit = { ...(c0.outfit && c0.outfit !== CAPMAN ? CAST0 : CAPMAN), ...(c0.outfit || {}) };
  const P0 = norm(c.pose), psi0 = view.psi([0, 150, 0]), J = solve(P0, Math.sin(psi0 * D)), P = J.P;
  // whole-figure offset, squash and spin happen in body space on the camera plane
  const cs = Math.cos(psi0 * D), sn = Math.sin(psi0 * D), rr = P.roll * D, sx = 1 / Math.sqrt(P.sq), piv = P.piv; const root = (p) => { let X = p[0] * cs + p[2] * sn, Z = -p[0] * sn + p[2] * cs, Y = p[1]; X *= sx; Y *= P.sq; if (rr) { const a = X, b = Y - piv; X = a * Math.cos(rr) + b * Math.sin(rr); Y = piv - a * Math.sin(rr) + b * Math.cos(rr); } Y += P.dy; X += P.dx; return [X * cs - Z * sn, Y, X * sn + Z * cs]; };
  const S = {}; for (const k in J) if (k !== 'P') S[k] = view.proj(root(J[k])); const k0 = S.piv.k;
  g.save(); g.lineCap = g.lineJoin = 'round';
  const ang = Math.atan2(S.top.x - S.pel.x, S.pel.y - S.top.y), len = Math.hypot(S.top.x - S.pel.x, S.top.y - S.pel.y), kt = (S.top.k + S.pel.k) / 2, ky = Math.max(len / DIM.th, 0.74 * kt), [lx, ly] = c.light, Lr = (a) => ({ x: lx * Math.cos(a) + ly * Math.sin(a), y: -lx * Math.sin(a) + ly * Math.cos(a) }), Lt = Lr(ang);
  const tPsi = psi0 + P.twist, hp = root(J.head), hPsi = view.psi(hp) + P.hYaw + P.twist * 0.6, hEl = view.el(hp), LW = DIM.lw, O = c.outfit, short = O.bottom === 'shorts';
  const inT = (fn) => { g.save(); g.translate(S.pel.x, S.pel.y); g.rotate(ang); g.scale(kt, ky); fn(); g.restore(); };
  const leg = (q) => { const k = (S[q + 'hip'].k + S[q + 'an'].k) / 2; g.strokeStyle = INK; limb(g, S[q + 'hip'], S[q + 'kn'], S[q + 'an'], LW * k, 0.44); const A = S[q + 'an'], T = S[q + 'toe']; let tx = T.x, ty = T.y; { const mn = 11 * A.k, dx = tx - A.x, dy = ty - A.y, dl = Math.hypot(dx, dy); if (dl < mn) { const w = 1 - dl / mn, hx = (sn >= 0 ? 1 : -1) * (Math.abs(sn) > 0.12 ? 1 : (q === 'L' ? 1 : -1) * (sn >= 0 ? 1 : -1) * (cs >= 0 ? 1 : -1)), ex = dx + hx * mn * w, ey = dy * (1 - w * 0.5), el = Math.hypot(ex, ey) || 1; tx = A.x + ex / el * mn; ty = A.y + ey / el * mn; } } g.lineWidth = LW * k; g.beginPath(); g.moveTo(A.x, A.y); g.lineTo(tx, ty); g.stroke(); };
  const heldBy = (q) => c.held.filter((h) => h.hand === q), prop = (q, h) => { const H = S[q + 'h'], E = S[q + 'e']; g.save(); g.translate(H.x, H.y); g.scale(H.k, H.k); h.draw(g, { a: Math.atan2(H.y - E.y, H.x - E.x), S, psi: tPsi, c }); g.restore(); };
  const arm = (q) => { const k = (S[q + 's'].k + S[q + 'h'].k) / 2; g.strokeStyle = INK; for (const h of heldBy(q)) if (h.under) prop(q, h); g.strokeStyle = INK; g.lineCap = 'round'; limb(g, S[q + 's'], S[q + 'e'], S[q + 'h'], LW * k, 0.44); for (const h of heldBy(q)) if (!h.under && !h.over) prop(q, h); hand(g, S[q + 'e'], S[q + 'h'], LW, c.hands[q], q === 'L' ? 1 : -1); for (const h of heldBy(q)) if (h.over) prop(q, h); };
  // depth order: arms by hand/elbow depth, legs by knee/hip depth
  const az = (q) => (S[q + 'h'].z * 0.6 + S[q + 'e'].z * 0.4), lz = (q) => (S[q + 'kn'].z * 0.5 + S[q + 'hip'].z * 0.5), chin = S.head.y + 34 * S.head.k;
  const layer = (q) => { if (c.order && c.order[q] !== undefined) return c.order[q]; const z = az(q); if (z < -1.5) return -1; return S[q + 'h'].z > 9 && S[q + 'h'].y < chin && Math.abs(S[q + 'h'].x - S.head.x) < 58 * S.head.k ? 2 : 1; };
  const Q = ['L', 'R'].sort((a, b) => az(a) - az(b)), G_ = ['L', 'R'].sort((a, b) => lz(a) - lz(b)), side = Math.abs(lz('L') - lz('R')) > 7;
  if (c.behind) c.behind(g, S, c);
  for (const q of Q) if (layer(q) < 0) arm(q);
  // shorts: the far leg goes behind the near one; from the front both count as near
  const far = side ? [G_[0]] : [], near = side ? [G_[1]] : G_, fat = O.fat || 0, bw = BW(fat);
  if (short) {
    const ca = Math.cos(ang), sa = Math.sin(ang), toT = (p) => { const X = p.x - S.pel.x, Y = p.y - S.pel.y; return [(X * ca + Y * sa) / kt, (-X * sa + Y * ca) / ky]; }, sd = Math.abs(Math.sin(tPsi * D)), T = {};
    for (const q of ['L', 'R']) T[q] = tubePts(toT(S[q + 'hip']), toT(S[q + 'kn']), sd, bw, fat);
    { // legs close to vertical: both hems sit on one straight line (no steps or notches from any angle); side on they share the same width too
      const up = Math.min(T.L.up, T.R.up), m = sstep(0.62, 0.84, up), w = sstep(0.8, 0.95, sd) * sstep(0.62, 0.8, up); if (m > 0) { const sl = (t) => (t.ends[1][1] - t.ends[0][1]) / ((t.ends[1][0] - t.ends[0][0]) || 1), k = (sl(T.L) + sl(T.R)) * 0.12, y0 = (T.L.hem + T.R.hem) / 2, ax = [0, 1].map((n) => (T.L.ends[n][0] + T.R.ends[n][0]) / 2);
        for (const q of ['L', 'R']) { const t = T[q], E = t.ends.map((e, n) => { const x = lerp(e[0], ax[n], w); return [x, lerp(e[1], y0 + k * x, m)]; }); T[q] = reshape(t, E, lerp(t.hem, y0, m)); } }
      // hem corners of the two legs that nearly meet snap together, so no nubs show along the edge while he runs
      const P2 = [0, 1].map((n) => { const a = T.L.ends[n], b = T.R.ends[n], t = 0.5 * (1 - sstep(7, 18, Math.hypot(a[0] - b[0], a[1] - b[1]))); return [[lerp(a[0], b[0], t), lerp(a[1], b[1], t)], [lerp(b[0], a[0], t), lerp(b[1], a[1], t)]]; });
      T.L = reshape(T.L, [P2[0][0], P2[1][0]], T.L.hem); T.R = reshape(T.R, [P2[0][1], P2[1][1]], T.R.hem); }
    const line_ = (q) => inT(() => { g.lineJoin = 'round'; g.fillStyle = g.strokeStyle = INK; polyPath(g, T[q]); g.fill(); g.lineWidth = 7.2; g.stroke(); }), fill_ = (q, dark) => inT(() => { g.save(); g.translate(Lt.x * 1.45, Lt.y * 1.45); polyPath(g, T[q]); g.clip(); shadeFill(g, O.pants, Lt, bw, -60, 110, '#0a0a34', 0.46);
      if (dark) { const G = g.createLinearGradient(0, 2, 0, 15); G.addColorStop(0, 'rgba(8,8,44,0)'); G.addColorStop(1, 'rgba(8,8,44,.34)'); g.fillStyle = G; g.fillRect(-120, 2, 240, 110); } g.restore(); });
    for (const q of [...far, ...near]) leg(q); for (const q of [...far, ...near]) line_(q); for (const q of [...far, ...near]) fill_(q, far.includes(q));
    inT(() => drawTorso(g, c, { psi: tPsi }, Lt, 'ink')); inT(() => drawTorso(g, c, { psi: tPsi, hx: (S.head.x - S.top.x) / kt * 0.7 }, Lt, 'fill'));
    inT(() => { for (const q of ['L', 'R']) { if (T[q].up < 0.42 && sd < 0.72) continue; g.save(); g.beginPath(); g.rect(-90, -28.5, 180, 32.4); g.clip(); g.translate(Lt.x * 1.45, Lt.y * 1.45); polyPath(g, T[q]); g.clip(); shadeFill(g, O.pants, Lt, bw, -60, 110, '#0a0a34', 0.46); g.restore(); } });
    // seam between the two shorts legs (front and back), fades out as the legs swing or the body turns side on
    { const u = clamp((Math.min(T.L.up, T.R.up) - 0.55) / 0.3), z = Math.abs(Math.cos(tPsi * D)), w = u * clamp((z - 0.45) / 0.25) * (1 - sstep(0.3, 0.75, Math.abs(T.L.a - T.R.a))); if (w > 0.12) inT(() => { const sg = Math.cos(tPsi * D) > 0 ? 1 : -1, x = sg * Math.sin(tPsi * D) * bw * 0.5, hy = (T.L.hem + T.R.hem) / 2; g.fillStyle = INK; g.beginPath(); g.moveTo(x - 1.1 * w, -17 * w); g.quadraticCurveTo(x - 1.6 * w, -6, x - 2.6 * w, hy + 2.6); g.lineTo(x + 2.6 * w, hy + 2.6); g.quadraticCurveTo(x + 1.6 * w, -6, x + 1.1 * w, -17 * w); g.closePath(); g.fill(); }); }
    // raised near thigh seen from the front: in front of the body, merged into the shorts, only its hem keeps an ink line (side on it stays under the closed outline)
    for (const q of near) if (T[q].up < 0.42 && sd < 0.72) { leg(q); line_(q); fill_(q, false); inT(() => { g.save(); g.translate(Lt.x * 1.45, Lt.y * 1.45); torsoPath(g, TW(fat), bw); g.clip(); g.beginPath(); g.rect(-90, -31, 180, 60); g.clip(); polyPath(g, T[q]); g.fillStyle = g.strokeStyle = shadeGrad(g, O.pants, Lt, bw, '#0a0a34', 0.46); g.lineWidth = 8.4; g.lineJoin = 'round'; g.fill(); g.stroke(); g.restore(); g.strokeStyle = INK; g.lineCap = 'round'; const [[x0, y0], [x1, y1]] = T[q].ends; line(g, x0, y0, x1, y1, 3.6); });}
  } else {
    // the legs come out from under the body from every side; only a near thigh lifted level or higher (sitting) passes in front of it
    const ax = [0, 1, 2].map((n) => J.top[n] - J.pel[n]), al = Math.hypot(...ax) || 1, lift = (q) => { const d = [0, 1, 2].map((n) => J[q + 'hip'][n] - J[q + 'kn'][n]); return (d[0] * ax[0] + d[1] * ax[1] + d[2] * ax[2]) / (al * (Math.hypot(...d) || 1)); };
    const over = near.filter((q) => lift(q) < 0.15 && S[q + 'kn'].z > S[q + 'hip'].z - 4);
    for (const q of [...far, ...near]) if (!over.includes(q)) leg(q);
    inT(() => drawTorso(g, c, { psi: tPsi }, Lt, 'ink')); inT(() => drawTorso(g, c, { psi: tPsi, hx: (S.head.x - S.top.x) / kt * 0.7 }, Lt, 'fill'));
    for (const q of over) leg(q);
  }
  if (c.mid) c.mid(g, S, c);
  for (const q of Q) if (layer(q) === 1) arm(q);
  // head: rolls with the torso a little, scaled where it is
  const up = view.proj(root(add3(J.head, [0, 10, 0]))), hang = Math.atan2(up.x - S.head.x, S.head.y - up.y) + ang * 0.0 + (P.hRoll + (P.lean * sn + P.side * cs) * 0.3) * D;
  const vEl = hEl, look = clamp((P.hPitch - vEl * 0.55) / 34, -1, 1); g.save(); g.translate(S.head.x, S.head.y); g.rotate(hang); const hk = S.head.k * (c.headScale || 1); g.scale(hk, hk); drawHead(g, c, { psi: hPsi, el: vEl - P.hPitch * 0.8, up: look }, Lr(hang)); g.restore();
  for (const q of Q) if (layer(q) === 2) arm(q);
  if (c.front) c.front(g, S, c);
  g.restore(); S.hang = hang; S.k0 = k0; return S;
}
