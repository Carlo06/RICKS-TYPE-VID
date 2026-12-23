// node shoot.mjs <spec.json> <out.jpg>: draws a flat sheet of characters (spec: {W,H,bg,items:[{x,y,k,psi,el,o:{...}}]})
import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.dirname(new URL(import.meta.url).pathname), srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : p.endsWith('.jpg') ? 'image/jpeg' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise((r) => srv.on('listening', r)); const b = await chromium.launch(), pg = await b.newPage(); pg.on('console', (m) => console.log('PAGE', m.text())); pg.on('pageerror', (e) => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/sheet.html`); await pg.waitForFunction(() => window.ready, null, { timeout: 15000 });
for (let i = 2; i < process.argv.length; i += 2) { const s = JSON.parse(fs.readFileSync(process.argv[i])); const d = await pg.evaluate((s) => window.draw(s.W, s.H, s.bg, s.items), s); fs.writeFileSync(process.argv[i + 1], Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', process.argv[i + 1]); }
await b.close(); srv.close();
