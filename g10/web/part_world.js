// ================= JUMP WORLD =================
const mountMats = [];
const MAT = {
  asphalt: toon({ map: texR(P2.asphalt(21), 1, 40), color: '#9a9aa4' }), pave: toon({ map: texR(P2.pavement(22), 3, 120), color: '#e4e0e8' }),
  curb: toon({ color: '#b8b4bc' }), iron: toon({ color: '#3a3c44' }), white: toon({ color: '#f4f2ec' }), dark: toon({ color: '#25262e' }),
  glass: new THREE.MeshStandardMaterial({ color: '#8ab4d8', roughness: 0.15, metalness: 0.6 }), gold: new THREE.MeshStandardMaterial({ color: '#f0c048', roughness: 0.4, metalness: 0.35 }),
  wood: toon({ map: texR(P.planks(31), 4, 4), color: '#c89a6a' }), woodD: toon({ color: '#6a4428' }), leaf: toon({ color: '#5c9a42' }), trunk: toon({ color: '#6a4a32' }),
  grass: toon({ map: texR(P.grass(6), 300, 300), color: '#a8c068' }), red: toon({ color: '#c8302a' }), steel: toon({ color: '#b8bec8', roughness: 0.5, metalness: 0.4 }),
};
const textT = (lines, o = {}) => { const W_ = o.w || 1024, H_ = o.h || 256, [c, g] = cvs(W_, H_); g.fillStyle = o.bg || '#f2e6c8'; g.fillRect(0, 0, W_, H_);
  if (o.border !== false) { g.strokeStyle = o.bd || '#5a3418'; g.lineWidth = o.bw || 14; g.strokeRect(8, 8, W_ - 16, H_ - 16); }
  g.fillStyle = o.fg || '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => { const [t, sz] = Array.isArray(ln) ? ln : [ln, o.size || 110]; g.font = `${o.weight || 900} ${sz}px ${o.font || 'Arial Black, Arial, sans-serif'}`; g.fillText(t, W_ / 2, H_ * (i + 0.5) / lines.length + (o.dy || 0)); }); return c; };
const stdT = (c, rx_ = 1, ry_ = 1, extra = {}) => toon({ map: texR(c, rx_, ry_), ...extra });
const dyn = [];
const dynBoard = (w, h, pw, ph, parent, x, y, z, ry = 0, mat = 'std') => { const [c, g] = cvs(pw, ph); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = add(new THREE.PlaneGeometry(w, h), mat === 'basic' ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : toon({ map: t }), x, y, z, parent, { cast: false }); m.rotation.y = ry; const o = { mesh: m, g, c, t, key: '' }; dyn.push(o); return o; };
const setBoard = (o, key, fn) => { if (o.key === key) return; o.key = key; o.g.save(); fn(o.g, o.c.width, o.c.height); o.g.restore(); o.t.needsUpdate = true; };

// ---- crowd texture (modern people), 3 poses: 0 crouched, 1 arms up (jump), 2 cheering / mixed ----
const crowdT = (seed, v, arr = false) => { const [c, g] = cvs(2048, 256), r = P.rng(seed); const cols = ['#d8463a', '#f2c84a', '#3a8ad0', '#4f9a6a', '#8a5ad0', '#e86a9a', '#2b2f3a', '#f4f2ec', '#e08a3a', '#3ab0b0', '#5a6a8a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 64; i++) { const x = (i + r() * 0.6) * 2048 / 64 + row * 11, s = 0.85 + row * 0.12 + r() * 0.15, col = cols[Math.floor(r() * cols.length)];
    const ph = v === 2 ? Math.floor(r() * 3) : v === 3 ? (r() < 0.15 ? 2 : 3) : v, cr = ph === 0 ? 14 * s : 0, y = 120 + row * 38 + cr, hair = ['#2b211c', '#7a4a2a', '#c88a3a', '#1a1418', '#d8d8dc'][Math.floor(r() * 5)], mk = Math.floor(r() * 3);
    g.lineWidth = 3; g.strokeStyle = '#1a1418'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 38 * s, 14 * s, (ph === 0 ? 22 : 30) * s, 0, 0, 7); g.fill(); g.stroke(); g.lineCap = 'round';
    if (ph === 3) { g.beginPath(); g.moveTo(x - 11 * s, y + 22 * s); g.lineTo(x - 15 * s, y + 52 * s); g.moveTo(x + 11 * s, y + 22 * s); g.lineTo(x + 15 * s, y + 52 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
    else if (ph !== 0) { const sw = ph === 2 ? 6 * s : 0; g.beginPath(); g.moveTo(x - 10 * s, y + 20 * s); g.lineTo(x - 18 * s - sw, y - 18 * s); g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + 18 * s + sw, y - 18 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
    g.fillStyle = '#f8f2ea'; g.beginPath(); g.ellipse(x, y, 13 * s, 15 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - 9 * s, 13 * s, 8 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#1a1418';
    if (ph === 1 && mk === 0) { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.6 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.6 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 7 * s, 3.5 * s, 4.5 * s, 0, 0, 7); g.fill(); }
    else if (ph === 0) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 8 * s, y - 1); g.lineTo(x - 2 * s, y); g.moveTo(x + 2 * s, y); g.lineTo(x + 8 * s, y - 1); g.moveTo(x - 4 * s, y + 7 * s); g.lineTo(x + 4 * s, y + 7 * s); g.stroke(); g.lineWidth = 3; }
    else { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.4 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.4 * s, 0, 7); g.fill(); g.fillStyle = '#5a1e28'; g.beginPath(); g.arc(x, y + 4 * s, 6 * s, 0, Math.PI); g.closePath(); g.fill(); }
    if (arr && row === 2 && i % 2 === 0) { const ay = y + 76 * s; g.fillStyle = '#ff3a3a'; g.strokeStyle = '#1a1418'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 3 * s, ay); g.lineTo(x + 3 * s, ay); g.lineTo(x + 3 * s, ay + 10 * s); g.lineTo(x + 8 * s, ay + 10 * s); g.lineTo(x, ay + 19 * s); g.lineTo(x - 8 * s, ay + 10 * s); g.lineTo(x - 3 * s, ay + 10 * s); g.closePath(); g.fill(); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
const CT = [crowdT(21, 0), crowdT(21, 1), crowdT(21, 2), crowdT(37, 1), crowdT(37, 2), crowdT(21, 1, true), crowdT(37, 1, true), crowdT(21, 3)];
const crowdRows = []; // {mesh, group, base y, phase}
const crowdRow = (parent, x, z, w, ry = 0, sc = 1, grp = 'city', yb = 0) => { const mat = new THREE.MeshStandardMaterial({ map: CT[0].clone(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  mat.map.repeat.set(w / (16 * sc), 1); mat.map.offset.x = (crowdRows.length * 0.37) % 1; mat.map.needsUpdate = true;
  const m = add(new THREE.PlaneGeometry(w, 2.0 * sc), mat, x, yb + 1.0 * sc, z, parent, { cast: false }); m.rotation.y = ry; m.userData.ndSkip = true; m.userData.y0 = yb + 1.0 * sc; m.userData.grp = grp; m.userData.k = crowdRows.length; crowdRows.push(m); return m; };

// ---- generic tree ----
const treeAt = (parent, x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); add(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 7), MAT.trunk, 0, 1.2, 0, g);
  const r = P.rng(Math.floor(x * 7 + z * 3)); for (let i = 0; i < 4; i++) { const b = add(new THREE.IcosahedronGeometry(0.9 + r() * 0.4, 1), MAT.leaf, (r() - 0.5) * 1.0, 2.9 + r() * 0.8, (r() - 0.5) * 1.0, g); b.material = toon({ color: ['#5c9a42', '#6aa84a', '#4f8a3a'][i % 3] }); } (window.WT ||= []).push(g); return g; };

// ================= CITY =================
const city = new THREE.Group(); city.position.set(...PL.CITY); world.add(city);
const facadeT = (seed, wall, glassC, floors, cols, shop) => { const [c, g] = cvs(512, 1024), r = P.rng(seed); g.fillStyle = wall; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 512, r() * 1024, 4 + r() * 20, 2 + r() * 8); }
  const fh = 1024 / floors, cw = 512 / cols; for (let f = shop ? 1 : 0; f < floors; f++) for (let k = 0; k < cols; k++) { const x = k * cw + cw * 0.16, y = f * fh + fh * 0.18, w = cw * 0.68, h = fh * 0.6;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y - 4, w + 8, h + 10); g.fillStyle = glassC; g.fillRect(x, y, w, h);
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 4, y + h + 2, w + 8, 5); if (r() < 0.25) { g.fillStyle = ['#f2c84a', '#e86a6a', '#7ab8e8'][Math.floor(r() * 3)]; g.fillRect(x + 4, y + 4, w * 0.4, h - 8); } }
  return c; };
