
// ================= ANTS SETS: suburb street + hero house, kitchen + backyard, city intersection + tower + parking lot, macro garden, science stage, forest nest =================
const G4 = {}; window.G4 = G4;
const A4 = { siding: (hue, sat, lig) => toon({ map: texR(P3.clapboard(60 + hue, hue, sat, lig), 1, 1) }) };
const shingleT = (seed, col = [24, 12, 34]) => { const [c, g] = cvs(512, 512), r = P.rng(seed), [h, s, l] = col; g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) { const y = row * 32, off = (row % 2) * 24; for (let k = -1; k < 12; k++) { const x = k * 48 + off, L = l - 6 + r() * 12; g.fillStyle = `hsl(${h},${s}%,${L}%)`; g.fillRect(x + 2, y + 2, 44, 28); }
    g.fillStyle = `hsla(${h},${s}%,${l - 18}%,.9)`; g.fillRect(0, y + 28, 512, 4); } return c; };
const garageT = (col = '#f2f0ea') => { const [c, g] = cvs(512, 512); g.fillStyle = col; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 128 + 122, 512, 6); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 4; g.strokeRect(k * 128 + 14, i * 128 + 18, 100, 92); } } return c; };
const soilT = (seed) => { const [c, g] = cvs(1024, 1024), r = P.rng(seed); g.fillStyle = '#6a4a32'; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 2600; k++) { const x = r() * 1024, y = r() * 1024, rr = 2 + r() * 9; g.fillStyle = `hsl(${22 + r() * 16},${28 + r() * 18}%,${22 + r() * 26}%)`; g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 90; k++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = 'rgba(255,240,220,.22)'; g.beginPath(); g.arc(x, y, 2 + r() * 3, 0, 7); g.fill(); } return c; };
const gridT = () => { const [c, g] = cvs(512, 512); g.fillStyle = '#0c1424'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,200,255,.55)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,200,255,.18)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); } return c; };
const fabricT = (col, seed) => { const [c, g] = cvs(256, 512), r = P.rng(seed); g.fillStyle = col; g.fillRect(0, 0, 256, 512); for (let k = 0; k < 9; k++) { const x = k * 30 + r() * 8; const gr = g.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 14, 0, 28, 512); } return c; };
const leafT = () => { const [c, g] = cvs(1024, 512); g.clearRect(0, 0, 1024, 512); g.fillStyle = '#5a9a3a'; g.beginPath(); g.moveTo(20, 256); g.bezierCurveTo(200, 20, 760, 10, 1004, 256); g.bezierCurveTo(760, 500, 200, 490, 20, 256); g.fill();
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,200,.18)'); gr.addColorStop(1, 'rgba(0,40,0,.2)'); g.fillStyle = gr; g.fill();
  g.strokeStyle = '#3a7426'; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 256); g.lineTo(1000, 256); g.stroke(); g.lineWidth = 5; for (let k = 1; k < 9; k++) { const x = k * 105; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + 50, 180, x + 90, 120 + k * 4); g.moveTo(x, 256); g.quadraticCurveTo(x + 50, 330, x + 90, 392 - k * 4); g.stroke(); } return c; };
const conT = (seed) => { const [c, g] = cvs(512, 512), r = P.rng(seed); g.fillStyle = '#b8b4ac'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,58,54' : '250,248,240'},${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); } g.strokeStyle = 'rgba(60,58,54,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 300); g.lineTo(140, 320); g.lineTo(200, 380); g.stroke(); return c; };
const radialT = P.tex(P.radial('16,10,20', 0.88)); const GDOOR = toon({ map: P.tex(garageT('#f2f0ea')) });
const SKYX = toon({ color: '#ffffff' });

// ---------- generic pieces ----------
const prism = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
const roofG = (w, h, d, th = 0.18) => { // two sloped slabs over a w x d footprint, ridge along z, rise h
  const L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2), g = new THREE.Group(); return { L, a }; };
const pickets = (len, h = 0.95, gap = 0.16) => { const parts = []; const n = Math.floor(len / gap); for (let i = 0; i <= n; i++) { const b = new THREE.BoxGeometry(0.08, h, 0.03); b.translate(-len / 2 + i * gap, h / 2, 0); parts.push(b); const t = new THREE.ConeGeometry(0.057, 0.09, 4); t.rotateY(Math.PI / 4); t.translate(-len / 2 + i * gap, h + 0.045, 0); parts.push(t); }
  for (const y of [0.25, h - 0.18]) { const r = new THREE.BoxGeometry(len, 0.07, 0.03); r.translate(0, y, -0.03); parts.push(r); } return merge(parts); };
const woodFence = (len, h = 1.8) => { const parts = []; const n = Math.floor(len / 0.15); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(0.14, h - (i % 2) * 0.03, 0.025); b.translate(-len / 2 + 0.07 + i * 0.15, (h - (i % 2) * 0.03) / 2, 0); parts.push(b); }
  for (let k = 0; k <= Math.floor(len / 2.4); k++) { const p = new THREE.BoxGeometry(0.1, h + 0.05, 0.1); p.translate(-len / 2 + k * 2.4, (h + 0.05) / 2, -0.06); parts.push(p); } for (const y of [0.3, h - 0.3]) { const r = new THREE.BoxGeometry(len, 0.08, 0.04); r.translate(0, y, -0.05); parts.push(r); } return merge(parts); };
const FENCEW = toon({ color: '#f4f2ec' }), FENCEB = toon({ map: texR(P.planks(41), 1, 1), color: '#c8a070' });
const pine = (parent, x, z, s = 1, col = '#3f6b3a') => { const g = grpAt(parent, x, 0, z); g.scale.setScalar(s); add(cyl(0.14, 0.22, 2.2, 7), MAT.trunk, 0, 1.1, 0, g); const m = toon({ color: col }); for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(1.7 - k * 0.32, 2.2, 9), m, 0, 2.1 + k * 1.25, 0, g); (window.WT ||= []).push(g); g.userData.stiff = 0.5; return g; };
const bushAt = (parent, x, z, s = 1, col = '#4f8a3a') => { const m = toon({ color: col }); for (let k = 0; k < 3; k++) add(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.15), 1), m, x + (k - 1) * 0.45 * s, 0.4 * s, z + ((k * 37) % 5 - 2) * 0.08, parent); };
const streetLight = (parent, x, z, side) => { const g = grpAt(parent, x, 0, z); add(cyl(0.07, 0.1, 5.4, 8), MAT.iron, 0, 2.7, 0, g); add(box(1.4, 0.08, 0.08), MAT.iron, -side * 0.65, 5.35, 0, g); add(box(0.5, 0.14, 0.26), MAT.iron, -side * 1.3, 5.28, 0, g);
  const bulb = add(box(0.42, 0.04, 0.2), new THREE.MeshBasicMaterial({ color: '#fff4d8' }), -side * 1.3, 5.2, 0, g, { cast: false }); G4.bulbs.push(bulb); return g; };
G4.bulbs = []; G4.lampGlows = [];
const winMat = new THREE.MeshStandardMaterial({ color: '#2a3a52', roughness: 0.12, metalness: 0.55 });
const winLit = new THREE.MeshBasicMaterial({ color: '#ffd890' });

