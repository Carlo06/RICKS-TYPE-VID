// usage: node run.mjs <webdir> [step] [shots]
import fs from 'fs'; import path from 'path';
const web = process.argv[2], step = +(process.argv[3] || 4), only = (process.argv[4] || '').split(',').filter(Boolean);
const d = path.dirname(new URL(import.meta.url).pathname);
for (const f of ['story', 'motion', 'places']) fs.writeFileSync(path.join(d, f + '.mjs'), fs.readFileSync(path.join(web, f + '.js'), 'utf8').replace(/from '\.\/(\w+)\.js'/g, "from './$1.mjs'"));
const S = await import(path.join(d, 'story.mjs') + '?' + Date.now());
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const Tn = { romanFront: () => {}, romanBack: () => {} };
const rep = {};
for (let f = 0; f < S.TOTAL; f += step) { const sh = S.shotAt(f); if (only.length && !only.includes(sh.id)) continue;
  const cm = S.camAt(f), fw = nrm(sub(cm.look, cm.pos)), rt = nrm(crs(fw, [0, 1, 0])), up = crs(rt, fw), th = Math.tan(cm.fov * Math.PI / 360);
  const P = (p) => { const v = sub(p, cm.pos), z = dot(v, fw); return [dot(v, rt) / z / (th * 0.5625), dot(v, up) / z / th, z]; };
  const out = [];
  for (const a of S.actorsAt(f, Tn)) { if (a.face || a.over) continue; const s = a.s || 0.85, k = s / 0.85, who = a.key.match(/^[a-z0-9]+/)[0];
    const w = 0.3 * k, h = 1.75 * k, pts = [[a.x - w, a.y + 0.9 * k, a.z], [a.x + w, a.y + 0.9 * k, a.z], [a.x, a.y, a.z], [a.x, a.y + h, a.z]];
    // use camera-right for width
    const L = P([a.x - rt[0] * w, a.y + 0.9 * k, a.z - rt[2] * w]), R = P([a.x + rt[0] * w, a.y + 0.9 * k, a.z + rt[2] * w]), B = P([a.x, a.y, a.z]), Tt = P([a.x, a.y + h, a.z]);
    out.push(`${who}${a.key.includes('B{') ? '(b)' : ''} x[${L[0].toFixed(2)},${R[0].toFixed(2)}] y[${B[1].toFixed(2)},${Tt[1].toFixed(2)}] d${B[2].toFixed(1)}`); }
  const Wd = S.worldAt(f), bl = Wd.arena && Wd.arena.ball; if (bl) { const b = P([bl[0] + 150000, bl[1], bl[2]]); out.push(`BALL ${b[0].toFixed(2)},${b[1].toFixed(2)} d${b[2].toFixed(1)}`); }
  if (process.env.LED) { const b = P([150000 + 13.1, 3.435, 0]); out.push(`LED ${b[0].toFixed(2)},${b[1].toFixed(2)}`); }
  const fl = []; for (const s of out.filter((o) => o.includes('x['))) { const m = s.match(/x\[(-?[\d.]+),(-?[\d.]+)\] y\[(-?[\d.]+),(-?[\d.]+)\]/); const [x0, x1, y0, y1] = m.slice(1).map(Number); if ((x0 < -1 && x1 > -1.4) || (x1 > 1 && x0 < 1.4)) fl.push('EDGE'); if (y1 > 1) fl.push('TOP'); if (y0 < -1) fl.push('BOT'); }
  console.log(f, sh.id, out.join(' | '), fl.length ? ' <<' + [...new Set(fl)].join(',') : '');
}