const WALLS = ['#e8d4b8', '#c8d8e8', '#f0c8b0', '#d8e8d0', '#e8e0f0', '#f2e2a8', '#c0c4cc', '#e8b8a8', '#b8c8d8'];
const SHOPS = [['CAFE', '#c8302a'], ['BAKERY', '#2e7ed0'], ['BOOKS', '#3a9a5a'], ['PIZZA', '#e08a3a'], ['FLOWERS', '#e86a9a'], ['MARKET', '#2b6a8a'], ['GYM', '#8a5ad0'], ['DELI', '#c8302a']];
const z0r = (z) => z; const bld = (x, z, w, d, h, i, side) => { const g = new THREE.Group(); g.position.set(x, 0, z); city.add(g); const floors = Math.max(3, Math.round(h / 3.4)), cols = Math.max(2, Math.round(d / 3.2));
  const fm = toon({ map: P.tex(facadeT(40 + i, WALLS[i % WALLS.length], ['#5a7898', '#6a88a8', '#4a6888'][i % 3], floors, cols, true)) }), wm = toon({ map: texR(P.plaster(8 + i, 30), 2, 4), color: WALLS[i % WALLS.length] });
  const geo = box(w, h, d); const m = new THREE.Mesh(geo, [wm, wm, toon({ color: '#9a9aa2' }), wm, wm, wm]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  // street-facing facade plane (faces the road)
  const fp = add(new THREE.PlaneGeometry(d, h), fm, -side * (w / 2 + 0.02), h / 2, 0, g, { cast: false }); fp.rotation.y = -side * Math.PI / 2;
  add(box(w + 0.4, 0.4, d + 0.4), toon({ color: '#d8d4cc' }), 0, h + 0.2, 0, g); // cornice
  const [nm, nc] = SHOPS[i % SHOPS.length]; const aw = add(box(1.3, 0.12, d * 0.8), toon({ color: nc }), -side * (w / 2 + 0.65), 3.3, 0, g); aw.rotation.z = side * 0.25;
  const sg = add(new THREE.PlaneGeometry(d * 0.6, 0.7), stdT(textT([[nm, 150]], { bg: nc, fg: '#ffffff', border: false, w: 1024, h: 200 })), -side * (w / 2 + 0.05), 3.9, 0, g, { cast: false }); sg.rotation.y = -side * Math.PI / 2;
  const door = add(new THREE.PlaneGeometry(d * 0.7, 2.6), toon({ color: '#3a4a5a', roughness: 0.3 }), -side * (w / 2 + 0.03), 1.3, 0, g, { cast: false }); door.rotation.y = -side * Math.PI / 2;
  if (i % 3 !== 2 && z0r(z) > -200) for (let rz = -d / 2 + 1.2; rz < d / 2 - 0.8; rz += 1.9) crowdRow(g, -side * 1.5, rz, w - 4.5, 0, 1, 'roof', h + 0.4);
  if (i % 2 === 0) { add(box(1.4, 1.0, 1.4), toon({ color: '#a8acb4' }), 0, h + 0.9, d * 0.2, g); add(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 12), toon({ color: '#8a6a4a' }), w * 0.2, h + 1.2, -d * 0.25, g); }
  return g; };
{ const g0 = add(new THREE.PlaneGeometry(3000, 3000), toon({ color: '#8a8a90' }), 0, -0.02, 0, city, { cast: false }); g0.rotation.x = -Math.PI / 2;
  const rd = add(new THREE.PlaneGeometry(8, 420), MAT.asphalt, 0, 0.01, -150, city, { cast: false }); rd.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(4, 0.18, 420), MAT.pave, s * 6, 0.09, -150, city, { cast: false }); add(box(0.25, 0.2, 420), MAT.curb, s * 4.05, 0.1, -150, city, { cast: false }); }
  // crosswalk stripes
  for (let k = -3; k <= 3; k++) { const st_ = add(new THREE.PlaneGeometry(0.6, 3), MAT.white, k * 1.1, 0.02, -26, city, { cast: false }); st_.rotation.x = -Math.PI / 2; }
  const r = P.rng(12); let i = 0;
  for (const s of [-1, 1]) { let z = 18; while (z > -330) { const d = 9 + r() * 7, w = 12, h = 12 + r() * 22 + (z < -120 ? 12 : 0); bld(s * (8 + w / 2), z - d / 2, w, d, h, i++, s); z -= d + 0.3; } }
  // far skyline towers at the end of the street
  for (let k = 0; k < 14; k++) { const x = -70 + k * 11 + r() * 4, h = 50 + r() * 70; const m = add(box(9, h, 9), toon({ map: P.tex(facadeT(90 + k, '#c8ccd8', '#7a98b8', Math.round(h / 4), 3, false)), color: '#e0e4ec' }), x, h / 2, -360 - r() * 40, city); }
  // lamps + trees along sidewalks
  for (let z = 10; z > -300; z -= 14) for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.07, 0.1, 5, 8), MAT.iron, s * 4.5, 2.5, z, city); add(box(0.9, 0.07, 0.07), MAT.iron, s * 4.1, 5, z, city); add(box(0.5, 0.14, 0.26), toon({ color: '#f2eedc' }), s * 3.7, 4.95, z, city); treeAt(city, s * 6.8, z - 7, 1.1); }
  // traffic light
  const tl = new THREE.Group(); tl.position.set(-4.4, 0, -24); city.add(tl); add(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), MAT.iron, 0, 2.1, 0, tl); add(box(0.4, 1.1, 0.3), MAT.dark, 0, 4.4, 0.1, tl);
  for (const [y, col] of [[4.75, '#e8402a'], [4.4, '#4a3a20'], [4.05, '#3a5a3a']]) add(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: col }), 0, y, 0.26, tl, { cast: false });
  // giant billboard screen (countdown) on the right building
  const bb = new THREE.Group(); bb.position.set(0, 9, -45); for (const sx of [-4.9, 4.9]) add(new THREE.CylinderGeometry(0.22, 0.26, 12, 10), MAT.iron, sx, -3, -0.4, bb); city.add(bb); add(box(9.4, 5.6, 0.4), MAT.dark, 0, 0, -0.25, bb);
  window.__bill = dynBoard(9, 5.2, 1152, 666, bb, 0, 0, 0, 0, 'basic');
  // crowd: sidewalks + rows across the street
  for (const s of [-1, 1]) for (let z = -8; z > -250; z -= 2.2) crowdRow(city, s * 6, z, 3.6, 0, 1, 'city');
  for (let z = -16; z > -250; z -= 2.6) crowdRow(city, 0, z, 7.6, 0, 1, "city");
}
// ================= SPACE =================
const space = new THREE.Group(); space.position.set(...PL.SPACE); world.add(space);
const earthG = new THREE.Group(); space.add(earthG);
const earthMesh = add(new THREE.SphereGeometry(PL.ER, 64, 32), toon({ map: P.tex(P2.earth()), roughness: 0.75 }), 0, 0, 0, earthG, { cast: false });
const earthCl = add(new THREE.SphereGeometry(PL.ER * 1.015, 64, 32), new THREE.MeshStandardMaterial({ map: P.tex(P2.clouds()), transparent: true, alphaTest: 0.3, roughness: 1 }), 0, 0, 0, earthG, { cast: false }); earthCl.userData.ndSkip = true;
const atmoTex = P.tex(P.radial('110,170,255', 0.9));
const atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: atmoTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false })); atmo.scale.set(PL.ER * 2.75, PL.ER * 2.75, 1); earthG.add(atmo); earthG.rotation.z = 0.3;
const moonM = add(new THREE.SphereGeometry(2.7, 40, 20), toon({ map: P.tex(P2.moon(3)) }), 26, 9, -34, space, { cast: false });
// sun + orbit ring (orbit shot)
{ const sp = PL.SUN.map((v, i) => v - PL.SPACE[i]); add(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: '#ffe8a0', fog: false }), ...sp, space, { cast: false });
  const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,220,140', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sg.position.set(...sp); sg.scale.set(40, 40, 1); space.add(sg);
  const R0 = Math.hypot(sp[0], sp[2]); const ring = add(new THREE.TorusGeometry(R0 - 1.4 * PL.ER, 0.12, 6, 360), new THREE.MeshBasicMaterial({ color: '#9fc8ff', transparent: true, opacity: 0.8, fog: false }), ...sp, space, { cast: false }); ring.rotation.x = Math.PI / 2; ring.userData.ndSkip = true; window.__orbit = ring; }