// ---------- suburban house (facade faces local +z) ----------
const house = (parent, x, z, side, o = {}) => {
  const g = grpAt(parent, x, 0, z, side > 0 ? -Math.PI / 2 : Math.PI / 2); const W = o.w || 10, D = o.d || 9, H = o.h || 3.1, hue = o.hue ?? 40, sat = o.sat ?? 30, lig = o.lig ?? 72;
  const sid = toon({ map: texR(P3.clapboard(70 + (o.seed || 0), hue, sat, lig), W / 3, H / 3) }), trim = toon({ color: o.trim || '#f6f4ee' }), found = toon({ color: '#8a8682' });
  add(box(W, H, D), sid, 0, H / 2 + 0.3, 0, g); add(box(W + 0.06, 0.32, D + 0.06), found, 0, 0.16, 0, g);
  // gable roof (ridge along x)
  const rise = o.rise || 2.0, ov = 0.45, half = D / 2 + ov, L = Math.hypot(half, rise), ang = Math.atan2(rise, half); const rm = toon({ map: texR(shingleT(80 + (o.seed || 0), o.roofCol || [18, 10, 30]), (W + 1) / 2.5, L / 2.5) });
  for (const s of [-1, 1]) { const sl = add(box(W + 0.9, 0.16, L), rm, 0, H + 0.3 + rise / 2, s * half / 2, g); sl.rotation.x = s * ang; }
  const gab = add(prism(D, rise, W - 0.02), sid, 0, H + 0.3, 0, g); gab.rotation.y = Math.PI / 2; gab.geometry.computeVertexNormals();
  add(box(W + 0.9, 0.22, 0.12), trim, 0, H + 0.24, D / 2 + 0.38, g, { cast: false });
  if (o.chimney) add(box(0.8, 2.2, 0.8), toon({ map: texR(P3.brick(5), 0.5, 1) }), W * 0.3, H + 1.6, -D * 0.15, g);
  // windows on facade
  const zf = D / 2 + 0.005; const win = (wx, wy, ww, wh, lit) => { add(box(ww + 0.16, wh + 0.16, 0.08), trim, wx, wy, zf + 0.02, g, { cast: false }); add(new THREE.PlaneGeometry(ww, wh), lit ? winLit : winMat, wx, wy, zf + 0.065, g, { cast: false });
    add(box(0.05, wh, 0.03), trim, wx, wy, zf + 0.08, g, { cast: false }); add(box(ww, 0.05, 0.03), trim, wx, wy, zf + 0.08, g, { cast: false }); add(box(ww + 0.3, 0.07, 0.16), trim, wx, wy - wh / 2 - 0.1, zf + 0.08, g, { cast: false });
    if (o.shutter) for (const s of [-1, 1]) add(box(0.36, wh + 0.1, 0.05), toon({ color: o.shutter }), wx + s * (ww / 2 + 0.28), wy, zf + 0.04, g, { cast: false }); };
  const wins = o.wins || [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3]]; for (const w of wins) win(...w, o.lit);
  // door + porch
  const dx = o.doorX ?? 0.4; add(box(1.2, 2.25, 0.1), trim, dx, 1.42, zf + 0.03, g, { cast: false }); const door = add(box(1.0, 2.1, 0.08), toon({ color: o.door || '#2e5ea8' }), dx, 1.35, zf + 0.06, g, { cast: false });
  add(new THREE.SphereGeometry(0.045, 8, 6), toon({ color: '#d8b048', metalness: 0.6, roughness: 0.3 }), dx + 0.36, 1.3, zf + 0.13, g, { cast: false });
  add(box(2.2, 0.15, 1.3), found, dx, 0.22, zf + 0.65, g); add(box(2.2, 0.15, 0.6), found, dx, 0.075, zf + 1.4, g);
  if (o.porch !== false) { add(box(2.6, 0.12, 1.5), trim, dx, 2.85, zf + 0.75, g); for (const s of [-1, 1]) add(cyl(0.07, 0.07, 2.55, 10), trim, dx + s * 1.1, 1.57, zf + 1.35, g); }
  // garage
  if (o.garage !== false) { const gx = W / 2 + 2.3; add(box(4.6, 2.8, D - 1.2), sid, gx, 1.4 + 0.15, 0.6, g); add(box(4.8, 0.14, D - 0.8), rm, gx, 3.0, 0.6, g);
    add(new THREE.PlaneGeometry(3.4, 2.2), GDOOR, gx, 1.25, D / 2 + 0.006, g, { cast: false }); add(box(3.6, 0.12, 0.08), trim, gx, 2.42, D / 2 + 0.04, g, { cast: false });
    const dw = add(new THREE.PlaneGeometry(3.8, o.drive || 5.6), toon({ map: texR(conT(3), 1, 1.5), color: '#d8d4cc' }), gx, 0.16, D / 2 + (o.drive || 5.6) / 2, g, { cast: false }); dw.rotation.x = -Math.PI / 2; }
  // front path
  const pp = add(new THREE.PlaneGeometry(1.3, (o.drive || 5.6) - 1.5), toon({ map: texR(conT(4), 0.5, 1.5), color: '#d8d4cc' }), dx, 0.165, D / 2 + 1.7 + ((o.drive || 5.6) - 1.5) / 2, g, { cast: false }); pp.rotation.x = -Math.PI / 2;
  // foundation bushes + flowers
  for (const bx of o.bushes || [-4.2, -1.8, 2.4, 4.2]) bushAt(g, bx, D / 2 + 0.55, 0.85, ['#4f8a3a', '#5c9a42', '#3f7a36'][Math.abs(Math.round(bx)) % 3]);
  if (o.tree !== false) treeAt(g, o.treeX ?? -3.2, D / 2 + 3.6, 1.25);
  return g; };

