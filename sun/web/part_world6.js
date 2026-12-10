// ================= SUN SETS: space sun + earth, temp signs, office ACs, control room, substation + skyline, hero car, farm, savanna, garden, fan, flood, vapour, storm, fish =================
const G6 = {}; window.G6 = G6;
const c6 = (x) => Math.max(0, Math.min(1, x));
const addN = (geo, mat, x, y, z, parent) => add(geo, mat, x, y, z, parent, { cast: false });
const basic6 = (col, ex = {}) => new THREE.MeshBasicMaterial({ color: col, ...ex });
const glow6 = (col, op = 1) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
const spr6 = (tex, s, op, parent, x = 0, y = 0, z = 0, additive = true) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, opacity: op, fog: false }));
  m.scale.set(s, s, 1); m.position.set(x, y, z); parent.add(m); return m; };
const softTex = P.tex(P.radial('255,255,255', 1));
const tube6 = (pts, r, mat, parent) => { const cv = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))); return addN(new THREE.TubeGeometry(cv, Math.max(8, pts.length * 6), r, 6, false), mat, 0, 0, 0, parent); };

// ---------- dry, sun-baked greens ----------
const dryify = (root, k) => { const seen = new Set(); root.traverse((o) => { if (!o.isMesh) return; for (const m of Array.isArray(o.material) ? o.material : [o.material]) { if (!m || !m.color || seen.has(m)) continue; seen.add(m);
  const hsl = {}; m.color.getHSL(hsl); if (hsl.h > 0.15 && hsl.h < 0.47 && hsl.s > 0.12) m.color.lerp(new THREE.Color().setHSL(0.115, Math.min(0.55, hsl.s * 0.9), Math.min(0.72, hsl.l * 1.12)), k); } }); };

// ================= SPACE: blazing sun + Earth(s) =================
const sol = grpAt(world, ...PL.SOL); G6.sol = sol;
const SUNU = { t: { value: 0 }, heat: { value: 0 } };
{ const sunMat = new THREE.ShaderMaterial({ uniforms: SUNU, fog: false,
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vP = position; vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float t, heat; varying vec3 vN; varying vec3 vP; varying vec3 vV;
      float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
      void main(){ vec3 p = normalize(vP); float mu = max(dot(normalize(vN), vV), 0.);
        float g = n3(p*16. + vec3(0., t*.12, t*.08))*.55 + n3(p*40. - vec3(t*.18))*.3 + n3(p*90. + vec3(t*.3))*.15;
        float sp = smoothstep(.74, .8, n3(p*4.5 + vec3(3.)));
        vec3 edge = mix(vec3(1.,.36,.04), vec3(1.,.62,.22), heat), mid = mix(vec3(1.,.7,.2), vec3(1.,.9,.6), heat), core = mix(vec3(1.,.9,.55), vec3(1.,1.,.94), heat);
        vec3 c = mix(edge, mid, smoothstep(0., .5, mu)); c = mix(c, core, smoothstep(.5, 1., mu));
        c *= .78 + .38*g; c *= 1. - .3*sp*(1. - heat); c *= 1. + .9*heat;
        gl_FragColor = vec4(c, 1.); }` });
  const sg = grpAt(sol, ...PL.SOLSUN); G6.sunG = sg;
  const sm_ = addN(new THREE.SphereGeometry(40, 96, 64), sunMat, 0, 0, 0, sg); sm_.userData.ndSkip = true;
  const gt = P.tex(P.radial('255,196,110', 1)), gt2 = P.tex(P.radial('255,140,50', 1));
  G6.sunGlow = [spr6(gt, 40 * 3.0, 0.75, sg), spr6(gt2, 40 * 4.5, 0.25, sg)];
  // star-burst rays
  const [rc, rg] = cvs(512, 512); rg.translate(256, 256); for (let k = 0; k < 28; k++) { const a = k / 28 * Math.PI * 2 + (k % 2) * 0.05, L = k % 2 ? 150 : 250, w = k % 2 ? 5 : 9; const gr = rg.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L);
    gr.addColorStop(0, 'rgba(255,230,170,0.85)'); gr.addColorStop(1, 'rgba(255,200,120,0)'); rg.fillStyle = gr; rg.beginPath(); rg.moveTo(-Math.sin(a) * w, Math.cos(a) * w); rg.lineTo(Math.cos(a) * L, Math.sin(a) * L); rg.lineTo(Math.sin(a) * w, -Math.cos(a) * w); rg.fill(); }
  G6.sunRays = spr6(P.tex(rc), 40 * 5.0, 0.5, sg);
  // prominences (arcs on the limb, facing +z)
  const prM = glow6('#ff7a2a', 0.85); G6.prom = [];
  for (const [a, r, s] of [[0.5, 7, 1], [2.1, 9, 0.8], [3.6, 6, 1.1], [4.9, 8, 0.9], [1.3, 5, 0.7]]) { const pg = grpAt(sg, Math.cos(a) * 38.5, Math.sin(a) * 38.5, 6); pg.rotation.z = a - Math.PI / 2;
    const tr = addN(new THREE.TorusGeometry(r, 0.9 * s, 8, 40, Math.PI), prM, 0, 0, 0, pg); tr.userData.ndSkip = true; G6.prom.push(pg); }
  // flare burst sprite (on the heat surge)
  G6.flare = spr6(gt, 40 * 4, 0, sg);
}
// ---------- photoreal-ish Earth: procedural land/ocean/cloud maps, thin blue atmosphere, golden forward-scatter at the sunlit limb ----------
const vnoise = (seed) => { const r = P.rng(seed), N = 256, perm = new Uint8Array(512), val = new Float32Array(N); for (let i = 0; i < N; i++) { perm[i] = i; val[i] = r(); } for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; } for (let i = 0; i < N; i++) perm[i + N] = perm[i];
  const h = (x, y, z) => val[perm[(perm[(perm[x & 255] + y) & 511] + z) & 511]]; const sm = (t) => t * t * (3 - 2 * t);
  const n = (x, y, z) => { const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = sm(x - xi), yf = sm(y - yi), zf = sm(z - zi); const L = (a, b, t) => a + (b - a) * t;
    return L(L(L(h(xi, yi, zi), h(xi + 1, yi, zi), xf), L(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), xf), yf), L(L(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), xf), L(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), xf), yf), zf); };
  return (x, y, z, o = 5) => { let a = 0, f = 1, w = 0.5, t = 0; for (let k = 0; k < o; k++) { a += w * n(x * f, y * f, z * f); t += w; f *= 2.03; w *= 0.5; } return a / t; }; };
const sphereMap = (w, h, fn) => { const [c, g] = cvs(w, h), img = g.createImageData(w, h); for (let j = 0; j < h; j++) { const th = (j + 0.5) / h * Math.PI, st = Math.sin(th), ct = Math.cos(th);
    for (let i = 0; i < w; i++) { const ph = (i + 0.5) / w * Math.PI * 2, x = st * Math.cos(ph), z = st * Math.sin(ph), y = ct; const v = fn(x, y, z, Math.abs(ct)); const p = (j * w + i) * 4; img.data[p] = v[0]; img.data[p + 1] = v[1]; img.data[p + 2] = v[2]; img.data[p + 3] = v[3] ?? 255; } }
  g.putImageData(img, 0, 0); return c; };
const earthNoIce = (() => { const src = P2.earth(), [c, g] = cvs(src.width, src.height); g.drawImage(src, 0, 0); const h = src.height; g.fillStyle = 'rgb(40,110,190)'; g.fillRect(0, 0, src.width, Math.ceil(h * 0.04)); g.fillRect(0, Math.floor(h * 0.96), src.width, Math.ceil(h * 0.04)); return P.tex(c); })();
const EN = vnoise(4242), EN2 = vnoise(977), CN = vnoise(5151);
const earthTex = null && P.tex(sphereMap(2048, 1024, (x, y, z, lat) => { const wx = EN2(x * 2, y * 2, z * 2, 3) - 0.5; const e = EN(x * 1.6 + wx, y * 1.6 + wx, z * 1.6, 6) - 0.02 * lat;
  const m = (a, b, t) => a.map((v, i) => v + (b[i] - v) * Math.max(0, Math.min(1, t)));
  if (e < 0.5) { const d = (0.5 - e) / 0.18; return m([38, 120, 150], m([14, 52, 104], [6, 24, 62], d - 0.6), d * 2.2); }
  const k = (e - 0.5) / 0.2, dry = EN2(x * 4 + 9, y * 4, z * 4, 4), tropics = 1 - Math.abs(lat - 0.3) * 2.2;
  let c = m([62, 98, 46], [96, 112, 58], k * 1.6); if (dry > 0.53 && tropics > 0.2) c = m(c, [196, 162, 108], (dry - 0.53) * 9); if (lat > 0.72) c = m(c, [96, 98, 84], (lat - 0.72) * 4); if (k > 0.85) c = m(c, [128, 112, 92], (k - 0.85) * 5);
  const sp = EN(x * 30, y * 30, z * 30, 2) * 22 - 11; return c.map((v) => Math.max(0, Math.min(255, v + sp))); }));
const cloudTex = null && P.tex(sphereMap(2048, 1024, (x, y, z, lat) => { const w = CN(x * 3, y * 3, z * 3, 3) - 0.5; const v = CN(x * 3.2 + w * 1.8, y * 7.0 + w * 1.4, z * 3.2 - w * 1.8, 6); const band = 0.06 * Math.cos(lat * 10);
  const a = Math.max(0, Math.min(1, (v - 0.565 + band) * 4.5)); return [255, 255, 255, Math.round(a * 235)]; }));
const RIMU = (col) => ({ col: { value: new THREE.Color(col) }, gold: { value: new THREE.Color('#ffb44a') }, sunDir: { value: new THREE.Vector3(-1, 0, 0) }, k: { value: 1 }, warm: { value: 0 } });
const rimMat = (U) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, fog: false,
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(mat3(modelMatrix)*normal); vec4 wp = modelMatrix*vec4(position,1.); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix*viewMatrix*wp; }`,
  fragmentShader: `uniform vec3 col, gold, sunDir; uniform float k, warm; varying vec3 vN; varying vec3 vV;
    void main(){ vec3 n = normalize(vN), v = normalize(vV), sd = normalize(sunDir); float mu = max(dot(n, v), 0.); float fr = 1. - mu;
      float shell = smoothstep(0., .5, mu) * pow(fr, 3.2);                       // bright thin band right at the limb, fading outward
      float lit = smoothstep(-.25, .45, dot(n, sd));
      float fwd = pow(max(dot(-v, sd), 0.), 6.);                                // looking toward the sun through the limb: golden scatter
      vec3 c = col * shell * (.12 + 2.0*lit) * k + gold * (shell + .35*pow(fr, 8.)) * fwd * smoothstep(-.5, .3, dot(n, sd)) * 7.0 * k;
      c = mix(c, c * vec3(1.25, .8, .5), warm * .6); c += vec3(1., .42, .12) * warm * (.28 + .8*pow(fr, 1.4)) * (.35 + .65*lit);
      gl_FragColor = vec4(c, 1.); }` });
const mkEarth = (x, y, z) => { const g = grpAt(sol, x, y, z); const R = 10;
  const em = addN(new THREE.SphereGeometry(R, 128, 64), toon({ map: earthNoIce, roughness: 0.75 }), 0, 0, 0, g);
  const cl = addN(new THREE.SphereGeometry(R * 1.008, 128, 64), new THREE.MeshStandardMaterial({ map: P.tex(P2.clouds()), transparent: true, alphaTest: 0.3, roughness: 1 }), 0, 0, 0, g); cl.userData.ndSkip = true; cl.renderOrder = 3;
  const U = RIMU('#4a9cff'); const rim = addN(new THREE.SphereGeometry(R * 1.032, 96, 48), rimMat(U), 0, 0, 0, g); rim.userData.ndSkip = true; rim.renderOrder = 4;
  const capM = toon({ color: '#f0f6fc', roughness: 0.6 }); const caps = [0, 1].map((s) => { const m = addN(new THREE.SphereGeometry(R * 1.003, 96, 12, 0, Math.PI * 2, 0, 0.5), capM, 0, 0, 0, g); if (s) m.rotation.x = Math.PI; m.userData.th = 0.5; return m; });
  for (const m of [em, cl, ...caps]) { m.receiveShadow = false; m.castShadow = false; }
  return { g, em, cl, U, caps, R }; };
G6.earths = [mkEarth(0, 0, 0), mkEarth(0, 26, 0)];
// incoming sunlight rays (travel +x, absorbed at the day side)
{ const N = 240, geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0.5, 0, 0); const im = new THREE.InstancedMesh(geo, glow6('#ffd27a', 0.85), N); im.userData.ndSkip = true; im.frustumCulled = false; im.castShadow = false; sol.add(im);
  const r = P.rng(61), Rs = []; for (let k = 0; k < N; k++) { const a = r() * 6.283, d = Math.sqrt(r()) * 9.6; Rs.push({ e: k % 2, y: Math.cos(a) * d, z: Math.sin(a) * d, ph: r(), sp: 0.9 + r() * 0.3, rank: r() }); }
  G6.rays = { im, Rs }; }