// balance scale
const scaleG = new THREE.Group(); scaleG.position.set(...PL.SCALE.c.map((v, i) => v - PL.SPACE[i])); space.add(scaleG);
const beamG = new THREE.Group(); scaleG.add(beamG); const pans = [];
{ add(new THREE.CylinderGeometry(0.5, 1.4, 16, 16), MAT.gold, 0, -8.2, 0, scaleG); add(new THREE.CylinderGeometry(4, 4.6, 1.0, 24), MAT.gold, 0, -16.5, 0, scaleG); add(new THREE.SphereGeometry(0.9, 16, 10), MAT.gold, 0, 0, 0, scaleG);
  add(box(PL.SCALE.half * 2 + 1, 0.6, 0.6), MAT.gold, 0, 0, 0, beamG);
  for (const s of [-1, 1]) { const p = new THREE.Group(); scaleG.add(p); pans.push(p); for (let k = 0; k < 3; k++) { const a = k * 2.094; const ch = add(new THREE.CylinderGeometry(0.05, 0.05, PL.SCALE.hang, 4), MAT.steel, Math.cos(a) * 2.2 * 0.5, PL.SCALE.hang / 2, Math.sin(a) * 2.2 * 0.5, p); ch.rotation.z = -Math.cos(a) * 0.3; ch.rotation.x = Math.sin(a) * 0.3; }
    add(new THREE.CylinderGeometry(4.2, 3.2, 0.5, 32), MAT.gold, 0, 0, 0, p); }
  add(new THREE.SphereGeometry(3.6, 48, 24), toon({ map: P.tex(P2.earth()) }), 0, 3.85, 0, pans[0], { cast: false }); }
