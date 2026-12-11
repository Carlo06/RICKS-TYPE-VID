// ================= ROUND ONE: championship boxing arena (BOX) -- raised ring with a blue textured canvas, red/white/blue ropes,
// padded corner posts, stools, spotlight truss + light shafts, centre-hung jumbotron, ringside press row, packed tiered bowl =================
const G10 = {}; window.G10 = G10;
{ const BOX = [200000, 0, 0]; const bg = grpAt(scene, BOX[0], BOX[1], BOX[2]); G10.root = bg;
  const R = P.rng(1010); const rr = (a, b) => a + (b - a) * R();
  const RS = 3.05, RH = 0.9, AP = 0.55;   // half-size inside the ropes, canvas height, apron beyond the ropes
  G10.RS = RS; G10.RH = RH;
  // ---------- glossy env (spotlights above, crowd glow at the horizon) ----------
  const envC = (() => { const [c, g] = cvs(1024, 512); const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#2a2c36'); gr.addColorStop(0.45, '#12141c'); gr.addColorStop(0.52, '#3a2630'); gr.addColorStop(1, '#0a0a10');
    g.fillStyle = gr; g.fillRect(0, 0, 1024, 512); for (let i = 0; i < 40; i++) { g.fillStyle = '#ffffff'; g.fillRect(R() * 1024, 10 + R() * 120, 14 + R() * 20, 6 + R() * 6); }
    for (let i = 0; i < 400; i++) { g.fillStyle = ['#e84a3a', '#f2c84a', '#3a8ad0', '#f4f2ec'][i % 4]; g.fillRect(R() * 1024, 230 + R() * 40, 3, 3); } return c; })();
  const envT = new THREE.CanvasTexture(envC); envT.mapping = THREE.EquirectangularReflectionMapping; envT.colorSpace = THREE.SRGBColorSpace;
  const pmrem = new THREE.PMREMGenerator(renderer); G10.env = pmrem.fromEquirectangular(envT).texture;
  // ---------- ring canvas (blue, woven fibres, centre logo, corner wear) ----------
  const canC = (() => { const N = 2048, [c, g] = cvs(N, N), m = (v) => (v / (2 * (RS + AP))) * N + N / 2;
    g.fillStyle = '#2456b0'; g.fillRect(0, 0, N, N);
    for (let i = 0; i < 26000; i++) { const x = R() * N, y = R() * N, l = 3 + R() * 9; g.strokeStyle = R() < 0.5 ? 'rgba(10,30,90,.22)' : 'rgba(150,190,255,.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() < 0.5 ? l : 0), y + (R() < 0.5 ? 0 : l)); g.stroke(); }
    for (let i = 0; i < 70; i++) { const x = R() * N, y = R() * N, r = 20 + R() * 90; const rg = g.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, 'rgba(20,40,90,.16)'); rg.addColorStop(1, 'rgba(20,40,90,0)'); g.fillStyle = rg; g.fillRect(x - r, y - r, 2 * r, 2 * r); }   // scuffs
    // apron band outside the ropes
    g.fillStyle = '#16244a'; const a0 = m(-RS), a1 = m(RS); g.fillRect(0, 0, N, a0); g.fillRect(0, a1, N, N - a1); g.fillRect(0, 0, a0, N); g.fillRect(a1, 0, N - a1, N);
    // centre logo: generic crown-and-star emblem + wordmark
    g.save(); g.translate(N / 2, N / 2); g.globalAlpha = 0.9; g.fillStyle = '#f4f2ec'; g.beginPath(); g.arc(0, 0, 250, 0, 7); g.fill(); g.fillStyle = '#c8202a'; g.beginPath(); g.arc(0, 0, 225, 0, 7); g.fill();
    g.fillStyle = '#f2c230'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 60 : 140; g.lineTo(Math.cos(a) * r, Math.sin(a) * r - 20); } g.closePath(); g.fill();
    g.font = '900 64px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText('ROUND ONE', 0, 150); g.restore();
    // corner wordmarks on the canvas
    g.font = '900 54px "Arial Black", Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = 'rgba(255,255,255,.55)';
    for (const [sx, sz, r] of [[-1, -1, -Math.PI * 0.75], [1, -1, Math.PI * 0.75], [-1, 1, -Math.PI * 0.25], [1, 1, Math.PI * 0.25]]) { g.save(); g.translate(N / 2 + sx * N * 0.3, N / 2 + sz * N * 0.3); g.rotate(r + Math.PI); g.fillText('HEAVYWEIGHT', 0, 0); g.restore(); }
    return c; })();
  const canT = P.tex(canC, 1, 1); canT.anisotropy = 8;
  const canM = toon({ map: canT, roughness: 0.42, metalness: 0.02, envMap: G10.env, envMapIntensity: 0.6 });
  const can = add(new THREE.PlaneGeometry(2 * (RS + AP), 2 * (RS + AP)), canM, 0, RH, 0, bg, { cast: false }); can.rotation.x = -Math.PI / 2; can.receiveShadow = true;
  // ring skirt with printed banners
  const skirtC = (() => { const [c, g] = cvs(2048, 256); g.fillStyle = '#0e0e16'; g.fillRect(0, 0, 2048, 256); g.font = '900 120px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillStyle = '#f2c230'; g.fillText('CHAMPIONSHIP', 560, 130); g.fillStyle = '#ffffff'; g.fillText('BOXING', 1500, 130); g.fillStyle = '#c8202a'; g.fillRect(0, 0, 2048, 16); g.fillRect(0, 240, 2048, 16); return c; })();
  const skM = toon({ map: P.tex(skirtC, 1, 1), roughness: 0.8 });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = add(new THREE.PlaneGeometry(2 * (RS + AP), RH), skM, Math.sin(a) * (RS + AP), RH / 2, Math.cos(a) * (RS + AP), bg, { cast: false }); m.rotation.y = a; }
  add(new THREE.BoxGeometry(2 * (RS + AP) - 0.02, RH - 0.02, 2 * (RS + AP) - 0.02), toon({ color: '#0a0a10' }), 0, RH / 2 - 0.01, 0, bg, { cast: false });
  // ---------- posts, turnbuckle pads, ropes ----------
  const postM = toon({ color: '#c9ccd4', roughness: 0.3, metalness: 0.6 });
  const padCol = { '-1,1': '#c8202a', '1,-1': '#2a5ad0', '1,1': '#f2f0ea', '-1,-1': '#f2f0ea' };   // red corner (Milo), blue corner (champion), neutral whites
  G10.corners = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * (RS + 0.12), z = sz * (RS + 0.12);
    add(new THREE.CylinderGeometry(0.06, 0.06, 1.55, 12), postM, x, RH + 0.75, z, bg);
    const pm = toon({ color: padCol[`${sx},${sz}`], roughness: 0.55 }); const pad = add(new THREE.BoxGeometry(0.26, 1.15, 0.26), pm, x - sx * 0.08, RH + 0.82, z - sz * 0.08, bg); pad.rotation.y = Math.PI / 4;
    G10.corners.push([x, z]); }
  const ropeCols = ['#2a5ad0', '#f2f0ea', '#c8202a'];   // bottom blue, middle white, top red
  G10.ropes = [];
  for (let k = 0; k < 3; k++) { const y = RH + 0.42 + k * 0.4, rm = toon({ color: ropeCols[k], roughness: 0.35 });
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, g = grpAt(bg, Math.sin(a) * (RS + 0.02), y, Math.cos(a) * (RS + 0.02), a);
      const r = add(new THREE.CylinderGeometry(0.032, 0.032, 2 * RS + 0.2, 10), rm, 0, 0, 0, g); r.rotation.z = Math.PI / 2; G10.ropes.push({ g, k, side: i, base: [g.position.x, g.position.y, g.position.z] }); } }
  // corner stools (shown between rounds) + water bottles + buckets
  G10.stools = [];
  for (const [sx, sz, col] of [[-1, 1, '#c8202a'], [1, -1, '#2a5ad0']]) { const g = grpAt(bg, sx * (RS - 0.45), RH, sz * (RS - 0.45)); add(new THREE.CylinderGeometry(0.2, 0.18, 0.06, 16), toon({ color: col }), 0, 0.5, 0, g);
    for (let i = 0; i < 3; i++) { const a = i * 2.09; add(new THREE.CylinderGeometry(0.018, 0.022, 0.5, 6), postM, Math.cos(a) * 0.13, 0.25, Math.sin(a) * 0.13, g); }
    add(new THREE.CylinderGeometry(0.16, 0.13, 0.3, 14), toon({ color: '#d8d8e0' }), sx * 0.55, -0.75, sz * 0.55, g);   // bucket on the floor outside
    G10.stools.push(g); }
  // ---------- floor, ringside press tables, tiered bowl ----------
  add(new THREE.PlaneGeometry(160, 160), toon({ color: '#121016', roughness: 0.9 }), 0, 0, 0, bg, { cast: false }).rotation.x = -Math.PI / 2;
  const tabM = toon({ color: '#1a1622' }), lapM = new THREE.MeshBasicMaterial({ color: '#9fd0ff', toneMapped: false });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, d = RS + AP + 1.3; const t = grpAt(bg, Math.sin(a) * d, 0, Math.cos(a) * d, a);
    add(new THREE.BoxGeometry(2 * (RS + AP) + 1.5, 0.75, 0.7), tabM, 0, 0.375, 0, t);
    for (let j = -3; j <= 3; j++) { const l = add(new THREE.BoxGeometry(0.34, 0.22, 0.02), lapM, j * 0.95, 0.86, 0.12, t, { cast: false }); l.rotation.x = -0.25; } }
  G10.rows = []; const stepM = toon({ color: '#1e1a24', roughness: 0.9 });
  const X0 = RS + AP + 2.6;
  const tier = (n, dx, dy, x0, y0) => { for (let k = 0; k < n; k++) { const X = x0 + k * dx, y = y0 + k * dy;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, cx = Math.sin(a) * X, cz = Math.cos(a) * X, w = 2 * X;
        const b = add(new THREE.BoxGeometry(w + 2 * dx, dy + 0.02, dx), stepM, Math.sin(a) * (X + dx / 2), y - dy / 2, Math.cos(a) * (X + dx / 2), bg, { cast: false }); b.rotation.y = a; b.receiveShadow = true;
        G10.rows.push(crowdRow(bg, Math.sin(a) * (X + 0.25), Math.cos(a) * (X + 0.25), w, a + Math.PI, 0.62, 'arena', y - 0.05)); } } };
  tier(14, 0.82, 0.42, X0, 0.5);
  const X1 = X0 + 14 * 0.82 + 0.8, Y1 = 0.5 + 14 * 0.42 + 0.9;
  const ribC = (() => { const [c, g] = cvs(4096, 128); g.fillStyle = '#08060e'; g.fillRect(0, 0, 4096, 128); g.font = '900 78px "Arial Black", Arial, sans-serif'; g.textBaseline = 'middle';
    let x = 20; const items = [['ROUND ONE', '#f2c230'], ['HEAVYWEIGHT CHAMPIONSHIP', '#ffffff'], ['KNOCKOUT NIGHT', '#e84a3a'], ['ROUND ONE', '#f2c230'], ['MAKE SOME NOISE', '#5ab4ff']];
    for (let r = 0; r < 3; r++) for (const [t, col] of items) { g.fillStyle = col; g.fillText(t, x, 66); x += g.measureText(t).width + 90; g.fillStyle = '#c8202a'; g.beginPath(); g.arc(x - 45, 64, 10, 0, 7); g.fill(); } return c; })();
  const ribT = P.tex(ribC, 1, 1); ribT.wrapS = THREE.RepeatWrapping; const ribM = new THREE.MeshBasicMaterial({ map: ribT, toneMapped: false, fog: false }); ribM.color.setScalar(1.5); G10.ribs = [];
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = add(new THREE.PlaneGeometry(2 * X1, 1.0), ribM.clone(), Math.sin(a) * X1, Y1 - 0.5, Math.cos(a) * X1, bg, { cast: false }); m.rotation.y = a + Math.PI; m.material.map = ribT.clone(); m.material.map.repeat.set(2 * X1 / 40, 1); m.material.map.needsUpdate = true; G10.ribs.push(m.material.map); }
  tier(10, 0.8, 0.55, X1 + 0.4, Y1 + 0.6);
  // ---------- light truss over the ring, lamps + shafts, jumbotron ----------
  const lampM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); lampM.color.setScalar(3.2);
  const glowM = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,250,235', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.6 });
  const TY = RH + 7.2, TS = RS + 1.2;
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = add(new THREE.BoxGeometry(2 * TS + 0.3, 0.3, 0.3), MAT.iron, Math.sin(a) * TS, TY, Math.cos(a) * TS, bg, { cast: false }); m.rotation.y = a; }
  const bm = new THREE.MeshBasicMaterial({ color: '#fff4dc', transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }); G10.beamM = bm;
  for (const sx of [-1, 0, 1]) for (const sz of [-1, 1]) for (const swap of [0, 1]) { const x = swap ? sz * TS : sx * TS * 0.7, z = swap ? sx * TS * 0.7 : sz * TS;
    const l = add(new THREE.BoxGeometry(0.42, 0.24, 0.42), lampM, x, TY - 0.25, z, bg, { cast: false }); const sp = new THREE.Sprite(glowM); sp.position.set(x, TY - 0.45, z); sp.scale.set(1.8, 1.8, 1); bg.add(sp);
    const tx = x * 0.25, tz = z * 0.25, dx = tx - x, dz = tz - z, dy = RH - (TY - 0.3), L = Math.hypot(dx, dy, dz);
    const beam = lightBeam((x + tx) / 2, (TY - 0.3 + RH) / 2, (z + tz) / 2, L, [0, 0, 0], bg, 0.9, bm); beam.lookAt(BOX[0] + x, BOX[1] + TY - 0.3, BOX[2] + z); beam.rotateX(Math.PI / 2); }
  // soft spotlight pool on the canvas
  const poolM = new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,248,225', 0.9)), transparent: true, opacity: 0.32, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const pool = add(new THREE.PlaneGeometry(7.5, 7.5), poolM, 0, RH + 0.005, 0, bg, { cast: false }); pool.rotation.x = -Math.PI / 2; pool.userData.ndSkip = true;
  // jumbotron
  { const jg = grpAt(bg, 0, TY + 3.4, 0); G10.jumbo = jg; const [c, g] = cvs(1024, 576); G10.jbC = [c, g]; G10.jbT = P.tex(c, 1, 1);
    const scrM = new THREE.MeshBasicMaterial({ map: G10.jbT, toneMapped: false }); scrM.color.setScalar(1.15);
    add(new THREE.BoxGeometry(5.6, 3.3, 5.6), toon({ color: '#0c0c12' }), 0, 0, 0, jg);
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, m = add(new THREE.PlaneGeometry(5.3, 3.0), scrM, Math.sin(a) * 2.81, 0, Math.cos(a) * 2.81, jg, { cast: false }); m.rotation.y = a; }
    for (const y of [-1.75, 1.75]) add(new THREE.BoxGeometry(5.9, 0.25, 5.9), new THREE.MeshBasicMaterial({ color: '#c8202a', toneMapped: false }), 0, y, 0, jg, { cast: false });
    add(new THREE.CylinderGeometry(0.05, 0.05, 14, 6), MAT.iron, 0, 8.5, 0, jg); }
  add(new THREE.BoxGeometry(120, 0.5, 120), toon({ color: '#07070b' }), 0, 26, 0, bg, { cast: false });
  // phone lights / camera flashes in the stands
  G10.flash = []; G10.phones = []; const fM = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,255,255', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const pM = new THREE.SpriteMaterial({ map: P.tex(P.radial('220,235,255', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.8 });
  for (let k = 0; k < 160; k++) { const ph = k >= 60, sp = new THREE.Sprite(ph ? pM : fM), side = k % 4, d = rr(0, 13); const y = 1.0 + d * 0.42 + rr(0.4, 0.9), X = X0 + d * 0.82 + 0.3, t = rr(-X, X);
    const pos = [[t, X], [t, -X], [X, t], [-X, t]][side]; sp.position.set(pos[0], y, pos[1]); sp.scale.set(ph ? 0.12 : 0.32, ph ? 0.12 : 0.32, 1); sp.userData.ph = R() * 200; bg.add(sp); (ph ? G10.phones : G10.flash).push(sp); }
}
for (const m of G10.rows) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.material.map.dispose();
  const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * rep + off); uv.needsUpdate = true; m.userData.T = CT; m.material.map = CT[0]; }