// out-going heat (infrared) arrows: red curved strands leaving the Earth
{ const N = 60, geo = new THREE.BoxGeometry(1, 1, 1); geo.translate(0.5, 0, 0); const im = new THREE.InstancedMesh(geo, glow6('#ff5a3a', 0.8), N); im.userData.ndSkip = true; im.frustumCulled = false; im.castShadow = false; sol.add(im);
  const r = P.rng(62), Rs = []; for (let k = 0; k < N; k++) { const a = Math.PI * 0.5 + (r() - 0.5) * Math.PI * 1.7, b = (r() - 0.5) * 1.2; Rs.push({ e: k % 2, dir: new THREE.Vector3(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)).applyAxisAngle(new THREE.Vector3(0, 0, 1), 0), ph: r(), rank: r() }); }
  // directions mostly away from the sun (+x hemisphere and sideways)
  Rs.forEach((o, k) => { const a = (k / N) * Math.PI * 2 * 3.1, el = ((k * 0.618) % 1 - 0.5) * 1.6; o.dir.set(0.2 + 0.8 * Math.abs(Math.cos(a)), Math.sin(el) * 0.9, Math.sin(a) * 0.9).normalize(); });
  G6.ir = { im, Rs }; }
const raysUpdate = (Wd, f) => { const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), t = f / 30;
  { const { im, Rs } = G6.rays, D = Wd.rays || [0, 0]; let n = 0;
    for (const o of Rs) { const den = D[o.e] || 0; if (o.rank >= den) continue; const E_ = G6.earths[o.e].g.position, R = 10, xs = -Math.sqrt(Math.max(0, R * R - o.y * o.y - o.z * o.z)) + E_.x;
      const span = 90, head = E_.x - 80 + ((t * 70 * o.sp + o.ph * span) % span) + 10, L = 7; let x0 = head - L, x1 = Math.min(head, xs); if (x1 <= x0 + 0.2) continue;
      const th = 0.09 + 0.05 * (o.rank < 0.5 ? 1 : 0); m4.makeScale(x1 - x0, th, th).setPosition(x0, E_.y + o.y, E_.z + o.z); im.setMatrixAt(n++, m4); }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.visible = n > 0; }
  { const { im, Rs } = G6.ir, D = Wd.ir || [0, 0]; let n = 0;
    for (const o of Rs) { const den = D[o.e] || 0; if (o.rank >= den) continue; const E_ = G6.earths[o.e].g.position, s = (t * 0.55 + o.ph) % 1, r0 = 10.8 + s * 14, L = 3.2;
      q.setFromUnitVectors(X, o.dir); const w = Math.sin(s * Math.PI) * 0.4 + 0.06; m4.compose(new THREE.Vector3(E_.x + o.dir.x * r0, E_.y + o.dir.y * r0, E_.z + o.dir.z * r0), q, new THREE.Vector3(L, w + 0.04, w + 0.04)); im.setMatrixAt(n++, m4); }
    im.count = n; im.instanceMatrix.needsUpdate = true; im.visible = n > 0; } };

// ---------- digital temperature signs ----------
G6.temps = [];
const tempSign = (parent, x, z, ry, s = 1, y0 = 0.16) => { const g = grpAt(parent, x, y0, z, ry); g.scale.setScalar(s); add(cyl(0.06, 0.08, 3.0, 8), MAT.iron, 0, 1.5, 0, g); add(box(1.56, 1.0, 0.16), toon({ color: '#2b2d33' }), 0, 3.4, 0, g);
  G6.temps.push(dynBoard(1.4, 0.84, 512, 308, g, 0, 3.4, 0.085, 0, 'basic')); return g; };
const drawTemp = (g, w, h, T) => { g.fillStyle = '#0e0a0a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f1ea'; g.textAlign = 'center'; g.font = '900 58px Arial Black, Arial'; g.fillText('TEMP', w / 2, 66);
  const c = T >= 44 ? '#ff3a1e' : T >= 38 ? '#ff8a1e' : '#ffc21e'; g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 22; g.font = '900 168px Arial Black, Arial'; g.fillText(T + '°C', w / 2, 262); };

// ---------- office: partition wall with wall ACs, posters, water cooler (floor 1) ----------
{ const T0 = G3.tower, y = 3.5 + 0.31; const pw = grpAt(T0, 0, y, -8.2); G6.officeWall = pw;
  add(box(25, 3.1, 0.2), toon({ map: texR(P.plaster(81, 22), 6, 1), color: '#e8ecee' }), 0, 1.55, 0, pw);
  G6.acs = [-9, -3, 3, 9].map((x, i) => { const a = grpAt(pw, x, 2.45, 0.24); add(box(1.4, 0.44, 0.3), toon({ color: '#f6f6f2', roughness: 0.4 }), 0, 0, 0, a); add(box(1.3, 0.06, 0.02), toon({ color: '#c8ccd0' }), 0, 0.1, 0.16, a, { cast: false });
    const flap = grpAt(a, 0, -0.16, 0.15); add(box(1.24, 0.03, 0.12), toon({ color: '#dfe2e4' }), 0, 0, 0.05, flap, { cast: false });
    const led = addN(new THREE.SphereGeometry(0.025, 8, 6), basic6('#3aff6a'), 0.56, 0.12, 0.16, a);
    const disp = dynBoard(0.3, 0.12, 160, 64, a, 0.36, 0.02, 0.152, 0, 'basic'); return { a, flap, led, disp }; });
  // posters + clock
  const poster = (x, t1, t2, col) => { const [c, g] = cvs(512, 680); g.fillStyle = col; g.fillRect(0, 0, 512, 680); g.fillStyle = '#ffffff'; g.fillRect(24, 24, 464, 632); g.fillStyle = col; g.textAlign = 'center'; g.font = '900 96px Arial Black, Arial'; g.fillText(t1, 256, 220); g.fillText(t2, 256, 340);
    g.font = '700 44px Arial'; g.fillStyle = '#2b2f36'; g.fillText('DRINK WATER', 256, 470); g.fillText('STAY INSIDE', 256, 540); addN(new THREE.PlaneGeometry(1.0, 1.33), toon({ map: P.tex(c) }), x, 1.55, 0.11, pw); };
  poster(-6, 'HEAT', 'ALERT', '#e8402a'); poster(6, 'STAY', 'COOL', '#2e7ed0');
  const wc = grpAt(T0, 11.2, y, -7.6); add(box(0.4, 1.0, 0.4), toon({ color: '#f4f4f0' }), 0, 0.5, 0, wc); add(cyl(0.17, 0.17, 0.5, 16), new THREE.MeshStandardMaterial({ color: '#8ac8f0', transparent: true, opacity: 0.6, roughness: 0.1 }), 0, 1.27, 0, wc);
  G6.acSmoke = [0, 1, 2].map((k) => spr6(softTex, 0.6, 0, pw, 3 + 0.3 * k, 2.7, 0.5, false)); G6.acSmoke.forEach((s) => s.material.color.set('#9a9aa0')); }

