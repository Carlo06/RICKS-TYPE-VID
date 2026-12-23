// Motion test for the 2.5D character: a runaway hay bale. Shows front / left / back / right, run, jump, land, walk, laugh, panic snap, head turns, orbit.
import { place, camera25, kick } from './new-camera.js'; import { POSE, CYC } from './new-character-poses.js'; import { M_PER_UNIT } from './new-character.js';
import { pop, move, turns, blinkAt, alive, track, step, num, nudge, norm, blend, clamp, lerp } from './new-character-movement.js';
export const TOTAL = 550;
export const FARMER = { shirt: '#f2ebda', vest: '#8a5a34', bottom: 'pants', pants: '#59452f', hat: 'straw', hatCol: '#e9c66c', hair: 'short', hairCol: '#b7afa4', moustache: true, fat: 0.85, skin: '#fbeee2' };
const V = 0.1526, CYCLE = 96 / 0.36 * M_PER_UNIT, WALK = 60 / 0.55 * M_PER_UNIT, sin = Math.sin, PI = Math.PI, h1 = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const JUMP = 168, LAND = 186, WX = 13.9;      // take-off and landing frames, start of the walk
const baleX = (f) => -19.2 + V * f;
/** The red-cap guy. */
export function hero(f) {
  const seed = 3; let x, z = -0.6, yaw = 90, y = 0, pose, expr = 'panic', look = [0, 0], blink = 0, hands = {}, fx = [];
  if (f < JUMP + 1) { x = -16 + V * f; pose = CYC.run((x + 16) / CYCLE); const back = turns([[0, 0], [9, -88], [25, 0]], f); pose = nudge(pose, { hYaw: back.yaw }); blink = back.blink; expr = step([[0, 'panic'], [10, 'horror'], [26, 'panic'], [150, 'dread'], [160, 'panicgrit']], f);
    if (f >= JUMP - 4) { const k = clamp((f - JUMP + 5) / 4); pose = blend(pose, { ...POSE.crouch, crouch: 40, lean: 30 }, k * 0.8); yaw = lerp(90, 62, k); } }
  else if (f < LAND) { const t = (f - JUMP) / (LAND - JUMP), X0 = -16 + V * JUMP; x = lerp(X0, 12.45, t); z = lerp(-0.6, 1.7, t); yaw = lerp(62, 20, t); const h = 4 * 1.2 * t * (1 - t) / M_PER_UNIT; pose = blend(blend({ ...POSE.crouch, crouch: 20, lean: 24 }, POSE.leap, clamp(t * 4)), { ...POSE.land, crouch: 2, lean: 10, sq: 1.06 }, clamp((t - 0.66) / 0.34)); pose = nudge(pose, { dy: h, side: 8 * sin(PI * t), sq: 0.07 * sin(PI * clamp(t * 3)) }); expr = 'shock'; hands = { L: 'open', R: 'open' }; }
  else if (f < 246) { const n = f - LAND; x = 12.45 + 0.42 * (1 - Math.exp(-n / 5)); z = 1.7; yaw = 20; pose = track([{ f: 0, p: { ...POSE.land, crouch: 58, sq: 0.88 } }, { f: 2, p: POSE.land, a: 0, m: 6, over: 0.3 }, { f: 22, p: 'relaxed', a: 3, m: 8 }], n); expr = step([[0, 'grimace'], [7, 'O'], [10, 'unbothered']].map(([a, b]) => [a, b === 'O' ? 'startled' : b]), n); }
  else { const stop = 283, dist = Math.min(f, stop) - 246; x = WX - 0.0411 * dist; z = 1.7; const T = turns([[0, -90], [stop - 1, 0], [452, -50]], f); yaw = T.yaw; blink = T.blink;
    // walk in, dust off the hands, hands on hips; look, turn to camera, shrug
    const walk = () => { const w = CYC.walk((WX - x) / WALK, { arm: 34 }), c = 0.5 + 0.5 * sin(f * 0.9); return { ...w, L: { s: 'to', p: [-19 + 7 * c, -44 - 9 * sin(f * 0.9), 34], e: [0.8, -0.9, 0] }, R: { s: 'to', p: [-19 + 7 * c, -44 + 9 * sin(f * 0.9), 34], e: [0.8, -0.9, 0] } }; };
    pose = track([{ f: 246, p: walk }, { f: stop, p: 'relaxed', a: 0, m: 5, over: 0.1 }, { f: 290, p: 'hips', a: 3, m: 6, over: 0.14 }, { f: 466, p: { ...POSE.shrug, lf: [18, 0, 9], rf: [-18, 0, -8] }, a: 3, m: 6, over: 0.18 }, { f: 494, p: 'hips', a: 2, m: 7 }], f);
    const H = turns([[246, 0], [418, 4], [452, -12]], f); if (H.blink) blink = 1; pose = nudge(pose, { hYaw: H.yaw, hRoll: f >= 418 ? 7 * pop(f - 422) - (f >= 452 ? 9 * pop(f - 454) : 0) : 0 });
    expr = step([[246, 'unbothered'], [420, 'doubt'], [453, 'unbothered']], f); look = step([[246, [0, 0]], [300, [-0.5, 0]], [330, [0, 0]], [420, [0.7, -0.1]], [453, [0, 0]], [526, [1, 0]]], f); hands = f >= 468 && f < 496 ? { L: 'open', R: 'open' } : {}; }
  pose = nudge(pose, alive(f, seed, f > JUMP && f < LAND ? 0 : 1)); if (!blink && !/panic|horror|dread|shock/.test(expr) && !(f > 404 && f < 420) && !(f > 440 && f < 453)) blink = blinkAt(f, seed);
  return { x, y, z, yaw, pose, expr, look, blink, hands, fx, t: f };
}
/** The farmer: laughs and points, snaps to panic, runs. */
export function farmer(f) {
  const SNAP = 201, GO = 216; let x = 17, z = -0.3, yaw = -90, pose, expr, hands = {}, blink = 0, look = [0, 0];
  if (f < SNAP) { const ph = f / 8.5; pose = { ...CYC.laugh(ph), R: { s: 'sh', p: [8, 4 + 6 * Math.abs(sin(PI * ph)), 86], e: [0.4, -1, 0] }, lf: [22, 0, 4], rf: [-22, 0, -4] }; expr = step([[0, 'smuglaugh'], [118, 'tears_laugh'], [190, 'smuglaugh']], f); hands = { R: 'point' }; }
  else if (f < GO) { const n = f - SNAP + 1; pose = nudge(blend(CYC.laugh(0), { ...POSE.panic, lf: [22, 0, 2], rf: [-22, 0, -4] }, pop(n, 0.25)), { dx: 1.8 * sin(f * 2.6), sq: 0.1 * (pop(n, 0.6) - 1) * (n < 12 ? 1 : 0) }); expr = 'panicgrit'; hands = { L: 'open', R: 'open' }; }
  else { const n = f - GO, T = turns([[0, -90], [GO, 90]], f); yaw = T.yaw; blink = T.blink; const d = V * 1.03 * Math.max(0, n - 2) * (n < 10 ? n / 10 : 1); x = 17 + d; z = -0.3 + 1.75 * clamp(d / 14) ** 0.8; pose = { ...norm({ ...CYC.run(d / CYCLE), L: { s: 'sh', p: [38, 78 + 9 * sin(f * 1.1), 14], e: [1, -0.5, 0] }, R: { s: 'sh', p: [38, 78 - 9 * sin(f * 1.1), 14], e: [1, -0.5, 0] } }) }; if (n < 5) pose = blend(POSE.panic, pose, n / 5); expr = 'horror'; hands = { L: 'open', R: 'open' }; }
  return { x, z, yaw, pose: nudge(pose, alive(f, 8, 0.6)), expr, hands, blink, look, t: f, outfit: FARMER };
}
// ---------- camera ----------
const hx = (f) => hero(f).x, hz = (f) => hero(f).z, HX = WX - 0.0411 * 37;
const KEYS = [
  { f: 0, cut: true, at: (f) => [hx(f) - 0.55, 1.05, hz(f)], az: 56, el: 2, d: 5.2, fov: 46, roll: -5, dz: 7, daz: -9, dr: 2.5 },
  { f: 46, n: 30, at: (f) => [hx(f) - 1.05, 1.25, hz(f)], az: 4, el: 5, d: 8.2, fov: 44, roll: 1.5, dz: 3, daz: -13, dr: 0.6 },
  { f: 82, n: 30, at: (f) => [hx(f) - 0.9, 1.0, hz(f)], az: -46, el: 31, d: 10, fov: 42, roll: -5, dz: 5, daz: -8 },
  { f: 86, cut: true, at: [17, 1.32, -0.3], az: -52, el: -3, d: 3.3, fov: 40, roll: 3, sx: 0.02, dz: 7, daz: 5, dr: -1 },
  { f: 130, n: 36, at: [16.6, 1.32, -0.42], az: 83, el: 7, d: 4.4, fov: 42, roll: -3, sx: 0.34, dz: 5, daz: 1.5 },
  { f: 150, cut: true, at: (f) => [hx(f) - 0.35, 1.1 + 0.62 * hero(f).pose.dy * M_PER_UNIT, hz(f)], az: 52, el: 7, d: 5.4, fov: 46, roll: -3, dz: 5, daz: -14 },
  { f: 188, n: 20, at: (f) => [hx(f) - 0.25, 0.95 + 0.62 * hero(f).pose.dy * M_PER_UNIT, hz(f)], az: 26, el: 6, d: 4.8, fov: 44, roll: 2.5, dz: 8, daz: -6 },
  { f: 196, cut: true, at: [17, 1.35, -0.3], az: -46, el: 1, d: 4.4, fov: 40, roll: 0, sx: 0.04, dz: 5 },
  { f: 207, n: 7, at: [17, 1.6, -0.3], az: -40, el: 2, d: 2.5, fov: 40, roll: -5, sx: 0.02, sy: 0.06, ease: 'out', dz: 10, dr: 3 },
  { f: 218, cut: true, at: (f) => [farmer(f).x - 0.62, 1.05, farmer(f).z * 0.7], az: 34, el: 8, d: 7.2, fov: 44, roll: 4, dz: 4, daz: -4 },
  { f: 244, n: 22, at: (f) => [farmer(f).x - 1.1, 1.0, 0.2], az: -36, el: 21, d: 10, fov: 42, roll: -4, dz: 3, daz: -8 },
  { f: 246, cut: true, at: (f) => [lerp(hx(f), HX, 0.3), 1.0, 1.7], az: -14, el: 6, d: 4.9, fov: 38, roll: -2, dz: 4, daz: 3 },
  { f: 412, n: 122, at: [HX, 1.02, 1.7], az: 278, el: 9, d: 5.1, fov: 38, roll: 1.5, dz: 2.5, daz: 1, dr: 0.5 },
  { f: 446, n: 28, at: [HX, 1.25, 1.7], az: 275.5, el: 7, d: 6.2, fov: 36, roll: -1.5, sx: -0.3, sy: -0.02, dz: 4, daz: 0.3 },
  { f: 522, n: 16, at: [HX, 1.58, 1.7], az: 290, el: 2, d: 2.35, fov: 36, roll: 3, dz: 6, dr: -1 },
];
const HITS = [[LAND, 1.1], [201, 0.5]];
export const camAt = (f) => kick(camera25(KEYS, f), f, HITS);
// ---------- dust and straw (pure functions of the frame) ----------
function fxAt(f) { const dust = [], straw = [], B = f < 246 || f > 400; const puff = (e, x, y, z, s0, s1, life, a, k) => { const n = f - e; if (n < 0 || n >= life) return; const u = n / life; dust.push({ x: x + (h1(k) - 0.5) * 0.5 * u, y: y + s1 * 0.3 * u, z: z + (h1(k + 9) - 0.5) * 0.5 * u, s: lerp(s0, s1, 1 - (1 - u) * (1 - u)), a: 0.8 * a * (1 - u) * Math.min(1, n / 2 + 0.5), r: h1(k + 4) * 6 }); };
  if (B) { for (let e = Math.floor(f / 2) * 2; e > f - 24; e -= 2) for (const s of [-1, 1]) puff(e, baleX(e) - 0.9, 0.18, -0.6 + s * (0.5 + 0.5 * h1(e + s)), 0.5, 1.7, 24, 0.5, e * 3 + s); for (let e = f; e > f - 22; e--) { const n = f - e, a = h1(e) * 0.9 + 0.5, vx = -0.02 - 0.05 * h1(e + 5), vy = 0.05 + 0.07 * h1(e + 2); if (h1(e * 1.7) < 0.6) straw.push({ x: baleX(e) + Math.cos(a + 1.2) * 1.4 + vx * n + V * 0.3 * n, y: Math.max(0.03, 1.45 + 1.3 * sin(a + 1.2) + vy * n - 0.0045 * n * n), z: -0.6 + (h1(e + 7) - 0.5) * 2 + (h1(e + 3) - 0.5) * 0.05 * n, rx: h1(e) * 6 + n * 0.3, ry: h1(e + 1) * 6 + n * 0.2, rz: n * 0.25, s: 1.25 }); } }
  // footfalls: one puff per step while running
  const steps = (F, x0, x1, xAt, z) => { const S = CYCLE / 2; for (let k = Math.ceil(x0 / S); k * S < x1; k++) { let e = null; for (let q = f; q > f - 14; q--) if (xAt(q) >= k * S && xAt(q - 1) < k * S) { e = q; break; } if (e !== null) puff(e, F + k * S - 0.1, 0.1, z + (k % 2 ? 0.07 : -0.07), 0.22, 0.75, 14, 0.55, k * 5 + 1); } };
  if (f < JUMP + 14) steps(-16, 0, V * JUMP, (q) => (q <= JUMP ? V * q : -1), -0.6); if (f > 216 && f < 260) steps(17, 0.2, 30, (q) => farmer(q).x - 17, -0.3);
  for (let i = 0; i < 12; i++) { const a = i * PI / 6; puff(LAND, 12.5 + Math.cos(a) * 0.35, 0.14, 1.7 + sin(a) * 0.3, 0.4, 1.35, 22, 0.6, i + 40); } for (let e = LAND + 2; e < LAND + 9; e += 2) puff(e, 12.5 + 0.06 * (e - LAND), 0.1, 1.75, 0.3, 0.9, 16, 0.45, e);
  return { bale: { x: baleX(f), z: -0.6, y: 1.42 + 0.05 * Math.abs(sin(f * 0.37)), rot: -(baleX(f)) / 1.42 }, dust, straw }; }
export function frame(f) { const c = camAt(f), cam = place(c), H = hero(f), F = farmer(f), actors = f >= 196 && f < 246 ? [] : [H]; if (f >= 60) actors.push(F); const S = f < 86 || (f >= 150 && f < 196) || f >= 246 ? H : F;
  return { cam, dof: { focus: c.d, cinf: f > 418 && f < 512 ? 1.2 : f >= 86 && f < 150 ? lerp(6, 1.5, clamp((f - 100) / 26)) : 5 }, shadowAt: [S.x, 0, S.z], light: { shadowExt: c.d > 7 ? 12 : 8 }, actors, fx: fxAt(f) }; }
