// new-character-face.js: the main character's own face (same eyes, thick brows and mouths as in our Shorts) with the long-form finish: eye highlights, lash weight, soft lid crease.
// Unit: head half width = 45.8. x = right on screen, y = down, 0,0 = middle of the head. Drawn on a canvas that the 3D head wears.
export const INK = '#120d18';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const line = (g, x0, y0, x1, y1, w) => { g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
const ell = (g, x, y, rx, ry, a = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), a, 0, 7); };
export const FACES = {
  neutral: { eye: 'lid', brow: [0, 0], mouth: 'dash' }, calm: { eye: 'open', brow: [-1, 0], mouth: 'dash' }, stern: { eye: 'lidV', brow: [5, -3], mouth: 'frown' }, focused: { eye: 'lidV', brow: [5, -2], mouth: 'dash' }, glare: { eye: 'slitV', brow: [8, -5], mouth: 'frown' },
  angry: { eye: 'lidV', brow: [8, -4], mouth: 'grid' }, yell: { eye: 'lidV', brow: [9, -5], mouth: 'yell' }, strain: { eye: 'squeeze', brow: [6, -3], mouth: 'gridBig', fx: 'sweat' }, pained: { eye: 'squeeze', brow: [5, -2], mouth: 'grid' }, grit: { eye: 'slitV', brow: [8, -4], mouth: 'gridBig', fx: 'sweat' },
  shock: { eye: 'O', brow: [-8, -6], mouth: 'O' }, panic: { eye: 'pin', brow: [-8, 5], mouth: 'O', fx: 'sweat' }, horror: { eye: 'pin', brow: [-9, 5], mouth: 'gasp' }, scared: { eye: 'O', brow: [-7, 5], mouth: 'wave' }, nervous: { eye: 'O', brow: [-4, 3], mouth: 'wave', fx: 'sweat' }, startled: { eye: 'O', brow: [-9, -8], mouth: 'gasp' }, amazed: { eye: 'O', brow: [-8, -7], mouth: 'open' },
  smile: { eye: 'open', brow: [-3, -2], mouth: 'smile' }, happy: { eye: 'happy', brow: [-4, -3], mouth: 'open' }, laugh: { eye: 'happy', brow: [-5, -4], mouth: 'laugh' }, relief: { eye: 'happy', brow: [-3, 2], mouth: 'smileWide' }, smirk: { eye: 'lid', brow: [[0, 0], [-5, -4]], mouth: 'smirk' }, hopeful: { eye: 'open', brow: [-7, -4], mouth: 'smile' },
  worried: { eye: 'lidA', brow: [-6, 4], mouth: 'frown' }, sad: { eye: 'lidA', brow: [-8, 6], mouth: 'frown' }, despair: { eye: 'lidA', brow: [-8, 6], mouth: 'wave' }, sob: { eye: 'teary', brow: [-8, 6], mouth: 'cry', fx: 'tears' }, pleading: { eye: 'teary', brow: [-8, 6], mouth: 'pout' }, weary: { eye: 'lidA', brow: [-4, 4], mouth: 'frown' }, exhausted: { eye: 'tired', brow: [-3, 4], mouth: 'pant', fx: 'sweat' },
  dazed: { eye: 'spiral', brow: [-4, 3], mouth: 'wave' }, asleep: { eye: 'closed', brow: [0, 0], mouth: 'dash' }, dead: { eye: 'closed', brow: [0, 0], mouth: 'o' }, curious: { eye: 'open', brow: [[-1, 1], [-6, -4]], mouth: 'o' }, doubt: { eye: 'lid', brow: [[3, 1], [-7, -5]], mouth: 'dash' }, squint: { eye: 'slit', brow: [3, -1], mouth: 'dash' },
};
const MOUTH_Y = 21, EYE_X = 13.5, EYE_Y = 5;
let ST = {};
function shine(g, px, py, rx, ry) { g.fillStyle = `rgba(${ST.iris || '150,130,215'},${ST.iris ? 0.95 : 0.55})`; ell(g, px, py + ry * 0.55, rx * 0.62, ry * 0.26); g.fill(); g.fillStyle = '#fff'; ell(g, px - rx * 0.34, py - ry * 0.36, rx * 0.34, ry * 0.26); g.fill(); ell(g, px + rx * 0.36, py + ry * 0.12, rx * 0.15, ry * 0.12); g.fill(); g.fillStyle = INK; }
function eye(g, type, x, y, q, o) { // q = +1: right eye on screen
  const [lx, ly] = o.look, k = INK; g.strokeStyle = g.fillStyle = k;
  if (o.blink > 0.45 && !['happy', 'squeeze', 'closed', 'spiral'].includes(type)) type = 'closed';
  const lid = (dyIn, dyOut, ry, drop = 0) => { const xi = x - q * 9.6, xo = x + q * 9.8, yi = y + dyIn, yo = y + dyOut, px = x + lx * 3.2, py = y + (dyIn + dyOut) / 2 + 3.6 + drop + ly * 1.2;
    g.save(); g.beginPath(); g.moveTo(xi - q * 6, yi - (yo - yi) * 0.3); g.lineTo(xo + q * 6, yo + (yo - yi) * 0.3); g.lineTo(xo + q * 6, y + 30); g.lineTo(xi - q * 6, y + 30); g.closePath(); g.clip(); if (ST.sclera) { g.fillStyle = '#fff'; ell(g, x + q * 0.4, py - 0.4, 9.4, ry * 0.98); g.fill(); g.fillStyle = k; } ell(g, px, py, 5.0, ry); g.fill(); if (ry > 4) shine(g, px, py + 0.9, 5.0, ry); g.restore();
    const mx = (xi + xo) / 2, my = (yi + yo) / 2, tx = q * 1.4; g.lineJoin = 'round'; g.beginPath(); g.moveTo(xi, yi - 0.6); g.quadraticCurveTo(mx, my - 3.1, xo + tx, yo - 1.4); g.lineTo(xo + tx * 0.6, yo + 1.7); g.quadraticCurveTo(mx, my + 0.6, xi, yi + 0.9); g.closePath(); g.fill(); g.lineWidth = 1; g.stroke();
    g.strokeStyle = 'rgba(74,61,99,.55)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(xi + q * 3, yi - 3.6); g.quadraticCurveTo(mx, my - 6.0, xo - q * 1, yo - 4.4); g.stroke(); g.strokeStyle = k; };
  const ring = (r, pr, lw = 2.5, hl = true) => { ell(g, x, y + 1, r, r * 1.04); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = lw; g.stroke(); const m = r - pr - 2.6, px = x + clamp(lx, -1, 1) * m, py = y + 1 + clamp(ly, -1, 1) * m; g.fillStyle = k; ell(g, px, py, pr, pr * 1.06); g.fill(); if (hl && pr > 2.6) { g.fillStyle = '#fff'; ell(g, px - pr * 0.3, py - pr * 0.35, pr * 0.32, pr * 0.32); g.fill(); g.fillStyle = k; } };
  switch (type) {
    case 'open': { const px = x + lx * 2.6, py = y + 2 + ly * 1.6; if (ST.sclera) { g.fillStyle = '#fff'; ell(g, x, y + 1.8, 9.2, 8.0); g.fill(); g.fillStyle = k; } ell(g, px, py, 5.6, 7.6); g.fill(); shine(g, px, py, 5.6, 7.6); g.beginPath(); g.moveTo(x - q * 8.6, y - 4.2); g.quadraticCurveTo(x, y - 9.6, x + q * 10.4, y - 4.6); g.lineTo(x + q * 10.0, y - 2.2); g.quadraticCurveTo(x, y - 6.6, x - q * 8.6, y - 2.9); g.closePath(); g.fill(); break; }
    case 'lid': lid(0, 0, 6.8); break;
    case 'lidV': lid(2.4, -2.0, 6.6, 0.4); break;
    case 'lidA': lid(-2.2, 2.4, 6.4, 0.4); break;
    case 'slit': lid(0, 0, 3.4, -0.6); break;
    case 'slitV': lid(2.0, -1.4, 3.8, -0.4); break;
    case 'tired': lid(-1, 1.4, 4.6, -0.2); g.globalAlpha *= 0.75; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 6, y + 9.5); g.quadraticCurveTo(x, y + 12.5, x + 6, y + 9.5); g.stroke(); g.globalAlpha /= 0.75; break;
    case 'O': y += 1; ring(11.4, 4.2); break;
    case 'pin': y += 1; ring(12.4, 1.9, 2.6, false); break;
    case 'closed': g.lineWidth = 2.7; g.beginPath(); g.moveTo(x - 9, y + 1.6); g.quadraticCurveTo(x, y + 4.2, x + 9, y + 1.6); g.stroke(); break;
    case 'happy': g.lineWidth = 2.9; g.beginPath(); g.moveTo(x - 9, y + 4.5); g.bezierCurveTo(x - 6, y - 4, x + 6, y - 4, x + 9, y + 4.5); g.stroke(); break;
    case 'squeeze': g.lineWidth = 2.9; g.beginPath(); g.moveTo(x + q * 7, y - 4); g.lineTo(x - q * 6, y + 1.5); g.lineTo(x + q * 7, y + 7); g.stroke(); break;
    case 'spiral': g.lineWidth = 1.9; g.beginPath(); for (let i = 0; i <= 44; i++) { const a = i * 0.36 * q + o.t * 0.25 * q, r = 0.6 + i * 0.235, X = x + Math.cos(a) * r, Y = y + 1 + Math.sin(a) * r; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); break;
    case 'teary': ring(11.4, 6.2, 2.5, false); g.fillStyle = '#fff'; ell(g, x - 2.4 + lx, y - 1.6, 2.3, 2.5); g.fill(); ell(g, x + 2.4 + lx, y + 3.4, 1.3, 1.3); g.fill(); g.save(); ell(g, x, y + 1, 10.2, 10.4); g.clip(); g.fillStyle = 'rgba(120,205,250,.85)'; ell(g, x, y + 12.5, 11, 5.2 + Math.sin(o.t * 0.5) * 0.5); g.fill(); g.restore(); g.fillStyle = k; break;
  }
}
function brow(g, x, y, q, inner, outer) { const xi = x - q * 8.2, xo = x + q * 11.4, yi = y + inner * 0.8, yo = y + outer * 0.8, mx = (xi + xo) / 2, my = (yi + yo) / 2 - 2.6; g.fillStyle = ST.brow || INK; g.strokeStyle = INK; g.lineWidth = ST.brow ? 1.5 : 0.9; const K = ST.browK || 1; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(xi, yi - 2.3 * K); g.quadraticCurveTo(mx, my - 4.0 * K, xo, yo - 1.0); g.lineTo(xo + q * 0.4, yo + 0.9); g.quadraticCurveTo(mx, my + 2.8 * K, xi, yi + 2.6 * K); g.closePath(); if (ST.brow) { g.stroke(); g.fill(); } else { g.fill(); g.stroke(); } }
const TONGUE = '#c8384a', INNER = '#2a0610';
function mouth(g, type, y, o) { const k = INK; g.strokeStyle = g.fillStyle = k; g.lineWidth = 2.6;
  const shape = (path, tongue, teeth) => { g.beginPath(); path(); g.closePath(); g.fillStyle = k; g.fill(); g.lineWidth = 2.5; g.stroke(); g.save(); g.beginPath(); path(); g.closePath(); g.clip(); g.fillStyle = INNER; g.fill(); if (tongue) { g.fillStyle = TONGUE; ell(g, ...tongue); g.fill(); } if (teeth) { g.fillStyle = '#fff'; g.beginPath(); g.rect(...teeth); g.fill(); g.strokeStyle = k; line(g, teeth[0], teeth[1] + teeth[3], teeth[0] + teeth[2], teeth[1] + teeth[3], 1.4); } g.restore(); g.fillStyle = g.strokeStyle = k; };
  const grid = (w, h, nx, ny) => { const j = Math.sin(o.t * 2.6) * 0.4 * (o.tremble || 0); g.beginPath(); g.roundRect(-w / 2 + j, y - h / 2, w, h, 3.4); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2.7; g.stroke(); for (let i = 1; i < nx; i++) line(g, -w / 2 + j + w * i / nx, y - h / 2, -w / 2 + j + w * i / nx, y + h / 2, 1.7); for (let i = 1; i < ny; i++) line(g, -w / 2 + j, y - h / 2 + h * i / ny, w / 2 + j, y - h / 2 + h * i / ny, 1.7); };
  switch (type) {
    case 'dash': g.beginPath(); g.moveTo(-5.4, y + 0.8); g.quadraticCurveTo(0, y - 2.6, 5.8, y - 0.2); g.quadraticCurveTo(0, y + 2.8, -5.4, y + 0.8); g.fill(); g.lineWidth = 1; g.stroke(); g.strokeStyle = 'rgba(74,61,99,.6)'; line(g, -2.4, y + 5.4, 2.6, y + 5.2, 1.1); break;
    case 'frown': g.beginPath(); g.moveTo(-6, y + 2.4); g.quadraticCurveTo(0, y - 4.6, 6, y + 2.4); g.stroke(); break;
    case 'smile': g.beginPath(); g.moveTo(-8, y - 2); g.quadraticCurveTo(0, y + 6, 8, y - 2); g.stroke(); break;
    case 'smirk': g.beginPath(); g.moveTo(-8, y - 1.6); g.quadraticCurveTo(0, y + 5.4, 9.5, y - 3.6); g.quadraticCurveTo(2, y + 9, -8, y - 1.6); g.fill(); g.lineWidth = 1.7; g.stroke(); break;
    case 'smileWide': g.beginPath(); g.moveTo(-14, y - 3.5); g.quadraticCurveTo(0, y + 10, 14, y - 3.5); g.stroke(); break;
    case 'o': ell(g, 0, y, 3.6, 4.4); g.fill(); break;
    case 'O': shape(() => { g.moveTo(9.5, y + 1); g.bezierCurveTo(9.5, y + 14, -9.5, y + 14, -9.5, y + 1); g.bezierCurveTo(-9.5, y - 10, 9.5, y - 10, 9.5, y + 1); }, [0, y + 11, 7, 5]); break;
    case 'gasp': shape(() => { g.moveTo(8, y + 2); g.bezierCurveTo(8.6, y + 19, -8.6, y + 19, -8, y + 2); g.bezierCurveTo(-8, y - 9, 8, y - 9, 8, y + 2); }, [0, y + 15, 6, 5]); break;
    case 'open': shape(() => { g.moveTo(-13, y - 5); g.quadraticCurveTo(0, y - 2, 13, y - 5); g.bezierCurveTo(12, y + 14, -12, y + 14, -13, y - 5); }, [0, y + 11, 8, 6], [-14, y - 7, 28, 6]); break;
    case 'laugh': shape(() => { g.moveTo(-16, y - 6); g.quadraticCurveTo(0, y - 3, 16, y - 6); g.bezierCurveTo(15, y + 19, -15, y + 19, -16, y - 6); }, [0, y + 14, 10, 7], [-17, y - 8, 34, 7]); break;
    case 'grid': grid(23, 13.5, 4, 2); break;
    case 'gridBig': grid(32, 17, 6, 2); break;
    case 'yell': shape(() => { g.moveTo(-11, y - 7); g.quadraticCurveTo(0, y - 10, 11, y - 7); g.quadraticCurveTo(17, y + 4, 14, y + 12); g.quadraticCurveTo(0, y + 8.5, -14, y + 12); g.quadraticCurveTo(-17, y + 4, -11, y - 7); }, [0, y + 11, 9, 5], [-17, y - 11, 34, 6.5]); break;
    case 'cry': shape(() => { g.moveTo(-10, y + 9); g.bezierCurveTo(-13, y - 9, 13, y - 9, 10, y + 9); g.bezierCurveTo(6, y + 5, 3, y + 11, 0, y + 7.5); g.bezierCurveTo(-3, y + 11, -6, y + 5, -10, y + 9); }, [0, y + 8, 6, 4.4]); break;
    case 'wave': g.beginPath(); g.moveTo(-10, y + 1); for (let i = 1; i <= 20; i++) g.lineTo(-10 + i, y + 1 + Math.sin(i * 0.66 + (o.tremble ? o.t * 1.4 : 0)) * 2.5); g.stroke(); break;
    case 'pout': g.beginPath(); g.moveTo(-6, y + 2); g.quadraticCurveTo(0, y - 5, 6, y + 2); g.stroke(); line(g, -2.4, y + 5.6, 2.4, y + 5.6, 2); break;
    case 'pant': shape(() => { g.moveTo(-9, y - 4); g.quadraticCurveTo(0, y - 7, 9, y - 4); g.bezierCurveTo(10, y + 9, -10, y + 9, -9, y - 4); }, [0, y + 6, 6, 4]); break;
    case 'v1': ell(g, 0, y, 5.2, 2.9); g.fill(); break;
    case 'v2': g.beginPath(); g.roundRect(-9.5, y - 3.6, 19, 7.6, 3.8); g.fill(); break;
    case 'v3': shape(() => { g.moveTo(8, y); g.bezierCurveTo(8, y + 9.5, -8, y + 9.5, -8, y); g.bezierCurveTo(-8, y - 6.5, 8, y - 6.5, 8, y); }, [0, y + 8, 6, 4]); break;
    case 'v4': ell(g, 0, y, 4.6, 5.4); g.fill(); break;
    case 'v5': shape(() => { g.moveTo(-11, y - 3.5); g.quadraticCurveTo(0, y - 5.5, 11, y - 3.5); g.bezierCurveTo(11, y + 7, -11, y + 7, -11, y - 3.5); }, null, [-13, y - 7, 26, 6]); break;
  }
}
export const TALK = { neutral: ['dash', 'v1', 'v2', 'v3', 'v4', 'v5'], mad: ['grid', 'v5', 'yell', 'yell', 'O', 'v5'] };
/** Draws the face. c: { expr, look:[-1..1,-1..1], blink 0..1, talk 0..5, mouth, t }, far: 0..1 how much the far eye is hidden (side view), side: which eye is far (+1 screen right) */
export function drawFace(g, c, far = 0, side = 1) {
  const F = typeof c.expr === 'object' ? c.expr : FACES[c.expr] || FACES.neutral, o = { look: c.look || [0, 0], blink: c.blink || 0, t: c.t || 0, tremble: /panic|scared|horror|grit|strain|nervous|despair/.test(c.expr) ? 1 : 0 };
  const E = Array.isArray(F.eye) ? F.eye : [F.eye, F.eye], B = Array.isArray(F.brow[0]) ? F.brow : [F.brow, F.brow]; g.save(); g.lineCap = g.lineJoin = 'round'; ST = c.st || {}; if (ST.scar && far < 0.5) { g.strokeStyle = ST.scar; line(g, -21, -14, -11, 13, 2.2); line(g, -20.5, -4, -15.5, -6.4, 1.6); }
  if (c.blush) for (const q of [-1, 1]) { g.fillStyle = `rgba(255,96,110,${0.36 * c.blush})`; ell(g, q * 23, EYE_Y + 13, 7.5, 4.4); g.fill(); }
  for (const q of [-1, 1]) { const i = q < 0 ? 0 : 1; if (q === side && far > 0.5) continue; const big = ['O', 'pin', 'teary'].includes(E[i]) ? 4.5 : E[i] === 'open' ? 3.6 : 0; brow(g, q * EYE_X, EYE_Y - 9.8 - big - (c.browUp || 0), q, B[i][0], B[i][1]); eye(g, E[i], q * EYE_X, EYE_Y, q, o); }
  let m = F.mouth; if (c.talk) m = (/angry|yell|glare|stern|strain|grit/.test(c.expr) ? TALK.mad : TALK.neutral)[clamp(Math.round(c.talk), 0, 5)]; if (c.mouth) m = c.mouth; mouth(g, m, MOUTH_Y, o);
  const drop = (x, y, s) => { g.fillStyle = '#9fdcff'; g.strokeStyle = '#2b5f94'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(x, y - 6 * s); g.bezierCurveTo(x + 4.4 * s, y - 0.4 * s, x + 3.4 * s, y + 4 * s, x, y + 4 * s); g.bezierCurveTo(x - 3.4 * s, y + 4 * s, x - 4.4 * s, y - 0.4 * s, x, y - 6 * s); g.fill(); g.stroke(); g.fillStyle = '#fff'; ell(g, x - 1.1 * s, y + 0.8 * s, 0.9 * s, 1.2 * s); g.fill(); };
  if (F.fx === 'sweat' || c.sweat) { const s = (o.t * 0.5) % 18; drop(-31, -12 + s * 0.5, 0.9); drop(30, -20 + ((s + 9) % 18) * 0.6, 1.1); drop(35, 2 + ((s + 4) % 18) * 0.4, 0.75); }
  if (F.fx === 'tears') for (const q of [-1, 1]) { const x = q * (EYE_X + 3), y = 16, w = Math.sin(o.t * 0.6); g.fillStyle = '#8fd4fb'; g.strokeStyle = '#2b5f94'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x - 4, y); g.bezierCurveTo(x - 5 + w, y + 10, x + q * 3 - 5, y + 18, x + q * 4 - 4, y + 25); g.lineTo(x + q * 4 + 5, y + 25); g.bezierCurveTo(x + q * 3 + 5, y + 18, x + 5 - w, y + 10, x + 4, y); g.fill(); g.stroke(); }
  g.restore();
}