// ================= CONTROL ROOM =================
const ctrl = grpAt(world, ...PL.CTRL); G6.ctrl = ctrl;
{ const wallM = toon({ color: '#2a3442' }), deskM = toon({ color: '#3a4250', roughness: 0.5 }), topM = toon({ color: '#cfd4da', roughness: 0.4 });
  addN(new THREE.PlaneGeometry(18, 14), toon({ map: texR(P.plaster(5, 30), 6, 5), color: '#3a4250' }), 0, 0, 0, ctrl).rotation.x = -Math.PI / 2;
  add(box(18, 0.2, 14), toon({ color: '#1e242e', emissive: '#0a0e14' }), 0, 4.2, 0, ctrl); for (let x = -6; x <= 6; x += 3) addN(new THREE.PlaneGeometry(0.4, 10), basic6('#dfe8ff'), x, 4.09, 0, ctrl).rotation.x = Math.PI / 2;
  add(box(18, 4.2, 0.2), wallM, 0, 2.1, -6.2, ctrl); for (const s of [-1, 1]) add(box(0.2, 4.2, 14), wallM, s * 9, 2.1, 0, ctrl); add(box(18, 4.2, 0.2), wallM, 0, 2.1, 7, ctrl);
  add(box(12.4, 4.0, 0.2), toon({ color: '#14181e' }), 0, 2.35, -6.0, ctrl);
  G6.wall = dynBoard(12, 3.6, 2048, 614, ctrl, 0, 2.35, -5.88, 0, 'basic');
  G6.side = [-1, 1].map((s) => { const b = dynBoard(2.6, 1.6, 640, 394, ctrl, s * 8.85, 2.3, -2.6, -s * Math.PI / 2, 'basic'); return b; });
  // desks: two rows of consoles with monitors
  G6.mons = []; for (const [z, n] of [[-2.6, 4], [0.6, 4]]) for (let i = 0; i < n; i++) { const x = -4.5 + i * 3; const d = grpAt(ctrl, x, 0, z); add(box(2.6, 0.08, 0.9), topM, 0, 0.76, 0, d); add(box(2.5, 0.72, 0.1), deskM, 0, 0.36, -0.35, d);
    for (const mx of [-0.6, 0.6]) { add(box(0.9, 0.55, 0.05), toon({ color: '#1a1d22' }), mx, 1.18, -0.3, d); const b = dynBoard(0.84, 0.49, 256, 150, d, mx, 1.18, -0.272, 0, 'basic'); G6.mons.push(b); } } }
const drawGridWall = (g, w, h, o) => { const { load, warn, f } = o; g.fillStyle = '#081018'; g.fillRect(0, 0, w, h);
  // map
  g.save(); g.translate(40, 90); const mw = 1100, mh = 480; g.fillStyle = '#0e1c2a'; g.fillRect(0, 0, mw, mh); g.strokeStyle = '#1e3a54'; g.lineWidth = 2; for (let x = 0; x < mw; x += 55) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, mh); g.stroke(); } for (let y = 0; y < mh; y += 55) { g.beginPath(); g.moveTo(0, y); g.lineTo(mw, y); g.stroke(); }
  const r = P.rng(5); const nodes = []; for (let k = 0; k < 18; k++) nodes.push([60 + r() * (mw - 120), 50 + r() * (mh - 100)]);
  g.lineWidth = 6; for (let k = 0; k < 18; k++) { const a = nodes[k], b = nodes[(k * 7 + 3) % 18], c = nodes[(k + 1) % 18]; for (const n of [b, c]) { const hot = (k % 4 === 0) && warn; g.strokeStyle = hot ? '#ff6a2a' : k % 3 ? '#3ad0a0' : '#f2c84a'; g.beginPath(); g.moveTo(...a); g.lineTo(...n); g.stroke(); } }
  for (let k = 0; k < 18; k++) { const hot = k % 4 === 0 && warn && Math.floor(f / 6) % 2; g.fillStyle = hot ? '#ff3a1e' : '#e8f4ff'; g.beginPath(); g.arc(...nodes[k], 13, 0, 7); g.fill(); }
  g.restore();
  g.fillStyle = '#e8f4ff'; g.font = '900 64px Arial Black, Arial'; g.textAlign = 'left'; g.fillText('CITY POWER GRID', 40, 70);
  // load gauge
  const gx = 1220, gy = 110, gw = 760, gh = 120; g.fillStyle = '#e8f4ff'; g.font = '900 60px Arial Black, Arial'; g.fillText('LOAD', gx, gy - 10);
  g.fillStyle = '#1a2430'; g.fillRect(gx, gy + 10, gw, gh); const lc = load > 0.92 ? '#ff4a24' : load > 0.8 ? '#ffa020' : '#3ad0a0'; g.fillStyle = lc; g.fillRect(gx + 8, gy + 18, (gw - 16) * load, gh - 16);
  g.fillStyle = '#ffffff'; g.font = '900 96px Arial Black, Arial'; g.textAlign = 'right'; g.fillText(Math.round(load * 100) + '%', gx + gw, gy + 250);
  // demand chart
  g.strokeStyle = '#ffa020'; g.lineWidth = 8; g.beginPath(); for (let k = 0; k <= 40; k++) { const x = gx + k * gw / 40, y = gy + 520 - (0.25 + 0.7 * Math.pow(k / 40, 1.6) * load) * 200 - 8 * Math.sin(k * 1.3); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.fillStyle = '#7a8aa0'; g.font = '700 40px Arial'; g.textAlign = 'left'; g.fillText('DEMAND', gx, gy + 300);
  if (warn && Math.floor(f / 8) % 2 === 0) { g.fillStyle = '#ffb020'; g.fillRect(gx, gy + 540, gw, 0); g.fillStyle = '#ff9a1a'; g.font = '900 58px Arial Black, Arial'; g.textAlign = 'left'; g.beginPath(); g.moveTo(gx + 30, gy + 535); g.lineTo(gx + 64, gy + 595); g.lineTo(gx - 4, gy + 595); g.closePath(); g.fill(); g.fillStyle = '#0a0a0a'; g.fillRect(gx + 27, gy + 553, 6, 24); g.fillRect(gx + 27, gy + 582, 6, 7); g.fillStyle = '#ff9a1a'; g.fillText('HIGH DEMAND', gx + 84, gy + 594); } };
const drawMon = (g, w, h, k, warn, f) => { g.fillStyle = '#0c1620'; g.fillRect(0, 0, w, h); g.strokeStyle = k % 2 ? '#3ad0a0' : '#5ab0ff'; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 20; i++) { const x = 10 + i * 11.8, y = 110 - 60 * Math.abs(Math.sin(i * 0.5 + k)) * (0.5 + 0.5 * (i / 20)); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  if (warn && k % 3 === 0) { g.fillStyle = Math.floor(f / 7 + k) % 2 ? '#ff8a1a' : '#5a2a0a'; g.fillRect(0, 0, w, 30); g.fillStyle = '#ffffff'; g.font = '900 24px Arial'; g.textAlign = 'center'; g.fillText('WARNING', w / 2, 24); } };

