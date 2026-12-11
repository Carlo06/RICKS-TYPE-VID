// Painted textures for "The Second Moon" (flat cartoon style with dark seams).
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const lerp = (a, b, t) => a + (b - a) * t;
function noise2(seed) {
  const R = rng(seed), P = new Float32Array(256 * 256); for (let i = 0; i < P.length; i++) P[i] = R();
  const n = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, g = (a, b) => P[((b & 255) << 8) | (a & 255)];
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v); };
  return (x, y, o = 4) => { let s = 0, a = 0.5, f = 1, t = 0; for (let i = 0; i < o; i++) { s += a * n(x * f, y * f); t += a; a *= 0.5; f *= 2; } return s / t; };
}
/** cartoon moon: flat grey bands + inked craters. Seamless in u. */
export function moon(seed = 1, base = [214, 216, 222], cracks = false, w = 1024, h = 512) {
  const [c, g] = cv(w, h), fb = noise2(seed), img = g.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const sc = 90 * w / 1024, v = (fb(i / sc, j / sc) * (w - i) + fb((i - w) / sc, j / sc) * i) / w; const k = v > 0.56 ? 0.78 : v > 0.47 ? 0.9 : 1.0; const p = (j * w + i) * 4;
    img.data[p] = base[0] * k; img.data[p + 1] = base[1] * k; img.data[p + 2] = base[2] * k; img.data[p + 3] = 255; }
  g.putImageData(img, 0, 0); const r = rng(seed + 3);
  for (let i = 0; i < 90; i++) { const x = r() * w, y = h * 0.12 + r() * h * 0.76, rr = (6 + Math.pow(r(), 2.2) * 46) * w / 1024;
    for (const dx of [0, -w, w]) { g.fillStyle = `rgb(${base[0] * 0.7},${base[1] * 0.7},${base[2] * 0.72})`; g.beginPath(); g.ellipse(x + dx, y, rr, rr * 0.8, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(40,34,48,0.75)'; g.lineWidth = 3 * w / 1024; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3 * w / 1024; g.beginPath(); g.ellipse(x + dx, y, rr * 0.85, rr * 0.65, 0, 0.3, 2.2); g.stroke(); } }
  return c;
}
export const PH0 = Math.PI / 6; // plate boundaries in phi
function jag(g, R, x1, y1, x2, y2, amp, steps) { g.beginPath(); g.moveTo(x1, y1); for (let i = 1; i < steps; i++) { const k = i / steps; g.lineTo(lerp(x1, x2, k) + (R() - 0.5) * amp, lerp(y1, y2, k) + (R() - 0.5) * amp); } g.lineTo(x2, y2); g.stroke(); }
/** crack layer: col = dark seams drawn on a moon, em = red glowing seams on black */
export function crackMoon() {
  const w = 2048, h = 1024, col = moon(42, [206, 208, 220], false, w, h), cg = col.getContext('2d'), [em, eg] = cv(w, h); eg.fillStyle = '#000'; eg.fillRect(0, 0, w, h);
  const draw = (g, color, width, seed, branches = true) => { const R = rng(seed); g.strokeStyle = color; g.lineWidth = width; g.lineJoin = 'round'; g.lineCap = 'round';
    for (let k = 0; k < 6; k++) { const u = ((PH0 + k * Math.PI / 3) / (2 * Math.PI)) * w; jag(g, R, u, 0, u, h, 14, 60); }
    for (const v of [0.25, 0.5, 0.75]) jag(g, R, 0, v * h, w, v * h, 14, 120);
    if (branches) { g.lineWidth = width * 0.5; const R2 = rng(seed + 1); for (let i = 0; i < 60; i++) { let x = R2() * w, y = h * 0.15 + R2() * h * 0.7, a = R2() * 6.28; g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 7; s++) { a += (R2() - 0.5) * 1.1; x += Math.cos(a) * 18; y += Math.sin(a) * 18; g.lineTo(x, y); } g.stroke(); } } };
  draw(cg, 'rgba(36,23,38,0.85)', 10, 5); draw(eg, '#ff3a18', 11, 5);
  return { col, em };
}
/** eyeball sclera: white front (u=0.25), veins growing from the back (u=0.75) */
export function sclera() {
  const w = 1024, h = 512, [c, g] = cv(w, h), gr = g.createLinearGradient(0, 0, w, 0);
  gr.addColorStop(0, '#f2d8d0'); gr.addColorStop(0.25, '#fbf6ef'); gr.addColorStop(0.5, '#f0c8bc'); gr.addColorStop(0.75, '#b03a30'); gr.addColorStop(1, '#f2d8d0');
  g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = rng(11); g.lineCap = 'round';
  for (let i = 0; i < 70; i++) { let x = w * 0.75 + (R() - 0.5) * w * 0.45, y = h * 0.12 + R() * h * 0.76, a = (R() < 0.5 ? Math.PI : 0) + (R() - 0.5), wd = 3 + R() * 4;
    for (let s = 0; s < 26; s++) { const nx = x + Math.cos(a) * 11, ny = y + Math.sin(a) * 11; g.strokeStyle = '#a0161c'; g.lineWidth = wd; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (R() - 0.5) * 0.6; wd *= 0.92; } }
  return c;
}
/** iris cap texture: v=1 (top of canvas) is the centre, bottom is the rim */
export function iris() {
  const w = 1024, h = 256, [c, g] = cv(w, h), R = rng(3), gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#120006'); gr.addColorStop(0.16, '#5a0008'); gr.addColorStop(0.26, '#ffd23a'); gr.addColorStop(0.55, '#ff6a10'); gr.addColorStop(0.82, '#c21a0c'); gr.addColorStop(0.9, '#241726'); gr.addColorStop(1, '#241726');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { const x = R() * w; g.strokeStyle = R() < 0.5 ? 'rgba(255,240,150,0.45)' : 'rgba(110,10,10,0.45)'; g.lineWidth = 2 + R() * 4; g.beginPath(); g.moveTo(x, h * 0.2); g.lineTo(x + (R() - 0.5) * 10, h * (0.55 + R() * 0.3)); g.stroke(); }
  return c;
}
/** cartoon Earth: posterised oceans, continents, ice caps. Seamless. */
let EARTH_C = null;
export function earth() { if (EARTH_C) return EARTH_C;
  const w = 2048, h = 1024, SC = 280, [c, g] = cv(w, h), fb = noise2(77), img = g.createImageData(w, h);
  for (let j = 0; j < h; j++) { const lat = Math.abs(j / h - 0.5) * 2; for (let i = 0; i < w; i++) {
    const v = (fb(i / SC, j / SC, 5) * (w - i) + fb((i - w) / SC, j / SC, 5) * i) / w * 1.12 - 0.04; const p = (j * w + i) * 4; let col;
    if (lat > 0.935 + 0.03 * fb(i / 90, j / 90 + 7, 3)) col = [240, 246, 252]; else if (v > 0.57) col = v > 0.66 && lat < 0.35 ? [222, 190, 120] : v > 0.62 ? [90, 160, 70] : [110, 185, 80];
    else col = v > 0.5 ? [70, 160, 210] : [40, 110, 190];
    img.data[p] = col[0]; img.data[p + 1] = col[1]; img.data[p + 2] = col[2]; img.data[p + 3] = 255; } }
  g.putImageData(img, 0, 0); EARTH_C = c; return c;
}
export function clouds() {
  const w = 1024, h = 512, [c, g] = cv(w, h), fb = noise2(91), img = g.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = (fb(i / 80, j / 50, 4) * (w - i) + fb((i - w) / 80, j / 50, 4) * i) / w; const p = (j * w + i) * 4; img.data[p] = img.data[p + 1] = img.data[p + 2] = 255; img.data[p + 3] = v > 0.6 ? 235 : 0; }
  g.putImageData(img, 0, 0); return c;
}
export function asphalt(seed = 21) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#4c4f58'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,30,36,0.35)' : 'rgba(120,124,134,0.3)'; g.fillRect(r() * 512, r() * 512, 2 + r() * 3, 2 + r() * 3); }
  g.fillStyle = '#e9d36a'; g.fillRect(246, 0, 20, 220); return c;
}
export function pavement(seed = 22) {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = '#5a5662'; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const L = 70 + r() * 10; g.fillStyle = `hsl(250,6%,${L}%)`; g.fillRect(x * 64 + 3, y * 64 + 3, 58, 58); }
  return c;
}
/** text helper for diegetic screens (never mirrored: plane faces +z) */
export function screen(lines, { bg = '#0b1a2c', w = 1024, h = 576, border = '#5fd0ff', img = null } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = border; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
  if (img) img(g, w, h);
  for (const L of lines) { g.font = `${L.weight || 900} ${L.size}px Arial Black, Arial, sans-serif`; g.textAlign = L.align || 'center'; g.fillStyle = L.color || '#ffffff';
    if (L.stroke) { g.lineWidth = L.stroke; g.strokeStyle = '#241726'; g.strokeText(L.t, L.x ?? w / 2, L.y); } g.fillText(L.t, L.x ?? w / 2, L.y); }
  return c;
}
export function warning() {
  return screen([{ t: 'WARNING', size: 120, y: 190, color: '#ffd23a', stroke: 10 }, { t: 'DO NOT STARE', size: 92, y: 330, color: '#ffffff', stroke: 8 }, { t: 'AT THE SECOND MOON', size: 64, y: 440, color: '#ffffff', stroke: 6 }],
    { bg: '#b3221e', border: '#ffd23a', img: (g, w, h) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(110, 200); g.lineTo(170, 90); g.lineTo(230, 200); g.closePath(); g.fill(); g.beginPath(); g.moveTo(w - 230, 200); g.lineTo(w - 170, 90); g.lineTo(w - 110, 200); g.closePath(); g.fill();
      g.fillStyle = '#241726'; for (const x of [170, w - 170]) { g.fillRect(x - 7, 120, 14, 50); g.fillRect(x - 7, 178, 14, 14); } } });
}
/** monitor: moon image with grid + rotation readout */
export function rotationMonitor(moonCanvas) {
  return screen([{ t: 'ROTATION: 0.000°', size: 64, y: 515, color: '#ff4a3a', align: 'left', x: 60 }, { t: 'OBJECT 2', size: 44, y: 70, color: '#5fd0ff', align: 'left', x: 60 }],
    { img: (g, w, h) => { g.save(); g.beginPath(); g.arc(w / 2 + 180, 270, 190, 0, 7); g.clip(); g.drawImage(moonCanvas, 140, 0, 512, 512, w / 2 + 180 - 190, 80, 380, 380); g.restore();
      g.strokeStyle = '#5fd0ff'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2 + 180, 270, 205, 0, 7); g.stroke(); for (const a of [0, 1.57, 3.14, 4.71]) { g.beginPath(); g.moveTo(w / 2 + 180 + Math.cos(a) * 205, 270 + Math.sin(a) * 205); g.lineTo(w / 2 + 180 + Math.cos(a) * 240, 270 + Math.sin(a) * 240); g.stroke(); }
      g.strokeStyle = 'rgba(95,208,255,0.5)'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i < 40; i++) g.lineTo(60 + i * 8, 300 + Math.sin(i * 0.6) * 60); g.stroke();
      g.beginPath(); g.moveTo(60, 400); g.lineTo(380, 400); g.stroke(); } });
}
export function dataMonitor(seed) {
  const R = rng(seed);
  return screen([], { img: (g, w, h) => { g.strokeStyle = '#5fd0ff'; g.lineWidth = 6; g.beginPath(); for (let i = 0; i < 60; i++) g.lineTo(40 + i * 16, 300 + Math.sin(i * 0.4 + seed) * 120 * R()); g.stroke();
    g.fillStyle = '#5fd0ff'; for (let i = 0; i < 6; i++) g.fillRect(60, 60 + i * 30, 120 + R() * 400, 14); } });
}
export function seal() {
  const [c, g] = cv(256, 256); g.fillStyle = '#1e2a4a'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.strokeStyle = '#e6c068'; g.lineWidth = 10; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke();
  g.fillStyle = '#e6c068'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 30 : 70; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); g.fill(); return c;
}
export function flag(col1, col2) {
  const [c, g] = cv(256, 160); g.fillStyle = col1; g.fillRect(0, 0, 256, 160); g.fillStyle = col2; g.fillRect(0, 55, 256, 50); g.fillStyle = '#fff'; g.beginPath(); g.arc(70, 80, 22, 0, 7); g.fill(); return c;
}
export function wallPanel(base = '#3a4466') {
  const [c, g] = cv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(20,16,30,0.5)'; g.lineWidth = 4; g.strokeRect(6, 6, 244, 244); g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(10, 10, 236, 30); return c;
}
