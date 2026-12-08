// ================= JUMP v2 SETS: park, beach, stadium, platform, studio, cutaway Earth, lab globe, Earth swarm =================
const paveP = toon({ map: texR(P2.pavement(23), 14, 14), color: '#e6e2ea' });
const sandM = toon({ map: texR(P.dirt(17), 60, 60), color: '#f6e0a8' });
// ---- PARK ----
const park = new THREE.Group(); park.position.set(...PL.PARK); world.add(park);
{ add(new THREE.PlaneGeometry(3000, 3000), MAT.grass, 0, -0.01, 0, park, { cast: false }).rotation.x = -Math.PI / 2;
  const pl = add(new THREE.CircleGeometry(40, 72), paveP, 0, 0.01, -14, park, { cast: false }); pl.rotation.x = -Math.PI / 2;
  // paths
  for (const a of [0.5, -0.5, 1.4, -1.4]) { const p_ = add(new THREE.PlaneGeometry(4, 160), paveP, Math.sin(a) * 110, 0.005, -14 - Math.cos(a) * 110, park, { cast: false }); p_.rotation.set(-Math.PI / 2, 0, a); }
  // ring of trees, benches, lamps
  const r = P.rng(31); for (let i = 0; i < 46; i++) { const a = -Math.PI * 0.95 + i / 45 * Math.PI * 1.9, R = 44 + r() * 14; treeAt(park, Math.sin(a) * R, -14 - Math.cos(a) * R, 1.6 + r() * 0.8); }
  for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.9 + i / 17 * Math.PI * 1.8, R = 40.5; const x = Math.sin(a) * R, z = -14 - Math.cos(a) * R;
    add(new THREE.CylinderGeometry(0.07, 0.1, 4.2, 8), MAT.iron, x, 2.1, z, park); add(new THREE.SphereGeometry(0.3, 12, 8), toon({ color: '#fff6dc', emissive: '#5a4a20' }), x, 4.3, z, park);
    const bn = new THREE.Group(); bn.position.set(Math.sin(a + 0.08) * 39, 0, -14 - Math.cos(a + 0.08) * 39); bn.rotation.y = -a; park.add(bn); add(box(1.8, 0.08, 0.5), MAT.wood, 0, 0.48, 0, bn); add(box(1.8, 0.45, 0.06), MAT.wood, 0, 0.8, -0.24, bn); for (const s of [-0.8, 0.8]) add(box(0.06, 0.48, 0.5), MAT.iron, s, 0.24, 0, bn); }
  // fountain behind the crowd
  const fn = new THREE.Group(); fn.position.set(0, 0, -44); park.add(fn); add(new THREE.CylinderGeometry(5, 5.3, 0.8, 40), toon({ color: '#d8d4cc' }), 0, 0.4, 0, fn); add(new THREE.CylinderGeometry(4.6, 4.6, 0.1, 40), toon({ color: '#5ab0e0', roughness: 0.2 }), 0, 0.72, 0, fn);
  add(new THREE.CylinderGeometry(0.4, 0.7, 2.6, 16), toon({ color: '#d8d4cc' }), 0, 1.6, 0, fn); add(new THREE.CylinderGeometry(1.8, 1.2, 0.3, 24), toon({ color: '#d8d4cc' }), 0, 2.9, 0, fn);
  // skyline beyond the trees
  for (let k = 0; k < 22; k++) { const x = -260 + k * 25 + r() * 8, h = 40 + r() * 90; add(box(14, h, 14), toon({ map: P.tex(facadeT(140 + k, WALLS[k % WALLS.length], '#7a98b8', Math.round(h / 4), 3, false)), color: '#e8ecf2' }), x, h / 2, -190 - r() * 60, park); }
  // crowd on the plaza and lawns
  for (let z = -10, k = 0; z > -150; z -= 1.9 + k * 0.01, k++) { const zz = z + 14, w = Math.abs(zz) < 40 ? 2 * Math.sqrt(40 * 40 - zz * zz) : 0; const ww = z < -30 ? 150 : Math.max(12, w); crowdRow(park, 0, z, ww, 0, 1 + Math.max(0, -z - 40) * 0.004, 'park'); }
}
// ---- BEACH ----
const beach = new THREE.Group(); beach.position.set(...PL.BEACH); world.add(beach);
{ add(new THREE.PlaneGeometry(3000, 3000), sandM, 0, 0, 0, beach, { cast: false }).rotation.x = -Math.PI / 2;
  const [wc, wg] = cvs(512, 512); wg.fillStyle = '#2f9ad0'; wg.fillRect(0, 0, 512, 512); for (let i = 0; i < 70; i++) { wg.strokeStyle = `rgba(255,255,255,${0.15 + (i % 3) * 0.08})`; wg.lineWidth = 3 + (i % 4); wg.beginPath(); const y = (i * 37) % 512, x = (i * 91) % 512; wg.moveTo(x, y); wg.quadraticCurveTo(x + 30, y - 6, x + 70, y); wg.stroke(); }
  const sea = add(new THREE.PlaneGeometry(4000, 2000), toon({ map: texR(wc, 120, 60), roughness: 0.25, metalness: 0.1 }), 0, 0.05, -1080, beach, { cast: false }); sea.rotation.x = -Math.PI / 2;
  add(box(4000, 0.08, 1.4), MAT.white, 0, 0.06, -80, beach, { cast: false });
  const r = P.rng(41), UC = ['#e8402a', '#f2c84a', '#3a8ad0', '#e86a9a', '#4f9a6a', '#ffffff'];
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 120, z = -6 - r() * 70; if (Math.abs(x) < 3 && z > -14) continue; const ug = new THREE.Group(); ug.position.set(x, 0, z); beach.add(ug);
    add(new THREE.CylinderGeometry(0.04, 0.04, 2.6, 6), MAT.white, 0, 1.3, 0, ug); const cn = add(new THREE.ConeGeometry(1.4, 0.55, 12, 1, true), toon({ color: UC[i % UC.length], side: THREE.DoubleSide }), 0, 2.6, 0, ug); }
  for (const [x, z, h] of [[-16, -8, 9], [18, -12, 10], [-30, -30, 11], [34, -34, 9], [-50, -16, 12], [52, -20, 10]]) { const pg = new THREE.Group(); pg.position.set(x, 0, z); beach.add(pg);
    for (let k = 0; k < 8; k++) { const t = k / 8; add(new THREE.CylinderGeometry(0.22 - t * 0.08, 0.26 - t * 0.08, h / 8 + 0.05, 8), toon({ color: k % 2 ? '#8a6a44' : '#7a5a38' }), Math.pow(t, 2) * 1.6, t * h + h / 16, 0, pg); }
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, lf = add(new THREE.SphereGeometry(1, 10, 6), toon({ color: k % 2 ? '#4f9a3a' : '#5cae44' }), 1.6 + Math.cos(a) * 1.6, h - 0.2, Math.sin(a) * 1.6, pg); lf.scale.set(2.2, 0.16, 0.55); lf.rotation.y = -a; lf.rotation.z = -0.35; } }
  for (let z = -4, k = 0; z > -78; z -= 2.0, k++) crowdRow(beach, 0, z, 160, 0, 1, 'beach');
}
// ---- STADIUM ----
const stad = new THREE.Group(); stad.position.set(...PL.STAD); world.add(stad);
{ const C0 = [0, 0, -40], NT = 16, R0 = 46, ST = 2.2, SH = 1.25;
  const [pc, pg] = cvs(512, 512); for (let i = 0; i < 8; i++) { pg.fillStyle = i % 2 ? '#5aa040' : '#4f9438'; pg.fillRect(0, i * 64, 512, 64); } pg.strokeStyle = '#f4f6f0'; pg.lineWidth = 6; pg.strokeRect(30, 30, 452, 452); pg.beginPath(); pg.moveTo(30, 256); pg.lineTo(482, 256); pg.stroke(); pg.beginPath(); pg.arc(256, 256, 60, 0, 7); pg.stroke();
  const pitch = add(new THREE.CircleGeometry(R0, 64), toon({ map: P.tex(pc) }), C0[0], 0.01, C0[2], stad, { cast: false }); pitch.rotation.x = -Math.PI / 2;
  const prof = [new THREE.Vector2(R0, 0)]; for (let i = 0; i < NT; i++) { prof.push(new THREE.Vector2(R0 + i * ST, (i + 1) * SH)); prof.push(new THREE.Vector2(R0 + (i + 1) * ST, (i + 1) * SH)); } prof.push(new THREE.Vector2(R0 + NT * ST, NT * SH + 4)); prof.push(new THREE.Vector2(R0 + NT * ST + 1, NT * SH + 4)); prof.push(new THREE.Vector2(R0 + NT * ST + 1, 0));
  const bowl = add(new THREE.LatheGeometry(prof, 96), toon({ color: '#b8bcc8', side: THREE.DoubleSide }), C0[0], 0, C0[2], stad, { cast: false });
  // ad boards
  const adT = stdT(textT([['3-2-1 JUMP! ★', 96]], { bg: '#1e3a8a', fg: '#ffd860', border: false, w: 1024, h: 200 }), -18, 1); adT.map.wrapS = THREE.RepeatWrapping;
  const ad = add(new THREE.CylinderGeometry(R0 - 1, R0 - 1, 1.0, 96, 1, true), adT, C0[0], 0.5, C0[2], stad, { cast: false }); ad.material.side = THREE.DoubleSide;
  for (let i = 0; i < NT; i++) { const r = R0 + i * ST + 0.9, y = (i + 1) * SH, n = Math.round(1.9 * 2 * r / 7.5); for (let k = 0; k <= n; k++) { const a = -1.9 + 3.8 * k / n;
      const m = crowdRow(stad, C0[0] + Math.sin(a) * r, C0[2] - Math.cos(a) * r, 7.8, -a, 1, 'stad', y - 0.15); } }
  // floodlight towers
  for (const a of [-1.15, 1.15, -2.3, 2.3]) { const r = R0 + NT * ST + 6, x = C0[0] + Math.sin(a) * r, z = C0[2] - Math.cos(a) * r; add(new THREE.CylinderGeometry(0.6, 1.0, 46, 10), MAT.iron, x, 23, z, stad); add(box(8, 4, 1), MAT.dark, x, 47, z, stad).rotation.y = -a;
    for (let k = 0; k < 6; k++) glowAt(x + Math.cos(a) * (k - 2.5) * 1.3, 47, z + Math.sin(a) * (k - 2.5) * 1.3, stad, 9); }
}
// ---- MEGA PLATFORM above the clouds ----
const plat = new THREE.Group(); plat.position.set(...PL.PLAT); world.add(plat);
{ const PC = [0, 0, -300], PR = 340;
  add(new THREE.CylinderGeometry(PR, PR - 30, 40, 128), toon({ map: texR(P2.pavement(24), 90, 4), color: '#dcd8e0' }), PC[0], -20, PC[2], plat, { cast: false });
  const top = add(new THREE.CircleGeometry(PR, 128), toon({ map: texR(P2.pavement(25), 160, 160), color: '#e8e4ec' }), PC[0], 0.01, PC[2], plat, { cast: false }); top.rotation.x = -Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(PR, 1.2, 8, 160), toon({ color: '#f2c84a', emissive: '#4a3a08' }), PC[0], 0.6, PC[2], plat, { cast: false }); rim.rotation.x = Math.PI / 2;
  // cloud sea below
  const [cc, cg] = cvs(1024, 1024), r = P.rng(55); cg.fillStyle = '#f4e8f0'; cg.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 260; i++) { const x = r() * 1024, y = r() * 1024, R = 30 + r() * 90; const gr = cg.createRadialGradient(x, y, 0, x, y, R); gr.addColorStop(0, 'rgba(255,255,255,.8)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(x - R, y - R, 2 * R, 2 * R);
    const g2 = cg.createRadialGradient(x + R * 0.3, y + R * 0.4, 0, x + R * 0.3, y + R * 0.4, R * 0.8); g2.addColorStop(0, 'rgba(200,170,200,.25)'); g2.addColorStop(1, 'rgba(200,170,200,0)'); cg.fillStyle = g2; cg.fillRect(x - R, y - R, 2 * R, 2 * R); }
  const cs = add(new THREE.PlaneGeometry(8000, 8000), new THREE.MeshBasicMaterial({ map: texR(cc, 14, 14), color: '#fff0e8' }), 0, -140, -300, plat, { cast: false }); cs.rotation.x = -Math.PI / 2; cs.userData.ndSkip = true;
  for (let z = -6, k = 0; z > -630; z -= 2.3 + k * 0.01, k++) { const dz = z - PC[2], w = 2 * Math.sqrt(Math.max(0, PR * PR - dz * dz)) - 6; if (w > 4) crowdRow(plat, 0, z, w, 0, 1.0 + Math.min(0.8, k * 0.004), 'plat'); }
  const rl = new THREE.Group(); rl.position.set(1.15, 0, -5.4); plat.add(rl); window.__ruler2 = rl;
  const RN = 60, [rc, rg] = cvs(128, 1024); rg.fillStyle = '#f2c84a'; rg.fillRect(0, 0, 128, 1024); rg.fillStyle = '#2a2420'; for (let k = 0; k <= RN; k++) { const y = 1024 - k * 1024 / RN, L = k % 10 === 0 ? 70 : k % 5 === 0 ? 45 : 25; rg.fillRect(0, y - 2, L, 4); if (k % 10 === 0 && k && k < RN) { rg.font = 'bold 34px Arial'; rg.fillText(String(k), 74, y + 12); } }
  rg.fillStyle = '#d0202a'; rg.fillRect(0, 1024 - 30 * 1024 / RN - 5, 128, 10);
  add(box(0.16, RN / 100, 0.04), toon({ map: P.tex(rc), color: '#ffffff' }), 0, RN / 200, 0, rl);
  add(box(0.3, 0.008, 0.01), toon({ color: '#d0202a' }), -0.07, 0.30, 0.025, rl, { cast: false });
  add(new THREE.PlaneGeometry(0.27, 0.09), stdT(textT([['30 cm', 140]], { bg: '#d0202a', fg: '#ffffff', border: false, w: 512, h: 160 })), -0.24, 0.30, 0.035, rl, { cast: false });
}
// ---- STUDIO (glass platform demo) ----
const studio = new THREE.Group(); studio.position.set(...PL.STUDIO); world.add(studio);
{ const [gc, gg] = cvs(512, 512); gg.fillStyle = '#e4ecf4'; gg.fillRect(0, 0, 512, 512); gg.strokeStyle = '#b8c8dc'; gg.lineWidth = 3; for (let i = 0; i <= 8; i++) { gg.beginPath(); gg.moveTo(i * 64, 0); gg.lineTo(i * 64, 512); gg.stroke(); gg.beginPath(); gg.moveTo(0, i * 64); gg.lineTo(512, i * 64); gg.stroke(); }
  add(new THREE.PlaneGeometry(60, 60), toon({ map: texR(gc, 15, 15) }), 0, 0, 0, studio, { cast: false }).rotation.x = -Math.PI / 2;
  const cyc = add(new THREE.CylinderGeometry(20, 20, 30, 64, 1, true, Math.PI / 2, Math.PI), toon({ color: '#cfdcec', side: THREE.BackSide }), 0, 15, 0, studio, { cast: false });
  const gp = new THREE.Group(); gp.position.set(0, 1.1, -3); studio.add(gp); window.__gp = gp;
  const glass = new THREE.Mesh(box(5.2, 0.36, 3.0), new THREE.MeshStandardMaterial({ color: '#a8e4ff', transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0.2, depthWrite: false })); gp.add(glass); glass.renderOrder = 3;
  const eM = toon({ color: '#3ad0ff', emissive: '#1a7ab0' }); for (const [x, z, w, d] of [[0, 1.5, 5.2, 0.06], [0, -1.5, 5.2, 0.06], [2.6, 0, 0.06, 3.0], [-2.6, 0, 0.06, 3.0]]) for (const y of [0.18, -0.18]) add(box(w + 0.04, 0.05, d + 0.04), eM, x, y, z, gp, { cast: false });
  add(new THREE.PlaneGeometry(2.6, 0.3), new THREE.MeshBasicMaterial({ map: P.tex(textT([["EARTH'S SURFACE", 130]], { bg: '#1e3a8a', fg: '#ffffff', border: false, w: 1536, h: 180 })) }), 0, 0, 1.52, gp, { cast: false });
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('120,210,255', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false })); gl.scale.set(7, 2.4, 1); gl.position.set(0, -0.6, 0); gp.add(gl);
}
// ---- CUTAWAY EARTH ----
const cutS = new THREE.Group(); cutS.position.set(...PL.CUT); world.add(cutS);
const cutG = new THREE.Group(); cutS.add(cutG); window.__cutG = cutG;
{ const R = PL.CR, eg = new THREE.Group(); eg.rotation.y = 2.62; cutG.add(eg);
  add(new THREE.SphereGeometry(R, 64, 32, 0, Math.PI * 1.5), toon({ map: P.tex(P2.earth()), roughness: 0.8 }), 0, 0, 0, eg, { cast: false });
  const [lc, lg] = cvs(1024, 1024); const ring = (r0, c0, c1) => { const gr = lg.createRadialGradient(512, 512, 0, 512, 512, r0 * 512); gr.addColorStop(0, c0); gr.addColorStop(1, c1); lg.fillStyle = gr; lg.beginPath(); lg.arc(512, 512, r0 * 512, 0, 7); lg.fill(); };
  ring(1.0, '#a8603a', '#7a4a2a'); ring(0.965, '#f08a3a', '#c8401e'); ring(0.55, '#ffd060', '#f0a030'); ring(0.36, '#fffbe8', '#ffe890');
  lg.strokeStyle = 'rgba(40,20,10,.55)'; lg.lineWidth = 5; for (const rr of [0.965, 0.55, 0.36]) { lg.beginPath(); lg.arc(512, 512, rr * 512, 0, 7); lg.stroke(); }
  const lm = new THREE.MeshBasicMaterial({ map: P.tex(lc), side: THREE.DoubleSide });
  const f1 = add(new THREE.CircleGeometry(R, 64, Math.PI / 2, Math.PI), lm, 0, 0, 0, eg, { cast: false });
  const f2 = add(new THREE.CircleGeometry(R, 64, Math.PI / 2, Math.PI), lm, 0, 0, 0, eg, { cast: false }); f2.rotation.y = -Math.PI / 2;
  const at = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('110,170,255', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45, fog: false })); at.scale.set(R * 2.7, R * 2.7, 1); cutG.add(at);
}
// ---- LAB: big globe in the classroom ----
{ const gg = new THREE.Group(); gg.position.set(-0.9, 0, -2.1); cls.add(gg);
  add(new THREE.CylinderGeometry(0.45, 0.55, 0.12, 24), MAT.woodD, 0, 0.06, 0, gg); add(new THREE.CylinderGeometry(0.05, 0.07, 0.95, 10), MAT.gold, 0, 0.55, 0, gg);
  const ax = new THREE.Group(); ax.position.set(0, 1.85, 0); ax.rotation.z = 0.41; gg.add(ax);
  const glb = add(new THREE.SphereGeometry(0.82, 48, 24), toon({ map: P.tex(P2.earth()), roughness: 0.5 }), 0, 0, 0, ax, { cast: false }); window.__bigGlobe = glb;
  const mer = add(new THREE.TorusGeometry(0.9, 0.025, 8, 60, Math.PI * 1.2), MAT.gold, 0, 0, 0, ax); mer.rotation.z = -Math.PI * 0.1;
}
// ---- EARTH SWARM: thousands of tiny people (instanced billboards) ----
{ const [ac, ag] = cvs(1024, 512), SK = ['#f8dcc0', '#e8b890', '#c98a5a', '#8a5a3a', '#6a4028', '#f2d0b0'], CL = ['#e8402a', '#f2c84a', '#3a8ad0', '#4f9a6a', '#e86a9a', '#8a5ad0', '#f08a3a', '#3ab0b0'];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const cx = i * 128 + 64, by = row * 256 + 250, col = CL[i], sk = SK[(i * 5 + row) % SK.length];
    ag.lineCap = 'round'; ag.lineJoin = 'round';
    const stroke = (pts, w, c) => { ag.beginPath(); pts.forEach(([x, y], k) => k ? ag.lineTo(x, y) : ag.moveTo(x, y)); ag.lineWidth = w + 6; ag.strokeStyle = '#141018'; ag.stroke(); ag.lineWidth = w; ag.strokeStyle = c; ag.stroke(); };
    stroke([[cx - 14, by - 10], [cx - 16, by - 70]], 14, '#2e3550'); stroke([[cx + 14, by - 10], [cx + 16, by - 70]], 14, '#2e3550');
    if (row === 1) { stroke([[cx - 24, by - 140], [cx - 46, by - 205]], 13, col); stroke([[cx + 24, by - 140], [cx + 46, by - 205]], 13, col); } else { stroke([[cx - 26, by - 140], [cx - 34, by - 80]], 13, col); stroke([[cx + 26, by - 140], [cx + 34, by - 80]], 13, col); }
    ag.fillStyle = col; ag.strokeStyle = '#141018'; ag.lineWidth = 5; ag.beginPath(); ag.ellipse(cx, by - 115, 32, 48, 0, 0, 7); ag.fill(); ag.stroke();
    ag.fillStyle = sk; ag.beginPath(); ag.arc(cx, by - 188, 30, 0, 7); ag.fill(); ag.stroke(); ag.fillStyle = ['#2b211c', '#7a4a2a', '#1a1418', '#c88a3a'][i % 4]; ag.beginPath(); ag.arc(cx, by - 196, 30, Math.PI * 1.05, Math.PI * 1.95); ag.fill();
    ag.fillStyle = '#141018'; ag.beginPath(); ag.arc(cx - 10, by - 188, 4.5, 0, 7); ag.arc(cx + 10, by - 188, 4.5, 0, 7); ag.fill(); if (row === 1) { ag.fillStyle = '#5a1e28'; ag.beginPath(); ag.arc(cx, by - 176, 8, 0, Math.PI); ag.fill(); } }
  const atlas = P.tex(ac); atlas.anisotropy = 4;
  // land sampling from the same Earth texture
  const ec = P2.earth(), ed = ec.getContext('2d').getImageData(0, 0, ec.width, ec.height).data, EW = ec.width, EH = ec.height;
  const isLand = (u, th) => { const x = Math.floor(u * EW) % EW, y = Math.min(EH - 1, Math.floor(th / Math.PI * EH)), p = (y * EW + x) * 4; return ed[p + 1] > ed[p + 2] + 10 && ed[p] < 235; };
  const dirOf = (u, th) => new THREE.Vector3(-Math.cos(u * 2 * Math.PI) * Math.sin(th), Math.cos(th), Math.sin(u * 2 * Math.PI) * Math.sin(th));
  // patch centre: the landiest spot between 15 and 45 deg N
  let best = null, bs = -1; for (let j = 0; j < 40; j++) for (let i = 0; i < 80; i++) { const th = (0.25 + 0.17 * j / 40) * Math.PI, u = i / 80; let sc = 0; for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) sc += isLand(u + a * 0.006, th + b * 0.012) ? 1 : 0; if (sc > bs) { bs = sc; best = [u, th]; } }
  const p0 = dirOf(best[0], best[1]).normalize();
  const pos = [], cell = [], ph = [], r = P.rng(77), ER_ = PL.ER;
  let n = 0; while (n < 13000) { const u = r(), th = Math.acos(1 - 2 * r()); if (!isLand(u, th)) continue; const d = dirOf(u, th); pos.push(d.x * ER_, d.y * ER_, d.z * ER_); cell.push(Math.floor(r() * 8)); ph.push(r()); n++; }
  // dense patch around p0 (the zoom target)
  const t1 = new THREE.Vector3(0, 1, 0).cross(p0).normalize(), t2 = p0.clone().cross(t1).normalize();
  for (let i = 0; i < 6000; i++) { const a = r() * Math.PI * 2, rr = Math.min(3.0, Math.sqrt(-Math.log(1 - r() * 0.999)) * 1.25), d = p0.clone().addScaledVector(t1, Math.cos(a) * rr / ER_).addScaledVector(t2, Math.sin(a) * rr / ER_).normalize(); pos.push(d.x * ER_, d.y * ER_, d.z * ER_); cell.push(Math.floor(r() * 8)); ph.push(r()); }
  const base = new THREE.PlaneGeometry(0.5, 1); base.translate(0, 0.5, 0);
  const ig = new THREE.InstancedBufferGeometry(); ig.index = base.index; ig.setAttribute('position', base.attributes.position); ig.setAttribute('uv', base.attributes.uv);
  ig.setAttribute('aPos', new THREE.InstancedBufferAttribute(new Float32Array(pos), 3)); ig.setAttribute('aCell', new THREE.InstancedBufferAttribute(new Float32Array(cell), 1)); ig.setAttribute('aPh', new THREE.InstancedBufferAttribute(new Float32Array(ph), 1));
  ig.instanceCount = pos.length / 3;
  const U = { map: { value: atlas }, uT: { value: 0 }, uHop: { value: 0 }, uAir: { value: 0 }, uSz: { value: 0.09 }, uPose: { value: 0 }, uSun: { value: new THREE.Vector3(1, 0, 0) }, uFloat: { value: 0 } };
  const sm = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide,
    vertexShader: `attribute vec3 aPos; attribute float aCell; attribute float aPh; uniform float uT, uHop, uAir, uSz, uPose, uFloat; uniform vec3 uSun; varying vec2 vUv; varying float vL; varying float vDist;
      void main(){ vec3 n = normalize(aPos); float a = abs(sin(uT*0.28 + aPh*6.283)); float air = uAir*(0.75 + 0.5*fract(aPh*13.7)) + uHop*a + uFloat*0.04*sin(uT*0.08 + aPh*20.);
        vec4 wc = modelMatrix*vec4(aPos + n*air, 1.); vec3 wn = normalize(mat3(modelMatrix)*n); vec4 vc = viewMatrix*wc; vec3 vn = mat3(viewMatrix)*wn;
        vec2 up = vn.xy; float l = length(up); up = l > 1e-3 ? up/l : vec2(0.,1.); vec2 rt = vec2(up.y, -up.x);
        float roll = uFloat*0.5*sin(uT*0.06 + aPh*31.); vec2 up2 = up*cos(roll) + rt*sin(roll), rt2 = vec2(up2.y, -up2.x);
        vc.xy += rt2*position.x*uSz + up2*position.y*uSz;
        float row = uPose > 1.5 ? step(0.3, a) : uPose; vUv = vec2((mod(aCell, 8.) + uv.x)/8., (1. - row)*0.5 + uv.y*0.5);
        vDist = -vc.z; vL = dot(wn, normalize(uSun)); gl_Position = projectionMatrix*vc; }`,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vL; varying float vDist; void main(){ vec4 c = texture2D(map, vUv); if (c.a < .5) discard; vec3 cc = mix(c.rgb, c.rgb*1.25 + 0.05, smoothstep(4., 18., vDist)); gl_FragColor = vec4(cc*(0.28 + 0.8*smoothstep(-0.25, 0.35, vL)), 1.); }` });
  const swm = new THREE.Mesh(ig, sm); swm.frustumCulled = false; swm.userData.ndSkip = true; swm.castShadow = false; earthG.add(swm);
  // city-light pins (highlight shot)
  const pins = []; for (let i = 0; i < 26; i++) { let u, th; do { u = r(); th = Math.acos(1 - 2 * r()); } while (!isLand(u, th)); const d = dirOf(u, th).multiplyScalar(ER_ * 1.01);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, color: '#ffe8a0' })); sp.position.copy(d); sp.scale.setScalar(1.1); earthG.add(sp); pins.push(sp); }
  window.__swarm = { mesh: swm, U, p0, pins };
}
for (const m of crowdRows) if (!m.userData.T) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.userData.T = CT.map((t) => { const c = t.clone(); c.repeat.set(rep, 1); c.offset.x = off; c.needsUpdate = true; return c; }); m.material.map = m.userData.T[0]; }