// ================= SUBSTATION + PYLONS + SKYLINE =================
const grid = grpAt(world, ...PL.GRID); G6.grid = grid;
{ addN(new THREE.PlaneGeometry(1600, 1600), toon({ map: texR(P.dirt(7), 300, 300), color: '#dcc28c' }), 0, 0, 0, grid).rotation.x = -Math.PI / 2;
  addN(new THREE.PlaneGeometry(46, 34), toon({ map: texR(P.dirt(9), 10, 8), color: '#a8a49c' }), 0, 0.02, 0, grid).rotation.x = -Math.PI / 2;
  const steel = toon({ color: '#9aa2aa', metalness: 0.5, roughness: 0.45 }), por = toon({ color: '#e8e4da' }), trM = toon({ color: '#7a8a7a', roughness: 0.5 });
  // fence
  for (let x = -23; x <= 23; x += 2.3) for (const z of [-17, 17]) add(cyl(0.04, 0.04, 2.4, 6), steel, x, 1.2, z, grid); for (let z = -17; z <= 17; z += 2.3) for (const x of [-23, 23]) add(cyl(0.04, 0.04, 2.4, 6), steel, x, 1.2, z, grid);
  for (const z of [-17, 17]) addN(box(46, 0.05, 0.05), steel, 0, 2.35, z, grid); for (const x of [-23, 23]) addN(box(0.05, 0.05, 34), steel, x, 2.35, 0, grid);
  // transformers
  for (const [x, z] of [[-12, 4], [-4, 4], [4, 4], [12, 4]]) { const g = grpAt(grid, x, 0, z); add(box(3.2, 2.8, 2.4), trM, 0, 1.6, 0, g); for (let k = -5; k <= 5; k++) add(box(0.06, 2.2, 0.5), trM, k * 0.28, 1.5, 1.4, g);
    for (const bx of [-0.9, 0, 0.9]) for (let k = 0; k < 5; k++) add(cyl(0.16 - (k % 2) * 0.05, 0.16 - (k % 2) * 0.05, 0.2, 10), por, bx, 3.1 + k * 0.2, -0.4, g); add(box(0.9, 0.9, 0.06), toon({ color: '#f2c84a' }), 0, 1.6, -1.23, g, { cast: false }); }
  // gantries
  for (const z of [-9, 12]) { for (const x of [-18, -6, 6, 18]) add(box(0.35, 11, 0.35), steel, x, 5.5, z, grid); add(box(37, 0.4, 0.4), steel, 0, 10.6, z, grid); add(box(37, 0.3, 0.3), steel, 0, 8.2, z, grid);
    for (let x = -16; x <= 16; x += 4) for (let k = 0; k < 4; k++) add(cyl(0.14, 0.14, 0.12, 8), por, x, 10.1 - k * 0.18, z, grid, { cast: false }); }
  // pylons + catenary lines toward the city (-z)
  const pylon = (z, x = 0) => { const g = grpAt(grid, x, 0, z); const H = 34; for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = add(cyl(0.18, 0.25, H, 6), steel, sx * 2.0, H / 2, sz * 2.0, g); leg.rotation.set(sz * 0.075, 0, -sx * 0.075); }
    for (let k = 1; k < 6; k++) { const y = k * 5.5, w = 4.6 - k * 0.6; for (const s of [-1, 1]) { const b = addN(box(w * 1.3, 0.12, 0.12), steel, 0, y, s * w / 2, g); b.rotation.z = (k % 2 ? 1 : -1) * 0.5; const b2 = addN(box(0.12, 0.12, w * 1.3), steel, s * w / 2, y, 0, g); b2.rotation.x = (k % 2 ? 1 : -1) * 0.5; } }
    for (const [y, w] of [[26, 14], [31, 10]]) add(box(w, 0.4, 0.6), steel, 0, y, 0, g); add(new THREE.ConeGeometry(1.4, 4, 4), steel, 0, H + 1.5, 0, g); return g; };
  const PZ = [-40, -110, -180, -250, -320]; PZ.forEach((z) => pylon(z));
  const lineM = toon({ color: '#2a2a30' }); for (const [x, y] of [[-6.6, 25.6], [6.6, 25.6], [-4.6, 30.6], [4.6, 30.6]]) { const pts = []; let zp = 12; for (const z of [...PZ]) { for (let k = (zp === 12 ? 0 : 1); k <= 8; k++) { const t = k / 8, zz = zp + (z - zp) * t; pts.push([x, y - 3.2 * Math.sin(t * Math.PI) - (zp === 12 ? (1 - t) * (y - 10.6) : 0), zz]); } zp = z; } tube6(pts, 0.06, lineM, grid); }
  // skyline (windows flicker via emissive map)
  const [dc, dg] = cvs(256, 512); dg.fillStyle = '#000'; dg.fillRect(0, 0, 256, 512); const rq = P.rng(13); for (let y = 0; y < 16; y++) for (let x = 0; x < 6; x++) { if (rq() < 0.45) continue; dg.fillStyle = rq() < 0.5 ? '#ffd890' : '#ffe8b8'; dg.fillRect(12 + x * 40, 10 + y * 31, 26, 18); }
  const dots = P.tex(dc); G6.skyMats = [];
  for (let k = 0; k < 46; k++) { const x = -260 + k * 11.5 + (k % 3) * 2, z = -430 - (k % 5) * 18, h = 30 + ((k * 37) % 7) * 14 + (k % 9 === 0 ? 60 : 0), w = 9 + (k % 4) * 3;
    const fm = toon({ map: P.tex(facadeT(300 + k, WALLS[k % WALLS.length], '#4a6888', Math.round(h / 3.4), 4, false)), emissive: '#ffffff', emissiveMap: dots, emissiveIntensity: 0.0 }); G6.skyMats.push(fm);
    add(box(w, h, 12), fm, x, h / 2, z, grid, { cast: false }); }
  for (let k = 0; k < 30; k++) { const t = add(new THREE.IcosahedronGeometry(2 + (k % 3), 1), toon({ color: '#8a8a48' }), -120 + k * 9 + (k % 2) * 3, 2, -30 - (k % 4) * 6, grid, { cast: false }); t.scale.y = 0.8; } }

