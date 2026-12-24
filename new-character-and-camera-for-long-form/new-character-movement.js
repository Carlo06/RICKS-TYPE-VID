// new-character-movement.js: poses, cycles and timing for the long-form characters (30 fps, every frame is a new drawing). Everything is a function of the frame number.
// Arms: p = [out, up, forward] from the shoulder ('sh', gravity frame), in the chest frame ('to'), from the head centre ('he') or from the floor ('ab'); e = where the elbow points. Arm length = 92 units, leg = 122.
// Hands: gL / gR = relax open splay flat fist point grab claw thumb ok. hL / hR = [twist, bend, tilt] or { palm:[out,up,fwd], fing:[out,up,fwd] }.
import { clamp, lerp, blend, nudge, norm } from './new-character-long-form.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, fr = (x) => ((x % 1) + 1) % 1, B = (p, e, s = 'sh') => ({ s, p, e });
const HANG = B([17, -85, 4], [0.45, 0, -1]), HIP = B([10, -55, 6], [1, 0.1, -0.6], 'to'), FI = { gL: 'fist', gR: 'fist' }, FLOOR = { palm: [0, -1, 0], fing: [0.15, 0, 1] };
export const POSE = {
  stand: {},
  relaxed: { side: 2, px: 3, lf: [18, 0, 8], rf: [-12, 0, -6], crouch: 3, hRoll: 2 },
  proud: { lean: -4, lf: [20, 0, 6], rf: [-20, 0, -6], L: B([24, -80, 2], [0.8, 0, -1]), R: B([24, -80, 2], [0.8, 0, -1]), ...FI, hPitch: -3 },
  hips: { L: HIP, R: HIP, ...FI, lf: [20, 0, 8], rf: [-20, 0, -8], lean: -3 },
  cross: { L: B([-30, -30, 27], [0.9, -0.7, 0.3], 'to'), R: B([-28, -24, 32], [0.9, -0.7, 0.3], 'to'), gL: 'flat', gR: 'fist', lean: -4, lf: [19, 0, 2], rf: [-19, 0, -2] },
  slump: { crouch: 6, lean: 12, curl: 14, L: B([10, -86, 14], [0.5, 0, -1]), R: B([10, -86, 14], [0.5, 0, -1]), hPitch: 16, lk: [0, 0, 1], rk: [0, 0, 1] },
  /** ready to fight: left side forward */
  guard: { lean: 9, crouch: 15, twist: -30, hYaw: 14, lf: [12, 0, 34], rf: [-20, 0, -30], L: B([-4, -4, 50], [0.7, -1, 0]), R: B([-16, -6, 34], [0.8, -1, -0.1]), ...FI, rt: -10 },
  windup: { lean: 2, crouch: 22, twist: -52, hYaw: 34, pz: -10, lf: [10, 0, 42], rf: [-22, 0, -34], L: B([4, 0, 62], [0.6, -1, 0]), R: B([22, -12, -34], [0.8, 0.2, -1]), ...FI },
  punch: { lean: 22, crouch: 24, twist: 46, hYaw: -30, pz: 20, lf: [14, 0, 58], rf: [-18, 0, -52], L: B([14, -44, -22], [0.4, 0, -1]), R: B([-8, 2, 92], [0.6, -1, 0]), ...FI, rt: -34, hPitch: -6 },
  uppercut: { lean: -10, crouch: -4, twist: 30, dy: 10, hYaw: -18, lf: [12, 0, 20], rf: [-16, 4, -22], L: B([10, -36, 6], [0.8, -0.4, -1]), R: B([2, 52, 68], [0.8, -0.9, 0.1]), ...FI, rt: -40, lt: -20, hPitch: -14 },
  kick: { lean: -30, side: -8, crouch: 3, twist: -34, hYaw: 26, lf: [6, 0, 0], rf: [-6, 118, 104], rk: [-0.4, 0.5, 1], rt: 30, L: B([10, -30, 34], [0.8, -1, 0]), R: B([22, -46, -30], [0.8, 0, -1]), ...FI, lt: -14 },
  block: { lean: -6, crouch: 24, lf: [16, 0, 22], rf: [-18, 0, -36], L: B([-14, 14, 38], [0.9, -1, 0.2]), R: B([-12, 8, 42], [0.9, -1, 0.2]), ...FI, hPitch: 10 },
  power: { crouch: 26, lean: 4, lf: [34, 0, 6], rf: [-34, 0, 6], lk: [0.7, 0, 1], rk: [-0.7, 0, 1], L: B([28, -44, 14], [1, 0.1, -0.7]), R: B([28, -44, 14], [1, 0.1, -0.7]), ...FI, hPitch: -10 },
  roar: { crouch: 18, lean: -14, curl: -10, lf: [32, 0, 8], rf: [-32, 0, 0], lk: [0.6, 0, 1], rk: [-0.6, 0, 1], L: B([46, -38, -6], [0.8, 0.5, -1]), R: B([46, -38, -6], [0.8, 0.5, -1]), gL: 'claw', gR: 'claw', hPitch: -26 },
  /** gravity pushes you down */
  pressed: { crouch: 40, lean: 34, curl: 16, lf: [24, 0, 12], rf: [-24, 0, -8], lk: [0.5, 0, 1], rk: [-0.5, 0, 1], L: B([16, -70, 26], [1, 0, -0.4]), R: B([16, -70, 26], [1, 0, -0.4]), gL: 'claw', gR: 'claw', hPitch: -8 },
  kneel: { crouch: 62, lean: 24, curl: 10, lf: [18, 0, 30], rf: [-14, 6, -46], rk: [-0.1, -1, 0.7], rt: -40, L: { s: 'ab', p: [24, 70, 40], e: [1, 0, -0.4] }, R: { s: 'ab', p: [30, 5, 40], e: [1, 0.2, -0.5] }, gR: 'fist', gL: 'grab', hPitch: -10 },
  land: { crouch: 72, lean: 38, curl: 12, twist: -14, lf: [26, 0, 26], rf: [-24, 5, -46], rk: [-0.5, -0.9, 0.8], rt: -38, L: B([54, 10, -44], [0.4, 0.4, -1]), R: { s: 'ab', p: [18, 5, 44], e: [1, 0.3, -0.3] }, gR: 'fist', gL: 'open', hPitch: -26 },
  allfours: { crouch: 74, lean: 74, pz: -30, lf: [15, 6, -78], rf: [-15, 6, -78], lk: [0, -1, 0.4], rk: [0, -1, 0.4], lt: -62, rt: -62, L: { s: 'ab', p: [26, 9, 58], e: [1, 0.2, -0.5] }, R: { s: 'ab', p: [26, 9, 58], e: [1, 0.2, -0.5] }, gL: 'splay', gR: 'splay', hL: FLOOR, hR: FLOOR, hPitch: -40 },
  plank: { crouch: 62, lean: 72, pLean: 66, pz: -28, lf: [11, 4, -140], rf: [-11, 4, -140], lk: [0, -0.3, 1], rk: [0, -0.3, 1], lt: -56, rt: -56, ltb: 40, rtb: 40, L: { s: 'ab', p: [26, 9, 62], e: [1, 0.1, -0.4] }, R: { s: 'ab', p: [26, 9, 62], e: [1, 0.1, -0.4] }, gL: 'splay', gR: 'splay', hL: FLOOR, hR: FLOOR, hPitch: -36 },
  plankLow: { crouch: 86, lean: 80, pLean: 78, pz: -20, lf: [11, 4, -138], rf: [-11, 4, -138], lk: [0, -0.3, 1], rk: [0, -0.3, 1], lt: -56, rt: -56, ltb: 40, rtb: 40, L: { s: 'ab', p: [30, 9, 62], e: [1, 0.7, -0.5] }, R: { s: 'ab', p: [30, 9, 62], e: [1, 0.7, -0.5] }, gL: 'splay', gR: 'splay', hL: FLOOR, hR: FLOOR, hPitch: -40 },
  flat: { free: 1, flip: 90, piv: 0, dz: -60, dy: 20, hPitch: -42, curl: -8, L: B([42, 34, 6], [1, 0, 0]), R: B([50, 10, 8], [1, 0, 0]), lf: [18, 0, 0], rf: [-20, 0, 0], lt: -70, rt: -70, hYaw: 70, gL: 'claw', gR: 'open', hL: { palm: [0, 0, 1], fing: [0.2, 1, 0] }, hR: { palm: [0, 0, 1], fing: [0.4, 1, 0] } },
  squatTop: { crouch: 5, lean: 7, lf: [24, 0, 4], rf: [-24, 0, 4], L: B([26, 4, -10], [0.6, -1, -0.6]), R: B([26, 4, -10], [0.6, -1, -0.6]), ...FI },
  squatLow: { crouch: 62, lean: 36, pz: -22, lf: [26, 0, 6], rf: [-26, 0, 6], lk: [0.55, 0, 1], rk: [-0.55, 0, 1], L: B([26, 4, -10], [0.6, -1, -0.6]), R: B([26, 4, -10], [0.6, -1, -0.6]), ...FI, hPitch: -20 },
  hoist: { crouch: 16, lean: -8, lf: [28, 0, 6], rf: [-28, 0, 0], lk: [0.5, 0, 1], rk: [-0.5, 0, 1], L: B([56, 62, 22], [0.8, -1, 0]), R: B([56, 62, 22], [0.8, -1, 0]), gL: 'splay', gR: 'splay', hL: { palm: [0, 1, 0.1], fing: [0.8, 0.1, -0.6] }, hR: { palm: [0, 1, 0.1], fing: [0.8, 0.1, -0.6] }, hPitch: -10 },
  reach: { lean: 12, twist: 20, crouch: 8, lf: [14, 0, 18], rf: [-16, 0, -22], L: HANG, R: B([-4, 12, 88], [0.6, -1, 0]), gR: 'open', hPitch: -4 },
  point: { lean: 5, twist: 12, lf: [16, 0, 16], rf: [-15, 0, -14], crouch: 4, L: HIP, R: B([2, 4, 90], [0.5, -1, 0]), gR: 'point', gL: 'fist' },
  shock: { lean: -10, crouch: 10, lf: [22, 0, 8], rf: [-20, 0, -14], L: B([34, -14, 36], [0.8, -1, -0.3]), R: B([34, -14, 36], [0.8, -1, -0.3]), gL: 'splay', gR: 'splay', hPitch: -6 },
  /** no weight at all */
  float: { free: 1, dy: 30, lean: 10, curl: 12, crouch: 0, lf: [14, 18, -14], rf: [-12, 34, 12], lk: [0.2, 0, 1], rk: [-0.2, 0, 1], lt: -48, rt: -40, L: B([48, -34, 22], [0.6, -0.6, -1]), R: B([44, -28, 28], [0.6, -0.6, -1]), gL: 'relax', gR: 'relax', hPitch: 4 },
  jump: { free: 1, dy: 46, lean: 12, lf: [18, 44, 26], rf: [-16, 14, -34], lk: [0.4, 0, 1], rk: [-0.3, 0, 1], lt: 10, rt: -46, L: B([40, 40, -20], [0.8, -0.2, -1]), R: B([40, -20, 40], [0.8, -0.6, -0.5]), ...FI, hPitch: 4 },
  sit: { crouch: 58, lean: -2, curl: 6, pz: -2, lf: [16, 0, 47], rf: [-16, 0, 44], L: { s: 'ab', p: [20, 72, 40], e: [1, -0.1, -0.6] }, R: { s: 'ab', p: [20, 72, 40], e: [1, -0.1, -0.6] }, gL: 'relax', gR: 'relax' },
};
// ---------- cycles (ph 0..1 = two steps) ----------
const leg = (ph, S, lift, stance, back = 0, kick = 0) => { ph = fr(ph); if (ph < stance) { const t = ph / stance; return { z: lerp(S * (0.5 - back * 0.2), -S * (0.5 + back * 0.2), t), y: 0, tp: t > 0.72 ? -46 * (t - 0.72) / 0.28 * (0.5 + kick) : t < 0.16 ? 20 * (1 - t / 0.16) : 0, h: t > 0.72 ? 9 * (t - 0.72) / 0.28 : 0 }; }
  const t = (ph - stance) / (1 - stance), e = t * t * (3 - 2 * t); return { z: lerp(-S * (0.5 + back * 0.2), S * (0.5 - back * 0.2), e), y: lift * Math.pow(sin(PI * Math.pow(t, 0.8)), 1.1) + 9 * (1 - t) ** 3, tp: lerp(-46 * (0.5 + kick), 20, Math.min(1, t * 1.25)), h: 0 }; };
