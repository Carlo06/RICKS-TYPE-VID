// new-camera.js: camera moves measured on reference Shorts. Swoops (median 30 frames, 1.6x, 1.6 deg roll, 0.3 W pan) that run into a
// slow drift (3-8.5 %/s push, 0.3-1.6 deg/s roll). The camera is never dead still. Orbit coordinates around a target point.
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;
/** Ease of a swoop: the curve fitted to 47 complete zoom moves in the references (mean error 0.5 %): a quick start and a soft landing over 6-8 frames. */
export const swoop = (t) => { t = clamp(t); const u = 1 - Math.pow(1 - t, 1.08); return 0.04 * t + 0.96 * u * u * (3 - 2 * u); };
export const EASE = { swoop, soft: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); }, out: (t) => 1 - Math.pow(1 - clamp(t), 2.6), in: (t) => Math.pow(clamp(t), 2.2), whip: (t) => { t = clamp(t); return t < 0.5 ? 8 * t ** 4 : 1 - 8 * (1 - t) ** 4; }, lin: (t) => clamp(t) };
const F = ['x', 'y', 'z', 'az', 'el', 'd', 'roll', 'fov', 'sx', 'sy'];
/** keys: [{ f: frame the move ENDS, n: length of the move (frames), at: [x,y,z] | (f)=>[x,y,z], az, el, d, roll, fov, sx, sy, ease, cut, dz: drift push %/s, daz: orbit drift deg/s, dr: roll drift deg/s, dy: rise m/s }].
 *  az 0 = camera on +z looking to -z; el = degrees above the target; d = distance (m); sx, sy = where the target sits on screen (-1..1).
 *  Missing values keep the previous key's. Drift keeps running from the moment a key is reached, so moves blend into each other. */
export function camera25(keys, f) {
  let st = null, prev = null; const full = [];
  for (const k of keys) { const b = { ...(prev || { az: 0, el: 6, d: 5, roll: 0, fov: 40, at: [0, 1.2, 0] }), sx: 0, sy: 0, ...k }; b.n = k.n ?? 30; b.cut = !!k.cut; b.dz = k.dz ?? 4.5; b.daz = k.daz ?? 0; b.dr = k.dr ?? 0.4; b.dy = k.dy ?? 0; b.ease = k.ease || 'swoop'; full.push(b); prev = b; }
  const val = (b, f) => { const s = Math.max(0, f - b.f) / 30, at = typeof b.at === 'function' ? b.at(f) : b.at; return { x: at[0], y: at[1] + b.dy * s, z: at[2], az: b.az + b.daz * s, el: b.el, d: b.d * Math.exp(-b.dz / 100 * s), roll: b.roll + b.dr * s, fov: b.fov, sx: b.sx, sy: b.sy }; };
  let c = val(full[0], f);
  for (let i = 1; i < full.length; i++) { const b = full[i], a = b.f - (b.cut ? 0 : b.n); if (f < a) break; const v = val(b, f), t = b.cut ? 1 : EASE[b.ease]((f - a) / b.n); for (const k of F) c[k] = k === 'd' ? Math.exp(lerp(Math.log(c.d), Math.log(v.d), t)) : lerp(c[k], v[k], t); }
  return c;
}
/** Turn orbit values into { pos, look, roll, fov }. aspect = W / H. The target lands at screen (sx, sy). */
export function place(c, aspect = 9 / 16) {
  const a = c.az * D, e = c.el * D, th = Math.tan(c.fov * D / 2), fwd = [-Math.sin(a) * Math.cos(e), -Math.sin(e), -Math.cos(a) * Math.cos(e)], right = [Math.cos(a), 0, -Math.sin(a)], up = [-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e)];
  const ox = -c.sx * th * aspect * c.d, oy = -c.sy * th * c.d, T = [c.x, c.y, c.z].map((v, i) => v + right[i] * ox + up[i] * oy), pos = T.map((v, i) => v - fwd[i] * c.d); return { pos, look: T, roll: c.roll, fov: c.fov };
}
/** Impact kick: 7-frame decaying shake on top of any camera. */
export const kick = (c, f, hits) => { for (const [a, k] of hits) { const n = f - a; if (n >= 0 && n < 8) { const s = (Math.floor(n) % 2 ? -1 : 1) * k * (1 - n / 8); c.y += s * 0.05 * c.d / 4; c.x += s * 0.03 * c.d / 4; c.roll += s * 1.4; } } return c; };
