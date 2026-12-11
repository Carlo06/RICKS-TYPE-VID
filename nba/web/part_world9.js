// ================= GAME 7: packed basketball arena (ARN) -- glossy hardwood court, two baskets with LED buzzer strips + shot clocks,
// tiered bowl full of fans, LED ribbon boards, centre-hung scoreboard, light rig, scorer's table, benches, courtside seats =================
const G9 = {}; window.G9 = G9;
{ const ARN = [150000, 0, 0]; const ag = grpAt(scene, ARN[0], ARN[1], ARN[2]); G9.root = ag;
  const R = P.rng(909); const rr = (a, b) => a + (b - a) * R();
  const CL = 14.325, CW = 7.62;   // court half length (x) / half width (z)
  // ---------- glossy env map (arena lights above, LED ribbons at the horizon, floor below) ----------
  const envC = (() => { const [c, g] = cvs(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#20242e'); gr.addColorStop(0.42, '#141822'); gr.addColorStop(0.5, '#3a2a40'); gr.addColorStop(0.56, '#6a4a2a'); gr.addColorStop(1, '#2a1a10');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 70; i++) { const x = R() * 1024, y = 20 + R() * 150; g.fillStyle = '#ffffff'; g.fillRect(x, y, 10 + R() * 18, 4 + R() * 5); }
    g.fillStyle = '#fff4d8'; g.fillRect(0, 238, 1024, 6); for (let i = 0; i < 300; i++) { g.fillStyle = ['#e84a3a', '#f2c84a', '#3a8ad0', '#f4f2ec', '#8a5ad0'][i % 5]; g.fillRect(R() * 1024, 200 + R() * 36, 3, 3); }
    return c; })();
  const envT = new THREE.CanvasTexture(envC); envT.mapping = THREE.EquirectangularReflectionMapping; envT.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer); const envRT = pmrem.fromEquirectangular(envT); G9.env = envRT.texture;
  // ---------- court texture ----------
  const PX = 150; // px per metre
  const courtC = (() => { const W = Math.round(2 * (CL + 2.2) * PX), H = Math.round(2 * (CW + 2.2) * PX); const [c, g] = cvs(W, H); const ox = W / 2, oy = H / 2, m = (v) => v * PX;
    // planks along x
    for (let y = 0; y < H; y += 9) { const r = P.rng(y)(); let x = -((y * 37) % 400);
      while (x < W) { const L = 300 + r * 500, sh = 0.9 + 0.12 * Math.sin(x * 0.013 + y * 0.7) + 0.06 * (P.rng(x + y * 3)() - 0.5);
        g.fillStyle = `rgb(${Math.round(214 * sh)},${Math.round(160 * sh)},${Math.round(98 * sh)})`; g.fillRect(x, y, L, 9); g.fillStyle = 'rgba(90,50,20,.25)'; g.fillRect(x, y, 2, 9); x += L; }
      g.fillStyle = 'rgba(80,46,18,.18)'; g.fillRect(0, y + 8, W, 1); }
    // grain
    g.globalAlpha = 0.07; for (let i = 0; i < 2600; i++) { g.strokeStyle = R() < 0.5 ? '#6a3a14' : '#fff0d0'; g.lineWidth = 1; const x = R() * W, y = R() * H; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 40 + R() * 120, y + (R() - 0.5) * 2); g.stroke(); } g.globalAlpha = 1;
    // apron (out of bounds) tint
    g.fillStyle = 'rgba(70,40,110,.78)'; g.fillRect(0, 0, W, m(2.2)); g.fillRect(0, H - m(2.2), W, m(2.2)); g.fillRect(0, 0, m(2.2), H); g.fillRect(W - m(2.2), 0, m(2.2), H);
    const LINE = '#ffffff', lw = m(0.06);
    g.strokeStyle = LINE; g.lineWidth = lw;
    // painted keys + centre circle fill
    for (const sd of [-1, 1]) { const bx = ox + sd * m(CL); g.fillStyle = '#4a2a7a'; g.fillRect(Math.min(bx, bx - sd * m(5.8)), oy - m(2.44), m(5.8), m(4.88)); }
    g.fillStyle = '#4a2a7a'; g.beginPath(); g.arc(ox, oy, m(1.83), 0, 7); g.fill();
    g.strokeRect(ox - m(CL), oy - m(CW), m(2 * CL), m(2 * CW)); g.beginPath(); g.moveTo(ox, oy - m(CW)); g.lineTo(ox, oy + m(CW)); g.stroke();
    g.beginPath(); g.arc(ox, oy, m(1.83), 0, 7); g.stroke(); g.beginPath(); g.arc(ox, oy, m(0.61), 0, 7); g.stroke();
    for (const sd of [-1, 1]) { const bx = ox + sd * m(CL), hx = ox + sd * m(CL - 1.575);
      g.strokeRect(Math.min(bx, bx - sd * m(5.8)), oy - m(2.44), m(5.8), m(4.88));
      const fx = bx - sd * m(5.8); g.beginPath(); g.arc(fx, oy, m(1.83), 0, 7); g.stroke();
      // three-point line: corner straights + arc r 7.24
      const zc = 6.71, xa = Math.sqrt(7.24 * 7.24 - zc * zc); g.beginPath(); g.moveTo(bx, oy - m(zc)); g.lineTo(hx - sd * m(xa), oy - m(zc));
      const a0 = Math.atan2(-zc, -sd * xa), a1 = Math.atan2(zc, -sd * xa); g.arc(hx, oy, m(7.24), a0, a1, sd > 0); g.lineTo(bx, oy + m(zc)); g.stroke();
      g.beginPath(); g.arc(hx, oy, m(1.25), sd > 0 ? Math.PI / 2 : -Math.PI / 2, sd > 0 ? -Math.PI / 2 : Math.PI / 2, sd < 0); g.stroke();
      for (const k of [2.13, 2.97, 3.83, 4.69]) for (const zz of [-1, 1]) { g.beginPath(); g.moveTo(bx - sd * m(k), oy + zz * m(2.44)); g.lineTo(bx - sd * m(k), oy + zz * m(2.6)); g.stroke(); } }
    // centre logo: generic star + GAME 7 wordmark
    g.save(); g.translate(ox, oy); g.fillStyle = '#f2c230'; g.strokeStyle = '#ffffff'; g.lineWidth = m(0.05); g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? m(0.55) : m(1.25); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
    g.font = `900 ${m(0.62)}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = m(0.09); g.strokeStyle = '#2a1640'; g.fillStyle = '#ffffff'; g.strokeText('GAME 7', 0, m(0.05)); g.fillText('GAME 7', 0, m(0.05)); g.restore();
    // apron wordmarks
    g.font = `900 ${m(1.05)}px "Arial Black", Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(255,255,255,.92)';
    g.fillText('THE  FINALS', ox, oy + m(CW + 1.1)); g.save(); g.translate(ox, oy - m(CW + 1.1)); g.rotate(Math.PI); g.fillText('THE  FINALS', 0, 0); g.restore();
    for (const sd of [-1, 1]) { g.save(); g.translate(ox + sd * m(CL + 1.1), oy); g.rotate(sd * Math.PI / 2); g.font = `900 ${m(0.8)}px "Arial Black", Arial, sans-serif`; g.fillText('GAME 7', 0, 0); g.restore(); }
    return c; })();
  const courtT = P.tex(courtC, 1, 1); courtT.anisotropy = 8;
  const floorM = toon({ map: courtT, roughness: 0.28, metalness: 0.05, envMap: G9.env, envMapIntensity: 0.9 });
  const floor = add(new THREE.PlaneGeometry(2 * (CL + 2.2), 2 * (CW + 2.2)), floorM, 0, 0, 0, ag, { cast: false }); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
  const conc = add(new THREE.PlaneGeometry(140, 110), toon({ color: '#1c1a20', roughness: 0.9 }), 0, -0.01, 0, ag, { cast: false }); conc.rotation.x = -Math.PI / 2; conc.receiveShadow = true;
  // ---------- tiered bowl with fans ----------
  const seatM = toon({ color: '#3a2a4a', roughness: 0.8 }), stepM = toon({ color: '#24202a', roughness: 0.9 });
  const X0 = CL + 3.6, Z0 = CW + 3.2; G9.rows = [];
  const tier = (k0, n, dx, dy, x0, z0, y0) => { for (let k = 0; k < n; k++) { const X = x0 + k * dx, Z = z0 + k * dx, y = y0 + k * dy;
      for (const [cx, cz, w, ry, ax] of [[0, -Z, 2 * X, 0, 'z'], [0, Z, 2 * X, Math.PI, 'z'], [-X, 0, 2 * Z, Math.PI / 2, 'x'], [X, 0, 2 * Z, -Math.PI / 2, 'x']]) {
        const b = add(new THREE.BoxGeometry(ax === 'z' ? w + 2 * dx : dx, dy + 0.02, ax === 'z' ? dx : w + 2 * dx), stepM, cx + (ax === 'x' ? Math.sign(cx) * dx / 2 : 0), y - dy / 2, cz + (ax === 'z' ? Math.sign(cz) * dx / 2 : 0), ag, { cast: false }); b.receiveShadow = true;
        const ox_ = ax === 'x' ? Math.sign(cx) * 0.25 : 0, oz_ = ax === 'z' ? Math.sign(cz) * 0.25 : 0;
        const row = crowdRow(ag, cx + ox_, cz + oz_, w, ry, 0.62, 'arena', y - 0.05); G9.rows.push(row); } } };
  tier(0, 16, 0.86, 0.4, X0, Z0, 0.55);
  // fascia LED ribbon between tiers
  const ribbonC = (() => { const [c, g] = cvs(4096, 128); g.fillStyle = '#08060e'; g.fillRect(0, 0, 4096, 128); g.font = '900 78px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle';
    let x = 20; const items = [['GAME 7', '#f2c230'], ['THE FINALS', '#ffffff'], ['DEFENSE!', '#e84a3a'], ['GAME 7', '#f2c230'], ['MAKE SOME NOISE', '#5ab4ff'], ['THE FINALS', '#ffffff']];
    for (let r = 0; r < 3; r++) for (const [t, col] of items) { g.fillStyle = col; g.fillText(t, x, 66); x += g.measureText(t).width + 90; g.fillStyle = '#f2c230'; g.beginPath(); g.arc(x - 45, 64, 10, 0, 7); g.fill(); }
    return c; })();
  const ribT = P.tex(ribbonC, 1, 1); ribT.wrapS = THREE.RepeatWrapping; G9.ribT = ribT;
  const ribM = new THREE.MeshBasicMaterial({ map: ribT, toneMapped: false, fog: false }); ribM.color.setScalar(1.6);
  { const X = X0 + 16 * 0.86, Z = Z0 + 16 * 0.86, y = 0.55 + 16 * 0.4 + 0.6;
    for (const [cx, cz, w, ry] of [[0, -Z, 2 * X, 0], [0, Z, 2 * X, Math.PI], [-X, 0, 2 * Z, Math.PI / 2], [X, 0, 2 * Z, -Math.PI / 2]]) { const m = add(new THREE.PlaneGeometry(w, 1.1), ribM.clone(), cx, y, cz, ag, { cast: false }); m.rotation.y = ry; m.material.map = ribT.clone(); m.material.map.repeat.set(w / 40, 1); m.material.map.needsUpdate = true; G9.ribs = (G9.ribs || []).concat([m.material.map]); }
    tier(16, 12, 0.8, 0.55, X + 0.6, Z + 0.6, y + 1.2); }
  // courtside LED boards + courtside seats with fans (near side and ends)
  const boardC = (() => { const [c, g] = cvs(2048, 128); g.fillStyle = '#0a0812'; g.fillRect(0, 0, 2048, 128); g.font = '900 84px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#f2c230' : '#ffffff'; g.fillText(i % 2 ? 'GAME 7' : 'THE FINALS', 256 + i * 512, 66); } return c; })();
  const boardM = new THREE.MeshBasicMaterial({ map: P.tex(boardC, 1, 1), toneMapped: false }); boardM.color.setScalar(1.3); G9.boardM = boardM;
  for (const [cx, cz, w, ry] of [[0, CW + 2.0, 2 * CL - 2, Math.PI], [-(CL + 2.6), 0, 2 * CW, Math.PI / 2], [CL + 2.6, 0, 2 * CW, -Math.PI / 2]]) {
    const m = add(new THREE.BoxGeometry(w, 0.7, 0.12), boardM, cx, 0.35, cz, ag, { cast: false }); m.rotation.y = ry; }
  for (const [cx, cz, w, ry] of [[0, CW + 2.7, 2 * CL - 2, Math.PI], [-(CL + 3.3), 0, 2 * CW - 1, Math.PI / 2], [CL + 3.3, 0, 2 * CW - 1, -Math.PI / 2]]) G9.rows.push(crowdRow(ag, cx, cz, w, ry, 0.62, 'arena', 0.05));
  // scorer's table + benches (far side)
  { const tab = add(new THREE.BoxGeometry(7, 0.82, 0.8), toon({ color: '#1a1622' }), 0, 0.41, -(CW + 1.7), ag); const lm = add(new THREE.PlaneGeometry(6.9, 0.6), boardM.clone(), 0, 0.42, -(CW + 1.29), ag, { cast: false }); lm.material.map = P.tex(boardC, 1, 1); lm.material.map.repeat.set(0.5, 1);
    G9.chairs = []; const chM = toon({ color: '#2f3a8a' }), chM2 = toon({ color: '#4a2a7a' });
    for (const sd of [-1, 1]) for (let i = 0; i < 9; i++) { const x = sd * (4.6 + i * 0.62), g = grpAt(ag, x, 0, -(CW + 1.9)); add(new THREE.BoxGeometry(0.5, 0.08, 0.48), sd < 0 ? chM : chM2, 0, 0.48, 0, g); add(new THREE.BoxGeometry(0.5, 0.55, 0.07), sd < 0 ? chM : chM2, 0, 0.78, -0.22, g); for (const lx of [-0.2, 0.2]) add(new THREE.CylinderGeometry(0.02, 0.02, 0.46, 6), MAT.iron, lx, 0.23, 0, g); G9.chairs.push(g); }
    // gatorade-style generic coolers / towels
    for (const sd of [-1, 1]) { add(new THREE.CylinderGeometry(0.22, 0.22, 0.5, 14), toon({ color: '#e86a2a' }), sd * 10.6, 0.25, -(CW + 1.8), ag); add(new THREE.BoxGeometry(0.9, 0.35, 0.5), toon({ color: '#d8d8e0' }), sd * 11.4, 0.18, -(CW + 1.9), ag); }
    G9.rows.push(crowdRow(ag, 0, -(CW + 3.0), 2 * CL, 0, 0.62, 'arena', 0.05)); }
  // ---------- baskets ----------
  const netC = (() => { const [c, g] = cvs(256, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 5; for (let i = -8; i < 16; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 32 + 256, 0); g.lineTo(i * 32, 256); g.stroke(); } return c; })();
  const netT = P.tex(netC, 1, 1); netT.wrapS = netT.wrapT = THREE.RepeatWrapping; netT.repeat.set(3, 1.4);
  const netM = toon({ map: netT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, emissive: '#555555' });
  const glassM = new THREE.MeshStandardMaterial({ color: '#dff0ff', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, envMap: G9.env, side: THREE.DoubleSide, depthWrite: false });
  const ledOff = '#4a0808', ledM = []; const clkC = []; G9.clk = []; G9.hoops = [];
  for (const sd of [-1, 1]) { const bg = grpAt(ag, sd * (CL - 1.22), 0, 0); G9.hoops.push(bg);
    const gl = add(new THREE.BoxGeometry(0.03, 1.07, 1.83), glassM, 0, 3.435, 0, bg, { cast: false }); gl.userData.ndSkip = true;
    const fr = toon({ color: '#14141a' }); for (const [y, h, z, w] of [[2.9, 0.05, 0, 1.83], [3.97, 0.05, 0, 1.83], [3.435, 1.07, 0.915, 0.05], [3.435, 1.07, -0.915, 0.05]]) add(new THREE.BoxGeometry(0.06, h, w), fr, 0, y, z, bg);
    for (const [y, h, z, w] of [[3.0, 0.035, 0, 0.59], [3.45, 0.035, 0, 0.59], [3.225, 0.45, 0.295, 0.035], [3.225, 0.45, -0.295, 0.035]]) add(new THREE.BoxGeometry(0.04, h, w), new THREE.MeshBasicMaterial({ color: '#ffffff' }), -sd * 0.02, y, z, bg, { cast: false });
    // red LED buzzer strip around the backboard
    const lm = new THREE.MeshBasicMaterial({ color: ledOff, toneMapped: false }); ledM.push(lm);
    for (const [y, h, z, w] of [[2.88, 0.05, 0, 1.9], [3.99, 0.05, 0, 1.9], [3.435, 1.12, 0.94, 0.05], [3.435, 1.12, -0.94, 0.05]]) add(new THREE.BoxGeometry(0.08, h, w), lm, 0, y, z, bg, { cast: false });
    // rim + net
    const rim = add(new THREE.TorusGeometry(0.2286, 0.012, 8, 32), toon({ color: '#ff5a1a', emissive: '#401000' }), -sd * 0.355, 3.05, 0, bg); rim.rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.15, 0.04, 0.12), toon({ color: '#ff5a1a' }), -sd * 0.08, 3.04, 0, bg);
    const net = add(new THREE.CylinderGeometry(0.22, 0.13, 0.42, 16, 1, true), netM, -sd * 0.355, 2.83, 0, bg, { cast: false }); net.userData.nd = cardNd(netT);
    // stanchion arm + padded base
    const padM = toon({ color: '#2f3a8a' }); add(new THREE.BoxGeometry(1.3, 1.1, 1.9), padM, sd * 3.1, 0.55, 0, bg); add(new THREE.BoxGeometry(0.5, 1.6, 0.5), padM, sd * 2.9, 1.9, 0, bg);
    const arm = add(new THREE.BoxGeometry(2.9, 0.22, 0.3), toon({ color: '#1a1a22' }), sd * 1.5, 3.1, 0, bg); arm.rotation.z = -sd * 0.42;
    // shot clock on top of the backboard
    const [cc, cg] = cvs(256, 128); clkC.push([cc, cg]); const ct = P.tex(cc, 1, 1); G9.clk.push(ct);
    add(new THREE.BoxGeometry(0.22, 0.38, 0.7), toon({ color: '#101014' }), 0, 4.2, 0, bg);
    const face = add(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: ct, toneMapped: false }), -sd * 0.115, 4.2, 0, bg, { cast: false }); face.rotation.y = -sd * Math.PI / 2;
    const face2 = add(new THREE.PlaneGeometry(0.62, 0.3), new THREE.MeshBasicMaterial({ map: ct, toneMapped: false }), sd * 0.115, 4.2, 0, bg, { cast: false }); face2.rotation.y = sd * Math.PI / 2; }
  G9.ledM = ledM; G9.clkC = clkC;
  // ---------- centre-hung scoreboard ----------
  { const sg = grpAt(ag, 0, 12.0, 0); G9.board = sg; const [c, g] = cvs(1024, 576); const t = P.tex(c, 1, 1); G9.sbC = [c, g]; G9.sbT = t;
    const scrM = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); scrM.color.setScalar(1.25);
    add(new THREE.BoxGeometry(8.4, 4.9, 8.4), toon({ color: '#0c0c12' }), 0, 0, 0, sg);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = add(new THREE.PlaneGeometry(8.0, 4.5), scrM, Math.sin(a) * 5.55, -0.2, Math.cos(a) * 5.55, sg, { cast: false }); m.rotation.order = 'YXZ'; m.rotation.set(0.6, a, 0);
      const bk = add(new THREE.PlaneGeometry(8.1, 4.6), toon({ color: '#0c0c12', side: THREE.DoubleSide }), Math.sin(a) * 5.52, -0.2, Math.cos(a) * 5.52, sg, { cast: false }); bk.rotation.order = 'YXZ'; bk.rotation.set(0.6, a, 0); }
    for (const y of [-2.75, 2.75]) { const r = add(new THREE.BoxGeometry(8.8, 0.5, 8.8), new THREE.MeshBasicMaterial({ color: '#f2c230', toneMapped: false }), 0, y, 0, sg, { cast: false }); }
    add(new THREE.CylinderGeometry(0.05, 0.05, 16, 6), MAT.iron, 0, 10.5, 0, sg); }
  // ---------- roof + light rig ----------
  add(new THREE.BoxGeometry(120, 0.5, 100), toon({ color: '#08080c' }), 0, 30, 0, ag, { cast: false });
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); lampM.color.setScalar(3);
  const glowM = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,250,235', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.55 });
  G9.lamps = [];
  for (const [x, z] of (() => { const a = []; for (let i = -5; i <= 5; i++) { a.push([i * 3.2, -12.5]); a.push([i * 3.2, 12.5]); } for (let j = -3; j <= 3; j++) { a.push([-19, j * 3.2]); a.push([19, j * 3.2]); } return a; })()) {
    const m = add(new THREE.BoxGeometry(1.0, 0.25, 0.6), lampM, x, 25, z, ag, { cast: false }); m.lookAt(ARN[0], 0, ARN[2]); const sp = new THREE.Sprite(glowM); sp.position.set(x, 24.8, z); sp.scale.set(3.2, 3.2, 1); ag.add(sp); G9.lamps.push(sp); }
  add(new THREE.BoxGeometry(44, 0.3, 0.3), MAT.iron, 0, 25.4, -12.5, ag, { cast: false }); add(new THREE.BoxGeometry(44, 0.3, 0.3), MAT.iron, 0, 25.4, 12.5, ag, { cast: false });
  const bm = new THREE.MeshBasicMaterial({ color: '#fff6e0', transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); G9.beamM = bm;
  for (const [x, z] of [[-9, -12], [0, -12], [9, -12], [-9, 12], [0, 12], [9, 12]]) lightBeam(x * 0.8, 12.5, z * 0.5, 26, [Math.sign(z) * 0.45, 0, 0], ag, 1.6, bm);
  // phone flashes / camera flashes in the stands
  G9.flash = []; const fM = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,255,255', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  for (let k = 0; k < 60; k++) { const sp = new THREE.Sprite(fM); const side = k % 4, d = rr(0, 14); let x, z; const y = 1.2 + d * 0.45 + rr(0, 0.5);
    if (side < 2) { x = rr(-X0, X0); z = (side ? 1 : -1) * (Z0 + d * 0.86 + 0.3); } else { z = rr(-Z0, Z0); x = (side === 2 ? -1 : 1) * (X0 + d * 0.86 + 0.3); }
    sp.position.set(x, y, z); sp.scale.set(0.3, 0.3, 1); sp.userData.ph = R() * 200; ag.add(sp); G9.flash.push(sp); }
  // game ball (3D, for passes and the shot)
  const [bc, bgc] = cvs(512, 256); bgc.fillStyle = '#e8782a'; bgc.fillRect(0, 0, 512, 256); bgc.strokeStyle = '#2a1a12'; bgc.lineWidth = 7;
  for (const x of [0, 128, 256, 384]) { bgc.beginPath(); bgc.moveTo(x, 0); bgc.lineTo(x, 256); bgc.stroke(); } bgc.beginPath(); bgc.moveTo(0, 128); bgc.lineTo(512, 128); bgc.stroke();
  for (let i = 0; i < 3000; i++) { bgc.fillStyle = 'rgba(120,50,10,.25)'; bgc.fillRect(R() * 512, R() * 256, 2, 2); }
  G9.ball = add(new THREE.SphereGeometry(0.12, 24, 16), toon({ map: P.tex(bc, 1, 1), roughness: 0.6 }), 0, -5, 0, ag); G9.ball.castShadow = true;
  G9.ballGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,180,90', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); G9.ballGlow.scale.set(0.9, 0.9, 1); ag.add(G9.ballGlow);
}
// fit the crowd textures for the new rows (main.js only did this for rows that existed before)
for (const m of G9.rows) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.material.map.dispose();
  const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * rep + off); uv.needsUpdate = true;   // repeat baked into UVs -> rows share the 8 crowd textures
  m.userData.T = CT; m.material.map = CT[0]; }
