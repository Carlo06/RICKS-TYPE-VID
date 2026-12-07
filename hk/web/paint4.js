// Painted textures for "Corpse Medicine" (our own, flat-with-dark-seams style).
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

/** half-timbered facade: cream plaster with dark beams (one tile = one storey bay) */
export function timber(seed = 1, plaster = '#efe3c8', wood = '#4a3020') {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = plaster; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(160,140,110,.12)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 30, 6 + r() * 14, 0, 0, 7); g.fill(); }
  g.strokeStyle = wood; g.lineCap = 'square';
  const L = (x0, y0, x1, y1, w = 26) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
  L(0, 13, 512, 13); L(0, 499, 512, 499); L(13, 0, 13, 512); L(256, 0, 256, 512); L(499, 0, 499, 512);
  L(13, 499, 256, 13, 20); L(256, 13, 499, 499, 20); L(0, 256, 512, 256, 18);
  return c;
}
export function plasterWall(seed = 2, base = [36, 40, 82]) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = hsl(...base); g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 80; k++) { g.fillStyle = hsl(base[0], base[1], base[2] - 6 - r() * 8, 0.25); g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 6 + r() * 20, r(), 0, 7); g.fill(); }
  return c;
}
/** jar label with text and an optional skull icon */
export function label(text, { bg = '#f2e6c8', fg = '#3a2418', skull = false, w = 512, h = 384 } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 30); g.fill();
  g.strokeStyle = fg; g.lineWidth = 10; g.beginPath(); g.roundRect(22, 22, w - 44, h - 44, 22); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `bold ${skull ? 92 : 110}px Georgia, serif`; g.fillText(text, w / 2, skull ? h * 0.74 : h / 2);
  if (skull) skullIcon(g, w / 2, h * 0.36, 70, fg);
  return c;
}
export function skullIcon(g, x, y, s, col = '#3a2418') {
  g.save(); g.fillStyle = col; g.beginPath(); g.ellipse(x, y - s * 0.1, s * 0.62, s * 0.56, 0, 0, 7); g.fill(); g.fillRect(x - s * 0.36, y + s * 0.2, s * 0.72, s * 0.36);
  g.fillStyle = '#f2e6c8'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(x + sd * s * 0.24, y - s * 0.05, s * 0.15, s * 0.17, 0, 0, 7); g.fill(); }
  g.beginPath(); g.moveTo(x, y + s * 0.08); g.lineTo(x - s * 0.07, y + s * 0.22); g.lineTo(x + s * 0.07, y + s * 0.22); g.fill();
  for (let k = -1; k <= 1; k++) g.fillRect(x + k * s * 0.17 - 3, y + s * 0.34, 6, s * 0.22);
  g.restore();
}
/** anatomical scroll: parchment with a figure outline, organ circles and arrows */
export function anatomy() {
  const [c, g] = cv(512, 768); g.fillStyle = '#efe0bc'; g.fillRect(0, 0, 512, 768);
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 12; g.strokeRect(14, 14, 484, 740);
  g.strokeStyle = '#3a2418'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(256, 150, 60, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(256, 210); g.lineTo(256, 470); g.moveTo(256, 260); g.lineTo(150, 380); g.moveTo(256, 260); g.lineTo(362, 380); g.moveTo(256, 470); g.lineTo(190, 680); g.moveTo(256, 470); g.lineTo(322, 680); g.stroke();
  const org = (x, y, r_, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r_, 0, 7); g.fill(); g.stroke(); };
  org(256, 290, 30, '#d84a4a'); org(256, 380, 24, '#c98a3a'); org(256, 150, 26, '#e8c070');
  g.strokeStyle = '#3a2418'; g.lineWidth = 4; for (const [x0, y0, x1, y1] of [[290, 290, 420, 240], [280, 380, 430, 420], [220, 150, 90, 110]]) { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.fillStyle = '#3a2418'; g.fillRect(x1 - 30, y1 - 4, 60, 8); }
  return c;
}
export function sand(seed = 3) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#e8c88a'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 40; k++) { g.strokeStyle = 'rgba(190,150,90,.35)'; g.lineWidth = 3 + r() * 3; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.quadraticCurveTo(x + 60, y - 12, x + 140, y); g.stroke(); }
  return c;
}
export function stoneBlock(seed = 4) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#d8b878'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) for (let x = (y / 64) % 2 ? -64 : 0; x < 512; x += 128) { g.fillStyle = hsl(38, 45, 62 + r() * 10); g.fillRect(x + 3, y + 3, 122, 58); }
  return c;
}
/** sarcophagus lid: gold face mask + stripes */
export function sarcophagus() {
  const [c, g] = cv(256, 768); g.fillStyle = '#2f5fa8'; g.fillRect(0, 0, 256, 768);
  for (let y = 240; y < 768; y += 40) { g.fillStyle = y % 80 ? '#d9a845' : '#2f5fa8'; g.fillRect(0, y, 256, 20); }
  g.fillStyle = '#d9a845'; g.beginPath(); g.ellipse(128, 130, 80, 100, 0, 0, 7); g.fill();
  g.fillStyle = '#e8c070'; g.beginPath(); g.ellipse(128, 130, 56, 72, 0, 0, 7); g.fill();
  g.fillStyle = '#1a1a22'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 22, 118, 10, 6, 0, 0, 7); g.fill(); } g.fillRect(118, 160, 20, 5);
  return c;
}
export function damask(seed = 5, base = '#8a1e2a') {
  const [c, g] = cv(256, 256), r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,210,140,.22)'; for (const [x, y] of [[64, 64], [192, 192], [192, 64], [64, 192]]) { g.beginPath(); g.ellipse(x, y, 26, 40, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y, 40, 14, 0, 0, 7); g.fill(); }
  return c;
}
export function tiles(seed = 6, a = '#f2f4f6', b = '#dfe4ea', n = 8) {
  const [c, g] = cv(512, 512); const s = 512 / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(120,130,140,.5)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 512); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(512, i * s); g.stroke(); }
  return c;
}
export function sign(lines, { bg = '#3a2418', fg = '#f2d27a', w = 1024, h = 400, font = 'bold 150px Georgia, serif' } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, w - 12, h - 12, 40); g.fill(); g.strokeStyle = fg; g.lineWidth = 12; g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 30); g.stroke();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font; lines.forEach((t, i) => g.fillText(t, w / 2, h * (i + 0.5) / lines.length + 6)); return c;
}
export function portrait() {
  const [c, g] = cv(384, 512); g.fillStyle = '#c9a040'; g.fillRect(0, 0, 384, 512); g.fillStyle = '#3a4a3a'; g.fillRect(28, 28, 328, 456);
  g.fillStyle = '#6a8a5a'; g.beginPath(); g.ellipse(192, 470, 220, 120, 0, 0, 7); g.fill(); g.fillStyle = '#e8d8a8'; g.beginPath(); g.arc(270, 130, 40, 0, 7); g.fill();
  g.fillStyle = '#4a6a3a'; g.beginPath(); g.moveTo(80, 400); g.lineTo(130, 250); g.lineTo(180, 400); g.fill(); return c;
}
/** ground-bone powder: sandy beige grains with grey/brown specks and small bone chips */
export function bonePowder(seed = 11) {
  const [c, g] = cv(512, 512), r = rng(seed); g.fillStyle = '#ddd0b2'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = `rgba(150,128,96,${0.10 + r() * 0.12})`; g.beginPath(); g.moveTo(0, y + r() * 20); for (let x = 0; x <= 512; x += 64) g.lineTo(x, y + 14 + r() * 24); g.lineTo(512, y + 60); g.lineTo(0, y + 60); g.fill(); }
  for (let k = 0; k < 4200; k++) { const t = r(); g.fillStyle = t < 0.5 ? hsl(38, 25, 58 + r() * 16, 0.9) : t < 0.8 ? hsl(30, 8, 46 + r() * 20, 0.8) : t < 0.93 ? hsl(28, 30, 34 + r() * 10, 0.8) : '#f8f4ea'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 2.6, 1 + r() * 2.2, r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 26; k++) { const x = r() * 512, y = r() * 512, a = r() * 3.14, l = 10 + r() * 18, w = 4 + r() * 4;
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#f6f0e2'; g.strokeStyle = '#8a7a62'; g.lineWidth = 2;
    g.beginPath(); g.roundRect(-l / 2, -w / 2, l, w, w / 2); g.fill(); g.stroke(); if (r() < 0.5) { for (const s of [-1, 1]) { g.beginPath(); g.arc(s * l / 2, 0, w * 0.75, 0, 7); g.fill(); g.stroke(); } } g.restore(); }
  return c;
}
