// ================= HEAT: living-room front door + street outside, closing curtains, wall AC, ceiling fan, thermostat, clock, glass, power cut =================
const G7 = {}; window.G7 = G7;
const add7 = (geo, mat, x, y, z, parent) => add(geo, mat, x, y, z, parent, { cast: false });
{ const liv = G5.liv; let wallM = null;
  // back wall left segment (x -4..-0.6) -> rebuilt with a door opening x[-3.55,-2.45], y[0,2.15]
  for (const m of liv.children) if (m.isMesh && Math.abs(m.position.x + 2.3) < 0.01 && Math.abs(m.position.z + 3.1) < 0.01 && Math.abs(m.position.y - 1.45) < 0.01) { m.visible = false; wallM = m.material; }
  const bw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, 0.2), wallM, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, liv);
  bw(-4, -3.55, 0, 2.9); bw(-2.45, -0.6, 0, 2.9); bw(-3.55, -2.45, 2.15, 2.9);
  const trim = toon({ color: '#f6f2ea' }); for (const [w, h, x, y] of [[0.1, 2.2, -3.6, 1.1], [0.1, 2.2, -2.4, 1.1], [1.3, 0.1, -3.0, 2.2]]) add(box(w, h, 0.28), trim, x, y, -3.05, liv);
  add7(box(1.1, 0.03, 0.2), toon({ color: '#8a8682' }), -3.0, 0.015, -3.1, liv);
  // door: hinge at x -3.55 (inner face z -3.0), swings into the room (+z)
  const dg = grpAt(liv, -3.55, 0, -2.99); G7.fdoor = dg; const dm = toon({ color: '#2e5ea8' });
  add(box(1.1, 2.14, 0.06), dm, 0.55, 1.07, 0, dg); for (const [y, h] of [[1.55, 0.7], [0.6, 0.75]]) add7(box(0.78, h, 0.02), toon({ color: '#3a6ab4' }), 0.55, y, 0.035, dg);
  add7(new THREE.SphereGeometry(0.04, 10, 8), toon({ color: '#d8b048', metalness: 0.6, roughness: 0.3 }), 0.95, 1.05, 0.06, dg);
  G7.doorGlow = (() => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,190,110', 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); sp.scale.set(3.2, 3.6, 1); sp.position.set(-3.0, 1.1, -3.6); liv.add(sp); return sp; })();
  // picture frame moves right of the door; wall clock on the left wall
  G5.frames[0].position.set(-1.55, 2.2, -2.98); G5.frames[0].scale.set(0.8, 0.8, 1);
  { const ck = grpAt(liv, -3.88, 1.95, -0.6, Math.PI / 2); add(cyl(0.26, 0.26, 0.05, 32), toon({ color: '#2b2d33' }), 0, 0, 0, ck).rotation.x = Math.PI / 2;
    const [c, g] = cvs(256, 256); g.fillStyle = '#fbf8f0'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.fillStyle = '#2b2d33'; g.font = '900 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.fillText(String(i), 128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); }
    add7(new THREE.CircleGeometry(0.23, 32), toon({ map: P.tex(c), emissive: '#2a2620' }), 0, 0, 0.03, ck);
    G7.hands = [0.11, 0.17].map((L, i) => { const h = grpAt(ck, 0, 0, 0.04 + i * 0.005); add7(box(0.018 + i * 0.008, L, 0.006), toon({ color: '#1a1418' }), 0, L / 2, 0, h); return h; }); }
  // thermostat (left of the window)
  { const th = grpAt(liv, -1.55, 1.35, -2.99); add(box(0.36, 0.46, 0.04), toon({ color: '#f4f2ec', roughness: 0.4 }), 0, 0, 0.02, th);
    G7.thermo = dynBoard(0.28, 0.2, 280, 200, th, 0, 0.05, 0.045, 0, 'basic'); add7(new THREE.CircleGeometry(0.035, 16), toon({ color: '#c8ccd0' }), 0, -0.14, 0.045, th); }
  // wall AC (back wall, right segment)
  { const a = grpAt(liv, 3.1, 2.42, -2.84); G7.ac = a; add(box(1.2, 0.38, 0.28), toon({ color: '#f6f6f2', roughness: 0.4 }), 0, 0, 0, a); add7(box(1.1, 0.05, 0.02), toon({ color: '#c8ccd0' }), 0, 0.09, 0.145, a);
    const flap = grpAt(a, 0, -0.15, 0.13); G7.acFlap = flap; add7(box(1.08, 0.03, 0.11), toon({ color: '#dfe2e4' }), 0, 0, 0.05, flap);
    G7.acLed = add7(new THREE.SphereGeometry(0.022, 8, 6), new THREE.MeshBasicMaterial({ color: '#3aff6a' }), 0.5, 0.1, 0.145, a);
    G7.acDisp = dynBoard(0.26, 0.1, 200, 76, a, 0.3, 0.0, 0.142, 0, 'basic');
    G7.acAir = [0, 1, 2, 3].map((k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('210,235,255', 1)), transparent: true, depthWrite: false, opacity: 0, fog: false })); s.scale.setScalar(0.4); a.add(s); return s; }); }
  // ceiling fan over the rug
  { const cf = grpAt(liv, 0.4, 0, 0.0); const wd = toon({ color: '#7a5434' }), mt = toon({ color: '#e8e4dc', metalness: 0.3, roughness: 0.4 });
    add(cyl(0.02, 0.02, 0.34, 8), mt, 0, 2.72, 0, cf); add(cyl(0.12, 0.16, 0.16, 20), mt, 0, 2.5, 0, cf); add(cyl(0.1, 0.06, 0.1, 16), mt, 0, 2.38, 0, cf);
    const bl = grpAt(cf, 0, 2.46, 0); G7.cfan = bl; for (let k = 0; k < 5; k++) { const b = grpAt(bl, 0, 0, 0, k * Math.PI * 2 / 5); add(box(0.7, 0.016, 0.15), wd, 0.5, 0, 0, b).rotation.x = 0.12; add(box(0.16, 0.03, 0.05), mt, 0.15, 0, 0, b); } }
  // glass of water on the lamp table
  { const gl = grpAt(liv, -1.74, 0.55, -1.6); G7.glass = gl; add7(new THREE.CylinderGeometry(0.048, 0.04, 0.14, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide }), 0, 0.07, 0, gl);
    add7(cyl(0.043, 0.038, 0.1, 16), new THREE.MeshStandardMaterial({ color: '#7ac0f0', transparent: true, opacity: 0.7, roughness: 0.1 }), 0, 0.052, 0, gl); }
  // outside the front door: no fence, a street with kerbs, more houses across the road
  const og = liv.children.find((o) => o.isGroup && Math.abs(o.position.z + 3.2) < 0.01 && Math.abs(o.position.x) < 0.01);
  og.traverse((o) => { if (o.isMesh && o.material === FENCEB) o.visible = false; });
  const road = add7(new THREE.PlaneGeometry(90, 8), toon({ map: texR(P.dirt(3), 18, 2), color: '#6a6660' }), 0, 0.01, -15, og); road.rotation.x = -Math.PI / 2;
  for (const z of [-10.6, -19.4]) add(box(90, 0.16, 1.6), toon({ map: texR(P.plaster(5, 22), 18, 1), color: '#cfc6b4' }), 0, 0.08, z, og);
  for (let x = -40; x <= 40; x += 6) add7(box(2.2, 0.012, 0.16), new THREE.MeshBasicMaterial({ color: '#f2d24a' }), x, 0.02, -15, og);
  house(og, -9, -25, -1, { seed: 12, hue: 30, sat: 34, lig: 74, door: '#3a6a4a', garage: false, tree: false, porch: false }).rotation.y = 0;
  house(og, 16, -25, -1, { seed: 14, hue: 12, sat: 30, lig: 70, door: '#e8a93a', garage: false, tree: false, porch: true }).rotation.y = 0;
}
// hero house (suburb): dark doorway behind the front door so it reads as an opening
add7(box(0.02, 2.08, 0.98), new THREE.MeshBasicMaterial({ color: '#1a120c' }), 11.43, 1.35, 1.1, G4.sub);