const drawSB = (g, A) => { g.fillStyle = '#050509'; g.fillRect(0, 0, 1024, 576); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#1a1a2a'; g.fillRect(16, 16, 992, 120); g.font = '900 78px "Arial Black", Arial, sans-serif';
  g.fillStyle = '#f2c230'; g.fillText('GOLD', 190, 80); g.fillStyle = '#b48aff'; g.fillText('VIOLET', 790, 80); g.fillStyle = '#07070c'; g.fillRect(372, 34, 280, 92); g.strokeStyle = '#3a3a50'; g.lineWidth = 3; g.strokeRect(372, 34, 280, 92);   // solid dark plate behind GAME 7
  g.fillStyle = '#cfcfd8'; g.font = '900 60px "Arial Black", Arial, sans-serif'; g.fillText('GAME 7', 512, 80);
  g.font = '900 104px "Courier New", monospace'; g.fillStyle = '#ffd040'; g.fillText(String(A.home ?? 98), 130, 250); g.fillStyle = '#c8a8ff'; g.fillText(String(A.away ?? 99), 894, 250);
  g.fillStyle = A.clockCol || '#ff3a2a'; g.font = '900 170px "Courier New", monospace'; g.fillText(A.clock || '0:10', 512, 270);
  g.fillStyle = A.msgCol || '#ffffff'; g.font = '900 76px "Arial Black", Arial, sans-serif'; g.fillText(A.msg || '4TH  QTR', 512, 470); };
