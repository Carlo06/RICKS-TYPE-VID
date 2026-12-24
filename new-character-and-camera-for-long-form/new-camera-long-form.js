// new-camera-long-form.js: THE LONG-FORM CAMERA (1920x1080, 30 fps). Every speed, length and easing curve was measured on the three long-form reference videos
// (background tracked frame by frame). Only the way the camera moves is copied, never a shot. Metres, y up. Everything is a function of the frame number.
// The camera stands still and ZOOMS and TURNS, like in the references: there the background grows exactly as fast as the person (measured ratio 1.00), so the whole picture scales and slides as one.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180, S = (t) => t * t * (3 - 2 * t), S5 = (t) => t * t * t * (t * (t * 6 - 15) + 10);

/** What the references do (482 shots tracked). perSec: zoom (or picture widths) per second; strong: top 10 %; total: zoom over the whole shot; share: part of all shots. */
export const REF = {
  push: { share: 0.66, sec: 1.2, perSec: 0.084, strong: 0.26, total: 1.10, big: 1.41 },   // the main move: a slow zoom onto the subject
  pull: { share: 0.09, sec: 1.6, perSec: 0.132, strong: 0.42, total: 0.81, big: 0.36 },   // reveals only
  pan: { share: 0.09, sec: 1.5, perSec: 0.122, strong: 0.36 },
  tilt: { share: 0.08, sec: 1.1, perSec: 0.103, strong: 0.40 },
  hold: { share: 0.08, sec: 1.6, perSec: 0.006 },                                         // never frozen: a tiny push
  flat: 1.00,                                                                             // speed of the background divided by speed of the person, in every zoom
  crash: { frames: 13, zoom: 1.21, big: 1.64, roll: 0.35, bigRoll: 3.4, wait: 11 },       // sudden zoom, about 11 frames after the cut
  snapOut: { frames: 16, zoom: 0.79, big: 0.53 },
  whip: { frames: 12, width: 0.17, big: 0.54 },
  shake: { frames: 11, flips: 4, px: 28, big: 112 },                                      // px on a 1920 picture
};
/** Easing curves fitted to the measured moves. */
export const EASE = {
  push: (t) => { t = clamp(t); return 0.04 * t + 0.96 * S(t); },                    // eased over the WHOLE shot, so the cut comes while it still moves
  crash: (t) => { t = clamp(t); return 0.15 * t + 0.85 * S(1 - Math.pow(1 - t, 1.04)); },
  pan: (t) => { t = clamp(t); return 0.03 * t + 0.97 * S5(t); },
  pull: (t) => { t = clamp(t); return 0.12 * t + 0.88 * S5(Math.pow(t, 1.03)); },
  lin: (t) => clamp(t),
};
const pushZoom = (T) => Math.max(1.04, Math.exp(T < 1.8 ? 0.086 * T : 0.155 + 0.02 * (T - 1.8))), pullZoom = (T) => 1 / clamp(Math.exp(0.146 * T), 1.06, 2.2);   // long shots push slower

/** One shot. s: {
 *   n        length in frames
 *   at       [x,y,z] or (f) => [x,y,z]: what the camera looks at (with a function it follows, `lag` frames behind)
 *   aim      [x,y,z] or (f) => [x,y,z]: a point it turns to instead, without leaving its place
 *   az, el   camera direction in degrees: az 0 = in front (+z), 90 = from +x; el = height angle.   elBy = how many degrees the camera rises during the shot.   d = distance, fov = the widest lens of the shot (vertical degrees): the start of a push, the end of a pull-out, roll
 *   sx, sy   where the subject sits in the picture, -1..1
 *   move     'push' | 'pull' | 'pan' | 'tilt' | 'hold' | 'arc'
 *   k        push / pull: total zoom of the shot (left out: the measured speed for this length)
 *   slip     push / pull: how much it also slips to the side (1 = like the references, -1 = the other way, 0 = straight)
 *   by       pan / tilt: picture widths in total (+ = to the right / up), arc: degrees around the subject
 *   walk     0 = the lens zooms, the whole picture grows together (like the references), 1 = the camera walks instead (the background stays behind)
 *   slide    pan / tilt: 0 = it turns on the spot, the whole picture slides together (like the references), 1 = the camera travels (near things pass faster)
 *   hits     [{ f, do: 'crash' | 'out' | 'whip' | 'shake', k, n, x, y, roll, px }]
 *   whipIn, whipOut   -1 | 1: the picture flies in or out sideways over 6 frames (use the same sign on both sides of a cut) }
 *  Returns { pos, look, roll, fov, d }. */
