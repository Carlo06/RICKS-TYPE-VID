// ================= GRAVITY SETS: apartment, hallway, office tower, street cars/bikes/junk, coast + ocean, underwater =================
const G3 = {};
// ---- generic floating props: rest pose, drift velocity (per second of weightlessness), spin, landed (wreck) pose ----
const props = []; window.__props = props;
const prop = (mesh, grp, o = {}) => { const r = mesh.rotation; props.push({ m: mesh, grp, p0: mesh.position.clone(), r0: [r.x, r.y, r.z], v: o.v || [0, 0.15, 0], w: o.w || [0.2, 0.3, 0.1],
  wk: o.wk || null, top: o.top ?? 2.55, keepRest: !!o.keep, heavy: !!o.heavy }); return mesh; };
const sm = (col, ex = {}) => toon({ color: col, ...ex });
const cyl = (r0, r1, h, n = 20) => new THREE.CylinderGeometry(r0, r1, h, n);
const grpAt = (parent, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
const woodT = (seed, hue = 30, l = 52) => { const [c, g] = cvs(512, 512), r = P.rng(seed); g.fillStyle = `hsl(${hue},40%,${l}%)`; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 90; k++) { g.strokeStyle = `hsla(${hue - 4},42%,${l - 10 - r() * 10}%,.35)`; g.lineWidth = 1 + r() * 2.5; const y = r() * 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + r() * 14 - 7, 340, y + r() * 14 - 7, 512, y + r() * 10 - 5); g.stroke(); } return c; };
const floorT = (seed) => { const [c, g] = cvs(512, 512), r = P.rng(seed); for (let i = 0; i < 8; i++) { const L = 58 + r() * 8; g.fillStyle = `hsl(32,38%,${L}%)`; g.fillRect(0, i * 64, 512, 64);
    for (let k = 0; k < 12; k++) { g.strokeStyle = `hsla(30,40%,${L - 12}%,.3)`; g.lineWidth = 1.5; const x = r() * 512; g.beginPath(); g.moveTo(x, i * 64 + 4); g.lineTo(x + 60, i * 64 + 60); g.stroke(); }
    g.fillStyle = 'rgba(60,36,20,.55)'; g.fillRect(0, i * 64, 512, 3); g.fillRect(((i * 197) % 512), i * 64, 3, 64); } return c; };
const tileT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#f4f2ee'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#d8d4cc'; for (let i = 0; i <= 4; i++) { g.fillRect(i * 64 - 2, 0, 4, 256); g.fillRect(0, i * 32 - 2, 256, 4); } return c; };
const ballT = () => { const [c, g] = cvs(512, 256); g.fillStyle = '#e8762a'; g.fillRect(0, 0, 512, 256); g.strokeStyle = '#2a1a10'; g.lineWidth = 7;
  for (const x of [128, 384]) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); } g.beginPath(); g.moveTo(0, 128); g.lineTo(512, 128); g.stroke();
  g.beginPath(); g.ellipse(0, 128, 90, 128, 0, -1.6, 1.6); g.stroke(); g.beginPath(); g.ellipse(512, 128, 90, 128, 0, 1.6, 4.7); g.stroke(); g.beginPath(); g.ellipse(256, 128, 90, 128, 0, 0, 7); g.stroke(); return c; };
const glassM = (col = '#bfe0f4', op = 0.22) => { const m = new THREE.MeshStandardMaterial({ color: col, roughness: 0.05, metalness: 0.3, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide }); return m; };
const markGlass = (m) => { m.userData.ndSkip = true; m.renderOrder = 6; m.castShadow = false; return m; };

