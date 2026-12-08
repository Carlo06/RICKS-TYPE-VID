// ================= v4 extras: beer-mug pile gag, top-down meadow diagram =================
const mugGeo = { body: new THREE.CylinderGeometry(0.13, 0.12, 0.27, 14), foam: new THREE.CylinderGeometry(0.14, 0.14, 0.07, 14), handle: new THREE.TorusGeometry(0.075, 0.024, 6, 12, Math.PI) };
const mugMat = { body: new THREE.MeshStandardMaterial({ color: '#f2b02a', roughness: 0.25, metalness: 0.05, emissive: '#6a3a00', emissiveIntensity: 0.25 }), foam: toon({ color: '#fbf6ea' }), handle: new THREE.MeshStandardMaterial({ color: '#e8eef2', roughness: 0.2 }) };
const mugPile = (parent, cx, cz, rows = 8) => { const P_ = []; for (let r = 0; r < rows; r++) for (let i = 0; i < rows - r; i++) P_.push([cx + (i - (rows - r - 1) / 2) * 0.31 + (r % 2 ? 0.02 : -0.02), 0.135 + r * 0.3, cz + ((i * 7 + r * 3) % 5 - 2) * 0.015]);
  const n = P_.length, ms = {}; const d = new THREE.Object3D();
  for (const k of ['body', 'foam', 'handle']) { const m = new THREE.InstancedMesh(mugGeo[k], mugMat[k], n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false;
    P_.forEach((p, i) => { d.position.set(p[0] + (k === 'handle' ? 0.13 : 0), p[1] + (k === 'foam' ? 0.16 : 0), p[2]); d.rotation.set(0, 0, k === 'handle' ? -Math.PI / 2 : 0); d.updateMatrix(); m.setMatrixAt(i, d.matrix); });
    m.count = 0; parent.add(m); ms[k] = m; }
  return { max: n, set: (c) => { for (const k in ms) ms[k].count = Math.max(0, Math.min(n, c)); } }; };
window.__mugs = mugPile(meadow, -17.95, 10.3);
// top-down diagram: a paper map of the Theresienwiese on a wooden table
const diag = new THREE.Group(); diag.position.set(...PL.DIAG); world.add(diag);
{ const tb = add(new THREE.PlaneGeometry(40, 40), toon({ map: texR(P.planks(3, 0), 8, 8), color: '#9a6a44' }), 0, 0, 0, diag, { cast: false }); tb.rotation.x = -Math.PI / 2;
  window.__map = dynBoard(9, 13, 900, 1300, diag, 0, 0.03, 0, 0); window.__map.mesh.rotation.set(-Math.PI / 2, 0, 0); window.__map.mesh.receiveShadow = true;
  const sd = new THREE.Group(); sd.position.set(5.6, 0, -3.8); diag.add(sd); sd.scale.setScalar(4.5);
  add(mugGeo.body, mugMat.body, 0, 0.135, 0, sd); add(mugGeo.foam, mugMat.foam, 0, 0.295, 0, sd); const h = add(mugGeo.handle, mugMat.handle, 0.13, 0.135, 0, sd); h.rotation.z = -Math.PI / 2;
  const pen = add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 8), toon({ color: '#c0453a' }), -5.4, 0.08, 4.6, diag); pen.rotation.set(Math.PI / 2, 0, 0.6); }
