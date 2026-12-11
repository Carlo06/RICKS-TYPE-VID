// ================= WIND SETS: suburb storm props, wind-science field, highway, city square + market + glass tower, airport, living room ================
const G5 = {}; window.G5 = G5;
const rr5 = P.rng(505); const clamp5 = (x) => Math.max(0, Math.min(1, x));
const E5 = { bounce: (t) => { t = clamp5(t); const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; } };
// ---------- nicer windy tree: trunk + 3 limbs + clustered canopy; lean group + canopy group (bends more) ----------
const wtree = (parent, x, z, s = 1, o = {}) => { const g = grpAt(parent, x, 0, z); g.scale.setScalar(s); const r = P.rng(Math.floor(x * 13 + z * 7 + 99));
  const bark = toon({ color: o.bark || '#5e4630' }); add(cyl(0.16, 0.26, 3.0, 9), bark, 0, 1.5, 0, g);
  const can = grpAt(g, 0, 2.6, 0); g.userData.can = can;
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(), l = add(cyl(0.06, 0.11, 1.5, 7), bark, Math.cos(a) * 0.35, 0.5, Math.sin(a) * 0.35, can); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  const cols = o.cols || ['#4f8a3a', '#5c9a42', '#3f7a36', '#6aa84a'];
  for (let k = 0; k < 9; k++) { const a = r() * 6.28, rd = r() * 1.1, b = add(new THREE.IcosahedronGeometry(0.75 + r() * 0.45, 2), toon({ color: cols[k % cols.length], roughness: 0.95 }), Math.cos(a) * rd, 1.3 + r() * 1.5, Math.sin(a) * rd, can);
    b.scale.set(1, 0.8 + r() * 0.3, 1); }
  (window.WT ||= []).push(g); return g; };
// ---------- flag on a pole (cloth plane with live vertex wave) ----------
const FLAGS = [];
const flagPole = (parent, x, z, h = 6, col = '#e8402a', col2 = '#f2c84a', w = 1.6, fh = 1.0) => { const g = grpAt(parent, x, 0, z); add(cyl(0.05, 0.07, h, 8), toon({ color: '#d8dce2', metalness: 0.5, roughness: 0.4 }), 0, h / 2, 0, g);
  add(new THREE.SphereGeometry(0.09, 10, 8), toon({ color: '#e8c048', metalness: 0.6 }), 0, h + 0.05, 0, g);
  const [c, cg] = cvs(256, 160); cg.fillStyle = col; cg.fillRect(0, 0, 256, 160); cg.fillStyle = col2; cg.fillRect(0, 53, 256, 54); cg.fillStyle = 'rgba(0,0,0,.12)'; cg.fillRect(0, 0, 8, 160);
  const geo = new THREE.PlaneGeometry(w, fh, 16, 6); geo.translate(w / 2, 0, 0); const m = add(geo, toon({ map: P.tex(c), side: THREE.DoubleSide }), 0, h - fh / 2 - 0.05, 0, g, { cast: true });
  m.userData.p0 = geo.attributes.position.array.slice(); FLAGS.push({ g, m, w }); return g; };
// ---------- debris + rain (instanced, follow the camera) ----------
{ const [c, g] = cvs(512, 512);
  const leaf = (cx, cy, col, vein) => { g.save(); g.translate(cx, cy); g.fillStyle = col; g.beginPath(); g.moveTo(-100, 0); g.bezierCurveTo(-40, -70, 60, -70, 105, 0); g.bezierCurveTo(60, 70, -40, 70, -100, 0); g.fill(); g.strokeStyle = vein; g.lineWidth = 6; g.beginPath(); g.moveTo(-100, 0); g.lineTo(100, 0); g.stroke(); g.restore(); };
  leaf(128, 128, '#5a9a3a', '#3f7a2a'); leaf(384, 128, '#c8862a', '#8a5a1a');
  g.fillStyle = '#f4f2ec'; g.fillRect(40, 300, 176, 168); g.strokeStyle = '#9ab0c8'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(60, 330 + k * 20); g.lineTo(196, 330 + k * 20); g.stroke(); }
  g.fillStyle = '#b8a890'; g.beginPath(); g.ellipse(384, 384, 100, 70, 0.3, 0, 7); g.fill(); g.fillStyle = '#8a7a62'; g.beginPath(); g.ellipse(370, 380, 40, 26, 0.5, 0, 7); g.fill();
  const t = P.tex(c); const N = 900; const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  const geo = new THREE.PlaneGeometry(1, 1); const uvs = new Float32Array(N * 2);
  const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.userData.ndSkip = true; im.castShadow = false; scene.add(im); G5.deb = im;
  // per-instance atlas cell via onBeforeCompile
  const cell = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const k = i % 4 === 3 ? (i % 8 === 3 ? 2 : 3) : (i % 3 === 0 ? 1 : 0); cell[i * 2] = (k % 2) * 0.5; cell[i * 2 + 1] = k < 2 ? 0.5 : 0; }
  geo.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2));
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = uv*0.5 + cell;'); };
  const rg = new THREE.PlaneGeometry(1, 1); const rmat = new THREE.MeshBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.32, depthWrite: false, fog: false });
  const rain = new THREE.InstancedMesh(rg, rmat, 1400); rain.frustumCulled = false; rain.userData.ndSkip = true; rain.castShadow = false; scene.add(rain); G5.rain = rain; }
const _m5 = new THREE.Matrix4(), _q5 = new THREE.Quaternion(), _e5 = new THREE.Euler(), _p5 = new THREE.Vector3(), _s5 = new THREE.Vector3(), _a5 = new THREE.Vector3(), _b5 = new THREE.Vector3(), _c5 = new THREE.Vector3();
const h5 = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const debrisUpdate = (Wd, f) => { const im = G5.deb, n = Math.floor((Wd.debris || 0) * im.count * 0.38), wd = Wd.windDir || [0, 0, 1], ws = Wd.windSpd ?? 14, t = f / 30, cp = camera.position;
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); const ctr = cp.clone().addScaledVector(fwd, Wd.debCtr ?? 9); const B = Wd.debBox || [26, 9, 26], ds = Wd.debSize ?? 1;
  for (let i = 0; i < im.count; i++) { if (i >= n) { _m5.makeScale(0, 0, 0); im.setMatrixAt(i, _m5); continue; }
    const sp = ws * (0.6 + 0.8 * h5(i + 3)), bx = h5(i) * B[0], by = h5(i + 9) * B[1], bz = h5(i + 17) * B[2];
    const wrap = (v, L, c0) => c0 - L / 2 + ((((v - (c0 - L / 2)) % L) + L) % L);
    const x = wrap(bx + wd[0] * sp * t + Math.sin(t * 3 + i) * 0.3, B[0], ctr.x), z = wrap(bz + wd[2] * sp * t + Math.cos(t * 2.6 + i) * 0.3, B[2], ctr.z);
    const y = (Wd.debGround ?? 0) + 0.05 + ((((by + Math.sin(t * 2 + i * 1.7) * 1.2 + (Wd.debLift || 0) * t) % B[1]) + B[1]) % B[1]);
    if (Math.hypot(x - cp.x, y - cp.y, z - cp.z) < (Wd.debNear ?? 1.6)) { _m5.makeScale(0, 0, 0); im.setMatrixAt(i, _m5); continue; }
    _p5.set(x, y, z); _e5.set(t * (4 + 6 * h5(i + 5)) + i, t * (3 + 5 * h5(i + 7)), i * 0.7); _q5.setFromEuler(_e5); const sc = (0.3 + 0.26 * h5(i + 11)) * ds; _s5.set(sc, sc * 0.7, sc);
    _m5.compose(_p5, _q5, _s5); im.setMatrixAt(i, _m5); }
  im.instanceMatrix.needsUpdate = true; im.visible = n > 0;
  const rn = G5.rain, nr = Math.floor((Wd.rain || 0) * rn.count); rn.visible = nr > 0;
  if (nr > 0) { const vel = new THREE.Vector3(wd[0] * ws * 0.8, -12, wd[2] * ws * 0.8), vd = vel.clone().normalize(), Br = 22;
    for (let i = 0; i < rn.count; i++) { if (i >= nr) { _m5.makeScale(0, 0, 0); rn.setMatrixAt(i, _m5); continue; }
      const L = Br, wrap = (v, c0) => c0 - L / 2 + ((((v - (c0 - L / 2)) % L) + L) % L);
      _p5.set(wrap(h5(i + 1) * L + vel.x * t, ctr.x), wrap(h5(i + 2) * L + vel.y * t, ctr.y + 3), wrap(h5(i + 4) * L + vel.z * t, ctr.z));
      _a5.copy(cp).sub(_p5).normalize(); _b5.crossVectors(vd, _a5).normalize(); _c5.crossVectors(_b5, vd); _m5.makeBasis(_b5, vd, _c5); _m5.scale(_s5.set(0.025, 0.9, 1)); _m5.setPosition(_p5); rn.setMatrixAt(i, _m5); }
    rn.instanceMatrix.needsUpdate = true; } };
