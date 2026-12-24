// camera-test.mjs: does the long-form camera really move like the references? Projects points of the subject plane and measures what the picture does.
import { shotCamera, basis, EASE, REF } from './new-camera-long-form.js';
const D = Math.PI / 180, A = 16 / 9, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const proj = (c, P) => { const g = basis(c), v = P.map((q, i) => q - c.pos[i]), z = dot(v, g.f), th = Math.tan(c.fov * D / 2); let x = dot(v, g.r) / z / th / A / 2, y = dot(v, g.u) / z / th / A / 2; const r = c.roll * D; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };
const run = (s) => { const o = []; for (let f = 0; f < s.n; f++) { const c = shotCamera(s, f), a = proj(c, [-0.5, 1.2, 0]), b = proj(c, [0.5, 1.2, 0]); o.push({ w: Math.hypot(b[0] - a[0], b[1] - a[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }); } return o; };
let bad = 0; const say = (n, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log((ok ? 'PASS ' : 'FAIL ') + n.padEnd(34) + got.toFixed(3).padStart(8) + '   reference ' + want); };
const M = { push: [0, .03, .11, .21, .34, .48, .64, .77, .89, .96, 1], crash: [0, .05, .14, .25, .38, .52, .65, .78, .88, .95, 1], pan: [0, .01, .05, .15, .28, .46, .65, .90, .95, .99, 1], pull: [0, .03, .10, .18, .27, .46, .70, .81, .93, .97, 1] };
for (const k in M) say('curve ' + k + ' (mean error)', M[k].reduce((a, v, i) => a + Math.abs(v - EASE[k](i / 10)), 0) / 11, 0, 0.03);
{ const o = run({ n: 33, move: 'push', d: 5, fov: 30 }), z = o[32].w / o[0].w; say('push-in, zoom over 1.1 s', z, 1.10, 0.012); }
{ const o = run({ n: 47, move: 'pull', d: 3, fov: 30 }), z = o[46].w / o[0].w; say('pull-out, zoom over 1.6 s', z, 0.81, 0.025); }
{ const o = run({ n: 44, move: 'pan', d: 5, fov: 30 }); say('pan, picture widths per second', (o[0].x - o[43].x) / (43 / 30), 0.122, 0.015); }
{ const o = run({ n: 27, move: 'tilt', d: 5, fov: 30 }); say('tilt, picture widths per second', (o[0].y - o[26].y) / (26 / 30), 0.103, 0.02); }
{ const o = run({ n: 45, move: 'hold', d: 5, fov: 30 }), z = (o[44].w / o[0].w - 1) / (44 / 30); say('hold, zoom per second', z, 0.006, 0.002); }
{ const o = run({ n: 40, move: 'hold', d: 3, fov: 30, hits: [{ f: 11, do: 'crash' }] }), a = o.findIndex((q, i) => i && q.w / o[i - 1].w > 1.004), z = o[24].w / o[10].w; say('crash-in, zoom', z, 1.21, 0.015); say('crash-in, starts at frame', a, 11, 1); }
{ const o = run({ n: 40, move: 'hold', d: 3, fov: 30, hits: [{ f: 8, do: 'whip', x: 0.17 }] }); say('whip, picture widths', o[7].x - o[20].x, 0.17, 0.015); let v = 0; for (let i = 1; i < 40; i++) v = Math.max(v, Math.abs(o[i].x - o[i - 1].x)); say('whip, top speed per frame', v, 0.025, 0.006); }
{ const o = run({ n: 40, move: 'hold', d: 3, fov: 30, hits: [{ f: 8, do: 'shake' }] }); let v = 0, fl = 0, p = 0; for (let i = 8; i < 22; i++) { v = Math.max(v, Math.abs(o[i].y - o[5].y)); const q = Math.sign(o[i].y - o[i - 1].y); if (p && q && q !== p && Math.abs(o[i].y - o[i - 1].y) > 0.0008) fl++; if (q) p = q; } say('shake, height in px', v * 1920, 28, 4); say('shake, flips', fl, 4, 1); }
console.log(bad ? bad + ' FAILED' : 'all camera checks passed'); process.exit(bad ? 1 : 0);