// ================= SUBURB =================
const sub = new THREE.Group(); sub.position.set(...PL.SUB); world.add(sub); G4.sub = sub;
{ const road = add(new THREE.PlaneGeometry(8.2, 200), toon({ map: texR(P2.asphalt(21), 1, 25), color: '#8a8a94' }), 0, 0.02, -40, sub, { cast: false }); road.rotation.x = -Math.PI / 2;
  for (let z = 58; z > -118; z -= 6) { const d = add(new THREE.PlaneGeometry(0.14, 3), toon({ color: '#f2d24a' }), 0, 0.03, z, sub, { cast: false }); d.rotation.x = -Math.PI / 2; }
  for (const s of [-1, 1]) { add(box(0.18, 0.16, 178), MAT.curb, s * 4.1, 0.08, -29, sub); const sw = add(new THREE.PlaneGeometry(1.9, 178), toon({ map: texR(P2.pavement(22), 1, 60), color: '#e2dfe4' }), s * 5.15, 0.16, -29, sub, { cast: false }); sw.rotation.x = -Math.PI / 2;
    const gr = add(new THREE.PlaneGeometry(200, 210), toon({ map: texR(P.grass(6), 70, 70), color: '#9cc068' }), s * 106.1, 0.155, -40, sub, { cast: false }); gr.rotation.x = -Math.PI / 2; }
  const cul = add(new THREE.CircleGeometry(13, 40), toon({ map: texR(P2.asphalt(21), 3, 3), color: '#8a8a94' }), 0, 0.165, -128, sub, { cast: false }); cul.rotation.x = -Math.PI / 2;
  const cg = add(new THREE.RingGeometry(13, 13.3, 40), MAT.curb, 0, 0.17, -128, sub, { cast: false }); cg.rotation.x = -Math.PI / 2;
  const ff = add(new THREE.PlaneGeometry(420, 300), toon({ map: texR(P.dirt(7), 60, 40), color: '#7a6a48' }), 0, 0.15, -292, sub, { cast: false }); ff.rotation.x = -Math.PI / 2;
  // houses
  const HP = [[40, 18, 34, 74, '#c8302a', [30, 12, 30], '#3a6a8a'], [20, 205, 22, 70, '#2e3a5a', [210, 10, 34], null], [0, 28, 40, 78, '#2e5ea8', [16, 14, 32], '#2e4a6a'], [-20, 120, 18, 72, '#7a3a2a', [24, 8, 28], '#5a3a2a'], [-40, 45, 46, 80, '#3a5a3a', [200, 12, 30], null],
    [-60, 15, 30, 70, '#2b2f3a', [30, 10, 26], '#7a2a2a'], [-80, 190, 16, 74, '#c8302a', [18, 12, 30], null], [-100, 35, 26, 76, '#3a6a4a', [24, 10, 34], '#2e3a5a']];
  HP.forEach(([z, hue, sat, lig, door, roof, sh], i) => { const R = house(sub, 16, z, 1, { seed: i, hue, sat, lig, door, roofCol: roof, shutter: sh, h: i % 3 === 1 ? 5.6 : 3.1, rise: i % 3 === 1 ? 2.4 : 2.0, chimney: i % 2 === 0, garage: true,
      wins: i % 3 === 1 ? [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3], [-3.0, 4.4, 1.4, 1.2], [0.4, 4.4, 1.4, 1.2], [3.2, 4.4, 1.4, 1.2]] : z === 0 ? [[3.3, 1.85, 1.5, 1.3]] : undefined, bushes: z === 0 ? [-4.4, 2.4, 4.3] : undefined, tree: z !== 0, doorX: z === 0 ? 1.1 : 0.4 });
    if (z === 0) G4.heroHouse = R;
    const L = house(sub, -16, z + 6, -1, { seed: i + 20, hue: (hue + 140) % 360, sat: sat - 4, lig: lig + 2, door: ['#2e5ea8', '#c8302a', '#3a6a4a', '#e8a93a'][i % 4], roofCol: [[24, 12, 30], [210, 8, 30], [18, 10, 26]][i % 3], shutter: i % 2 ? '#2e3a5a' : null, h: i % 3 === 2 ? 5.6 : 3.1,
      wins: i % 3 === 2 ? [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3], [-3.0, 4.4, 1.4, 1.2], [0.4, 4.4, 1.4, 1.2], [3.2, 4.4, 1.4, 1.2]] : undefined, treeX: 3.6 }); });
  // hero house bay window (local x -2.4, facade z=4.5): protruding box with glass, curtains, room behind
  { const g = G4.heroHouse, zf = 4.5, trim = toon({ color: '#f6f4ee' }), y0 = 1.0, y1 = 2.7, x0 = -3.7, x1 = -1.1, dep = 0.7;
    add(box(x1 - x0 + 0.2, 0.5, dep + 0.1), toon({ map: texR(P3.clapboard(70, 40, 28, 76), 1, 0.3) }), (x0 + x1) / 2, 0.75, zf + dep / 2, g); add(box(x1 - x0 + 0.4, 0.18, dep + 0.3), trim, (x0 + x1) / 2, y1 + 0.09, zf + dep / 2, g);
    for (const x of [x0, x1]) add(box(0.12, y1 - y0, 0.12), trim, x, (y0 + y1) / 2, zf + dep, g); for (const x of [x0, x1]) add(box(0.08, y1 - y0, dep), trim, x, (y0 + y1) / 2, zf + dep / 2, g);
    add(box(x1 - x0, 0.1, 0.12), trim, (x0 + x1) / 2, y0, zf + dep, g); add(box(0.07, y1 - y0, 0.05), trim, (x0 + x1) / 2, (y0 + y1) / 2, zf + dep + 0.02, g, { cast: false });
    markGlass(add(new THREE.PlaneGeometry(x1 - x0, y1 - y0), glassM('#cfe4f4', 0.14), (x0 + x1) / 2, (y0 + y1) / 2, zf + dep + 0.01, g, { cast: false }));
    // room behind (inside the house body, behind the facade: open the facade with a dark interior box)
    add(box(x1 - x0 - 0.02, y1 - y0, 0.04), toon({ color: '#f0d8b0', emissive: '#4a3018' }), (x0 + x1) / 2, (y0 + y1) / 2, zf + 0.01, g, { cast: false });
    const cm = toon({ map: P.tex(fabricT('#c8484a', 3)), side: THREE.DoubleSide }); G4.bayCurt = [0, 1].map((k) => { const cu = add(new THREE.PlaneGeometry(1, y1 - y0 - 0.1), cm, 0, (y0 + y1) / 2 - 0.02, zf + 0.52, g, { cast: false }); return cu; });
    G4.bay = { x0, x1, zf, dep };
    add(box(x1 - x0, 0.05, 0.05), toon({ color: '#5a3a24' }), (x0 + x1) / 2, y1 - 0.06, zf + 0.54, g, { cast: false });
    const lamp = glowAt(x0 + 0.5, 1.9, zf + 0.06, g, 0.9); G4.bayGlow = lamp; }
  // hero house trash bins on the sidewalk by the driveway (world coords)
  const bin = (x, z, col) => { const b = grpAt(sub, x, 0.16, z); add(box(0.62, 0.95, 0.72), toon({ color: col, roughness: 0.6 }), 0, 0.48, 0, b); add(box(0.64, 0.05, 0.6), toon({ color: '#2b2f36' }), 0, 0.2, 0, b, { cast: false });
    for (const s of [-1, 1]) { const w = add(cyl(0.11, 0.11, 0.06, 12), toon({ color: '#1e1f24' }), s * 0.28, 0.11, -0.3, b); w.rotation.z = Math.PI / 2; }
    const lid = grpAt(b, 0, 0.98, -0.37); add(box(0.68, 0.06, 0.78), toon({ color: col, roughness: 0.6 }), 0, 0.03, 0.37, lid); add(box(0.6, 0.04, 0.06), toon({ color: '#2b2f36' }), 0, 0.03, 0.78, lid); return { b, lid }; };
  G4.bin = bin(5.45, 10.2, '#2e6a3a'); G4.bin2 = bin(5.45, 11.05, '#2b3a5a'); G4.bin2.b.rotation.y = 0.08;
  // scraps (instanced later) + spilled bag
  G4.bag = add(new THREE.SphereGeometry(0.28, 12, 8), toon({ color: '#1e1f24', roughness: 0.3 }), 4.9, 0.155 + 0.28 * 0.72, 10.0, sub); G4.bag.scale.set(1, 0.72, 1.2); G4.bag.visible = false;
  { const bs = add(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('14,9,16', 0.85)), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 4.9, 0.165, 10.0, sub, { cast: false }); bs.rotation.x = -Math.PI / 2; bs.userData.ndSkip = true; G4.bagShadow = bs; bs.visible = false; }
  // fences: picket fence in front of the neighbour at z=20, privacy fences between backyards
  { const pf = add(pickets(9.0), FENCEW, 7.3, 0.155, 21.5, sub); pf.rotation.y = Math.PI / 2; const pf2 = add(pickets(6.0), FENCEW, 7.3, 0.155, 13.6, sub); pf2.rotation.y = Math.PI / 2; G4.picket = pf2; }
  for (const z of [-10, 10, -30, 30, -50]) { const f_ = add(woodFence(12), FENCEB, 23, 0.155, z, sub); }
  for (const z of [-16, 4, -36, -56]) { const f_ = add(woodFence(10), FENCEB, -24, 0.155, z, sub); }
  // mailboxes, streetlights, drains
  for (const [x, z] of [[5.95, -0.8], [5.95, 15.5], [5.95, -24.5], [-5.95, 1.5], [-5.95, -18.5], [-5.95, -38]]) { const m = grpAt(sub, x, 0.16, z); add(box(0.08, 1.05, 0.08), MAT.woodD, 0, 0.52, 0, m); add(box(0.28, 0.24, 0.48), toon({ color: '#2b2f36' }), 0, 1.15, 0, m); }
  for (let z = 30; z > -120; z -= 24) { streetLight(sub, 5.7, z, 1); streetLight(sub, -5.7, z - 12, -1); }
  for (const [x, z] of [[4.12, -6], [-4.12, -30], [4.12, -46], [-4.12, 18]]) { add(box(0.06, 0.12, 1.2), toon({ color: '#1a1a1e' }), x + Math.sign(x) * 0.07, 0.07, z, sub, { cast: false }); const gr = add(new THREE.PlaneGeometry(0.7, 1.2), toon({ color: '#2a2a30' }), x - Math.sign(x) * 0.4, 0.028, z, sub, { cast: false }); gr.rotation.x = -Math.PI / 2; }
  // parked cars
  G4.subCars = [[2.75, -92, '#e8e4dc', Math.PI], [2.75, 900, '#2e5ea8', Math.PI], [2.75, 910, '#3a3d44', Math.PI], [-2.75, 7, '#c8302a', 0], [-2.75, -42, '#f2c84a', 0], [-2.75, -52, '#3a9a5a', 0], [-2.75, -78, '#8a8a92', 0], [2.75, -64, '#c86a3a', Math.PI]]
    .map(([x, z, col, ry]) => { const c = carMesh(col, sub); c.position.set(x, 0.02, z); c.rotation.y = ry; return c; });
  // backyard tree rows + hills behind houses
  for (let z = 50; z > -125; z -= 7) for (const s of [-1, 1]) { const x = s * (33 + ((z * 13) % 9)); if (((z * 7) % 3) === 0) pine(sub, x, z, 1.4 + ((z * 3) % 4) * 0.15, '#3f6b3a'); else treeAt(sub, x, z, 1.6 + ((z * 5) % 3) * 0.2); }
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, x = s * (70 + (k * 23) % 50), z = 40 - k * 14; const h = add(new THREE.SphereGeometry(28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: k % 3 ? '#7aa64c' : '#6a9a44' }), x, -8, z, sub, { cast: false }); h.scale.set(1.4, 0.55, 1); }
  // woods at the street end + nest clearing
  for (let k = 0; k < 16; k++) { const x = -90 + k * 12, h = add(new THREE.SphereGeometry(13, 18, 10), toon({ color: k % 2 ? '#2a4a2c' : '#30542f' }), x, -2, -252 - (k % 3) * 6, sub, { cast: false }); h.scale.set(1, 1.15, 0.6); }
  { const r = P.rng(77); for (let k = 0; k < 230; k++) { const x = (r() - 0.5) * 150, z = -142 - r() * 120; if (Math.hypot(x, z + 178) < 17) continue; if (Math.abs(x) < 3.5 && z > -160) continue;
      if (r() < 0.55) pine(sub, x, z, 1.5 + r() * 0.9, ['#355f34', '#3f6b3a', '#2f5530'][k % 3]); else treeAt(sub, x, z, 1.8 + r() * 0.8); }
    for (let k = 0; k < 40; k++) { const a = r() * 6.28, rr = 17 + r() * 4; bushAt(sub, Math.cos(a) * rr, -178 + Math.sin(a) * rr, 1.1 + r() * 0.6, ['#3f7a36', '#4f8a3a'][k % 2]); }
    const mound = add(new THREE.SphereGeometry(8.5, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon({ map: texR(soilT(5), 4, 2), color: '#c8a888' }), 0, 0.1, -178, sub); mound.scale.set(1, 0.42, 1);
    const holeT = (() => { const [c, g] = cvs(256, 256), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(18,10,6,1)'); gr.addColorStop(0.5, 'rgba(26,15,9,1)'); gr.addColorStop(0.72, 'rgba(70,46,28,0.75)'); gr.addColorStop(1, 'rgba(106,74,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return P.tex(c); })();
    const holeM = toon({ map: holeT, transparent: true, depthWrite: false });
    const crater = add(new THREE.CircleGeometry(1.9, 32), holeM, 0, 3.7, -178, sub, { cast: false }); crater.rotation.x = -Math.PI / 2; crater.userData.ndSkip = true;
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.4, R_ = 8.05, y = 0.1 + 0.42 * Math.sqrt(8.5 * 8.5 - R_ * R_), nx = R_ / 72.25, ny = (y - 0.1) / 12.74, nl = Math.hypot(nx, ny);
      const hole = add(new THREE.CircleGeometry(1.25, 28), holeM, Math.cos(a) * R_, y, -178 + Math.sin(a) * R_, sub, { cast: false }); hole.userData.ndSkip = true; hole.scale.set(1, 0.8, 1);
      hole.lookAt(sub.position.x + Math.cos(a) * (R_ + 10 * nx / nl), y + 10 * ny / nl, sub.position.z - 178 + Math.sin(a) * (R_ + 10 * nx / nl)); hole.position.addScaledVector(new THREE.Vector3(Math.cos(a) * nx, ny, Math.sin(a) * nx).normalize(), 0.03); }
    for (let k = 0; k < 60; k++) { const a = r() * 6.28, rr = 8.6 + r() * 6, p = add(new THREE.IcosahedronGeometry(0.15 + r() * 0.35, 0), toon({ color: ['#8a6a4a', '#6a5038', '#9a8a70'][k % 3] }), Math.cos(a) * rr, 0.1, -178 + Math.sin(a) * rr, sub); p.scale.y = 0.6; }
    const tr_ = add(new THREE.PlaneGeometry(6, 40), toon({ map: texR(P.dirt(8), 1, 8), color: '#8a6a48' }), 0, 0.16, -158, sub, { cast: false }); tr_.rotation.x = -Math.PI / 2; }
}