// ---------- tree bending + flags ----------
const _qa = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _ax = new THREE.Vector3();
const bendTrees = (Wd, f) => { const w = Wd.wind || 0, wd = Wd.windDir || [0, 0, 1], t = f / 30; _ax.set(wd[2], 0, -wd[0]).normalize();
  for (const g of window.WT || []) { if (!g.userData.qinv) { g.parent.updateMatrixWorld(true); g.parent.getWorldQuaternion(_qp); g.userData.qinv = _qp.clone().invert(); g.userData.ph = (g.position.x * 0.37 + g.position.z * 0.21) % 6.28; }
    const st = g.userData.stiff || 1, ph = g.userData.ph, gust = 0.55 + 0.45 * Math.sin(t * 2.3 + ph) * Math.sin(t * 0.9 + ph * 0.5);
    const a = st * (w * (0.2 + 0.26 * gust) + 0.02 * Math.sin(t * 1.7 + ph) * (0.3 + w)); _qa.setFromAxisAngle(_ax, a); g.quaternion.copy(g.userData.qinv).multiply(_qa);
    const can = g.userData.can; if (can) can.quaternion.setFromAxisAngle(_ax, a * 0.6 + w * 0.07 * Math.sin(t * 9 + ph)); }
  for (const F of FLAGS) { const pa = F.m.geometry.attributes.position, p0 = F.m.userData.p0, amp = 0.05 + 0.18 * w, k = 4.5, sp = 6 + 22 * w;
    F.g.parent.updateMatrixWorld(true); F.g.parent.getWorldQuaternion(_qp); const yaw = Math.atan2(-wd[2], wd[0]); F.g.quaternion.copy(_qp.invert()).multiply(_qa.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
    const droop = Math.max(0, 1 - w * 2.5);
    for (let i = 0; i < pa.count; i++) { const x0 = p0[i * 3], y0 = p0[i * 3 + 1], u = x0 / F.w; const wv = Math.sin(k * x0 - t * sp) * amp * u + Math.sin(k * 1.7 * x0 - t * sp * 1.3 + y0 * 3) * amp * 0.4 * u;
      pa.setXYZ(i, x0 * (1 - 0.55 * droop) , y0 - droop * x0 * 0.8, wv); }
    pa.needsUpdate = true; F.m.geometry.computeVertexNormals(); } };

// ================= SUBURB additions (SUB group) =================
{ const sub = G4.sub, bark = toon({ color: '#5e4630' });
  // replace the street-side look with a few big windy trees along the sidewalks (left + right)
  for (const [x, z, s] of [[7.4, -11, 1.35], [7.6, 14, 1.3], [-7.4, -6, 1.3], [-7.4, 22, 1.4], [7.4, -33, 1.3], [-7.6, -28, 1.3], [7.5, -56, 1.3], [-7.4, -60, 1.35]]) wtree(sub, x, z, s);
  // featured big tree whose limb snaps onto the parked yellow car at (-2.75,-42)
  { const g = wtree(sub, -7.8, -43.5, 1.65, { cols: ['#4a8436', '#5a9640', '#3c7232', '#62a046'] }); G5.bigTree = g;
    const lg = grpAt(sub, -7.3, 5.3, -42.2); G5.limb = lg; const L = 5.6; const lb_ = add(cyl(0.11, 0.22, L, 9), bark, L / 2, 0, 0, lg); lb_.rotation.z = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const tw = add(cyl(0.04, 0.07, 1.4, 6), bark, 1.8 + k * 1.3, 0.3, (k % 2 ? 0.4 : -0.4), lg); tw.rotation.set(k % 2 ? 0.6 : -0.6, 0, 0.5); }
    add(cyl(0.2, 0.2, 0.06, 10), toon({ color: '#e8d2a0' }), 0.02, 0, 0, lg).rotation.z = Math.PI / 2; for (let k = 0; k < 7; k++) { const b = add(new THREE.IcosahedronGeometry(0.75 + (k % 3) * 0.15, 1), toon({ color: ['#4a8436', '#5a9640', '#62a046'][k % 3] }), 2.2 + k * 0.55, 0.35 + (k % 2) * 0.3, (k % 3 - 1) * 0.45, lg); }
    G5.snap = add(new THREE.CircleGeometry(0.2, 10), toon({ color: '#e8d2a0' }), -7.3, 5.3, -42.2, sub, { cast: false }); G5.snap.rotation.y = Math.PI / 2; G5.snap.visible = false; }
  // street-name sign + pole (the bag slams into it; Milo grabs it)
  { const g = grpAt(sub, 5.95, 0.16, -12.5); G5.sign = g; add(cyl(0.05, 0.05, 3.1, 10), toon({ color: '#8a929c', metalness: 0.5, roughness: 0.4 }), 0, 1.55, 0, g);
    const tM = stdT(textT([['MAPLE ST', 150]], { bg: '#1f7a46', fg: '#ffffff', bd: '#ffffff', bw: 10, w: 1024, h: 220 })), gM = toon({ color: '#1f7a46' });
    add(box(0.03, 0.26, 1.2), [tM, tM, gM, gM, gM, gM], 0, 3.0, 0, g);
    const sM = stdT(textT([['SLOW', 200]], { bg: '#f2c84a', fg: '#1a1a1e', bd: '#1a1a1e', bw: 26, w: 512, h: 512 })), yM = toon({ color: '#f2c84a' });
    const s2 = add(box(0.03, 0.75, 0.75), [sM, sM, yM, yM, yM, yM], 0, 2.35, 0, g); s2.rotation.x = Math.PI / 4; G5.signPlate = s2; }
  // hero door: open leaf + dark doorway (hero house facade x=11.5, door centre z=1.1)
  { add(new THREE.PlaneGeometry(1.0, 2.1), toon({ color: '#2a2018' }), 11.42, 1.35, 1.1, sub, { cast: false }).rotation.y = -Math.PI / 2;
    const hg = grpAt(sub, 11.4, 0, 0.6); G5.door = hg; add(box(0.06, 2.1, 1.0), toon({ color: '#2e5ea8' }), 0, 1.35, 0.5, hg); hg.rotation.y = -1.4; }
  // brick garden wall in the neighbour's front yard (Milo hides behind it)
  { const bw = add(box(3.6, 1.5, 0.35), toon({ map: texR(P3.brick(5), 3, 1.4) }), 8.6, 0.16 + 0.75, -21.2, sub); add(box(3.8, 0.1, 0.45), toon({ color: '#c8c0b4' }), 8.6, 0.16 + 1.55, -21.2, sub); }
  // patio set (front yard) + trampoline + rolling bin + roof panels + gutter + flags
  { const wht = toon({ color: '#f4f2ec', roughness: 0.6 }); const mk = (x, z, chair) => { const g = grpAt(sub, x, 0.16, z);
      if (chair) { add(box(0.5, 0.06, 0.5), wht, 0, 0.45, 0, g); add(box(0.5, 0.5, 0.06), wht, 0, 0.72, -0.22, g); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box(0.05, 0.45, 0.05), wht, a, 0.22, b, g); }
      else { add(cyl(0.55, 0.55, 0.05, 20), wht, 0, 0.72, 0, g); add(cyl(0.04, 0.04, 0.72, 8), wht, 0, 0.36, 0, g); add(cyl(0.3, 0.3, 0.04, 16), wht, 0, 0.02, 0, g);
        add(cyl(0.025, 0.025, 2.0, 6), toon({ color: '#d8dce2' }), 0, 1.4, 0, g); const um = add(new THREE.ConeGeometry(1.2, 0.5, 8, 1, true), toon({ color: '#e8402a', side: THREE.DoubleSide }), 0, 2.3, 0, g); }
      return g; };
    G5.patio = [mk(9.2, -26.5, false), mk(8.4, -27.2, true), mk(10.0, -27.0, true)]; G5.patio.forEach((g) => { g.userData.p0 = g.position.clone(); });
    const tg = grpAt(sub, 9.6, 0.16, -44); G5.tramp = tg; tg.userData.p0 = tg.position.clone(); add(new THREE.TorusGeometry(1.6, 0.06, 8, 40), toon({ color: '#3a8ad0', metalness: 0.3 }), 0, 0.85, 0, tg).rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(1.5, 32), toon({ color: '#1e1f24', side: THREE.DoubleSide }), 0, 0.84, 0, tg, { cast: true }).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 6; k++) { const a = k * 1.047; add(cyl(0.035, 0.035, 0.85, 6), toon({ color: '#8a929c' }), Math.cos(a) * 1.55, 0.42, Math.sin(a) * 1.55, tg); }
    const bg = grpAt(sub, 1.4, 0, -30); G5.rbin = bg; const bb = grpAt(bg, 0, 0.36, 0); G5.rbinBody = bb; add(cyl(0.34, 0.3, 0.95, 16), toon({ color: '#2e6a3a', roughness: 0.6 }), 0, 0, 0, bb).rotation.z = Math.PI / 2; add(cyl(0.36, 0.36, 0.05, 16), toon({ color: '#1e4a28' }), 0.49, 0, 0, bb).rotation.z = Math.PI / 2;
    // roof panels on two left-side houses (front slopes face +x): house centres (-16, 6) and (-16, 26); slope from eave x=-11.05,y=3.4 up to ridge x=-16,y=5.4
    const al = Math.atan2(2.0, 4.95), shM = toon({ map: texR(shingleT(80, [18, 10, 30]), 0.6, 0.5) }); G5.panels = [];
    for (const [zc, list] of [[6, [[0.35, -2.4], [0.55, 0.6], [0.3, 2.8]]], [26, [[0.45, -1.6], [0.5, 1.9]]]]) for (const [s, dz] of list) { const pg = grpAt(sub, -11.05 - 4.95 * s, 3.4 + 2.0 * s + 0.17, zc + dz);
      const pm = add(box(1.1, 0.07, 1.5), shM, 0, 0, 0, pg); pg.rotation.z = -al; pg.userData.p0 = pg.position.clone(); pg.userData.k = G5.panels.length; G5.panels.push(pg);
      const hole = add(new THREE.PlaneGeometry(1.1, 1.5), toon({ color: '#6a5040' }), -11.05 - 4.95 * s + 0.06 * Math.sin(al), 3.4 + 2.0 * s + 0.105, zc + dz, sub, { cast: false }); hole.rotation.set(-Math.PI / 2, 0, 0); hole.rotation.order = 'ZXY'; hole.rotation.z = -al; hole.visible = false; pg.userData.hole = hole; }
    const gg = grpAt(sub, -11.0, 3.3, 11.0); G5.gutter = gg; add(box(0.14, 0.14, 10.0), toon({ color: '#e8e8ea', metalness: 0.4 }), 0, 0, -5.0, gg);
    flagPole(sub, 10.5, 17.5, 6.2, '#e8402a', '#f2c84a'); flagPole(sub, -10.6, -14, 5.8, '#2e5ea8', '#f4f2ec'); flagPole(sub, 10.8, -49, 6.0, '#3a9a5a', '#f4f2ec'); }
  // aftermath debris (hidden until Wd.after)
  { const ag = grpAt(sub, 0, 0, 0); G5.after = ag; ag.visible = false; const r = P.rng(31);
    for (let k = 0; k < 16; k++) { const x = (r() - 0.5) * 9, z = 8 - r() * 60, b = grpAt(ag, x, 0.12, z, r() * 6); add(cyl(0.04, 0.08, 1.4 + r() * 1.4, 6), bark, 0, 0.05, 0, b).rotation.z = Math.PI / 2;
      for (let j = 0; j < 3; j++) add(new THREE.IcosahedronGeometry(0.28 + r() * 0.18, 1), toon({ color: ['#4f8a3a', '#5c9a42', '#7a9a3a'][j] }), (r() - 0.5) * 1.4, 0.18, (r() - 0.5) * 0.5, b); }
    for (let k = 0; k < 26; k++) { const s_ = add(box(0.5, 0.03, 0.35), toon({ color: '#4a3a34' }), (r() - 0.5) * 16, 0.17, 10 - r() * 60, ag, { cast: false }); s_.rotation.y = r() * 6; }
    for (let k = 0; k < 260; k++) { const l = add(new THREE.PlaneGeometry(0.22, 0.14), toon({ color: ['#5a9a3a', '#c8862a', '#8aa83a', '#a8682a'][k % 4], side: THREE.DoubleSide }), (r() - 0.5) * 14, 0.175, 10 - r() * 55, ag, { cast: false }); l.rotation.set(-Math.PI / 2, 0, r() * 6); }
    const bin2 = grpAt(ag, -1.2, 0.36, -6, 0.6); add(cyl(0.34, 0.3, 0.95, 16), toon({ color: '#2e6a3a', roughness: 0.6 }), 0, 0, 0, bin2).rotation.z = Math.PI / 2;
    const ch = grpAt(ag, 3.0, 0.4, 2.0, 0.9); ch.rotation.z = 1.9; add(box(0.5, 0.06, 0.5), toon({ color: '#f4f2ec' }), 0, 0, 0, ch); add(box(0.5, 0.5, 0.06), toon({ color: '#f4f2ec' }), 0, 0.27, -0.22, ch); }
}