// map drawing: stages pop in over time (t = frames since start). Facts: 1810 horse race, 1811 agricultural show, 1818 first carousel, 1896 big brewery beer tents.
const drawMap = (g, w, h, S) => { const k = (t0) => Math.max(0, Math.min(1, (S.t - t0) / 7)), pop = (t0) => { const x = k(t0); return x <= 0 ? 0 : x < 1 ? x + 0.35 * Math.sin(x * Math.PI) : 1; };
  g.fillStyle = '#efe2c2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a3a'; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#3a2a18'; g.font = 'bold 64px Georgia, serif'; g.fillText('THERESIENWIESE', w / 2, 92);
  g.fillStyle = '#a8c070'; g.beginPath(); g.ellipse(w / 2, 640, 380, 470, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#6a8a40'; g.stroke();
  const item = (t0, fn) => { const s = pop(t0); if (s <= 0) return; g.save(); g.globalAlpha = Math.min(1, k(t0) * 2); fn(s); g.restore(); };
  const label = (txt, yr, x, y, col) => { g.font = 'bold 40px Georgia, serif'; const wd = g.measureText(txt).width + 120; g.fillStyle = '#fbf4e2'; g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); g.roundRect(x - wd / 2, y - 34, wd, 68, 12); g.fill(); g.stroke(); g.fillStyle = col; g.fillText(yr + '  ' + txt, x, y + 2); };
  // 1810: oval race track + royal tent
  item(S.a, (s) => { g.strokeStyle = '#8a5a2a'; g.lineWidth = 34 * s; g.beginPath(); g.ellipse(w / 2, 640, 300, 390, 0, 0, 7); g.stroke(); g.strokeStyle = '#f4f2ec'; g.lineWidth = 4; g.setLineDash([14, 12]); g.beginPath(); g.ellipse(w / 2, 640, 300, 390, 0, 0, 7); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#2e7ed0'; g.beginPath(); g.moveTo(w / 2 - 60, 285); g.lineTo(w / 2, 245); g.lineTo(w / 2 + 60, 285); g.closePath(); g.fill(); g.fillRect(w / 2 - 50, 285, 100, 30);
    for (const [hx, hy] of [[w / 2 + 300, 600], [w / 2 + 290, 700]]) { g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(hx, hy, 16, 30, 0, 0, 7); g.fill(); } });
  // 1811: farm show stalls + pens inside the oval
  item(S.b, (s) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = w / 2 - 150 + i * 100, y = 470 + r * 90, sz = 60 * s; g.fillStyle = r ? '#c9a040' : '#7a5a34'; g.fillRect(x - sz / 2, y - sz / 3, sz, sz * 0.66); g.strokeStyle = '#3a2a18'; g.lineWidth = 3; g.strokeRect(x - sz / 2, y - sz / 3, sz, sz * 0.66); }
    g.fillStyle = '#ffffff'; for (const [cx_, cy_] of [[w / 2 - 110, 650], [w / 2 + 110, 650]]) { g.beginPath(); g.ellipse(cx_, cy_, 26 * s, 16 * s, 0, 0, 7); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.arc(cx_ - 6, cy_ - 3, 7 * s, 0, 7); g.fill(); g.fillStyle = '#ffffff'; } });
  // 1818: first carousel
  item(S.c, (s) => { const x = w / 2, y = 760; g.fillStyle = '#d0303a'; g.beginPath(); g.arc(x, y, 52 * s, 0, 7); g.fill(); g.strokeStyle = '#f2c84a'; g.lineWidth = 6; for (let a = 0; a < 8; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * 0.785 + S.t * 0.08) * 52 * s, y + Math.sin(a * 0.785 + S.t * 0.08) * 52 * s); g.stroke(); } });
  // 1896: big brewery beer tents + big wheel
  item(S.d, (s) => { for (const [x, y, ww, hh] of [[w / 2 - 230, 960, 190, 130], [w / 2 + 10, 1000, 210, 140], [w / 2 + 250, 930, 170, 150], [w / 2 - 260, 780, 150, 120]]) { const W2 = ww * s, H2 = hh * s;
      g.save(); g.beginPath(); g.rect(x - W2 / 2, y - H2 / 2, W2, H2); g.clip(); for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#f6f6f6' : '#2e7ed0'; g.fillRect(x - W2 / 2 + i * W2 / 12, y - H2 / 2, W2 / 12 + 1, H2); } g.restore(); g.strokeStyle = '#1a2a4a'; g.lineWidth = 5; g.strokeRect(x - W2 / 2, y - H2 / 2, W2, H2); }
    const x = w / 2 + 270, y = 760; g.strokeStyle = '#3a3a5a'; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 60 * s, 0, 7); g.stroke(); for (let a = 0; a < 10; a++) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a * 0.628) * 60 * s, y + Math.sin(a * 0.628) * 60 * s); g.stroke(); } });
  // legend labels
  item(S.a, () => label('Horse race', '1810', w / 2, 1150, '#8a5a2a'));
  if (S.t >= S.b) { g.fillStyle = '#efe2c2'; g.fillRect(40, 1110, w - 80, 90); item(S.b, () => label('Farm show', '1811', w / 2, 1150, '#5a7a2a')); }
  if (S.t >= S.c) { g.fillStyle = '#efe2c2'; g.fillRect(40, 1110, w - 80, 90); item(S.c, () => label('First carousel', '1818', w / 2, 1150, '#d0303a')); }
  if (S.t >= S.d) { g.fillStyle = '#efe2c2'; g.fillRect(40, 1110, w - 80, 90); item(S.d, () => label('Big beer tents', '1896', w / 2, 1150, '#2e5ea8')); }
  // timeline
  const yrs = [[1810, S.a], [1811, S.b], [1818, S.c], [1896, S.d]]; g.strokeStyle = '#3a2a18'; g.lineWidth = 6; g.beginPath(); g.moveTo(110, 1235); g.lineTo(w - 110, 1235); g.stroke();
  yrs.forEach(([y, t0], i) => { const x = 110 + i * (w - 220) / 3, on = S.t >= t0; g.fillStyle = on ? '#d0303a' : '#bba888'; g.beginPath(); g.arc(x, 1235, on ? 16 : 10, 0, 7); g.fill(); g.font = 'bold 30px Georgia, serif'; g.fillStyle = on ? '#3a2a18' : '#9a8a70'; g.fillText(String(y), x, 1200); }); };