window.__scale = (th) => { beamG.rotation.z = th; const H = PL.SCALE.half, h = PL.SCALE.hang; pans[0].position.set(-H * Math.cos(th), -H * Math.sin(th) - h, 0); pans[1].position.set(H * Math.cos(th), H * Math.sin(th) - h, 0); };
window.__scale(0);
// atom model
const atomG = new THREE.Group(); atomG.position.set(...PL.ATOM.map((v, i) => v - PL.SPACE[i])); space.add(atomG); const electrons = [];
{ const r = P.rng(5); for (let i = 0; i < 14; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.32 * Math.cbrt(r())); add(new THREE.SphereGeometry(0.2, 16, 10), toon({ color: i % 2 ? '#e8503a' : '#9ab0c8', roughness: 0.4 }), v.x, v.y, v.z, atomG, { cast: false }); }
  const nG = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,160,120', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, fog: false })); nG.scale.set(2.4, 2.4, 1); atomG.add(nG);
  for (let k = 0; k < 3; k++) { const o = new THREE.Group(); o.rotation.set(k * 1.05 + 0.3, k * 0.9, k * 0.5); atomG.add(o); const ring = add(new THREE.TorusGeometry(3.2, 0.025, 6, 160), new THREE.MeshBasicMaterial({ color: '#8fd0ff', fog: false }), 0, 0, 0, o, { cast: false }); ring.scale.y = 0.55; ring.userData.ndSkip = true;
    const e = add(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#c8f0ff', fog: false }), 3.2, 0, 0, o, { cast: false }); const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('140,210,255', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); eg.scale.set(0.9, 0.9, 1); e.add(eg); electrons.push({ e, k }); } }
// ================= CLASSROOM =================
const cls = new THREE.Group(); cls.position.set(...PL.CLASS); world.add(cls);
{ const fl = add(new THREE.PlaneGeometry(20, 16), MAT.wood, 0, 0, 2, cls, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const wm = toon({ map: texR(P.plaster(8, 30), 4, 2), color: '#d8e4d0' }); add(box(20, 6, 0.3), wm, 0, 3, -4.2, cls); add(box(0.3, 6, 16), wm, -8, 3, 2, cls); add(box(0.3, 6, 16), wm, 8, 3, 2, cls); add(box(20, 0.3, 16), toon({ color: '#eef0ea' }), 0, 6, 2, cls);
  add(box(20, 1.0, 0.1), toon({ color: '#8a6a4a' }), 0, 0.5, -4.0, cls); // wainscot
  add(box(6.6, 3.4, 0.14), MAT.woodD, 0, 2.6, -3.98, cls); window.__chalk = dynBoard(6.2, 3.0, 1600, 774, cls, 0, 2.6, -3.88, 0, 'basic'); add(box(6.4, 0.08, 0.2), MAT.woodD, 0, 1.05, -3.8, cls);
  // wall clock (left of board)
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 40), toon({ color: '#2b2f3a' }), -2.6, 4.95, -3.98, cls).rotation.x = Math.PI / 2; window.__clock = dynBoard(0.9, 0.9, 512, 512, cls, -2.6, 4.95, -3.9, 0, 'basic');
  // poster (right)
  add(new THREE.PlaneGeometry(1.6, 2.0), stdT(textT([['GRAVITY', 90], ['F = G m1 m2 / r²', 56], ['NEWTON\'S 3RD LAW', 54], ['EVERY PUSH HAS', 54], ['A PUSH BACK', 54]], { bg: '#f6f0dc', fg: '#2e4a7a', bd: '#2e4a7a', w: 800, h: 1000 })), 4.6, 2.9, -4.02, cls, { cast: false });
  // side windows with daylight
  for (const z of [-1.5, 2.5]) { const wn = add(new THREE.PlaneGeometry(2.6, 2.4), new THREE.MeshBasicMaterial({ color: '#cfe6ff' }), 7.83, 3.0, z, cls, { cast: false }); wn.rotation.y = -Math.PI / 2; add(box(0.1, 2.6, 0.12), MAT.white, 7.8, 3.0, z, cls); }
  // teacher desk + globe + seismograph
  const dk = new THREE.Group(); dk.position.set(2.0, 0, -1.6); cls.add(dk); add(box(2.6, 0.1, 1.1), MAT.woodD, 0, 0.92, 0, dk); for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) add(box(0.1, 0.9, 0.1), MAT.woodD, x, 0.45, z, dk);
  add(box(2.5, 0.8, 0.06), MAT.woodD, 0, 0.5, -0.5, dk);
  const gb = add(new THREE.SphereGeometry(0.28, 32, 16), toon({ map: P.tex(P2.earth()) }), 0.85, 1.45, 0.05, dk); window.__globe = gb; add(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), MAT.gold, 0.85, 1.12, 0.05, dk); add(new THREE.CylinderGeometry(0.15, 0.18, 0.05, 16), MAT.woodD, 0.85, 0.97, 0.05, dk);
  const sm = new THREE.Group(); sm.position.set(-0.55, 0.97, 0.1); dk.add(sm); add(box(0.9, 0.36, 0.5), toon({ color: '#5a6a7a' }), 0, 0.18, 0, sm); const drum = add(new THREE.CylinderGeometry(0.15, 0.15, 0.62, 20), MAT.white, 0, 0.52, 0.02, sm); drum.rotation.z = Math.PI / 2;
  window.__seis = dynBoard(0.62, 0.3, 768, 372, sm, 0, 0.52, 0.17, 0, 'basic'); add(box(0.03, 0.03, 0.3), MAT.dark, 0.12, 0.62, 0.15, sm).rotation.x = 0.2;
  add(new THREE.PlaneGeometry(0.8, 0.12), stdT(textT([['SEISMOGRAPH', 120]], { bg: '#2b2f3a', fg: '#f2c84a', border: false, w: 1024, h: 160 })), 0, 0.2, 0.26, sm, { cast: false });
  // student desks
  for (const x of [-5, -2.6, 2.6, 5]) for (const z of [3.5, 6]) { add(box(1.2, 0.06, 0.7), MAT.woodD, x, 0.76, z, cls); add(box(0.06, 0.76, 0.06), MAT.iron, x - 0.5, 0.38, z, cls); add(box(0.06, 0.76, 0.06), MAT.iron, x + 0.5, 0.38, z, cls); }
}
// ================= FIELD + STAGE =================
const field = new THREE.Group(); field.position.set(...PL.FIELD); world.add(field);
{ const g = new THREE.PlaneGeometry(4000, 4000, 60, 60); g.rotateX(-Math.PI / 2); add(g, MAT.grass, 0, 0, 0, field, { cast: false });
  for (let z = -6, k = 0; z > -420; z -= 2.3 + k * 0.012, k++) crowdRow(field, 0, z, 520, 0, 1.0 + Math.min(0.6, k * 0.004), 'field');
  // hills + far trees on horizon
  const r = P.rng(70); for (let i = 0; i < 16; i++) { const h = add(new THREE.SphereGeometry(80 + r() * 60, 20, 10), toon({ color: i % 2 ? '#8ab060' : '#9ab870' }), -700 + i * 95, -30, -700 - r() * 200, field, { cast: false }); h.scale.y = 0.5; }
  // giant ruler next to the first row (30 cm jump)
  const rl = new THREE.Group(); rl.position.set(1.15, 0, -5.4); field.add(rl); window.__ruler = rl;
  const [rc, rg] = cvs(128, 1024); rg.fillStyle = '#f2c84a'; rg.fillRect(0, 0, 128, 1024); rg.fillStyle = '#2a2420'; for (let k = 0; k <= 50; k++) { const y = 1024 - k * 1024 / 50, L = k % 10 === 0 ? 70 : k % 5 === 0 ? 45 : 25; rg.fillRect(0, y - 2, L, 4); if (k % 10 === 0 && k) { rg.font = 'bold 34px Arial'; rg.fillText(String(k), 74, y + 12); } }
  rg.fillStyle = '#d0202a'; rg.fillRect(0, 1024 - 30 * 1024 / 50 - 5, 128, 10);
  add(box(0.16, 1.0, 0.04), toon({ map: P.tex(rc), color: '#ffffff' }), 0, 0.5, 0, rl);
  const lbl = add(new THREE.PlaneGeometry(0.5, 0.17), stdT(textT([['30 cm', 140]], { bg: '#d0202a', fg: '#ffffff', border: false, w: 512, h: 160 })), 0.0, 1.14, 0.03, rl, { cast: false });
}
const stage = new THREE.Group(); stage.position.set(...PL.STAGE); stage.rotation.y = Math.PI; world.add(stage);   // local +z faces the crowd (-z world)
{ add(box(12, 1.2, 6), MAT.wood, 0, 0.6, -3, stage); add(box(12.4, 0.2, 6.4), MAT.woodD, 0, 1.25, -3, stage);
  add(box(12, 6, 0.3), toon({ color: '#2a3a6a' }), 0, 4.2, -5.9, stage); window.__banner = dynBoard(10, 2.2, 1600, 352, stage, 0, 5.4, -5.72, 0, 'basic');
  for (const s of [-1, 1]) { add(box(0.4, 8, 0.4), MAT.iron, s * 6.2, 4, -5.9, stage); const spot = glowAt(s * 6.2, 7.8, -5.4, stage, 2.4); }
  // podium + trophy + plaque
  add(box(1.3, 1.2, 0.9), toon({ color: '#f4f2ec' }), 0, 1.9, -2.2, stage); add(box(1.4, 0.1, 1.0), MAT.gold, 0, 2.55, -2.2, stage);
  const tp = []; for (let i = 0; i <= 20; i++) { const t = i / 20; tp.push(new THREE.Vector2(0.06 + 0.42 * Math.pow(t, 1.6) * (t > 0.92 ? 1.05 : 1) + (t < 0.18 ? 0.18 * (1 - t / 0.18) : 0), t * 1.2)); }
  const cup = add(new THREE.LatheGeometry(tp, 32), MAT.gold, 0, 2.6, -2.2, stage); cup.material = new THREE.MeshStandardMaterial({ color: '#f4c84a', roughness: 0.35, metalness: 0.4, emissive: '#3a2a08', side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const hd = add(new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI), MAT.gold, s * 0.5, 3.45, -2.2, stage); hd.rotation.z = -s * Math.PI / 2; }
  add(box(0.6, 0.14, 0.4), MAT.woodD, 0, 2.67, -2.2, stage);
  window.__plaque = dynBoard(1.1, 0.42, 1024, 392, stage, 0, 1.95, -1.74, 0, 'basic');
  // little atom model on top of the trophy (the "achievement")
  const ta = new THREE.Group(); ta.position.set(0, 4.05, -2.2); stage.add(ta); window.__tatom = ta; add(new THREE.SphereGeometry(0.07, 12, 8), toon({ color: '#e8503a' }), 0, 0, 0, ta, { cast: false });
  for (let k = 0; k < 3; k++) { const rr = add(new THREE.TorusGeometry(0.22, 0.008, 4, 60), MAT.gold, 0, 0, 0, ta, { cast: false }); rr.rotation.set(k * 1.05, k * 0.8, 0); rr.scale.y = 0.55; }
}
// per-row pose textures (same source -> shared GPU upload)
for (const m of crowdRows) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.userData.T = CT.map((t) => { const c = t.clone(); c.repeat.set(rep, 1); c.offset.x = off; c.needsUpdate = true; return c; }); m.material.map = m.userData.T[0]; }