export function shotCamera(s, f) {
  const n = s.n, T = n / 30, t = (f + 0.5) / n, mv = s.move || 'push', slide = s.slide || 0, walk = s.walk || 0; let z = 0, x = 0, y = 0, tx = 0, ty = 0, az = s.az || 0, roll = s.roll || 0, wide = 0;
  if (mv === 'push') z += Math.log(s.k ?? pushZoom(T)) * EASE[s.ease || 'push'](t);
  else if (mv === 'pull') { wide = Math.log(s.k ?? pullZoom(T)); z += wide * EASE[s.ease || 'pull'](t); }
  else if (mv === 'hold') { z += 0.0075 * T * t; x += 0.0028 * T * (t - 0.5) * (s.by ?? 1); }
  else if (mv === 'arc') { az += (s.by ?? 14) * (EASE.push(t) - 0.5); z += Math.log(s.k ?? 1.04) * EASE.push(t); }
  else { const w = (s.by ?? 0.114 * T) * (EASE.pan(t) - (s.end ? 1 : s.start ? 0 : 0.5)); if (mv === 'pan') x += w; else y += w; z += Math.log(s.k ?? 1.02) * EASE.push(t); }
  if (mv === 'push' || mv === 'pull') { const e = (EASE.push(t) - 0.5) * (s.slip ?? 1); x += 0.012 * e; y += 0.007 * e; roll += 0.3 * e; }      // like a real operator: a push also slips a little to the side
  if (s.rollBy) roll += s.rollBy * EASE.push(t); const lift = (s.elBy || 0) * EASE[mv === 'pull' ? 'pull' : 'push'](t);
  let sh = 0, sv = 0, sr = 0;
  for (const h of s.hits || []) {
    const q = f - h.f; if (q < 0) continue;
    if (h.do === 'crash') { const e = EASE.crash((q + 1) / (h.n ?? 13)); z += Math.log(h.k ?? 1.21) * e; roll += (h.roll ?? 0.35) * e; }
    else if (h.do === 'out') { const e = EASE.pull((q + 1) / (h.n ?? 16)); z += Math.log(h.k ?? 0.79) * e; roll += (h.roll || 0) * e; }
    else if (h.do === 'whip') { const e = EASE.pan((q + 1) / (h.n ?? 12)); tx += (h.x ?? 0.17) * e; ty += (h.y || 0) * e; }
    else if (h.do === 'shake') { const m = h.n ?? 11, p = (h.px ?? 28) / 1920; if (q < m) { const a = p * Math.pow(1 - q / m, 1.5), g = Math.floor(q / 2.2) % 2 ? -1 : 1; sv += g * a; sh += (Math.floor(q / 3) % 2 ? 1 : -1) * a * 0.45; sr += g * a * 26; } }
  }
  if (s.whipIn && f < 6) tx -= s.whipIn * 0.55 * Math.pow(1 - (f + 1) / 7, 2.2); if (s.whipOut && f >= n - 6) tx += s.whipOut * 0.55 * Math.pow((f - n + 7) / 7, 2.2);
  const at = typeof s.at === 'function' ? follow(s.at, f, s.lag ?? 3) : s.at || [0, 1.2, 0];
  const th = Math.tan((s.fov ?? 30) * D / 2) * Math.exp((wide - z) * (1 - walk)), d = (s.d ?? 5) * Math.exp(-z * walk), A = 16 / 9, W = 2 * th * A * d; if (slide) { } else { tx += x; ty += y; x = y = 0; }
  const a = az * D, e = ((s.el ?? 4) + lift) * D, fw = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)], ri = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)];
  const P = at.map((v, i) => v + ri[i] * x * W + up[i] * y * W), pos = P.map((v, i) => v - fw[i] * d); pos[1] = Math.max(s.floor ?? 0.05, pos[1]); const Q = s.aim ? (typeof s.aim === 'function' ? s.aim(f) : s.aim) : P;
  const kx = (tx + sh - (s.sx || 0) / 2) * 2 * th * A, ky = (ty + sv - (s.sy || 0) / 2 / A) * 2 * th * A, look = Q.map((v, i) => v + ri[i] * kx * d + up[i] * ky * d);     // turning on the spot
  return { pos, look, roll: roll + sr, fov: 2 * Math.atan(th) / D, d };
}
/** Follow a moving subject a few frames late, like an operator would. */
export const follow = (fn, f, lag = 3) => { let o = [0, 0, 0], w = 0; for (let i = 0; i <= lag * 2; i++) { const k = 1 - Math.abs(i - lag) / (lag + 1), p = fn(f - i); o = o.map((v, j) => v + p[j] * k); w += k; } return o.map((v) => v / w); };
/** How fast the picture moves on this frame (picture widths sideways / up, zoom): feeds motion blur and speed lines. */
export function motion(s, f, aspect = 16 / 9) { const a = shotCamera(s, Math.max(0, f - 0.5)), b = shotCamera(s, f + 0.5), g = basis(b), th = Math.tan(b.fov * D / 2), sub = (p, q) => p.map((v, i) => v - q[i]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], pr = (P) => { const v = sub(P, b.pos), z = dot(v, g.f); return [dot(v, g.r) / z / th / aspect / 2, dot(v, g.u) / z / th / aspect / 2]; }, q = pr(a.pos.map((v, i) => b.pos[i] + (a.look[i] - v))); return { x: q[0], y: q[1], z: Math.log(a.d * Math.tan(a.fov * D / 2) / (b.d * th)) }; }
export function basis(c) { const v = c.look.map((q, i) => q - c.pos[i]), l = Math.hypot(...v), f = v.map((q) => q / l), h = Math.hypot(f[0], f[2]) || 1, r = [-f[2] / h, 0, f[0] / h], u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; return { f, r, u }; }

