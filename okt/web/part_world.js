// ================= OKTOBERFEST WORLD =================
const lerpN = (a, b, t) => a + (b - a) * t;
const MAT = {
  grass: toon({ map: texR(P.grass(6), 220, 220), color: '#b4c070' }), dirt: toon({ map: texR(P.dirt(7), 40, 2), color: '#b89a72' }),
  rail: toon({ color: '#f4f2ec' }), wood: toon({ color: '#8a6038' }), woodD: toon({ color: '#5a3a24' }), woodL: toon({ color: '#b08458' }),
  cobble: toon({ map: texR(P3.cobble(2), 4, 30), color: '#c8c0b4' }), roofT: toon({ map: texR(P.roof(9), 3, 3), color: '#c07058' }),
  gold: new THREE.MeshStandardMaterial({ color: '#d8a838', roughness: 0.35, metalness: 0.8 }), red: toon({ color: '#a8222a' }),
  glass: new THREE.MeshBasicMaterial({ color: '#2a3040' }), winLit: new THREE.MeshBasicMaterial({ color: '#ffc874' }), white: toon({ color: '#f4f2ec' }),
  hay: toon({ color: '#d8b860' }), iron: toon({ color: '#3a3836' }), canvas: toon({ color: '#f2ece0' }),
};
const stripeT = (a, b, n = 8, w = 256, h = 256) => { const [c, g] = cvs(w, h); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); } return c; };
const lozT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2e7ed0';
  for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) if ((x + y) % 2 === 0) { const cx = x * 32 + (y % 2) * 16, cy = y * 32; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 16, cy); g.fill(); } return c; };
const textT = (lines, o = {}) => { const W_ = o.w || 1024, H_ = o.h || 256, [c, g] = cvs(W_, H_); g.fillStyle = o.bg || '#f2e6c8'; g.fillRect(0, 0, W_, H_);
  if (o.border !== false) { g.strokeStyle = o.bd || '#5a3418'; g.lineWidth = o.bw || 14; g.strokeRect(8, 8, W_ - 16, H_ - 16); }
  g.fillStyle = o.fg || '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => { const [t, sz] = Array.isArray(ln) ? ln : [ln, o.size || 110]; g.font = `bold ${sz}px Georgia, serif`; g.fillText(t, W_ / 2, H_ * (i + 0.5) / lines.length + (o.dy || 0)); }); return c; };
const stdT = (c, rx_ = 1, ry_ = 1, extra = {}) => toon({ map: texR(c, rx_, ry_), ...extra });
const gable = (parent, x, z, w, d, h, rh, mat, roofMat, ry = 0) => { // house body + pitched roof, ridge along z
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); add(tbox(w, h, d, 3), mat, 0, h / 2, 0, g);
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, rh)]); const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -d / 2 - 0.3);
  const r = add(rg, roofMat, 0, h, 0, g); return g; };
const confettiSys = (() => { const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), r = P.rng(5), pal = ['#e84a5a', '#f2c84a', '#4aa8e8', '#f4f4f4', '#6ad08a', '#c86ae0'].map((x) => new THREE.Color(x));
  for (let i = 0; i < n; i++) { pos[i * 3] = r() * 16 - 8; pos[i * 3 + 1] = r() * 8; pos[i * 3 + 2] = r() * 16 - 8; const c = pal[i % pal.length]; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, depthWrite: false })); m.userData.base = pos.slice(); m.frustumCulled = false; scene.add(m); return m; })();
const dyn = []; // dynamic text boards: { mesh, ctx, tex, key }
const dynBoard = (w, h, pw, ph, parent, x, y, z, ry = 0, mat = 'std') => { const [c, g] = cvs(pw, ph); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = add(new THREE.PlaneGeometry(w, h), mat === 'basic' ? new THREE.MeshBasicMaterial({ map: t }) : toon({ map: t }), x, y, z, parent, { cast: false }); m.rotation.y = ry; const o = { mesh: m, g, c, t, key: '' }; dyn.push(o); return o; };
const setBoard = (o, key, fn) => { if (o.key === key) return; o.key = key; o.g.save(); fn(o.g, o.c.width, o.c.height); o.g.restore(); o.t.needsUpdate = true; };

// ---------- deciduous autumn trees (clustered crowns, smooth lit) ----------
const crownGeo = (seed) => { const r = P.rng(seed), list = []; for (let i = 0; i < 7; i++) { const g = new THREE.IcosahedronGeometry(1.6 + r() * 1.1, 1); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const s = 1 + (r() - 0.5) * 0.22; p.setXYZ(k, p.getX(k) * s, p.getY(k) * s, p.getZ(k) * s); } g.computeVertexNormals();
    list.push(tr(g, (r() - 0.5) * 3.2, 6 + r() * 3.4, (r() - 0.5) * 3.2)); } return merge(list); };
