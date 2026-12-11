// ================= KHAN: diner dish pit (DSH), 1967 Champaign street + YMCA (STR), YMCA room (ROOM), lecture hall (LEC),
// 1970s design office (OFF), bumper factory with a giant stamping press (FAC), night football stadium (STD), factory pins on the Earth =================
const G11 = {}; window.G11 = G11; const RAD11 = Math.PI / 180;
{ const R = P.rng(1111), rr = (a, b) => a + (b - a) * R();
  const sg = (pos) => grpAt(scene, pos[0], pos[1], pos[2]);
  const plane = (w, h, mat, x, y, z, parent, ry = 0, rx = 0) => { const m = add(new THREE.PlaneGeometry(w, h), mat, x, y, z, parent, { cast: false }); m.rotation.set(rx, ry, 0); return m; };
  const emis = (col, k = 1.6) => { const m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }); m.color.multiplyScalar(k); return m; };
  const canT = (w, h, draw) => { const [c, g] = cvs(w, h); draw(g, w, h); return P.tex(c, 1, 1); };
  const font = (n) => `900 ${n}px "Arial Black", Arial, sans-serif`;
  const env = window.G10 && window.G10.env;
  const chrome = new THREE.MeshStandardMaterial({ color: '#e8ecf2', metalness: 1, roughness: 0.16, envMap: env, envMapIntensity: 1.3 });
  const steelM = new THREE.MeshStandardMaterial({ color: '#9aa2ae', metalness: 0.7, roughness: 0.35, envMap: env, envMapIntensity: 0.8 });
  const sign = (lines, o) => canT(o.w || 1024, o.h || 256, (g, w, h) => { g.fillStyle = o.bg; g.fillRect(0, 0, w, h); if (o.border !== false) { g.strokeStyle = o.bd || o.fg; g.lineWidth = o.bw || 14; g.strokeRect(10, 10, w - 20, h - 20); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach(([t, s, col], i) => { g.font = font(s); g.fillStyle = col || o.fg; g.fillText(t, w / 2, h * (i + 0.5) / n + 4); }); });
  const signM = (lines, o) => toon({ map: sign(lines, o), roughness: 0.8 });

  // ---------- bumper geometry: wrap-around front bumper, centreline in xz, extruded up (height 0.26) ----------
  const BC = new THREE.CatmullRomCurve3([[-1.12, 0, -0.34], [-1.08, 0, -0.08], [-0.88, 0, 0.05], [0, 0, 0.1], [0.88, 0, 0.05], [1.08, 0, -0.08], [1.12, 0, -0.34]].map((v) => new THREE.Vector3(...v)));
  const bumperSeg = (t0, t1, th = 0.07, h = 0.26) => { const N = Math.max(4, Math.round((t1 - t0) * 60)), out = [], inn = [];
    for (let i = 0; i <= N; i++) { const t = t0 + (t1 - t0) * i / N, p = BC.getPointAt(t), d = BC.getTangentAt(t), n = [d.z, -d.x]; out.push(new THREE.Vector2(p.x + n[0] * th, -(p.z + n[1] * th))); inn.push(new THREE.Vector2(p.x - n[0] * th, -(p.z - n[1] * th))); }
    const s = new THREE.Shape([...out, ...inn.reverse()]); const g = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3, curveSegments: 4 });
    g.rotateX(-Math.PI / 2); g.translate(0, -h / 2, 0); return g; };
  const ONE = bumperSeg(0, 1);
  const PIECES = [[0, 0.17], [0.17, 0.36], [0.36, 0.64], [0.64, 0.83], [0.83, 1]];
  // a bumper group: kind 'one' (seamless chrome) or 'five' (five welded steel pieces + glowing weld seams + rust spots)
  const mkBumper = (parent, x, y, z, kind = 'one', s = 1) => { const g = grpAt(parent, x, y, z); g.scale.setScalar(s); const B = { g, parts: [], welds: [], rust: [] };
    if (kind === 'one') { B.parts.push(add(ONE, chrome, 0, 0, 0, g)); add(new THREE.BoxGeometry(1.0, 0.05, 0.03), toon({ color: '#2a2c34' }), 0, 0, 0.175, g, { cast: false }); }
    else { const cols = ['#8e96a2', '#a4acb6', '#9aa2ae', '#a4acb6', '#8e96a2'];
      PIECES.forEach(([a, b], i) => { const m = add(bumperSeg(a + 0.004, b - 0.004), new THREE.MeshStandardMaterial({ color: cols[i], metalness: 0.6, roughness: 0.45, envMap: env, envMapIntensity: 0.6 }), 0, 0, 0, g); const c = BC.getPointAt((a + b) / 2); m.userData.dir = [c.x, c.z + 0.15]; B.parts.push(m); });
      const wm = new THREE.MeshBasicMaterial({ color: '#ff8a2a', toneMapped: false }); G11.weldM = wm;
      PIECES.slice(1).forEach(([a]) => { const p = BC.getPointAt(a), d = BC.getTangentAt(a); const w = add(new THREE.BoxGeometry(0.035, 0.3, 0.2), wm, p.x, 0, p.z, g, { cast: false }); w.rotation.y = Math.atan2(-d.z, d.x); B.welds.push(w); });
      const rm = new THREE.MeshBasicMaterial({ map: P.tex(P.radial('120,62,24', 0.95)), transparent: true, depthWrite: false, toneMapped: false, opacity: 0.95 });
      for (let i = 0; i < 9; i++) { const t = 0.08 + 0.84 * i / 8 + rr(-0.03, 0.03), p = BC.getPointAt(t), d = BC.getTangentAt(t); const r = add(new THREE.PlaneGeometry(0.22, 0.2), rm, 0, 0, 0, g, { cast: false });
        r.position.set(p.x - d.z * 0.085, rr(-0.06, 0.06), p.z + d.x * 0.085); r.rotation.y = Math.atan2(-d.z, d.x); r.userData.ndSkip = true; B.rust.push(r); } }
    return B; };

  // ---------- pickup truck (1970s), faces +x ----------
  const mkPickup = (parent, x, z, ry, col, bumper = true) => { const g = grpAt(parent, x, 0, z, ry), bm = toon({ color: col, roughness: 0.35, metalness: 0.2 });
    add(new THREE.BoxGeometry(4.6, 0.55, 1.75), bm, 0, 0.75, 0, g);                     // body
    add(new THREE.BoxGeometry(1.5, 0.75, 1.65), bm, 0.35, 1.38, 0, g);                  // cab
    add(new THREE.BoxGeometry(1.45, 0.5, 1.6), toon({ color: '#1e2a36', roughness: 0.1, metalness: 0.5 }), 0.37, 1.45, 0, g, { cast: false }).scale.set(1.02, 1, 1.02);   // glass band
    add(new THREE.BoxGeometry(1.8, 0.45, 1.75), bm, -1.45, 1.25, 0, g).scale.set(1, 0.4, 1);   // bed rails
    add(new THREE.BoxGeometry(1.2, 0.18, 1.7), bm, 1.75, 1.08, 0, g);                   // hood
    add(new THREE.BoxGeometry(0.06, 0.32, 1.3), toon({ color: '#c8ccd4', metalness: 0.6, roughness: 0.3 }), 2.31, 0.85, 0, g);   // grille
    for (const sz of [-1, 1]) { add(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 16), emis('#fff4d0', 1.2), 2.31, 0.88, sz * 0.62, g, { cast: false }).rotation.z = Math.PI / 2; }
    for (const sx of [1.45, -1.35]) for (const sz of [-1, 1]) { const w = add(new THREE.CylinderGeometry(0.38, 0.38, 0.28, 20), toon({ color: '#16161a' }), sx, 0.38, sz * 0.82, g); w.rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 14), toon({ color: '#c8ccd4', metalness: 0.6 }), sx, 0.38, sz * 0.84, g).rotation.x = Math.PI / 2; }
    if (bumper) { const b = mkBumper(g, 2.36, 0.62, 0, 'one', 0.78); b.g.rotation.y = Math.PI / 2; }
    return g; };
  G11.mkBumper = mkBumper;

  // ================= DSH: diner dish pit (island sink faces the camera on +z; back wall at z=-2.2) =================
  { const g = sg(PL.DSH); G11.dsh = g;
    const tileT = (() => { const t = P.tex(P4.tiles(61, '#eef2ee', '#dfe6e0', 8), 1, 1); t.repeat.set(4, 2); return t; })();
    plane(12, 4, toon({ map: tileT, roughness: 0.4 }), 0, 2, -2.2, g);
    plane(12, 4, toon({ map: tileT, roughness: 0.4 }), -4, 2, 2, g, Math.PI / 2); plane(12, 4, toon({ map: tileT, roughness: 0.4 }), 4, 2, 2, g, -Math.PI / 2);
    const flT = canT(512, 512, (c, w) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#b8302a' : '#f0ece4'; c.fillRect(i * 64, j * 64, 64, 64); } c.fillStyle = 'rgba(40,30,20,.12)'; for (let k = 0; k < 300; k++) c.fillRect(R() * 512, R() * 512, 3 + R() * 10, 2 + R() * 5); });
    flT.repeat.set(4, 4); plane(12, 12, toon({ map: flT, roughness: 0.5 }), 0, 0, 2, g, 0, -Math.PI / 2);
    plane(12, 12, toon({ color: '#e8e8e2' }), 0, 4, 2, g, 0, Math.PI / 2);
    // stainless island counter + sink
    const ss = new THREE.MeshStandardMaterial({ color: '#c4cad2', metalness: 0.8, roughness: 0.28, envMap: env, envMapIntensity: 0.9 });
    add(new THREE.BoxGeometry(2.4, 0.86, 0.75), ss, 0, 0.43, 0, g); add(new THREE.BoxGeometry(2.5, 0.05, 0.85), ss, 0, 0.885, 0, g);
    add(new THREE.BoxGeometry(1.0, 0.04, 0.55), toon({ color: '#3a4a52' }), -0.15, 0.89, 0, g, { cast: false });   // basin opening
    const wat = add(new THREE.PlaneGeometry(0.96, 0.52), new THREE.MeshStandardMaterial({ color: '#9ab8b4', roughness: 0.08, metalness: 0.3, envMap: env, transparent: true, opacity: 0.92 }), -0.15, 0.905, 0, g, { cast: false }); wat.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 26; i++) { const b = add(new THREE.SphereGeometry(rr(0.02, 0.05), 8, 6), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.2, transparent: true, opacity: 0.9 }), -0.15 + rr(-0.44, 0.44), 0.915, rr(-0.22, 0.22), g, { cast: false }); }
    add(new THREE.CylinderGeometry(0.025, 0.025, 0.45, 8), ss, -0.15, 1.12, -0.32, g); const sp = add(new THREE.CylinderGeometry(0.022, 0.022, 0.3, 8), ss, -0.15, 1.33, -0.18, g); sp.rotation.x = Math.PI / 2;
    // plate stacks (dirty: greasy brown smears) + drying rack
    const plateM = toon({ color: '#f6f4ee', roughness: 0.3 }), dirtyM = toon({ map: canT(256, 256, (c) => { c.fillStyle = '#f2eee4'; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 40; k++) { c.fillStyle = `rgba(${120 + R() * 60},${80 + R() * 30},30,${0.25 + R() * 0.4})`; c.beginPath(); c.ellipse(R() * 256, R() * 256, 10 + R() * 40, 6 + R() * 20, R() * 3, 0, 7); c.fill(); } }) });
    G11.stack = []; for (let i = 0; i < 16; i++) G11.stack.push(add(new THREE.CylinderGeometry(0.15, 0.12, 0.025, 24), i % 3 ? dirtyM : plateM, 0.82 + rr(-0.01, 0.01), 0.92 + i * 0.03, 0.05 + rr(-0.01, 0.01), g));
    for (let i = 0; i < 7; i++) { const p = add(new THREE.CylinderGeometry(0.15, 0.12, 0.025, 24), plateM, -1.0 + i * 0.07, 1.08, -0.05, g); p.rotation.z = Math.PI / 2 - 0.2; }
    // back wall: shelves of pots, clock, sign, swing door, order window
    for (const y of [2.15, 2.75]) { add(new THREE.BoxGeometry(3.4, 0.05, 0.35), ss, -0.4, y, -2.02, g); for (let i = 0; i < 6; i++) add(new THREE.CylinderGeometry(rr(0.14, 0.22), rr(0.12, 0.2), rr(0.18, 0.32), 16), ss, -1.9 + i * 0.6, y + 0.14, -2.0, g); }
    G11.dshSign = plane(1.05, 0.62, signM([['DISHWASHER', 92], ['WANTED', 92], ['$1.20 / HR', 120, '#c8202a']], { bg: '#f4ecd4', fg: '#2a2018', w: 768, h: 460 }), 1.55, 1.75, -2.18, g);
    const clk = grpAt(g, 1.55, 2.75, -2.17); plane(0.5, 0.5, toon({ map: canT(256, 256, (c) => { c.fillStyle = '#f4f2ec'; c.beginPath(); c.arc(128, 128, 120, 0, 7); c.fill(); c.lineWidth = 14; c.strokeStyle = '#1a1418'; c.stroke(); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.fillStyle = '#1a1418'; c.fillRect(128 + Math.cos(a) * 92 - 5, 128 + Math.sin(a) * 92 - 5, 10, 10); } }), transparent: true, alphaTest: 0.5 }), 0, 0, 0, clk);
    G11.dshHands = [0.16, 0.11].map((L, i) => { const h = grpAt(clk, 0, 0, 0.01); add(new THREE.BoxGeometry(0.018, L, 0.005), toon({ color: '#1a1418' }), 0, L / 2, 0, h, { cast: false }); return h; });
    add(new THREE.BoxGeometry(0.9, 2.1, 0.06), toon({ color: '#c8b088' }), -2.6, 1.05, -2.16, g); add(new THREE.CircleGeometry(0.16, 20), toon({ color: '#cfe4ec', roughness: 0.1 }), -2.6, 1.55, -2.12, g, { cast: false });
    const win = plane(1.2, 0.5, emis('#ffe8c0', 1.3), -0.9, 1.6, -2.19, g);
    // pendant lamp + steam
    add(new THREE.CylinderGeometry(0.01, 0.01, 1.0, 6), MAT.iron, 0, 3.5, 0.2, g); add(new THREE.ConeGeometry(0.32, 0.22, 20, 1, true), toon({ color: '#2f6a5a', side: THREE.DoubleSide }), 0, 2.95, 0.2, g);
    add(new THREE.SphereGeometry(0.07, 10, 8), emis('#fff2d0', 3), 0, 2.86, 0.2, g, { cast: false }); glowAt(0, 2.84, 0.2, g, 2.2);
    const stM = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,255,255', 0.5)), transparent: true, depthWrite: false, opacity: 0.32 });
    G11.steam = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(stM.clone()); s.userData.ph = i / 14; s.userData.x = rr(-0.5, 0.2); g.add(s); G11.steam.push(s); }
    // far: grill line through the order window (glow)
    add(new THREE.BoxGeometry(12, 4, 0.1), toon({ color: '#8a8a80' }), 0, 2, -4.5, g, { cast: false }); glowAt(-0.9, 1.6, -3.5, g, 3);
  }

  // ================= STR: 1967 Champaign street at dusk (buildings on z=-7 facing +z, road along x) =================
  { const g = sg(PL.STR); G11.str = g;
    const road = plane(400, 10, toon({ map: texR(P2.asphalt(71), 40, 1), color: '#8a8a94' }), 0, 0, 0, g, 0, -Math.PI / 2);
    plane(400, 4, toon({ map: texR(P2.pavement(72), 80, 1), color: '#d8d0c8' }), 0, 0.12, -5.0, g, 0, -Math.PI / 2); add(new THREE.BoxGeometry(400, 0.12, 4), toon({ color: '#b8b0a8' }), 0, 0.06, -5.0, g, { cast: false });
    plane(400, 4, toon({ map: texR(P2.pavement(73), 80, 1), color: '#d8d0c8' }), 0, 0.12, 7, g, 0, -Math.PI / 2); add(new THREE.BoxGeometry(400, 0.12, 4), toon({ color: '#b8b0a8' }), 0, 0.06, 7, g, { cast: false });
    for (let x = -60; x < 60; x += 4) add(new THREE.BoxGeometry(2, 0.01, 0.15), toon({ color: '#f2d04a' }), x, 0.01, 1, g, { cast: false });
    const brickM = (h) => toon({ map: texR(P3.brick(80 + h, h, 46, 42), 3, 3) });
    // building row: [x0, width, height, kind]
    const row = [[-30, 8, 10, 0], [-21, 9, 8, 1], [-11, 10, 14, 'ymca'], [0, 7, 9, 'diner'], [8.5, 9, 11, 2], [19, 8, 9, 3], [28, 10, 12, 0]];
    for (const [x0, w, h, k] of row) { const cx = x0 + w / 2; const bg2 = grpAt(g, cx, 0, -7 - 2);
      add(new THREE.BoxGeometry(w, h, 4), k === 'ymca' ? brickM(10) : typeof k === 'number' ? brickM([12, 24, 4, 30][k]) : toon({ color: '#e8dcc0' }), 0, h / 2, 0, bg2);
      const nf = Math.floor((h - 3.4) / 2.4), nc = Math.max(2, Math.floor(w / 2.2));
      for (let fl = 0; fl < nf; fl++) for (let c = 0; c < nc; c++) { const lit = R() < 0.55; add(new THREE.BoxGeometry(1.0, 1.4, 0.1), lit ? emis(['#ffd890', '#ffe6b0', '#ffcf80'][c % 3], 1.1) : toon({ color: '#2a3040', roughness: 0.2 }), -w / 2 + (c + 0.5) * w / nc, 4.2 + fl * 2.4, 2.02, bg2, { cast: false }); }
      add(new THREE.BoxGeometry(w + 0.2, 0.4, 4.3), toon({ color: '#5a4a40' }), 0, h + 0.2, 0, bg2);
      // shopfront
      add(new THREE.BoxGeometry(w * 0.8, 2.4, 0.1), emis(k === 'diner' ? '#ffe2a8' : '#f4d8a0', k === 'diner' ? 1.2 : 0.9), 0, 1.5, 2.02, bg2, { cast: false }); }
    // YMCA: vertical neon sign + canopy + rooms board
    { const yx = -6, ym = new THREE.MeshBasicMaterial({ color: '#ff3a2a', toneMapped: false }); ym.color.multiplyScalar(2.2); G11.ymcaM = ym;
      add(new THREE.BoxGeometry(1.3, 5.2, 0.35), toon({ color: '#1a1a22' }), yx + 3.4, 7.8, -6.6, g);
      'YMCA'.split('').forEach((ch, i) => { const t = canT(256, 256, (c) => { c.font = font(210); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#ffffff'; c.fillText(ch, 128, 140); });
        const m = new THREE.MeshBasicMaterial({ map: t, color: ym.color, transparent: true, toneMapped: false }); plane(1.0, 1.0, m, yx + 3.4, 9.8 - i * 1.25, -6.41, g); glowAt(yx + 3.4, 9.8 - i * 1.25, -6.2, g, 1.4); });
      add(new THREE.BoxGeometry(4, 0.2, 1.8), toon({ color: '#8a2a2a' }), yx, 3.0, -6.1, g); plane(4, 0.5, signM([['Y.M.C.A.  HOTEL', 120]], { bg: '#8a2a2a', fg: '#f4ead4', border: false, w: 1024, h: 128 }), yx, 3.36, -5.19, g);
      G11.rooms = plane(1.3, 0.9, signM([['ROOMS', 120], ['$2 / NIGHT', 130, '#c8202a']], { bg: '#f4ecd4', fg: '#1a1418', w: 640, h: 440 }), yx + 2.6, 1.4, -5.6, g); G11.rooms.rotation.y = -0.25;
      add(new THREE.BoxGeometry(0.06, 1.0, 0.06), MAT.iron, yx + 2.6, 0.55, -5.6, g); }
    // diner sign next door
    { const dm = new THREE.MeshBasicMaterial({ map: canT(1024, 256, (c) => { c.fillStyle = '#16303a'; c.fillRect(0, 0, 1024, 256); c.font = font(170); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#5af0e0'; c.fillText('DINER', 512, 136); }), toneMapped: false }); dm.color.setScalar(1.6);
      plane(4.2, 1.05, dm, 3.5, 4.0, -6.88, g); glowAt(3.5, 4.0, -6.5, g, 3); }
    // welcome sign at the curb (faces +z)
    { const ws = grpAt(g, 13, 0.12, -3.4, -0.35); for (const sx of [-1.1, 1.1]) add(new THREE.BoxGeometry(0.1, 2.2, 0.1), toon({ color: '#6a5a4a' }), sx, 1.1, 0, ws);
      plane(2.8, 1.25, signM([['WELCOME TO', 92], ['ILLINOIS', 150, '#1a3a8a'], ['LAND OF LINCOLN', 64]], { bg: '#f4f2ec', fg: '#1a1418', w: 1024, h: 460, bd: '#1a3a8a' }), 0, 1.9, 0.06, ws); }
    // street lamps
    for (let x = -40; x <= 40; x += 13) for (const z of [-3.4, 5.4]) { add(new THREE.CylinderGeometry(0.06, 0.08, 4.4, 8), MAT.iron, x, 2.2, z, g); add(new THREE.SphereGeometry(0.2, 12, 10), emis('#fff0c8', 2.4), x, 4.45, z, g, { cast: false }); glowAt(x, 4.45, z, g, 2.6); }
    // across the street: low buildings + trees (backdrop for reverse angles)
    for (let x = -60; x < 60; x += 9) { const h = rr(6, 11); add(new THREE.BoxGeometry(8, h, 4), toon({ map: texR(P3.brick(90 + x, 20, 30, 50), 3, 3) }), x, h / 2, 11.5, g); add(new THREE.BoxGeometry(6, 2.2, 0.1), emis('#f4d8a0', 0.7), x, 1.5, 9.45, g, { cast: false }); }
    // the bus (faces +x), driven by W.bus
    { const bg2 = grpAt(g, 0, 0, 2.6); G11.bus = bg2; const bm = toon({ color: '#d8dce4', roughness: 0.3, metalness: 0.4 });
      add(new THREE.BoxGeometry(11, 2.6, 2.5), bm, 0, 1.75, 0, bg2); add(new THREE.BoxGeometry(11.02, 0.35, 2.52), toon({ color: '#1e4aa0' }), 0, 1.35, 0, bg2);
      add(new THREE.BoxGeometry(9.4, 0.8, 2.54), toon({ color: '#28303c', roughness: 0.1, metalness: 0.5 }), -0.5, 2.35, 0, bg2, { cast: false });
      add(new THREE.BoxGeometry(0.1, 0.4, 1.8), emis('#ffe8a0', 1.4), 5.51, 2.85, 0, bg2, { cast: false }); plane(1.8, 0.36, signM([['CHAMPAIGN', 110]], { bg: '#101014', fg: '#ffd040', border: false, w: 768, h: 160 }), 5.53, 2.85, 0, bg2, Math.PI / 2);
      for (const sx of [3.6, -3.4]) for (const sz of [-1.2, 1.2]) add(new THREE.CylinderGeometry(0.5, 0.5, 0.3, 18), toon({ color: '#16161a' }), sx, 0.5, sz, bg2).rotation.x = Math.PI / 2;
      for (const sz of [-0.85, 0.85]) { add(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 14), emis('#fff4d0', 2.5), 5.52, 0.9, sz, bg2, { cast: false }).rotation.z = Math.PI / 2; } }
    // suitcase (carried by Khan; placed by the story)
    { const sc = grpAt(g, 0, 0, 0); G11.suit = sc; add(new THREE.BoxGeometry(0.6, 0.42, 0.18), toon({ color: '#7a4a2a', roughness: 0.6 }), 0, 0.21, 0, sc); add(new THREE.BoxGeometry(0.62, 0.04, 0.2), toon({ color: '#3a2418' }), 0, 0.3, 0, sc);
      add(new THREE.TorusGeometry(0.07, 0.015, 6, 12, Math.PI), toon({ color: '#2a1a10' }), 0, 0.43, 0, sc); }
  }

  // ================= ROOM: tiny YMCA room / study desk (window on -z wall, bed along +x wall) =================
  { const g = sg(PL.ROOM); G11.room = g; const wall = toon({ map: texR(P.plaster(91, 120), 2, 1), color: '#c8dcc8' });
    plane(5, 3, wall, 0, 1.5, -2, g); plane(5, 3, wall, -2.2, 1.5, 0.5, g, Math.PI / 2); plane(5, 3, wall, 2.2, 1.5, 0.5, g, -Math.PI / 2);
    plane(5, 6, toon({ map: texR(P.planks(92), 3, 3), color: '#a87850' }), 0, 0, 1, g, 0, -Math.PI / 2); plane(5, 6, toon({ color: '#e4e0d4' }), 0, 3, 1, g, 0, Math.PI / 2);
    // window with the night town
    const nt = canT(512, 384, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1430'); gr.addColorStop(1, '#2a2a50'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { const bx = i * 40 - 10, bh = 80 + R() * 160; c.fillStyle = '#121830'; c.fillRect(bx, h - bh, 38, bh); for (let k = 0; k < 10; k++) if (R() < 0.4) { c.fillStyle = '#ffd890'; c.fillRect(bx + 6 + (k % 3) * 10, h - bh + 10 + Math.floor(k / 3) * 22, 6, 9); } }
      c.fillStyle = '#f4f0e0'; c.beginPath(); c.arc(400, 70, 26, 0, 7); c.fill(); });
    G11.roomWin = plane(1.3, 1.0, new THREE.MeshBasicMaterial({ map: nt, toneMapped: false }), -0.8, 1.75, -1.98, g);
    for (const [w, h, x, y] of [[1.4, 0.07, -0.8, 2.27], [1.4, 0.07, -0.8, 1.23], [0.07, 1.1, -1.5, 1.75], [0.07, 1.1, -0.1, 1.75], [1.4, 0.05, -0.8, 1.75], [0.05, 1.1, -0.8, 1.75]]) add(new THREE.BoxGeometry(w, h, 0.06), toon({ color: '#f4f2ec' }), x, y, -1.96, g, { cast: false });
    // bed
    add(new THREE.BoxGeometry(0.95, 0.35, 2.0), toon({ color: '#6a4a32' }), 1.65, 0.18, -0.6, g); add(new THREE.BoxGeometry(0.9, 0.16, 1.95), toon({ color: '#f2efe6' }), 1.65, 0.43, -0.6, g);
    add(new THREE.BoxGeometry(0.92, 0.08, 1.4), toon({ color: '#6a7a8a' }), 1.65, 0.53, -0.35, g); add(new THREE.BoxGeometry(0.6, 0.12, 0.35), toon({ color: '#f8f6f0' }), 1.65, 0.56, -1.4, g);
    add(new THREE.BoxGeometry(0.06, 0.9, 1.0), toon({ color: '#6a4a32' }), 1.65, 0.6, -1.62, g).rotation.y = Math.PI / 2;
    // desk + lamp + books + typewriter-ish slide rule
    add(new THREE.BoxGeometry(1.3, 0.05, 0.6), toon({ color: '#8a5a34' }), -0.8, 0.76, -1.55, g); for (const sx of [-0.6, 0.6]) for (const sz of [-0.25, 0.25]) add(new THREE.BoxGeometry(0.05, 0.75, 0.05), toon({ color: '#6a4428' }), -0.8 + sx, 0.37, -1.55 + sz, g);
    add(new THREE.CylinderGeometry(0.1, 0.12, 0.03, 14), toon({ color: '#2a2a30' }), -1.3, 0.8, -1.65, g); add(new THREE.CylinderGeometry(0.012, 0.012, 0.4, 6), toon({ color: '#2a2a30' }), -1.3, 1.0, -1.65, g);
    add(new THREE.ConeGeometry(0.13, 0.16, 16, 1, true), toon({ color: '#2f6a4a', side: THREE.DoubleSide }), -1.25, 1.2, -1.6, g); G11.lamp = add(new THREE.SphereGeometry(0.04, 10, 8), emis('#fff2c8', 3), -1.25, 1.14, -1.6, g, { cast: false }); G11.lampG = glowAt(-1.25, 1.12, -1.6, g, 1.6);
    for (let i = 0; i < 5; i++) add(new THREE.BoxGeometry(0.26, 0.05, 0.36), toon({ color: ['#8a2a2a', '#2a4a8a', '#2a6a3a', '#c89a3a', '#4a2a5a'][i] }), -0.35, 0.81 + i * 0.05, -1.62, g).rotation.y = rr(-0.2, 0.2);
    add(new THREE.BoxGeometry(0.42, 0.01, 0.3), toon({ map: canT(256, 192, (c) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, 256, 192); c.strokeStyle = '#3a4a7a'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(10, 20 + i * 19); c.lineTo(200 + R() * 40, 20 + i * 19); c.stroke(); } }) }), -0.85, 0.79, -1.5, g);
    // wall calendar (year set by W.cal)
    { const [c, gg] = cvs(256, 320); G11.calC = gg; G11.calT = P.tex(c, 1, 1); G11.cal = plane(0.42, 0.52, toon({ map: G11.calT }), 0.7, 1.75, -1.98, g); }
    G11.roomSuit = grpAt(g, 1.6, 0, 0.6); add(new THREE.BoxGeometry(0.6, 0.42, 0.18), toon({ color: '#7a4a2a' }), 0, 0.21, 0, G11.roomSuit);
    add(new THREE.BoxGeometry(0.8, 0.5, 0.12), toon({ color: '#d8d4cc', metalness: 0.3 }), 0.2, 0.35, -1.9, g);   // radiator
  }

  // ================= LEC: engineering lecture hall (blackboard on z=-3 facing +z, tiered desks toward +z) =================
  { const g = sg(PL.LEC); G11.lec = g;
    plane(14, 5, toon({ map: texR(P.plaster(93, 40), 3, 1), color: '#e8dcc4' }), 0, 2.5, -3.1, g);
    plane(14, 14, toon({ map: texR(P.planks(94), 6, 6), color: '#b88a5a' }), 0, 0, 2, g, 0, -Math.PI / 2);
    for (const sx of [-1, 1]) plane(14, 5, toon({ map: texR(P.plaster(95, 40), 3, 1), color: '#e8dcc4' }), sx * 7, 2.5, 2, g, -sx * Math.PI / 2);
    const bb = canT(2048, 768, (c, w, h) => { c.fillStyle = '#24402e'; c.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${R() * 0.05})`; c.fillRect(R() * w, R() * h, 60 + R() * 200, 20 + R() * 60); }
      c.strokeStyle = c.fillStyle = 'rgba(244,244,236,.92)'; c.lineWidth = 6; c.font = '700 120px "Comic Sans MS", "Chalkboard", Arial'; c.textAlign = 'left'; c.fillText('ENGINEERING 101', 90, 150);
      c.font = '700 80px "Comic Sans MS", Arial'; c.fillText('F = m · a', 120, 320); c.fillText('σ = F / A', 120, 450); c.fillText('M = F · d', 120, 580);
      c.save(); c.translate(1300, 380); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.cos(a) * 120, Math.sin(a) * 120); c.lineTo(Math.cos(a) * 165, Math.sin(a) * 165); c.stroke(); } c.beginPath(); c.arc(0, 0, 120, 0, 7); c.stroke(); c.beginPath(); c.arc(0, 0, 36, 0, 7); c.stroke(); c.restore();
      c.beginPath(); c.moveTo(1600, 620); c.lineTo(1960, 620); c.stroke(); c.beginPath(); c.moveTo(1640, 620); c.lineTo(1610, 680); c.lineTo(1670, 680); c.closePath(); c.stroke(); c.beginPath(); c.arc(1920, 650, 30, 0, 7); c.stroke(); c.beginPath(); c.moveTo(1780, 480); c.lineTo(1780, 600); c.stroke(); c.beginPath(); c.moveTo(1760, 570); c.lineTo(1780, 610); c.lineTo(1800, 570); c.stroke(); });
    plane(9, 3.4, toon({ map: bb, roughness: 0.95 }), 0, 2.4, -3.05, g); add(new THREE.BoxGeometry(9.3, 0.12, 0.2), toon({ color: '#6a4428' }), 0, 0.68, -2.98, g);
    add(new THREE.BoxGeometry(1.6, 1.0, 0.7), toon({ color: '#7a5434' }), 2.5, 0.5, -1.8, g);   // lectern desk
    for (let r = 0; r < 5; r++) { const y = r * 0.3, z = 0.4 + r * 1.2; add(new THREE.BoxGeometry(13, 0.3 + y, 1.2), toon({ color: '#9a7048' }), 0, (0.3 + y) / 2 - 0.15, z + 0.4, g, { cast: false });
      for (let k = -3; k <= 3; k++) { if (r === 1 && k === 0) continue; add(new THREE.BoxGeometry(1.4, 0.05, 0.45), toon({ color: '#c89a6a' }), k * 1.8, y + 0.78, z, g); add(new THREE.BoxGeometry(1.4, 0.7, 0.05), toon({ color: '#8a6038' }), k * 1.8, y + 0.42, z + 0.22, g); } }
    for (let i = 0; i < 3; i++) { add(new THREE.BoxGeometry(1.2, 1.8, 0.06), emis('#fff8e8', 1.05), -6.95, 2.4, -1 + i * 2.4, g, { cast: false }).rotation.y = Math.PI / 2; }
    G11.desk1 = [0, 0.3 + 0.78, 1.6];   // the hero's desk (row 1, centre)
    add(new THREE.BoxGeometry(1.4, 0.05, 0.45), toon({ color: '#c89a6a' }), 0, 0.3 + 0.78, 1.6, g); add(new THREE.BoxGeometry(1.4, 0.7, 0.05), toon({ color: '#8a6038' }), 0, 0.72, 1.82, g);
    add(new THREE.BoxGeometry(0.4, 0.01, 0.3), toon({ map: canT(256, 192, (c) => { c.fillStyle = '#f4f0e4'; c.fillRect(0, 0, 256, 192); c.strokeStyle = '#3a4a7a'; c.lineWidth = 2; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(10, 20 + i * 19); c.lineTo(180 + R() * 60, 20 + i * 19); c.stroke(); } }) }), 0.1, 1.11, 1.6, g);
  }

  // ================= OFF: 1970s design office (wood panels; drafting table near the window on -z; manager desk on +x side) =================
  { const g = sg(PL.OFF); G11.off = g; const pan = toon({ map: canT(512, 512, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#7a5030' : '#6e4628'; c.fillRect(i * 32, 0, 32, 512); c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(i * 32, 0, 2, 512); } for (let k = 0; k < 200; k++) { c.fillStyle = 'rgba(40,20,10,.08)'; c.fillRect(R() * 512, R() * 512, 2, 30 + R() * 80); } }) });
    pan.map.repeat.set(4, 1); plane(16, 3.4, pan, 0, 1.7, -3, g); for (const sx of [-1, 1]) plane(12, 3.4, pan, sx * 6, 1.7, 2, g, -sx * Math.PI / 2);
    plane(16, 14, toon({ map: canT(256, 256, (c) => { c.fillStyle = '#b8682a'; c.fillRect(0, 0, 256, 256); for (let k = 0; k < 3000; k++) { c.fillStyle = `rgba(${R() < 0.5 ? '90,40,10' : '230,150,70'},.25)`; c.fillRect(R() * 256, R() * 256, 2, 2); } }), roughness: 1 }), 0, 0, 2, g, 0, -Math.PI / 2);
    plane(16, 14, toon({ color: '#ece6d6' }), 0, 3.4, 2, g, 0, Math.PI / 2);
    for (let i = -2; i <= 2; i++) { add(new THREE.BoxGeometry(1.2, 0.04, 0.3), emis('#fff6e0', 1.4), i * 2.6, 3.38, 0, g, { cast: false }); }
    // windows: factory yard backdrop (day / night canvases)
    const yard = (night) => canT(1024, 512, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#0a1028' : '#8ec4ec'); gr.addColorStop(1, night ? '#2a2440' : '#f4e2c4'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 8; i++) { const x = i * 140 - 30, bh = 120 + (i % 3) * 50; c.fillStyle = night ? '#141828' : '#8a8f9a'; c.fillRect(x, h - bh, 130, bh); c.fillStyle = night ? '#1c2030' : '#9aa0aa'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + k * 33, h - bh); c.lineTo(x + k * 33 + 33, h - bh - 26); c.lineTo(x + k * 33 + 33, h - bh); c.fill(); }
        if (night) for (let k = 0; k < 8; k++) if (R() < 0.5) { c.fillStyle = '#ffd890'; c.fillRect(x + 10 + k * 14, h - bh + 40, 8, 12); } }
      c.fillStyle = night ? '#141828' : '#7a7f8a'; c.fillRect(760, 100, 36, 300); c.fillRect(840, 160, 30, 240); if (!night) { c.fillStyle = 'rgba(240,240,240,.7)'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(790 + k * 22, 90 - k * 18, 20 + k * 6, 0, 7); c.fill(); } }
      if (night) { c.fillStyle = '#f4f0e0'; c.beginPath(); c.arc(200, 80, 30, 0, 7); c.fill(); } });
    G11.yardDay = yard(false); G11.yardNight = yard(true); G11.offWinM = new THREE.MeshBasicMaterial({ map: G11.yardDay, toneMapped: false });
    for (const x of [-3.2, 0, 3.2]) { plane(2.6, 1.7, G11.offWinM, x, 1.9, -2.98, g); for (const [w, h, dx, dy] of [[2.7, 0.08, 0, 0.88], [2.7, 0.08, 0, -0.88], [0.08, 1.8, -1.33, 0], [0.08, 1.8, 1.33, 0], [0.05, 1.8, 0, 0]]) add(new THREE.BoxGeometry(w, h, 0.08), toon({ color: '#3a2a1e' }), x + dx, 1.9 + dy, -2.95, g, { cast: false }); }
    // drafting table (board tilted toward +z)
    { const dt = grpAt(g, -1.4, 0, -1.6); G11.draft = dt; for (const sx of [-0.5, 0.5]) add(new THREE.BoxGeometry(0.06, 0.95, 0.06), MAT.iron, sx, 0.48, 0, dt);
      const bd = grpAt(dt, 0, 1.0, 0); bd.rotation.x = -0.9; add(new THREE.BoxGeometry(1.4, 0.04, 0.95), toon({ color: '#e8e0cc' }), 0, 0, 0, bd);
      const bp = (one) => canT(1024, 700, (c, w, h) => { c.fillStyle = '#1e4a8a'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1; for (let i = 0; i < w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i < h; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
        c.strokeStyle = '#f4f8ff'; c.fillStyle = '#f4f8ff'; c.lineWidth = 6; c.font = font(54); c.textAlign = 'center'; c.fillText(one ? 'ONE-PIECE BUMPER' : 'PICKUP BUMPER', w / 2, 80);
        const P_ = []; for (let i = 0; i <= 40; i++) { const p = BC.getPointAt(i / 40); P_.push([w / 2 + p.x * 380, 330 - p.z * 600]); }
        c.beginPath(); P_.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); c.beginPath(); P_.forEach(([x, y], i) => (i ? c.lineTo(x, y + 60) : c.moveTo(x, y + 60))); c.stroke();
        if (!one) { c.strokeStyle = '#ff9a5a'; c.lineWidth = 8; for (const [a] of PIECES.slice(1)) { const p = BC.getPointAt(a), x = w / 2 + p.x * 380, y = 330 - p.z * 600; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x, y + 80); c.stroke(); } c.font = font(40); c.fillStyle = '#ff9a5a'; c.fillText('5 PIECES · 4 WELDS', w / 2, 560); }
        else { c.font = font(40); c.fillStyle = '#7affc8'; c.fillText('1 PIECE · 0 WELDS', w / 2, 560); }
        c.fillStyle = '#f4f8ff'; c.font = '700 28px Arial'; c.textAlign = 'right'; c.fillText('DWG. NO. 1971-B', w - 40, h - 30); });
      G11.bpOld = bp(false); G11.bpNew = bp(true); G11.bpM = toon({ map: G11.bpOld, roughness: 0.9 }); const sh = add(new THREE.PlaneGeometry(1.3, 0.88), G11.bpM, 0, 0.025, 0, bd, { cast: false }); sh.rotation.x = -Math.PI / 2;
      const la = grpAt(dt, 0.75, 1.2, -0.3); add(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 6), MAT.iron, 0, 0.4, 0, la); add(new THREE.ConeGeometry(0.12, 0.16, 14, 1, true), toon({ color: '#d8c040', side: THREE.DoubleSide }), -0.2, 0.75, 0.2, la).rotation.z = 0.8; glowAt(-0.28, 0.68, 0.25, la, 0.8);
      add(new THREE.BoxGeometry(0.5, 0.45, 0.5), toon({ color: '#3a3a40' }), 0, 0.22, 0.75, dt); }
    // manager desk (front faces -x) with nameplate, phone, papers; chair behind it
    { const md = grpAt(g, 2.6, 0, -0.6); G11.mdesk = md; add(new THREE.BoxGeometry(0.9, 0.76, 1.9), toon({ color: '#5a3820' }), 0, 0.38, 0, md); add(new THREE.BoxGeometry(0.96, 0.05, 2.0), toon({ color: '#6a4428' }), 0, 0.78, 0, md);
      const np = add(new THREE.BoxGeometry(0.06, 0.12, 0.5), toon({ map: sign([['MANAGER', 130]], { bg: '#c8a040', fg: '#2a1a10', border: false, w: 512, h: 128 }) }), -0.38, 0.86, 0.25, md); np.rotation.y = 0;
      add(new THREE.BoxGeometry(0.22, 0.1, 0.26), toon({ color: '#1a1a20' }), 0.1, 0.85, -0.6, md); for (let i = 0; i < 4; i++) add(new THREE.BoxGeometry(0.3, 0.01, 0.22), toon({ color: '#f4f2ec' }), 0.05 + rr(-0.05, 0.05), 0.81 + i * 0.012, 0.3, md).rotation.y = rr(-0.3, 0.3);
      add(new THREE.BoxGeometry(0.6, 1.2, 0.6), toon({ color: '#3a2a24' }), 0.85, 0.6, 0, md); }
    for (let i = 0; i < 3; i++) add(new THREE.BoxGeometry(0.5, 1.3, 0.6), toon({ color: '#8a8e78', metalness: 0.3 }), 5.6, 0.65, -2.4 + i * 0.6, g);
    // poster + company sign + SOLD banner + money stack (later)
    plane(1.4, 1.0, toon({ map: canT(700, 500, (c, w, h) => { c.fillStyle = '#f2d27a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8302a'; c.fillRect(60, 260, 520, 110); c.fillRect(150, 190, 220, 90); c.fillStyle = '#16161a'; for (const x of [150, 470]) { c.beginPath(); c.arc(x, 380, 50, 0, 7); c.fill(); } c.fillStyle = '#e8ecf2'; c.fillRect(570, 330, 40, 30);
      c.font = font(64); c.textAlign = 'center'; c.fillStyle = '#1a1418'; c.fillText('PICKUP 1971', w / 2, 100); }) }), -5.98, 1.9, -1.2, g, Math.PI / 2);
    G11.coSign = plane(3.6, 0.7, signM([['AUTO PARTS CO.', 120]], { bg: '#1e2a3a', fg: '#f2d27a', w: 1024, h: 200 }), 2.6, 2.75, -2.97, g);
    G11.sold = plane(1.8, 0.8, signM([['SOLD', 230, '#ffffff']], { bg: '#c8202a', fg: '#ffffff', w: 768, h: 340, bd: '#ffffff' }), 3.3, 2.65, -2.92, g); G11.sold.rotation.z = -0.12;
    // a model of the one-piece bumper on a stand (hero object for 'one idea')
    G11.model = mkBumper(g, -3.8, 1.25, -1.6, 'one', 0.5); add(new THREE.CylinderGeometry(0.3, 0.35, 1.05, 20), toon({ color: '#2a2a32' }), -3.8, 0.52, -1.6, g);
  }

  // ================= FAC: bumper factory (press at origin; conveyor along -x; weld station at +x; trucks at -x end) =================
  { const g = sg(PL.FAC); G11.fac = g;
    plane(80, 50, toon({ map: texR(P2.pavement(101), 16, 10), color: '#a8a8a8', roughness: 0.6 }), 0, 0, 0, g, 0, -Math.PI / 2);
    for (let x = -36; x <= 36; x += 6) for (const z of [-10, 10]) { add(new THREE.BoxGeometry(0.4, 12, 0.4), toon({ color: '#3a5a8a' }), x, 6, z, g); }
    for (let x = -36; x <= 36; x += 6) add(new THREE.BoxGeometry(0.3, 0.6, 20.4), toon({ color: '#3a5a8a' }), x, 11.7, 0, g, { cast: false });
    plane(80, 12, toon({ map: texR(P3.brick(102, 12, 20, 60), 10, 2), color: '#c8c0b8' }), 0, 6, -14, g); plane(80, 12, toon({ map: texR(P3.brick(103, 12, 20, 60), 10, 2), color: '#c8c0b8' }), 0, 6, 14, g, Math.PI);
    for (const sx of [-1, 1]) plane(30, 12, toon({ color: '#b8b0a8' }), sx * 38, 6, 0, g, -sx * Math.PI / 2);
    for (let x = -35; x <= 35; x += 6) { add(new THREE.BoxGeometry(4.6, 0.1, 6), emis('#e8f0ff', 1.4), x, 12.2, -4, g, { cast: false }); add(new THREE.BoxGeometry(4.6, 0.1, 6), emis('#e8f0ff', 1.4), x, 12.2, 4, g, { cast: false }); }
    plane(80, 30, toon({ color: '#4a4e58' }), 0, 12.4, 0, g, 0, Math.PI / 2);
    for (let x = -30; x <= 30; x += 10) { add(new THREE.CylinderGeometry(0.5, 0.7, 0.4, 16, 1, true), toon({ color: '#2a2e38', side: THREE.DoubleSide }), x, 9.5, 0, g, { cast: false }); add(new THREE.SphereGeometry(0.25, 10, 8), emis('#fff6e0', 2.2), x, 9.3, 0, g, { cast: false }); glowAt(x, 9.2, 0, g, 4); }
    // hazard floor lines
    for (const z of [-3.2, 3.2]) add(new THREE.BoxGeometry(70, 0.01, 0.18), toon({ color: '#f2c230' }), 0, 0.01, z, g, { cast: false });
    // ---- the stamping press ----
    { const pg = grpAt(g, 0, 0, 0); G11.press = pg; const blue = toon({ color: '#2e5c9a', roughness: 0.5, metalness: 0.2 }), dark = toon({ color: '#22262e' });
      add(new THREE.BoxGeometry(4.2, 1.2, 3.0), blue, 0, 0.6, 0, pg); add(new THREE.BoxGeometry(3.2, 0.3, 2.2), dark, 0, 1.35, 0, pg);
      const hz = toon({ map: canT(512, 64, (c) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#1a1418' : '#f2c230'; c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32 + 32, 0); c.lineTo(i * 32, 64); c.lineTo(i * 32 - 32, 64); c.fill(); } }) });
      add(new THREE.BoxGeometry(4.22, 0.2, 3.02), hz, 0, 1.12, 0, pg, { cast: false });
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(0.6, 6.2, 0.6), blue, sx * 1.75, 4.3, sz * 1.1, pg);
      add(new THREE.BoxGeometry(4.6, 1.8, 3.2), blue, 0, 8.1, 0, pg); add(new THREE.CylinderGeometry(0.9, 0.9, 0.5, 24), dark, 1.6, 8.7, 1.7, pg).rotation.x = Math.PI / 2;
      plane(3.4, 0.7, signM([['PRESS 01', 120]], { bg: '#f2c230', fg: '#1a1418', w: 1024, h: 210 }), 0, 8.2, 1.62, pg);
      const ram = grpAt(pg, 0, 5.4, 0); G11.ram = ram; add(new THREE.BoxGeometry(3.0, 1.4, 2.0), toon({ color: '#3a6ab0', roughness: 0.45 }), 0, 0.7, 0, ram); add(new THREE.BoxGeometry(2.7, 0.3, 1.6), steelM, 0, -0.15, 0, ram);
      for (const sx of [-1, 1]) add(new THREE.CylinderGeometry(0.16, 0.16, 3, 12), steelM, sx * 1.0, 2.3, 0, ram);
      // lower die + the formed bumper (scaled 1.0) + a flat steel blank (before the hit)
      add(new THREE.BoxGeometry(2.6, 0.25, 1.4), steelM, 0, 1.62, 0, pg); G11.blank = add(new THREE.BoxGeometry(2.3, 0.04, 0.6), toon({ color: '#9aa2ae', metalness: 0.6, roughness: 0.4 }), 0, 1.77, 0, pg);
      G11.formed = mkBumper(pg, 0, 1.9, 0.05, 'one', 0.95);
      const spk = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,200,120', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      G11.sparks = []; for (let i = 0; i < 40; i++) { const s = new THREE.Sprite(spk); s.userData.v = [rr(-3, 3), rr(1, 4), rr(0.5, 3)]; s.scale.setScalar(rr(0.05, 0.12)); pg.add(s); G11.sparks.push(s); }
      add(new THREE.BoxGeometry(0.9, 1.4, 0.6), toon({ color: '#d8d0c0' }), 2.9, 0.7, 1.6, pg); add(new THREE.CylinderGeometry(0.12, 0.12, 0.06, 16), emis('#ff3a2a', 2), 2.9, 1.2, 1.92, pg, { cast: false }).rotation.x = Math.PI / 2;
      add(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), emis('#3aff6a', 2), 2.9, 0.95, 1.92, pg, { cast: false }).rotation.x = Math.PI / 2; }
    // ---- conveyor (along x from the press to the trucks) with moving bumpers ----
    { add(new THREE.BoxGeometry(18, 0.12, 1.2), toon({ color: '#2a2a30', roughness: 0.6 }), -12, 0.95, 0, g); for (let x = -21; x <= -3; x += 1.5) for (const sz of [-0.6, 0.6]) add(new THREE.BoxGeometry(0.1, 0.9, 0.1), MAT.iron, x, 0.45, sz, g);
      G11.conv = []; for (let i = 0; i < 8; i++) { const b = mkBumper(g, 0, 1.15, 0, 'one', 0.55); b.g.rotation.y = Math.PI / 2; G11.conv.push(b); } }
    // ---- trucks at the end of the line + pallets of bumpers ----
    G11.trucks = [mkPickup(g, -27, -4.6, 0, '#c8302a'), mkPickup(g, -27, 0.8, 0, '#2f6fb5'), mkPickup(g, -27, 6, 0, '#e8e2d0')];
    for (let p = 0; p < 4; p++) { const pg = grpAt(g, 8 + p * 2.6, 0, 7); add(new THREE.BoxGeometry(2.0, 0.15, 1.2), toon({ color: '#a87a4a' }), 0, 0.08, 0, pg); for (let k = 0; k < 5; k++) mkBumper(pg, 0, 0.3 + k * 0.2, 0, 'one', 0.85); }
    // ---- weld station (old five-piece bumper, exploded diagram) on a steel table at +x ----
    { const ws = grpAt(g, 9, 0, -2); G11.weldSt = ws; add(new THREE.BoxGeometry(3.2, 0.08, 1.4), steelM, 0, 0.95, 0, ws); for (const sx of [-1.4, 1.4]) for (const sz of [-0.55, 0.55]) add(new THREE.BoxGeometry(0.08, 0.95, 0.08), MAT.iron, sx, 0.47, sz, ws);
      G11.old = mkBumper(ws, 0, 1.2, 0, 'five', 1.0); add(new THREE.BoxGeometry(0.7, 1.2, 0.5), toon({ color: '#c8a030' }), 1.9, 0.6, -0.6, ws);
      const wspk = new THREE.SpriteMaterial({ map: P.tex(P.radial('255,190,90', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
      G11.wsparks = []; for (let i = 0; i < 30; i++) { const s = new THREE.Sprite(wspk); s.userData.v = [rr(-1.2, 1.2), rr(0.4, 2.2), rr(-1.2, 1.2)]; s.scale.setScalar(rr(0.03, 0.08)); ws.add(s); G11.wsparks.push(s); } }
    // ---- the hero one-piece bumper on a turntable (+x, front) ----
    { const tt = grpAt(g, 6, 0, 5); G11.turn = tt; add(new THREE.CylinderGeometry(1.4, 1.5, 0.3, 40), toon({ color: '#1a1a22', roughness: 0.3 }), 0, 0.15, 0, tt); G11.hero = mkBumper(tt, 0, 0.62, 0, 'one', 1.0); }
    // ---- banner ----
    plane(10, 1.6, signM([['BUMPER WORKS', 210]], { bg: '#c8202a', fg: '#ffffff', w: 2048, h: 330, bd: '#ffffff' }), 0, 10.3, -13.9, g);
    // money bag (borrowed money) carried in -> a small sprite card handled by the story; empty-shop dressing toggles
    G11.full = [G11.conv, G11.trucks].flat();
  }

  // ================= STD: night football stadium (field along x, near sideline z=+24 faces -z, far stands from z=-30) =================
  { const g = sg(PL.STD); G11.std = g; const YD = 0.9144;
    const fT = canT(2048, 1024, (c, w, h) => { const gx = (yd) => w / 2 + yd * (w / 120); for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#3f8a3a' : '#468f40'; c.fillRect(gx(-60 + i * 5), 0, w / 24, h); }
      c.fillStyle = '#0f6a78'; c.fillRect(0, 0, gx(-50), h); c.fillRect(gx(50), 0, w - gx(50), h);
      c.fillStyle = '#f4f4ee'; for (let yd = -50; yd <= 50; yd += 5) c.fillRect(gx(yd) - 3, 40, 6, h - 80); c.fillRect(0, 34, w, 8); c.fillRect(0, h - 42, w, 8);
      for (let yd = -49; yd < 50; yd++) { c.fillRect(gx(yd) - 1, 60, 3, 20); c.fillRect(gx(yd) - 1, h - 80, 3, 20); c.fillRect(gx(yd) - 1, h * 0.38, 3, 16); c.fillRect(gx(yd) - 1, h * 0.62, 3, 16); }
      c.font = font(64); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let yd = -40; yd <= 40; yd += 10) { const n = String(50 - Math.abs(yd)); c.fillText(n, gx(yd), h - 170); c.save(); c.translate(gx(yd), 170); c.rotate(Math.PI); c.fillText(n, 0, 0); c.restore(); }
      for (const s of [-1, 1]) { c.save(); c.translate(gx(s * 55), h / 2); c.rotate(-s * Math.PI / 2); c.font = font(120); c.fillStyle = '#f2c230'; c.fillText('JACKSONVILLE', 0, 0); c.restore(); }
      c.save(); c.translate(w / 2, h / 2); c.fillStyle = '#f2c230'; c.beginPath(); c.arc(0, 0, 90, 0, 7); c.fill(); c.fillStyle = '#0f6a78'; c.beginPath(); c.arc(0, 0, 72, 0, 7); c.fill(); c.fillStyle = '#f2c230'; c.font = font(70); c.fillText('JAX', 0, 4); c.restore(); });
    fT.anisotropy = 8; plane(120 * YD, 53.3 * YD, toon({ map: fT, roughness: 0.85 }), 0, 0, 0, g, 0, -Math.PI / 2);
    plane(200, 120, toon({ color: '#2e6a30', roughness: 1 }), 0, -0.01, 0, g, 0, -Math.PI / 2);
    // goal posts
    for (const s of [-1, 1]) { const gp = grpAt(g, s * 110 * YD / 2, 0, 0); const ym = toon({ color: '#f2d030', roughness: 0.4 }); add(new THREE.CylinderGeometry(0.12, 0.12, 3.05, 10), ym, 0, 1.52, 0, gp); add(new THREE.CylinderGeometry(0.08, 0.08, 5.6, 8), ym, 0, 3.05, 0, gp).rotation.x = Math.PI / 2;
      for (const sz of [-2.8, 2.8]) add(new THREE.CylinderGeometry(0.07, 0.07, 9, 8), ym, 0, 7.5, sz, gp); }
    // stands: tiers on both long sides + ends, crowd rows
    G11.rows = []; const stepM = toon({ color: '#1e2a34', roughness: 0.9 }), seatT = toon({ color: '#0f5a66' });
    const stand = (side) => { for (let k = 0; k < 22; k++) { const d = 30 + k * 1.0, y = 1.2 + k * 0.55; const b = add(new THREE.BoxGeometry(130, 0.55, 1.0), k % 6 === 5 ? seatT : stepM, 0, y - 0.27, side * (d + 0.5), g, { cast: false }); b.receiveShadow = true;
        G11.rows.push(crowdRow(g, 0, side * (d + 0.3), 128, side > 0 ? Math.PI : 0, 0.75, 'nfl', y - 0.05)); }
      add(new THREE.BoxGeometry(130, 1.2, 0.3), toon({ map: sign([['JACKSONVILLE · PRO FOOTBALL · JACKSONVILLE', 90]], { bg: '#0f5a66', fg: '#f2c230', border: false, w: 4096, h: 128 }) }), 0, 0.6, side * 29.5, g, { cast: false }); };
    stand(-1); stand(1);
    for (const s of [-1, 1]) for (let k = 0; k < 18; k++) { const d = 62 + k * 1.0, y = 1.2 + k * 0.6; add(new THREE.BoxGeometry(1.0, 0.6, 60), stepM, s * (d + 0.5), y - 0.3, 0, g, { cast: false }); G11.rows.push(crowdRow(g, s * (d + 0.3), 0, 58, s > 0 ? -Math.PI / 2 : Math.PI / 2, 0.75, 'nfl', y - 0.05)); }
    // light rims + towers
    for (const s of [-1, 1]) for (let i = -4; i <= 4; i++) { const x = i * 14, z = s * 46; add(new THREE.BoxGeometry(8, 3, 0.6), toon({ color: '#1a1e26' }), x, 22, z, g, { cast: false }); for (let k = 0; k < 4; k++) { add(new THREE.BoxGeometry(1.4, 1.1, 0.1), emis('#ffffff', 3.2), x - 2.7 + k * 1.8, 22, z - s * 0.35, g, { cast: false }); glowAt(x - 2.7 + k * 1.8, 22, z - s * 0.6, g, 7); } }
    // jumbotron above the far end of the far stand (faces +z)
    { const jg = grpAt(g, 0, 26, -50); const [c, gg] = cvs(1024, 512); G11.jbC = gg; G11.jbT = P.tex(c, 1, 1); add(new THREE.BoxGeometry(30, 15, 1.2), toon({ color: '#0c0c12' }), 0, 0, 0, jg);
      const sm = new THREE.MeshBasicMaterial({ map: G11.jbT, toneMapped: false }); sm.color.setScalar(1.2); plane(28.5, 13.5, sm, 0, 0, 0.62, jg); add(new THREE.BoxGeometry(2, 20, 2), toon({ color: '#1a1e26' }), 0, -14, -1, jg); }
    // sideline (near side z=+26..29): benches, coolers, cable, ground mat
    plane(130, 6, toon({ color: '#1e4a2a', roughness: 1 }), 0, 0.005, 27.4, g, 0, -Math.PI / 2);
    for (let i = -3; i <= 3; i++) { add(new THREE.BoxGeometry(5, 0.45, 0.5), toon({ color: '#0f6a78' }), i * 6, 0.45, 28.6, g); add(new THREE.BoxGeometry(5, 0.6, 0.08), toon({ color: '#0f6a78' }), i * 6, 0.9, 28.85, g); }
    for (const x of [-9, 3, 15]) { add(new THREE.CylinderGeometry(0.32, 0.3, 0.7, 18), toon({ color: '#e86a2a' }), x, 0.35, 27.8, g); add(new THREE.CylinderGeometry(0.33, 0.33, 0.1, 18), toon({ color: '#f4f2ec' }), x, 0.73, 27.8, g); }
    // far-sideline players (2D crowd-row strip of teal jerseys) for depth
    // confetti
    const cm = ['#f2c230', '#0f9aa8', '#ffffff', '#1a1418'].map((c) => new THREE.SpriteMaterial({ color: c, fog: false }));
    G11.conf = []; for (let i = 0; i < 260; i++) { const s = new THREE.Sprite(cm[i % 4]); s.scale.set(0.12, 0.07, 1); s.userData.p = [rr(-14, 14), rr(0, 1), rr(8, 30)]; s.userData.v = rr(0.6, 1.2); s.visible = false; g.add(s); G11.conf.push(s); }
  }

  // ================= factory pins on the Earth (SOL set, radius 10) =================
  { const E_ = window.G6 && window.G6.earths && window.G6.earths[0]; G11.pins = [];
    if (E_) { const pm = emis('#ff4a2a', 2.2); const LL = [[40, -88], [42, -83], [34, -84], [29, -98], [19, -99], [52, -1], [48, 9], [50, 14], [41, 29], [31, 121], [23, 113], [36, 127], [-23, -46], [12, 78], [30, 70], [35, 139], [45, -73], [40, -4], [55, 37], [-34, 18], [1, 103], [25, 55], [-33, 151], [43, 12]];
      LL.forEach(([la, lo], i) => { const a = la * RAD11, b = lo * RAD11, n = new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b)); const pg = new THREE.Group(); pg.position.copy(n.clone().multiplyScalar(10.02)); pg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); E_.g.add(pg);
        const st = add(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), toon({ color: '#f4f2ec' }), 0, 0, 0.45, pg, { cast: false }); st.rotation.x = Math.PI / 2; add(new THREE.SphereGeometry(0.16, 12, 10), pm, 0, 0, 0.95, pg, { cast: false });
        const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,120,80', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); gl.position.set(0, 0, 0.95); gl.scale.setScalar(0.8); pg.add(gl); pg.userData.k = i; pg.visible = false; G11.pins.push(pg); }); } }
}
for (const m of G11.rows) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.material.map.dispose();
  const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * rep + off); uv.needsUpdate = true; m.userData.T = CT; m.material.map = CT[0]; }
const drawJB11 = (g, A) => { g.fillStyle = '#04060a'; g.fillRect(0, 0, 1024, 512); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#0f6a78'; g.fillRect(0, 0, 1024, 110); g.fillStyle = '#f2c230'; g.font = '900 72px "Arial Black", Arial'; g.fillText(A.top || 'JACKSONVILLE', 512, 60);
  g.fillStyle = '#ffffff'; g.font = '900 150px "Arial Black", Arial'; g.fillText(A.mid || 'WELCOME', 512, 280); g.fillStyle = '#f2c230'; g.font = '900 60px "Arial Black", Arial'; g.fillText(A.bot || '', 512, 440); };
const drawCal = (g, y) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#c8202a'; g.fillRect(0, 0, 256, 90); g.fillStyle = '#ffffff'; g.font = '900 64px "Arial Black", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(y), 128, 48);
  g.fillStyle = '#2a2420'; g.font = '700 22px Arial'; for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) g.fillText(String(r * 7 + c + 1).slice(0, 2), 22 + c * 35, 120 + r * 40); };
window.__ws11 = (W, f, L) => { const A = W.kh || {};
  for (const k of ['dsh', 'str', 'room', 'lec', 'off', 'fac', 'std']) G11[k].visible = A.set === k || (A.also || []).includes(k);
  if (A.set === 'dsh') { G11.steam.forEach((s) => { const t = ((f * 0.012) + s.userData.ph) % 1; s.position.set(s.userData.x + 0.1 * Math.sin(t * 6 + s.userData.ph * 9), 0.95 + t * 1.6, 0.05 + 0.1 * Math.sin(t * 4)); s.scale.setScalar(0.25 + t * 0.7); s.material.opacity = 0.3 * Math.sin(Math.PI * t); });
    G11.stack.forEach((p, i) => { p.visible = i < (A.plates ?? 16); }); G11.dshHands[0].rotation.z = -f * 0.05; G11.dshHands[1].rotation.z = -f * 0.004; }
  if (A.set === 'str') { G11.bus.position.x = A.busX ?? 0; G11.suit.visible = !!A.suit; if (A.suit) { G11.suit.position.set(A.suit[0], A.suit[1], A.suit[2]); G11.suit.rotation.y = A.suit[3] || 0; }
    G11.ymcaM.color.setScalar(f % 37 < 2 && A.flicker ? 0.6 : 2.2).multiply(new THREE.Color('#ff3a2a')); }
  if (A.set === 'room') { if (G11.calY !== A.cal) { G11.calY = A.cal; drawCal(G11.calC, A.cal || 1967); G11.calT.needsUpdate = true; } G11.roomSuit.visible = !!A.roomSuit; }
  if (A.set === 'off') { G11.offWinM.map = A.night ? G11.yardNight : G11.yardDay; G11.bpM.map = A.bpNew ? G11.bpNew : G11.bpOld; G11.sold.visible = !!A.sold; if (A.sold) G11.sold.scale.setScalar(A.sold); G11.model.g.visible = !!A.model; if (A.model) G11.model.g.rotation.y = f * 0.03; }
  if (A.set === 'fac') { const r = A.ram ?? 0; G11.ram.position.y = 5.4 - 3.05 * r; G11.blank.visible = !A.formed; G11.formed.g.visible = !!A.formed;
    G11.sparks.forEach((s, i) => { const t = A.spark ?? -1; s.visible = t >= 0 && t < 1; if (s.visible) { const v = s.userData.v; s.position.set(v[0] * t, 1.8 + v[1] * t - 4 * t * t, v[2] * t + 0.9); } });
    const cv = A.conv ?? -1; G11.conv.forEach((b, i) => { b.g.visible = cv >= 0; b.g.position.x = -3.5 - ((cv * 2.2 + i * 2.25) % 18); });
    G11.trucks.forEach((t) => { t.visible = A.trucks !== false; });
    const ex = A.explode ?? 0; G11.old.parts.forEach((m, i) => { const d = m.userData.dir; m.position.set(d[0] * 0.5 * ex, (i - 2) * 0.12 * ex, d[1] * 0.9 * ex); });
    G11.old.welds.forEach((w) => { w.visible = (A.weld ?? 0) > 0 && ex < 0.2; }); if (G11.weldM) G11.weldM.color.setRGB(2.4 * (A.weld ?? 0), 1.1 * (A.weld ?? 0), 0.3 * (A.weld ?? 0));
    G11.old.rust.forEach((r, i) => { r.visible = i < (A.rust ?? 0) * 9; });
    G11.wsparks.forEach((s) => { const on = (A.wspark ?? 0) > 0; s.visible = on; if (on) { const t = ((f * 0.06) + s.userData.v[0] * 3) % 1, v = s.userData.v, P0 = A.wsAt || [0, 1.2, 0.15]; s.position.set(P0[0] + v[0] * t * 0.6, P0[1] + v[1] * t * 0.5 - 1.6 * t * t, P0[2] + v[2] * t * 0.4 + 0.1); } });
    G11.turn.rotation.y = A.turn ?? f * 0.02; G11.hero.g.visible = A.hero !== false;
    const empty = !!A.empty; G11.press.visible = A.press !== false; }
  if (A.set === 'std') { const key = JSON.stringify(A.jb || {}); if (G11.jbKey !== key) { G11.jbKey = key; drawJB11(G11.jbC, A.jb || {}); G11.jbT.needsUpdate = true; }
    G11.conf.forEach((s, i) => { const on = (A.conf ?? -1) >= 0; s.visible = on; if (on) { const p = s.userData.p, t = A.conf, y = 14 - ((t * 3 * s.userData.v + p[1] * 14) % 14); s.position.set(p[0] + Math.sin(t * 2 + i) * 0.6, y, p[2]); } }); }
  G11.pins.forEach((p) => { p.visible = p.userData.k < (A.pins ?? 0); if (p.visible) { const k = Math.min(1, (A.pins - p.userData.k) * 1.5); p.scale.setScalar(Math.max(0.01, k < 1 ? k * 1.25 : 1)); } });
};