// ================= KITCHEN + BACKYARD =================
const kit = new THREE.Group(); kit.position.set(...PL.KIT); world.add(kit); G4.kit = kit;
{ const WALLK = toon({ color: '#efe2cc' }), WALLH = toon({ color: '#e2e6e6' }), CEIL = toon({ color: '#fbfaf7', emissive: '#3a3630' });
  const TOP = toon({ map: P.tex(P.marble(10)), color: '#f2efe8', roughness: 0.35 }), CAB = toon({ color: '#5a8a7a', roughness: 0.6 }), CABL = toon({ color: '#f4f1ea' }), STEEL = toon({ color: '#c8ccd2', roughness: 0.3, metalness: 0.5 });
  const fl = add(new THREE.PlaneGeometry(6, 5), toon({ map: texR(P4.tiles(6, '#f2efe8', '#d8d2c6', 8), 3, 2.5), roughness: 0.4 }), 0, 0, -1.5, kit, { cast: false }); fl.rotation.x = -Math.PI / 2;
  { const [c, g] = cvs(2048, 2048), r = P.rng(91);   // 1 m x 1 m patch, x [-0.5,0.5], z [-1.75,-0.75], same 0.25 m checker + grout as the floor texture
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const I = i + 10, J = j + 9; g.fillStyle = (I + J) % 2 ? '#f2efe8' : '#d8d2c6'; g.fillRect(i * 512, j * 512, 512, 512); }
    for (let k = 0; k < 16000; k++) { const x = r() * 2048, y = r() * 2048, a = r(); g.fillStyle = a < 0.5 ? 'rgba(110,88,66,0.22)' : 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(x, y, 1.5 + r() * 4, 1.5 + r() * 3, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(92,80,70,0.9)'; g.lineWidth = 9; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 512, 0); g.lineTo(k * 512, 2048); g.stroke(); g.beginPath(); g.moveTo(0, k * 512); g.lineTo(2048, k * 512); g.stroke(); }
    const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
    const mf = add(new THREE.PlaneGeometry(1, 1), toon({ map: t, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0.0002, -1.25, kit, { cast: false }); mf.rotation.x = -Math.PI / 2; G4.macroFloor = mf; mf.visible = false; }
  const hf = add(new THREE.PlaneGeometry(4.6, 5.6), toon({ map: texR(floorT(5), 2, 2), roughness: 0.55 }), -5.3, 0, -1.7, kit, { cast: false }); hf.rotation.x = -Math.PI / 2;
  // back wall with window opening x[-1.1,1.1] y[1.05,2.25]
  add(box(1.9, 2.7, 0.2), WALLK, -2.05, 1.35, -4.0, kit); add(box(1.9, 2.7, 0.2), WALLK, 2.05, 1.35, -4.0, kit); add(box(2.2, 1.05, 0.2), WALLK, 0, 0.525, -4.0, kit); add(box(2.2, 0.45, 0.2), WALLK, 0, 2.475, -4.0, kit);
  add(box(4.6, 2.7, 0.2), WALLH, -5.3, 1.35, -4.5, kit); // hallway back wall
  add(box(0.2, 2.7, 5.4), WALLK, 3.0, 1.35, -1.5, kit); // right wall
  add(box(0.2, 2.7, 1.3), WALLK, -3.0, 1.35, -3.35, kit); add(box(0.2, 2.7, 2.2), WALLK, -3.0, 1.35, 0.0, kit); add(box(0.2, 0.4, 1.6), WALLK, -3.0, 2.5, -1.9, kit); // left wall with doorway z[-2.7,-1.1]
  for (const z of [-2.72, -1.08]) add(box(0.26, 2.32, 0.07), toon({ color: '#f8f6f0' }), -3.0, 1.16, z, kit, { cast: false }); add(box(0.26, 0.08, 1.7), toon({ color: '#f8f6f0' }), -3.0, 2.32, -1.9, kit, { cast: false });
  add(box(0.2, 2.7, 6.0), WALLH, -7.6, 1.35, -1.5, kit); add(box(10.8, 2.7, 0.2), WALLK, -2.3, 1.35, 1.2, kit); add(box(10.8, 0.2, 6.0), CEIL, -2.3, 2.8, -1.5, kit, { cast: false });
  // window frame + glass + curtains
  for (const x of [-1.1, 1.1]) add(box(0.07, 1.2, 0.26), toon({ color: '#f8f8f4' }), x, 1.65, -4.0, kit, { cast: false }); for (const y of [1.05, 2.25]) add(box(2.26, 0.07, 0.26), toon({ color: '#f8f8f4' }), 0, y, -4.0, kit, { cast: false });
  add(box(0.05, 1.2, 0.05), toon({ color: '#f8f8f4' }), 0, 1.65, -4.0, kit, { cast: false }); markGlass(add(new THREE.PlaneGeometry(2.2, 1.2), glassM('#dff0ff', 0.08), 0, 1.65, -4.0, kit, { cast: false }));
  const ck = toon({ map: P.tex(fabricT('#f2c84a', 5)), side: THREE.DoubleSide }); G4.kitCurt = [0, 1].map(() => add(new THREE.PlaneGeometry(1, 1.35), ck, 0, 1.6, -3.84, kit, { cast: false }));
  add(cyl(0.02, 0.02, 2.9, 6), STEEL, 0, 2.33, -3.84, kit, { cast: false }).rotation.z = Math.PI / 2;
  // counter run along the back wall
  add(box(5.0, 0.88, 0.62), CAB, -0.4, 0.44, -3.6, kit); add(box(5.1, 0.05, 0.68), TOP, -0.4, 0.905, -3.58, kit);
  for (let i = 0; i < 8; i++) add(box(0.58, 0.74, 0.02), toon({ color: '#6a9a8a' }), -2.6 + i * 0.63, 0.47, -3.28, kit, { cast: false });
  for (let i = 0; i < 8; i++) add(box(0.14, 0.02, 0.03), STEEL, -2.6 + i * 0.63, 0.75, -3.26, kit, { cast: false });
  add(box(0.7, 0.05, 0.42), STEEL, 0, 0.92, -3.62, kit, { cast: false }); const tap = add(cyl(0.02, 0.02, 0.3, 8), STEEL, 0, 1.07, -3.85, kit, { cast: false }); add(box(0.04, 0.03, 0.18), STEEL, 0, 1.21, -3.78, kit, { cast: false });
  add(box(0.6, 0.06, 0.5), toon({ color: '#1e1e22' }), -1.75, 0.93, -3.6, kit, { cast: false }); // stove top
  add(box(1.4, 0.72, 0.36), CABL, -2.15, 1.92, -3.72, kit); add(box(0.62, 0.72, 0.36), CABL, 1.75, 1.92, -3.72, kit); // uppers
  for (const x of [-2.5, -1.8]) add(box(0.6, 0.66, 0.02), toon({ color: '#ffffff' }), x, 1.92, -3.53, kit, { cast: false });
  const fridge = add(box(0.78, 1.95, 0.7), STEEL, 2.55, 0.975, -3.55, kit); add(box(0.03, 0.55, 0.04), toon({ color: '#888' }), 2.22, 1.3, -3.18, kit, { cast: false }); add(box(0.76, 0.015, 0.02), toon({ color: '#888' }), 2.55, 1.25, -3.2, kit, { cast: false });
  // fridge magnets + kid drawing
  for (let k = 0; k < 4; k++) add(box(0.06, 0.06, 0.01), toon({ color: ['#e8402a', '#2e5ea8', '#f2c84a', '#3a9a5a'][k] }), 2.35 + (k % 2) * 0.3, 1.5 + Math.floor(k / 2) * 0.22, -3.195, kit, { cast: false });
  // counter props: kettle, fruit bowl, jar of sugar (ant bait!), cutting board
  add(cyl(0.11, 0.13, 0.22, 16), toon({ color: '#e8402a', roughness: 0.3 }), -2.4, 1.04, -3.65, kit); add(cyl(0.025, 0.025, 0.08, 6), toon({ color: '#2b2f36' }), -2.4, 1.18, -3.65, kit);
  add(new THREE.SphereGeometry(0.17, 16, 8, 0, 7, Math.PI / 2, Math.PI / 2), toon({ color: '#3a8ad0', side: THREE.DoubleSide }), -0.95, 1.1, -3.6, kit).rotation.x = Math.PI;
  for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.06, 10, 8), toon({ color: ['#e8402a', '#f2c84a', '#7ab83a', '#e8402a'][k] }), -0.95 + (k - 1.5) * 0.06, 1.0 + (k % 2) * 0.04, -3.6 + (k % 2 ? 0.04 : -0.04), kit);
  const jar = add(cyl(0.08, 0.08, 0.2, 16), toon({ color: '#f4f4f0', transparent: true, opacity: 0.85 }), -1.3, 1.03, -3.75, kit); add(cyl(0.085, 0.085, 0.04, 16), toon({ color: '#c8302a' }), -1.3, 1.15, -3.75, kit);
  add(box(0.4, 0.02, 0.28), toon({ map: P.tex(woodT(9)) }), 1.0, 0.93, -3.6, kit, { cast: false });
  // pendant lamp + table + wooden chair
  add(cyl(0.008, 0.008, 0.8, 4), toon({ color: '#222' }), 2.0, 2.4, -0.6, kit, { cast: false }); add(new THREE.ConeGeometry(0.26, 0.24, 20, 1, true), toon({ color: '#2b2f36', side: THREE.DoubleSide }), 2.0, 1.95, -0.6, kit, { cast: false });
  G4.pendant = add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2d0' }), 2.0, 1.86, -0.6, kit, { cast: false }); G4.pendantGlow = glowAt(2.0, 1.8, -0.6, kit, 1.4);
  const tw = toon({ map: P.tex(woodT(7)), roughness: 0.55 }); const tb = grpAt(kit, 2.0, 0, -0.6); add(box(1.1, 0.05, 0.8), tw, 0, 0.76, 0, tb); for (const [dx, dz] of [[-0.48, -0.33], [0.48, -0.33], [-0.48, 0.33], [0.48, 0.33]]) add(box(0.05, 0.74, 0.05), tw, dx, 0.37, dz, tb);
  add(cyl(0.1, 0.08, 0.02, 20), toon({ color: '#f8f6f0' }), 0.2, 0.79, 0, tb, { cast: false });
  const ch = grpAt(kit, 0.45, 0, -1.9, -Math.PI / 2); add(box(0.48, 0.05, 0.46), tw, 0, 0.46, 0, ch); for (const [dx, dz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) add(box(0.045, 0.46, 0.045), tw, dx, 0.23, dz, ch);
  for (const dx of [-0.2, 0.2]) add(box(0.045, 0.55, 0.045), tw, dx, 0.74, -0.2, ch); add(box(0.46, 0.14, 0.035), tw, 0, 0.92, -0.2, ch); add(box(0.46, 0.06, 0.03), tw, 0, 0.7, -0.2, ch); G4.chair = ch;
  // hallway / living room: sofa, framed pictures, rug, lamp
  const sofa = grpAt(kit, -5.3, 0, -3.95, 0); const SOF = toon({ color: '#4a6a9a' }); add(box(2.2, 0.42, 0.9), SOF, 0, 0.21, 0, sofa); add(box(2.2, 0.75, 0.22), SOF, 0, 0.6, -0.36, sofa); for (const s of [-1, 1]) add(box(0.22, 0.6, 0.9), SOF, s * 1.1, 0.3, 0, sofa);
  const rug = add(new THREE.PlaneGeometry(2.4, 3.0), toon({ color: '#c86a5a' }), -5.4, 0.005, -1.8, kit, { cast: false }); rug.rotation.x = -Math.PI / 2;
  for (const [x, col] of [[-6.4, '#e8a05a'], [-4.4, '#5ab0d0']]) { add(box(0.9, 0.7, 0.04), toon({ color: '#2b2f36' }), x, 1.6, -4.38, kit, { cast: false }); add(new THREE.PlaneGeometry(0.78, 0.58), toon({ color: col }), x, 1.6, -4.355, kit, { cast: false }); }
  const fl2 = grpAt(kit, -3.6, 0, -4.1); add(cyl(0.015, 0.015, 1.5, 6), toon({ color: '#2b2f36' }), 0, 0.75, 0, fl2); add(new THREE.ConeGeometry(0.2, 0.25, 16, 1, true), toon({ color: '#f4ecd8', side: THREE.DoubleSide }), 0, 1.55, 0, fl2); G4.hallGlow = glowAt(-3.6, 1.5, -4.1, kit, 1.2);
  // ---- exterior back of the house (seen from the backyard) ----
  const sid = toon({ map: texR(P3.clapboard(91, 40, 26, 78), 5, 1) }); add(box(16, 3.0, 0.1), sid, -1.0, 1.5, -4.16, kit); // siding skin (window cut by layering: siding pieces around window)
  kit.children[kit.children.length - 1].visible = false;
  for (const [x, w] of [[-5.05, 7.9], [5.05, 7.9]]) add(box(w, 3.0, 0.08), sid, x, 1.5, -4.15, kit); add(box(2.2, 1.05, 0.08), sid, 0, 0.525, -4.15, kit); add(box(2.2, 0.75, 0.08), sid, 0, 2.625, -4.15, kit);
  for (const x of [-1.18, 1.18]) add(box(0.14, 1.36, 0.1), toon({ color: '#f8f8f4' }), x, 1.65, -4.22, kit, { cast: false }); for (const y of [0.98, 2.32]) add(box(2.5, 0.14, 0.1), toon({ color: '#f8f8f4' }), 0, y, -4.22, kit, { cast: false });
  add(box(2.7, 0.08, 0.22), toon({ color: '#f8f8f4' }), 0, 0.92, -4.28, kit, { cast: false });
  const rmK = toon({ map: texR(shingleT(88, [16, 14, 32]), 6, 2) }); const eave = add(box(16.6, 0.16, 4.2), rmK, -1.0, 3.6, -3.0, kit); eave.rotation.x = 0.42; add(box(16.6, 0.22, 0.14), toon({ color: '#f8f8f4' }), -1.0, 2.86, -4.88, kit, { cast: false });
  for (const x of [-6.2]) { add(box(1.3, 1.3, 0.08), toon({ color: '#f8f8f4' }), x, 1.7, -4.22, kit, { cast: false }); add(new THREE.PlaneGeometry(1.1, 1.1), winMat, x, 1.7, -4.27, kit, { cast: false }).rotation.y = Math.PI; }
  add(box(16, 0.3, 0.3), toon({ color: '#8a8682' }), -1.0, 0.15, -4.3, kit); // foundation
  // backyard
  const yd = add(new THREE.PlaneGeometry(60, 50), toon({ map: texR(P.grass(6), 22, 18), color: '#9cc068' }), 0, -0.01, -29.3, kit, { cast: false }); yd.rotation.x = -Math.PI / 2;
  const pat = add(new THREE.PlaneGeometry(6, 2.6), toon({ map: texR(conT(9), 3, 1.3), color: '#d8d0c4' }), -0.5, 0.005, -5.6, kit, { cast: false }); pat.rotation.x = -Math.PI / 2;
  const fenceL = add(woodFence(14), FENCEB, -9, 0, -22, kit), fenceR = add(woodFence(10), FENCEB, 11, 0, -22, kit); G4.fenceKnock = [];
  for (let k = 0; k < 3; k++) { const p = grpAt(kit, 2.6 + k * 2.0, 0, -22); add(woodFence(2.0), FENCEB, 0, 0, 0, p); G4.fenceKnock.push(p); }
  for (const s of [-1, 1]) { const sf = add(woodFence(18), FENCEB, s * 16, 0, -13, kit); sf.rotation.y = Math.PI / 2; }
  const shed = grpAt(kit, -10.5, 0, -15); add(box(3, 2.3, 2.4), toon({ map: texR(P.planks(44), 2, 1), color: '#b8784a' }), 0, 1.15, 0, shed); const sr = add(prism(2.6, 0.9, 3.4), toon({ color: '#6a4a3a' }), 0, 2.3, 0, shed); sr.rotation.y = Math.PI / 2; add(box(0.9, 1.8, 0.05), toon({ color: '#7a4a2a' }), 0, 0.9, 1.22, shed);
  treeAt(kit, 9.5, -14, 1.7); treeAt(kit, -13.5, -8, 1.4); bushAt(kit, 6, -6, 1.2); bushAt(kit, -6, -7, 1.1);
  for (let k = 0; k < 5; k++) { const h = house(kit, -20 + k * 10, -36, -1, { seed: 50 + k, hue: [30, 200, 120, 15, 210][k], sat: 22, lig: 70, garage: false, tree: false, porch: false, bushes: [] }); h.rotation.y = 0; }
  // dirt mounds + holes + branches (construction site)
  G4.dig = []; const soilM = toon({ map: texR(soilT(11), 1, 1), color: '#b89878' });
  for (const [x, z, r] of [[-3.5, -11, 1.6], [3.8, -15, 2.0], [-6.5, -18, 1.3], [0.8, -18.5, 1.1], [6.5, -9.5, 1.2]]) { const m = add(new THREE.SphereGeometry(r, 20, 10, 0, 7, 0, Math.PI / 2), soilM, x, 0, z, kit); m.scale.y = 0.55; const h = add(new THREE.CircleGeometry(r * 0.55, 20), toon({ color: '#2a1a10' }), x + r * 1.3, 0.01, z + 0.4, kit, { cast: false }); h.rotation.x = -Math.PI / 2; G4.dig.push(m, h); }
  for (let k = 0; k < 7; k++) { const b = add(cyl(0.06, 0.09, 2.4, 6), toon({ color: '#6a4a30' }), -7 + k * 2.2, 0.08, -8 - (k % 3) * 3.5, kit); b.rotation.set(Math.PI / 2, 0, k * 0.9); }
  // night: outside dark-blue glow plane behind window (only visible at night)
  G4.nightOut = add(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: '#0e1a34', fog: false }), 0, 4, -6.5, kit, { cast: false }); G4.nightOut.visible = false;
}