// ---------- board painters ----------
const chalkBg = (() => { const [c, g] = cvs(1600, 774), r = P.rng(3); g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, 1600, 774); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`; g.beginPath(); g.ellipse(r() * 1600, r() * 774, 40 + r() * 160, 10 + r() * 40, r() * 3, 0, 7); g.fill(); } return c; })();
const popK = (t, a) => { const x = Math.max(0, Math.min(1, (t - a) / 6)); return x + 0.35 * Math.sin(x * Math.PI); };
const chalkLine = (g, pts, col = '#f4f2ea', w = 9) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.92; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; };
const chalkText = (g, t, x, y, sz, col = '#f4f2ea', k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.globalAlpha = 0.93; g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
const arrow = (g, x0, y0, x1, y1, col, w = 12) => { chalkLine(g, [[x0, y0], [x1, y1]], col, w); const a = Math.atan2(y1 - y0, x1 - x0), L = 34; chalkLine(g, [[x1 - L * Math.cos(a - 0.5), y1 - L * Math.sin(a - 0.5)], [x1, y1], [x1 - L * Math.cos(a + 0.5), y1 - L * Math.sin(a + 0.5)]], col, w); };
const stick = (g, x, y, s = 1, col = '#f4f2ea', arms = 1) => { g.strokeStyle = col; g.lineWidth = 8 * s; g.beginPath(); g.arc(x, y - 92 * s, 18 * s, 0, 7); g.stroke(); chalkLine(g, [[x, y - 74 * s], [x, y - 34 * s]], col, 8 * s); chalkLine(g, [[x - 18 * s, y], [x, y - 34 * s], [x + 18 * s, y]], col, 8 * s);
  chalkLine(g, [[x - 26 * s, y - 70 * s - arms * 26 * s], [x, y - 62 * s], [x + 26 * s, y - 70 * s - arms * 26 * s]], col, 8 * s); };
const drawChalk = (g, w, h, S) => { g.drawImage(chalkBg, 0, 0); const t = S.t;
  if (S.mode === 'title') { chalkText(g, 'PHYSICS!', 800, 230, 130, '#f4f2ea', popK(t, 0)); chalkText(g, 'every push', 800, 420, 62, '#f2d86a', popK(t, 14)); chalkText(g, 'gets a push back', 800, 510, 62, '#f2d86a', popK(t, 18)); chalkLine(g, [[520, 580], [1080, 580]], '#f2d86a', 7); }
  if (S.mode === 'push') { g.strokeStyle = '#7ac8f0'; g.lineWidth = 12; g.globalAlpha = 0.9; g.beginPath(); g.arc(800, 1560, 1000, 0, 7); g.stroke(); g.globalAlpha = 1; chalkText(g, 'EARTH', 800, 680, 70, '#7ac8f0');
    const up = Math.min(1, Math.max(0, (t - 10) / 10)), y = 560 - 170 * (up < 1 ? Math.sin(up * Math.PI / 2) : 1); stick(g, 800, y, 1.6, '#f4f2ea', up > 0 ? 1 : -0.5);
    if (t > 10) { arrow(g, 1000, 520, 1000, 520 - 260 * Math.min(1, (t - 10) / 8), '#f4f2ea', 16); chalkText(g, 'YOU', 1110, 330, 70, '#f4f2ea', popK(t, 12)); }
    if (t > 40) { arrow(g, 620, 590, 620, 590 + 150 * Math.min(1, (t - 40) / 8), '#f08aa8', 16); chalkText(g, 'PUSH', 520, 520, 64, '#f08aa8', popK(t, 42)); }
    chalkText(g, 'OPPOSITE!', 800, 110, 110, '#f2d86a', popK(t, 62)); }
  if (S.mode === 'cancel') { const cx = 800, cy = 360, R = 140; g.strokeStyle = '#7ac8f0'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); chalkText(g, 'EARTH', cx, cy, 58, '#7ac8f0');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, k = popK(t, i * 3); if (k <= 0) continue; const px = cx + Math.cos(a) * (R + 10), py = cy + Math.sin(a) * (R + 10);
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2); stick(g, 0, 0, 0.55 * Math.min(1, k)); g.restore();
      if (t > 26) arrow(g, cx + Math.cos(a) * (R + 105), cy + Math.sin(a) * (R + 105), cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), '#f08aa8', 10); }
    if (t > 58) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2; chalkLine(g, [[cx + Math.cos(a) * (R + 120), cy + Math.sin(a) * (R + 120)], [cx - Math.cos(a) * (R + 120), cy - Math.sin(a) * (R + 120)]], '#f2d86a', 8); } }
    chalkText(g, 'CANCEL OUT!', 800, 690, 76, '#f2d86a', popK(t, 60)); }
};
const drawBill = (g, w, h, B) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16285a'); gr.addColorStop(1, '#0a1230'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7ac8f0'; g.font = '900 64px Arial Black, Arial'; g.fillText('WORLD JUMP DAY', w / 2, 80);
  const n = B.n, k = B.k ?? 1; g.save(); g.translate(w / 2, h / 2 + 50); g.scale(k, k); g.shadowColor = '#ffd860'; g.shadowBlur = 40; g.fillStyle = n === 'JUMP!' ? '#ffd860' : '#ffffff'; g.font = `900 ${n === 'JUMP!' ? 230 : n ? 360 : 150}px Arial Black, Arial`; g.fillText(n || 'GET READY', 0, 0); g.restore(); };
const drawClock = (g, w, h, C) => { g.fillStyle = '#f8f6ee'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#2b2f3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px Arial';
  for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; g.fillText(String(k), 256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); } g.font = '900 34px Arial'; g.fillStyle = '#d0202a'; g.fillText('24-HOUR DAY', 256, 350);
  g.lineCap = 'round'; g.strokeStyle = '#2b2f3a'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(C.h) * 110, 256 - Math.cos(C.h) * 110); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(C.m) * 170, 256 - Math.cos(C.m) * 170); g.stroke();
  g.fillStyle = '#d0202a'; g.beginPath(); g.arc(256, 256, 14, 0, 7); g.fill(); };
const drawSeis = (g, w, h, S) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,140,200,.35)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#1a1418'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = h / 2 + Math.sin((x + S.t * 9) * 0.21) * 2.5 + Math.sin((x + S.t * 9) * 0.07) * 1.5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
const drawBanner = (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2e5ea8'); gr.addColorStop(1, '#5a3a9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c84a'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 130px Arial Black, Arial'; g.fillText('MISSION: JUMP!', w / 2, h / 2 + 6); };
const drawPlaque = (g, w, h) => { g.fillStyle = '#2b2f3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0b040'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#f2d86a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 76px Arial Black, Arial'; g.fillText('EARTH MOVED:', w / 2, 130); g.fillStyle = '#ffffff'; g.font = '900 70px Arial Black, Arial'; g.fillText('LESS THAN 1 ATOM', w / 2, 260); };
setBoard(window.__banner, 'b', drawBanner); setBoard(window.__plaque, 'p', drawPlaque);