// ================= APARTMENT =================
const apt = new THREE.Group(); apt.position.set(...PL.APT); world.add(apt); G3.apt = apt;
{ const WALL = sm('#f1ebe2'), WALL2 = sm('#e6eef2'), CEIL = sm('#fbfaf7'), CAB = sm('#4f7a8a'), CABL = sm('#f4f1ea'), TOP = toon({ map: P.tex(P.marble(10)), color: '#f2efe8', roughness: 0.4 }), STEEL = toon({ color: '#c8ccd2', roughness: 0.35, metalness: 0.5 });
  const fl = add(new THREE.PlaneGeometry(10, 9.4), toon({ map: texR(floorT(3), 4, 4), roughness: 0.6 }), 0, 0, -1.3, apt, { cast: false }); fl.rotation.x = -Math.PI / 2;
  // back wall with a big window opening (x -0.8..3.8, y 0.75..2.45)
  add(box(4.2, 2.8, 0.2), WALL, -2.9, 1.4, -6.1, apt); add(box(1.2, 2.8, 0.2), WALL, 4.4, 1.4, -6.1, apt); add(box(4.6, 0.75, 0.2), WALL, 1.5, 0.375, -6.1, apt); add(box(4.6, 0.35, 0.2), WALL, 1.5, 2.625, -6.1, apt);
  for (const x of [-0.8, 1.5, 3.8]) add(box(0.08, 1.7, 0.16), sm('#2b2f36'), x, 1.6, -6.02, apt); add(box(4.68, 0.08, 0.16), sm('#2b2f36'), 1.5, 0.75, -6.02, apt); add(box(4.68, 0.08, 0.16), sm('#2b2f36'), 1.5, 2.45, -6.02, apt);
  markGlass(add(new THREE.PlaneGeometry(4.6, 1.7), glassM('#dff0ff', 0.08), 1.5, 1.6, -6.05, apt, { cast: false }));
  // view outside: towers in morning light
  const out = grpAt(apt, 0, -14, -40); for (let k = 0; k < 9; k++) { const h = 30 + ((k * 37) % 23), x = -26 + k * 7.5; add(box(6, h, 6), toon({ map: P.tex(facadeT(140 + k, ['#e8d4b8', '#c8d8e8', '#f0c8b0', '#d8e8d0'][k % 4], '#7a98b8', Math.round(h / 3.4), 3, false)) }), x, h / 2, -(k % 3) * 9, out); }
  add(box(2, 2.8, 9.6), WALL2, -6.1, 1.4, -1.3, apt); // left wall
  add(box(0.2, 2.8, 4.6), WALL2, 5.1, 1.4, -3.9, apt); add(box(0.2, 2.8, 3.4), WALL2, 5.1, 1.4, 1.7, apt); add(box(0.2, 0.7, 1.4), WALL2, 5.1, 2.45, -0.9, apt); // right wall + door opening
  add(box(0.08, 2.1, 1.4), sm('#8a6a4a'), 5.25, 1.05, -0.9, apt);
  add(box(10.4, 0.2, 9.6), toon({ color: '#fbfaf7', emissive: '#a8a094' }), 0, 2.9, -1.3, apt, { cast: true });
  add(box(10, 0.12, 0.04), sm('#d8d0c4'), 0, 0.06, -5.98, apt, { cast: false });
  // pendant lamps
  for (const [x, z] of [[-2.3, -3.2], [0.9, -2.6]]) { add(cyl(0.008, 0.008, 0.7, 4), sm('#222'), x, 2.45, z, apt, { cast: false }); add(new THREE.ConeGeometry(0.22, 0.2, 20, 1, true), sm('#2b2f36', { side: THREE.DoubleSide }), x, 2.05, z, apt, { cast: false }); add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4d8' }), x, 1.98, z, apt, { cast: false }); }
  // kitchen run along the back wall (x -4.95..-1.1)
  add(box(3.85, 0.88, 0.65), CAB, -3.02, 0.44, -5.65, apt); add(box(3.95, 0.05, 0.7), TOP, -3.02, 0.905, -5.63, apt);
  for (let i = 0; i < 6; i++) add(box(0.6, 0.78, 0.02), sm('#5a8798'), -4.62 + i * 0.64, 0.45, -5.31, apt, { cast: false });
  add(box(3.0, 0.7, 0.36), CABL, -3.45, 1.95, -5.82, apt); add(tileT ? box(3.85, 0.65, 0.02) : null, toon({ map: texR(tileT(), 4, 1) }), -3.02, 1.27, -5.99, apt, { cast: false });
  const fridge = add(box(0.8, 2.05, 0.7), STEEL, -4.55, 1.025, -5.62, apt); add(box(0.04, 0.5, 0.04), sm('#888'), -4.22, 1.35, -5.26, apt);
  add(box(0.7, 0.03, 0.5), sm('#1e1e22'), -2.4, 0.93, -5.62, apt, { cast: false }); // stove
  add(box(0.5, 0.06, 0.38), STEEL, -1.55, 0.92, -5.62, apt, { cast: false }); // sink
  // island
  add(box(1.9, 0.88, 0.8), sm('#e9e2d6'), -2.4, 0.44, -3.2, apt); add(box(2.0, 0.05, 0.9), TOP, -2.4, 0.905, -3.2, apt);
  // stools
  for (const x of [-3.0, -1.2]) { const s_ = grpAt(apt, x, 0, -2.55); add(cyl(0.19, 0.17, 0.09), sm('#c8553d'), 0, 0.69, 0, s_); add(cyl(0.025, 0.025, 0.66, 6), STEEL, 0, 0.34, 0, s_); add(cyl(0.14, 0.15, 0.02), STEEL, 0, 0.01, 0, s_);
    prop(s_, 'apt', { heavy: true, v: [x < -2 ? -0.06 : 0.0, 0.2, x < -2 ? 0.08 : 0.0], w: [0.15, 0.35, 0.1], wk: [x + 0.3, 0.2, -2.2, 0, 0.6, 1.5], top: 1.9 }); }
  // breakfast props on the island (scene 1): bowl, mug, toast plate, juice
  const ib = (m, v, w, wk) => prop(m, 'apt', { v, w, wk });
  ib(add(new THREE.SphereGeometry(0.11, 18, 10, 0, 7, Math.PI / 2, Math.PI / 2), sm('#e8402a', { side: THREE.DoubleSide }), -2.1, 1.04, -3.05, apt), [0.02, 0.16, 0.05], [0.3, 0.2, 0.4], [-1.5, 0.02, -2.2, 1.4, 0, 0.3]);
  ib(add(cyl(0.05, 0.045, 0.11), sm('#3a8ad0'), -2.7, 0.985, -3.1, apt), [-0.03, 0.2, 0.04], [0.5, 0.3, 0.2], [-2.9, 0.05, -2.0, 1.57, 0, 0]);
  ib(add(cyl(0.035, 0.035, 0.2), toon({ color: '#ffb030', transparent: true, opacity: 0.85 }), -1.8, 1.03, -3.35, apt), [0.04, 0.22, 0], [0.4, 0, 0.5], [-1.2, 0.04, -3.6, 1.57, 0.5, 0]);
  // ---- dining table + chairs (wooden) ----
  const tw = toon({ map: P.tex(woodT(7)), roughness: 0.55 }), tt = add(box(1.6, 0.06, 0.95), tw, 0.9, 0.75, -2.6, apt); for (const [dx, dz] of [[-0.72, -0.4], [0.72, -0.4], [-0.72, 0.4], [0.72, 0.4]]) add(box(0.06, 0.72, 0.06), tw, 0.9 + dx, 0.36, -2.6 + dz, apt);
  const chair = (x, z, ry, name, v, w, wk) => { const g = grpAt(apt, x, 0, z, ry); add(box(0.46, 0.05, 0.44), tw, 0, 0.46, 0, g); for (const [dx, dz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) add(box(0.04, 0.46, 0.04), tw, dx, 0.23, dz, g);
    add(box(0.46, 0.5, 0.04), tw, 0, 0.74, -0.2, g); prop(g, 'apt', { v, w, wk, top: 1.9, heavy: true }); G3[name] = g; return g; };
  chair(0.9, -3.4, 0, 'chairHero', [0.05, 0.11, -0.05], [0.12, 0.25, 0.18], [1.3, 0.22, -3.9, -1.45, 0.3, 0]);
  chair(0.9, -1.8, Math.PI, 'chairNear', [-0.12, 0.16, 0.12], [0.12, 0.2, 0.1], [-0.3, 0.22, -1.2, 1.45, 1.2, 0]);
  chair(-0.1, -2.6, Math.PI / 2, 'chairSide', [-0.15, 0.13, -0.05], [0.2, 0.4, 0.3], [-0.6, 0.25, -2.4, 0, 2.2, 1.5]);
  // table settings: plate + toast, coffee cup (separate liquid), cereal bowl, spoon
  const tp = (m, v, w, wk) => prop(m, 'apt', { v, w, wk });
  tp(add(cyl(0.13, 0.11, 0.02, 24), sm('#f8f6f0'), 0.7, 0.79, -2.85, apt), [-0.04, 0.14, 0.05], [0.3, 0.1, 0.5], [0.2, 0.01, -1.6, 0, 0, 0]);
  const toast = add(box(0.11, 0.015, 0.11), sm('#d89a4a'), 0.7, 0.81, -2.85, apt); toast.rotation.y = 0.4; tp(toast, [-0.02, 0.2, 0.08], [0.8, 0.5, 1.1], [0.5, 0.01, -1.3, 0, 1.2, 0]);
  const toast2 = add(box(0.11, 0.015, 0.11), sm('#c88a3a'), 0.66, 0.83, -2.88, apt); toast2.rotation.y = -0.3; tp(toast2, [0.05, 0.24, 0.02], [1.1, 0.3, 0.6], [1.6, 0.01, -2.0, 0, -0.6, 0]);
  const cupG = grpAt(apt, 1.15, 0.78, -2.78); add(cyl(0.045, 0.038, 0.1, 20), sm('#ffffff'), 0, 0.05, 0, cupG); const hnd = add(new THREE.TorusGeometry(0.03, 0.008, 6, 14), sm('#ffffff'), 0.05, 0.05, 0, cupG); hnd.rotation.y = 0;
  add(cyl(0.041, 0.041, 0.006, 20), sm('#4a2a14'), 0, 0.09, 0, cupG, { cast: false }); G3.cupLiquid = cupG.children[cupG.children.length - 1];
  prop(cupG, 'apt', { v: [-0.075, 0.1, 0.11], w: [0.15, 0.2, 0.25], wk: [0.42, 0.05, -2.5, 1.57, 0.4, 0] }); G3.cup = cupG;
  const bowl = add(new THREE.SphereGeometry(0.09, 18, 10, 0, 7, Math.PI / 2, Math.PI / 2), sm('#3a8ad0', { side: THREE.DoubleSide }), 0.42, 0.87, -2.75, apt); bowl.rotation.x = Math.PI; bowl.position.y = 0.87;
  prop(bowl, 'apt', { v: [-0.05, 0.12, 0.03], w: [0.4, 0.2, 0.3], wk: [-0.1, 0.05, -2.0, Math.PI - 1.2, 0, 0.3] });
  const spoon = add(box(0.02, 0.006, 0.16), STEEL, 0.55, 0.79, -2.66, apt); prop(spoon, 'apt', { v: [0.03, 0.18, 0.05], w: [1.1, 0.4, 0.8], wk: [0.9, 0.01, -1.4, 0, 1.0, 0] });
  // cereal bits (instanced) - float in a cloud, land scattered
  { const n = 60, geo = new THREE.SphereGeometry(0.012, 6, 4), im = new THREE.InstancedMesh(geo, sm('#f2c84a'), n); im.castShadow = false; apt.add(im); G3.cereal = im; }
  // living area: couch, cushions, coffee table, rug, bookshelf + books, plant, floor lamp, backpack, phone
  const rug = add(new THREE.PlaneGeometry(3.0, 2.0), sm('#c86a5a'), 3.4, 0.005, -3.6, apt, { cast: false }); rug.rotation.x = -Math.PI / 2;
  const sofa = grpAt(apt, 3.45, 0, -5.35); const SOF = sm('#4a6a9a'); add(box(2.4, 0.42, 0.9), SOF, 0, 0.21, 0, sofa); add(box(2.4, 0.75, 0.22), SOF, 0, 0.6, -0.36, sofa); for (const s of [-1, 1]) add(box(0.22, 0.62, 0.9), SOF, s * 1.2, 0.31, 0, sofa);
  add(box(2.0, 0.14, 0.7), sm('#5a7aaa'), 0, 0.48, 0.05, sofa); G3.sofa = sofa;
  const cush = (x, y, z, col, v, w, wk) => { const m = add(new THREE.BoxGeometry(0.46, 0.4, 0.14), sm(col), x, y, z, apt); m.rotation.x = -0.2; prop(m, 'apt', { v, w, wk }); return m; };
  cush(2.75, 0.82, -5.05, '#f2c84a', [-0.06, 0.18, 0.12], [0.4, 0.3, 0.5], [2.4, 0.08, -3.7, -1.5, 0.4, 0]); cush(4.15, 0.82, -5.05, '#e86a9a', [0.05, 0.15, 0.1], [0.3, 0.6, 0.2], [3.7, 0.08, -3.3, -1.5, -0.7, 0]);
  cush(3.45, 0.84, -5.1, '#f4f2ec', [0, 0.22, 0.05], [0.6, 0.2, 0.4], [3.0, 0.08, -4.2, -1.6, 1.2, 0]);
  const ct = grpAt(apt, 3.45, 0, -3.65); add(box(1.1, 0.05, 0.6), tw, 0, 0.42, 0, ct); for (const [dx, dz] of [[-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) add(box(0.04, 0.4, 0.04), tw, dx, 0.2, dz, ct);
  prop(ct, 'apt', { heavy: true, v: [0.02, 0.012, 0.04], w: [0.01, 0.02, 0.01], wk: [3.5, 0.0, -3.55, 0, 0.12, 0], top: 1.6 });
  const bs = grpAt(apt, 4.8, 0, -2.4); add(box(0.4, 2.0, 1.3), tw, 0, 1.0, 0, bs); for (let k = 0; k < 4; k++) add(box(0.36, 0.03, 1.24), sm('#6a4428'), -0.02, 0.35 + k * 0.48, 0, bs, { cast: false });
  const BC = ['#c8302a', '#2e5ea8', '#3a9a5a', '#f2c84a', '#8a5ad0', '#e08a3a', '#2b2f3a', '#e86a9a'];
  for (let k = 0; k < 14; k++) { const sh = k % 3, i = Math.floor(k / 3), bk = add(box(0.22, 0.32, 0.06), sm(BC[k % 8]), 4.72, 0.55 + sh * 0.48, -2.9 + i * 0.22 + (k % 2) * 0.07, apt); bk.rotation.y = Math.PI / 2;
    prop(bk, 'apt', { v: [-0.12 - (k % 4) * 0.05, 0.1 + (k % 5) * 0.04, (k % 3 - 1) * 0.06], w: [0.5 + (k % 3) * 0.3, 0.4, 0.3 + (k % 4) * 0.2], wk: [4.45 - (k % 3) * 0.18, 0.03 + (k % 2) * 0.06, -1.9 - (k % 5) * 0.25, Math.PI / 2, (k * 0.9) % 3, 0] }); }
  const plant = grpAt(apt, 4.4, 0, -0.4); add(cyl(0.2, 0.15, 0.4), sm('#d8c8b0'), 0, 0.2, 0, plant); for (let k = 0; k < 7; k++) { const lf = add(new THREE.SphereGeometry(0.18, 8, 6), sm(['#4f8a3a', '#5c9a42', '#6aa84a'][k % 3]), Math.sin(k * 2.4) * 0.15, 0.55 + (k % 3) * 0.17, Math.cos(k * 2.4) * 0.15, plant); lf.scale.set(1, 1.5, 0.5); lf.rotation.y = k; }
  prop(plant, 'apt', { heavy: true, v: [-0.06, 0.09, 0.04], w: [0.15, 0.3, 0.2], wk: [4.2, 0.18, -0.2, 0, 0.4, 1.5], top: 1.8 });
  const lamp = grpAt(apt, -0.2, 0, -5.4); add(cyl(0.015, 0.015, 1.5, 6), sm('#2b2f36'), 0, 0.75, 0, lamp); add(new THREE.ConeGeometry(0.2, 0.25, 16, 1, true), sm('#f4ecd8', { side: THREE.DoubleSide }), 0, 1.55, 0, lamp); add(cyl(0.16, 0.16, 0.03), sm('#2b2f36'), 0, 0.015, 0, lamp);
  const bp = add(box(0.32, 0.42, 0.18), sm('#b8483a'), 2.05, 0.21, -4.75, apt); prop(bp, 'apt', { v: [0.02, 0.05, 0.02], w: [0.2, 0.4, 0.3], wk: [2.2, 0.1, -4.5, 1.5, 0.3, 0] });
  const phone = add(box(0.075, 0.15, 0.01), sm('#1e2026', { roughness: 0.3 }), 1.3, 0.79, -2.4, apt); phone.rotation.x = -Math.PI / 2; G3.phone = phone; // driven directly by the story in scene 9
  add(box(0.068, 0.135, 0.002), new THREE.MeshBasicMaterial({ color: '#5ab0f0' }), 0, 0, 0.006, phone, { cast: false });
  // utensils + extra drifting kitchen things
  for (let k = 0; k < 6; k++) { const u = add(box(0.018, 0.006, 0.18), STEEL, -3.6 + k * 0.35, 0.94, -5.5, apt); u.rotation.y = k; prop(u, 'apt', { v: [0.04 * (k % 3 - 1), 0.2 + k * 0.03, 0.18], w: [1.2, 0.6, 0.9], wk: [-3.3 + k * 0.3, 0.01, -4.4 + (k % 2) * 0.4, 0, k, 0] }); }
  for (let k = 0; k < 3; k++) { const pan = add(cyl(0.12, 0.1, 0.05), sm(['#2b2f36', '#c8302a', '#e8e2d6'][k]), -2.7 + k * 0.45, 0.96, -5.55, apt); prop(pan, 'apt', { v: [0.03, 0.13 + k * 0.04, 0.12], w: [0.4, 0.3, 0.5], wk: [-2.6 + k * 0.5, 0.03, -4.6, 1.2, 0, 0] }); }
  // wall clock (right wall, faces -x) - 10-second sector
  window.__aclock = dynBoard(0.62, 0.62, 512, 512, apt, 4.985, 1.95, -3.6, -Math.PI / 2, 'basic'); window.__aclock.mesh.material.transparent = true;
  // wreck decals: coffee puddle, broken plate shards, cereal
  const pud = add(new THREE.CircleGeometry(0.5, 24), toon({ color: '#5a321a', roughness: 0.15 }), 0.6, 0.004, -1.78, apt, { cast: false }); pud.rotation.x = -Math.PI / 2; pud.scale.set(0.8, 0.56, 1); G3.puddle = pud;
  const shards = new THREE.Group(); apt.add(shards); G3.shards = shards; for (let k = 0; k < 9; k++) { const sh = add(new THREE.CircleGeometry(0.05 + (k % 3) * 0.02, 3), sm('#f8f6f0', { side: THREE.DoubleSide }), 0.1 + (k % 5) * 0.12, 0.006, -1.5 + Math.floor(k / 5) * 0.2, shards, { cast: false }); sh.rotation.set(-Math.PI / 2, 0, k * 1.3); }
  // dust motes in the sunbeams
  if (0) lightBeam(1.6, 1.3, -4.4, 4.2, [1.05, 0, -0.25], apt, 0.9, new THREE.MeshBasicMaterial({ color: '#fff0cc', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  if (0) lightBeam(3.2, 1.3, -4.4, 4.2, [1.05, 0, -0.2], apt, 0.8, new THREE.MeshBasicMaterial({ color: '#fff0cc', transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
}
// coffee blob + droplets (scene 4 / falling)
{ const brown = new THREE.MeshPhysicalMaterial({ color: '#7a4220', roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.86, emissive: '#2a1206', emissiveIntensity: 0.35, sheen: 0.4, sheenColor: '#c8844a' }); const b = add(new THREE.SphereGeometry(0.04, 32, 24), brown, 0, 0, 0, apt, { cast: false }); b.visible = false; G3.blob = b;
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff4e0', transparent: true, opacity: 0.85 })); hl.position.set(-0.016, 0.022, 0.026); b.add(hl);
  G3.drops = []; for (let k = 0; k < 14; k++) { const d = add(new THREE.SphereGeometry(0.006 + (k % 4) * 0.003, 10, 8), brown, 0, 0, 0, apt, { cast: false }); d.visible = false; G3.drops.push(d); } }

// ================= HALLWAY =================
const hall = new THREE.Group(); hall.position.set(...PL.HALL); world.add(hall);
{ const fl = add(new THREE.PlaneGeometry(2.6, 16), toon({ map: texR(floorT(9), 1, 6), roughness: 0.5 }), 0, 0, -6, hall, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const WL = toon({ map: texR(P.plaster(21, 200), 3, 1), color: '#e8eef4' });
  for (const s of [-1, 1]) { add(box(0.2, 2.7, 16), WL, s * 1.4, 1.35, -6, hall); add(box(0.04, 0.12, 16), sm('#f8f8f8'), s * 1.28, 0.06, -6, hall, { cast: false }); }
  add(box(2.8, 0.2, 16), sm('#fbfaf7'), 0, 2.8, -6, hall); add(box(2.8, 2.7, 0.2), WL, 0, 1.35, 1.95, hall); add(box(1.1, 1.3, 0.04), sm('#2b2f36'), 0, 1.55, 1.84, hall, { cast: false }); add(new THREE.PlaneGeometry(1.0, 1.2), new THREE.MeshBasicMaterial({ color: '#cfe6f6' }), 0, 1.55, 1.81, hall, { cast: false }).rotation.y = Math.PI; add(box(2.8, 2.7, 0.2), sm('#cfd8e0'), 0, 1.35, -13.9, hall);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const z = -1.5 - k * 3.4 - (s > 0 ? 1.6 : 0); add(box(0.06, 2.1, 0.95), sm('#7a5434'), s * 1.28, 1.05, z, hall); add(new THREE.SphereGeometry(0.035, 8, 6), sm('#d8b048'), s * 1.24, 1.0, z + 0.35, hall, { cast: false });
    const pic = add(box(0.03, 0.55, 0.75), sm('#2b2f36'), s * 1.29, 1.6, z - 1.5, hall); const art = add(new THREE.PlaneGeometry(0.66, 0.46), sm(['#e8a05a', '#5ab0d0', '#a0c860', '#d870a0'][(k + (s > 0 ? 2 : 0)) % 4]), s * 1.27, 1.6, z - 1.5, hall, { cast: false }); art.rotation.y = -s * Math.PI / 2; }
  for (let z = -1; z > -14; z -= 2.6) { add(cyl(0.18, 0.18, 0.04), new THREE.MeshBasicMaterial({ color: '#fff6e0' }), 0, 2.69, z, hall, { cast: false }); }
  const ball = add(new THREE.SphereGeometry(0.12, 24, 16), toon({ map: P.tex(ballT()), roughness: 0.7 }), 0, 1.2, -4, hall); G3.ball = ball;
}

// ================= STREET: cars, bikes, drifting junk (in the CITY set) =================
const carMesh = (col, parent, gop = 0.55) => { const g = new THREE.Group(); parent.add(g); const body = sm(col, { roughness: 0.35, metalness: 0.25 }), dark = sm('#1e1f24'), chrome = toon({ color: '#d8dce2', roughness: 0.3, metalness: 0.6 });
  add(box(1.8, 0.55, 4.3), body, 0, 0.6, 0, g); add(box(1.66, 0.12, 4.0), body, 0, 0.93, -0.05, g, { cast: false });
  add(box(1.62, 0.07, 1.9), body, 0, 1.47, -0.3, g); for (const x of [-0.77, 0.77]) for (const z of [-1.2, -0.25, 0.62]) add(box(0.07, 0.54, 0.09), body, x, 1.2, z, g); markGlass(add(box(1.56, 0.5, 1.86), glassM(gop > 0.3 ? '#5a7a98' : '#9ab8d0', gop), 0, 1.2, -0.3, g, { cast: false }));
  for (const [x, z] of [[-0.82, 1.35], [0.82, 1.35], [-0.82, -1.4], [0.82, -1.4]]) { const w = add(cyl(0.34, 0.34, 0.24, 18), dark, x, 0.34, z, g); w.rotation.z = Math.PI / 2; const h = add(cyl(0.18, 0.18, 0.25, 12), chrome, x, 0.34, z, g, { cast: false }); h.rotation.z = Math.PI / 2; }
  for (const s of [-1, 1]) { add(box(0.36, 0.14, 0.04), new THREE.MeshBasicMaterial({ color: '#fff6dc' }), s * 0.6, 0.68, 2.16, g, { cast: false }); add(box(0.36, 0.12, 0.04), new THREE.MeshBasicMaterial({ color: '#d02020' }), s * 0.6, 0.7, -2.16, g, { cast: false }); }
  add(box(1.82, 0.16, 0.12), chrome, 0, 0.4, 2.17, g, { cast: false }); add(box(1.82, 0.16, 0.12), chrome, 0, 0.4, -2.17, g, { cast: false });
  return g; };
G3.cars = [];
{ const CC = ['#c8302a', '#2e5ea8', '#f2f2f2', '#2b2f36', '#f2c84a', '#3a9a5a'];
  const hero = carMesh('#e8402a', city); G3.heroCar = hero; hero.position.set(-2, 0, 30);
  [[2, -8], [-2, -22], [2, -40], [-2, -55], [2, -72], [-2, -90]].forEach(([x, z], i) => { const c = carMesh(CC[i % CC.length], city); c.position.set(x, 0, z); c.rotation.y = x > 0 ? Math.PI : 0; G3.cars.push({ g: c, p0: c.position.clone(), r0: c.rotation.y, k: i }); });
  // bicycles
  const bikeMesh = (col) => { const g = new THREE.Group(); city.add(g); const fr = sm(col), tyre = sm('#1e1f24');
    for (const z of [-0.52, 0.52]) { const w = add(new THREE.TorusGeometry(0.33, 0.035, 8, 28), tyre, 0, 0.36, z, g); w.rotation.y = Math.PI / 2; }
    const bar = (a, b) => { const v = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)), m = add(cyl(0.025, 0.025, v.length(), 6), fr, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, g); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()); };
    bar([0, 0.36, -0.52], [0, 0.42, 0]); bar([0, 0.42, 0], [0, 0.82, 0.38]); bar([0, 0.82, 0.38], [0, 0.36, 0.52]); bar([0, 0.42, 0], [0, 0.88, -0.1]); bar([0, 0.88, -0.1], [0, 0.82, 0.38]); bar([0, 0.36, -0.52], [0, 0.88, -0.1]);
    add(box(0.12, 0.05, 0.25), sm('#222'), 0, 0.92, -0.12, g); add(box(0.5, 0.03, 0.03), sm('#222'), 0, 0.98, 0.42, g); return g; };
  G3.bikes = [['#3a8ad0', 5.2, -14], ['#e86a9a', -5.0, -44], ['#f2c84a', 5.4, -46], ['#3a9a5a', -5.3, -9]].map(([c, x, z], i) => { const b = bikeMesh(c); b.position.set(x, 0.18, z); return { g: b, p0: b.position.clone(), k: i }; });
  // loose junk drifting between buildings
  const JC = ['#f4f2ec', '#e8402a', '#3a8ad0', '#f2c84a', '#3a9a5a', '#e86a9a', '#8a6a4a'];
  for (let k = 0; k < 46; k++) { const r = P.rng(300 + k), x = (r() - 0.5) * 11, z = 8 - r() * 70, kind = k % 5;
    const geo = kind === 0 ? new THREE.PlaneGeometry(0.3, 0.4) : kind === 1 ? new THREE.SphereGeometry(0.12 + r() * 0.08, 12, 8) : kind === 2 ? cyl(0.035, 0.035, 0.12, 10) : kind === 3 ? box(0.35, 0.4, 0.15) : cyl(0.28, 0.24, 0.7, 14);
    const m = add(geo, sm(JC[k % JC.length], { side: THREE.DoubleSide }), x, kind === 4 ? 0.35 : 0.02 + r() * 0.1, z, city); prop(m, 'city', { v: [(r() - 0.5) * 0.3, 0.25 + r() * 0.9, (r() - 0.5) * 0.3], w: [r(), r(), r()], top: 14 }); }
}
// mark the street-middle crowd rows + rooftop rows so the gravity story can hide them
for (const m of crowdRows) if (m.parent === city && Math.abs(m.position.x) < 0.01) m.userData.grp = 'cityMid';
if (window.__bill) window.__bill.mesh.parent.visible = false;

// ================= OFFICE TOWER =================
const office = new THREE.Group(); office.position.set(...PL.OFFICE); world.add(office);
{ const g0 = add(new THREE.PlaneGeometry(600, 600), toon({ color: '#8a8a90' }), 0, -0.02, 0, office, { cast: false }); g0.rotation.x = -Math.PI / 2;
  const rd = add(new THREE.PlaneGeometry(400, 9), MAT.asphalt, 0, 0.01, 2, office, { cast: false }); rd.rotation.x = -Math.PI / 2; rd.rotation.z = Math.PI / 2;
  add(box(400, 0.18, 5), MAT.pave, 0, 0.09, -5, office, { cast: false });
  const T0 = grpAt(office, 0, 0, -14); G3.tower = T0; const NF = 12, FH = 3.5, TW = 26, TD = 14;
  const slab = sm('#d8dce2'), wallIn = sm('#eef0f2'), deskM = sm('#e8e2d6'), legM = sm('#5a5e66'), mon = sm('#1e2026'), chairM = sm('#2b3a5a'), carpet = sm('#8a98a8');
  add(box(TW, NF * FH, 0.3), wallIn, 0, NF * FH / 2, -TD, T0); for (const s of [-1, 1]) add(box(0.4, NF * FH, TD), toon({ map: P.tex(facadeT(77, '#c8ccd4', '#6a88a8', NF, 4, false)) }), s * TW / 2, NF * FH / 2, -TD / 2, T0);
  add(box(TW + 0.6, 0.8, TD + 0.6), slab, 0, NF * FH + 0.4, -TD / 2, T0);
  for (let k = 0; k < NF; k++) { const y = k * FH; add(box(TW, 0.3, TD), slab, 0, y + 0.15, -TD / 2, T0, { cast: false }); const cp = add(new THREE.PlaneGeometry(TW - 0.4, TD - 0.4), carpet, 0, y + 0.31, -TD / 2, T0, { cast: false }); cp.rotation.x = -Math.PI / 2;
    for (let x = -11; x <= 11; x += 3.5) add(box(1.6, 0.05, 0.06), new THREE.MeshBasicMaterial({ color: '#fbfbf4' }), x, y + FH - 0.08, -3, T0, { cast: false });
    if (k < 9) for (let i = 0; i < 6; i++) { const dx = -10 + i * 4, dz = -2.6 - (i % 2) * 3.2; const d = grpAt(T0, dx, y + 0.3, dz); add(box(1.6, 0.05, 0.8), deskM, 0, 0.74, 0, d); for (const s of [-1, 1]) add(box(0.05, 0.72, 0.7), legM, s * 0.75, 0.37, 0, d);
      add(box(0.55, 0.36, 0.04), mon, 0, 1.0, -0.25, d); add(box(0.5, 0.31, 0.01), new THREE.MeshBasicMaterial({ color: ['#6ab0e8', '#8ae0b0', '#e8d080'][(i + k) % 3] }), 0, 1.0, -0.225, d, { cast: false });
      const ch = grpAt(T0, dx + 0.2, y + 0.3, dz + 0.7); add(box(0.5, 0.08, 0.5), chairM, 0, 0.48, 0, ch); add(box(0.5, 0.55, 0.06), chairM, 0, 0.8, 0.24, ch); add(cyl(0.03, 0.03, 0.45, 6), legM, 0, 0.23, 0, ch);
      if (k >= 1 && k <= 6) prop(ch, 'office', { v: [(i % 3 - 1) * 0.08, 0.12 + (i % 2) * 0.08, 0.06], w: [0.2, 0.5, 0.3], top: FH - 0.7 }); } }
  // curtain wall: glass + mullions (front face at z = 0 of the tower group)
  markGlass(add(new THREE.PlaneGeometry(TW, NF * FH), new THREE.MeshStandardMaterial({ color: '#a8d0ec', roughness: 0.6, metalness: 0, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }), 0, NF * FH / 2, 0.02, T0, { cast: false }));
  const mul = sm('#3a4250', { roughness: 0.4, metalness: 0.4 }); for (let x = -TW / 2; x <= TW / 2 + 0.01; x += 2.6) add(box(0.12, NF * FH, 0.2), mul, x, NF * FH / 2, 0.08, T0, { cast: false });
  for (let k = 0; k <= NF; k++) add(box(TW, 0.3, 0.24), mul, 0, k * FH + 0.15, 0.08, T0, { cast: false });
  // papers (instanced) drifting inside
  { const n = 220, im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.21, 0.29), sm('#fbfbf6', { side: THREE.DoubleSide }), n); im.castShadow = false; T0.add(im); G3.papers = im; }
  // neighbours
  for (const [x, w, h, i] of [[-30, 14, 34, 3], [32, 16, 46, 5], [-52, 18, 26, 7], [58, 14, 38, 9]]) { const m = add(box(w, h, 14), toon({ map: P.tex(facadeT(60 + i, WALLS[i % WALLS.length], '#6a88a8', Math.round(h / 3.4), 4, false)) }), x, h / 2, -21, office); }
  for (let x = -40; x <= 40; x += 10) treeAt(office, x, -4.5, 1.0);
}

// ================= COAST + OCEAN =================
const coast = new THREE.Group(); coast.position.set(...PL.COAST); world.add(coast);
const xc = (z) => 30 * Math.sin(z * 0.011 + 0.4) + 14 * Math.sin(z * 0.029 + 1.3) + 8;
const coastH = (x, z) => { const d = x - xc(z); if (d < 0) return -1.5 + d * 0.06 - 2 * Math.max(0, -d - 60) * 0.02; if (d < 14) return d * 0.1; return 1.4 + (d - 14) * 0.12 + 5 * Math.sin(x * 0.04) * Math.cos(z * 0.03) * smooth(14, 60, d) + 9 * smooth(60, 160, d); };
{ const N = 170, S = 700, geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = coastH(x, z); pos.setY(i, h); const d = x - xc(z), n = 0.06 * Math.sin(x * 0.7 + z * 0.3);
    let c = h < 0 ? [0.78, 0.72, 0.52] : d < 13 ? [0.93, 0.85, 0.62] : h < 6 ? [0.42 + n, 0.62 + n, 0.3] : [0.36 + n, 0.54 + n, 0.28]; if (h > 13) c = [0.5, 0.52, 0.46]; col.set(c, i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); add(geo, toon({ vertexColors: true }), 0, 0, 0, coast, { cast: false });
  // little town + trees on the headland
  const r = P.rng(41); const houseM = [sm('#f4efe6'), sm('#f2e2c0'), sm('#e8d4d0')], roofM = sm('#c8643a');
  for (let k = 0; k < 140; k++) { const z = (r() - 0.5) * 420, d = 22 + r() * 70, x = xc(z) + d, h = coastH(x, z); if (r() < 0.45) { const t = add(new THREE.IcosahedronGeometry(1.6 + r(), 0), sm(['#4f8a3a', '#5c9a42', '#3f7a32'][k % 3]), x, h + 2, z, coast, { cast: false }); continue; }
    const w = 4 + r() * 4, dd = 4 + r() * 3, hh = 3 + r() * 5; add(box(w, hh, dd), houseM[k % 3], x, h + hh / 2, z, coast, { cast: false }); const rf = add(new THREE.ConeGeometry(Math.max(w, dd) * 0.75, 2, 4), roofM, x, h + hh + 1, z, coast, { cast: false }); rf.rotation.y = Math.PI / 4; }
  // lighthouse
  add(cyl(1.2, 1.6, 14, 16), sm('#f4f2ec'), xc(-40) + 6, coastH(xc(-40) + 6, -40) + 7, -40, coast); add(cyl(1.25, 1.25, 2, 16), sm('#c8302a'), xc(-40) + 6, coastH(xc(-40) + 6, -40) + 9, -40, coast);
}
{ const N = 160, S = 520, geo = new THREE.PlaneGeometry(S, S, N, N); geo.rotateX(-Math.PI / 2); geo.translate(-140, 0, 0); const n = geo.attributes.position.count;
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const base = new Float32Array(n * 2), depth = new Float32Array(n);
  for (let i = 0; i < n; i++) { base[i * 2] = geo.attributes.position.getX(i); base[i * 2 + 1] = geo.attributes.position.getZ(i); depth[i] = -coastH(base[i * 2], base[i * 2 + 1]); }
  const sea = add(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, metalness: 0.15, transparent: true, opacity: 0.94 }), 0, 0.15, 0, coast, { cast: false }); sea.receiveShadow = false; sea.userData.ndSkip = true; sea.renderOrder = 3;
  // spray / lifted water blobs
  const nd = 520, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 10, 8), toon({ color: '#cfeeff', roughness: 0.1, transparent: true, opacity: 0.9 }), nd); im.castShadow = false; coast.add(im);
  const r = P.rng(77), D = []; for (let k = 0; k < nd; k++) { const z = (r() - 0.5) * 300; D.push({ x: xc(z) - 4 - r() * 120, z, s: 0.25 + r() * 0.9, v: 0.4 + r() * 1.8, ph: r() * 6.28, dx: (r() - 0.5) * 0.6 }); }
  G3.sea = { geo, base, depth, im, D };
}
const seaH = (x, z, t, S) => { let h = 0.35 * Math.sin(x * 0.09 + t * 1.6 + z * 0.02) + 0.22 * Math.sin(x * 0.17 - z * 0.06 + t * 2.3) + 0.12 * Math.sin(z * 0.21 + t * 1.2);
  h *= 1 + 3.2 * (S.storm || 0); if (S.storm) h += S.storm * 2.6 * Math.sin(x * 0.04 + z * 0.015 + t * 1.1) * Math.max(0, Math.sin(x * 0.02 - t * 0.5)); if (S.g) h += S.g * (S.gt || 1) * (5.5 * Math.max(0, Math.sin(x * 0.05 + z * 0.04 + 1) * Math.sin(z * 0.035 - x * 0.02)) ** 1.5 + 1.6 * Math.sin(x * 0.13 + z * 0.11 + t * 0.8)); return h; };
window.__seaUpdate = (S, f) => { const Q = G3.sea, pos = Q.geo.attributes.position, col = Q.geo.attributes.color, t = f / 30;
  for (let i = 0; i < pos.count; i++) { const x = Q.base[i * 2], z = Q.base[i * 2 + 1], dp = Q.depth[i] + (S.rise || 0); const sh = Math.max(S.rise ? 0.75 : 0, Math.min(1, dp / 6)); const h = seaH(x, z, t, S) * (0.25 + 0.75 * sh); pos.setY(i, h);
    const foam = Math.max(0, Math.min(1, (h - 0.35 - (S.g ? 0.8 : 0)) * 1.4)) + (dp < 1.2 ? 0.6 * (1 - dp / 1.2) : 0); const c0 = [0.18 + 0.35 * (1 - sh), 0.42 + 0.35 * (1 - sh), 0.62 + 0.12 * (1 - sh)];
    col.setXYZ(i, c0[0] + (0.95 - c0[0]) * Math.min(1, foam), c0[1] + (0.97 - c0[1]) * Math.min(1, foam), c0[2] + (1 - c0[2]) * Math.min(1, foam)); }
  pos.needsUpdate = true; col.needsUpdate = true; Q.geo.computeVertexNormals();
  const m4 = new THREE.Matrix4(), on = S.drops || 0; Q.im.visible = on > 0;
  if (on) Q.D.forEach((d, k) => { const lift = 2.6 * (S.dropFall ? Math.max(0, d.v * S.lt * (1 - S.dropFall * S.dropFall)) : d.v * S.lt); const y = seaH(d.x, d.z, t, S) + 0.2 + lift * (0.6 + 0.4 * Math.sin(d.ph)); const s = d.s * on * (S.dropFall ? 1 - 0.6 * S.dropFall : 1);
    m4.makeScale(s, s * (1.1 + 0.3 * Math.sin(t * 5 + d.ph)), s).setPosition(d.x + 3 * d.dx * S.lt + 0.6 * Math.sin(t * 2.2 + d.ph), y, d.z + 0.6 * Math.cos(t * 1.9 + d.ph)); Q.im.setMatrixAt(k, m4); }); Q.im.instanceMatrix.needsUpdate = true; };

// ================= UNDERWATER =================
const under = new THREE.Group(); under.position.set(...PL.UNDER); world.add(under);
{ const geo = new THREE.PlaneGeometry(200, 200, 100, 100); geo.rotateX(-Math.PI / 2); const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i), h = 0.8 * Math.sin(x * 0.12) * Math.cos(z * 0.1) + 0.4 * Math.sin(x * 0.4 + z * 0.3) + Math.max(0, -z - 30) * 0.08; pos.setY(i, h); const n = 0.05 * Math.sin(x * 2.1 + z * 1.3); col.set([0.86 + n, 0.78 + n, 0.58], i * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); add(geo, toon({ vertexColors: true }), 0, 0, 0, under, { cast: false });
  const r = P.rng(55); for (let k = 0; k < 40; k++) { const x = (r() - 0.5) * 50, z = -4 - r() * 50, s = 0.5 + r() * 2.2; const m = add(new THREE.DodecahedronGeometry(s, 0), sm(['#6a6a72', '#7a7468', '#5a6068'][k % 3]), x, s * 0.4, z, under); m.rotation.set(r(), r(), r()); m.scale.y = 0.6; }
  const CO = ['#f07a6a', '#f2c84a', '#e86a9a', '#8a5ad0', '#f4a04a']; for (let k = 0; k < 50; k++) { const x = (r() - 0.5) * 40, z = -3 - r() * 40, c = sm(CO[k % 5]); for (let j = 0; j < 4; j++) { const m = add(cyl(0.05, 0.09, 0.5 + r() * 0.8, 8), c, x + (r() - 0.5) * 0.6, 0.4, z + (r() - 0.5) * 0.6, under, { cast: false }); m.rotation.set((r() - 0.5) * 0.8, 0, (r() - 0.5) * 0.8); }
    if (k % 2) add(new THREE.SphereGeometry(0.3 + r() * 0.3, 10, 8), sm(CO[(k + 2) % 5]), x + 0.5, 0.2, z, under, { cast: false }); }
  G3.weed = []; const WM = sm('#3f8a4a', { side: THREE.DoubleSide }); for (let k = 0; k < 70; k++) { const x = (r() - 0.5) * 40, z = -2 - r() * 45, h = 1.5 + r() * 3; const g = new THREE.PlaneGeometry(0.25, h, 1, 8); g.translate(0, h / 2, 0); const m = add(g, WM, x, 0, z, under, { cast: false }); m.rotation.y = r() * 3; G3.weed.push({ m, g, base: g.attributes.position.array.slice(), ph: r() * 6 }); }
  const surf = add(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#9ae0f0', transparent: true, opacity: 0.55, side: THREE.DoubleSide, fog: false }), 0, 16, 0, under, { cast: false }); surf.rotation.x = Math.PI / 2; surf.userData.ndSkip = true;
  const rayM = new THREE.MeshBasicMaterial({ color: '#bff0ff', transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
  for (let k = 0; k < 9; k++) lightBeam(-12 + k * 3.2, 8, -8 - (k % 3) * 6, 18, [0.25, 0, 0.12 * (k % 3 - 1)], under, 0.9 + (k % 2) * 0.5, rayM);
  // suspended bubbles + silt
  const nb = 360, im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: '#e8fbff', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false }), nb); im.castShadow = false; im.userData.ndSkip = true; im.renderOrder = 4; under.add(im);
  const B = []; for (let k = 0; k < nb; k++) B.push({ x: (r() - 0.5) * 14, y: 0.6 + r() * 7, z: -1 - r() * 18, s: 0.02 + r() * r() * 0.16, ph: r() * 6.3 }); G3.bub = { im, B };
}
window.__underUpdate = (U, f) => { const t = f / 30, Q = G3.bub, m4 = new THREE.Matrix4();
  const u = U.t || 0; Q.B.forEach((b, k) => { const vx = 0.9 * Math.cos(b.ph * 3.1), vy = 0.7 + 0.5 * Math.sin(b.ph * 1.7), vz = 0.6 * Math.sin(b.ph * 2.3), wob = 1 + 0.25 * Math.sin(t * 9 + b.ph * 5); m4.makeScale(b.s * wob, b.s / wob, b.s * wob).setPosition(b.x + vx * u + 0.35 * Math.sin(u * 3.1 + b.ph * 2), b.y + vy * u + 0.3 * Math.sin(u * 2.4 + b.ph), b.z + vz * u + 0.3 * Math.cos(u * 2.7 + b.ph)); Q.im.setMatrixAt(k, m4); }); Q.im.instanceMatrix.needsUpdate = true;
  for (const w of G3.weed) { const a = w.g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { const y = w.base[i + 1]; a[i] = w.base[i] + 0.25 * (y / 3) * (y / 3) * Math.sin(t * 1.1 + w.ph + y * 0.6); } w.g.attributes.position.needsUpdate = true; } };