// ================= CITY INTERSECTION + TOWER + PARKING =================
const cx = new THREE.Group(); cx.position.set(...PL.CX); world.add(cx); G4.cx = cx;
{ const asphM = toon({ map: texR(P2.asphalt(23), 2, 30), color: '#7e7e88' });
  for (const rot of [0, 1]) { const r_ = add(new THREE.PlaneGeometry(10, 200), asphM, 0, 0.02, 0, cx, { cast: false }); r_.rotation.set(-Math.PI / 2, 0, rot * Math.PI / 2); }
  const pave = toon({ map: texR(P2.pavement(24), 12, 12), color: '#dcd8de' }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = add(new THREE.PlaneGeometry(95, 95), pave, sx * 52.5, 0.16, sz * 52.5, cx, { cast: false }); p.rotation.x = -Math.PI / 2;
    add(box(95, 0.16, 0.2), MAT.curb, sx * 52.5, 0.08, sz * 5.05, cx); add(box(0.2, 0.16, 95), MAT.curb, sx * 5.05, 0.08, sz * 52.5, cx); }
  const zeb = toon({ color: '#f4f2ec' }); for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const a = add(new THREE.PlaneGeometry(0.55, 3.2), zeb, -4.2 + k * 1.05, 0.03, s * 7.2, cx, { cast: false }); a.rotation.x = -Math.PI / 2; const b = add(new THREE.PlaneGeometry(3.2, 0.55), zeb, s * 7.2, 0.03, -4.2 + k * 1.05, cx, { cast: false }); b.rotation.x = -Math.PI / 2; }
  for (let z = 12; z < 100; z += 6) for (const s of [-1, 1]) { const d = add(new THREE.PlaneGeometry(0.14, 3), zeb, 0, 0.03, s * z, cx, { cast: false }); d.rotation.x = -Math.PI / 2; const e = add(new THREE.PlaneGeometry(3, 0.14), zeb, s * z, 0.03, 0, cx, { cast: false }); e.rotation.x = -Math.PI / 2; }
  // corner buildings
  const FM = []; for (let k = 0; k < 9; k++) FM.push(toon({ map: P.tex(facadeT(140 + k, WALLS[k % WALLS.length], ['#5a7898', '#6a88a8', '#4a6888'][k % 3], 8, 4, true)) })); const B = (x, z, w, d, h, i) => { const fm = (k) => { const m = FM[(i + k * 4) % 9].clone(); m.map = m.map.clone(); m.map.repeat.set(1, h / 27); m.map.wrapT = THREE.RepeatWrapping; m.map.needsUpdate = true; return m; };
    const m = new THREE.Mesh(box(w, h, d), [fm(1), fm(1), toon({ color: '#9a9aa2' }), toon({ color: '#8a8a92' }), fm(0), fm(0)]); m.position.set(x, h / 2 + 0.16, z); m.castShadow = m.receiveShadow = true; cx.add(m);
    add(box(w + 0.4, 0.5, d + 0.4), toon({ color: '#d8d4cc' }), x, h + 0.4, z, cx); return m; };
  let bi = 0; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (sx === -1 && sz === 1) continue; for (let k = 0; k < 4; k++) { const a = 9 + k * 15; if (sx === 1 && sz === -1 && k === 0) continue; B(sx * (a + 6), sz * 15, 12, 12, 14 + ((bi * 7) % 5) * 6, bi++); if (k) B(sx * 15, sz * (a + 6), 12, 12, 16 + ((bi * 5) % 6) * 5, bi++); } }
  for (let k = 0; k < 6; k++) B(-25 - k * 14, 62, 12, 8, 20 + (k % 3) * 8, 40 + k);
  // apartment tower (x 8..20, z -20..-8), street face at x = 8 faces -x
  { const tw = add(box(12, 38, 12), toon({ color: '#e8dcc8' }), 14, 19.16, -14, cx); const fm = toon({ map: texR(facadeT(201, '#e8dcc8', '#4a6888', 11, 4, true), 1, 1) });
    for (const [x, z, ry] of [[7.98, -14, -Math.PI / 2], [14, -7.98, 0]]) { const f_ = add(new THREE.PlaneGeometry(12, 38), fm, x, 19.16, z, cx, { cast: false }); f_.rotation.y = ry; }
    // bay with residents (3rd floor, z -14)
    const y0 = 3 * 3.45 + 0.9, y1 = y0 + 1.7; G4.bayCX = { y0, y1 }; add(box(0.6, 0.12, 2.6), toon({ color: '#f4f2ec' }), 7.7, y0 - 0.06, -14, cx); add(box(0.6, 0.12, 2.6), toon({ color: '#f4f2ec' }), 7.7, y1 + 0.06, -14, cx);
    for (const z of [-15.3, -12.7]) add(box(0.6, y1 - y0 + 0.24, 0.12), toon({ color: '#f4f2ec' }), 7.7, (y0 + y1) / 2, z, cx);
    add(new THREE.PlaneGeometry(2.6, y1 - y0), toon({ color: '#e8c89a', emissive: '#3a2410' }), 7.96, (y0 + y1) / 2, -14, cx, { cast: false }).rotation.y = -Math.PI / 2;
    }
  // traffic lights + street lamps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const g = grpAt(cx, sx * 6, 0.16, sz * 6); add(cyl(0.09, 0.11, 4.2, 8), MAT.iron, 0, 2.1, 0, g); add(box(0.36, 1.0, 0.3), toon({ color: '#2b2d33' }), 0, 4.4, 0, g);
    for (const [k, col] of [[0, '#ff3a2a'], [1, '#3a2a10'], [2, '#1a3a1a']]) add(new THREE.CircleGeometry(0.1, 12), new THREE.MeshBasicMaterial({ color: col }), 0, 4.72 - k * 0.3, 0.16, g, { cast: false }); }
  for (const z of [20, 44, 68]) for (const s of [-1, 1]) { streetLight(cx, s * 5.8, s * z, s); }
  // stopped cars
  G4.cxCars = [[2.5, 13, 0], [2.5, 19.5, 0], [-2.5, -13, Math.PI], [-2.5, -20, Math.PI], [2.5, 27, 0], [13, -2.5, Math.PI / 2], [20, -2.5, Math.PI / 2], [-13, 2.5, -Math.PI / 2], [-19.5, 2.5, -Math.PI / 2], [-26, 2.5, -Math.PI / 2]].map(([x, z, ry], i) => { const c = carMesh(['#c8302a', '#2e5ea8', '#f2f2f2', '#2b2f36', '#f2c84a', '#3a9a5a', '#e86a3a', '#8a8a92', '#f2f2f2', '#2e5ea8'][i], cx); c.position.set(x, 0.02, z); c.rotation.y = ry; return c; });
  // bus
  { const bus = grpAt(cx, -2.5, 0.02, -34, Math.PI); add(box(2.5, 2.9, 11), toon({ color: '#f2c84a' }), 0, 1.75, 0, bus); add(box(2.52, 0.9, 10.6), winMat, 0, 2.3, 0, bus); for (const z of [-3.8, 3.8]) for (const s of [-1, 1]) { const w = add(cyl(0.5, 0.5, 0.3, 16), toon({ color: '#1e1f24' }), s * 1.2, 0.5, z, bus); w.rotation.z = Math.PI / 2; } }
  // parking lot: x -42..-10, z 12..42
  { const lot = add(new THREE.PlaneGeometry(32, 30), toon({ map: texR(P2.asphalt(25), 4, 4), color: '#8a8a92' }), -26, 0.17, 27, cx, { cast: false }); lot.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 10; k++) for (const z of [17, 35]) { const l = add(new THREE.PlaneGeometry(0.12, 5), zeb, -40 + k * 3, 0.18, z, cx, { cast: false }); l.rotation.x = -Math.PI / 2; }
    G4.lotCars = [[-38.5, 17, '#3a3d44'], [-35.5, 17, '#c8302a'], [-29.5, 17, '#f2f2f2'], [-23.5, 17, '#2e5ea8'], [-44.5, 17, '#8a8a92'], [-38.5, 35, '#3a9a5a'], [-32.5, 35, '#f2c84a'], [-26.5, 35, '#2b2f36'], [-14.5, 35, '#e8e4dc']].map(([x, z, col]) => { const c = carMesh(col, cx); c.position.set(x, 0.18, z); return c; });
    G4.liftCar = carMesh('#e8402a', cx); G4.liftCar.position.set(-26, 0.18, 26);
    const cont = grpAt(cx, -14, 0.18, 27); const ct = document.createElement('canvas'); ct.width = 1024; ct.height = 256; { const g = ct.getContext('2d'); g.fillStyle = '#c8402e'; g.fillRect(0, 0, 1024, 256); for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; g.fillRect(k * 26, 0, 13, 256); } g.fillStyle = '#f4f1ea'; g.font = '900 90px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('CARGO', 512, 160); }
    add(box(2.44, 2.6, 6.1), toon({ map: P.tex(ct) }), 0, 1.3, 0, cont); G4.container = cont;
    G4.crates = [[-12.6, 20.9], [-13.8, 21.3], [-13.2, 21.1]].map(([x, z], k) => { const c = add(box(1.1, 1.1, 1.1), toon({ map: texR(P.planks(50 + k), 1, 1), color: '#d8a868' }), x, 0.73 + (k === 2 ? 1.1 : 0), z, cx); return c; });
    
    for (const [x, z] of [[-41, 26], [-11, 13]]) { const lp = grpAt(cx, x, 0.17, z); add(cyl(0.1, 0.12, 7, 8), MAT.iron, 0, 3.5, 0, lp); add(box(1.2, 0.2, 0.5), MAT.iron, 0, 7, 0, lp); }
    add(box(30, 7, 8), toon({ map: texR(P3.brick(9), 6, 2), color: '#d8c8b8' }), -26, 3.6, 47, cx); }
}