const rnd = (n) => { const q = Math.sin(n * 127.1 + 311.7) * 43758.5453; return q - Math.floor(q); };
/** Gives every shot without a move the right one, in the measured mix. kind: 'reveal' -> pull, 'run' -> pan that follows, 'body' -> tilt, 'shock' / 'hit' -> crash or shake, else mostly push. */
export function planMoves(shots, seed = 1) {
  let dir = 1; return shots.map((s, i) => { if (s.move) return s; const r = rnd(seed * 97 + i), o = { ...s };
    if (s.kind === 'reveal') o.move = 'pull'; else if (s.kind === 'run') { o.move = 'pan'; o.by ??= 0.02 * dir; } else if (s.kind === 'body') { o.move = 'tilt'; o.by ??= 0.114 * s.n / 30; }
    else if (r < 0.80) o.move = 'push'; else if (r < 0.90) o.move = 'hold'; else { o.move = 'pan'; dir = -dir; o.by ??= dir * 0.114 * s.n / 30; }
    if (s.kind === 'shock') { o.move = 'hold'; o.hits = [...(s.hits || []), { f: Math.min(11, s.n >> 2), do: 'crash', k: 1.36, roll: dir * 2 }]; } if (s.kind === 'hit') o.hits = [...(s.hits || []), { f: s.hitAt ?? 4, do: 'shake' }]; return o; });
}