// ================= WIND-SCIENCE FIELD =================
const fld = new THREE.Group(); fld.position.set(...PL.FLD); world.add(fld); G5.fld = fld;
{ const gr = add(new THREE.PlaneGeometry(900, 900), toon({ map: texR(P.grass(6), 220, 220), color: '#a8c86a' }), 0, 0, -200, fld, { cast: false }); gr.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 18; k++) { const h = add(new THREE.SphereGeometry(40, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: k % 2 ? '#7aa64c' : '#86ad60' }), -260 + k * 32, -14, -240 - (k % 3) * 40, fld, { cast: false }); h.scale.set(1.6, 0.5, 1); }
  for (const x of [-1.75, 1.75]) for (const s of [-1, 1]) { const l = add(new THREE.PlaneGeometry(0.08, 24), toon({ color: '#f4f2ec' }), x + s * 1.45, 0.01, -6, fld, { cast: false }); l.rotation.x = -Math.PI / 2; }
  const ply = toon({ map: texR(P.planks(44), 1, 1), color: '#e8c89a' }); G5.boards = [];
  for (const [x, lab] of [[-1.75, 'A'], [1.75, 'B']]) { const g = grpAt(fld, x, 0, -14); for (const s of [-1, 1]) add(box(0.12, 1.2, 0.12), toon({ color: '#6a4a32' }), s * 0.8, 0.6, -0.05, g);
    const hp = grpAt(g, 0, 1.15, 0); add(box(2.0, 1.5, 0.08), ply, 0, 0.75, 0, hp); const tgt = add(new THREE.CircleGeometry(0.45, 32), stdT((() => { const [c, cg] = cvs(256, 256); for (let k = 0; k < 4; k++) { cg.fillStyle = k % 2 ? '#f4f2ec' : '#d8402a'; cg.beginPath(); cg.arc(128, 128, 124 - k * 30, 0, 7); cg.fill(); } return c; })()), 0, 0.75, 0.045, hp, { cast: false });
    G5.boards.push(hp); }
  // labels over each lane (unlit, readable)
  G5.labA = dynBoard(3.0, 1.5, 1024, 512, fld, -1.75, 4.0, -9.0, 0, 'basic'); G5.labB = dynBoard(3.0, 1.5, 1024, 512, fld, 1.75, 4.0, -9.0, 0, 'basic');
  G5.formula = dynBoard(5.0, 6.4, 1000, 1280, fld, 0, 3.7, -30, 0, 'basic'); G5.formFrame = grpAt(fld, 0, 0, 0); add(box(5.3, 6.7, 0.2), toon({ color: '#2b2f3a' }), 0, 3.7, -30.12, G5.formFrame); for (const s of [-1, 1]) add(box(0.25, 0.6, 0.25), toon({ color: '#2b2f3a' }), s * 2.0, 0.3, -30.12, G5.formFrame);
  // air-current streaks: two lanes (slow A, fast B), additive ribbons
  const [c, g] = cvs(256, 64); const gr2 = g.createLinearGradient(0, 0, 256, 0); gr2.addColorStop(0, 'rgba(255,255,255,0)'); gr2.addColorStop(0.75, 'rgba(255,255,255,.9)'); gr2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr2; g.fillRect(0, 0, 256, 64);
  const vg = g.createLinearGradient(0, 0, 0, 64); g.globalCompositeOperation = 'destination-in'; vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.5, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 64);
  const st = P.tex(c); G5.streak = [];
  for (const [lane, n, col] of [[0, 26, '#8fd0ff'], [1, 70, '#ffd27a']]) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: st, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), n);
    m.frustumCulled = false; m.userData.ndSkip = true; m.castShadow = false; fld.add(m); G5.streak.push({ m, lane, n }); }
  flagPole(fld, -4.6, -9, 4.5, '#8fd0ff', '#f4f2ec', 1.2, 0.7); flagPole(fld, 4.6, -9, 4.5, '#ffb040', '#f4f2ec', 1.2, 0.7);
  for (let k = 0; k < 10; k++) wtree(fld, (k % 2 ? 1 : -1) * (12 + (k * 7) % 14), -20 - k * 6, 1.3 + (k % 3) * 0.2);
}
const streakUpdate = (Wd, f) => { const t = f / 30, FS = Wd.fieldSpd || [0, 0];
  for (const S of G5.streak) { const v = S.lane ? 18 : 1.8, len = S.lane ? 3.2 : 1.2, x0 = S.lane ? 1.75 : -1.75, on = FS[S.lane];
    for (let i = 0; i < S.n; i++) { if (!on) { _m5.makeScale(0, 0, 0); S.m.setMatrixAt(i, _m5); continue; } const L = 20, z = 6 - ((h5(i + S.lane * 50) * L + v * t) % L), x = x0 + (h5(i + 3 + S.lane * 50) - 0.5) * 2.4, y = 0.3 + h5(i + 7 + S.lane * 50) * 2.3;
      _p5.set(x, y + 0.04 * Math.sin(t * 6 + i), z); _q5.setFromEuler(_e5.set(0, Math.PI / 2, 0)); _s5.set(len * on, (S.lane ? 0.09 : 0.07) * on, 1); _m5.compose(_p5, _q5, _s5); S.m.setMatrixAt(i, _m5); }
    S.m.instanceMatrix.needsUpdate = true; } };
const drawLab = (g, w, h, o) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(14,22,40,.88)'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.fill(); g.strokeStyle = o.col; g.lineWidth = 12; g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 92px Arial Black, Arial'; g.fillText('SPEED ' + o.sp, w / 2, 150);
  g.fillStyle = o.col; g.font = '900 72px Arial Black, Arial'; g.fillText('PRESSURE ' + o.pr, w / 2, 290); const bw = w - 140; g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(70, 350, bw, 80); g.fillStyle = o.col; g.fillRect(70, 350, bw * o.bar, 80); };
const drawFormula = (g, w, h, o) => { g.fillStyle = '#0f1a30'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ac8ff'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 118px Arial Black, Arial'; g.fillText('PRESSURE', w / 2, 170); g.fillStyle = '#ffd27a'; g.fillText('∝ SPEED²', w / 2, 310);
  const X0 = 150, Y0 = 1130, XW = 760, YH = 680; g.strokeStyle = '#8aa0c0'; g.lineWidth = 6; g.beginPath(); g.moveTo(X0, Y0 - YH - 20); g.lineTo(X0, Y0); g.lineTo(X0 + XW + 20, Y0); g.stroke();
  g.fillStyle = '#8aa0c0'; g.font = '700 44px Arial'; g.fillText('wind speed →', X0 + XW / 2, Y0 + 70); g.save(); g.translate(X0 - 60, Y0 - YH / 2); g.rotate(-Math.PI / 2); g.fillText('pressure →', 0, 0); g.restore();
  const k = o.k; g.strokeStyle = '#ffd27a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = X0 + u * XW, y = Y0 - u * u * YH; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = '#8fd0ff'; g.lineWidth = 6; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X0 + XW * Math.min(1, k), Y0 - YH * 0.1 * Math.min(1, k)); g.stroke(); g.setLineDash([]);
  for (const [u, t] of [[0.3, '×3 → ×9'], [0.5, '×5 → ×25'], [1.0, '×10 → ×100']]) if (k >= u) { const x = X0 + u * XW, y = Y0 - u * u * YH; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    g.font = '900 52px Arial Black, Arial'; g.fillStyle = '#ffffff'; g.textAlign = u > 0.9 ? 'right' : 'left'; g.fillText(t, x + (u > 0.9 ? -30 : 26), y - 24); g.textAlign = 'center'; } };

