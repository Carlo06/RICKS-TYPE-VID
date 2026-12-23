// new-character-movement.js: timing measured on reference Shorts (30 fps, on ones). All functions of the frame number.
import { clamp, lerp, blend, nudge, norm } from './new-character.js';
import { POSE, CYC } from './new-character-poses.js';
const PI = Math.PI, sin = Math.sin, cos = Math.cos;
/** Head tilt / prop pop: hits 1.45x on frame 3, dips under at 8, rests by about 20 (R5 f430-450). */
export const pop = (n, over = 0.45) => (n <= 0 ? 0 : n < 3 ? (1 + over) * sin(PI / 2 * n / 3) : 1 + over * Math.exp(-(n - 3) / 7) * cos(2 * PI * (n - 3) / 10.5));
/** Body move: 3 frames of wind-up the other way (16 %), 8 frames to the target, tiny settle (R1 f739-789). */
export const move = (n, { a = 3, m = 8, wind = 0.16, over = 0.05 } = {}) => { if (n <= 0) return 0; if (n < a) return -wind * sin(PI / 2 * n / a); const t = (n - a) / m; if (t < 1) { const e = 1 - Math.pow(1 - t, 2.4); return lerp(-wind, 1 + over, e); } return 1 + over * Math.exp(-(n - a - m) / 4) * cos(2 * PI * (n - a - m) / 11); };
/** Snap (faces, props, stops): 2 frames, no in-between mush. */
export const snap = (n) => (n <= 0 ? 0 : n < 2 ? 0.7 : 1);
const TURN = [0.06, 0.22, 1.26, 1.07, 1];
/** Head or body turn hidden by a blink: 2 closed frames, 1 frame past the target, back in 2 (R2 f1420-1424). Returns { yaw, blink }. */
export const turn = (n, y0, y1) => ({ yaw: n < 1 ? y0 : lerp(y0, y1, n > 5 ? 1 : TURN[Math.min(4, Math.floor(n) - 1)]), blink: n >= 1 && n < 3 ? 1 : 0 });
/** Several turns in a row: keys [[frame, yaw], ...]. */
export const turns = (K, f) => { let y = K[0][1], b = 0; for (let i = 1; i < K.length; i++) { const n = f - K[i][0]; if (n <= 0) break; const r = turn(n, y, K[i][1]); y = r.yaw; b = r.blink; if (i < K.length - 1 && f >= K[i + 1][0]) y = K[i][1]; } return { yaw: y, blink: b }; };
/** Blink every 16-45 frames, 2 closed frames (plus a double now and then). */
export const blinkAt = (f, seed = 1) => { let t = 9 + (seed * 13) % 17, i = 0; while (t < f - 3) { i++; t += 17 + ((seed * 31 + i * i * 23 + i * 7) % 29); } const d = f - t; return d >= 0 && d < 2 ? 1 : 0; };
/** Never frozen: breathing, slow head tilt, tiny sway. Add on top of any held pose. */
export const alive = (f, seed = 1, k = 1) => ({ crouch: k * 0.9 * sin(f * 0.13 + seed), hRoll: k * 1.3 * sin(f * 0.052 + seed * 2.1), hy: k * 0.9 * sin(f * 0.13 + seed + 0.8), side: k * 0.7 * sin(f * 0.041 + seed), hYaw: k * 1.6 * sin(f * 0.033 + seed * 1.7) });
/** 1-frame accent pops (about 3 degrees) on stressed words. */
export const accent = (f, frames, deg = 3) => { for (const [i, a] of frames.entries()) { const n = f - a; if (n >= 0 && n < 6) return (i % 2 ? -1 : 1) * deg * [1, 0.9, 0.55, 0.3, 0.12, 0][Math.floor(n)]; } return 0; };
/** Lip-sync without audio: a new mouth every 2-4 frames. With audio pass level 0..1. */
export const talkAt = (f, seed = 1, level = 1) => { if (level <= 0.06) return 0; let t = 0, i = 0; while (true) { const d = 2 + ((seed * 7 + i * 5 + ((i * i) % 7)) % 3); if (t + d > f) break; t += d; i++; } const S = [3, 2, 4, 1, 3, 5, 2, 0, 3, 4, 1, 2]; const v = S[(i * 5 + seed) % S.length]; return level < 0.35 ? Math.min(v, 2) : v; };
/** Ground speed in units per frame for the cycles, so feet never slide. ph += 1/per. */
export const GAIT = { walk: { per: 16, v: 60 / (0.55 * 16) }, run: { per: 12, v: 96 / (0.36 * 12) }, trudge: { per: 44, v: 34 / (0.62 * 44) }, sneak: { per: 26, v: 60 / (0.55 * 26) } };
const get = (k, f) => { const n = f - k.f, p = typeof k.p === 'function' ? k.p(n, f) : typeof k.p === 'string' ? (POSE[k.p] || {}) : k.p; return norm(p); };
/** Pose track. keys: [{ f, p: pose | name | (n)=>pose, m: frames to arrive, a: wind-up frames, wind, over, cut: true }]. Snappy pose-to-pose with wind-up and settle. */
export function track(keys, f) { let i = 0; while (i + 1 < keys.length && keys[i + 1].f <= f) i++; const k = keys[i], cur = get(k, f); if (i === 0 || k.cut) return cur; const n = f - k.f + 1, a = k.a ?? 3, m = k.m ?? 7; if (n > a + m + 26) return cur; return blend(track(keys.slice(0, i), f), cur, move(n, { a, m, wind: k.wind ?? 0.14, over: k.over ?? 0.07 })); }
/** Value track with the same feel for single numbers: keys [[f, v, m?, a?], ...]. */
export const num = (K, f, o = {}) => { let v = K[0][1]; for (let i = 1; i < K.length; i++) { if (f < K[i][0]) break; v = lerp(v, K[i][1], move(f - K[i][0] + 1, { a: K[i][3] ?? 0, m: K[i][2] ?? 7, wind: 0.1, over: o.over ?? 0 })); } return v; };
/** Last value whose key frame has passed (faces, hands, props: hard pops). */
export const step = (K, f) => { let v = K[0][1]; for (const [a, x] of K) if (f >= a) v = x; return v; };
export { blend, nudge, norm, clamp, lerp };