// ================= HERO CAR (CX parking lot) =================
{ const g = grpAt(G4.cx, -17.5, 0.18, 21.5, 0); G6.car = g; const body = toon({ color: '#2e6ab0', roughness: 0.3, metalness: 0.25 }), dk = toon({ color: '#1e1f24' }), trim = toon({ color: '#c8ccd2', metalness: 0.6, roughness: 0.3 });
  const glass = new THREE.MeshStandardMaterial({ color: '#4a5a6a', roughness: 0.08, metalness: 0.4, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  add(box(1.86, 0.6, 4.4), body, 0, 0.62, 0, g); add(box(1.8, 0.14, 1.25), body, 0, 0.98, 1.55, g); add(box(1.8, 0.14, 0.85), body, 0, 0.98, -1.75, g);
  for (const [x, z] of [[-0.86, 1.4], [0.86, 1.4], [-0.86, -1.4], [0.86, -1.4]]) { const w = add(cyl(0.36, 0.36, 0.26, 18), dk, x, 0.36, z, g); w.rotation.z = Math.PI / 2; add(cyl(0.2, 0.2, 0.27, 12), trim, x, 0.36, z, g).rotation.z = Math.PI / 2; }
  add(box(1.6, 0.07, 1.9), body, 0, 1.62, -0.25, g); // roof
  for (const [x, z, rx] of [[-0.78, 0.82, -0.45], [0.78, 0.82, -0.45], [-0.78, -1.2, 0.4], [0.78, -1.2, 0.4]]) { const p = add(box(0.07, 0.75, 0.07), body, x, 1.27, z, g); p.rotation.x = rx; }
  add(box(0.07, 0.68, 0.08), body, 0.78, 1.27, -0.2, g); add(box(0.07, 0.68, 0.08), body, -0.78, 1.27, -0.45, g);
  const ws = addN(new THREE.PlaneGeometry(1.56, 0.82), glass, 0, 1.3, 0.97, g); ws.rotation.x = -0.45 - Math.PI * 0 ; ws.rotation.x = -0.45; ws.userData.ndSkip = true; ws.renderOrder = 6;
  const rw = addN(new THREE.PlaneGeometry(1.56, 0.78), glass, 0, 1.3, -1.35, g); rw.rotation.x = 0.4; rw.userData.ndSkip = true; rw.renderOrder = 6;
  const sw = addN(new THREE.PlaneGeometry(1.9, 0.6), glass, 0.8, 1.3, -0.25, g); sw.rotation.y = Math.PI / 2; sw.userData.ndSkip = true; sw.renderOrder = 6;
  const bw = addN(new THREE.PlaneGeometry(0.72, 0.6), glass, -0.8, 1.3, -0.84, g); bw.rotation.y = -Math.PI / 2; bw.userData.ndSkip = true; bw.renderOrder = 6;
  // interior: seats, dash, wheel
  const seatM = toon({ color: '#3a3d44', roughness: 0.9 }), seatHot = toon({ color: '#4a3a36', roughness: 0.9 });
  for (const x of [-0.42, 0.42]) { add(box(0.56, 0.16, 0.6), seatHot, x, 0.98, 0.0, g); const b = add(box(0.56, 0.72, 0.14), seatHot, x, 1.36, -0.36, g); b.rotation.x = -0.18; }
  add(box(1.6, 0.18, 0.62), seatM, 0, 0.98, -0.95, g); add(box(1.6, 0.66, 0.14), seatM, 0, 1.33, -1.22, g);
  add(box(1.68, 0.3, 0.42), toon({ color: '#2a2c32' }), 0, 1.12, 0.78, g); const sw_ = add(new THREE.TorusGeometry(0.17, 0.025, 8, 24), dk, -0.42, 1.25, 0.52, g); sw_.rotation.x = -0.9;
  // driver door (hinge at the front edge, swings out to -x)
  const dr = grpAt(g, -0.93, 0, 0.72); G6.door = dr; add(box(0.07, 0.6, 1.18), body, 0, 0.62, -0.59, dr); add(box(0.06, 0.06, 1.15), body, 0, 1.62, -0.6, dr); add(box(0.06, 0.66, 0.06), body, 0, 1.3, -1.15, dr);
  const dw = addN(new THREE.PlaneGeometry(1.1, 0.6), glass, 0.0, 1.29, -0.58, dr); dw.rotation.y = Math.PI / 2; dw.userData.ndSkip = true; dw.renderOrder = 6; add(box(0.04, 0.04, 0.16), trim, -0.05, 0.82, -0.95, dr);
  // windshield glare + heat shimmer
  G6.glare = spr6(P.tex(P.radial('255,250,230', 1)), 2.4, 0, g, -0.1, 1.42, 1.12); G6.glare2 = spr6(G6.sunRays.material.map, 3.4, 0, g, -0.1, 1.42, 1.12);
  G6.heatPuffs = [0, 1, 2, 3, 4, 5].map((k) => spr6(softTex, 0.9, 0, g, -1.2, 1.2, 0.2, false)); }

// ================= FARM =================
const farm = grpAt(world, ...PL.FARM); G6.farm = farm;
const crackT = (seed, base = '#c8a87a', ln = '#6a4a2e') => { const [c, g] = cvs(1024, 1024), r = P.rng(seed); g.fillStyle = base; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 900; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,240,210' : '120,90,60'},${0.05 + r() * 0.06})`; g.beginPath(); g.arc(r() * 1024, r() * 1024, 6 + r() * 30, 0, 7); g.fill(); }
  // polygon plates: jittered grid points, draw cell edges
  const N = 9, P_ = []; for (let j = -1; j <= N; j++) for (let i = -1; i <= N; i++) P_.push([(i + 0.2 + r() * 0.6) * 1024 / N, (j + 0.2 + r() * 0.6) * 1024 / N]);
  const at = (i, j) => P_[(j + 1) * (N + 2) + (i + 1)];
  g.strokeStyle = ln; g.lineCap = 'round'; g.lineJoin = 'round';
  for (let j = -1; j < N; j++) for (let i = -1; i < N; i++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1); for (const e of [b, d]) { g.lineWidth = 5 + r() * 6; g.beginPath(); g.moveTo(...a); const mx = (a[0] + e[0]) / 2 + (r() - 0.5) * 30, my = (a[1] + e[1]) / 2 + (r() - 0.5) * 30; g.quadraticCurveTo(mx, my, ...e); g.stroke(); } }
  g.strokeStyle = 'rgba(255,240,210,0.35)'; g.lineWidth = 2; for (let j = -1; j < N; j++) for (let i = -1; i < N; i++) { const a = at(i, j), b = at(i + 1, j); g.beginPath(); g.moveTo(a[0] + 6, a[1] + 6); g.lineTo(b[0] + 6, b[1] + 6); g.stroke(); }
  return c; };
G6.crack = crackT(9);
{ addN(new THREE.PlaneGeometry(900, 900), toon({ map: texR(G6.crack, 160, 160), color: '#e8d2b0' }), 0, 0, 0, farm).rotation.x = -Math.PI / 2;
  // wilted crop rows (instanced stalks + drooping leaves), field x -22..22, z -6..-90
  const stalks = [], leaves = []; const r = P.rng(71);
  for (let xi = 0; xi < 30; xi++) for (let zi = 0; zi < 110; zi++) { const x = -22 + xi * 1.5 + (r() - 0.5) * 0.15, z = -6 - zi * 0.78 + (r() - 0.5) * 0.15, h = 0.9 + r() * 0.5, lean = (r() - 0.5) * 0.35 + 0.15; stalks.push([x, z, h, lean, r() * 6.28]);
    for (let k = 0; k < 4; k++) leaves.push([x, z, h * (0.35 + k * 0.16), r() * 6.28, 0.9 + r() * 0.8, r()]); }
  const sg = cyl(0.025, 0.035, 1, 5); sg.translate(0, 0.5, 0); const sIm = new THREE.InstancedMesh(sg, toon({ color: '#b8965a' }), stalks.length); sIm.castShadow = true; sIm.receiveShadow = true; farm.add(sIm);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  stalks.forEach(([x, z, h, lean, ry], i) => { e.set(lean, ry, lean * 0.5); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(1, h, 1)); sIm.setMatrixAt(i, m4); });
  const lg = new THREE.PlaneGeometry(0.11, 0.62, 1, 3); lg.translate(0, 0.31, 0); { const p = lg.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, 0.35 * (y / 0.62) ** 2); } lg.computeVertexNormals(); }
  const lIm = new THREE.InstancedMesh(lg, toon({ color: '#ffffff', side: THREE.DoubleSide }), leaves.length); lIm.castShadow = true; farm.add(lIm); const LC = ['#c8a050', '#b88a40', '#d8b868', '#a88a48', '#8a7a3a'];
  leaves.forEach(([x, z, y, ry, droop, c], i) => { e.set(droop + 0.6, ry, 0); q.setFromEuler(e); m4.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(1, 1, 1)); lIm.setMatrixAt(i, m4); lIm.setColorAt(i, new THREE.Color(LC[Math.floor(c * LC.length)])); });
  // barn + silo + fence + dead tree + dry pond
  const barn = grpAt(farm, 34, 0, -40, -0.3); add(box(12, 6, 16), toon({ map: texR(P.planks(33), 4, 2), color: '#c0443a' }), 0, 3, 0, barn);
  for (const s of [-1, 1]) { const rf = add(box(7.4, 0.25, 16.6), toon({ color: '#4a3a34' }), s * 3.3, 7.8, 0, barn); rf.rotation.z = -s * 0.62; }
  const gab = new THREE.Shape([new THREE.Vector2(-6, 0), new THREE.Vector2(6, 0), new THREE.Vector2(0, 4)].map((v) => v)); for (const z of [8.01, -8.01]) addN(new THREE.ShapeGeometry(gab), toon({ color: '#c0443a', side: THREE.DoubleSide }), 0, 6, z, barn);
  add(box(4, 4.2, 0.1), toon({ color: '#f4efe4' }), 0, 2.1, 8.06, barn); for (const s of [-1, 1]) { const x_ = addN(box(0.18, 5.6, 0.05), toon({ color: '#c0443a' }), 0, 2.1, 8.12, barn); x_.rotation.z = s * 0.76; }
  add(cyl(2.6, 2.6, 14, 24), toon({ color: '#c8ccd0', metalness: 0.4, roughness: 0.4 }), 44, 7, -50, farm); add(new THREE.SphereGeometry(2.6, 24, 10, 0, 6.3, 0, 1.57), toon({ color: '#c8ccd0', metalness: 0.4 }), 44, 14, -50, farm);
  for (let z = -2; z > -96; z -= 3) add(box(0.14, 1.2, 0.14), MAT.woodD, -24.5, 0.6, z, farm); for (const y of [0.5, 1.0]) add(box(0.06, 0.08, 94), MAT.woodD, -24.5, y, -49, farm);
  const deadTree = (parent, x, z, s = 1) => { const g = grpAt(parent, x, 0, z); g.scale.setScalar(s); const bk = toon({ color: '#6a5a4a' }); add(cyl(0.18, 0.32, 4, 7), bk, 0, 2, 0, g);
    for (let k = 0; k < 5; k++) { const a = k * 1.3, b = add(cyl(0.05, 0.12, 2.2, 6), bk, Math.cos(a) * 0.5, 3.6 + (k % 2) * 0.5, Math.sin(a) * 0.5, g); b.rotation.set(Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8); const c = add(cyl(0.02, 0.05, 1.1, 5), bk, Math.cos(a) * 1.2, 4.6 + (k % 2) * 0.5, Math.sin(a) * 1.2, g); c.rotation.set(Math.sin(a + 0.6) * 1.1, 0, -Math.cos(a + 0.6) * 1.1); } return g; };
  G6.deadTree = deadTree; deadTree(farm, -32, -20, 1.4); deadTree(farm, 18, -110, 1.8);
  const pond = addN(new THREE.CircleGeometry(14, 48), toon({ map: texR(crackT(11, '#a88a64', '#4a3220'), 3, 3), color: '#d8c0a0' }), -60, 0.03, -60, farm); pond.rotation.x = -Math.PI / 2;
  const pw = addN(new THREE.CircleGeometry(2.4, 32), new THREE.MeshStandardMaterial({ color: '#5a6a50', roughness: 0.1, metalness: 0.3 }), -58, 0.05, -61, farm); pw.rotation.x = -Math.PI / 2; pw.scale.set(1.3, 0.7, 1);
  // far hills
  for (let k = 0; k < 12; k++) { const h = addN(new THREE.SphereGeometry(60, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: k % 2 ? '#c8a878' : '#b89a6a' }), -300 + k * 60, -18, -320 - (k % 3) * 40, farm); h.scale.set(1.4, 0.5, 1); }
  // farmhouse
  house(farm, -40, 30, 1, { seed: 5, hue: 40, sat: 30, lig: 80, door: '#8a3a2a', garage: false, tree: false, porch: true }); }

// ================= SAVANNA / DRY GRASSLAND =================
const sav = grpAt(world, ...PL.SAV); G6.sav = sav;
{ addN(new THREE.PlaneGeometry(1200, 1200), toon({ map: texR(P.dirt(8), 260, 260), color: '#e6c890' }), 0, 0, 0, sav).rotation.x = -Math.PI / 2;
  const tg = new THREE.ConeGeometry(0.05, 0.6, 3); tg.translate(0, 0.3, 0); const N = 9000, im = new THREE.InstancedMesh(tg, toon({ color: '#ffffff' }), N); im.castShadow = false; sav.add(im); const r = P.rng(81), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  const GC = ['#d8b060', '#c8a050', '#e8c878', '#b89048', '#a8884a'];
  for (let k = 0; k < N; k++) { const x = (r() - 0.5) * 90, z = 10 - r() * 110; if (Math.hypot(x - 8, z + 26) < 7.5) { im.setMatrixAt(k, m4.makeScale(0, 0, 0)); continue; } e.set((r() - 0.5) * 0.6, r() * 6, (r() - 0.5) * 0.6); q.setFromEuler(e); const s = 0.6 + r() * 1.1;
    m4.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s * (0.6 + r() * 0.8), s)); im.setMatrixAt(k, m4); im.setColorAt(k, new THREE.Color(GC[k % GC.length])); }
  // acacia
  const acacia = (x, z, s = 1) => { const g = grpAt(sav, x, 0, z); g.scale.setScalar(s); const bk = toon({ color: '#5a4636' }); const t = add(cyl(0.22, 0.34, 3.4, 8), bk, 0, 1.7, 0, g); t.rotation.z = 0.08;
    for (const [a, l, tl] of [[0.3, 2.6, 0.7], [2.4, 2.4, 0.8], [4.2, 2.2, 0.65], [5.4, 2.0, 0.9]]) { const b = add(cyl(0.08, 0.16, l, 7), bk, Math.cos(a) * 0.5 * l * Math.sin(tl), 3.2 + 0.5 * l * Math.cos(tl), Math.sin(a) * 0.5 * l * Math.sin(tl), g); b.rotation.set(Math.sin(a) * tl, 0, -Math.cos(a) * tl); }
    const cm = [toon({ color: '#7a8a3a' }), toon({ color: '#8a9a48' }), toon({ color: '#6a7a34' })]; for (let k = 0; k < 14; k++) { const a = k * 2.4, rd = 0.6 + (k % 5) * 0.75; const c = add(new THREE.SphereGeometry(1.25, 12, 8), cm[k % 3], Math.cos(a) * rd, 4.7 + (k % 3) * 0.18, Math.sin(a) * rd, g); c.scale.set(1.25, 0.32, 1.25); }
    return g; };
  G6.acacia = acacia(0, -14, 1.25); acacia(-30, -60, 1.1); acacia(26, -85, 1.0); acacia(-55, -30, 0.9);
  // shrinking water hole
  const mud = addN(new THREE.CircleGeometry(7, 40), toon({ map: texR(crackT(13, '#9a7a58', '#4a3220'), 2, 2), color: '#c8a888' }), 8, 0.02, -26, sav); mud.rotation.x = -Math.PI / 2; mud.scale.set(1, 0.75, 1);
  const wat = addN(new THREE.CircleGeometry(4.6, 40), new THREE.MeshStandardMaterial({ color: '#6a8aa0', roughness: 0.08, metalness: 0.35 }), 8, 0.04, -26, sav); wat.rotation.x = -Math.PI / 2; G6.pool = wat;
  for (let k = 0; k < 18; k++) { const rk = add(new THREE.DodecahedronGeometry(0.4 + (k % 4) * 0.3, 0), toon({ color: ['#a8988a', '#8a7a6a', '#b8a898'][k % 3] }), -40 + (k * 37) % 80, 0.2, -10 - (k * 23) % 90, sav); rk.scale.y = 0.55; }
  for (let k = 0; k < 10; k++) { const m = addN(new THREE.ConeGeometry(30 + (k % 3) * 12, 26 + (k % 4) * 8, 6), toon({ color: k % 2 ? '#c89a6a' : '#b8885a' }), -280 + k * 60, 10, -380 - (k % 3) * 40, sav); m.scale.y = 0.6 + (k % 3) * 0.12; m.rotation.y = k; }
  G6.deadTree(sav, 30, -40, 1.2); }