// ================= HIGHWAY =================
const hwy = new THREE.Group(); hwy.position.set(...PL.HWY); world.add(hwy); G5.hwy = hwy;
{ const rd = add(new THREE.PlaneGeometry(15, 1400), toon({ map: texR(P2.asphalt(25), 2, 150), color: '#7e7e88' }), 0, 0.02, -500, hwy, { cast: false }); rd.rotation.x = -Math.PI / 2;
  const gr = add(new THREE.PlaneGeometry(1200, 1400), toon({ map: texR(P.grass(6), 300, 350), color: '#b8b868' }), 0, 0, -500, hwy, { cast: false }); gr.rotation.x = -Math.PI / 2;
  for (const x of [-0.12, 0.12]) { const l = add(new THREE.PlaneGeometry(0.12, 1400), toon({ color: '#f2c84a' }), x, 0.03, -500, hwy, { cast: false }); l.rotation.x = -Math.PI / 2; }
  for (const x of [-7.2, 7.2]) { const l = add(new THREE.PlaneGeometry(0.15, 1400), toon({ color: '#f4f2ec' }), x, 0.03, -500, hwy, { cast: false }); l.rotation.x = -Math.PI / 2; }
  for (let z = 150; z > -1150; z -= 12) for (const x of [-3.6, 3.6]) { const d = add(new THREE.PlaneGeometry(0.14, 4), toon({ color: '#f4f2ec' }), x, 0.03, z, hwy, { cast: false }); d.rotation.x = -Math.PI / 2; }
  const gm = toon({ color: '#c0c6ce', metalness: 0.5, roughness: 0.4 }); for (const x of [-8.6, 8.6]) { add(box(0.08, 0.32, 1400), gm, x, 0.6, -500, hwy); for (let z = 150; z > -1150; z -= 4) add(box(0.12, 0.7, 0.12), toon({ color: '#8a8a92' }), x + Math.sign(x) * 0.1, 0.35, z, hwy); }
  for (let z = 120; z > -1100; z -= 30) for (const s of [-1, 1]) { const x = s * (16 + ((z * 7) % 11)); if ((z / 30) % 3 === 0) pine(hwy, x, z, 1.3); else wtree(hwy, x, z, 1.2 + ((z * 3) % 5) * 0.08); }
  // wind turbines on the horizon (blades spin fast)
  G5.turb = []; for (let k = 0; k < 7; k++) { const x = -160 + k * 55, z = -380 - (k % 3) * 60, g = grpAt(hwy, x, 0, z); add(cyl(0.9, 1.6, 60, 12), toon({ color: '#f2f4f6' }), 0, 30, 0, g);
    const hub = grpAt(g, 0, 60, 2); add(box(2.2, 2.2, 5), toon({ color: '#f2f4f6' }), 0, 0, -1, hub); for (let b = 0; b < 3; b++) { const bl = add(box(1.0, 26, 0.3), toon({ color: '#f4f6f8' }), 0, 13, 1.6, grpAt(hub, 0, 0, 0, 0)); bl.parent.rotation.z = b * 2.094; } G5.turb.push(hub); }
  // electronic warning gantry
  { const g = grpAt(hwy, 0, 0, -70); for (const s of [-1, 1]) add(box(0.4, 7.2, 0.4), toon({ color: '#8a929c' }), s * 9.2, 3.6, 0, g); add(box(18.8, 0.5, 0.5), toon({ color: '#8a929c' }), 0, 7.0, 0, g);
    const b = add(new THREE.PlaneGeometry(7.6, 2.0), new THREE.MeshBasicMaterial({ map: P.tex((() => { const [c, cg] = cvs(1520, 400); cg.fillStyle = '#0c0c10'; cg.fillRect(0, 0, 1520, 400); cg.fillStyle = '#ffb020'; cg.textAlign = 'center'; cg.font = '900 150px Arial Black, Arial'; cg.fillText('HIGH WINDS', 760, 170); cg.font = '900 120px Arial Black, Arial'; cg.fillText('SLOW DOWN', 760, 330); return c; })()), toneMapped: false }), 3.4, 6.0, 0.28, g, { cast: false });
    add(box(7.9, 2.3, 0.4), toon({ color: '#2b2f3a' }), 3.4, 6.0, 0.05, g); }
  // little red car (Milo drives) + steering wheel; delivery truck
  const car = carMesh('#d8402a', hwy, 0.15); G5.car = car; const sw = add(new THREE.TorusGeometry(0.19, 0.03, 8, 20), toon({ color: '#1e1f24' }), 0.38, 1.12, 0.32, car); sw.rotation.set(-0.5, 0, 0);
  const tk = grpAt(hwy, 3.6, 0, -40); G5.truck = tk; const tb = grpAt(tk, 0, 0, 0); G5.truckBody = tb;
  const trailerT = textT([['BIG HAUL', 300], ['DELIVERY CO.', 150]], { bg: '#f4f2ec', fg: '#d8402a', border: false, w: 2048, h: 600 });
  const trM = toon({ map: texR(trailerT, 1, 1) }), wM = toon({ color: '#f4f2ec' }); add(box(2.6, 3.0, 11), [trM, trM, wM, wM, wM, wM], 0, 2.35, -2.5, tb);
  add(box(2.5, 2.4, 2.6), toon({ color: '#2e5ea8', roughness: 0.4, metalness: 0.2 }), 0, 1.75, 4.6, tb); markGlass(add(box(2.3, 0.9, 0.06), glassM('#9ab8d0', 0.4), 0, 2.4, 5.92, tb, { cast: false })); add(box(2.6, 0.5, 0.3), toon({ color: '#c0c6ce', metalness: 0.5 }), 0, 0.75, 5.95, tb);
  for (const z of [5, 3.6, -5.5, -6.8]) for (const s of [-1, 1]) { const w = add(cyl(0.5, 0.5, 0.35, 16), toon({ color: '#1e1f24' }), s * 1.15, 0.5, z, tb); w.rotation.z = Math.PI / 2; }
  for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.15, 12), new THREE.MeshBasicMaterial({ color: '#fff6dc' }), s * 0.9, 1.0, 6.11, tb, { cast: false });
}