// ================= MACRO GARDEN (x100 scale: 1 m here = 1 cm) =================
const mac = new THREE.Group(); mac.position.set(...PL.MAC); world.add(mac); G4.mac = mac;
{ const gnd = add(new THREE.PlaneGeometry(160, 160), toon({ map: texR(soilT(3), 18, 18), color: '#d8b898' }), 0, 0, -20, mac, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const r = P.rng(5); const pebM = [toon({ color: '#a8a098', roughness: 0.6 }), toon({ color: '#8a7a6a', roughness: 0.7 }), toon({ color: '#c8bca8', roughness: 0.5 }), toon({ color: '#6a5a4a' })];
  for (let k = 0; k < 90; k++) { const x = (r() - 0.5) * 70, z = 6 - r() * 70; if (Math.abs(x) < 4 && z > -16) continue; const s = 0.25 + r() * (r() < 0.15 ? 2.2 : 0.9); const p = add(new THREE.IcosahedronGeometry(s, 1), pebM[k % 4], x, s * 0.3, z, mac); p.scale.set(1.2, 0.6, 1); p.rotation.y = r() * 6; }
  // grass blades: tapered curved strips
  const blade = (h, w, bend) => { const g = new THREE.PlaneGeometry(w, h, 1, 8); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + h / 2, t = y / h; pos.setX(i, pos.getX(i) * (1 - t * 0.92)); pos.setZ(i, bend * t * t * h); pos.setY(i, y); } g.computeVertexNormals(); return g; };
  const bm = [toon({ color: '#5a9a3a', side: THREE.DoubleSide }), toon({ color: '#6aa84a', side: THREE.DoubleSide }), toon({ color: '#4a8a32', side: THREE.DoubleSide }), toon({ color: '#7ab84a', side: THREE.DoubleSide })];
  for (let k = 0; k < 170; k++) { const x = (r() - 0.5) * 80, z = 4 - r() * 80; if (Math.abs(x) < 5 && z > -20 && z < 4) continue; const b = add(blade(5 + r() * 12, 0.35 + r() * 0.4, (r() - 0.5) * 0.5), bm[k % 4], x, 0, z, mac); b.rotation.y = r() * 6.28; }
  // big leaf on the ground + twig + petals
  const lf = add(new THREE.PlaneGeometry(9, 4.5), toon({ map: P.tex(leafT()), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0.5, 0.18, -4, mac, { cast: true }); lf.rotation.set(-Math.PI / 2, 0, 0.35); G4.macLeaf = lf;
  const twig = add(cyl(0.22, 0.3, 14, 8), toon({ color: '#6a4a30' }), -5, 0.3, -9, mac); twig.rotation.set(0, 0.5, Math.PI / 2);
  for (let k = 0; k < 6; k++) { const p = add(new THREE.CircleGeometry(0.8, 12), toon({ color: ['#f4c8d8', '#f8f4f0', '#f2c84a'][k % 3], side: THREE.DoubleSide }), -8 + k * 3.4, 0.05 + k * 0.01, -14 - (k % 2) * 4, mac, { cast: false }); p.rotation.set(-Math.PI / 2, 0, k); p.scale.y = 0.6; }
  // dewdrop + flower stems in the background
  add(new THREE.SphereGeometry(0.35, 16, 12), toon({ color: '#dff4ff', transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.2 }), 2.8, 0.45, -3.2, mac);
  for (let k = 0; k < 5; k++) { const x = -18 + k * 9, z = -30 - (k % 2) * 8; add(cyl(0.3, 0.4, 26, 8), toon({ color: '#5a9a3a' }), x, 13, z, mac); const fl_ = add(new THREE.SphereGeometry(3.5, 14, 10), toon({ color: ['#f2c84a', '#f8f4f0', '#e86a9a'][k % 3] }), x, 26, z, mac); fl_.scale.y = 0.5; }
}

// ================= SCIENCE STAGE =================
const lab = new THREE.Group(); lab.position.set(...PL.LAB); world.add(lab); G4.lab = lab;
{ const fl = add(new THREE.PlaneGeometry(60, 60), toon({ map: texR(gridT(), 60, 60), color: '#ffffff', emissive: '#0a1a30', roughness: 0.25 }), 0, 0, -10, lab, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const cyc_ = add(new THREE.CylinderGeometry(22, 22, 30, 48, 1, true, Math.PI - 1.3, 2.6), toon({ color: '#16264a', side: THREE.BackSide, emissive: '#060c1c' }), 0, 15, 6, lab, { cast: false });
  // lab table (left) + concrete slab (right)
  const tw = toon({ color: '#f4f2ec', roughness: 0.4 }), LT = grpAt(lab, 1.6, 0, 0.7); G4.labTable = LT; add(box(1.8, 0.06, 1.0), tw, 0, 0.9, 0, LT); for (const [dx, dz] of [[-0.82, -0.42], [0.82, -0.42], [-0.82, 0.42], [0.82, 0.42]]) add(box(0.06, 0.88, 0.06), toon({ color: '#8a9098', metalness: 0.5, roughness: 0.3 }), dx, 0.44, dz, LT);
  add(box(1.6, 0.02, 0.8), toon({ color: '#d8e8f0' }), 0, 0.94, 0, LT, { cast: false }); add(box(0.5, 0.03, 0.06), toon({ color: '#f2c84a' }), 0.4, 0.96, 0.3, LT, { cast: false });
  add(box(4.2, 0.28, 2.6), toon({ map: texR(conT(12), 2, 1.3), color: '#c8c4bc' }), 2.0, 0.14, -2, lab);
  // height chart behind
  G4.chart = dynBoard(1.4, 3.2, 256, 600, lab, 4.6, 1.6, -3.4, 0, 'std'); setBoard(G4.chart, 'c', (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#16264a'; g.font = '900 40px Arial Black, Arial'; for (let m = 0; m <= 3; m++) { const y = h - m * h / 3.2 - 6; g.fillRect(0, y - 3, w, 6); if (m) g.fillText(m + ' m', 30, y + 44); } for (let k = 0; k < 32; k++) { const y = h - k * h / 32; g.fillRect(0, y - 1, k % 5 ? 30 : 60, 2); } });
  // HYPOTHETICAL sign
  G4.hypo = dynBoard(3.4, 0.7, 1024, 210, lab, 0, 3.4, -3.6, 0, 'basic'); setBoard(G4.hypo, 'h', (g, w, h) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff7a3a'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#ffb35a'; g.font = '900 118px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HYPOTHETICAL', w / 2, h / 2 + 6); });
  add(cyl(0.01, 0.01, 1.6, 4), toon({ color: '#222' }), -1.4, 4.55, -3.6, lab, { cast: false }); add(cyl(0.01, 0.01, 1.6, 4), toon({ color: '#222' }), 1.4, 4.55, -3.6, lab, { cast: false });
  // diagram screen
  G4.diag = dynBoard(3.2, 4.4, 1440, 1980, lab, 0, 2.6, -6.5, 0, 'basic');
  // lamps + beams
  for (const [x, z] of [[-2.6, -2], [2.0, -2]]) { add(new THREE.ConeGeometry(0.35, 0.5, 16, 1, true), toon({ color: '#2b2f36', side: THREE.DoubleSide }), x, 5.2, z, lab, { cast: false }); lightBeam(x, 2.6, z, 5.0, [0, 0, 0], lab, 1.6, new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); }
}

// ================= SWARM: instanced ant sprites (atlas of drawAnt frames) =================
{ const CW_ = 512, CH_ = 400; const [ac, ag] = cvs(2048, 2048); ag.clearRect(0, 0, 2048, 2048);
  const cell = (i, o) => { const col = i % 4, row = Math.floor(i / 4); ag.save(); ag.beginPath(); ag.rect(col * CW_, row * CH_, CW_, CH_); ag.clip(); ag.translate(col * CW_, row * CH_); ag.scale(CW_ / 1300, CH_ / 1000); T.drawAnt(new T.Pen(ag), o); ag.restore(); };
  for (let k = 0; k < 4; k++) cell(k, { view: 'side', ph: k / 4, ant: k }); // 0-3 side walk
  cell(4, { view: 'side', ph: 0, carry: 'branch' }); cell(5, { view: 'side', ph: 0.5, carry: 'branch' }); cell(6, { view: 'side', ph: 0, carry: 'dirt' }); cell(7, { view: 'side', ph: 0.5, carry: 'dirt' }); // 4-7 carry
  for (let k = 0; k < 4; k++) cell(8 + k, { view: 'top', ph: k / 4, ant: k }); // 8-11 top
  cell(12, { view: 'front', ph: 0, ant: 0 }); cell(13, { view: 'front', ph: 0.5, ant: 1.5 }); cell(14, { view: 'back', ph: 0 }); cell(15, { view: 'back', ph: 0.5 }); // 12-15
  cell(16, { view: 'side', ph: 0, carry: 'scrap' }); cell(17, { view: 'side', ph: 0.5, carry: 'scrap' }); cell(18, { view: 'top', ph: 0, carry: 'leaf' }); cell(19, { view: 'top', ph: 0.5, carry: 'dirt' });
  const tex = new THREE.CanvasTexture(ac); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
  const patch = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = vec2((mod(cell,4.)+uv.x)*0.25, 1. - (floor(cell/4.)+1.)*0.1953125 + uv.y*0.1953125);\n#endif'); };
  const mk = (geo, n) => { const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, fog: true }); mat.onBeforeCompile = patch;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); dm.onBeforeCompile = patch;
    const im = new THREE.InstancedMesh(geo, mat, n); im.customDepthMaterial = dm; im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false; im.userData.ndSkip = true; im.count = 0;
    const ca = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('cell', ca); im.setColorAt(0, new THREE.Color('#ffffff')); scene.add(im); return im; };
  const gUp = new THREE.PlaneGeometry(2.925, 2.25); gUp.translate(0, 2.25 / 2 - 2.25 * 0.025, 0); const gFlat = new THREE.PlaneGeometry(2.925, 2.25);
  G4.swUp = mk(gUp, 700); G4.swFlat = mk(gFlat, 700);
  const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radialT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 }), 700); blobs.userData.ndSkip = true; blobs.frustumCulled = false; blobs.count = 0; blobs.renderOrder = 1; scene.add(blobs); G4.swBlob = blobs; }