const drawClk = (g, txt, on) => { g.fillStyle = '#050505'; g.fillRect(0, 0, 256, 128); g.font = '900 104px "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = on ? '#ff3a1a' : '#ffd040'; g.fillText(txt, 128, 68); };
window.__ws9 = (W, f, L) => { const A = W.arena || {}; const on = !!A.on; G9.root.visible = on; if (!on) return;
  const key = JSON.stringify([A.clock, A.home, A.away, A.msg, A.clockCol, !!A.buzz]); if (G9.sbKey !== key) { G9.sbKey = key; drawSB(G9.sbC[1], A); G9.sbT.needsUpdate = true;
    G9.clkC.forEach(([c, g], i) => { drawClk(g, (A.clock || '0:10').replace('0:', ''), !!A.buzz); G9.clk[i].needsUpdate = true; }); }
  const bz = A.buzz ? ((f >> 2) % 2 ? 1 : 0.25) : 0; G9.ledM.forEach((m) => m.color.set(bz > 0 ? (bz > 0.5 ? '#ff2a1a' : '#a01208') : '#4a0808')); if (bz > 0) G9.ledM.forEach((m) => m.color.multiplyScalar(bz > 0.5 ? 2.5 : 1));
  (G9.ribs || []).forEach((t, i) => { t.offset.x = (f * 0.0015 + i * 0.3) % 1; });
  G9.flash.forEach((sp) => { const t = (f + sp.userData.ph) % (A.flashes ? 40 : 200); sp.visible = t < 2; });
  G9.beamM.opacity = A.beams ?? 0.025;
  const b = A.ball; G9.ball.visible = !!b; G9.ballGlow.material.opacity = 0; if (b) { G9.ball.position.set(b[0], b[1], b[2]); G9.ball.rotation.set(f * 0.3, 0, f * 0.2); if (A.ballGlow) { G9.ballGlow.position.copy(G9.ball.position); G9.ballGlow.material.opacity = A.ballGlow; } }
};