// ================= CITY SQUARE: market stalls, shop row with shutters, mall with window + interior, glass office tower =================
const sq = new THREE.Group(); sq.position.set(...PL.SQ); world.add(sq); G5.sq = sq;
{ const pv = add(new THREE.PlaneGeometry(400, 400), toon({ map: texR(P2.pavement(22), 80, 80), color: '#d8d0c8' }), 0, 0, 0, sq, { cast: false }); pv.rotation.x = -Math.PI / 2;
  // shop row (west, facades face +x) with rolling shutters
  G5.shutters = []; const SH = [['BAKERY', '#2e7ed0'], ['FLOWERS', '#e86a9a'], ['BOOKS', '#3a9a5a'], ['CAFE', '#c8302a'], ['PHONES', '#8a5ad0']];
  SH.forEach(([nm, col], i) => { const z = 14 - i * 7, g = grpAt(sq, -16, 0, z); add(box(6, 9, 6.8), toon({ map: texR(P.plaster(8 + i, 30), 2, 3), color: WALLS[i % WALLS.length] }), -3, 4.5, 0, g);
    add(new THREE.PlaneGeometry(5.6, 3.2), toon({ color: '#3a4a5a', roughness: 0.2 }), 0.01, 1.7, 0, g, { cast: false }).rotation.y = Math.PI / 2;
    const sg = add(new THREE.PlaneGeometry(5.4, 0.9), stdT(textT([[nm, 150]], { bg: col, fg: '#ffffff', border: false, w: 1024, h: 180 })), 0.03, 3.8, 0, g, { cast: false }); sg.rotation.y = Math.PI / 2;
    const aw = add(box(1.4, 0.1, 5.8), toon({ color: col }), 0.7, 3.25, 0, g); aw.rotation.z = -0.3;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { add(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshStandardMaterial({ color: '#4a6a8a', roughness: 0.15, metalness: 0.5 }), 0.02, 5.4 + k * 2.2, -2 + j * 2, g, { cast: false }).rotation.y = Math.PI / 2; }
    const shM = toon({ map: texR((() => { const [c, cg] = cvs(256, 256); cg.fillStyle = '#b8bec6'; cg.fillRect(0, 0, 256, 256); for (let k = 0; k < 16; k++) { cg.fillStyle = 'rgba(0,0,0,.25)'; cg.fillRect(0, k * 16, 256, 3); cg.fillStyle = 'rgba(255,255,255,.35)'; cg.fillRect(0, k * 16 + 4, 256, 2); } return c; })(), 3, 2), metalness: 0.4, roughness: 0.5 });
    const sh = grpAt(g, 0.08, 3.3, 0); const shp = add(new THREE.PlaneGeometry(5.6, 3.2), shM, 0, -1.6, 0, sh, { cast: false }); shp.rotation.y = Math.PI / 2; sh.userData.p = shp; G5.shutters.push(sh); });
  // mall (north, facade faces +z at z=-14) with a big window (opening) and interior room behind it
  { const mw = toon({ map: texR(P.plaster(61, 30), 4, 3), color: '#e8e0d4' }), fz = -14; const g = grpAt(sq, 4, 0, fz);
    // facade pieces around a window opening x in [-7,-1], y in [1.0,4.2]; entrance doors x in [2,7]
    add(box(26, 9.6, 0.5), mw, 0, 9.6 + 4.8 - 0.01 + 0.0, -0.25, g); add(box(26, 1.0, 0.5), mw, 0, 0.5, -0.25, g);
    add(box(6, 3.2, 0.5), mw, -10, 2.6, -0.25, g); add(box(3, 3.2, 0.5), mw, 0.5, 2.6, -0.25, g); add(box(4.0, 3.2, 0.5), mw, 11, 2.6, -0.25, g); add(box(26, 5.4, 0.5), mw, 0, 4.2 + 2.7, -0.25, g);
    add(box(6.2, 0.14, 0.62), toon({ color: '#8a929c' }), -4, 1.0, -0.2, g); add(box(6.2, 0.14, 0.62), toon({ color: '#8a929c' }), -4, 4.2, -0.2, g); for (const x of [-7, -4, -1]) add(box(0.14, 3.2, 0.62), toon({ color: '#8a929c' }), x, 2.6, -0.2, g);
    G5.mallGlass = markGlass(add(new THREE.PlaneGeometry(6, 3.2), glassM('#cfe4f4', 0.12), -4, 2.6, -0.1, g, { cast: false }));
    const ent = add(new THREE.PlaneGeometry(7, 3.2), toon({ color: '#2a3442', roughness: 0.2, metalness: 0.4 }), 5.5, 2.6, 0.02, g, { cast: false });
    for (const x of [2.5, 4.3, 6.1, 7.9]) add(box(0.1, 3.2, 0.1), toon({ color: '#c0c6ce', metalness: 0.5 }), x, 2.6, 0.06, g);
    const sg = add(new THREE.PlaneGeometry(9, 1.6), stdT(textT([['CITY MALL', 170]], { bg: '#1e2a4a', fg: '#ffd27a', border: false, w: 1600, h: 280 })), 5.5, 5.6, 0.03, g, { cast: false });
    // interior behind the window
    const fl = add(new THREE.PlaneGeometry(14, 8), toon({ map: texR(P.planks(31), 6, 4), color: '#c89a6a' }), -4, 0.02, -4.4, g, { cast: false }); fl.rotation.x = -Math.PI / 2;
    add(box(14, 4.6, 0.2), toon({ color: '#e8dccc' }), -4, 2.3, -8.4, g); add(box(0.2, 4.6, 8), toon({ color: '#e8dccc' }), -11, 2.3, -4.4, g); add(box(0.2, 4.6, 8), toon({ color: '#e8dccc' }), 3, 2.3, -4.4, g);
    add(box(14, 0.2, 8), toon({ color: '#f4f2ee', emissive: '#2a2620' }), -4, 4.7, -4.4, g);
    for (let k = 0; k < 3; k++) { add(box(3.0, 0.08, 0.6), toon({ color: '#8a6a4a' }), -8 + k * 4, 1.4, -8.0, g); add(box(3.0, 0.08, 0.6), toon({ color: '#8a6a4a' }), -8 + k * 4, 2.3, -8.0, g);
      for (let j = 0; j < 6; j++) add(box(0.35, 0.5, 0.35), toon({ color: ['#e8402a', '#2e5ea8', '#f2c84a', '#3a9a5a'][(j + k) % 4] }), -9.2 + k * 4 + j * 0.48, 1.7, -8.0, g); }
    glowAt(-4, 4.3, -4, g, 1.2); }
  // glass office tower (east), facade faces -x at x=18; featured pane grid near ground for the close-up
  { const tx = 26, g = grpAt(sq, tx, 0, -2); const skyRefl = (() => { const [c, cg] = cvs(512, 1024); const gr = cg.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#5a6a88'); gr.addColorStop(0.6, '#8a9ab8'); gr.addColorStop(1, '#4a5468'); cg.fillStyle = gr; cg.fillRect(0, 0, 512, 1024);
      for (let k = 0; k < 30; k++) { cg.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.06})`; cg.beginPath(); cg.ellipse(Math.random() * 512, Math.random() * 700, 80 + Math.random() * 120, 14, -0.2, 0, 7); cg.fill(); }
      cg.strokeStyle = '#2b2f3a'; cg.lineWidth = 8; for (let k = 0; k <= 4; k++) { cg.beginPath(); cg.moveTo(k * 128, 0); cg.lineTo(k * 128, 1024); cg.stroke(); } for (let k = 0; k <= 8; k++) { cg.beginPath(); cg.moveTo(0, k * 128); cg.lineTo(512, k * 128); cg.stroke(); } return c; })();
    const gm = toon({ map: texR(skyRefl, 4, 8), roughness: 0.2, metalness: 0.3, color: '#d8e4f0' }); add(box(16, 70, 16), [toon({ color: '#3a4250' }), gm, toon({ color: '#8a929c' }), toon({ color: '#3a4250' }), gm, gm], 0, 35, 0, g);
    // featured panes on the -x face around y 3..12, z -6..6 (each 2 x 2.2 m)
    const paneT = (() => { const [c, cg] = cvs(256, 256); const gr = cg.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#d0def0'); gr.addColorStop(0.5, '#a4b8d2'); gr.addColorStop(1, '#c0d0e6'); cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
      cg.fillStyle = 'rgba(255,255,255,.25)'; cg.beginPath(); cg.moveTo(30, 0); cg.lineTo(90, 0); cg.lineTo(0, 120); cg.lineTo(0, 60); cg.fill(); return c; })();
    const crackT = (() => { const [c, cg] = cvs(256, 256); cg.clearRect(0, 0, 256, 256); const r = P.rng(4), segs = [];
      for (let k = 0; k < 14; k++) { const pts = [[128, 118]]; let x = 128, y = 118; const a = k * 0.45 + r() * 0.3; for (let j = 0; j < 6; j++) { x += Math.cos(a + (r() - 0.5) * 0.6) * 26; y += Math.sin(a + (r() - 0.5) * 0.6) * 26; pts.push([x, y]); } segs.push(pts); }
      for (const [col, lw] of [['rgba(20,28,40,.85)', 7], ['rgba(255,255,255,.98)', 3]]) { cg.strokeStyle = col; cg.lineWidth = lw; for (const pts of segs) { cg.beginPath(); pts.forEach(([x, y], i) => i ? cg.lineTo(x, y) : cg.moveTo(x, y)); cg.stroke(); } for (let k = 1; k < 4; k++) { cg.beginPath(); cg.arc(128, 118, k * 28, 0, 7); cg.stroke(); } } return c; })();
    G5.panes = []; const frameM = toon({ color: '#2b2f3a' });
    for (let iy = 0; iy < 5; iy++) for (let iz = 0; iz < 6; iz++) { const y = 2.2 + iy * 2.3, z = -5.5 + iz * 2.1, pg = grpAt(g, -8.02, y, z);
      const pm = add(new THREE.PlaneGeometry(2.0, 2.2), toon({ map: P.tex(paneT), roughness: 0.5, metalness: 0, emissive: '#3a4a60', side: THREE.DoubleSide }), 0, 0, 0, pg, { cast: false }); pm.rotation.y = -Math.PI / 2;
      pg.userData.p0 = pg.position.clone(); G5.panes.push(pg);
      add(box(0.12, 0.1, 2.1), frameM, -8.05, y - 1.15, z, g); add(box(0.12, 2.3, 0.1), frameM, -8.05, y, z - 1.05, g); }
    const fp = G5.panes[2 * 6 + 2]; G5.crackPane = fp; const cr = add(new THREE.PlaneGeometry(2.0, 2.2), new THREE.MeshBasicMaterial({ map: P.tex(crackT), transparent: true, depthWrite: false, side: THREE.DoubleSide }), -0.01, 0, 0, fp, { cast: false }); cr.rotation.y = -Math.PI / 2; cr.userData.ndSkip = true; G5.crack = cr;
    G5.paneHole = add(new THREE.PlaneGeometry(2.0, 2.2), toon({ color: '#1a1e26' }), -8.0, fp.position.y, fp.position.z, g, { cast: false }); G5.paneHole.rotation.y = -Math.PI / 2; G5.paneHole.visible = false; }
  // background towers ring
  { const r = P.rng(9); for (let k = 0; k < 26; k++) { const a = -0.3 + k * 0.24, d = 70 + r() * 60, h = 30 + r() * 60, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a)) * d - 30;
    const m = add(box(12, h, 12), toon({ map: P.tex(facadeT(140 + k, ['#c8ccd8', '#b8c0cc', '#d8d0c4'][k % 3], '#6a7c98', Math.round(h / 4), 3, false)) }), x, h / 2, z, sq); } }
  // market stalls (centre), striped canopies tear off; planter trees
  G5.stalls = []; const stripes = (c1, c2) => { const [c, cg] = cvs(256, 256); for (let k = 0; k < 8; k++) { cg.fillStyle = k % 2 ? c1 : c2; cg.fillRect(k * 32, 0, 32, 256); } return c; };
  const SC = [['#e8402a', '#f4f2ec'], ['#2e7ed0', '#f4f2ec'], ['#3a9a5a', '#f2c84a'], ['#f2c84a', '#f4f2ec'], ['#8a5ad0', '#f4f2ec'], ['#e86a9a', '#f4f2ec']];
  SC.forEach(([a, b], i) => { const x = -6 + (i % 3) * 6.5, z = 6 - Math.floor(i / 3) * 7, g = grpAt(sq, x, 0, z); const wood = toon({ color: '#8a6a4a' });
    const tab = grpAt(g, 0, 0, 0); add(box(2.6, 0.08, 1.2), wood, 0, 0.9, 0.3, tab); for (const [px, pz] of [[-1.2, -0.2], [1.2, -0.2], [-1.2, 0.8], [1.2, 0.8]]) add(box(0.06, 0.9, 0.06), wood, px, 0.45, pz, tab);
    for (let j = 0; j < 5; j++) add(new THREE.SphereGeometry(0.11, 10, 8), toon({ color: ['#e8402a', '#f2a03a', '#8ac04a', '#f2d24a', '#c84a8a'][(i + j) % 5] }), -0.9 + j * 0.45, 1.05, 0.3, tab);
    const poles = []; for (const [px, pz] of [[-1.4, -0.4], [1.4, -0.4], [-1.4, 1.0], [1.4, 1.0]]) { const pg = grpAt(g, px, 0, pz); add(cyl(0.035, 0.035, 2.4, 6), toon({ color: '#c0c6ce', metalness: 0.5 }), 0, 1.2, 0, pg); poles.push(pg); }
    const cg_ = grpAt(g, 0, 2.4, 0.3); const geo = new THREE.PlaneGeometry(3.1, 1.8, 10, 6); geo.rotateX(-Math.PI / 2); const can = add(geo, toon({ map: P.tex(stripes(a, b)), side: THREE.DoubleSide }), 0, 0, 0, cg_); can.userData.p0 = geo.attributes.position.array.slice();
    G5.stalls.push({ g, tab, poles, cg: cg_, can, k: i }); });
  for (const [x, z] of [[-11, -6], [11, -6], [-11, 18], [12, 16]]) { add(box(1.6, 0.6, 1.6), toon({ color: '#b8b0a4' }), x, 0.3, z, sq); wtree(sq, x, z, 1.2); }
  flagPole(sq, 13, 4, 7, '#2e5ea8', '#f2c84a'); flagPole(sq, -10, 22, 6, '#e8402a', '#f4f2ec');
}

// ================= AIRPORT =================
const air = new THREE.Group(); air.position.set(...PL.AIR); world.add(air); G5.air = air;
{ const tar = add(new THREE.PlaneGeometry(800, 800), toon({ map: texR(P2.pavement(27), 120, 120), color: '#a8a8ae' }), 0, 0, 100, air, { cast: false }); tar.rotation.x = -Math.PI / 2;
  const rw = add(new THREE.PlaneGeometry(800, 45), toon({ map: texR(P2.asphalt(26), 80, 4), color: '#6a6a72' }), 0, 0.02, 140, air, { cast: false }); rw.rotation.x = -Math.PI / 2;
  for (let x = -380; x < 380; x += 30) { const d = add(new THREE.PlaneGeometry(14, 0.9), toon({ color: '#f4f2ec' }), x, 0.03, 140, air, { cast: false }); d.rotation.x = -Math.PI / 2; }
  for (let k = 0; k < 4; k++) { const l = add(new THREE.PlaneGeometry(0.4, 50), toon({ color: '#f2c84a' }), -45 + k * 30, 0.025, 40, air, { cast: false }); l.rotation.x = -Math.PI / 2; }
  const far = add(new THREE.PlaneGeometry(1400, 600), toon({ map: texR(P.grass(6), 300, 120), color: '#8aa060' }), 0, -0.05, 500, air, { cast: false }); far.rotation.x = -Math.PI / 2;
  // terminal: glass wall at z=0 facing +z, interior z<0
  const tg = grpAt(air, 0, 0, 0); const roofM = toon({ color: '#d8dce2', metalness: 0.3, roughness: 0.4 });
  add(box(110, 0.6, 26), roofM, 0, 9.3, -12, tg); add(box(110, 9, 0.4), toon({ color: '#c8ccd4' }), 0, 4.5, -25, tg);
  const fl = add(new THREE.PlaneGeometry(110, 26), toon({ color: '#d8d4cc', roughness: 0.25, metalness: 0.1 }), 0, 0.03, -12, tg, { cast: false }); fl.rotation.x = -Math.PI / 2;
  G5.termGlass = markGlass(add(new THREE.PlaneGeometry(110, 9), glassM('#b8d4ec', 0.16), 0, 4.5, 0, tg, { cast: false }));
  for (let x = -54; x <= 54; x += 4) add(box(0.18, 9, 0.18), toon({ color: '#4a5260', metalness: 0.5 }), x, 4.5, 0.05, tg); add(box(110, 0.2, 0.25), toon({ color: '#4a5260' }), 0, 3.0, 0.05, tg);
  for (let x = -40; x <= 40; x += 10) add(cyl(0.35, 0.35, 9, 14), toon({ color: '#eef0f2' }), x, 4.5, -10, tg);
  for (let k = 0; k < 8; k++) { const x = -18 + (k % 4) * 6, z = -6 - Math.floor(k / 4) * 3, s = grpAt(tg, x, 0, z); add(box(4.6, 0.12, 0.6), toon({ color: '#2b2f3a' }), 0, 0.48, 0, s); add(box(4.6, 0.6, 0.1), toon({ color: '#2b2f3a' }), 0, 0.8, -0.28, s); for (const sx of [-2.1, 2.1]) add(box(0.08, 0.48, 0.5), toon({ color: '#8a929c' }), sx, 0.24, 0, s); }
  for (const x of [-30, 25]) glowAt(x, 8.6, -8, tg, 2.0);
  G5.board = dynBoard(7.2, 3.6, 1536, 768, tg, -6, 5.4, -16, 0, 'basic'); add(box(7.5, 3.9, 0.3), toon({ color: '#1e1f24' }), -6, 5.4, -16.2, tg);
  // jet bridges + planes at gates (nose toward terminal)
  const plane = (x, z, liv) => { const g = grpAt(air, x, 0, z); const wM = toon({ color: '#f4f6f8', roughness: 0.35, metalness: 0.15 }), lM = toon({ color: liv });
    const fus = add(cyl(1.9, 1.9, 30, 24), wM, 0, 3.4, 4, g); fus.rotation.x = Math.PI / 2; const nose = add(new THREE.SphereGeometry(1.9, 24, 14), wM, 0, 3.4, -11, g); nose.scale.z = 1.6;
    const tail = add(cyl(1.9, 0.5, 9, 24), wM, 0, 3.9, 23.5, g); tail.rotation.x = Math.PI / 2;
    const st = add(box(3.82, 0.5, 30), lM, 0, 2.9, 4, g); const fin = add(box(0.35, 6, 4.5), lM, 0, 7.6, 25, g); fin.rotation.x = -0.45;
    for (const s of [-1, 1]) { const w = add(box(15, 0.35, 4.2), wM, s * 8.5, 2.5, 6, g); w.rotation.y = s * 0.3; const e = add(cyl(0.9, 0.8, 3.2, 16), toon({ color: '#c0c6ce', metalness: 0.4 }), s * 6, 1.6, 4.5, g); e.rotation.x = Math.PI / 2;
      const ts = add(box(5.5, 0.25, 2.2), wM, s * 3.0, 4.6, 26, g); ts.rotation.y = s * 0.25; }
    for (let k = 0; k < 20; k++) for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.16, 10), toon({ color: '#2b3442' }), s * 1.91, 3.9, -7 + k * 1.3, g, { cast: false }).rotation.y = s * Math.PI / 2;
    for (const [px, pz] of [[0, -9], [-3, 7], [3, 7]]) { add(cyl(0.12, 0.12, 1.6, 8), toon({ color: '#8a929c' }), px, 0.9, pz, g); const w = add(cyl(0.45, 0.45, 0.4, 14), toon({ color: '#1e1f24' }), px, 0.45, pz, g); w.rotation.z = Math.PI / 2; }
    const jb = add(box(3.2, 3.2, 12), toon({ color: '#c8ccd4' }), x - 4.5, 3.8, z - 16, air); return g; };
  plane(-28, 26, '#2e5ea8'); plane(4, 26, '#d8402a'); plane(36, 26, '#3a9a5a');
  // windsock
  { const g = grpAt(air, 22, 0, 62); add(cyl(0.08, 0.1, 7, 8), toon({ color: '#f4f2ec' }), 0, 3.5, 0, g); const sk = grpAt(g, 0, 6.8, 0); G5.sock = sk;
    const [c, cg] = cvs(256, 64); for (let k = 0; k < 5; k++) { cg.fillStyle = k % 2 ? '#f4f2ec' : '#f27a20'; cg.fillRect(k * 51.2, 0, 51.2, 64); } const sg = new THREE.CylinderGeometry(0.25, 0.45, 3.2, 16, 6, true); sg.rotateZ(Math.PI / 2); sg.translate(1.6, 0, 0);
    add(sg, toon({ map: P.tex(c), side: THREE.DoubleSide }), 0, 0, 0, sk); }
  // control tower
  { const g = grpAt(air, -70, 0, -40); add(cyl(2.2, 3, 34, 16), toon({ color: '#e8e4dc' }), 0, 17, 0, g); add(cyl(5, 4, 4, 16), toon({ color: '#3a4a5a', roughness: 0.2, metalness: 0.5 }), 0, 36, 0, g); add(cyl(5.4, 5.4, 0.8, 16), toon({ color: '#d8dce2' }), 0, 38.4, 0, g); }
}
const drawBoard = (g, w, h, o) => { g.fillStyle = '#0c1018'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e2a40'; g.fillRect(0, 0, w, 130); g.fillStyle = '#ffd27a'; g.font = '900 80px Arial Black, Arial'; g.textAlign = 'left'; g.fillText('DEPARTURES', 40, 95);
  g.fillStyle = '#8aa0c0'; g.font = '700 40px Arial'; g.fillText('TIME     DESTINATION              STATUS', 40, 190);
  const R = [['09:10', 'LISBON'], ['09:25', 'TOKYO'], ['09:40', 'NEW YORK'], ['10:05', 'CAIRO'], ['10:20', 'SYDNEY'], ['10:45', 'OSLO']];
  R.forEach(([tm, ds], i) => { const y = 270 + i * 82; g.fillStyle = i % 2 ? '#121a28' : '#0f1520'; g.fillRect(20, y - 58, w - 40, 76); g.fillStyle = '#f4f2ec'; g.font = '900 52px Arial Black, Arial'; g.fillText(tm, 40, y); g.fillText(ds, 300, y);
    const c = i < o.n; g.fillStyle = c ? '#ff3a30' : '#5ad08a'; g.fillText(c ? 'CANCELLED' : 'ON TIME', 1050, y); }); };

// ================= LIVING ROOM =================
const liv = new THREE.Group(); liv.position.set(...PL.LIV); world.add(liv); G5.liv = liv;
{ const wallM = toon({ map: texR(P.plaster(71, 22), 3, 2), color: '#e8d8c0' }), trim = toon({ color: '#f6f2ea' });
  const fl = add(new THREE.PlaneGeometry(8, 8), toon({ map: texR(P.planks(31), 4, 4), color: '#b88a5a' }), 0, 0, 0, liv, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(8, 0.15, 8), toon({ color: '#f8f6f2', emissive: '#2a2620' }), 0, 2.95, 0, liv);
  // back wall z=-3 with a window opening x[-0.6,2.2] y[0.8,2.4]
  const bw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, 0.2), wallM, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, liv);
  bw(-4, -0.6, 0, 2.9); bw(2.2, 4, 0, 2.9); bw(-0.6, 2.2, 0, 0.8); bw(-0.6, 2.2, 2.4, 2.9);
  for (const [w, h, x, y] of [[3.0, 0.12, 0.8, 0.76], [3.0, 0.12, 0.8, 2.44], [0.12, 1.7, -0.62, 1.6], [0.12, 1.7, 2.22, 1.6], [0.07, 1.6, 0.8, 1.6]]) add(box(w, h, 0.28), trim, x, y, -3.05, liv);
  G5.livGlass = markGlass(add(new THREE.PlaneGeometry(2.8, 1.6), glassM('#dff0ff', 0.1), 0.8, 1.6, -3.02, liv, { cast: false }));
  add(box(0.2, 2.9, 8), wallM, -4, 1.45, 0, liv); add(box(0.2, 2.9, 8), wallM, 4, 1.45, 0, liv);
  // curtains (flutter), rug, couch, coffee table, lamp, frames, plant
  const cm = toon({ map: P.tex(fabricT('#3a6a8a', 5)), side: THREE.DoubleSide }); G5.curt = [-1.0, 2.6].map((x) => add(new THREE.PlaneGeometry(0.7, 2.2), cm, x, 1.45, -2.9, liv, { cast: false }));
  const rug = add(new THREE.PlaneGeometry(4.2, 2.8), toon({ map: P.tex((() => { const [c, cg] = cvs(512, 340); cg.fillStyle = '#b84a3a'; cg.fillRect(0, 0, 512, 340); cg.strokeStyle = '#f2d8a8'; cg.lineWidth = 14; cg.strokeRect(24, 24, 464, 292); cg.strokeStyle = '#2e4a6a'; cg.lineWidth = 8; cg.strokeRect(60, 60, 392, 220); return c; })()) }), 0.4, 0.01, 0.2, liv, { cast: false }); rug.rotation.x = -Math.PI / 2;
  const cg = grpAt(liv, 0.4, 0, -1.6); G5.couch = cg; const fab = toon({ color: '#3e5f9e', roughness: 1 }), fab2 = toon({ color: '#4a6cae', roughness: 1 });
  add(box(3.0, 0.45, 1.0), fab, 0, 0.22, 0, cg); add(box(3.0, 0.75, 0.25), fab, 0, 0.75, -0.42, cg); for (const s of [-1, 1]) add(box(0.28, 0.65, 1.0), fab, s * 1.5, 0.45, 0, cg);
  for (const s of [-1, 1]) add(box(1.3, 0.16, 0.8), fab2, s * 0.68, 0.53, 0.06, cg); add(box(0.5, 0.4, 0.14), toon({ color: '#e8c048' }), -1.05, 0.75, -0.24, cg).rotation.z = 0.2;
  const tb = grpAt(liv, -2.7, 0, 0.4); add(box(1.3, 0.06, 0.65), toon({ color: '#6a4428' }), 0, 0.42, 0, tb); for (const [a, b] of [[-0.58, -0.27], [0.58, -0.27], [-0.58, 0.27], [0.58, 0.27]]) add(box(0.05, 0.4, 0.05), toon({ color: '#4a3020' }), a, 0.2, b, tb);
  add(cyl(0.07, 0.06, 0.12, 12), toon({ color: '#f4f2ec' }), 0.2, 0.51, 0.05, tb); G5.mug = tb;
  const lp = grpAt(liv, -1.9, 0, -1.8); add(box(0.5, 0.55, 0.5), toon({ color: '#6a4428' }), 0, 0.27, 0, lp); const lh = grpAt(lp, 0, 1.9, 0); G5.lamp = lh; add(cyl(0.015, 0.015, 1.3, 6), toon({ color: '#c8a048', metalness: 0.5 }), 0, -0.65, 0, lh);
  add(new THREE.ConeGeometry(0.3, 0.35, 16, 1, true), toon({ color: '#f2e2c0', emissive: '#6a5030', side: THREE.DoubleSide }), 0, -0.1, 0, lh); glowAt(0, -0.25, 0, lh, 0.9);
  G5.frames = []; for (const [x, y, w, h, c] of [[-2.6, 1.8, 0.7, 0.55, '#5a8ac8'], [-3.85, 1.7, 0.05, 0.6, '#c86a3a']]) { const fr = add(box(w, h, 0.05), toon({ color: '#3a2a20' }), x, y, -2.98, liv); G5.frames.push(fr); add(new THREE.PlaneGeometry(w - 0.1, h - 0.1), toon({ color: c }), 0, 0, 0.03, fr, { cast: false }); }
  const pl = grpAt(liv, 3.2, 0, -2.4); add(cyl(0.22, 0.18, 0.45, 12), toon({ color: '#c86a3a' }), 0, 0.22, 0, pl); for (let k = 0; k < 6; k++) { const l = add(new THREE.SphereGeometry(0.22, 8, 6), toon({ color: '#4f8a3a' }), Math.cos(k) * 0.18, 0.6 + (k % 3) * 0.12, Math.sin(k) * 0.18, pl); l.scale.y = 1.4; }
  // outside the window: lawn, fence, trees, neighbour house (bending trees + debris)
  const og = grpAt(liv, 0, 0, -3.2); const ln = add(new THREE.PlaneGeometry(80, 60), toon({ map: texR(P.grass(6), 30, 20), color: '#9cc068' }), 0, -0.05, -30, og, { cast: false }); ln.rotation.x = -Math.PI / 2;
  const fn = add(woodFence(30), FENCEB, -15, 0, -9, og); for (const [x, z, s] of [[-2.5, -6, 1.2], [3.5, -7, 1.35], [0.5, -14, 1.5], [7, -12, 1.3], [-6, -11, 1.3]]) wtree(og, x, z, s);
  house(og, 4, -24, -1, { seed: 9, hue: 200, sat: 20, lig: 70, door: '#c8302a', garage: false, tree: false, porch: false }).rotation.y = 0;
}

// ---------- bicycle (lives in the jump CITY street) ----------
{ const g = grpAt(world, 0, 0, 0); G5.bike = g; g.visible = false; const fm = toon({ color: '#2e7ed0', metalness: 0.4, roughness: 0.4 }), dk = toon({ color: '#1e1f24' }), ch = toon({ color: '#c0c6ce', metalness: 0.6, roughness: 0.3 });
  G5.wheels = [-0.55, 0.55].map((z) => { const w = grpAt(g, 0, 0.36, z); add(new THREE.TorusGeometry(0.34, 0.035, 8, 28), dk, 0, 0, 0, w).rotation.y = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const sp = add(cyl(0.006, 0.006, 0.66, 4), ch, 0, 0, 0, w); sp.rotation.x = k * Math.PI / 8; } add(cyl(0.04, 0.04, 0.1, 10), ch, 0, 0, 0, w).rotation.z = Math.PI / 2; return w; });
  const bar = (a, b, r = 0.025, m = fm) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), c = add(cyl(r, r, L, 8), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, g); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
  bar([0, 0.36, 0.55], [0, 0.95, 0.42]); bar([0, 0.95, 0.42], [0, 0.9, -0.15]); bar([0, 0.9, -0.15], [0, 0.4, 0.0]); bar([0, 0.4, 0.0], [0, 0.95, 0.42]); bar([0, 0.4, 0.0], [0, 0.36, -0.55]); bar([0, 0.9, -0.15], [0, 0.36, -0.55]);
  bar([-0.28, 1.08, 0.45], [0.28, 1.08, 0.45], 0.02, dk); bar([0, 0.95, 0.42], [0, 1.08, 0.45], 0.022, ch); add(box(0.14, 0.05, 0.26), dk, 0, 0.98, -0.18, g);
  const cr = grpAt(g, 0, 0.4, 0); G5.crank = cr; add(cyl(0.012, 0.012, 0.34, 6), ch, 0, 0, 0, cr); for (const s of [-1, 1]) add(box(0.1, 0.025, 0.05), dk, s * 0.05, s * 0.17, 0, cr); }
// ---------- per-frame wind state ----------
window.__ws5 = (Wd, f, L) => { const t = f / 30, wd = Wd.windDir || [0, 0, 1];
  bendTrees(Wd, f); debrisUpdate(Wd, f); streakUpdate(Wd, f);
  for (const c of clouds) { const o = c.userData.off; const sp = (Wd.cloudSpd ?? 0) * f; c.position.x += wd[0] * sp; c.position.z += wd[2] * sp; c.material.color.set(Wd.cloudCol || '#f2f4fa'); }
  // suburb props
  const lb = Wd.limb ?? 0; G5.limb.rotation.z = lb < 0.3 ? -0.08 * (lb / 0.3) + 0.03 * Math.sin(f * 1.3) * (lb > 0) : lb < 1 ? -0.08 - 0.62 * E5.bounce(clamp5((lb - 0.3) / 0.7)) : -0.7; G5.snap.visible = lb > 0.3;
  G5.limb.position.x = -7.3 + (lb > 0.3 ? 0.2 : 0);
  const dr = Wd.door ?? 1.4; G5.door.rotation.y = -dr;
  for (const pg of G5.panels) { const k = Wd.roof === undefined ? 0 : clamp5((Wd.roof - pg.userData.k * 0.08) / 0.6); const p0 = pg.userData.p0;
    if (Wd.after) { pg.visible = false; pg.userData.hole.visible = true; continue; } pg.visible = true; pg.userData.hole.visible = k > 0.15;
    const fl = k < 0.15 ? Math.sin(f * 2.2 + pg.userData.k) * 0.12 * (k / 0.15) : 0, fly = Math.max(0, k - 0.15) / 0.85;
    pg.position.set(p0.x + fly * 4, p0.y + fly * 6 + Math.sin(fly * 6) * 0.6, p0.z + wd[2] * (fly * fly * 30 + fly * 4));
    pg.rotation.set(fl + fly * (7 + pg.userData.k), fly * 4, -Math.atan2(2, 4.95) + fly * 5 + fl * 0.5); }
  G5.gutter.rotation.x = Wd.after ? 1.2 : -(Wd.gutter ?? 0) * 1.2 + (Wd.gutter > 0 ? 0.05 * Math.sin(f * 1.7) : 0);
  { const k = Wd.patio ?? 0; G5.patio.forEach((g, i) => { const kk = Wd.after ? 1 : clamp5(k * 1.3 - i * 0.15), p0 = g.userData.p0; g.visible = !Wd.after;
      g.position.set(p0.x - kk * 2.5 + Math.sin(kk * 7 + i) * 0.4, p0.y + Math.abs(Math.sin(kk * 9 + i)) * 1.2 * kk, p0.z + kk * kk * 26 * wd[2]); g.rotation.set(kk * (5 + i * 3), kk * 3, kk * (4 - i)); }); }
  { const k = Wd.tramp ?? 0, g = G5.tramp, p0 = g.userData.p0; if (Wd.after) { g.position.set(-15.4, 6.0, 9.0); g.rotation.set(0.32, 0, 0.42); } else { g.position.set(p0.x - k * (Wd.trampX ?? 3), p0.y + Math.sin(Math.min(1, k) * Math.PI * 0.6) * 9 * k, p0.z + (Wd.trampZ !== undefined ? k * Wd.trampZ : k * k * 34)); g.rotation.set(k * 4.4, k * 1.2, k * 2.2); } }
  { const k = Wd.bin; G5.rbin.visible = k !== undefined && !Wd.after; if (k !== undefined) { G5.rbin.position.set(1.4 + Math.sin(k * 3) * 0.6, 0, -30 + k * 46); G5.rbinBody.rotation.x = k * 46 / 0.34; G5.rbinBody.position.y = 0.34; } }
  G5.after.visible = !!Wd.after;
  // field
  G5.boards.forEach((b, i) => { const s = (Wd.fieldSpd || [0, 0])[i] || 0, p = Wd.boardP ? Wd.boardP[i] : 0; b.rotation.x = -(p * 1.25 + (s ? (i ? 0.06 : 0.02) * Math.sin(f * (i ? 2.4 : 0.9)) : 0)); });
  if (Wd.labs) { setBoard(G5.labA, JSON.stringify(Wd.labs[0]), (g, w, h) => drawLab(g, w, h, Wd.labs[0])); setBoard(G5.labB, JSON.stringify(Wd.labs[1]), (g, w, h) => drawLab(g, w, h, Wd.labs[1])); }
  G5.labA.mesh.visible = G5.labB.mesh.visible = !!Wd.labs;
  if (Wd.formula !== undefined) setBoard(G5.formula, 'f' + Wd.formula, (g, w, h) => drawFormula(g, w, h, { k: Wd.formula })); G5.formula.mesh.visible = G5.formFrame.visible = !!Wd.formulaOn;
  // highway
  for (const h of G5.turb) h.rotation.z = -f * 0.35;
  if (Wd.car) { const [x, z, yaw] = Wd.car; G5.car.position.set(x, 0, z); G5.car.rotation.set(0, Math.PI + yaw, 0); }
  if (Wd.truck) { const [x, z, roll] = Wd.truck; G5.truck.position.set(x, 0, z); G5.truck.rotation.y = Math.PI; G5.truckBody.rotation.z = roll; }
  // square
  const sh = Wd.shut ?? 0; G5.shutters.forEach((s, i) => { const k = clamp5(sh * 1.4 - i * 0.12); s.userData.p.scale.y = Math.max(0.01, k); s.userData.p.position.y = -1.6 * k; s.visible = k > 0.01; });
  G5.stalls.forEach((S) => { const k = clamp5((Wd.market ?? 0) * 1.4 - S.k * 0.07), pa = S.can.geometry.attributes.position, p0 = S.can.userData.p0;
    for (let i = 0; i < pa.count; i++) { const x = p0[i * 3], z = p0[i * 3 + 2]; pa.setXYZ(i, x, p0[i * 3 + 1] + (0.12 + 0.3 * Math.min(1, k * 2)) * Math.sin(x * 2.2 - f * 0.9 + z * 3) * (z + 0.9) / 1.8 * Math.min(1, 0.2 + k * 3), z); } pa.needsUpdate = true; S.can.geometry.computeVertexNormals();
    const fly = clamp5((k - 0.35) / 0.65); S.cg.position.set(0 - fly * 3, 2.4 + fly * 6 + fly * fly * 4, 0.3 + fly * fly * 30 * wd[2]); S.cg.rotation.set(fly * 5, fly * 2, fly * 3);
    S.poles.forEach((p, j) => { p.visible = !Wd.noPoles; p.rotation.z = clamp5((k - 0.5) / 0.4) * (j % 2 ? 1.2 : 0.9); p.rotation.x = clamp5((k - 0.5) / 0.4) * 0.6; });
    S.tab.position.z = clamp5((k - 0.3) / 0.7) ** 2 * 5; S.tab.rotation.y = clamp5((k - 0.3) / 0.7) * 0.6 * (S.k % 2 ? 1 : -1); });
  { const v = Wd.panes ?? 0; G5.panes.forEach((p, i) => { const p0 = p.userData.p0; p.position.x = p0.x + v * 0.03 * Math.sin(f * 2.9 + i * 1.3); p.rotation.x = v * 0.015 * Math.sin(f * 3.3 + i); });
    const ck = Wd.crack ?? 0; G5.crack.visible = ck > 0; G5.crack.material.opacity = Math.min(1, ck * 3); const fp = G5.crackPane, p0 = fp.userData.p0, fl = clamp5((ck - 0.4) / 0.6); G5.paneHole.visible = fl > 0;
    if (fl > 0) { fp.position.set(p0.x - fl * 3 + fl * fl * 2, p0.y - fl * fl * 9 + fl * 1.5, p0.z + fl * fl * 24 * wd[2] + fl * 4); fp.rotation.set(fl * 4, fl * 3, fl * 2); } else fp.rotation.set(0, 0, 0); }
  G5.bike.visible = !!Wd.bike; if (Wd.bike) { const [x, z, wr, cr, yaw] = Wd.bike; G5.bike.position.set(x, 0, z); G5.bike.rotation.y = yaw || 0; G5.wheels.forEach((w) => { w.rotation.x = wr; }); G5.crank.rotation.x = cr; }
  // airport + room
  if (Wd.board !== undefined) setBoard(G5.board, 'b' + Wd.board, (g, w, h) => drawBoard(g, w, h, { n: Wd.board }));
  G5.sock.rotation.y = Math.atan2(-wd[2], wd[0]); G5.sock.rotation.z = -0.15 + 0.06 * Math.sin(f * 1.9); G5.sock.scale.set(1, 1 + 0.05 * Math.sin(f * 3), 1);
  const sk = Wd.shake || 0; G5.lamp.rotation.z = 0.12 * sk * Math.sin(f * 0.55) + 0.04 * Math.sin(f * 0.3); G5.lamp.rotation.x = 0.08 * sk * Math.sin(f * 0.41);
  G5.frames.forEach((fr, i) => { fr.rotation.z = sk * 0.06 * Math.sin(f * 1.7 + i); }); G5.curt.forEach((c, i) => { c.rotation.x = -0.15 * (Wd.wind || 0) * (1 + Math.sin(f * 0.7 + i)); });
};
