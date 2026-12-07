// Painted textures for "The Great Molasses Flood" (our own, flat-with-dark-seams style).
import { rng } from './paint.js';
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;

/** brick wall: running bond, mortar seams, a few darker bricks. One tile = 1x1 (use repeat). */
export function brick(seed = 1, hue = 8, sat = 48, lig = 44) {
  const [c, g] = cv(512, 512), r = rng(seed), bw = 64, bh = 28;
  g.fillStyle = hsl(hue + 20, 12, 70); g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 512 / bh + 1; row++) for (let col = -1; col < 512 / bw + 1; col++) {
    const x = col * bw + (row % 2 ? bw / 2 : 0), y = row * bh, L = lig - 6 + r() * 12;
    g.fillStyle = hsl(hue + r() * 6 - 3, sat, r() < 0.08 ? L - 12 : L); g.fillRect(x + 3, y + 3, bw - 6, bh - 6);
    g.fillStyle = hsl(hue, sat, L + 8, 0.35); g.fillRect(x + 3, y + 3, bw - 6, 4);
  }
  return c;
}
/** cobblestones (rounded setts) */
export function cobble(seed = 2) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#4a4440'; g.fillRect(0, 0, 512, 512);
  const n = 12, s = 512 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = i * s + (j % 2 ? s / 2 : 0) + r() * 3, y = j * s + r() * 3, L = 52 + r() * 12;
    g.fillStyle = hsl(28 + r() * 10, 10, L); g.beginPath(); g.roundRect(x + 3, y + 3, s - 6, s - 6, 10); g.fill();
    g.fillStyle = hsl(30, 10, L + 10, 0.5); g.beginPath(); g.ellipse(x + s * 0.4, y + s * 0.35, s * 0.22, s * 0.12, -0.3, 0, 7); g.fill();
  }
  return c;
}
/** riveted steel plates (tank wall). One tile = one plate course. */
export function steel(seed = 3, base = [205, 8, 58]) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = hsl(...base); g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 30; k++) { g.fillStyle = hsl(base[0], base[1], base[2] - 6 + r() * 12, 0.25); g.fillRect(r() * 512, r() * 512, 40 + r() * 120, 6 + r() * 20); }
  // plate seams
  g.fillStyle = hsl(base[0], base[1], base[2] - 26); g.fillRect(0, 0, 512, 6); g.fillRect(0, 254, 512, 5); g.fillRect(0, 0, 6, 256); g.fillRect(256, 256, 6, 256);
  // rivet rows along seams
  const riv = (x, y) => { g.fillStyle = hsl(base[0], base[1], base[2] - 30); g.beginPath(); g.arc(x, y + 1.5, 6, 0, 7); g.fill(); g.fillStyle = hsl(base[0], base[1], base[2] + 18); g.beginPath(); g.arc(x - 1.5, y - 1.5, 3.5, 0, 7); g.fill(); };
  for (let x = 10; x < 512; x += 24) { riv(x, 16); riv(x, 244); riv(x, 270); riv(x, 500); }
  for (let y = 30; y < 256; y += 24) { riv(18, y); }
  for (let y = 284; y < 512; y += 24) { riv(268, y); }
  // light rust stains
  for (let k = 0; k < 14; k++) { const x = r() * 512, y = r() * 512; const gr = g.createLinearGradient(x, y, x, y + 80); gr.addColorStop(0, 'rgba(140,80,40,.35)'); gr.addColorStop(1, 'rgba(140,80,40,0)'); g.fillStyle = gr; g.fillRect(x, y, 5 + r() * 6, 80); }
  return c;
}
/** glossy molasses: deep brown with lighter swirling highlight bands */
export function molasses(seed = 4, base = '#4a220c') {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 26; k++) {
    g.strokeStyle = k % 3 ? 'rgba(120,60,22,.55)' : 'rgba(190,110,50,.5)'; g.lineWidth = 4 + r() * 10; g.lineCap = 'round';
    const y = r() * 512, x = r() * 512, l = 80 + r() * 200; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + l * 0.3, y - 20 + r() * 40, x + l * 0.6, y - 20 + r() * 40, x + l, y + r() * 30 - 15); g.stroke();
  }
  for (let k = 0; k < 8; k++) { g.strokeStyle = 'rgba(255,215,160,.45)'; g.lineWidth = 3; g.beginPath(); const x = r() * 512, y = r() * 512; g.moveTo(x, y); g.quadraticCurveTo(x + 40, y - 8, x + 90, y); g.stroke(); }
  return c;
}
/** harbor water: flat blue with lighter wave dashes */
export function water(seed = 5) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#3d6f9a'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 70; k++) { g.strokeStyle = k % 2 ? 'rgba(160,205,235,.55)' : 'rgba(40,80,120,.5)'; g.lineWidth = 3 + r() * 3; g.lineCap = 'round'; const x = r() * 512, y = r() * 512, l = 20 + r() * 50;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
  return c;
}
/** wooden clapboard siding */
export function clapboard(seed = 6, hue = 40, sat = 30, lig = 70) {
  const [c, g] = cv(512, 512), r = rng(seed), n = 16, h = 512 / n;
  for (let i = 0; i < n; i++) { const L = lig - 3 + r() * 6; g.fillStyle = hsl(hue, sat, L); g.fillRect(0, i * h, 512, h); g.fillStyle = hsl(hue, sat, L - 22); g.fillRect(0, i * h + h - 4, 512, 4); g.fillStyle = hsl(hue, sat, L + 8, 0.6); g.fillRect(0, i * h, 512, 3); }
  return c;
}
/** snowy ground patch / roof snow */
export function snow(seed = 7) {
  const [c, g] = cv(256, 256), r = rng(seed);
  g.fillStyle = '#eef3f8'; g.fillRect(0, 0, 256, 256);
  for (let k = 0; k < 60; k++) { g.fillStyle = 'rgba(180,200,225,.35)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 16, 2 + r() * 5, 0, 0, 7); g.fill(); }
  return c;
}
/** dirty yard ground (frozen mud + gravel) */
export function yard(seed = 8) {
  const [c, g] = cv(512, 512), r = rng(seed);
  g.fillStyle = '#8a7a62'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 500; k++) { g.fillStyle = hsl(30 + r() * 10, 14, 50 + r() * 14, 0.4); g.beginPath(); g.ellipse(r() * 512, r() * 512, 1 + r() * 4, 1 + r() * 3, 0, 0, 7); g.fill(); }
  for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(240,245,250,.5)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 20 + r() * 40, 8 + r() * 16, r(), 0, 7); g.fill(); }
  return c;
}
/** painted sign with text (diegetic) */
export function sign(lines, { bg = '#f2e6c8', fg = '#3a2418', w = 1024, h = 256, font = 'bold 120px Georgia, serif' } = {}) {
  const [c, g] = cv(w, h); g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = fg; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font;
  lines.forEach((t, i) => g.fillText(t, w / 2, h * (i + 0.5) / lines.length + 6));
  return c;
}
/** window grid for brick buildings (lit/unlit variants drawn as separate meshes) */
export function cornice(seed = 9) {
  const [c, g] = cv(256, 64); g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#b8a88a';
  for (let x = 4; x < 256; x += 24) g.fillRect(x, 34, 12, 22); g.fillRect(0, 0, 256, 8); return c;
}