const trunkGeo = merge([tr(new THREE.CylinderGeometry(0.25, 0.42, 6.5, 7), 0, 3.25, 0), tr(new THREE.CylinderGeometry(0.1, 0.18, 3, 5), 0.8, 6.5, 0, 1, 1, 1, 0)]);
const treeField = (parent, list, pal) => { const groups = [crownGeo(3), crownGeo(7), crownGeo(11)]; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), cc = new THREE.Color(), r = P.rng(99);
  groups.forEach((cg, gi) => { const sub = list.filter((_, i) => i % 3 === gi); if (!sub.length) return; const im = new THREE.InstancedMesh(cg, toon({ color: '#ffffff' }), sub.length), it = new THREE.InstancedMesh(trunkGeo, toon({ color: '#5a4030' }), sub.length);
    sub.forEach(([x, z, s], i) => { q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); s4.set(s, s * (0.9 + r() * 0.3), s); p4.set(x, 0, z); m4.compose(p4, q4, s4); im.setMatrixAt(i, m4); it.setMatrixAt(i, m4); im.setColorAt(i, cc.set(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.85 + r() * 0.3)); });
    for (const m of [im, it]) { m.castShadow = true; m.receiveShadow = true; parent.add(m); } }); };
const AUTUMN = ['#c8862a', '#d8a83a', '#a8b040', '#b85a28', '#8a9a3a', '#e0b84a', '#6f8a36'];

// ---------- Frauenkirche-like twin towers + town silhouette (shared builder) ----------
const onion = (s) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(s * (0.95 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.55) + 0.04), s * 2.2 * t)); } return new THREE.LatheGeometry(pts, 20); };
const church = (parent, x, z, s = 1, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; parent.add(g);
  const brickM = toon({ map: texR(P3.brick(3, 14, 40, 46), 6, 12), color: '#d8987a' }), domeM = toon({ color: '#5a8a6a', roughness: 0.5 });
  add(tbox(20, 30, 60, 4), brickM, 0, 15, 18, g); const rg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-10.5, 0), new THREE.Vector2(10.5, 0), new THREE.Vector2(0, 16)]), { depth: 61, bevelEnabled: false }); rg.translate(0, 0, -12.5); add(rg, MAT.roofT, 0, 30, 0, g);
  for (const sx of [-6, 6]) { add(tbox(9, 70, 9, 4), brickM, sx, 35, -14, g); add(new THREE.CylinderGeometry(4.6, 4.6, 6, 16), brickM, sx, 72, -14, g); add(onion(4.6), domeM, sx, 75, -14, g);
    add(new THREE.CylinderGeometry(0.3, 0.3, 6, 6), MAT.gold, sx, 87, -14, g); add(new THREE.SphereGeometry(0.8, 10, 8), MAT.gold, sx, 85, -14, g);
    for (let k = 0; k < 3; k++) add(new THREE.PlaneGeometry(1.6, 4), MAT.glass, sx, 22 + k * 15, -9.45, g, { cast: false }); }
  return g; };

