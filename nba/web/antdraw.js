
// ================= giant ant drawings (design units: wide card 1300 x 1000, ground y = 975, centre x = 650) =================
// o: { view: 'side'|'front'|'back'|'top', ph (gait 0..1), sp (stride 0..1.4), mand (0..1), ant (antenna wiggle phase), look (-1..1 head pitch),
//      sag (0..1 struggling body), trem (tremble phase), stress (0..1), cut (0..1 cutaway), shell (shell px), thick (leg thickness), carry, tint }
const A_INK = '#0e090b';
const antFill = (g, x0, y0, x1, y1, o) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, o.light || '#4a3934'); gr.addColorStop(0.55, o.mid || '#241a19'); gr.addColorStop(1, o.dark || '#0f0a0a'); return gr; };
const aEll = (g, x, y, rx, ry, rot, fill, lw = 9) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = A_INK; g.stroke(); } };
const gloss = (g, x, y, rx, ry, rot, a = 0.5) => { g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = `rgba(255,244,236,${a})`; g.lineCap = 'round'; g.lineWidth = Math.max(4, ry * 0.12);
  g.beginPath(); g.ellipse(0, 0, rx * 0.72, ry * 0.62, 0, Math.PI * 1.12, Math.PI * 1.55); g.stroke(); g.lineWidth = Math.max(3, ry * 0.07); g.beginPath(); g.arc(-rx * 0.08, -ry * 0.52, Math.max(3, ry * 0.06), 0, 7); g.fillStyle = `rgba(255,250,245,${a})`; g.fill(); g.restore(); };