// ================= GARDEN (backyard bed, wilting) =================
const gard = grpAt(world, ...PL.GARD); G6.gard = gard;
{ addN(new THREE.PlaneGeometry(80, 80), toon({ map: texR(P.grass(6), 30, 30), color: '#c8b878' }), 0, 0, 0, gard).rotation.x = -Math.PI / 2;
  add(woodFence(24), FENCEB, -12, 0, -4.2, gard); house(gard, 6, -14, 1, { seed: 3, hue: 30, sat: 40, lig: 78, door: '#2e5ea8', garage: false, tree: false, porch: false });
  const bed = grpAt(gard, 0, 0, -1.5); for (const [w, d, x, z] of [[4.2, 0.12, 0, 0.9], [4.2, 0.12, 0, -0.9], [0.12, 1.92, 2.04, 0], [0.12, 1.92, -2.04, 0]]) add(box(w, 0.36, d), toon({ map: texR(P.planks(44), 1, 1), color: '#b08a5a' }), x, 0.18, z, bed);
  addN(new THREE.PlaneGeometry(4.0, 1.7), toon({ map: texR(crackT(15, '#a88664', '#4a3220'), 1.5, 0.7), color: '#e0c8a8' }), 0, 0.33, 0, bed).rotation.x = -Math.PI / 2;
  const stemM = toon({ color: '#8a8a42' }), leafM = toon({ color: '#a88a42', side: THREE.DoubleSide }), headM = [toon({ color: '#a8643a' }), toon({ color: '#b88a3a' }), toon({ color: '#8a4a3a' })];
  G6.wilt = []; const r = P.rng(91); for (let k = 0; k < 11; k++) { const x = -1.7 + k * 0.34 + (r() - 0.5) * 0.08, z = (k % 2 ? 0.35 : -0.3) + (r() - 0.5) * 0.1; if (Math.abs(x - 0.15) < 0.25) continue; const g = grpAt(bed, x, 0.33, z); const h = 0.6 + r() * 0.35;
    const st = add(cyl(0.012, 0.018, h, 5), stemM, 0, h / 2, 0, g); const hg = grpAt(g, 0, h, 0); hg.rotation.z = 1.6 + (r() - 0.5) * 0.5; hg.rotation.y = r() * 6; add(new THREE.ConeGeometry(0.09, 0.08, 10), headM[k % 3], 0.06, 0, 0, hg).rotation.z = -Math.PI / 2;
    for (let j = 0; j < 3; j++) { const l = add(new THREE.PlaneGeometry(0.06, 0.22), leafM, 0, h * (0.3 + j * 0.2), 0, g); l.rotation.set(2.4, j * 2.1, 0); } G6.wilt.push(g); }
  const can = grpAt(gard, 2.8, 0, -0.2); add(cyl(0.16, 0.18, 0.36, 14), toon({ color: '#3a8a6a', metalness: 0.3 }), 0, 0.18, 0, can); const sp = add(cyl(0.02, 0.03, 0.45, 6), toon({ color: '#3a8a6a' }), 0.22, 0.3, 0, can); sp.rotation.z = -0.9;
  for (let k = 0; k < 6; k++) wtree(gard, -9 + k * 4, -10 - (k % 2) * 3, 1.2, { cols: ['#a89a48', '#b8a050', '#988a40'] }); }

// ================= STANDING FAN (living room) + bright window sky =================
{ const g = grpAt(G5.liv, 2.45, 0, -0.95); G6.fan = g; const wm = toon({ color: '#f4f4f0', roughness: 0.4 }), bl = toon({ color: '#a8d0f0', roughness: 0.3, transparent: true, opacity: 0.85 });
  add(cyl(0.26, 0.3, 0.05, 20), wm, 0, 0.03, 0, g); add(cyl(0.025, 0.025, 1.15, 8), wm, 0, 0.6, 0, g); const hd = grpAt(g, 0, 1.22, 0); G6.fanHead = hd; add(box(0.16, 0.16, 0.22), wm, 0, 0, -0.1, hd);
  const cage = grpAt(hd, 0, 0, 0.04); for (const z of [-0.03, 0.06]) addN(new THREE.TorusGeometry(0.27, 0.008, 6, 40), wm, 0, 0, z, cage); for (let k = 0; k < 12; k++) { const sp = addN(box(0.006, 0.54, 0.006), wm, 0, 0, 0.065, cage); sp.rotation.z = k * Math.PI / 12; }
  const bg = grpAt(hd, 0, 0, 0.015); G6.blades = bg; for (let k = 0; k < 3; k++) { const b = addN(new THREE.CircleGeometry(0.13, 12, -0.45, 0.9), bl, 0, 0, 0, bg); b.rotation.z = k * 2.094; b.position.set(0, 0, 0); } addN(new THREE.SphereGeometry(0.04, 10, 8), wm, 0, 0, 0.02, bg); }

// ================= COAST additions: waterfront houses, palms, vapour, growing cumulus, storm deck, lightning =================
{ const r = P.rng(97), cols = ['#f4e2c0', '#e8c8c0', '#c8e0e8', '#f2d890', '#e8f0e0'], roofs = ['#c8643a', '#3a6a8a', '#8a3a2a'];
  G6.front = grpAt(coast, 0, 0, 0);
  for (let k = 0; k < 18; k++) { const z = -60 + k * 7.2, d = 15.5 + (k % 3) * 1.2, x = xc(z) + d, h = coastH(x, z); const w = 4.2, hh = 3.4 + (k % 4) * 1.3; const g = grpAt(G6.front, x, h, z, Math.PI / 2 * 0); add(box(w, hh, 5.2), toon({ color: cols[k % 5] }), 0, hh / 2, 0, g);
    const rf = add(new THREE.ConeGeometry(3.9, 1.6, 4), toon({ color: roofs[k % 3] }), 0, hh + 0.8, 0, g); rf.rotation.y = Math.PI / 4; add(box(0.05, 1.0, 0.9), toon({ color: '#5a8ac8' }), -w / 2 - 0.01, 1.4, 0, g); add(box(0.05, 1.8, 1.0), toon({ color: '#6a4428' }), -w / 2 - 0.01, 0.9, 1.6, g); }
  G6.palms = []; for (let k = 0; k < 9; k++) { const z = -50 + k * 13 + (k % 2) * 3, x = xc(z) + 6 + (k % 3) * 2.5, h0 = coastH(x, z), pg = grpAt(coast, x, h0, z); const h = 7 + (k % 3) * 1.5;
    for (let j = 0; j < 8; j++) { const t = j / 8; add(cyl(0.2 - t * 0.07, 0.24 - t * 0.07, h / 8 + 0.05, 8), toon({ color: j % 2 ? '#8a6a44' : '#7a5a38' }), -Math.pow(t, 2) * 1.4, t * h + h / 16, 0, pg); }
    for (let j = 0; j < 7; j++) { const a = j / 7 * Math.PI * 2, lf = add(new THREE.SphereGeometry(1, 10, 6), toon({ color: j % 2 ? '#7a9a3a' : '#8aa844' }), -1.4 + Math.cos(a) * 1.5, h - 0.2, Math.sin(a) * 1.5, pg); lf.scale.set(2.0, 0.15, 0.5); lf.rotation.y = -a; lf.rotation.z = -0.35; } G6.palms.push(pg); }
  // vapour (points rising off the sea)
  const N = 700, geo = new THREE.BufferGeometry(), pos = new Float32Array(N * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pm = new THREE.PointsMaterial({ map: softTex, size: 1.2, color: '#ffffff', transparent: true, opacity: 0.0, depthWrite: false, sizeAttenuation: true, fog: true }); const pts = new THREE.Points(geo, pm); pts.frustumCulled = false; coast.add(pts);
  const V = []; for (let k = 0; k < N; k++) V.push({ x: (r() - 0.5) * 60, z: (r() - 0.5) * 80, ph: r(), sp: 0.6 + r() * 0.8 }); G6.vap = { pts, pos, V, pm };
  // growing cumulus over the sea
  const cu = grpAt(coast, -40, 30, -10); G6.cumulus = cu; const cm = toon({ color: '#ffffff', roughness: 1, emissive: '#a0a4b0' });
  for (let k = 0; k < 26; k++) { const a = k * 2.4, rd = (k % 7) * 2.2, y = (k % 5) * 3.2 + (k > 18 ? 10 : 0); const b = addN(new THREE.IcosahedronGeometry(4 + (k % 3) * 1.6, 2), cm, Math.cos(a) * rd, y, Math.sin(a) * rd, cu); b.userData.y = y; }
  // storm: dark cloud deck (spiral) + towers + lightning bolts
  const [sc, sg] = cvs(1024, 1024); sg.translate(512, 512); for (let k = 0; k < 2600; k++) { const t = k / 2600, a = t * Math.PI * 9 + (k % 7) * 0.2, rd = 30 + t * 470 + (k % 13) * 4; const x = Math.cos(a) * rd, y = Math.sin(a) * rd;
    const gr = sg.createRadialGradient(x, y, 0, x, y, 26 + t * 40); gr.addColorStop(0, `rgba(${90 + t * 60},${96 + t * 60},${110 + t * 60},${0.5 * (1 - t * 0.6)})`); gr.addColorStop(1, 'rgba(80,86,100,0)'); sg.fillStyle = gr; sg.fillRect(x - 70, y - 70, 140, 140); }
  const deck = addN(new THREE.CircleGeometry(260, 64), new THREE.MeshBasicMaterial({ map: P.tex(sc), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, color: '#9aa0b0' }), -120, 48, 0, coast); deck.rotation.x = Math.PI / 2; deck.userData.ndSkip = true; G6.deck = deck;
  const stM = toon({ color: '#6a7080', roughness: 1, emissive: '#2e3442' }); G6.towers = grpAt(coast, -110, 0, 0); for (let k = 0; k < 40; k++) { const a = k * 2.4, rd = 20 + (k % 9) * 14, b = addN(new THREE.IcosahedronGeometry(9 + (k % 4) * 3, 2), stM, Math.cos(a) * rd, 28 + (k % 5) * 6, Math.sin(a) * rd * 1.3, G6.towers); b.scale.y = 0.8; }
  const bM = basic6('#f4f8ff', { fog: false }); G6.bolts = [0, 1, 2].map((k) => { const g = grpAt(coast, -60 - k * 40, 0, -30 + k * 35); let p = [0, 46, 0]; const rq = P.rng(200 + k); for (let j = 0; j < 9; j++) { const q_ = [p[0] + (rq() - 0.5) * 6, p[1] - 5.2, p[2] + (rq() - 0.5) * 6]; const A = new THREE.Vector3(...p), B = new THREE.Vector3(...q_), L = A.distanceTo(B);
      const s = addN(cyl(0.18, 0.18, L, 4), bM, (p[0] + q_[0]) / 2, (p[1] + q_[1]) / 2, (p[2] + q_[2]) / 2, g); s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); s.userData.ndSkip = true; p = q_; } g.visible = false; return g; });
  G6.boltGlow = spr6(softTex, 60, 0, coast, -80, 30, 0); }