// ================= MEADOW (Theresienwiese, 1810/1811) =================
const meadow = new THREE.Group(); meadow.position.set(...PL.MEADOW); world.add(meadow);
{ const g = new THREE.PlaneGeometry(2600, 2600, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, smooth(150, 600, d) * (10 * Math.sin(x * 0.006) * Math.cos(z * 0.005) + 12)); } g.computeVertexNormals(); add(g, MAT.grass, 0, 0, 0, meadow, { cast: false });
  // racetrack straight along x, rails both sides
  const tk = add(new THREE.PlaneGeometry(420, 10), MAT.dirt, 0, 0.03, 0, meadow, { cast: false }); tk.rotation.x = -Math.PI / 2;
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), MAT.rail, 2 * 141); let k = 0; const m4 = new THREE.Matrix4();
  for (const zz of [-5.6, 5.6]) { for (let x = -210; x <= 210; x += 3) { m4.makeTranslation(x, 0.6, zz); post.setMatrixAt(k++, m4); } add(box(420, 0.12, 0.08), MAT.rail, 0, 1.1, zz, meadow); add(box(420, 0.08, 0.06), MAT.rail, 0, 0.6, zz, meadow); }
  post.count = k; post.castShadow = true; meadow.add(post);
  // finish post + flags
  add(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), MAT.white, 0, 3, -6.2, meadow); const fl = add(new THREE.PlaneGeometry(1.6, 1.0), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), 0.8, 5.4, -6.2, meadow, { cast: false });
  // royal pavilion (north side)
  const pv = new THREE.Group(); pv.position.set(0, 0, -15); meadow.add(pv); window.__pav = pv;
  add(box(12, 1.4, 7), MAT.woodD, 0, 0.7, 0, pv); add(box(12.2, 0.12, 7.2), stdT(stripeT('#a8222a', '#8a1a22', 2), 1, 1), 0, 1.45, 0, pv);
  for (const [x, z] of [[-5.6, -3.2], [5.6, -3.2], [-5.6, 3.2], [5.6, 3.2]]) add(new THREE.CylinderGeometry(0.16, 0.16, 4.8, 10), MAT.gold, x, 3.8, z, pv);
  const canT = stdT(stripeT('#2e7ed0', '#f6f6f6', 16, 512, 64), 1, 1, { side: THREE.DoubleSide });
  const cg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-6.8, 0), new THREE.Vector2(6.8, 0), new THREE.Vector2(0, 2.6)]), { depth: 8, bevelEnabled: false }); cg.translate(0, 0, -4); add(cg, canT, 0, 6.2, 0, pv);
  for (let i = 0; i < 13; i++) { const sc = add(new THREE.ConeGeometry(0.5, 0.7, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), -6 + i, 5.9, 4.05, pv, { cast: false }); sc.rotation.x = Math.PI; }
  const crown = add(new THREE.PlaneGeometry(2.4, 1.6), stdT(textT(['♛'], { bg: '#2e7ed0', fg: '#f2c84a', size: 200, w: 300, h: 200, bd: '#f2c84a' })), 0, 7.4, 4.06, pv, { cast: false });
  add(box(12, 1.0, 0.1), stdT(lozT(), 6, 0.5), 0, 0.9, 3.55, pv, { cast: false });
  for (const x of [-7.5, 7.5]) { add(new THREE.CylinderGeometry(0.08, 0.08, 10, 6), MAT.white, x, 5, 2, pv); const f2 = add(new THREE.PlaneGeometry(2.2, 1.3), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), x + (x > 0 ? 1.1 : -1.1), 9.2, 2, pv, { cast: false }); }
  // spectators: painted crowd strips (two textures alternate = cheering)
  // grandstand crowd: varied, animated faces (3 poses cycle) -- cheering, gasping, laughing, waving hats
  const crowdT = (seed, v) => { const [c, g] = cvs(2048, 256), r = P.rng(seed); const cols = ['#2a4a8a', '#8a2a3a', '#2a6a4a', '#c9a040', '#f2efe6', '#5a3a22', '#6a4a8a', '#c0453a', '#3a3a48', '#2e7ed0', '#d86a2a'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 70; i++) { const x = (i + r() * 0.6) * 2048 / 70 + row * 9, s = 0.8 + row * 0.15 + r() * 0.15, col = cols[Math.floor(r() * cols.length)], ph = (Math.floor(r() * 3) + v) % 3, jmp = ph === 1 ? -8 * s : 0, y = 120 + row * 40 + jmp;
      const hat = r() < 0.5, hatCol = ['#2a2a30', '#3a4a2a', '#5a3a22', '#8a2a3a'][Math.floor(r() * 4)], mouthK = Math.floor(r() * 3);
      g.lineWidth = 3; g.strokeStyle = '#1a1418'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 40 * s, 14 * s, 30 * s, 0, 0, 7); g.fill(); g.stroke();
      const armUp = ph !== 0 || r() < 0.3; g.lineCap = 'round';
      if (armUp) { const sw = ph === 2 ? 8 * s : 0; g.beginPath(); g.moveTo(x - 10 * s, y + 20 * s); g.lineTo(x - 20 * s - sw, y - 16 * s); g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + 20 * s + sw, y - 16 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
      g.fillStyle = '#f8f2ea'; g.beginPath(); g.ellipse(x, y, 13 * s, 15 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1a1418';
      if (ph === 1 && mouthK === 0) { g.beginPath(); g.arc(x - 5 * s, y - 2, 2.6 * s, 0, 7); g.arc(x + 5 * s, y - 2, 2.6 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 7 * s, 3.5 * s, 4.5 * s, 0, 0, 7); g.fill(); } // gasp O_O
      else { g.lineWidth = 2; g.beginPath(); g.arc(x - 5 * s, y - 1, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(x + 7.6 * s, y - 1); g.arc(x + 5 * s, y - 1, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 3;
        if (mouthK === 2 || ph === 2) { g.fillStyle = '#5a1e28'; g.beginPath(); g.arc(x, y + 4 * s, 6 * s, 0, Math.PI); g.closePath(); g.fill(); } else { g.lineWidth = 2; g.beginPath(); g.arc(x, y + 3 * s, 5 * s, 0.2, Math.PI - 0.2); g.stroke(); g.lineWidth = 3; } }
      if (hat) { g.fillStyle = hatCol; const hy = (armUp && ph === 2 && r() < 0.7) ? y - 40 * s : y - 16 * s, hx = hy < y - 20 * s ? x + 20 * s : x; g.fillRect(hx - 15 * s, hy, 30 * s, 5 * s); g.fillRect(hx - 9 * s, hy - 10 * s, 18 * s, 11 * s); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); return t; };
  const cT = [crowdT(21, 0), crowdT(21, 1), crowdT(21, 2)]; const crowdMat = new THREE.MeshStandardMaterial({ map: cT[0], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }); window.__crowd = { mat: crowdMat, T: cT };
  for (const [zz, x0, x1, y0] of [[-7.2, -150, -8, 0], [-7.2, 8, 150, 0], [-9.6, -150, -8, 0.5], [-9.6, 8, 150, 0.5], [7.4, -150, -50, 0], [7.4, 30, 150, 0], [9.8, -150, -50, 0.5], [9.8, 30, 150, 0.5], [12.4, -150, -50, 1.0], [12.4, 30, 150, 1.0]]) {
    const w = x1 - x0, m = add(new THREE.PlaneGeometry(w, 2.4), crowdMat, (x0 + x1) / 2, 1.2 + y0, zz, meadow, { cast: false }); m.userData.ndSkip = true; m.material = crowdMat; }
  // THERESIENWIESE sign
  const sg = new THREE.Group(); sg.position.set(14, 0, 7.0); sg.rotation.y = -0.25; meadow.add(sg); window.__sign = sg; for (const x of [-1.2, 1.2]) add(box(0.14, 2.6, 0.14), MAT.woodD, x, 1.3, 0, sg);
  add(box(2.8, 1.0, 0.08), MAT.woodD, 0, 2.1, -0.05, sg); add(new THREE.PlaneGeometry(2.7, 0.9), stdT(textT([['THERESIENWIESE', 88], ['~ Therese\'s Meadow ~', 58]], { bg: '#f2e6c8', w: 1024, h: 340 })), 0, 2.1, 0.0, sg, { cast: false });
  // waiting sign for the years montage + banner "AGAIN NEXT YEAR!"
  window.__years = dynBoard(2.4, 1.2, 640, 320, meadow, -18, 2.0, 7.2, 0.15); for (const x of [-19.1, -16.9]) add(box(0.12, 2.6, 0.12), MAT.woodD, x, 1.3, 7.15, meadow);
  const bn = new THREE.Group(); bn.position.set(-40, 0, 9); meadow.add(bn); window.__banner = bn; for (const x of [-2.6, 2.6]) add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), MAT.woodD, x, 1.6, 0, bn);
  add(new THREE.PlaneGeometry(5.2, 1.1), stdT(textT([['AGAIN NEXT YEAR!', 116]], { bg: '#f6f2ea', fg: '#2e5ea8', bd: '#2e7ed0', w: 1300, h: 280 }), 1, 1, { side: THREE.DoubleSide }), 0, 2.6, 0, bn, { cast: false });
  // Munich on the horizon (north-east), trees ringing the meadow, Alps far south
  church(meadow, 120, -330, 1.0, 0.3); const r = P.rng(8);
  for (let i = 0; i < 46; i++) { const x = -60 + i * 9 + r() * 6, z = -300 - r() * 70, w = 8 + r() * 8, h = 10 + r() * 12; gable(meadow, x, z, w, 10, h, 5 + r() * 3, toon({ map: texR(P.plaster(8 + i, 30 + r() * 20), 2, 2), color: ['#f2e2c4', '#f0d0b8', '#e8e6d0', '#f4d890'][i % 4] }), MAT.roofT, r() * 0.4 - 0.2); }
  church(meadow, -90, -360, 0.7, -0.2);
  const tl = []; for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = 140 + r() * 260, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -250 && x > -120 && x < 260) continue; tl.push([x, z, 1.4 + r() * 0.9]); }
  for (let i = 0; i < 40; i++) tl.push([-210 + i * 11 + r() * 5, 60 + r() * 20, 1.2 + r() * 0.6]);
  treeField(meadow, tl, AUTUMN);
}
// ---- 1811 agricultural fair (same meadow, south-west), shown only for 1811 shots ----
const fair = new THREE.Group(); fair.position.set(-30, 0, 18); meadow.add(fair); fair.visible = false;
{ window.__arch = dynBoard(7.4, 1.4, 1400, 270, fair, 0, 4.6, 6.1, 0); for (const x of [-3.9, 3.9]) { add(box(0.5, 5.4, 0.5), MAT.woodD, x, 2.7, 6, fair); add(new THREE.ConeGeometry(0.45, 0.9, 4), MAT.red, x, 5.85, 6, fair); }
  add(box(8.4, 0.3, 0.4), MAT.woodD, 0, 3.75, 6, fair); for (let i = 0; i < 18; i++) add(new THREE.SphereGeometry(0.16, 8, 6), toon({ color: ['#e04a4a', '#f2c84a', '#4a9a4a'][i % 3] }), -3.6 + i * 0.42, 3.55 + 0.12 * Math.sin(i), 6.25, fair, { cast: false });
  // pens
  const fence = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5); for (let i = 0; i <= n; i++) add(box(0.1, 1.0, 0.1), MAT.woodD, lerpN(x0, x1, i / n), 0.5, lerpN(z0, z1, i / n), fair);
    for (const y of [0.4, 0.85]) { const m = add(box(Math.hypot(x1 - x0, z1 - z0), 0.07, 0.05), MAT.wood, (x0 + x1) / 2, y, (z0 + z1) / 2, fair); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } };
  for (const px of [-9, -3]) { fence(px - 2.6, -3, px + 2.6, -3); fence(px - 2.6, -3, px - 2.6, 2); fence(px + 2.6, -3, px + 2.6, 2); }
  for (let i = 0; i < 6; i++) { const h = add(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 14), MAT.hay, 3 + (i % 3) * 1.2, 0.55, -2 + Math.floor(i / 3) * 1.3, fair); h.rotation.z = Math.PI / 2; }
  // produce stall
  const st = new THREE.Group(); st.position.set(6, 0, 1.5); fair.add(st); add(box(4, 0.9, 1.4), MAT.wood, 0, 0.45, 0, st);
  for (const x of [-1.9, 1.9]) for (const z of [-0.6, 0.6]) add(box(0.1, 2.6, 0.1), MAT.woodD, x, 1.3, z, st);
  add(box(4.4, 0.08, 2.0), stdT(stripeT('#2e7ed0', '#f6f6f6', 10), 1, 1), 0, 2.65, 0, st);
  const veg = (x, z, col, rr, sy, n) => { for (let i = 0; i < n; i++) { const m = add(new THREE.SphereGeometry(rr, 12, 9), toon({ color: col }), x + (i % 3 - 1) * rr * 1.8, 0.95 + rr * sy, z + (Math.floor(i / 3) - 0.5) * rr * 1.8, st); m.scale.y = sy; } };
  veg(-1.3, 0, '#e8822a', 0.22, 0.75, 6); veg(0, 0, '#7ab84a', 0.18, 1, 6); veg(1.3, 0, '#c84a3a', 0.12, 1, 9);
  for (let i = 0; i < 5; i++) { const sh = add(new THREE.ConeGeometry(0.35, 1.6, 10), MAT.hay, -2.6 + i * 0.4, 0.8, 1.2, st); sh.rotation.z = Math.PI; sh.position.y = 0.8; }
  const prize = add(new THREE.CircleGeometry(0.3, 20), stdT(textT([['1st', 120]], { bg: '#2e7ed0', fg: '#f2c84a', w: 256, h: 256, bd: '#f2c84a' })), 0, 1.7, 0.72, st, { cast: false });
  // bunting lines
  for (let j = 0; j < 3; j++) for (let i = 0; i < 24; i++) { const t = i / 23, x = -12 + t * 24, y = 4.6 - 0.9 * Math.sin(Math.PI * t), z = -6 + j * 4; const f2 = add(new THREE.ConeGeometry(0.22, 0.45, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), x, y, z, fair, { cast: false }); f2.rotation.x = Math.PI; }
}