const _m4b = new THREE.Matrix4(), _vx = new THREE.Vector3(), _vy = new THREE.Vector3(), _vz = new THREE.Vector3(), _col = new THREE.Color();
const swarmUpdate = (list, f) => { const up = G4.swUp, fl = G4.swFlat, bl = G4.swBlob; let nu = 0, nf = 0, nb = 0; const cp = camera.position;
  const cu = up.geometry.attributes.cell, cf = fl.geometry.attributes.cell;
  for (const a of list || []) { const s = a.s || 1, [x, y, z] = a.p, v = a.v || 'side'; const ph = a.ph || 0, fr = Math.floor(((ph % 1) + 1) % 1 * 4) % 4;
    if (v === 'top' || v === 'wall') { const n = a.n || [0, 1, 0]; _vz.set(...n).normalize(); _vx.set(...(a.d || [1, 0, 0])).normalize(); _vy.crossVectors(_vz, _vx); _m4b.makeBasis(_vx, _vy, _vz).scale(_vy.set(s, s, s)).setPosition(x + n[0] * 0.03, y + n[1] * 0.03, z + n[2] * 0.03);
      fl.setMatrixAt(nf, _m4b); cf.array[nf] = a.c ?? (8 + fr); fl.setColorAt(nf, _col.set(a.tint || '#ffffff')); nf++; continue; }
    const yaw = Math.atan2(cp.x - x, cp.z - z); _vz.set(Math.sin(yaw), 0, Math.cos(yaw)); _vy.set(0, 1, 0); _vx.crossVectors(_vy, _vz); let flip = 1;
    if (v === 'side') { const d = a.d || [1, 0, 0]; if (d[0] * _vx.x + d[2] * _vx.z < 0) flip = -1; }
    _vx.multiplyScalar(flip * s); _vy.multiplyScalar(s); _vz.multiplyScalar(s); _m4b.makeBasis(_vx, _vy, _vz).setPosition(x, y, z); up.setMatrixAt(nu, _m4b);
    cu.array[nu] = a.c ?? (v === 'front' ? 12 + (fr % 2) : v === 'back' ? 14 + (fr % 2) : fr); up.setColorAt(nu, _col.set(a.tint || '#ffffff')); nu++;
    if (a.blob !== false) { _m4b.makeRotationX(-Math.PI / 2).scale(_vx.set(2.4 * s, (v === 'side' ? 0.9 : 1.6) * s, 1)); const yy = Math.atan2(a.d ? a.d[0] : 1, a.d ? a.d[2] : 0); _m4b.premultiply(new THREE.Matrix4().makeRotationY(v === 'side' ? yy - Math.PI / 2 : 0)).setPosition(x, (a.g ?? y) + 0.035, z); bl.setMatrixAt(nb++, _m4b); } }
  up.count = nu; fl.count = nf; bl.count = nb; cu.needsUpdate = true; cf.needsUpdate = true; up.instanceMatrix.needsUpdate = true; fl.instanceMatrix.needsUpdate = true; bl.instanceMatrix.needsUpdate = true;
  if (up.instanceColor) up.instanceColor.needsUpdate = true; if (fl.instanceColor) fl.instanceColor.needsUpdate = true; };