// ---------- per-frame ----------
const thermoDraw = (T) => (g, w, h) => { g.fillStyle = '#0c1014'; g.fillRect(0, 0, w, h); const c = T >= 42 ? '#ff3a1e' : T >= 36 ? '#ff8a1e' : '#5ad0ff'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 16;
  g.textAlign = 'center'; g.font = '900 100px Arial Black, Arial'; g.fillText(T + '°', w / 2, 128); g.shadowBlur = 0; g.font = '700 30px Arial'; g.fillStyle = '#9aa4ae'; g.fillText('INDOOR', w / 2, 180); };
window.__ws7 = (Wd, f, L) => {
  G7.fdoor.rotation.y = -1.55 * (Wd.fdoor || 0); G7.doorGlow.material.opacity = 1.4 * (Wd.fdoor || 0) * (Wd.doorGlow ?? 1);
  // curtains: 0 open .. 1 closed (meet over the window), glow from behind
  const ck = Wd.curt ?? 0; G5.curt[0].position.x = -1.0 + 1.12 * ck; G5.curt[1].position.x = 2.6 - 1.12 * ck; for (const c of G5.curt) { c.scale.x = 1 + 1.05 * ck; c.material.emissive.set('#ff6a18').multiplyScalar(0.55 * (Wd.curtGlow ?? ck)); }
  const on = Wd.power !== false;
  G7.acLed.material.color.set(on ? '#3aff6a' : '#0e1a12'); G7.acFlap.rotation.x = on ? 0.35 + 0.05 * Math.sin(f * 0.2) : 0.02;
  const txt = on ? (Wd.acTxt || '18°') : ''; setBoard(G7.acDisp, 'a' + txt, (g, w, h) => { g.fillStyle = '#0a0c0e'; g.fillRect(0, 0, w, h); g.fillStyle = '#5ad0ff'; g.font = '900 56px Arial'; g.textAlign = 'center'; g.fillText(txt, w / 2, 58); });
  G7.acAir.forEach((s, k) => { const p = ((f * 0.04 + k / 4) % 1); s.position.set(-0.4 + 0.27 * k, -0.2 - p * 0.5, 0.25 + p * 0.5); s.material.opacity = on && Wd.acAir ? 0.35 * (1 - p) : 0; s.scale.setScalar(0.25 + p * 0.5); });
  G7.cfan.rotation.y = -(Wd.cfanAng ?? f * 0.5);
  if (G6.blades) G6.blades.rotation.z = -(Wd.sfanAng ?? f * 0.9); if (G6.fanHead) G6.fanHead.rotation.y = -0.85 + 0.25 * Math.sin((Wd.sfanOsc ?? f) * 0.05);
  G5.lamp.traverse((o) => { if (o.isSprite) o.visible = on; else if (o.isMesh && o.material.emissive && o.material.userData.em0 === undefined) o.material.userData.em0 = o.material.emissive.getHex(); if (o.isMesh && o.material.userData.em0 !== undefined) o.material.emissive.setHex(on ? o.material.userData.em0 : 0); });
  setBoard(G7.thermo, 't' + (Wd.inTemp ?? 34), thermoDraw(Wd.inTemp ?? 34));
  const hr = 12 + (Wd.clock ?? 0); G7.hands[0].rotation.z = -(hr % 12) / 12 * Math.PI * 2; G7.hands[1].rotation.z = -((Wd.clock ?? 0) % 1) * Math.PI * 2;
  G7.glass.visible = Wd.glass !== false;
};