// ================= MUNICH STREET (1810) =================
const street = new THREE.Group(); street.position.set(...PL.STREET); world.add(street);
{ const gr = add(new THREE.PlaneGeometry(14, 240), MAT.cobble, 0, 0, -60, street, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const sw = add(new THREE.PlaneGeometry(400, 400), MAT.grass, 0, -0.02, -60, street, { cast: false }); sw.rotation.x = -Math.PI / 2;
  const r = P.rng(31), cols = ['#f2d890', '#f0c8b0', '#dfe8c8', '#f4ece0', '#e8b890', '#cfe0e8', '#f2e0a8'];
  for (const side of [-1, 1]) { let z = 14; let i = 0; while (z > -150) { const w = 7 + r() * 3, h = 11 + r() * 6, d = 12, x = side * (7 + d / 2);
      const col = cols[(i + (side > 0 ? 3 : 0)) % cols.length], wall = toon({ map: texR(P.plaster(40 + i + (side > 0 ? 50 : 0), 30 + r() * 20), 2, 2), color: col });
      const g = gable(street, x, z - w / 2, d, w, h, 5 + r() * 2, wall, MAT.roofT, Math.PI / 2);
      // windows facing the street
      const fx = side * 7 - side * 0.02; for (let fl = 0; fl < Math.floor((h - 2) / 3); fl++) for (let k = 0; k < Math.floor(w / 2.3); k++) {
        const zz = z - 1.4 - k * 2.3, yy = 2.6 + fl * 3; const wm = add(new THREE.PlaneGeometry(1.0, 1.5), fl === 0 && k % 2 ? MAT.woodD : MAT.glass, fx - side * 0.01, yy, zz, street, { cast: false }); wm.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        const fr = add(box(0.08, 1.7, 1.2), MAT.white, fx, yy, zz, street, { cast: false });
        if (fl > 0) for (const s2 of [-1, 1]) { const sh = add(box(0.06, 1.5, 0.5), toon({ color: '#3f6a4a' }), fx - side * 0.04, yy, zz + s2 * 0.8, street, { cast: false }); }
        if (fl === 1 && k === 0 && r() < 0.6) { const fg = add(new THREE.PlaneGeometry(1.4, 0.9), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), fx - side * 0.8, yy + 1.2, zz, street, { cast: false }); fg.rotation.y = Math.PI / 2; } }
      z -= w + 0.05; i++; } }
  // bunting across the street, flower garlands, beer tables
  for (let j = 0; j < 9; j++) { const zz = 6 - j * 14; for (let i = 0; i < 22; i++) { const t = i / 21, x = -7 + t * 14, y = 8.2 - 1.3 * Math.sin(Math.PI * t); const f2 = add(new THREE.ConeGeometry(0.26, 0.55, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), x, y, zz, street, { cast: false }); f2.rotation.x = Math.PI; } }
  for (let j = 0; j < 6; j++) { const zz = -4 - j * 12, x = j % 2 ? 4.4 : -4.4; add(box(1.0, 0.08, 4.4), MAT.woodL, x, 0.78, zz, street); for (const s2 of [-1, 1]) add(box(0.1, 0.76, 4.0), MAT.woodD, x, 0.38, zz, street, { cast: false }); for (const s2 of [-1, 1]) add(box(0.36, 0.06, 4.4), MAT.woodL, x + s2 * 0.85, 0.46, zz, street);
    for (let k = 0; k < 4; k++) { const st = add(new THREE.CylinderGeometry(0.09, 0.08, 0.22, 10), toon({ color: '#d8b048' }), x + (k % 2 ? 0.2 : -0.2), 0.93, zz - 1.5 + k, street, { cast: false }); } }
  church(street, 0, -175, 0.9, Math.PI);
}