const drawJB = (g, A) => { g.fillStyle = '#050509'; g.fillRect(0, 0, 1024, 576); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#c8202a'; g.fillRect(0, 0, 1024, 130); g.fillStyle = '#ffffff'; g.font = '900 84px "Arial Black", Arial, sans-serif'; g.fillText(A.round || 'ROUND 1', 512, 70);
  g.fillStyle = '#f2c230'; g.font = '900 210px "Courier New", monospace'; g.fillText(A.clock || '3:00', 512, 330);
  g.fillStyle = '#ffffff'; g.font = '900 60px "Arial Black", Arial, sans-serif'; g.fillText(A.msg || 'HEAVYWEIGHT TITLE', 512, 500); };
window.__ws10 = (W, f, L) => { const A = W.box || {}; const on = !!A.on; G10.root.visible = on; if (!on) return;
  const key = JSON.stringify([A.round, A.clock, A.msg]); if (G10.jbKey !== key) { G10.jbKey = key; drawJB(G10.jbC[1], A); G10.jbT.needsUpdate = true; }
  G10.ribs.forEach((t, i) => { t.offset.x = (f * 0.0015 + i * 0.3) % 1; });
  G10.flash.forEach((sp) => { const t = (f + sp.userData.ph) % (A.flashes ? 30 : 160); sp.visible = t < 2; });
  G10.phones.forEach((sp) => { sp.visible = !!A.phones; });
  G10.beamM.opacity = A.beams ?? 0.05;
  const sh = A.ropeShake || 0; G10.ropes.forEach((r) => { const w = sh * (r.side === (A.ropeSide ?? 0) ? 1 : 0.25) * Math.sin(f * 1.3 + r.k * 1.1) * 0.05; r.g.position.set(r.base[0], r.base[1] + w * 0.6, r.base[2]); r.g.rotation.x = w * 0.6; });
  G10.stools.forEach((s, i) => { s.visible = !!(A.stools && A.stools[i]); });
};
