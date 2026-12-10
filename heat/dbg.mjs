import { chromium } from 'playwright'; import http from 'http'; import fs from 'fs'; import path from 'path';
const jobs = JSON.parse(process.argv[2]); const root = path.resolve('web');
const srv = http.createServer((q, s) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0])); if (!fs.existsSync(p)) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': p.endsWith('.js') ? 'text/javascript' : 'text/html' }); fs.createReadStream(p).pipe(s); }).listen(0);
await new Promise(r => srv.on('listening', r));
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } }); pg.on('pageerror', e => console.log('ERR', e.message));
await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForFunction(() => window.ready, null, { timeout: 180000 });
for (const [f, cam, out, Lo, Wo] of jobs) { const d = await pg.evaluate(([f, cam, Lo, Wo]) => { window.__cam = cam; window.__L = Lo || null; window.__W = Wo || null; window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.9); }, [f, cam, Lo, Wo]); fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); }
await b.close(); srv.close();
