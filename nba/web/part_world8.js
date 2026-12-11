// ================= AMAZON: rainforest set (JNG) -- giant trees, buttress roots, canopy ceiling with dappled light, ferns, big leaves, palms,
// lianas, mud, roots, fallen logs, shaking bushes, fireflies, glowing eyes, light shafts =================
const G8 = {}; window.G8 = G8;
{ const JNG = [145000, 0, 0]; const jg = grpAt(scene, JNG[0], JNG[1], JNG[2]); G8.root = jg;
  const R = P.rng(808); const rr = (a, b) => a + (b - a) * R();
  // ---------- painted textures ----------
  const tx = (c, rx_ = 1, ry_ = 1) => { const t = P.tex(c, 1, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx_, ry_); t.anisotropy = 4; return t; };
  const frondC = (() => { const [c, g] = cvs(256, 512); g.lineCap = 'round';
    g.strokeStyle = '#3e6a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 510); g.quadraticCurveTo(122, 250, 128, 8); g.stroke();
    for (let i = 0; i < 26; i++) { const y = 490 - i * 18.5, w = 116 * Math.sin(Math.PI * (0.12 + 0.86 * i / 26)) ** 0.8, sh = 0.82 + 0.18 * Math.sin(i * 1.7);
      for (const s of [-1, 1]) { g.fillStyle = `rgb(${Math.round(70 * sh)},${Math.round(128 * sh)},${Math.round(40 * sh)})`; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * w * 0.6, y - 22, 128 + s * w, y - 30); g.quadraticCurveTo(128 + s * w * 0.55, y - 2, 128, y + 9); g.fill(); } }
    return c; })();
  const leafC = (() => { const [c, g] = cvs(256, 512); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2e6a22'); gr.addColorStop(0.5, '#4f9a32'); gr.addColorStop(1, '#2a5e1e');
    g.fillStyle = gr; g.beginPath(); g.moveTo(128, 508); g.bezierCurveTo(-10, 400, 0, 80, 128, 6); g.bezierCurveTo(256, 80, 266, 400, 128, 508); g.fill();
    g.strokeStyle = 'rgba(200,240,150,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 505); g.lineTo(128, 20); g.stroke(); g.lineWidth = 2.5;
    for (let i = 1; i < 11; i++) { const y = 480 - i * 42; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * 50, y - 26, 128 + s * 96 * Math.sin(Math.PI * (0.1 + 0.85 * i / 11)), y - 50); g.stroke(); } }
    return c; })();
  const palmC = (() => { const [c, g] = cvs(256, 512); g.strokeStyle = '#4a6a24'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 510); g.lineTo(128, 10); g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const y = 500 - i * 14.5, w = 120 * Math.sin(Math.PI * (0.08 + 0.9 * i / 34)); for (const s of [-1, 1]) { g.strokeStyle = i % 3 ? '#4e8a2a' : '#5e9c32'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * w * 0.5, y - 8, 128 + s * w, y + 26); g.stroke(); } }
    return c; })();
  const canopyC = (() => { const [c, g] = cvs(1024, 1024); const r = P.rng(31);
    for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024, s = 18 + r() * 46, sh = 0.55 + 0.45 * r(); g.fillStyle = `rgb(${Math.round(34 * sh)},${Math.round(70 * sh)},${Math.round(26 * sh)})`;
      for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 7); g.fill(); } }
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 34; g.beginPath(); g.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); g.fill(); }
    return c; })();
  const litterC = (() => { const [c, g] = cvs(512, 512); const r = P.rng(44); g.fillStyle = '#4a3a22'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512, s = 5 + r() * 13, k = r(); g.fillStyle = k < 0.45 ? `rgb(${110 + 50 * r() | 0},${74 + 30 * r() | 0},${34 + 14 * r() | 0})` : k < 0.75 ? `rgb(${70 + 30 * r() | 0},${56 + 20 * r() | 0},${30 | 0})` : `rgb(${54 + 30 * r() | 0},${86 + 40 * r() | 0},${34 + 10 * r() | 0})`;
      g.beginPath(); g.ellipse(x, y, s, s * 0.42, r() * 6.3, 0, 7); g.fill(); }
    return c; })();
  const mudC = (() => { const [c, g] = cvs(256, 256); const r = P.rng(55); g.fillStyle = '#3e2a18'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,62,36,.5)' : 'rgba(28,18,10,.5)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 18, 3 + r() * 8, r() * 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(190,200,190,.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 2 + r() * 3, 0, 0, 7); g.fill(); } return c; })();
  const barkC = (() => { const [c, g] = cvs(256, 512); const r = P.rng(66); g.fillStyle = '#5e5240'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 120; i++) { const x = r() * 256; g.strokeStyle = r() < 0.5 ? 'rgba(40,32,24,.6)' : 'rgba(130,118,96,.5)'; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10 * (r() - .5), 170, x + 14 * (r() - .5), 340, x + 8 * (r() - .5), 512); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${70 + 40 * r() | 0},${110 + 40 * r() | 0},${40},${0.35 + 0.4 * r()})`; g.beginPath(); g.ellipse(r() * 256, r() * 512, 8 + r() * 26, 14 + r() * 40, 0, 0, 7); g.fill(); }
    return c; })();
  const fT = tx(frondC), lT = tx(leafC), pT = tx(palmC), cT = tx(canopyC, 7, 4), bT = tx(barkC, 2, 3);
  const aMat = (t, col = '#ffffff', em = '#000000') => { const m = toon({ map: t, color: col, alphaTest: 0.45, side: THREE.DoubleSide, emissive: em, roughness: 0.8 }); return m; };
  const frondM = aMat(fT, '#e6f0d8', '#0c1a06'), leafM = aMat(lT, '#ffffff', '#0a1806'), palmM = aMat(pT, '#e8f0d8', '#0a1606'), leafDk = aMat(lT, '#9ab48a', '#060c04');
  const barkM = toon({ map: bT, color: '#d8ccb8' }), barkDk = toon({ map: tx(barkC, 1, 2), color: '#a89a84' });
  const alphaMesh = (geo, mat, parent, cast = false) => { const m = add(geo, mat, 0, 0, 0, parent, { cast }); m.userData.nd = cardNd(mat.map); if (cast) m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.45 }); return m; };
  // merge geometries keeping uv
  const mergeU = (list) => { const pos = [], nor = [], uv = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  // one bent blade (plane, base at origin, extends +y then bends by droop), then rotate (tilt outward a, yaw y)
  const blade = (w, L, droop, tilt, yaw, x, y, z, twist = 0) => { const g = new THREE.PlaneGeometry(w, L, 1, 4); g.translate(0, L / 2, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / L; p.setZ(i, p.getZ(i) + droop * L * t * t); p.setY(i, p.getY(i) * (1 - 0.25 * droop * t)); }
    g.computeVertexNormals(); g.rotateY(twist); g.rotateX(-tilt); g.rotateY(yaw); g.translate(x, y, z); return g; };
  // ---------- layout: keep-clear zones (action spots + corridors) ----------
  const SEG = [[0, 0, 0, 0, 6.2], [-24, 0, 0, 0, 2.4], [0, 0, 40, 0, 2.8], [28, -8.6, 45, -8.6, 1.6], [6, 14.4, 18, 14.4, 3.2], [12, 0, 12, 14, 2.2], [40, 0, 49, 0, 3.6], [48, 0, 48, 12, 2.2], [41, 12.6, 55, 12.6, 3.4], [36, -1, 36, 4, 2.6],
    [-0.6, 2.1, 1, 2.3, 1.2], [1.7, 4.7, 1.8, 5.2, 1.4], [2.8, 7, 4.2, 11.5, 1.8], [2, 4.4, 9.5, 4.4, 0.9], [26.4, 4.6, 26, 4.2, 1.4], [16.5, 20.5, 16.2, 20, 1.4], [12.75, 17.6, 14.4, 17, 1.4], [31.6, 3.6, 31.4, 3.4, 1.3],
    [39.6, 4.4, 39.3, 4, 1.6], [40.4, 2.2, 40, 1.9, 1.4], [50.6, 5.6, 50.3, 5.2, 1.4], [51.2, 4.8, 49, 4.3, 1.4], [48, 15, 48, 21, 2.2], [49.8, 19.6, 49.5, 19, 1.5], [48.6, 17.6, 50.5, 23.5, 2.0], [36.4, -1, 36.2, -7.4, 1.7], [37.5, 0, 41, -7.6, 1.9]];
  const dseg = (x, z, s) => { const [ax, az, bx, bz] = s, vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); return Math.hypot(x - ax - t * vx, z - az - t * vz); };
  const clear = (x, z, pad = 0) => SEG.every((s) => dseg(x, z, s) > s[4] + pad);
  G8.clear = clear;
  // ---------- ground ----------
  const gr = add(new THREE.PlaneGeometry(260, 150), toon({ map: tx(litterC, 70, 40), color: '#c8b8a0' }), 35, 0, 4, jg, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const mudM = toon({ map: tx(mudC, 2, 2), color: '#ffffff', roughness: 0.22, metalness: 0.05 });
  G8.mud = []; for (const [x, z, rx_, rz_] of [[24, 0.5, 2.6, 1.8], [36, 2.8, 1.9, 1.5], [30, 1.2, 1.2, 0.9], [-8, 0.6, 1.0, 0.7]]) { const m = add(new THREE.CircleGeometry(1, 40), mudM, x, 0.012, z, jg, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(rx_, rz_, 1); G8.mud.push(m);
    const rim = add(new THREE.RingGeometry(0.95, 1.15, 40), toon({ color: '#2e2214', roughness: 0.6 }), x, 0.011, z, jg, { cast: false }); rim.rotation.x = -Math.PI / 2; rim.scale.set(rx_, rz_, 1); }
  // ---------- trees ----------
  const trunks = [], trunksDk = [], fronds = [], leaves = [], leavesDk = [], palms = [], vines = [];
  const bigTree = (x, z, r, h) => { trunks.push(tr(new THREE.CylinderGeometry(r * 0.55, r, h, 14, 4), x, h / 2, z));
    const nb = 4 + (R() * 3 | 0); for (let k = 0; k < nb; k++) { const a = k / nb * 6.28 + R(), L = r * (2.2 + R()), hb = r * (2.4 + 1.6 * R());   // buttress fins
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(L, 0); s.quadraticCurveTo(L * 0.25, hb * 0.2, 0, hb); s.lineTo(0, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.16 + r * 0.1, bevelEnabled: false, curveSegments: 6 }); g.translate(r * 0.5, 0, -0.1); g.rotateY(a); g.translate(x, 0, z); trunksDk.push(g); }
    for (let k = 0; k < 7; k++) { const a = R() * 6.28, y = h * (0.75 + 0.25 * R()), d = 2 + 3 * R(); for (let j = 0; j < 9; j++) leavesDk.push(blade(2.2, 3.4, 0.6, 0.4 + R() * 1.6, R() * 6.28, x + Math.cos(a) * d, y, z + Math.sin(a) * d, R())); } };
  const midTree = (x, z, r, h) => { trunks.push(tr(new THREE.CylinderGeometry(r * 0.6, r, h, 9, 3), x, h / 2, z)); const n = 3 + (R() * 3 | 0);
    for (let k = 0; k < n; k++) { const a = R() * 6.28, y = h * (0.6 + 0.4 * R()), d = 0.8 + 1.6 * R(); for (let j = 0; j < 7; j++) leaves.push(blade(1.3, 2.0, 0.7, 0.5 + R() * 1.4, R() * 6.28, x + Math.cos(a) * d, y, z + Math.sin(a) * d, R())); } };
  const palm = (x, z, h) => { trunksDk.push(tr(new THREE.CylinderGeometry(0.08, 0.12, h, 7), x + 0, h / 2, z)); for (let k = 0; k < 9; k++) palms.push(blade(1.0, 2.6, 0.9, 0.55 + R() * 0.5, k / 9 * 6.28 + R() * 0.3, x, h, z)); };
  const fern = (x, z, s = 1) => { const n = 8 + (R() * 5 | 0); for (let k = 0; k < n; k++) fronds.push(blade(0.55 * s, 1.5 * s, 0.75, 0.5 + R() * 0.7, k / n * 6.28 + R() * 0.4, x, 0, z, R() * 0.3)); };
  const bigLeaf = (x, z, s = 1, dark = false) => { const n = 4 + (R() * 3 | 0); for (let k = 0; k < n; k++) { const a = R() * 6.28, st = (0.4 + 0.7 * R()) * s; vines.push(tr(new THREE.CylinderGeometry(0.015, 0.02, st, 4), x + Math.cos(a) * 0.1, st / 2, z + Math.sin(a) * 0.1));
      (dark ? leavesDk : leaves).push(blade(0.75 * s, 1.15 * s, 0.5, 0.9 + R() * 0.5, a, x + Math.cos(a) * 0.15, st, z + Math.sin(a) * 0.15)); } };
  const placeN = (n, f, pad, xr = [-40, 100], zr = [-32, 40]) => { let k = 0, tries = 0; while (k < n && tries < n * 40) { tries++; const x = rr(...xr), z = rr(...zr); if (!clear(x, z, pad)) continue; f(x, z); k++; } };
  placeN(70, (x, z) => bigTree(x, z, rr(0.7, 1.4), rr(24, 32)), 2.5);
  placeN(170, (x, z) => midTree(x, z, rr(0.12, 0.32), rr(8, 18)), 0.8);
  placeN(70, (x, z) => palm(x, z, rr(3, 7)), 0.8);
  placeN(900, (x, z) => fern(x, z, rr(0.8, 1.4)), 0.2);
  placeN(420, (x, z) => bigLeaf(x, z, rr(0.8, 1.6), R() < 0.4), 0.3);
  // framing trees near the action (fixed, so every spot has big trunks close by)
  for (const [x, z, r] of [[-5.5, -6, 1.2], [6.5, -5.5, 1.0], [-7.5, 5.5, 1.1], [7, 6.2, 0.9], [15, -4.5, 0.8], [27, -5, 1.3], [21, 4.8, 0.9], [44, -4.5, 1.4], [52, -5, 1.0], [44.5, 5.4, 1.1], [53, 5, 1.0], [40, 17.5, 1.3], [57, 17, 1.0], [10, 19, 1.0], [18, 9.5, 0.8]]) bigTree(x, z, r, rr(24, 30));
  // lianas: hang from the canopy, some loop across the corridors
  const liana = (pts, r = 0.04) => vines.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 5, false));
  placeN(80, (x, z) => { const h = rr(14, 22), sw = rr(-1.5, 1.5); liana([[x, h, z], [x + sw * 0.3, h * 0.6, z + 0.3], [x + sw, rr(0.5, 3), z + sw * 0.4], [x + sw * 1.2, 0, z + sw * 0.6]], rr(0.025, 0.06)); }, 0.4);
  for (const [x0, x1, z0, sag] of [[-3, 4, -3.5, 2.2], [9, 15, -2.5, 1.6], [10, 14, 2.6, 2.0], [20, 27, -2.2, 1.4], [31, 38, -3, 1.8], [-16, -10, 2.0, 1.6], [-20, -14, -2.0, 1.4], [44, 51, -3.4, 2.0]]) liana([[x0, 9, z0], [x0 + (x1 - x0) * 0.3, sag + 1.2, z0 + 0.4], [x0 + (x1 - x0) * 0.6, sag, z0 + 0.6], [x1, 10, z0 + 0.2]], 0.045);
  // ground vines across the mud (snare ankles at P3)
  for (let k = 0; k < 6; k++) { const z = rr(-1.2, 2.2); liana([[21.5, 0.02, z], [23, 0.12, z + rr(-0.5, 0.5)], [24.5, 0.05, z + rr(-0.5, 0.5)], [26.5, 0.1, z + rr(-0.4, 0.4)]], 0.03); }
  add(mergeU(trunks), barkM, 0, 0, 0, jg); add(mergeU(trunksDk), barkDk, 0, 0, 0, jg);
  const vineM = toon({ color: '#4a5a2a', roughness: 0.9 }); add(merge(vines), vineM, 0, 0, 0, jg, { cast: false });
  alphaMesh(mergeU(fronds), frondM, jg); alphaMesh(mergeU(leaves), leafM, jg); alphaMesh(mergeU(leavesDk), leafDk, jg); alphaMesh(mergeU(palms), palmM, jg);
  // canopy ceiling: leafy alpha plane (dappled shadows) + a second higher layer
  for (const [y, k] of [[22, 1], [27, 0.8]]) { const cm = aMat(cT, k === 1 ? '#c8d8b8' : '#a8bca0', '#081004'); const c = alphaMesh(new THREE.PlaneGeometry(260, 150), cm, jg, true); c.rotation.x = Math.PI / 2; c.position.set(35, y, 4); }
  // exposed roots (stumble spot next to the P5 mud, and a few others)
  const rootM = toon({ map: tx(barkC, 3, 1), color: '#8a6a4a' });
  G8.roots = []; for (const [x, z, rad, ry, s] of [[36.9, 3.5, 0.55, 0.3, 1], [35.2, 3.9, 0.4, -0.5, 0.8], [23, -1.6, 0.5, 0.2, 0.9], [26, 2.4, 0.45, 1.2, 0.9], [-2.5, 2.6, 0.5, 0.8, 1], [2.8, -2.8, 0.45, -0.6, 1], [47, 10.2, 0.5, 0.4, 1]]) {
    const m = add(new THREE.TorusGeometry(rad, 0.07 * s, 8, 18, Math.PI), rootM, x, -0.02, z, jg); m.rotation.y = ry; G8.roots.push(m); }
  // fallen logs: P4 (sit, seat top ~0.56) and P7 (big fallen tree, shelter)
  const logM = toon({ map: tx(P.mossy(P.rotten(4), 5, 1.4), 3, 1), color: '#c8c0a8' });
  const lg1 = add(new THREE.CylinderGeometry(0.16, 0.19, 6.5, 18), logM, 12, 0.15, 14.7, jg); lg1.rotation.z = Math.PI / 2; lg1.rotation.y = 0.04;
  const lg2 = add(new THREE.CylinderGeometry(0.62, 0.78, 13, 22), logM, 48.5, 0.62, 13.4, jg); lg2.rotation.z = Math.PI / 2; lg2.rotation.y = -0.05;
  { const rp = add(new THREE.CylinderGeometry(1.6, 1.6, 0.35, 20), toon({ map: tx(litterC, 1, 1), color: '#8a6a48' }), 55.2, 1.3, 13.1, jg); rp.rotation.z = Math.PI / 2;   // upturned root plate
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; const m = add(new THREE.CylinderGeometry(0.03, 0.08, 1.2, 5), rootM, 55.4, 1.3 + Math.sin(a) * 1.4, 13.1 + Math.cos(a) * 1.4, jg); m.rotation.x = a; m.rotation.z = 0.6; }
    for (const [x, a] of [[45, 0.7], [50.5, -0.9], [43, -0.5]]) { const b = add(new THREE.CylinderGeometry(0.08, 0.16, 1.6, 8), logM, x, 1.2, 13.4, jg); b.rotation.x = a; b.rotation.z = 0.3; } }
  { const lg3 = add(new THREE.CylinderGeometry(0.16, 0.18, 3.2, 16), logM, 47.4, 0.16, 14.72, jg); lg3.rotation.z = Math.PI / 2; lg3.rotation.y = 0.06; }   // low branch he sits on
  G8.bottleSpot = [47.3, 0.06, 14.35];
  // shaking bushes (P5) in front of the animal path
  G8.bush = []; for (const [x, z, s] of [[34.2, -5.6, 0.72], [35.9, -6.1, 0.8], [37.7, -5.5, 0.75], [39.3, -6.2, 0.7], [32.6, -6.3, 0.7]]) { const g = grpAt(jg, x, 0, z), bl = [];
    for (let k = 0; k < 26; k++) bl.push(blade(0.8 * s, 1.3 * s, 0.6, 0.2 + R() * 1.2, R() * 6.28, rr(-0.4, 0.4) * s, rr(0, 0.6) * s, rr(-0.3, 0.3) * s, R()));
    alphaMesh(mergeU(bl), leafM, g); G8.bush.push(g); }
  // light shafts (sun beams through canopy gaps)
  const shaftMat = new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color('#fff2c0') }, opacity: { value: 0.09 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float opacity; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 3.0); float v = smoothstep(0.0, 0.35, vY) * smoothstep(1.0, 0.75, vY); gl_FragColor = vec4(col * opacity * 2.2 * e * v, 1.0); }` });
  G8.shaftMat = shaftMat; G8.shafts = [];
  for (const [x, z, w] of [[0.8, -1.2, 1.3], [-2.5, 1.8, 0.9], [3, 2.5, 0.8], [12, -1.2, 1.0], [24, -2, 1.2], [36, -3.5, 1.0], [13, 13, 1.0], [48, 11, 1.3], [50.5, 14.5, 0.9], [46, 15, 0.8], [-12, 0, 1.0]]) G8.shafts.push(lightBeam(x + 3, 11, z - 1.5, 24, [0.12, 0, -0.25], jg, w, shaftMat));
  // fireflies + glowing eyes (night)
  const dot = (col) => new THREE.SpriteMaterial({ map: P.tex(P.radial(col, 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  G8.ff = []; const ffM = dot('200,255,140'); for (let k = 0; k < 46; k++) { const sp = new THREE.Sprite(ffM); const c = k < 26 ? [48, 0] : [48, 12]; sp.userData.o = [c[0] + rr(-7, 7), rr(0.4, 3.2), c[1] + rr(-6, 6), R() * 6.28]; sp.scale.set(0.12, 0.12, 1); jg.add(sp); G8.ff.push(sp); }
  G8.eyes = []; const eyM = dot('255,220,120'); for (const [x, y, z] of [[43.5, 0.7, -9], [52.5, 1.1, -10.5], [56, 0.5, -6], [40, 1.6, -7], [49.5, 0.45, -12], [58, 0.9, 1]]) for (const dx of [-0.09, 0.09]) { const sp = new THREE.Sprite(eyM); sp.position.set(x + dx, y, z); sp.scale.set(0.16, 0.16, 1); jg.add(sp); G8.eyes.push(sp); }
  // morning mist sprites
  G8.mist = []; const miM = new THREE.SpriteMaterial({ map: P.tex(P.radial('235,240,225', 0.5)), transparent: true, depthWrite: false, opacity: 0, fog: false }); for (let k = 0; k < 16; k++) { const sp = new THREE.Sprite(miM); sp.position.set(48 + rr(-12, 12), rr(0.5, 2.5), 12 + rr(-10, 8)); sp.scale.set(9, 3, 1); jg.add(sp); G8.mist.push(sp); } G8.mistM = miM;
}
window.__ws8 = (W, f, L) => { const J = W.jng || {}; const on = !!J.on; G8.root.visible = on; if (!on) return;
  // bushes shake
  G8.bush.forEach((g, i) => { const s = (J.shake || 0) * (i === 1 || i === 2 ? 1 : 0.45); g.rotation.z = s * 0.09 * Math.sin(f * 1.3 + i * 2); g.rotation.x = s * 0.07 * Math.sin(f * 1.7 + i); g.position.y = s * 0.02 * Math.abs(Math.sin(f * 2.1 + i)); });
  G8.shaftMat.uniforms.opacity.value = J.shaft ?? 0.09; for (const s of G8.shafts) s.visible = (J.shaft ?? 0.09) > 0.001;
  G8.ff.forEach((sp, k) => { const o = sp.userData.o; sp.visible = !!J.night; sp.position.set(o[0] + 0.4 * Math.sin(f * 0.05 + o[3]), o[1] + 0.25 * Math.sin(f * 0.07 + o[3] * 2), o[2] + 0.4 * Math.cos(f * 0.04 + o[3])); const tw = 0.5 + 0.5 * Math.sin(f * 0.21 + o[3] * 3); sp.scale.set(0.05 + 0.12 * tw, 0.05 + 0.12 * tw, 1); });
  G8.eyes.forEach((sp, k) => { const pair = k >> 1, bl = ((f + pair * 37) % 70) < 4; sp.visible = !!J.eyes && !bl && ((f + pair * 23) % 150) > 30 * (pair % 3); });
  G8.mistM.opacity = J.mist || 0;
};