// ================= PALACE HALL (wedding) =================
const palace = new THREE.Group(); palace.position.set(...PL.PALACE); world.add(palace);
{ const chk = (() => { const [c, g] = cvs(512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e0d0' : '#5a4a48'; g.fillRect(x * 64, y * 64, 64, 64); } return c; })();
  const fl = add(new THREE.PlaneGeometry(18, 26), new THREE.MeshStandardMaterial({ map: texR(chk, 4, 6), roughness: 0.3, metalness: 0.05 }), 0, 0, -3, palace, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const ce = add(new THREE.PlaneGeometry(18, 26), toon({ color: '#f0e2c0' }), 0, 9, -3, palace, { cast: false }); ce.rotation.x = Math.PI / 2;
  const wallM = toon({ map: texR(P4.damask(5, '#8a2a3a'), 6, 3) }), panelM = toon({ color: '#f2e8d4' });
  for (const [x, z, w, ry] of [[-9, -3, 26, Math.PI / 2], [9, -3, 26, -Math.PI / 2], [0, -16, 18, 0], [0, 10, 18, Math.PI]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; palace.add(g);
    add(new THREE.PlaneGeometry(w, 6), wallM, 0, 5.5, 0, g, { cast: false }); add(new THREE.PlaneGeometry(w, 2.5), panelM, 0, 1.25, 0.01, g, { cast: false }); add(box(w, 0.25, 0.15), MAT.gold, 0, 2.5, 0.05, g); add(box(w, 0.4, 0.3), MAT.gold, 0, 8.8, 0.1, g); }
  for (const s of [-1, 1]) for (let z = 6; z >= -14; z -= 4) { add(new THREE.CylinderGeometry(0.42, 0.48, 8.2, 18), toon({ color: '#f4ecdc' }), s * 8.3, 4.1, z, palace); add(box(1.2, 0.4, 1.2), MAT.gold, s * 8.3, 8.4, z, palace); add(box(1.2, 0.3, 1.2), MAT.gold, s * 8.3, 0.15, z, palace); }
  // tall windows on the east wall with light shafts
  for (let z = 4; z >= -12; z -= 4) { const w = add(new THREE.PlaneGeometry(2.0, 5.0), new THREE.MeshBasicMaterial({ color: '#fff4d8' }), 8.95, 4.6, z - 2, palace, { cast: false }); w.rotation.y = -Math.PI / 2; w.userData.ndSkip = true;
    const fr = add(box(0.1, 5.2, 0.12), MAT.gold, 8.9, 4.6, z - 2, palace, { cast: false }); lightBeam(4.5, 2.6, z - 2.6, 10, [0, 0, 1.05], palace, 1.1, new THREE.MeshBasicMaterial({ color: '#ffe8b8', transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); }
  // red carpet, dais, thrones, Bavarian banner
  const cp = add(new THREE.PlaneGeometry(3.2, 22), toon({ color: '#a8222a' }), 0, 0.02, -2, palace, { cast: false }); cp.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const b = add(new THREE.PlaneGeometry(0.2, 22), MAT.gold, s * 1.6, 0.025, -2, palace, { cast: false }); b.rotation.x = -Math.PI / 2; }
  add(box(10, 0.35, 3.5), toon({ color: '#a8222a' }), 0, 0.17, -13.8, palace); add(box(8, 0.35, 2.6), toon({ color: '#a8222a' }), 0, 0.52, -14.2, palace);
  for (const x of [-1.4, 1.4]) { add(box(1.2, 0.6, 1.0), toon({ color: '#b8283a' }), x, 1.0, -14.6, palace); add(box(1.2, 2.2, 0.2), MAT.gold, x, 1.8, -15.1, palace); add(new THREE.SphereGeometry(0.22, 10, 8), MAT.gold, x, 3.0, -15.1, palace); }
  add(new THREE.PlaneGeometry(6, 5), stdT(lozT(), 4, 3.4, { side: THREE.DoubleSide }), 0, 5.6, -15.95, palace, { cast: false });
  add(new THREE.PlaneGeometry(2.6, 1.8), stdT(textT(['♛'], { bg: '#2e7ed0', fg: '#f2c84a', size: 200, w: 300, h: 200, bd: '#f2c84a' })), 0, 7.6, -15.9, palace, { cast: false });
  // chandeliers
  for (const z of [3, -4, -11]) { const cg = new THREE.Group(); cg.position.set(0, 6.6, z); palace.add(cg); add(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 4), MAT.gold, 0, 1.2, 0, cg, { cast: false }); const ring = add(new THREE.TorusGeometry(1.0, 0.06, 8, 32), MAT.gold, 0, 0, 0, cg, { cast: false }); ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; add(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6), MAT.white, Math.cos(a), 0.12, Math.sin(a), cg, { cast: false }); glowAt(Math.cos(a), 0.3, Math.sin(a), cg, 0.7); }
    const pl = new THREE.PointLight('#ffcf8a', 6, 14, 1.5); pl.position.set(0, 0, 0); cg.add(pl); }
  // garlands of flowers along the walls
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const z = 7 - i * 0.6, y = 7.6 - 0.5 * Math.abs(Math.sin(i * 0.52)); add(new THREE.SphereGeometry(0.16, 8, 6), toon({ color: ['#f2a8b8', '#f6f2ea', '#e84a6a'][i % 3] }), s * 8.75, y, z, palace, { cast: false }); }
  // easel with the finale programme (dynamic), calendar on the west wall (dynamic)
  const ez = new THREE.Group(); ez.position.set(3.2, 0, -7.5); ez.rotation.y = -0.35; palace.add(ez); for (const [x, rz] of [[-0.75, 0.08], [0.75, -0.08]]) { const l = add(box(0.08, 3.2, 0.08), MAT.woodD, x, 1.6, 0, ez); l.rotation.z = rz; }
  const back = add(box(0.08, 2.6, 0.08), MAT.woodD, 0, 1.3, -0.5, ez); back.rotation.x = -0.2; add(box(1.8, 0.08, 0.2), MAT.woodD, 0, 1.15, 0.05, ez);
  window.__board = dynBoard(1.7, 2.1, 700, 860, ez, 0, 2.25, 0.08, 0);
  window.__cal = dynBoard(0.8, 1.1, 440, 600, palace, -8.9, 2.0, 4.5, Math.PI / 2);
}

// ================= OKTOBERFEST TODAY (dusk) =================
const modern = new THREE.Group(); modern.position.set(...PL.MODERN); world.add(modern);
{ const gr = add(new THREE.PlaneGeometry(600, 600), toon({ map: texR(P.dirt(17), 80, 80), color: '#c4b8b4' }), 0, 0, 0, modern, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const tent = (x, z, ry, name, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; modern.add(g);
    add(tbox(40, 9, 30, 4), toon({ map: texR(P.planks(3, Math.PI / 2), 6, 2), color: '#e8d0a8' }), 0, 4.5, -15, g);
    const rg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-20.5, 0), new THREE.Vector2(20.5, 0), new THREE.Vector2(0, 7)]), { depth: 31, bevelEnabled: false }); rg.translate(0, 0, -30.5); add(rg, stdT(stripeT('#2e7ed0', '#f6f6f6', 24, 1024, 64), 1, 1), 0, 9, 0, g);
    // facade: tall gable with sign + lit windows + entrance
    add(box(18, 15, 0.6), toon({ color: col }), 0, 7.5, 0.3, g); const fg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 5)]), { depth: 0.6, bevelEnabled: false }); add(fg, toon({ color: col }), 0, 15, 0, g);
    add(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: texR(textT([[name, 150]], { bg: '#20402e', fg: '#f6e2a0', bd: '#f2c84a', w: 1400, h: 320 }), 1, 1) }), 0, 12.4, 0.62, g, { cast: false });
    for (let k = -3; k <= 3; k++) if (k !== 0) for (const y of [3.2, 7.4]) { const w = add(new THREE.PlaneGeometry(1.6, 2.2), MAT.winLit, k * 2.4, y, 0.62, g, { cast: false }); w.userData.ndSkip = true; }
    const door = add(new THREE.PlaneGeometry(3.4, 4.2), MAT.winLit, 0, 2.1, 0.62, g, { cast: false }); door.userData.ndSkip = true; glowAt(0, 2.4, 1.6, g, 5);
    for (let k = 0; k < 30; k++) { const t = k / 29; const b = add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), -9 + t * 9 * (t < 0.5 ? 1 : 1), 15 + 5 * (1 - Math.abs(t * 2 - 1)), 0.7, g, { cast: false }); b.position.x = -9 + t * 18; }
    return g; };
  tent(-24, -10, Math.PI / 2, 'FESTZELT', '#f2ead6'); tent(24, -40, -Math.PI / 2, 'FESTHALLE', '#e8d8c0'); tent(-24, -58, Math.PI / 2, 'BAVARIA ZELT', '#f0e4cc');
  // ferris wheel
  const fw = new THREE.Group(); fw.position.set(12, 27, -110); modern.add(fw); const wheel = new THREE.Group(); fw.add(wheel); window.__wheel = wheel;
  for (const zz of [-1, 1]) { const rim = add(new THREE.TorusGeometry(24, 0.35, 8, 72), toon({ color: '#e8e8f0' }), 0, 0, zz, wheel, { cast: false }); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; const sp = add(new THREE.CylinderGeometry(0.12, 0.12, 24, 5), toon({ color: '#d8d8e0' }), Math.cos(a) * 12, Math.sin(a) * 12, 0, wheel, { cast: false }); sp.rotation.z = a - Math.PI / 2;
    const gd = add(box(2.2, 2.4, 2.2), toon({ color: ['#e04a4a', '#f2c84a', '#2e7ed0', '#4ab86a'][i % 4] }), Math.cos(a) * 24, Math.sin(a) * 24 - 1.6, 0, wheel); gd.userData.gondola = true;
    for (let k = 0; k < 4; k++) { const aa = a + k / 4 * (6.28 / 24); add(new THREE.SphereGeometry(0.25, 6, 5), new THREE.MeshBasicMaterial({ color: ['#fff2a0', '#ff8ab0', '#a0e0ff'][(i + k) % 3] }), Math.cos(aa) * 24.4, Math.sin(aa) * 24.4, 1.2, wheel, { cast: false }); } }
  for (const s of [-1, 1]) { const leg = add(box(0.8, 30, 0.8), toon({ color: '#c8c8d0' }), s * 8, -14, 3, fw); leg.rotation.z = s * 0.28; const leg2 = add(box(0.8, 30, 0.8), toon({ color: '#c8c8d0' }), s * 8, -14, -3, fw); leg2.rotation.z = s * 0.28; }
  // carousel
  const car = new THREE.Group(); car.position.set(14, 0, -18); modern.add(car); window.__carousel = car; add(new THREE.CylinderGeometry(7, 7, 0.6, 32), toon({ color: '#c84a4a' }), 0, 0.3, 0, car);
  add(new THREE.ConeGeometry(7.8, 3.2, 24), stdT(stripeT('#e84a5a', '#f6f2ea', 24, 1024, 64), 1, 1), 0, 6.8, 0, car); add(new THREE.CylinderGeometry(0.8, 0.8, 5, 16), MAT.gold, 0, 3, 0, car);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; add(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 6), MAT.gold, Math.cos(a) * 5.6, 2.9, Math.sin(a) * 5.6, car, { cast: false }); add(box(0.4, 0.9, 1.4), toon({ color: ['#f6f2ea', '#e8c040', '#8ac0e8'][i % 3] }), Math.cos(a) * 5.6, 1.6 + 0.3 * Math.sin(i), Math.sin(a) * 5.6, car).rotation.y = -a;
    add(new THREE.SphereGeometry(0.18, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), Math.cos(a) * 7.6, 5.2, Math.sin(a) * 7.6, car, { cast: false }); }
  // string lights over the avenue + stalls
  for (let j = 0; j < 12; j++) { const zz = 10 - j * 9; for (let i = 0; i < 26; i++) { const t = i / 25, b = add(new THREE.SphereGeometry(0.14, 6, 5), new THREE.MeshBasicMaterial({ color: j % 2 ? '#fff2c0' : '#ffd890' }), -8 + t * 16, 7.5 - 1.6 * Math.sin(Math.PI * t), zz, modern, { cast: false }); } }
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(i % 2 ? 8.5 : -8.5, 0, -2 - i * 12); g.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; modern.add(g);
    add(box(4, 2.6, 2.4), toon({ color: ['#f2d8a8', '#e8c0c0', '#c8e0d0'][i % 3] }), 0, 1.3, 0, g); add(box(4.6, 0.2, 3.0), stdT(stripeT('#e84a5a', '#f6f6f6', 12), 1, 1), 0, 2.9, 0.3, g);
    const sn = add(new THREE.PlaneGeometry(3.6, 0.8), new THREE.MeshBasicMaterial({ map: texR(textT([[['BREZN', 'LEBKUCHEN', 'HENDL'][i % 3], 150]], { bg: '#f6e2a0', fg: '#8a1e22', bd: '#8a1e22', w: 1024, h: 230 }), 1, 1) }), 0, 3.3, 1.25, g, { cast: false }); glowAt(0, 2.0, 1.6, g, 2.2); }
  // entrance gate
  const gate = new THREE.Group(); gate.position.set(0, 0, 22); modern.add(gate); for (const s of [-1, 1]) { add(box(2.2, 11, 2.2), toon({ color: '#f2ead6' }), s * 9, 5.5, 0, gate); add(new THREE.ConeGeometry(1.8, 3, 4), MAT.red, s * 9, 12.5, 0, gate); }
  add(box(20, 2.6, 1.2), toon({ color: '#20402e' }), 0, 9.2, 0, gate); add(new THREE.PlaneGeometry(17, 2.2), new THREE.MeshBasicMaterial({ map: texR(textT([['OKTOBERFEST', 200]], { bg: '#20402e', fg: '#f6e2a0', bd: '#f2c84a', w: 1600, h: 220, bw: 8 }), 1, 1) }), 0, 9.2, 0.62, gate, { cast: false });
  for (let i = 0; i < 40; i++) { const b = add(new THREE.SphereGeometry(0.13, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), -9.6 + i * 0.49, 10.6, 0.7, gate, { cast: false }); }
  church(modern, -60, -420, 0.9, 0.2); const r = P.rng(3); const tl = []; for (let i = 0; i < 80; i++) tl.push([-150 + r() * 300, -200 - r() * 120, 1.3 + r() * 0.6]); treeField(modern, tl, ['#6a7a3a', '#8a8a3a', '#b08a3a']);
}