// ---------- diagram painter (square-cube law) ----------
const drawDiag = (g, w, h, D) => { g.fillStyle = '#0e1830'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ac8ff'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 62px Arial Black, Arial'; g.fillText('SIZE \u00d7' + D.k.toFixed(1).replace('.0', ''), w / 2, 92);
  // growing ant icon
  const ks = 0.12 + 0.07 * (D.k - 1); g.save(); g.translate(w / 2 - 650 * ks, 250 - 975 * ks + 60); g.scale(ks, ks); T.drawAnt(new T.Pen(g), { view: 'side', ph: 0.2, sag: D.sag || 0 }); g.restore();
  const base = 860, bw = 190, top = 360, H_ = base - top;
  const bar = (x, val, col, lab, show) => { const hh = Math.min(1, val / 27) * H_ * show; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x - bw / 2, top, bw, H_); g.fillStyle = col; g.fillRect(x - bw / 2, base - hh, bw, hh); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(x - bw / 2, top, bw, H_);
    g.fillStyle = col; g.font = '900 44px Arial Black, Arial'; g.fillText(lab, x, base + 62); g.fillStyle = '#ffffff'; g.font = '900 64px Arial Black, Arial'; if (show > 0.05) g.fillText('\u00d7' + Math.round(val), x, Math.max(top + 70, base - hh - 18)); };
  const k = D.k; bar(w * 0.29, k * k, '#4ad07a', 'STRENGTH', Math.max(0, Math.min(1, D.sa))); bar(w * 0.71, k * k * k, '#ff5a4a', 'WEIGHT', Math.max(0, Math.min(1, D.wa)));
  if (D.warn) { g.save(); g.globalAlpha = D.warn; g.fillStyle = '#ffd24a'; g.strokeStyle = '#0e1830'; g.lineWidth = 14; g.font = '900 70px Arial Black, Arial'; g.translate(w / 2, 470); g.rotate(-0.12); g.strokeText('WEIGHT WINS', 0, 0); g.fillText('WEIGHT WINS', 0, 0); g.restore(); } };
const drawHotel = (g, w, h) => { g.fillStyle = '#1e2a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c84a'; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#f2c84a'; g.textAlign = 'center'; g.font = '900 150px Arial Black, Arial'; g.fillText('ANT HOTEL', w / 2, 210); g.font = '900 120px Arial'; g.fillText('★★★★★', w / 2, 370); g.fillStyle = '#ff6a5a'; g.font = '900 64px Arial Black, Arial'; g.fillText('NO VACANCY', w / 2, 470); };
{ // ANT HOTEL yard sign in front of the hero house
  const sg = grpAt(sub, 8.4, 0.16, -0.75, -Math.PI / 2 + 0.25); add(box(0.08, 1.6, 0.08), MAT.woodD, -0.8, 0.8, 0, sg); add(box(0.08, 1.6, 0.08), MAT.woodD, 0.8, 0.8, 0, sg); G4.hotelSign = sg;
  const b = dynBoard(2.0, 1.0, 1024, 512, sg, 0, 1.45, 0.06, 0, 'std'); setBoard(b, 'h', drawHotel); add(box(2.08, 1.08, 0.06), toon({ color: '#f4f2ec' }), 0, 1.45, 0.0, sg); }

window.__ws4 = (Wd, f, L) => {
  swarmUpdate(Wd.swarm, f);
  // bin lid + spill
  const bl = Wd.binLid || 0; G4.bin.lid.rotation.x = -bl * 2.1; G4.bag.visible = bl > 0.6; G4.bagShadow.visible = bl > 0.6;
  if (Wd.binLift) { const k = Wd.binLift; G4.bin.lid.visible = k < 0.99; } else G4.bin.lid.visible = true;
  // bay curtains (0 = open, 1 = closed)
  { const c = Wd.bayCurt ?? 0, B_ = G4.bay, w = B_.x1 - B_.x0, half = w / 2, op = 0.32 + (half - 0.32) * c; G4.bayCurt[0].scale.x = op; G4.bayCurt[0].position.x = B_.x0 + op / 2; G4.bayCurt[1].scale.x = op; G4.bayCurt[1].position.x = B_.x1 - op / 2; }
  { const c = Wd.kitCurt ?? 0, op = 0.35 + 0.75 * c; G4.kitCurt[0].scale.x = op; G4.kitCurt[0].position.x = -1.3 + op / 2; G4.kitCurt[1].scale.x = op; G4.kitCurt[1].position.x = 1.3 - op / 2; }
  G4.nightOut.visible = !!Wd.night; G4.pendantGlow.visible = !!Wd.night || L.candles !== false; G4.hallGlow.visible = !!Wd.night;
  for (const b of G4.bulbs) b.material.color.set(L.lampsOn ? '#ffe8b0' : '#e8e4dc');
  // fence knocked over
  const fk = Wd.fence ?? 1; G4.fenceKnock.forEach((p, k) => { const t = Math.max(0, Math.min(1, fk * 1.2 - k * 0.1)); p.rotation.x = t * (1.45 + k * 0.05); p.rotation.y = t * (k - 1) * 0.15; });
  // carried car / container
  if (Wd.liftCar) { const [x, y, z, ry, rl] = Wd.liftCar; G4.liftCar.position.set(x, y, z); G4.liftCar.rotation.set(rl || 0, ry, 0); }
  if (Wd.container) { const [x, y, z, ry] = Wd.container; G4.container.position.set(x, y, z); G4.container.rotation.set(0, ry, 0); }
  // hotel sign pop
  const hs = Wd.hotel ?? 0; G4.hotelSign.visible = hs > 0.001; G4.hotelSign.scale.setScalar(Math.max(0.001, hs) * 0.7);
  if (Wd.diag) setBoard(G4.diag, JSON.stringify(Wd.diag), (g, w, h) => { g.save(); g.scale(2, 2); drawDiag(g, w / 2, h / 2, Wd.diag); g.restore(); });
  G4.hypo.mesh.visible = Wd.hypo !== false; G4.diag.mesh.visible = !!Wd.diag;
  G4.macLeaf.visible = true; G4.labTable.visible = !!Wd.labTable; G4.macroFloor.visible = !!Wd.macroFloor;
};