const seg = (g, a, b, w, col) => { g.lineCap = 'round'; g.strokeStyle = A_INK; g.lineWidth = w + 9; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
const legPath = (g, pts, ws, col) => { for (let i = 0; i < pts.length - 1; i++) seg(g, pts[i], pts[i + 1], ws[i], col); for (let i = 1; i < pts.length - 1; i++) { g.beginPath(); g.arc(pts[i][0], pts[i][1], ws[i] * 0.62, 0, 7); g.fillStyle = col; g.fill(); } };
const aik = (h, f, l1, l2, up = 1) => { const dx = f[0] - h[0], dy = f[1] - h[1]; let d = Math.hypot(dx, dy); const dm = Math.min(d, l1 + l2 - 1); const a = (l1 * l1 - l2 * l2 + dm * dm) / (2 * dm), hh = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const ux = dx / d, uy = dy / d; let nx = -uy, ny = ux; if (ny * up > 0) { nx = -nx; ny = -ny; } return [h[0] + ux * a + nx * hh, h[1] + uy * a + ny * hh]; };
const glow = (g, x, y, r, a) => { const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,60,40,${0.9 * a})`); gr.addColorStop(0.45, `rgba(255,90,40,${0.45 * a})`); gr.addColorStop(1, 'rgba(255,90,40,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
const gaitFoot = (ph, sp) => { const u = ((ph % 1) + 1) % 1; if (u < 0.62) return [sp * (0.5 - u / 0.62), 0]; const v = (u - 0.62) / 0.38; return [sp * (-0.5 + v), Math.sin(v * Math.PI)]; };

const carryDraw = (g, kind, x, y, o) => { // anchor = mandible tip
  g.save(); g.lineJoin = 'round'; g.lineWidth = 9; g.strokeStyle = A_INK;
  if (kind === 'container') { const x0 = x - 40, y0 = y - 220, w = 560, h = 250; g.fillStyle = '#c8402e'; g.fillRect(x0, y0, w, h); g.strokeRect(x0, y0, w, h); g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 6; for (let k = 1; k < 16; k++) { g.beginPath(); g.moveTo(x0 + k * w / 16, y0 + 10); g.lineTo(x0 + k * w / 16, y0 + h - 10); g.stroke(); }
    g.fillStyle = '#f4f1ea'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('CARGO', x0 + w / 2, y0 + h / 2 + 22); }
  else if (kind === 'beam') { const x0 = x - 520, y0 = y - 70; g.fillStyle = '#8e96a2'; g.fillRect(x0, y0, 720, 70); g.strokeRect(x0, y0, 720, 70); g.fillStyle = '#6e7682'; g.fillRect(x0, y0 + 26, 720, 18); g.fillStyle = '#b8c0ca'; g.fillRect(x0 + 8, y0 + 6, 704, 8); }
  else if (kind === 'crate') { const x0 = x - 10, y0 = 975 - 260; g.fillStyle = '#b88848'; g.fillRect(x0, y0, 280, 260); g.strokeRect(x0, y0, 280, 260); g.strokeStyle = '#7a5428'; g.lineWidth = 12; for (const k of [0.33, 0.66]) { g.beginPath(); g.moveTo(x0 + 8, y0 + k * 260); g.lineTo(x0 + 272, y0 + k * 260); g.stroke(); } g.beginPath(); g.moveTo(x0 + 10, y0 + 10); g.lineTo(x0 + 270, y0 + 250); g.stroke(); }
  else if (kind === 'door') { const x0 = x - 20, y0 = y - 200; g.fillStyle = '#2e5ea8'; g.beginPath(); g.moveTo(x0, y0 + 60); g.lineTo(x0 + 60, y0); g.lineTo(x0 + 250, y0); g.lineTo(x0 + 250, y0 + 300); g.lineTo(x0, y0 + 300); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#bcd8ee'; g.beginPath(); g.moveTo(x0 + 30, y0 + 70); g.lineTo(x0 + 72, y0 + 22); g.lineTo(x0 + 228, y0 + 22); g.lineTo(x0 + 228, y0 + 120); g.lineTo(x0 + 30, y0 + 120); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c8ccd6'; g.fillRect(x0 + 190, y0 + 160, 40, 14); }
  else if (kind === 'leaf') { g.save(); g.translate(x - 60, y - 40); g.rotate(-0.9); g.fillStyle = '#5aa83a'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(120, -190, 420, -170, 520, 0); g.bezierCurveTo(420, 170, 120, 190, 0, 0); g.fill(); g.stroke();
    g.strokeStyle = '#3c7a26'; g.lineWidth = 7; g.beginPath(); g.moveTo(0, 0); g.lineTo(500, 0); g.stroke(); for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(k * 80, 0); g.lineTo(k * 80 + 50, -60 + (k % 2) * 0); g.moveTo(k * 80, 0); g.lineTo(k * 80 + 50, 60); g.stroke(); } g.restore(); }
  else if (kind === 'bug') { g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(x + 90, y - 10, 120, 70, 0.3, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#3a2210'; g.lineWidth = 6; g.beginPath(); g.moveTo(x - 10, y - 20); g.lineTo(x + 200, y + 40); g.stroke(); g.fillStyle = 'rgba(255,230,200,.4)'; g.beginPath(); g.ellipse(x + 60, y - 40, 50, 16, 0.3, 0, 7); g.fill(); }
  else if (kind === 'branch') { g.strokeStyle = A_INK; g.lineWidth = 34; g.beginPath(); g.moveTo(x - 300, y - 60); g.lineTo(x + 240, y + 40); g.stroke(); g.strokeStyle = '#7a5434'; g.lineWidth = 22; g.stroke();
    for (const [a, b] of [[-180, -1], [-40, 1], [100, -1]]) { g.fillStyle = '#4f8a3a'; g.beginPath(); g.ellipse(x + a, y - 60 + b * 50, 70, 34, b * 0.6, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); } }
  else if (kind === 'scrap') { g.fillStyle = '#f2c84a'; g.beginPath(); g.moveTo(x - 10, y - 40); g.lineTo(x + 230, y - 90); g.lineTo(x + 120, y + 90); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#d8402a'; for (const [a, b] of [[60, -30], [130, -50], [110, 20]]) { g.beginPath(); g.arc(x + a, y + b, 20, 0, 7); g.fill(); } g.strokeStyle = '#c89a4a'; g.lineWidth = 24; g.beginPath(); g.moveTo(x + 232, y - 88); g.lineTo(x + 124, y + 88); g.stroke(); }
  else if (kind === 'dirt') { g.fillStyle = '#6a4a30'; g.beginPath(); g.ellipse(x + 60, y - 30, 110, 80, 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a6440'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(x + 20 + (k * 37) % 90, y - 60 + (k * 23) % 60, 12, 0, 7); g.fill(); } }
  else if (kind === 'lid') { g.fillStyle = '#5a6068'; g.beginPath(); g.ellipse(x + 80, y - 40, 150, 50, -0.4, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#7a828c'; g.beginPath(); g.ellipse(x + 80, y - 50, 100, 30, -0.4, 0, 7); g.fill(); }
  g.restore(); };

export const drawAnt = (p, o = {}) => { const g = p.g || p; g.save(); g.lineJoin = 'round'; g.lineCap = 'round';
  const view = o.view || 'side', ph = o.ph || 0, sp = o.sp ?? 0.8, mand = o.mand || 0, wig = o.ant || 0, sag = o.sag || 0, th = o.thick || 1, tr = o.trem || 0, st = o.stress || 0;
  const L1 = '#3a2c28', LD = '#140e0e';
  if (o.flipX) { g.translate(1300, 0); g.scale(-1, 1); }
  if (view === 'side') {
    const yb = 700 + sag * 150, jit = (k) => sag > 0 ? Math.sin(tr * 9 + k * 2.3) * 6 * sag : 0;
    const look = (o.look || 0) * 0.25;
    const hips = [[640, yb + 22], [705, yb + 16], [768, yb + 22]];
    const rest = [[440 - sag * 110, 0], [690, 0], [935 + sag * 90, 0]];
    const legs = (far) => { const col = far ? LD : '#2a1f1d'; for (let i = 0; i < 3; i++) { const setA = (i === 1) === far; const [dx, lift] = gaitFoot(ph + (setA ? 0 : 0.5), 150 * sp);
      const fx = rest[i][0] + dx + (far ? 34 : 0), fy = (far ? 962 : 975) - lift * 46; const h = [hips[i][0] + (far ? 14 : 0), hips[i][1] - (far ? 8 : 0)];
      const fem = (i === 2 ? 230 : 205) * (1 + sag * 0.08), tib = (i === 2 ? 245 : 225); const k = aik(h, [fx - (i === 0 ? 30 : i === 2 ? -24 : 0), fy - 30], fem, tib - 30, 1);
      const kk = [k[0] + jit(i), k[1] + jit(i + 3)]; legPath(g, [h, kk, [fx - (i === 0 ? 30 : i === 2 ? -24 : 0), fy - 30], [fx + (i === 2 ? -18 : 22), fy]], [32 * th, 23 * th, 13 * th], col);
      if (!far && st > 0) { glow(g, kk[0], kk[1], 70 + 30 * st, st); glow(g, h[0], h[1], 55, st * 0.8); } } };
    const antenna = (far) => { const b = [972 + (far ? -8 : 0), yb - 150 + look * 120], a1 = -1.2 + 0.12 * Math.sin(wig + (far ? 1.4 : 0)) - look * 0.4, e = [b[0] + Math.cos(a1) * 175, b[1] + Math.sin(a1) * 175];
      let a2 = 0.32 + 0.22 * Math.sin(wig * 1.3 + (far ? 2.2 : 0.4)) + look * 0.3; const tp_ = o.tap || 0; const a1b = a1 + (-0.15 + 0.08 * Math.sin(wig * 2 + (far ? 1 : 0)) - a1) * tp_; a2 = a2 + (1.25 + 0.12 * Math.sin(wig * 2.6 + (far ? 2 : 0)) - a2) * tp_;
      const e2 = [b[0] + Math.cos(a1b) * 175, b[1] + Math.sin(a1b) * 175], t = [e2[0] + Math.cos(a2) * 200, e2[1] + Math.sin(a2) * 200]; e[0] = e2[0]; e[1] = e2[1];
      legPath(g, [b, e, t], [13, 10], far ? LD : '#2a1f1d'); aEll(g, t[0] - Math.cos(a2) * 14, t[1] - Math.sin(a2) * 14, 24, 14, a2, far ? LD : '#2a1f1d', 7); };
    if (o.carry === 'container' || o.carry === 'beam') g.translate(-300, 0); if (o.carry === 'leaf') carryDraw(g, o.carry, 1060, yb - 60 + look * 80, o);
    legs(true); antenna(true);
    // body
    const cut = o.cut || 0, shell = o.shell || 10;
    const part = (x, y, rx, ry, rot, k) => { aEll(g, x, y, rx, ry, rot, antFill(g, x - rx * 0.4, y - ry, x + rx * 0.3, y + ry, o)); if (cut > 0 && k) { g.save(); g.globalAlpha = cut; g.beginPath(); g.ellipse(x, y, rx - shell, ry - shell, rot, 0, 7); g.fillStyle = '#e6a878'; g.fill(); g.strokeStyle = '#b8704a'; g.lineWidth = 4; for (let q = -3; q <= 3; q++) { g.beginPath(); g.moveTo(x + q * rx * 0.22 - 30, y - ry * 0.6); g.quadraticCurveTo(x + q * rx * 0.22, y, x + q * rx * 0.22 - 30, y + ry * 0.6); g.stroke(); } g.restore(); }
      if (!(cut > 0.5 && k)) gloss(g, x, y, rx, ry, rot); };
    part(400, yb + 10 - sag * 20, 182, 136, -0.12 + sag * 0.08, 1);
    if (!(cut > 0.5)) for (const kx of [0.35, 0.62]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(400, yb + 10 - sag * 20, 182 * kx * 1.6, 136, -0.12, -0.55, 0.55); g.stroke(); }
    part(578, yb - 4, 36, 44, 0, 0); part(708, yb - 26, 134, 70, -0.18, 1);
    const hx = 905, hy = yb - 78 + look * 60; part(hx, hy, 110, 94, 0.22 + look * 0.4, 1);
    aEll(g, hx + 30, hy - 22, 31, 25, 0.2, '#0a0708', 6); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.arc(hx + 20, hy - 32, 8, 0, 7); g.fill(); g.beginPath(); g.arc(hx + 40, hy - 18, 4, 0, 7); g.fill();
    // mandibles
    const mx = hx + 92, my = hy + 34; for (const far of [true, false]) { g.save(); g.translate(mx - (far ? 10 : 0), my - (far ? 6 : 0)); g.rotate((far ? -0.15 : 0.25) * (0.3 + mand) - 0.1); g.fillStyle = far ? LD : '#3a2a22';
      g.beginPath(); g.moveTo(-14, -16); g.quadraticCurveTo(70, -26, 104, 24); g.quadraticCurveTo(64, 6, 40, 22); g.lineTo(28, 12); g.lineTo(14, 24); g.quadraticCurveTo(-6, 18, -14, -16); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); }
    if (o.carry && o.carry !== 'leaf' && o.carry !== 'container') carryDraw(g, o.carry, mx + 70, my + 20, o);
    legs(false); antenna(false); if (o.carry === 'container') carryDraw(g, o.carry, mx + 70, my + 20, o);
    if (o.sweat) { g.fillStyle = '#9fd4ff'; g.strokeStyle = A_INK; g.lineWidth = 6; for (const [x, y] of [[860, yb - 210], [990, yb - 230]]) { g.beginPath(); g.moveTo(x, y - 40); g.quadraticCurveTo(x + 26, y, x, y + 14); g.quadraticCurveTo(x - 26, y, x, y - 40); g.fill(); g.stroke(); } }
  } else if (view === 'front' || view === 'back') {
    const back = view === 'back', cx = 650, yb = 690 + sag * 120;
    const legs = (far) => { for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const setA = ((i % 2) === 0) === (sd > 0); const [, lift] = gaitFoot(ph + (setA ? 0 : 0.5), 1);
      if (far !== (i === 2)) continue; const h = [cx + sd * [70, 95, 80][i], yb + [10, 0, -10][i]], fx = cx + sd * ([250, 420, 540][i] + sag * 60), fy = 975 - lift * 40 * sp;
      const kn = [cx + sd * ([200, 330, 450][i] + sag * 40), yb - [60, 130, 90][i] + sag * 60]; legPath(g, [h, kn, [fx, fy - 26], [fx + sd * 10, fy]], [26 * th, 18 * th, 10 * th], i === 2 ? LD : '#2a1f1d'); if (st > 0 && !far) glow(g, kn[0], kn[1], 70, st); } };
    legs(true);
    const ant = (sd) => { const b = [cx + sd * 60, yb - 230], a = -Math.PI / 2 + sd * (0.55 + 0.1 * Math.sin(wig + sd)), e = [b[0] + Math.cos(a) * 190, b[1] + Math.sin(a) * 190], a2 = a + sd * (0.9 + 0.25 * Math.sin(wig * 1.3 + sd)), t = [e[0] + Math.cos(a2) * (back ? 210 : 150), e[1] + Math.sin(a2) * (back ? 210 : 150)];
      legPath(g, [b, e, t], [14, 11], '#2a1f1d'); aEll(g, t[0], t[1], 24, 16, a2, '#2a1f1d', 7); };
    if (back) { ant(-1); ant(1); aEll(g, cx, yb - 230, 130, 100, 0, antFill(g, cx - 60, yb - 330, cx + 60, yb - 130, o)); aEll(g, cx, yb - 150, 112, 82, 0, antFill(g, cx - 60, yb - 230, cx + 60, yb - 70, o)); gloss(g, cx, yb - 150, 112, 82, 0);
      aEll(g, cx, yb - 70, 50, 46, 0, antFill(g, cx - 30, yb - 110, cx + 30, yb - 30, o)); legs(false);
      aEll(g, cx, yb + 80, 240, 205, 0, antFill(g, cx - 120, yb - 120, cx + 120, yb + 280, o)); for (const k of [0.45, 0.72]) { g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 6; g.beginPath(); g.ellipse(cx, yb + 80 - 205 * (1 - k) * 0.4, 240 * k * 1.25, 205 * k, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } gloss(g, cx, yb + 80, 240, 205, 0); }
    else { aEll(g, cx, yb - 20, 120, 90, 0, antFill(g, cx - 60, yb - 110, cx + 60, yb + 70, o)); legs(false);
      const hy = yb - 160 + (o.look || 0) * 40; g.beginPath(); g.moveTo(cx, hy + 190); g.bezierCurveTo(cx - 170, hy + 170, cx - 250, hy + 30, cx - 220, hy - 110); g.bezierCurveTo(cx - 190, hy - 210, cx - 60, hy - 200, cx, hy - 160); g.bezierCurveTo(cx + 60, hy - 200, cx + 190, hy - 210, cx + 220, hy - 110); g.bezierCurveTo(cx + 250, hy + 30, cx + 170, hy + 170, cx, hy + 190); g.closePath();
      g.fillStyle = antFill(g, cx - 120, hy - 200, cx + 120, hy + 190, o); g.fill(); g.lineWidth = 9; g.strokeStyle = A_INK; g.stroke(); gloss(g, cx - 40, hy - 30, 150, 150, 0, 0.35);
      for (const sd of [-1, 1]) { aEll(g, cx + sd * 175, hy - 40, 50, 70, sd * 0.25, '#0a0708', 7); g.fillStyle = 'rgba(160,170,190,.25)'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(cx + sd * 175 + ((k * 37) % 60) - 30, hy - 40 + ((k * 53) % 100) - 50, 5, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(cx + sd * 165, hy - 75, 11, 0, 7); g.fill(); }
      aEll(g, cx, hy + 80, 80, 46, 0, '#3a2c28', 7); ant(-1); ant(1);
      for (const sd of [-1, 1]) { g.save(); g.translate(cx + sd * 70, hy + 150); g.rotate(sd * (0.15 + 0.45 * mand)); g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(0, -20); g.quadraticCurveTo(sd * 30, 70, -sd * 60, 130); g.quadraticCurveTo(-sd * 30, 70, -sd * 34, 40); g.lineTo(-sd * 22, 30); g.lineTo(-sd * 30, 10); g.quadraticCurveTo(-sd * 20, -10, 0, -20); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); } }
  } else if (view === 'top') {
    const cy = 500, legs = () => { const H_ = [[650, 1], [705, 0], [760, -1]]; for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const setA = ((i % 2) === 0) === (sd > 0); const [dx] = gaitFoot(ph + (setA ? 0 : 0.5), 140 * sp);
      const h = [H_[i][0], cy + sd * 40], f = [[450, 720, 940][i] + dx, cy + sd * [290, 320, 270][i]], k = [[560, 712, 860][i] + dx * 0.4, cy + sd * [210, 240, 190][i]]; legPath(g, [h, k, f], [28 * th, 19 * th], '#2a1f1d'); } };
    legs();
    for (const sd of [-1, 1]) { const b = [975, cy + sd * 38], e = [1070, cy + sd * (130 + 20 * Math.sin(wig + sd))], t = [1190, cy + sd * (90 + 30 * Math.sin(wig * 1.3 + sd))]; legPath(g, [b, e, t], [13, 10], '#2a1f1d'); aEll(g, t[0], t[1], 22, 14, 0, '#2a1f1d', 7); }
    if (o.carry) carryDraw(g, o.carry === 'leaf' ? 'leaf' : o.carry, 1060, cy + 10, o);
    aEll(g, 400, cy, 175, 128, 0, antFill(g, 300, cy - 128, 500, cy + 128, o)); for (const kx of [0.4, 0.68]) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 6; g.beginPath(); g.ellipse(400 + 175 * (1 - kx) * 0.9, cy, 175 * kx * 0.35, 128 * kx * 1.1, 0, -1.3, 1.3); g.stroke(); } gloss(g, 400, cy, 175, 128, 0);
    aEll(g, 578, cy, 32, 28, 0, '#2a1f1d'); aEll(g, 705, cy, 122, 58, 0, antFill(g, 600, cy - 58, 800, cy + 58, o)); gloss(g, 705, cy, 122, 58, 0);
    aEll(g, 905, cy, 98, 88, 0, antFill(g, 820, cy - 88, 990, cy + 88, o)); for (const sd of [-1, 1]) aEll(g, 930, cy + sd * 72, 30, 20, 0, '#0a0708', 5); gloss(g, 905, cy, 98, 88, 0);
    for (const sd of [-1, 1]) { g.save(); g.translate(990, cy + sd * 34); g.rotate(sd * (0.1 + 0.5 * mand)); g.fillStyle = '#3a2a22'; g.beginPath(); g.moveTo(0, -sd * 14); g.quadraticCurveTo(80, -sd * 10, 104, sd * 30); g.quadraticCurveTo(60, sd * 10, 0, sd * 16); g.closePath(); g.fill(); g.lineWidth = 7; g.strokeStyle = A_INK; g.stroke(); g.restore(); }
  }
  g.restore(); };

// back view of a modern character: draw the front figure with neutral arms, then cover the face with the back of the head (hair) + hood
export const romanBack = (p, key, opts = {}) => { const O = typeof key === 'string' ? OUTFITS[key] : key; const seed = opts.seed ?? 3;
  romanFront(p, O, { ...opts, expr: 'neutral', blink: 1, tilt: 0, headTilt: 0, look: 0, facing: 0, sweat: false, lines: 0, blush: false, steam: 0 });
  const H = headBlob(seed, 118, 0), HH = 2 * H.b, torsoL = O.stout ? 1.12 : 1.08, crouch = opts.crouch || 0, bob = opts.bob || 0;
  const torsoBot = 975 - 1.38 * HH - bob * HH + crouch * 0.55 * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b;
  const pts = blobPts(300, hc, H); const hair = O.hair || '#3a2418';
  if (O.cap && !O.hair) { p.poly(pts, opts.skin ?? O.skin ?? '#fbf7f2', 5.5 * (2 * H.a / 100)); if (!opts.nocap) { const top = pts.filter(([x, y]) => y < hc + 0.05 * H.b); p.poly(top, O.cap, 5.5 * (2 * H.a / 100)); p.stroke([[300 - H.a * 0.25, hc + 0.02 * H.b], [300 + H.a * 0.25, hc + 0.02 * H.b]], 6, '#f4f1ea'); }
    for (const s of [-1, 1]) p.ell(300 + s * H.a * 0.98, hc + H.b * 0.1, H.a * 0.12, H.b * 0.2, opts.skin ?? O.skin ?? '#fbf7f2', 4); return; }
  p.poly(pts, hair, 5.5 * (2 * H.a / 100));
  const g = p.g; g.save(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 5; g.lineCap = 'round'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(300 + k * 30, hc - H.b * 0.8); g.quadraticCurveTo(300 + k * 36, hc, 300 + k * 26, hc + H.b * 0.7); g.stroke(); }
  g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(300 - H.a * 0.35, hc - H.b * 0.5, H.a * 0.3, H.b * 0.16, -0.5, 0, 7); g.fill(); g.restore();
  for (const s of [-1, 1]) p.ell(300 + s * H.a * 0.98, hc + H.b * 0.1, H.a * 0.12, H.b * 0.2, opts.skin ?? O.skin ?? '#fbf7f2', 4);
};