export const CYC = {
  /** Walk: 1/32 per frame at normal speed. */
  walk: (ph, { S = 62, arm = 30, lift = 13, lean = 4, bob = 4 } = {}) => { const l = leg(ph, S, lift, 0.55), r = leg(ph + 0.5, S, lift, 0.55), a = cos(2 * PI * (ph - 0.02)); return { crouch: 7 + bob * cos(4 * PI * ph), lean, twist: -8 * a, side: 1.6 * sin(2 * PI * ph), hYaw: 5 * a, lf: [9, l.y + l.h, l.z], rf: [-9, r.y + r.h, r.z], lt: l.tp, rt: r.tp, splay: 0.4, L: B([10, -82 + 5 * Math.abs(a), 4 - arm * a], [0.4, 0, -1]), R: B([10, -82 + 5 * Math.abs(a), 4 + arm * a], [0.4, 0, -1]) }; },
  /** Sprint: 1/12 per frame. */
  run: (ph, { S = 104, lift = 44, lean = 24, arm = 1 } = {}) => { const l = leg(ph, S, lift, 0.36, 0.7, 0.6), r = leg(ph + 0.5, S, lift, 0.36, 0.7, 0.6), a = cos(2 * PI * (ph - 0.03)), b = sin(4 * PI * (ph - 0.03)), P = (q) => B([lerp(10, 0, (q + 1) / 2), lerp(-42, -14, (q + 1) / 2), lerp(-36, 44, (q + 1) / 2) * arm], [0.45, -0.75, -1]);
    return { dy: 10 - 11 * b, crouch: 10 + 3 * b, lean: lean + 2.5 * b, twist: -15 * a, hYaw: 11 * a, hPitch: -2, lf: [9, l.y + l.h, l.z], rf: [-9, r.y + r.h, r.z], lt: l.tp, rt: r.tp, splay: 0.2, L: P(-a), R: P(a), ...FI }; },
  /** Steps under crushing gravity: slow, wide, every foot lands like a hammer. 1/64 per frame. */
  heavy: (ph, { S = 50, lift = 15 } = {}) => { const l = leg(ph, S, lift, 0.66), r = leg(ph + 0.5, S, lift, 0.66), a = cos(2 * PI * ph), hit = (q) => Math.exp(-fr(q) * 14); const k = hit(ph) + hit(ph + 0.5); return { crouch: 34 + 11 * k + 3 * cos(4 * PI * ph), lean: 30 + 6 * k, curl: 12, twist: -9 * a, side: 5 * sin(2 * PI * ph), hYaw: 5 * a, hPitch: -4, lf: [17, l.y + l.h * 0.5, l.z], rf: [-17, r.y + r.h * 0.5, r.z], lk: [0.4, 0, 1], rk: [-0.4, 0, 1], lt: l.tp * 0.35, rt: r.tp * 0.35, splay: 1, L: B([20, -72 - 3 * k, 14 - 14 * a], [1, 0, -0.6]), R: B([20, -72 - 3 * k, 14 + 14 * a], [1, 0, -0.6]), ...FI }; },
  pushup: (ph) => blend(POSE.plank, POSE.plankLow, 0.5 - 0.5 * cos(2 * PI * ph)),
  squat: (ph) => blend(POSE.squatTop, POSE.squatLow, 0.5 - 0.5 * cos(2 * PI * ph)),
  /** Fast jabs left-right. 1/10 per frame. */
  flurry: (ph) => { const a = cos(2 * PI * ph), L = (1 + a) / 2, R = 1 - L, arm = (t) => B([lerp(8, -8, t), lerp(-16, 2, t), lerp(12, 92, t)], [0.8, -1, -0.2]); return { lean: 16, crouch: 20, twist: -34 * a, hYaw: 22 * a, lf: [16, 0, 40], rf: [-18, 0, -38], rt: -16, L: arm(L), R: arm(R), ...FI }; },
  /** Floating, never still. */
  float: (f, k = 1) => nudge(POSE.float, { dy: k * 5 * sin(f * 0.055), side: k * 3 * sin(f * 0.034 + 1), lean: k * 2.5 * sin(f * 0.041), Lh: [0, k * 5 * sin(f * 0.05), k * 3 * cos(f * 0.045)], Rh: [0, k * 5 * sin(f * 0.05 + 1), k * 3 * cos(f * 0.045 + 2)], lf: [0, k * 5 * sin(f * 0.047 + 2), 0], rf: [0, k * 5 * sin(f * 0.043), 0] }),
  flail: (ph) => { const a = 2 * PI * ph; return { free: 1, L: B([50 + 14 * cos(a), 34 + 34 * sin(a), 22 * cos(a + 1)], [1, -0.4, -0.2]), R: B([50 + 14 * cos(a + 2.4), 34 + 34 * sin(a + 2.4), 22 * cos(a + 3.4)], [1, -0.4, -0.2]), lf: [20 + 8 * cos(a), 26 + 18 * sin(a + 1), 34 * sin(a)], rf: [-20 - 8 * cos(a), 26 - 18 * sin(a + 1), -34 * sin(a)], lt: -30, rt: -30, crouch: 0, gL: 'splay', gR: 'splay' }; },
};
// ---------- timing ----------
/** Body move: a few frames of wind-up the other way, a fast hit, a small settle. */
export const move = (n, { a = 3, m = 8, wind = 0.16, over = 0.05 } = {}) => { if (n <= 0) return 0; if (n < a) return -wind * sin(PI / 2 * n / a); const t = (n - a) / m; if (t < 1) return lerp(-wind, 1 + over, 1 - Math.pow(1 - t, 2.4)); return 1 + over * Math.exp(-(n - a - m) / 4) * cos(2 * PI * (n - a - m) / 11); };
/** Never frozen: breathing, slow head tilt, tiny sway (tired = deep breaths). */
export const alive = (f, seed = 1, k = 1, tired = 0) => { const b = sin(f * lerp(0.13, 0.30, tired) + seed); return { crouch: k * (0.9 + 2.2 * tired) * b, lean: tired * 1.6 * b, hRoll: k * 1.3 * sin(f * 0.052 + seed * 2.1), side: k * 0.7 * sin(f * 0.041 + seed), hYaw: k * 1.6 * sin(f * 0.033 + seed * 1.7), shL: 2.5 * k * b * (1 + tired), shR: 2.5 * k * b * (1 + tired) }; };
export const shake = (f, k = 1) => ({ dx: k * 0.9 * sin(f * 2.9), hRoll: k * 1.1 * sin(f * 2.3), hYaw: k * 0.8 * sin(f * 3.7) });      // straining muscles
/** Blink every 16-45 frames, 2 closed frames. */
export const blinkAt = (f, seed = 1) => { let t = 9 + (seed * 13) % 17, i = 0; while (t < f - 3) { i++; t += 17 + ((seed * 31 + i * i * 23 + i * 7) % 29); } const d = f - t; return d >= 0 && d < 2 ? 1 : 0; };
const get = (k, f) => { const n = f - k.f, p = typeof k.p === 'function' ? k.p(n, f) : typeof k.p === 'string' ? (POSE[k.p] || {}) : k.p; return norm(p); };
/** Pose track: keys [{ f, p: pose | name | (n) => pose, m: frames to arrive, a: wind-up frames, wind, over, cut }]. */
export function track(keys, f) { let i = 0; while (i + 1 < keys.length && keys[i + 1].f <= f) i++; const k = keys[i], cur = get(k, f); if (i === 0 || k.cut) return cur; const n = f - k.f + 1, a = k.a ?? 3, m = k.m ?? 7; if (n > a + m + 26) return cur; return blend(track(keys.slice(0, i), f), cur, move(n, { a, m, wind: k.wind ?? 0.14, over: k.over ?? 0.07 })); }
/** Last value whose key frame has passed (faces, hands: hard pops). */
export const step = (K, f) => { let v = K[0][1]; for (const [a, x] of K) if (f >= a) v = x; return v; };
export { blend, nudge, norm, clamp, lerp };