// ================= per-frame state for the gravity sets =================
const _e = new THREE.Euler(), _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3();
const floatPose = (pr, S) => { // S = {t: seconds weightless, fall: 0..1 (gravity back), wreck: bool}
  const t = pr.heavy && S.th !== undefined ? S.th : (S.t || 0), p0 = pr.p0, v = pr.v, w = pr.w, lim = (y) => Math.min(y, pr.top); const ft = Math.min(t, 7);
  const fp = [p0.x + v[0] * ft, lim(p0.y + v[1] * ft + 0.03 * Math.sin(t * 1.3 + p0.x * 3)), p0.z + v[2] * ft], fr = [pr.r0[0] + w[0] * ft, pr.r0[1] + w[1] * ft, pr.r0[2] + w[2] * ft];
  if (S.fall === undefined && !S.wreck) return [fp, fr];
  const k = S.wreck ? 1 : S.fall, W_ = pr.wk || [p0.x, p0.y, p0.z, ...pr.r0], e = k * k;
  return [[fp[0] + (W_[0] - fp[0]) * Math.min(1, k * 1.4), fp[1] + (W_[1] - fp[1]) * e, fp[2] + (W_[2] - fp[2]) * Math.min(1, k * 1.4)], [fr[0] + (W_[3] - fr[0]) * k, fr[1] + (W_[4] - fr[1]) * k, fr[2] + (W_[5] - fr[2]) * k]]; };
