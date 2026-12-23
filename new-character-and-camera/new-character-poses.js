// new-character-poses.js: static poses, cycles and the timing curves measured on the references (30 fps, everything on ones).
// Arms: p = [out, up, forward] from the shoulder ('sh', gravity frame), shoulder in the torso frame ('to'), or the head centre ('he'); e = elbow direction.
import { clamp, lerp, blend, nudge, norm } from './new-character.js';
const sin = Math.sin, cos = Math.cos, PI = Math.PI, fr = (x) => ((x % 1) + 1) % 1, B = (p, e, s = 'to', c) => ({ s, p, e, c });
const HANG = B([12, -78, 5], [0.9, 0, -1], 'sh');
export const POSE = {
  stand: {},
  relaxed: { side: 2.5, px: 4, lf: [18, 0, 9], rf: [-11, 0, -7], crouch: 3, hRoll: 2 },
  hips: { L: B([9, -56, 4], [1, 0.1, -0.5]), R: B([9, -56, 4], [1, 0.1, -0.5]), lf: [18, 0, 9], rf: [-18, 0, -8] },
  hipR: { L: HANG, R: B([9, -56, 4], [1, 0.1, -0.5]), side: -3, px: -4, lf: [20, 0, 9], rf: [-11, 0, -7], hRoll: -3 },
  cross: { L: B([-33, -36, 25], [0.9, -0.7, 0.35]), R: B([-31, -29, 29], [0.9, -0.7, 0.35]), lean: -3, lf: [17, 0, 0], rf: [-17, 0, 0] },
  point: { L: HANG, R: B([4, 2, 88], [0.4, -1, 0], 'sh'), lean: 7, twist: 12, lf: [16, 0, 26], rf: [-15, 0, -20], crouch: 4 },
  pointUp: { L: B([9, -56, 4], [1, 0.1, -0.5]), R: B([36, 88, 12], [1, -0.4, 0.2], 'sh') },
  up: { L: B([42, 90, 8], [1, -0.3, 0], 'sh'), R: B([42, 90, 8], [1, -0.3, 0], 'sh'), lf: [21, 0, 0], rf: [-21, 0, 0], crouch: 4 },
  panic: { L: B([50, 66, 10], [1, -0.7, 0], 'sh'), R: B([50, 66, 10], [1, -0.7, 0], 'sh'), lean: -9, lf: [22, 0, 6], rf: [-20, 0, -10], crouch: 8, hz: -2 },
  shrug: { L: B([44, -30, 26], [0.3, -1, -0.3], 'sh'), R: B([44, -30, 26], [0.3, -1, -0.3], 'sh'), hRoll: 8, hy: -5, lf: [15, 0, 0], rf: [-15, 0, 0] },
  wave: { L: HANG, R: B([44, 70, 8], [1, -0.8, 0], 'sh'), side: 3, hRoll: 5 },
  think: { L: B([-30, -44, 24], [0.9, -0.6, 0.2]), R: B([8, -32.5, 46], [0.55, -1, 0.1], "he"), hPitch: 4, hRoll: 5, lean: 2 },
  phone: { L: B([9, -56, 4], [1, 0.1, -0.5]), R: B([47, -6, 9], [0.5, -1, 0.5], 'he'), hRoll: -5 },
  facepalm: { L: HANG, R: B([4, 2, 52], [0.7, -1, 0.2], 'he'), hPitch: -10, lean: 6 },
  cheeks: { L: B([40, -10, 26], [0.8, -1, 0.2], 'he'), R: B([40, -10, 26], [0.8, -1, 0.2], 'he'), crouch: 5 },
  carry: { L: B([-6, -46, 46], [0.9, -0.5, -0.5]), R: B([-6, -46, 46], [0.9, -0.5, -0.5]), lean: -7, crouch: 5, lf: [15, 0, 6], rf: [-15, 0, -6] },
  hold: { L: HANG, R: B([-4, -34, 42], [0.7, -1, 0], 'sh') },
  crouch: { crouch: 50, lean: 30, pz: -8, L: B([0, -62, 34], [1, -0.2, -0.4], 'sh'), R: B([0, -62, 34], [1, -0.2, -0.4], 'sh'), lf: [17, 0, 10], rf: [-17, 0, -8], hPitch: 14 },
  kneel: { crouch: 58, lf: [14, 0, 34], rf: [-14, 7, -50], rk: [-0.1, -1, 0.8], lean: 6, L: { s: 'ab', p: [18, 76, 34], e: [1, 0, -0.4] }, rt: -24 },
  sit: { crouch: 58, lean: -4, pz: -2, lf: [15, 0, 47], rf: [-15, 0, 44], L: { s: 'ab', p: [17, 78, 32], e: [1, -0.1, -0.5] }, R: { s: 'ab', p: [17, 78, 32], e: [1, -0.1, -0.5] } },
  lounge: { crouch: 62, lean: -20, pz: -8, lf: [17, 0, 56], rf: [-12, 6, 90], L: { s: 'ab', p: [30, 78, 26], e: [1, 0.2, -0.6] }, R: { s: 'ab', p: [30, 78, 26], e: [1, 0.2, -0.6] }, hPitch: 6 },
  slump: { crouch: 6, lean: 13, L: B([7, -84, 12], [0.5, 0, -1], 'sh'), R: B([7, -84, 12], [0.5, 0, -1], 'sh'), hPitch: -20, hz: 5, hy: -4 },
  brace: { lean: 16, crouch: 14, lf: [16, 0, 32], rf: [-16, 0, -34], L: B([2, -10, 80], [0.8, -1, 0], 'sh'), R: B([2, -10, 80], [0.8, -1, 0], 'sh') },
  pullBack: { lean: -20, crouch: 16, lf: [15, 0, 38], rf: [-15, 0, -14], L: B([-14, -30, 70], [0.8, -1, 0], 'sh'), R: B([-14, -30, 58], [0.8, -1, 0], 'sh') },
  dive: { lean: 58, crouch: 6, dy: 22, lf: [12, 34, -62], rf: [-12, 22, -74], L: B([6, 26, 78], [1, -0.4, 0], 'sh'), R: B([6, 26, 78], [1, -0.4, 0], 'sh'), hPitch: 30 },
  tuck: { crouch: -8, dy: 44, lf: [15, 46, 16], rf: [-15, 40, 6], L: B([32, 44, 14], [1, -0.4, 0], 'sh'), R: B([32, 44, 14], [1, -0.4, 0], 'sh') },
  leap: { crouch: -6, lean: 12, side: 4, lf: [40, 46, 18], rf: [-46, 26, -26], lk: [0.7, 0, 1], rk: [-0.8, 0, 0.7], lt: 25, rt: -45, L: B([40, 66, 6], [1, -0.4, 0], 'sh'), R: B([44, 52, 20], [1, -0.4, 0], 'sh'), hPitch: 8 },
  land: { crouch: 46, lean: 26, sq: 0.94, lf: [24, 0, 10], rf: [-24, 0, -4], L: B([40, -40, 10], [1, 0.3, -0.4], 'sh'), R: B([40, -40, 10], [1, 0.3, -0.4], 'sh'), hPitch: 8 },
  star: { L: B([90, 34, 0], [0, -1, 0], 'sh'), R: B([90, 34, 0], [0, -1, 0], 'sh'), lf: [52, 16, 0], rf: [-52, 16, 0], dy: 40, splay: 1.6 },
  lie: { roll: -90, piv: 118, dy: -78, L: B([24, -66, 6], [1, 0, -0.4], 'sh'), R: B([24, -66, 6], [1, 0, -0.4], 'sh'), lf: [20, 6, 4], rf: [-12, 0, 0] },
};
POSE.hangL = HANG;