// ================= UNDERWATER: warm top layer + fish school (2D card instances) =================
{ const [c, g] = cvs(512, 256); const fish = (ox, body, fin, stripe) => { g.save(); g.translate(ox + 128, 128); g.lineJoin = 'round'; g.lineWidth = 10; g.strokeStyle = '#1a1418';
    g.fillStyle = fin; g.beginPath(); g.moveTo(-70, 0); g.lineTo(-118, -46); g.lineTo(-108, 0); g.lineTo(-118, 46); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = body; g.beginPath(); g.ellipse(0, 0, 86, 52, 0, 0, 7); g.fill(); g.stroke(); if (stripe) { g.save(); g.beginPath(); g.ellipse(0, 0, 86, 52, 0, 0, 7); g.clip(); g.fillStyle = stripe; g.fillRect(-20, -60, 22, 120); g.fillRect(34, -60, 16, 120); g.restore(); g.beginPath(); g.ellipse(0, 0, 86, 52, 0, 0, 7); g.stroke(); }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(50, -12, 14, 0, 7); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#1a1418'; g.beginPath(); g.arc(54, -12, 6, 0, 7); g.fill(); g.restore(); };
  fish(0, '#f28a3a', '#e86a2a', '#ffffff'); fish(256, '#5ab0e8', '#f2c84a', null);
  const t = P.tex(c); const N = 70, geo = new THREE.PlaneGeometry(1, 0.5); const uv = new Float32Array(N); const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6 }), N);
  im.frustumCulled = false; im.castShadow = false; under.add(im); for (let k = 0; k < N; k++) uv[k] = k % 3 === 0 ? 1 : 0; geo.setAttribute('cell', new THREE.InstancedBufferAttribute(uv, 1));
  im.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvMapUv = vec2(vMapUv.x * 0.5 + cell * 0.5, vMapUv.y);'); };
  const r = P.rng(303), F = []; for (let k = 0; k < N; k++) F.push({ ox: (r() - 0.5) * 7, oy: (r() - 0.5) * 2.6, oz: (r() - 0.5) * 4, ph: r() * 6.28, s: 0.45 + r() * 0.3 }); G6.fish = { im, F };
  G6.warmLayer = addN(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: '#ffb060', transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide, fog: false }), 0, 13.5, 0, under); G6.warmLayer.rotation.x = Math.PI / 2; G6.warmLayer.userData.ndSkip = true; }

// apply the heat look to the reused sets
dryify(G4.sub, 0.55); dryify(G4.cx, 0.55); dryify(G5.liv, 0.6); dryify(office, 0.55);
// temp signs placed on the hero street + city corner
tempSign(G4.sub, 6.55, -13.5, -Math.PI / 2, 1);  tempSign(G4.cx, 5.7, 9.6, -Math.PI / 2, 1);