window.__ws3 = (Wd, f, L) => {
  const F = Wd.float || {};
  for (const pr of props) { const S = F[pr.grp]; let p, r; if (!S) { p = [pr.p0.x, pr.p0.y, pr.p0.z]; r = pr.r0; } else [p, r] = floatPose(pr, S); pr.m.position.set(...p); pr.m.rotation.set(...r); }
  // cereal cloud
  { const S = F.apt, im = G3.cereal; for (let k = 0; k < 60; k++) { const a = k * 2.399, rr = 0.03 + (k % 7) * 0.012, h0 = [0.42 + Math.cos(a) * rr, 0.87, -2.75 + Math.sin(a) * rr]; let p = h0;
      if (S) { const t = Math.min(S.t || 0, 7), fp = [h0[0] + Math.cos(a) * 0.06 * t, h0[1] + (0.1 + (k % 5) * 0.035) * t, h0[2] + Math.sin(a) * 0.06 * t]; p = fp;
        const k_ = S.wreck ? 1 : S.fall ?? 0; if (k_ > 0) { const wp = [-0.4 + Math.cos(a * 1.7) * (0.3 + (k % 9) * 0.12), 0.012, -2.2 + Math.sin(a * 1.3) * (0.3 + (k % 7) * 0.1)]; p = [fp[0] + (wp[0] - fp[0]) * Math.min(1, k_ * 1.4), fp[1] + (wp[1] - fp[1]) * k_ * k_, fp[2] + (wp[2] - fp[2]) * Math.min(1, k_ * 1.4)]; } }
      _m4.makeRotationFromEuler(_e.set(k, k * 2, 0)).setPosition(p[0], p[1], p[2]); im.setMatrixAt(k, _m4); } im.instanceMatrix.needsUpdate = true; }
  const wr = !!(F.apt && F.apt.wreck), fa = F.apt && F.apt.fall; G3.puddle.visible = wr || (fa > 0.85); { const ps = Wd.puddle ?? (wr ? 1 : 0.2 + (fa - 0.85) * 5); G3.puddle.visible = ps > 0.02 && (wr || fa > 0.85 || Wd.puddle !== undefined); G3.puddle.scale.set(0.8 * ps, 0.56 * ps, 1); } G3.shards.visible = wr && Wd.shards !== false;
  G3.cupLiquid.visible = !(F.apt && (F.apt.t > 0.4 || wr));
  // coffee blob
  { const C = Wd.coffee; G3.blob.visible = !!C; G3.drops.forEach((d) => { d.visible = !!C; }); if (C) { const cp = G3.cup.position, base = [cp.x, cp.y + 0.1, cp.z], t = C.t;
      G3.blob.position.set(base[0] + 0.01 * t, base[1] + 0.06 * t + (C.fall ? -C.fall * C.fall * (base[1] + 0.06 * t - 0.78) : 0), base[2] + 0.01 * t); G3.blob.scale.set(1.15 + 0.16 * Math.sin(t * 4.2), 0.95 - 0.14 * Math.sin(t * 4.2 + 1), 1.1 + 0.12 * Math.cos(t * 3.3)); G3.blob.rotation.set(0.3 * t, 0.5 * t, 0.2 * t);
      G3.drops.forEach((d, k) => { const a = k * 2.4, r_ = 0.05 + (k % 5) * 0.02 * Math.min(t, 2); d.position.set(G3.blob.position.x + Math.cos(a + 0.3 * t) * r_, G3.blob.position.y + Math.sin(k * 1.7) * 0.05 + (k % 3) * 0.01 * t, G3.blob.position.z + Math.sin(a + 0.3 * t) * r_); const w_ = Math.sin(t * 6 + k); d.scale.set(1 + 0.25 * w_, 1.35 - 0.25 * w_, 1 + 0.2 * w_); d.rotation.set(a, k, 0); }); } }
  if (Wd.cupDrop !== undefined) { const k = Wd.cupDrop, e = k * k; G3.cup.position.set(0.625 - 0.025 * k, 1.48 - 1.43 * e, -2.01 + 0.23 * k); G3.cup.rotation.set(k < 1 ? 0.3 + k * 2.2 : 1.57, 0.4, k < 1 ? k * 1.5 : 0); }
  if (Wd.phone) { G3.phone.position.set(...Wd.phone.p); G3.phone.rotation.set(...Wd.phone.r); } else { G3.phone.position.set(1.3, 0.79, -2.4); G3.phone.rotation.set(-Math.PI / 2, 0, 0); }
  if (Wd.ball) G3.ball.position.set(...Wd.ball.p), G3.ball.rotation.set(Wd.ball.r, Wd.ball.r * 0.4, 0);
  // clock: seconds hand + 10-s sector
  if (Wd.aclock) setBoard(window.__aclock, 'c' + (Wd.aclock.timer ? Wd.aclock.s.toFixed(2) : 'plain') + (Wd.aclock.warn ? 'w' : ''), (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fbfaf4'; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.fill(); g.lineWidth = 20; g.strokeStyle = '#2b2f36'; g.stroke();
    const TM = Wd.aclock.timer; if (TM) { g.fillStyle = Wd.aclock.warn ? 'rgba(232,64,42,.55)' : 'rgba(242,200,74,.45)'; } g.beginPath(); if (TM) { g.moveTo(256, 256); g.arc(256, 256, 225, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 10 / 60); g.closePath(); g.fill(); }
    g.fillStyle = '#2b2f36'; for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, L_ = i % 5 ? 14 : 30; g.save(); g.translate(256, 256); g.rotate(a); g.fillRect(-3, -222, 6, L_); g.restore(); }
    g.font = '900 54px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 160, 256 - Math.cos(a) * 160); }
    const hand = (a, L_, w_, c) => { g.save(); g.translate(256, 256); g.rotate(a); g.fillStyle = c; g.fillRect(-w_ / 2, -L_, w_, L_ + 24); g.restore(); };
    hand((7 + 50 / 60) / 12 * Math.PI * 2, 120, 16, '#2b2f36'); hand(50 / 60 * Math.PI * 2, 170, 11, '#2b2f36'); if (TM) hand(Wd.aclock.s / 60 * Math.PI * 2, 205, 6, '#e8402a'); g.fillStyle = TM ? '#e8402a' : '#2b2f36'; g.beginPath(); g.arc(256, 256, 14, 0, 7); g.fill(); });
  // cars + bikes
  if (Wd.car) { const c = G3.heroCar; c.visible = true; c.position.set(Wd.car.x, Wd.car.y, Wd.car.z); c.rotation.set(Wd.car.pitch || 0, Wd.car.yaw || 0, Wd.car.roll || 0); } else G3.heroCar.visible = false;
  const ct = F.city; for (const c of G3.cars) { if (!ct) { c.g.position.copy(c.p0); c.g.rotation.set(0, c.r0, 0); continue; } const t = Math.min(ct.t || 0, 7), k_ = ct.fall ?? (ct.wreck ? 1 : 0), lift = 0.06 * t * (1 - k_ * k_) + 0.04 * Math.sin(t * 2 + c.k);
    c.g.position.set(c.p0.x, c.p0.y + Math.max(0, lift), c.p0.z - (c.r0 ? -1 : 1) * 2.5 * t); c.g.rotation.set(0.03 * Math.sin(t * 1.7 + c.k) * (1 - k_), c.r0 + 0.05 * t * (c.k % 2 ? 1 : -1) * (1 - k_), 0.04 * Math.sin(t * 1.3 + c.k) * (1 - k_)); }
  for (const b of G3.bikes) { if (!ct) { b.g.position.copy(b.p0); b.g.rotation.set(0, 0, 0); continue; } const t = Math.min(ct.t || 0, 7), k_ = ct.fall ?? (ct.wreck ? 1 : 0), y = b.p0.y + (0.35 + b.k * 0.12) * t * (1 - k_ * k_);
    b.g.position.set(b.p0.x, y, b.p0.z); b.g.rotation.set(0.25 * t * (b.k % 2 ? 1 : -1) * (1 - k_), 0.3 * t, k_ > 0.99 ? 1.4 : 0.15 * t * (1 - k_)); }
  // office papers
  { const O = F.office, im = G3.papers; im.visible = !!O; if (O) { const t = O.t || 0; for (let k = 0; k < 220; k++) { const fl = 1 + (k % 6), r_ = Math.sin(k * 12.9898) * 43758.5453, rr = r_ - Math.floor(r_);
      const x = -12 + ((k * 7.31) % 24), y = fl * 3.5 + 0.9 + ((k * 0.37) % 1) * 1.6 + 0.05 * t * (k % 3) + 0.08 * Math.sin(t * 0.9 + k), z = -0.6 - ((k * 3.7) % 12);
      _m4.makeRotationFromEuler(_e.set(t * (0.3 + rr) + k, t * 0.5 + k * 2, t * 0.2 * (k % 2 ? 1 : -1))).setPosition(x, y, z); im.setMatrixAt(k, _m4); } im.instanceMatrix.needsUpdate = true; } }
  if (Wd.sea) window.__seaUpdate(Wd.sea, f);
  if (Wd.under) window.__underUpdate(Wd.under, f);
  // space: big Sun + orbit guide
  if (Wd.orbit) { window.__orbit.visible = true; window.__orbit.material.opacity = Wd.orbit.op ?? 0.5; window.__orbit.parent.children.forEach((o) => { if (o.isSprite || (o.geometry && o.geometry.type === 'SphereGeometry' && o.material.isMeshBasicMaterial)) { o.visible = true; o.scale.setScalar(o.isSprite ? 260 : 4.2); } }); }
};