// ---------- cycles (ph 0..1 = two steps) ----------
const legCycle = (ph, S, lift, stance, back = 0, kick = 0) => { ph = fr(ph); if (ph < stance) { const t = ph / stance; return { z: lerp(S * (0.5 + back * -0.2), -S * (0.5 + back * 0.2), t), y: 0, tp: t > 0.72 ? -46 * (t - 0.72) / 0.28 * (0.5 + kick) : t < 0.16 ? 20 * (1 - t / 0.16) : 0, h: t > 0.72 ? 9 * (t - 0.72) / 0.28 : 0 }; }
  const t = (ph - stance) / (1 - stance), e = t * t * (3 - 2 * t); return { z: lerp(-S * (0.5 + back * 0.2), S * (0.5 - back * 0.2), e), y: lift * Math.pow(sin(PI * Math.pow(t, 0.8)), 1.1) + 9 * (1 - t) * (1 - t) * (1 - t), tp: lerp(-46 * (0.5 + kick), 20, Math.min(1, t * 1.25)), h: 0 }; };
export const CYC = {
  /** Walk. 8 frames per step -> ph += 1/16 per frame. Step length S units: ground speed = 2S per cycle. */
  walk: (ph, { S = 60, arm = 30, lift = 13, lean = 4, bob = 4 } = {}) => { const l = legCycle(ph, S, lift, 0.55), r = legCycle(ph + 0.5, S, lift, 0.55), a = cos(2 * PI * (ph - 0.02)); return { crouch: 7 + bob * cos(4 * PI * ph), lean, twist: -7 * a, side: 1.6 * sin(2 * PI * ph), hYaw: 4 * a, hRoll: 1.8 * sin(2 * PI * ph + 0.6), hy: -1.2 * cos(4 * PI * ph - 0.9),
    lf: [9, l.y + l.h, l.z], rf: [-9, r.y + r.h, r.z], lt: l.tp, rt: r.tp, splay: 0.4, L: B([7, -76 + 5 * Math.abs(a), 4 - arm * a], [0.5, 0, -1], 'sh'), R: B([7, -76 + 5 * Math.abs(a), 4 + arm * a], [0.5, 0, -1], 'sh') }; },
  /** Run. 6 frames per step -> ph += 1/12. Flight phase, 0.25 W bob, 22 deg lean, pumping bent arms. */
  run: (ph, { S = 96, lift = 40, lean = 22, arm = 1 } = {}) => { const l = legCycle(ph, S, lift, 0.36, 0.7, 0.6), r = legCycle(ph + 0.5, S, lift, 0.36, 0.7, 0.6), a = cos(2 * PI * (ph - 0.03)), b = sin(4 * PI * (ph - 0.03)), P = (q) => B([lerp(7, 2, (q + 1) / 2), lerp(-42, -20, (q + 1) / 2), lerp(-34, 40, (q + 1) / 2) * arm], [0.45, -0.75, -1], 'sh');
    return { dy: 10 - 11 * b, crouch: 10 + 3 * b, lean: lean + 2.5 * b, twist: -13 * a, hYaw: 9 * a, hRoll: 2 * sin(2 * PI * ph), hPitch: 6, lf: [9, l.y + l.h, l.z], rf: [-9, r.y + r.h, r.z], lt: l.tp, rt: r.tp, splay: 0.2, L: P(-a), R: P(a), sq: 1 + 0.02 * b }; },
  /** Sad trudge. 22 frames per step -> ph += 1/44. */
  trudge: (ph) => { const l = legCycle(ph, 34, 5, 0.62), r = legCycle(ph + 0.5, 34, 5, 0.62), a = cos(2 * PI * ph); return { crouch: 9 + 3 * cos(4 * PI * ph), lean: 13, hPitch: -20 + 3 * cos(4 * PI * ph), hz: 6, hy: -5, side: 2 * sin(2 * PI * ph), lf: [9, l.y + l.h, l.z], rf: [-9, r.y + r.h, r.z], lt: l.tp * 0.5, rt: r.tp * 0.5, splay: 0.5, L: B([6, -83, 14 - 9 * a], [0.4, 0, -1], 'sh'), R: B([6, -83, 14 + 9 * a], [0.4, 0, -1], 'sh') }; },
  sneak: (ph) => { const l = legCycle(ph, 60, 34, 0.55), r = legCycle(ph + 0.5, 60, 34, 0.55), a = cos(2 * PI * ph); return { crouch: 26 + 5 * cos(4 * PI * ph), lean: 24, hPitch: 12, lf: [10, l.y + l.h, l.z], rf: [-10, r.y + r.h, r.z], lt: l.tp * 0.6, rt: r.tp * 0.6, splay: 0.3, L: B([4, -30 + 8 * a, 40], [0.8, -1, 0], 'sh'), R: B([4, -30 - 8 * a, 40], [0.8, -1, 0], 'sh') }; },
  /** Belly laugh: 0.4 W bounce every 8-9 frames -> ph += 1/8.5. */
  laugh: (ph) => { const b = Math.abs(sin(PI * ph)), k = 1 - b; return { dy: 0, crouch: 4 + 21 * k * k, sq: 1 + 0.05 * b - 0.05 * k, lean: -10 + 5 * k, hRoll: 6 * sin(PI * 2 * fr(ph / 2)), hPitch: 16 - 8 * k, hy: 3 * b, L: B([-15, -52, 30], [1, -0.2, -0.1]), R: B([-15, -46, 32], [1, -0.2, -0.1]), lf: [18, 0, 2], rf: [-18, 0, -2] }; },
  /** Falling: arms and legs flail, add your own roll + dy. ph += 1/12 */
  flail: (ph) => { const a = 2 * PI * ph; return { lean: 0, L: B([46 + 14 * cos(a), 34 + 34 * sin(a), 22 * cos(a + 1)], [1, -0.4, -0.2], 'sh'), R: B([46 + 14 * cos(a + 2.4), 34 + 34 * sin(a + 2.4), 22 * cos(a + 3.4)], [1, -0.4, -0.2], 'sh'), lf: [20 + 8 * cos(a), 26 + 18 * sin(a + 1), 34 * sin(a)], rf: [-20 - 8 * cos(a), 26 - 18 * sin(a + 1), -34 * sin(a)], lt: -30, rt: -30, crouch: 0, hPitch: 8 }; },
  climb: (ph) => { const a = cos(2 * PI * ph), h = (q) => lerp(34, 96, (1 + q) / 2); return { lean: 4, crouch: 10 - 5 * Math.abs(a), side: 4 * a, L: B([30, h(a), 26], [1, -0.6, -0.3], 'sh'), R: B([30, h(-a), 26], [1, -0.6, -0.3], 'sh'), lf: [14, lerp(4, 52, (1 - a) / 2), 26], rf: [-14, lerp(4, 52, (1 + a) / 2), 26], lk: [0.5, 0, 1], rk: [-0.5, 0, 1], hPitch: 18 }; },
  cheer: (ph) => { const b = Math.abs(sin(PI * ph)); return { dy: 34 * b, crouch: 20 * (1 - b) * (1 - b), sq: 1 + 0.05 * b, L: B([28, 70, 6], [1, -0.3, 0], 'sh'), R: B([28, 70, 6], [1, -0.3, 0], 'sh'), lf: [17 + 8 * b, 0, 0], rf: [-17 - 8 * b, 0, 0], hPitch: 12 }; },
  shiver: (f) => ({ crouch: 7, lean: 7, dx: 1.6 * sin(f * 2.9), L: B([-26, -30, 24], [0.9, -0.8, 0.2]), R: B([-26, -36, 28], [0.9, -0.8, 0.2]), hy: -4, lk: [-0.3, 0, 1], rk: [0.3, 0, 1], lf: [9, 0, 0], rf: [-9, 0, 0] }),
};