// ---------- per-frame ----------
const _cq = new THREE.Quaternion(), _m6 = new THREE.Matrix4(), _v6 = new THREE.Vector3(), _s6 = new THREE.Vector3();
window.__ws6 = (Wd, f, L) => { const t = f / 30;
  // space
  SUNU.t.value = t; SUNU.heat.value = Wd.heat || 0; const hk = Wd.heat || 0;
  G6.sunGlow[0].material.opacity = 0.7 + 0.5 * hk; G6.sunGlow[1].material.opacity = 0.2 + 0.3 * hk; G6.sunGlow[0].scale.setScalar(40 * (3.0 + 1.6 * hk)); G6.sunGlow[1].scale.setScalar(40 * (4.5 + 2 * hk));
  G6.sunRays.material.opacity = 0.35 + 0.5 * hk; G6.sunRays.material.rotation = t * 0.04; G6.prom.forEach((p, i) => { const s = 1 + 0.15 * Math.sin(t * 1.3 + i * 2) + 0.4 * hk; p.scale.set(s, s, 1); });
  G6.flare.material.opacity = Wd.flare || 0; G6.flare.scale.setScalar(40 * (3 + 6 * (Wd.flare || 0)));
  G6.earths.forEach((E_, i) => { const on = (Wd.earths || [1, 0])[i]; E_.g.visible = !!on; E_.g.rotation.y = (Wd.earthRot ?? 0.6) + f * 0.0016; E_.cl.rotation.y = f * 0.0008; E_.cl.visible = !Wd.noCl6; E_.em.visible = !Wd.noEm6; E_.U.k.value = Wd.rimK ?? 1; E_.U.warm.value = (Wd.warm || [0, 0])[i] || 0;
    const th = Wd.ice ?? 0.5; for (const c of E_.caps) { if (Math.abs(c.userData.th - th) > 0.004) { c.geometry.dispose(); c.geometry = new THREE.SphereGeometry(E_.R * 1.003, 96, 12, 0, Math.PI * 2, 0, Math.max(0.02, th)); c.userData.th = th; } }
    E_.em.material.color.set(Wd.earthTint || '#ffffff'); const wk = (Wd.warm || [0, 0])[i] || 0; if (wk) E_.em.material.color.lerp(new THREE.Color('#ff7a30'), wk * 0.75); });
  raysUpdate(Wd, f);
  // temp signs
  if (Wd.temp !== undefined) G6.temps.forEach((b) => setBoard(b, 't' + Wd.temp, (g, w, h) => drawTemp(g, w, h, Wd.temp)));
  // office ACs
  G6.acs.forEach((a, i) => { const err = Wd.acErr && i === 2; a.flap.rotation.x = err ? 0.1 : 0.35 + 0.12 * Math.sin(f * 0.25 + i); a.led.material.color.set(err ? (f % 10 < 7 ? '#ff2a1a' : '#4a0a08') : '#3aff6a');
    const txt = err ? (f % 10 < 7 ? 'E5' : '') : '16°'; setBoard(a.disp, txt, (g, w, h) => { g.fillStyle = '#0a0c0e'; g.fillRect(0, 0, w, h); g.fillStyle = err ? '#ff3a1e' : '#5ad0ff'; g.font = '900 50px Arial'; g.textAlign = 'center'; g.fillText(txt, w / 2, 50); }); });
  G6.acSmoke.forEach((s, k) => { const sm = Wd.acSmoke || 0, ph = (t * 0.6 + k / 3) % 1; s.material.opacity = sm * 0.55 * (1 - ph); s.position.set(3.1 + 0.25 * Math.sin(ph * 5 + k), 2.6 + ph * 0.35, 0.45 + ph * 0.75); s.scale.setScalar(0.25 + ph * 0.6); });
  // control room
  if (Wd.gridLoad !== undefined) { const wn = Wd.gridLoad > 0.9; setBoard(G6.wall, 'w' + Wd.gridLoad.toFixed(2) + (wn ? Math.floor(f / 6) % 2 + '' + Math.floor(f / 8) % 2 : ''), (g, w, h) => drawGridWall(g, w, h, { load: Wd.gridLoad, warn: wn, f }));
    G6.mons.forEach((b, k) => setBoard(b, 'm' + k + (wn ? Math.floor(f / 7 + k) % 2 : 'x'), (g, w, h) => drawMon(g, w, h, k, wn, f)));
    G6.side.forEach((b, k) => setBoard(b, 's' + k + (wn ? Math.floor(f / 9) % 2 : ''), (g, w, h) => { g.fillStyle = '#0a1420'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8f4ff'; g.font = '900 56px Arial Black, Arial'; g.textAlign = 'center'; g.fillText(k ? 'TEMP' : 'AC USE', w / 2, 80);
      g.fillStyle = k ? '#ff5a2a' : '#ffa020'; g.font = '900 150px Arial Black, Arial'; g.fillText(k ? '46°' : '+38%', w / 2, 270); })); }
  // skyline flicker
  { const fl = Wd.flick || 0; for (let i = 0; i < G6.skyMats.length; i++) { const on = fl ? (Math.sin(f * 1.7 + i * 2.3) + Math.sin(f * 0.61 + i) > -0.2 * fl ? 1 : 0.35) : 1; G6.skyMats[i].emissiveIntensity = (Wd.skyGlow ?? 0) * on; } }
  // hero car
  G6.door.rotation.y = (Wd.carDoor || 0) * 1.05; G6.glare.material.opacity = Wd.glare || 0; G6.glare2.material.opacity = (Wd.glare || 0) * 0.8; G6.glare2.material.rotation = t * 0.1;
  G6.heatPuffs.forEach((s, k) => { const hp = Wd.carHeat || 0, ph = (t * 0.7 + k / 6) % 1; s.material.opacity = hp * 0.22 * Math.sin(ph * Math.PI); s.position.set(-1.0 - ph * 1.0, 1.0 + ph * 1.2 + 0.1 * Math.sin(k), 0.3 - 0.5 * (k % 3) / 2); s.scale.setScalar(0.6 + ph * 1.2); s.material.color.set('#fff2e0'); });
  if (G4.lotCars) G4.lotCars.forEach((c, i) => { c.visible = !Wd.lotEmpty || i === 0 || i === 6; }); if (G4.liftCar) G4.liftCar.visible = !Wd.lotEmpty; if (G4.container) G4.container.visible = !Wd.lotEmpty; if (G4.crates) G4.crates.forEach((c) => { c.visible = !Wd.lotEmpty; });
  // savanna pool + garden wilt + fan
  G6.pool.scale.set(Wd.pool ?? 1, (Wd.pool ?? 1) * 0.72, 1);
  G6.wilt.forEach((g, i) => { g.rotation.z = (Wd.wilt || 0) * (0.25 + 0.15 * (i % 3)) * (i % 2 ? 1 : -1); });
  G6.blades.rotation.z = -f * 0.9; G6.fanHead.rotation.y = -0.85 + 0.25 * Math.sin(f * 0.05);
  // coast: flood, vapour, cumulus, storm
  if (!G6.seaMesh) coast.traverse((o) => { if (o.geometry === G3.sea.geo) G6.seaMesh = o; }); if (G6.seaMesh) G6.seaMesh.position.y = 0.15 + (Wd.seaRise || 0);
  { const V = Wd.vapor || 0, Q = G6.vap; Q.pts.visible = V > 0; Q.pm.opacity = 0.35 * V; if (V > 0) { const c = Wd.vapCtr || [0, 0, 0]; Q.V.forEach((p, k) => { const ph = (t * 0.12 * p.sp + p.ph) % 1; Q.pos[k * 3] = c[0] + p.x + 1.5 * Math.sin(t * 0.7 + k); Q.pos[k * 3 + 1] = 0.6 + ph * 22; Q.pos[k * 3 + 2] = c[2] + p.z + 2 * ph; }); Q.pts.geometry.attributes.position.needsUpdate = true; } }
  { const cg = Wd.cloudGrow; G6.cumulus.visible = cg !== undefined; if (cg !== undefined) { G6.cumulus.position.set(...(Wd.cuPos || [-40, 30, -10])); G6.cumulus.children.forEach((b, k) => { const kk = c6(cg * 1.6 - (b.userData.y / 22) * 0.6); b.scale.setScalar(0.05 + 0.95 * kk); b.position.y = b.userData.y * (0.4 + 0.6 * cg); }); } }
  { const st = Wd.storm || 0; G6.deck.visible = G6.towers.visible = st > 0; G6.deck.rotation.z = f * 0.004; G6.deck.material.opacity = st; G6.towers.position.x = -110 + (Wd.stormX || 0);
    G6.towers.children.forEach((b) => { b.material.color.set(st > 0.5 ? '#8a92a4' : '#a0a8b8'); }); const bo = Wd.bolt ?? -1; G6.bolts.forEach((b, k) => { b.visible = bo === k; }); G6.boltGlow.material.opacity = bo >= 0 ? 0.6 : 0; if (bo >= 0) G6.boltGlow.position.copy(G6.bolts[bo].position).add(new THREE.Vector3(0, 30, 0)); }
  // underwater
  { const w = Wd.warmSea || 0; G6.warmLayer.material.opacity = 0.32 * w; const Q = G6.fish; Q.im.visible = !!Wd.fish; if (Wd.fish) { const [cx_, cy_, cz_] = Wd.fish; camera.getWorldQuaternion(_cq);
      Q.F.forEach((p, k) => { const sx = cx_ + p.ox + 0.6 * Math.sin(t * 0.9 + p.ph), sy = cy_ + p.oy + 0.25 * Math.sin(t * 1.7 + p.ph * 2), sz = cz_ + p.oz + 0.4 * Math.cos(t * 0.8 + p.ph); _s6.set(-p.s * (1 + 0.06 * Math.sin(t * 8 + p.ph)), p.s, p.s); _m6.compose(_v6.set(sx, sy, sz), _cq, _s6); Q.im.setMatrixAt(k, _m6); }); Q.im.instanceMatrix.needsUpdate = true; } }
  // SPACE scale (reused)
  scaleG.visible = !!Wd.scaleOn; if (Wd.scaleOn) window.__scale(Wd.scaleTh || 0); if (G6.panEarth) G6.panEarth.visible = !Wd.scaleOn; G6.scaleIn.visible = G6.scaleOut.visible = !!Wd.scaleOn;
};
// ---------- balance-scale payloads (IN: sunlight ball, OUT: heat arrows) ----------
{ const pi = grpAt(pans[0], 0, 0.25, 0); G6.scaleIn = pi; addN(new THREE.SphereGeometry(2.5, 32, 20), basic6('#ffd060'), 0, 2.75, 0, pi); spr6(P.tex(P.radial('255,200,100', 1)), 7, 0.7, pi, 0, 2.75, 0);
  const po = grpAt(pans[1], 0, 0.25, 0); G6.scaleOut = po; const rm = basic6('#ff5a3a'); for (let k = 0; k < 5; k++) { const a = k * 1.256, x = Math.cos(a) * 1.5, z = Math.sin(a) * 1.5; addN(cyl(0.24, 0.24, 2.4, 8), rm, x, 1.2, z, po); addN(new THREE.ConeGeometry(0.62, 1.0, 10), rm, x, 2.9, z, po); }
  G6.panEarth = pans[0].children.find((c) => c.geometry && c.geometry.type === 'SphereGeometry'); }
// ---------- CX: mini-mart storefront (building face x = 9, faces -x) + street-name sign ----------
{ const g = grpAt(G4.cx, 8.93, 0.16, 15, -Math.PI / 2); G6.store = g;
  const [c, sg] = cvs(1024, 220); sg.fillStyle = '#c8302a'; sg.fillRect(0, 0, 1024, 220); sg.fillStyle = '#ffffff'; sg.font = '900 140px Arial Black, Arial'; sg.textAlign = 'center'; sg.fillText('MINI MART', 512, 162);
  addN(new THREE.PlaneGeometry(6.4, 1.38), toon({ map: P.tex(c) }), 0, 3.6, 0.03, g);
  const aw = new THREE.PlaneGeometry(7.0, 1.7), [ac, ag] = cvs(512, 128); for (let k = 0; k < 16; k++) { ag.fillStyle = k % 2 ? '#f4f2ec' : '#2f9e8f'; ag.fillRect(k * 32, 0, 32, 128); }
  const awn = add(aw, toon({ map: P.tex(ac), side: THREE.DoubleSide }), 0, 2.75, 0.75, g); awn.rotation.x = -1.0;
  add(box(1.5, 2.3, 0.1), toon({ color: '#2a2c32' }), 0, 1.15, 0.03, g); addN(new THREE.PlaneGeometry(1.3, 2.1), new THREE.MeshStandardMaterial({ color: '#8ab0c8', roughness: 0.1, metalness: 0.4 }), 0, 1.1, 0.09, g);
  const pst = (x, t1, t2, col) => { const [pc, pg] = cvs(400, 300); pg.fillStyle = '#ffffff'; pg.fillRect(0, 0, 400, 300); pg.fillStyle = col; pg.font = '900 84px Arial Black, Arial'; pg.textAlign = 'center'; pg.fillText(t1, 200, 120); pg.fillText(t2, 200, 230); addN(new THREE.PlaneGeometry(1.3, 0.98), toon({ map: P.tex(pc) }), x, 1.45, 0.05, g); };
  for (const x of [-2.4, 2.4]) addN(new THREE.PlaneGeometry(2.2, 2.0), new THREE.MeshStandardMaterial({ color: '#6a8aa0', roughness: 0.1, metalness: 0.4 }), x, 1.3, 0.04, g);
  pst(-2.4, 'A/C', 'INSIDE', '#2e7ed0'); pst(2.4, 'COLD', 'DRINKS', '#c8302a');
  // street sign pole on the far corner (thin shadow gag)
  const sp_ = grpAt(G4.cx, -6.2, 0.16, -21); G6.streetSign = sp_; add(cyl(0.05, 0.05, 3.3, 8), toon({ color: '#3a7a4a' }), 0, 1.65, 0, sp_);
  for (const [t, ry, y] of [['MAIN ST', 0, 3.1], ['5TH AVE', Math.PI / 2, 2.8]]) { const [nc, ng] = cvs(512, 128); ng.fillStyle = '#1e7a4a'; ng.fillRect(0, 0, 512, 128); ng.strokeStyle = '#ffffff'; ng.lineWidth = 8; ng.strokeRect(8, 8, 496, 112); ng.fillStyle = '#ffffff'; ng.font = '900 76px Arial Black, Arial'; ng.textAlign = 'center'; ng.fillText(t, 256, 92);
    const pl = add(new THREE.BoxGeometry(1.1, 0.27, 0.03), [toon({ color: '#1e7a4a' }), toon({ color: '#1e7a4a' }), toon({ color: '#1e7a4a' }), toon({ color: '#1e7a4a' }), toon({ map: P.tex(nc) }), toon({ map: P.tex(nc) })], 0, y, 0, sp_); pl.rotation.y = ry; } }
