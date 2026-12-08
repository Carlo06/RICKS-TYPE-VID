import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as P2 from './paint2.js';
import * as PL from './places.js';
import * as P3 from './paint3.js';
import * as P4 from './paint4.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 1080, H = 1920;
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vec4 pp = vec4(position,1.); vec3 nn = normal;
#ifdef USE_INSTANCING
 pp = instanceMatrix*pp; nn = mat3(instanceMatrix)*nn;
#endif
 vN = normalize(normalMatrix*nn); vec4 mv = modelViewMatrix*pp; vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 }, stars: { value: 0 }, spin: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize, stars, spin; varying vec3 vP;
    float hh(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7)))*43758.5453); }
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      if (stars > 0.) { float cs = cos(spin), sn = sin(spin); vec3 q = vec3(cs*vP.x - sn*vP.y, sn*vP.x + cs*vP.y, vP.z); vec3 g = q*220.; vec3 id = floor(g); float r = hh(id); vec3 f = fract(g)-.5; float d = length(f);
        float st = step(.985, r) * smoothstep(.22, .05, d) * (.5+.5*hh(id+3.)); c += vec3(st) * stars * smoothstep(-.05, .25, vP.y + (stars>1.5?1.:0.)); }
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);

const V3 = (a) => new THREE.Vector3(...a);
// ---------- world ----------
const DECK = 0;
const world = new THREE.Group(); scene.add(world);
const texR = (c, rx_, ry_) => { const t = P.tex(c, 1, 1); t.repeat.set(rx_, ry_); return t; };
const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const hgt = (x, z) => { const d = Math.hypot(x, z); return smooth(70, 260, d) * (7 * Math.sin(x * 0.011 + 0.7) * Math.cos(z * 0.009) + 5 * Math.sin((x - z) * 0.006 + 2) + 9) + smooth(500, 900, d) * 25; };
window.hgt = hgt;
// merge simple geometries (non-indexed)
const merge = (list) => { const pos = [], nor = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g; };
const tr = (g, x, y, z, sx = 1, sy = 1, sz = 1, ry = 0) => { g.scale(sx, sy, sz); if (ry) g.rotateY(ry); g.translate(x, y, z); return g; };
const flameGlowTex = P.tex(P.radial('255,190,90', 0.9));
const glows = []; let glowId = 0;
const glowAt = (x, y, z, parent, s = 1) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  sp.position.set(x, y, z); sp.scale.set(s, s, s); sp.id2 = glowId++; parent.add(sp); glows.push(sp); return sp; };
const lampAt = (x, y, z, parent, s = 1) => { // oil lamp: glass chimney + flame + glow
  add(new THREE.CylinderGeometry(0.07 * s, 0.09 * s, 0.05 * s, 10), M2.iron, x, y, z, parent, { cast: false });
  add(new THREE.SphereGeometry(0.075 * s, 10, 8), toon({ color: '#c9a040' }), x, y + 0.08 * s, z, parent, { cast: false });
  const f = add(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.2 * s, 10), new THREE.MeshBasicMaterial({ color: '#fff0c0' }), x, y + 0.24 * s, z, parent, { cast: false }); f.userData.ndSkip = false;
  return glowAt(x, y + 0.24 * s, z, parent, 1.2 * s); };
const beamMat = new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
const beams = [];
const lightBeam = (x, y, z, len, rot, parent, w = 0.3, mat = beamMat) => { const m = add(new THREE.CylinderGeometry(w * 0.7, w, len, 10, 1, true), mat, x, y, z, parent, { cast: false }); m.rotation.set(rot[0], rot[1], rot[2]); m.userData.ndSkip = true; beams.push(m); return m; };

// ================= OKTOBERFEST WORLD =================
const lerpN = (a, b, t) => a + (b - a) * t;
const MAT = {
  grass: toon({ map: texR(P.grass(6), 220, 220), color: '#b4c070' }), dirt: toon({ map: texR(P.dirt(7), 40, 2), color: '#b89a72' }),
  rail: toon({ color: '#f4f2ec' }), wood: toon({ color: '#8a6038' }), woodD: toon({ color: '#5a3a24' }), woodL: toon({ color: '#b08458' }),
  cobble: toon({ map: texR(P3.cobble(2), 4, 30), color: '#c8c0b4' }), roofT: toon({ map: texR(P.roof(9), 3, 3), color: '#c07058' }),
  gold: new THREE.MeshStandardMaterial({ color: '#d8a838', roughness: 0.35, metalness: 0.8 }), red: toon({ color: '#a8222a' }),
  glass: new THREE.MeshBasicMaterial({ color: '#2a3040' }), winLit: new THREE.MeshBasicMaterial({ color: '#ffc874' }), white: toon({ color: '#f4f2ec' }),
  hay: toon({ color: '#d8b860' }), iron: toon({ color: '#3a3836' }), canvas: toon({ color: '#f2ece0' }),
};
const stripeT = (a, b, n = 8, w = 256, h = 256) => { const [c, g] = cvs(w, h); for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * w / n, 0, w / n + 1, h); } return c; };
const lozT = () => { const [c, g] = cvs(256, 256); g.fillStyle = '#f6f6f6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2e7ed0';
  for (let y = -1; y < 9; y++) for (let x = -1; x < 9; x++) if ((x + y) % 2 === 0) { const cx = x * 32 + (y % 2) * 16, cy = y * 32; g.beginPath(); g.moveTo(cx, cy - 16); g.lineTo(cx + 16, cy); g.lineTo(cx, cy + 16); g.lineTo(cx - 16, cy); g.fill(); } return c; };
const textT = (lines, o = {}) => { const W_ = o.w || 1024, H_ = o.h || 256, [c, g] = cvs(W_, H_); g.fillStyle = o.bg || '#f2e6c8'; g.fillRect(0, 0, W_, H_);
  if (o.border !== false) { g.strokeStyle = o.bd || '#5a3418'; g.lineWidth = o.bw || 14; g.strokeRect(8, 8, W_ - 16, H_ - 16); }
  g.fillStyle = o.fg || '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => { const [t, sz] = Array.isArray(ln) ? ln : [ln, o.size || 110]; g.font = `bold ${sz}px Georgia, serif`; g.fillText(t, W_ / 2, H_ * (i + 0.5) / lines.length + (o.dy || 0)); }); return c; };
const stdT = (c, rx_ = 1, ry_ = 1, extra = {}) => toon({ map: texR(c, rx_, ry_), ...extra });
const gable = (parent, x, z, w, d, h, rh, mat, roofMat, ry = 0) => { // house body + pitched roof, ridge along z
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); add(tbox(w, h, d, 3), mat, 0, h / 2, 0, g);
  const sh = new THREE.Shape([new THREE.Vector2(-w / 2 - 0.3, 0), new THREE.Vector2(w / 2 + 0.3, 0), new THREE.Vector2(0, rh)]); const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -d / 2 - 0.3);
  const r = add(rg, roofMat, 0, h, 0, g); return g; };
const confettiSys = (() => { const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), r = P.rng(5), pal = ['#e84a5a', '#f2c84a', '#4aa8e8', '#f4f4f4', '#6ad08a', '#c86ae0'].map((x) => new THREE.Color(x));
  for (let i = 0; i < n; i++) { pos[i * 3] = r() * 16 - 8; pos[i * 3 + 1] = r() * 8; pos[i * 3 + 2] = r() * 16 - 8; const c = pal[i % pal.length]; col.set([c.r, c.g, c.b], i * 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const m = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.1, vertexColors: true, transparent: true, depthWrite: false })); m.userData.base = pos.slice(); m.frustumCulled = false; scene.add(m); return m; })();
const dyn = []; // dynamic text boards: { mesh, ctx, tex, key }
const dynBoard = (w, h, pw, ph, parent, x, y, z, ry = 0, mat = 'std') => { const [c, g] = cvs(pw, ph); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = add(new THREE.PlaneGeometry(w, h), mat === 'basic' ? new THREE.MeshBasicMaterial({ map: t }) : toon({ map: t }), x, y, z, parent, { cast: false }); m.rotation.y = ry; const o = { mesh: m, g, c, t, key: '' }; dyn.push(o); return o; };
const setBoard = (o, key, fn) => { if (o.key === key) return; o.key = key; o.g.save(); fn(o.g, o.c.width, o.c.height); o.g.restore(); o.t.needsUpdate = true; };

// ---------- deciduous autumn trees (clustered crowns, smooth lit) ----------
const crownGeo = (seed) => { const r = P.rng(seed), list = []; for (let i = 0; i < 7; i++) { const g = new THREE.IcosahedronGeometry(1.6 + r() * 1.1, 1); const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) { const s = 1 + (r() - 0.5) * 0.22; p.setXYZ(k, p.getX(k) * s, p.getY(k) * s, p.getZ(k) * s); } g.computeVertexNormals();
    list.push(tr(g, (r() - 0.5) * 3.2, 6 + r() * 3.4, (r() - 0.5) * 3.2)); } return merge(list); };
const trunkGeo = merge([tr(new THREE.CylinderGeometry(0.25, 0.42, 6.5, 7), 0, 3.25, 0), tr(new THREE.CylinderGeometry(0.1, 0.18, 3, 5), 0.8, 6.5, 0, 1, 1, 1, 0)]);
const treeField = (parent, list, pal) => { const groups = [crownGeo(3), crownGeo(7), crownGeo(11)]; const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3(), cc = new THREE.Color(), r = P.rng(99);
  groups.forEach((cg, gi) => { const sub = list.filter((_, i) => i % 3 === gi); if (!sub.length) return; const im = new THREE.InstancedMesh(cg, toon({ color: '#ffffff' }), sub.length), it = new THREE.InstancedMesh(trunkGeo, toon({ color: '#5a4030' }), sub.length);
    sub.forEach(([x, z, s], i) => { q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); s4.set(s, s * (0.9 + r() * 0.3), s); p4.set(x, 0, z); m4.compose(p4, q4, s4); im.setMatrixAt(i, m4); it.setMatrixAt(i, m4); im.setColorAt(i, cc.set(pal[Math.floor(r() * pal.length)]).multiplyScalar(0.85 + r() * 0.3)); });
    for (const m of [im, it]) { m.castShadow = true; m.receiveShadow = true; parent.add(m); } }); };
const AUTUMN = ['#c8862a', '#d8a83a', '#a8b040', '#b85a28', '#8a9a3a', '#e0b84a', '#6f8a36'];

// ---------- Frauenkirche-like twin towers + town silhouette (shared builder) ----------
const onion = (s) => { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(s * (0.95 * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.55) + 0.04), s * 2.2 * t)); } return new THREE.LatheGeometry(pts, 20); };
const church = (parent, x, z, s = 1, ry = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.rotation.y = ry; parent.add(g);
  const brickM = toon({ map: texR(P3.brick(3, 14, 40, 46), 6, 12), color: '#d8987a' }), domeM = toon({ color: '#5a8a6a', roughness: 0.5 });
  add(tbox(20, 30, 60, 4), brickM, 0, 15, 18, g); const rg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-10.5, 0), new THREE.Vector2(10.5, 0), new THREE.Vector2(0, 16)]), { depth: 61, bevelEnabled: false }); rg.translate(0, 0, -12.5); add(rg, MAT.roofT, 0, 30, 0, g);
  for (const sx of [-6, 6]) { add(tbox(9, 70, 9, 4), brickM, sx, 35, -14, g); add(new THREE.CylinderGeometry(4.6, 4.6, 6, 16), brickM, sx, 72, -14, g); add(onion(4.6), domeM, sx, 75, -14, g);
    add(new THREE.CylinderGeometry(0.3, 0.3, 6, 6), MAT.gold, sx, 87, -14, g); add(new THREE.SphereGeometry(0.8, 10, 8), MAT.gold, sx, 85, -14, g);
    for (let k = 0; k < 3; k++) add(new THREE.PlaneGeometry(1.6, 4), MAT.glass, sx, 22 + k * 15, -9.45, g, { cast: false }); }
  return g; };

// ================= MEADOW (Theresienwiese, 1810/1811) =================
const meadow = new THREE.Group(); meadow.position.set(...PL.MEADOW); world.add(meadow);
{ const g = new THREE.PlaneGeometry(2600, 2600, 120, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z); p.setY(i, smooth(150, 600, d) * (10 * Math.sin(x * 0.006) * Math.cos(z * 0.005) + 12)); } g.computeVertexNormals(); add(g, MAT.grass, 0, 0, 0, meadow, { cast: false });
  // racetrack straight along x, rails both sides
  const tk = add(new THREE.PlaneGeometry(420, 10), MAT.dirt, 0, 0.03, 0, meadow, { cast: false }); tk.rotation.x = -Math.PI / 2;
  const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), MAT.rail, 2 * 141); let k = 0; const m4 = new THREE.Matrix4();
  for (const zz of [-5.6, 5.6]) { for (let x = -210; x <= 210; x += 3) { m4.makeTranslation(x, 0.6, zz); post.setMatrixAt(k++, m4); } add(box(420, 0.12, 0.08), MAT.rail, 0, 1.1, zz, meadow); add(box(420, 0.08, 0.06), MAT.rail, 0, 0.6, zz, meadow); }
  post.count = k; post.castShadow = true; meadow.add(post);
  // finish post + flags
  add(new THREE.CylinderGeometry(0.1, 0.1, 6, 8), MAT.white, 0, 3, -6.2, meadow); const fl = add(new THREE.PlaneGeometry(1.6, 1.0), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), 0.8, 5.4, -6.2, meadow, { cast: false });
  // royal pavilion (north side)
  const pv = new THREE.Group(); pv.position.set(0, 0, -15); meadow.add(pv); window.__pav = pv;
  add(box(12, 1.4, 7), MAT.woodD, 0, 0.7, 0, pv); add(box(12.2, 0.12, 7.2), stdT(stripeT('#a8222a', '#8a1a22', 2), 1, 1), 0, 1.45, 0, pv);
  for (const [x, z] of [[-5.6, -3.2], [5.6, -3.2], [-5.6, 3.2], [5.6, 3.2]]) add(new THREE.CylinderGeometry(0.16, 0.16, 4.8, 10), MAT.gold, x, 3.8, z, pv);
  const canT = stdT(stripeT('#2e7ed0', '#f6f6f6', 16, 512, 64), 1, 1, { side: THREE.DoubleSide });
  const cg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-6.8, 0), new THREE.Vector2(6.8, 0), new THREE.Vector2(0, 2.6)]), { depth: 8, bevelEnabled: false }); cg.translate(0, 0, -4); add(cg, canT, 0, 6.2, 0, pv);
  for (let i = 0; i < 13; i++) { const sc = add(new THREE.ConeGeometry(0.5, 0.7, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), -6 + i, 5.9, 4.05, pv, { cast: false }); sc.rotation.x = Math.PI; }
  const crown = add(new THREE.PlaneGeometry(2.4, 1.6), stdT(textT(['♛'], { bg: '#2e7ed0', fg: '#f2c84a', size: 200, w: 300, h: 200, bd: '#f2c84a' })), 0, 7.4, 4.06, pv, { cast: false });
  add(box(12, 1.0, 0.1), stdT(lozT(), 6, 0.5), 0, 0.9, 3.55, pv, { cast: false });
  for (const x of [-7.5, 7.5]) { add(new THREE.CylinderGeometry(0.08, 0.08, 10, 6), MAT.white, x, 5, 2, pv); const f2 = add(new THREE.PlaneGeometry(2.2, 1.3), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), x + (x > 0 ? 1.1 : -1.1), 9.2, 2, pv, { cast: false }); }
  // spectators: painted crowd strips (two textures alternate = cheering)
  // grandstand crowd: varied, animated faces (3 poses cycle) -- cheering, gasping, laughing, waving hats
  const crowdT = (seed, v) => { const [c, g] = cvs(2048, 256), r = P.rng(seed); const cols = ['#2a4a8a', '#8a2a3a', '#2a6a4a', '#c9a040', '#f2efe6', '#5a3a22', '#6a4a8a', '#c0453a', '#3a3a48', '#2e7ed0', '#d86a2a'];
    for (let row = 0; row < 3; row++) for (let i = 0; i < 70; i++) { const x = (i + r() * 0.6) * 2048 / 70 + row * 9, s = 0.8 + row * 0.15 + r() * 0.15, col = cols[Math.floor(r() * cols.length)], ph = (Math.floor(r() * 3) + v) % 3, jmp = ph === 1 ? -8 * s : 0, y = 120 + row * 40 + jmp;
      const hat = r() < 0.5, hatCol = ['#2a2a30', '#3a4a2a', '#5a3a22', '#8a2a3a'][Math.floor(r() * 4)], mouthK = Math.floor(r() * 3);
      g.lineWidth = 3; g.strokeStyle = '#1a1418'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 40 * s, 14 * s, 30 * s, 0, 0, 7); g.fill(); g.stroke();
      const armUp = ph !== 0 || r() < 0.3; g.lineCap = 'round';
      if (armUp) { const sw = ph === 2 ? 8 * s : 0; g.beginPath(); g.moveTo(x - 10 * s, y + 20 * s); g.lineTo(x - 20 * s - sw, y - 16 * s); g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + 20 * s + sw, y - 16 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
      g.fillStyle = '#f8f2ea'; g.beginPath(); g.ellipse(x, y, 13 * s, 15 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1a1418';
      if (ph === 1 && mouthK === 0) { g.beginPath(); g.arc(x - 5 * s, y - 2, 2.6 * s, 0, 7); g.arc(x + 5 * s, y - 2, 2.6 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 7 * s, 3.5 * s, 4.5 * s, 0, 0, 7); g.fill(); } // gasp O_O
      else { g.lineWidth = 2; g.beginPath(); g.arc(x - 5 * s, y - 1, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9); g.moveTo(x + 7.6 * s, y - 1); g.arc(x + 5 * s, y - 1, 2.6 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.lineWidth = 3;
        if (mouthK === 2 || ph === 2) { g.fillStyle = '#5a1e28'; g.beginPath(); g.arc(x, y + 4 * s, 6 * s, 0, Math.PI); g.closePath(); g.fill(); } else { g.lineWidth = 2; g.beginPath(); g.arc(x, y + 3 * s, 5 * s, 0.2, Math.PI - 0.2); g.stroke(); g.lineWidth = 3; } }
      if (hat) { g.fillStyle = hatCol; const hy = (armUp && ph === 2 && r() < 0.7) ? y - 40 * s : y - 16 * s, hx = hy < y - 20 * s ? x + 20 * s : x; g.fillRect(hx - 15 * s, hy, 30 * s, 5 * s); g.fillRect(hx - 9 * s, hy - 10 * s, 18 * s, 11 * s); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.repeat.set(6, 1); return t; };
  const cT = [crowdT(21, 0), crowdT(21, 1), crowdT(21, 2)]; const crowdMat = new THREE.MeshStandardMaterial({ map: cT[0], transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 }); window.__crowd = { mat: crowdMat, T: cT };
  for (const [zz, x0, x1, y0] of [[-7.2, -150, -8, 0], [-7.2, 8, 150, 0], [-9.6, -150, -8, 0.5], [-9.6, 8, 150, 0.5], [7.4, -150, -50, 0], [7.4, 30, 150, 0], [9.8, -150, -50, 0.5], [9.8, 30, 150, 0.5], [12.4, -150, -50, 1.0], [12.4, 30, 150, 1.0]]) {
    const w = x1 - x0, m = add(new THREE.PlaneGeometry(w, 2.4), crowdMat, (x0 + x1) / 2, 1.2 + y0, zz, meadow, { cast: false }); m.userData.ndSkip = true; m.material = crowdMat; }
  // THERESIENWIESE sign
  const sg = new THREE.Group(); sg.position.set(14, 0, 7.0); sg.rotation.y = -0.25; meadow.add(sg); window.__sign = sg; for (const x of [-1.2, 1.2]) add(box(0.14, 2.6, 0.14), MAT.woodD, x, 1.3, 0, sg);
  add(box(2.8, 1.0, 0.08), MAT.woodD, 0, 2.1, -0.05, sg); add(new THREE.PlaneGeometry(2.7, 0.9), stdT(textT([['THERESIENWIESE', 88], ['~ Therese\'s Meadow ~', 58]], { bg: '#f2e6c8', w: 1024, h: 340 })), 0, 2.1, 0.0, sg, { cast: false });
  // waiting sign for the years montage + banner "AGAIN NEXT YEAR!"
  window.__years = dynBoard(2.4, 1.2, 640, 320, meadow, -18, 2.0, 7.2, 0.15); for (const x of [-19.1, -16.9]) add(box(0.12, 2.6, 0.12), MAT.woodD, x, 1.3, 7.15, meadow);
  const bn = new THREE.Group(); bn.position.set(-40, 0, 9); meadow.add(bn); window.__banner = bn; for (const x of [-2.6, 2.6]) add(new THREE.CylinderGeometry(0.06, 0.06, 3.2, 6), MAT.woodD, x, 1.6, 0, bn);
  add(new THREE.PlaneGeometry(5.2, 1.1), stdT(textT([['AGAIN NEXT YEAR!', 116]], { bg: '#f6f2ea', fg: '#2e5ea8', bd: '#2e7ed0', w: 1300, h: 280 }), 1, 1, { side: THREE.DoubleSide }), 0, 2.6, 0, bn, { cast: false });
  // Munich on the horizon (north-east), trees ringing the meadow, Alps far south
  church(meadow, 120, -330, 1.0, 0.3); const r = P.rng(8);
  for (let i = 0; i < 46; i++) { const x = -60 + i * 9 + r() * 6, z = -300 - r() * 70, w = 8 + r() * 8, h = 10 + r() * 12; gable(meadow, x, z, w, 10, h, 5 + r() * 3, toon({ map: texR(P.plaster(8 + i, 30 + r() * 20), 2, 2), color: ['#f2e2c4', '#f0d0b8', '#e8e6d0', '#f4d890'][i % 4] }), MAT.roofT, r() * 0.4 - 0.2); }
  church(meadow, -90, -360, 0.7, -0.2);
  const tl = []; for (let i = 0; i < 260; i++) { const a = r() * 6.28, d = 140 + r() * 260, x = Math.cos(a) * d, z = Math.sin(a) * d; if (z < -250 && x > -120 && x < 260) continue; tl.push([x, z, 1.4 + r() * 0.9]); }
  for (let i = 0; i < 40; i++) tl.push([-210 + i * 11 + r() * 5, 60 + r() * 20, 1.2 + r() * 0.6]);
  treeField(meadow, tl, AUTUMN);
}
// ---- 1811 agricultural fair (same meadow, south-west), shown only for 1811 shots ----
const fair = new THREE.Group(); fair.position.set(-30, 0, 18); meadow.add(fair); fair.visible = false;
{ window.__arch = dynBoard(7.4, 1.4, 1400, 270, fair, 0, 4.6, 6.1, 0); for (const x of [-3.9, 3.9]) { add(box(0.5, 5.4, 0.5), MAT.woodD, x, 2.7, 6, fair); add(new THREE.ConeGeometry(0.45, 0.9, 4), MAT.red, x, 5.85, 6, fair); }
  add(box(8.4, 0.3, 0.4), MAT.woodD, 0, 3.75, 6, fair); for (let i = 0; i < 18; i++) add(new THREE.SphereGeometry(0.16, 8, 6), toon({ color: ['#e04a4a', '#f2c84a', '#4a9a4a'][i % 3] }), -3.6 + i * 0.42, 3.55 + 0.12 * Math.sin(i), 6.25, fair, { cast: false });
  // pens
  const fence = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.5); for (let i = 0; i <= n; i++) add(box(0.1, 1.0, 0.1), MAT.woodD, lerpN(x0, x1, i / n), 0.5, lerpN(z0, z1, i / n), fair);
    for (const y of [0.4, 0.85]) { const m = add(box(Math.hypot(x1 - x0, z1 - z0), 0.07, 0.05), MAT.wood, (x0 + x1) / 2, y, (z0 + z1) / 2, fair); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } };
  for (const px of [-9, -3]) { fence(px - 2.6, -3, px + 2.6, -3); fence(px - 2.6, -3, px - 2.6, 2); fence(px + 2.6, -3, px + 2.6, 2); }
  for (let i = 0; i < 6; i++) { const h = add(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 14), MAT.hay, 3 + (i % 3) * 1.2, 0.55, -2 + Math.floor(i / 3) * 1.3, fair); h.rotation.z = Math.PI / 2; }
  // produce stall
  const st = new THREE.Group(); st.position.set(6, 0, 1.5); fair.add(st); add(box(4, 0.9, 1.4), MAT.wood, 0, 0.45, 0, st);
  for (const x of [-1.9, 1.9]) for (const z of [-0.6, 0.6]) add(box(0.1, 2.6, 0.1), MAT.woodD, x, 1.3, z, st);
  add(box(4.4, 0.08, 2.0), stdT(stripeT('#2e7ed0', '#f6f6f6', 10), 1, 1), 0, 2.65, 0, st);
  const veg = (x, z, col, rr, sy, n) => { for (let i = 0; i < n; i++) { const m = add(new THREE.SphereGeometry(rr, 12, 9), toon({ color: col }), x + (i % 3 - 1) * rr * 1.8, 0.95 + rr * sy, z + (Math.floor(i / 3) - 0.5) * rr * 1.8, st); m.scale.y = sy; } };
  veg(-1.3, 0, '#e8822a', 0.22, 0.75, 6); veg(0, 0, '#7ab84a', 0.18, 1, 6); veg(1.3, 0, '#c84a3a', 0.12, 1, 9);
  for (let i = 0; i < 5; i++) { const sh = add(new THREE.ConeGeometry(0.35, 1.6, 10), MAT.hay, -2.6 + i * 0.4, 0.8, 1.2, st); sh.rotation.z = Math.PI; sh.position.y = 0.8; }
  const prize = add(new THREE.CircleGeometry(0.3, 20), stdT(textT([['1st', 120]], { bg: '#2e7ed0', fg: '#f2c84a', w: 256, h: 256, bd: '#f2c84a' })), 0, 1.7, 0.72, st, { cast: false });
  // bunting lines
  for (let j = 0; j < 3; j++) for (let i = 0; i < 24; i++) { const t = i / 23, x = -12 + t * 24, y = 4.6 - 0.9 * Math.sin(Math.PI * t), z = -6 + j * 4; const f2 = add(new THREE.ConeGeometry(0.22, 0.45, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), x, y, z, fair, { cast: false }); f2.rotation.x = Math.PI; }
}

// ================= MUNICH STREET (1810) =================
const street = new THREE.Group(); street.position.set(...PL.STREET); world.add(street);
{ const gr = add(new THREE.PlaneGeometry(14, 240), MAT.cobble, 0, 0, -60, street, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const sw = add(new THREE.PlaneGeometry(400, 400), MAT.grass, 0, -0.02, -60, street, { cast: false }); sw.rotation.x = -Math.PI / 2;
  const r = P.rng(31), cols = ['#f2d890', '#f0c8b0', '#dfe8c8', '#f4ece0', '#e8b890', '#cfe0e8', '#f2e0a8'];
  for (const side of [-1, 1]) { let z = 14; let i = 0; while (z > -150) { const w = 7 + r() * 3, h = 11 + r() * 6, d = 12, x = side * (7 + d / 2);
      const col = cols[(i + (side > 0 ? 3 : 0)) % cols.length], wall = toon({ map: texR(P.plaster(40 + i + (side > 0 ? 50 : 0), 30 + r() * 20), 2, 2), color: col });
      const g = gable(street, x, z - w / 2, d, w, h, 5 + r() * 2, wall, MAT.roofT, Math.PI / 2);
      // windows facing the street
      const fx = side * 7 - side * 0.02; for (let fl = 0; fl < Math.floor((h - 2) / 3); fl++) for (let k = 0; k < Math.floor(w / 2.3); k++) {
        const zz = z - 1.4 - k * 2.3, yy = 2.6 + fl * 3; const wm = add(new THREE.PlaneGeometry(1.0, 1.5), fl === 0 && k % 2 ? MAT.woodD : MAT.glass, fx - side * 0.01, yy, zz, street, { cast: false }); wm.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        const fr = add(box(0.08, 1.7, 1.2), MAT.white, fx, yy, zz, street, { cast: false });
        if (fl > 0) for (const s2 of [-1, 1]) { const sh = add(box(0.06, 1.5, 0.5), toon({ color: '#3f6a4a' }), fx - side * 0.04, yy, zz + s2 * 0.8, street, { cast: false }); }
        if (fl === 1 && k === 0 && r() < 0.6) { const fg = add(new THREE.PlaneGeometry(1.4, 0.9), stdT(lozT(), 2, 1, { side: THREE.DoubleSide }), fx - side * 0.8, yy + 1.2, zz, street, { cast: false }); fg.rotation.y = Math.PI / 2; } }
      z -= w + 0.05; i++; } }
  // bunting across the street, flower garlands, beer tables
  for (let j = 0; j < 9; j++) { const zz = 6 - j * 14; for (let i = 0; i < 22; i++) { const t = i / 21, x = -7 + t * 14, y = 8.2 - 1.3 * Math.sin(Math.PI * t); const f2 = add(new THREE.ConeGeometry(0.26, 0.55, 3), toon({ color: i % 2 ? '#f6f6f6' : '#2e7ed0' }), x, y, zz, street, { cast: false }); f2.rotation.x = Math.PI; } }
  for (let j = 0; j < 6; j++) { const zz = -4 - j * 12, x = j % 2 ? 4.4 : -4.4; add(box(1.0, 0.08, 4.4), MAT.woodL, x, 0.78, zz, street); for (const s2 of [-1, 1]) add(box(0.1, 0.76, 4.0), MAT.woodD, x, 0.38, zz, street, { cast: false }); for (const s2 of [-1, 1]) add(box(0.36, 0.06, 4.4), MAT.woodL, x + s2 * 0.85, 0.46, zz, street);
    for (let k = 0; k < 4; k++) { const st = add(new THREE.CylinderGeometry(0.09, 0.08, 0.22, 10), toon({ color: '#d8b048' }), x + (k % 2 ? 0.2 : -0.2), 0.93, zz - 1.5 + k, street, { cast: false }); } }
  church(street, 0, -175, 0.9, Math.PI);
}

// ================= PALACE HALL (wedding) =================
const palace = new THREE.Group(); palace.position.set(...PL.PALACE); world.add(palace);
{ const chk = (() => { const [c, g] = cvs(512, 512); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#e8e0d0' : '#5a4a48'; g.fillRect(x * 64, y * 64, 64, 64); } return c; })();
  const fl = add(new THREE.PlaneGeometry(18, 26), new THREE.MeshStandardMaterial({ map: texR(chk, 4, 6), roughness: 0.3, metalness: 0.05 }), 0, 0, -3, palace, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const ce = add(new THREE.PlaneGeometry(18, 26), toon({ color: '#f0e2c0' }), 0, 9, -3, palace, { cast: false }); ce.rotation.x = Math.PI / 2;
  const wallM = toon({ map: texR(P4.damask(5, '#8a2a3a'), 6, 3) }), panelM = toon({ color: '#f2e8d4' });
  for (const [x, z, w, ry] of [[-9, -3, 26, Math.PI / 2], [9, -3, 26, -Math.PI / 2], [0, -16, 18, 0], [0, 10, 18, Math.PI]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; palace.add(g);
    add(new THREE.PlaneGeometry(w, 6), wallM, 0, 5.5, 0, g, { cast: false }); add(new THREE.PlaneGeometry(w, 2.5), panelM, 0, 1.25, 0.01, g, { cast: false }); add(box(w, 0.25, 0.15), MAT.gold, 0, 2.5, 0.05, g); add(box(w, 0.4, 0.3), MAT.gold, 0, 8.8, 0.1, g); }
  for (const s of [-1, 1]) for (let z = 6; z >= -14; z -= 4) { add(new THREE.CylinderGeometry(0.42, 0.48, 8.2, 18), toon({ color: '#f4ecdc' }), s * 8.3, 4.1, z, palace); add(box(1.2, 0.4, 1.2), MAT.gold, s * 8.3, 8.4, z, palace); add(box(1.2, 0.3, 1.2), MAT.gold, s * 8.3, 0.15, z, palace); }
  // tall windows on the east wall with light shafts
  for (let z = 4; z >= -12; z -= 4) { const w = add(new THREE.PlaneGeometry(2.0, 5.0), new THREE.MeshBasicMaterial({ color: '#fff4d8' }), 8.95, 4.6, z - 2, palace, { cast: false }); w.rotation.y = -Math.PI / 2; w.userData.ndSkip = true;
    const fr = add(box(0.1, 5.2, 0.12), MAT.gold, 8.9, 4.6, z - 2, palace, { cast: false }); lightBeam(4.5, 2.6, z - 2.6, 10, [0, 0, 1.05], palace, 1.1, new THREE.MeshBasicMaterial({ color: '#ffe8b8', transparent: true, opacity: 0.05, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); }
  // red carpet, dais, thrones, Bavarian banner
  const cp = add(new THREE.PlaneGeometry(3.2, 22), toon({ color: '#a8222a' }), 0, 0.02, -2, palace, { cast: false }); cp.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const b = add(new THREE.PlaneGeometry(0.2, 22), MAT.gold, s * 1.6, 0.025, -2, palace, { cast: false }); b.rotation.x = -Math.PI / 2; }
  add(box(10, 0.35, 3.5), toon({ color: '#a8222a' }), 0, 0.17, -13.8, palace); add(box(8, 0.35, 2.6), toon({ color: '#a8222a' }), 0, 0.52, -14.2, palace);
  for (const x of [-1.4, 1.4]) { add(box(1.2, 0.6, 1.0), toon({ color: '#b8283a' }), x, 1.0, -14.6, palace); add(box(1.2, 2.2, 0.2), MAT.gold, x, 1.8, -15.1, palace); add(new THREE.SphereGeometry(0.22, 10, 8), MAT.gold, x, 3.0, -15.1, palace); }
  add(new THREE.PlaneGeometry(6, 5), stdT(lozT(), 4, 3.4, { side: THREE.DoubleSide }), 0, 5.6, -15.95, palace, { cast: false });
  add(new THREE.PlaneGeometry(2.6, 1.8), stdT(textT(['♛'], { bg: '#2e7ed0', fg: '#f2c84a', size: 200, w: 300, h: 200, bd: '#f2c84a' })), 0, 7.6, -15.9, palace, { cast: false });
  // chandeliers
  for (const z of [3, -4, -11]) { const cg = new THREE.Group(); cg.position.set(0, 6.6, z); palace.add(cg); add(new THREE.CylinderGeometry(0.02, 0.02, 2.4, 4), MAT.gold, 0, 1.2, 0, cg, { cast: false }); const ring = add(new THREE.TorusGeometry(1.0, 0.06, 8, 32), MAT.gold, 0, 0, 0, cg, { cast: false }); ring.rotation.x = Math.PI / 2;
    for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; add(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 6), MAT.white, Math.cos(a), 0.12, Math.sin(a), cg, { cast: false }); glowAt(Math.cos(a), 0.3, Math.sin(a), cg, 0.7); }
    const pl = new THREE.PointLight('#ffcf8a', 6, 14, 1.5); pl.position.set(0, 0, 0); cg.add(pl); }
  // garlands of flowers along the walls
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const z = 7 - i * 0.6, y = 7.6 - 0.5 * Math.abs(Math.sin(i * 0.52)); add(new THREE.SphereGeometry(0.16, 8, 6), toon({ color: ['#f2a8b8', '#f6f2ea', '#e84a6a'][i % 3] }), s * 8.75, y, z, palace, { cast: false }); }
  // easel with the finale programme (dynamic), calendar on the west wall (dynamic)
  const ez = new THREE.Group(); ez.position.set(3.2, 0, -7.5); ez.rotation.y = -0.35; palace.add(ez); for (const [x, rz] of [[-0.75, 0.08], [0.75, -0.08]]) { const l = add(box(0.08, 3.2, 0.08), MAT.woodD, x, 1.6, 0, ez); l.rotation.z = rz; }
  const back = add(box(0.08, 2.6, 0.08), MAT.woodD, 0, 1.3, -0.5, ez); back.rotation.x = -0.2; add(box(1.8, 0.08, 0.2), MAT.woodD, 0, 1.15, 0.05, ez);
  window.__board = dynBoard(1.7, 2.1, 700, 860, ez, 0, 2.25, 0.08, 0);
  window.__cal = dynBoard(0.8, 1.1, 440, 600, palace, -8.9, 2.0, 4.5, Math.PI / 2);
}

// ================= OKTOBERFEST TODAY (dusk) =================
const modern = new THREE.Group(); modern.position.set(...PL.MODERN); world.add(modern);
{ const gr = add(new THREE.PlaneGeometry(600, 600), toon({ map: texR(P.dirt(17), 80, 80), color: '#c4b8b4' }), 0, 0, 0, modern, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const tent = (x, z, ry, name, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; modern.add(g);
    add(tbox(40, 9, 30, 4), toon({ map: texR(P.planks(3, Math.PI / 2), 6, 2), color: '#e8d0a8' }), 0, 4.5, -15, g);
    const rg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-20.5, 0), new THREE.Vector2(20.5, 0), new THREE.Vector2(0, 7)]), { depth: 31, bevelEnabled: false }); rg.translate(0, 0, -30.5); add(rg, stdT(stripeT('#2e7ed0', '#f6f6f6', 24, 1024, 64), 1, 1), 0, 9, 0, g);
    // facade: tall gable with sign + lit windows + entrance
    add(box(18, 15, 0.6), toon({ color: col }), 0, 7.5, 0.3, g); const fg = new THREE.ExtrudeGeometry(new THREE.Shape([new THREE.Vector2(-9, 0), new THREE.Vector2(9, 0), new THREE.Vector2(0, 5)]), { depth: 0.6, bevelEnabled: false }); add(fg, toon({ color: col }), 0, 15, 0, g);
    add(new THREE.PlaneGeometry(14, 3.2), new THREE.MeshBasicMaterial({ map: texR(textT([[name, 150]], { bg: '#20402e', fg: '#f6e2a0', bd: '#f2c84a', w: 1400, h: 320 }), 1, 1) }), 0, 12.4, 0.62, g, { cast: false });
    for (let k = -3; k <= 3; k++) if (k !== 0) for (const y of [3.2, 7.4]) { const w = add(new THREE.PlaneGeometry(1.6, 2.2), MAT.winLit, k * 2.4, y, 0.62, g, { cast: false }); w.userData.ndSkip = true; }
    const door = add(new THREE.PlaneGeometry(3.4, 4.2), MAT.winLit, 0, 2.1, 0.62, g, { cast: false }); door.userData.ndSkip = true; glowAt(0, 2.4, 1.6, g, 5);
    for (let k = 0; k < 30; k++) { const t = k / 29; const b = add(new THREE.SphereGeometry(0.12, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), -9 + t * 9 * (t < 0.5 ? 1 : 1), 15 + 5 * (1 - Math.abs(t * 2 - 1)), 0.7, g, { cast: false }); b.position.x = -9 + t * 18; }
    return g; };
  tent(-24, -10, Math.PI / 2, 'FESTZELT', '#f2ead6'); tent(24, -40, -Math.PI / 2, 'FESTHALLE', '#e8d8c0'); tent(-24, -58, Math.PI / 2, 'BAVARIA ZELT', '#f0e4cc');
  // ferris wheel
  const fw = new THREE.Group(); fw.position.set(12, 27, -110); modern.add(fw); const wheel = new THREE.Group(); fw.add(wheel); window.__wheel = wheel;
  for (const zz of [-1, 1]) { const rim = add(new THREE.TorusGeometry(24, 0.35, 8, 72), toon({ color: '#e8e8f0' }), 0, 0, zz, wheel, { cast: false }); }
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28; const sp = add(new THREE.CylinderGeometry(0.12, 0.12, 24, 5), toon({ color: '#d8d8e0' }), Math.cos(a) * 12, Math.sin(a) * 12, 0, wheel, { cast: false }); sp.rotation.z = a - Math.PI / 2;
    const gd = add(box(2.2, 2.4, 2.2), toon({ color: ['#e04a4a', '#f2c84a', '#2e7ed0', '#4ab86a'][i % 4] }), Math.cos(a) * 24, Math.sin(a) * 24 - 1.6, 0, wheel); gd.userData.gondola = true;
    for (let k = 0; k < 4; k++) { const aa = a + k / 4 * (6.28 / 24); add(new THREE.SphereGeometry(0.25, 6, 5), new THREE.MeshBasicMaterial({ color: ['#fff2a0', '#ff8ab0', '#a0e0ff'][(i + k) % 3] }), Math.cos(aa) * 24.4, Math.sin(aa) * 24.4, 1.2, wheel, { cast: false }); } }
  for (const s of [-1, 1]) { const leg = add(box(0.8, 30, 0.8), toon({ color: '#c8c8d0' }), s * 8, -14, 3, fw); leg.rotation.z = s * 0.28; const leg2 = add(box(0.8, 30, 0.8), toon({ color: '#c8c8d0' }), s * 8, -14, -3, fw); leg2.rotation.z = s * 0.28; }
  // carousel
  const car = new THREE.Group(); car.position.set(14, 0, -18); modern.add(car); window.__carousel = car; add(new THREE.CylinderGeometry(7, 7, 0.6, 32), toon({ color: '#c84a4a' }), 0, 0.3, 0, car);
  add(new THREE.ConeGeometry(7.8, 3.2, 24), stdT(stripeT('#e84a5a', '#f6f2ea', 24, 1024, 64), 1, 1), 0, 6.8, 0, car); add(new THREE.CylinderGeometry(0.8, 0.8, 5, 16), MAT.gold, 0, 3, 0, car);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28; add(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 6), MAT.gold, Math.cos(a) * 5.6, 2.9, Math.sin(a) * 5.6, car, { cast: false }); add(box(0.4, 0.9, 1.4), toon({ color: ['#f6f2ea', '#e8c040', '#8ac0e8'][i % 3] }), Math.cos(a) * 5.6, 1.6 + 0.3 * Math.sin(i), Math.sin(a) * 5.6, car).rotation.y = -a;
    add(new THREE.SphereGeometry(0.18, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), Math.cos(a) * 7.6, 5.2, Math.sin(a) * 7.6, car, { cast: false }); }
  // string lights over the avenue + stalls
  for (let j = 0; j < 12; j++) { const zz = 10 - j * 9; for (let i = 0; i < 26; i++) { const t = i / 25, b = add(new THREE.SphereGeometry(0.14, 6, 5), new THREE.MeshBasicMaterial({ color: j % 2 ? '#fff2c0' : '#ffd890' }), -8 + t * 16, 7.5 - 1.6 * Math.sin(Math.PI * t), zz, modern, { cast: false }); } }
  for (let i = 0; i < 6; i++) { const g = new THREE.Group(); g.position.set(i % 2 ? 8.5 : -8.5, 0, -2 - i * 12); g.rotation.y = i % 2 ? -Math.PI / 2 : Math.PI / 2; modern.add(g);
    add(box(4, 2.6, 2.4), toon({ color: ['#f2d8a8', '#e8c0c0', '#c8e0d0'][i % 3] }), 0, 1.3, 0, g); add(box(4.6, 0.2, 3.0), stdT(stripeT('#e84a5a', '#f6f6f6', 12), 1, 1), 0, 2.9, 0.3, g);
    const sn = add(new THREE.PlaneGeometry(3.6, 0.8), new THREE.MeshBasicMaterial({ map: texR(textT([[['BREZN', 'LEBKUCHEN', 'HENDL'][i % 3], 150]], { bg: '#f6e2a0', fg: '#8a1e22', bd: '#8a1e22', w: 1024, h: 230 }), 1, 1) }), 0, 3.3, 1.25, g, { cast: false }); glowAt(0, 2.0, 1.6, g, 2.2); }
  // entrance gate
  const gate = new THREE.Group(); gate.position.set(0, 0, 22); modern.add(gate); for (const s of [-1, 1]) { add(box(2.2, 11, 2.2), toon({ color: '#f2ead6' }), s * 9, 5.5, 0, gate); add(new THREE.ConeGeometry(1.8, 3, 4), MAT.red, s * 9, 12.5, 0, gate); }
  add(box(20, 2.6, 1.2), toon({ color: '#20402e' }), 0, 9.2, 0, gate); add(new THREE.PlaneGeometry(17, 2.2), new THREE.MeshBasicMaterial({ map: texR(textT([['OKTOBERFEST', 200]], { bg: '#20402e', fg: '#f6e2a0', bd: '#f2c84a', w: 1600, h: 220, bw: 8 }), 1, 1) }), 0, 9.2, 0.62, gate, { cast: false });
  for (let i = 0; i < 40; i++) { const b = add(new THREE.SphereGeometry(0.13, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff2c0' }), -9.6 + i * 0.49, 10.6, 0.7, gate, { cast: false }); }
  church(modern, -60, -420, 0.9, 0.2); const r = P.rng(3); const tl = []; for (let i = 0; i < 80; i++) tl.push([-150 + r() * 300, -200 - r() * 120, 1.3 + r() * 0.6]); treeField(modern, tl, ['#6a7a3a', '#8a8a3a', '#b08a3a']);
}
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
// Alps on the northern horizon: ridge bands with a crisp snowline (unfogged, hazy)
const mountMats = [];
{ const r = P.rng(31);
  const layer = (R, hmin, hmax, cb, cr, cs, span) => { const N = 700, pos = [], col = [], idx = [], C = [cb, cr, cs, cs].map((x) => new THREE.Color(x)); const ph = [r() * 6, r() * 6, r() * 6, r() * 6, r() * 6];
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N - 0.5) * span;
      let h = 0.42 * (0.5 + 0.5 * Math.sin(a * 6 + ph[0])) + 0.3 * (1 - Math.abs(Math.sin(a * 17 + ph[1]))) + 0.18 * (1 - Math.abs(Math.sin(a * 47 + ph[2]))) + 0.07 * (1 - Math.abs(Math.sin(a * 121 + ph[3]))) + 0.03 * Math.sin(a * 311 + ph[4]);
      const H = hmin + (hmax - hmin) * h, sl = hmin + (hmax - hmin) * (0.5 + 0.08 * Math.sin(a * 29 + ph[1])), x = Math.cos(a) * R, z = Math.sin(a) * R, S = Math.min(sl, H);
      pos.push(x, -20, z, x, S - 0.5, z, x, S, z, x, H, z); for (let k = 0; k < 4; k++) col.push(C[k].r, C[k].g, C[k].b); }
    for (let i = 0; i < N; i++) { const b = i * 4, n = b + 4; for (let k = 0; k < 3; k++) idx.push(b + k, n + k, b + k + 1, n + k, n + k + 1, b + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }); mountMats.push(mat);
    const m = add(g, mat, 0, 0, 0, meadow, { cast: false }); m.userData.ndSkip = true; m.renderOrder = -1; };
  layer(1180, 110, 300, '#a4b0c8', '#94a2bc', '#f2f5fa', 2.6); layer(1080, 40, 150, '#8494b0', '#7a8aa6', '#e2e8f2', 2.4); }
// ---- forest: instanced pines with snow ----
const tierG = (r, h, y, seed, droop = 0.22) => { const g = new THREE.ConeGeometry(r, h, 12, 1); const p = g.attributes.position, rr = P.rng(seed), jag = []; for (let i = 0; i < 12; i++) jag.push(0.74 + rr() * 0.46);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-4) continue; const a = Math.atan2(z, x), k = Math.round((a + Math.PI) / (2 * Math.PI) * 12) % 12, t = (h / 2 - yy) / h, f = 1 + (jag[k] - 1) * t;
    p.setX(i, x * f); p.setZ(i, z * f); if (t > 0.95) p.setY(i, yy - droop * h * (jag[k] - 0.7)); }
  g.computeVertexNormals(); return tr(g, 0, y, 0); };
window.__pineGeo = merge([tierG(2.5, 4.6, 3.5, 1), tierG(2.0, 4.0, 6.0, 2), tierG(1.45, 3.4, 8.4, 3), tierG(0.9, 2.8, 10.4, 4), tierG(0.45, 2.0, 12.0, 5)]);
window.__capGeo = merge([tierG(1.5, 1.4, 5.0, 2, 0.05), tierG(1.05, 1.1, 7.4, 3, 0.05), tierG(0.65, 0.9, 9.9, 4, 0.05), tierG(0.32, 0.7, 11.6, 5, 0.05)]);
// clouds: painted billboards (follow camera) -- day only
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const cg = c.getContext('2d'); cg.filter = 'blur(10px)';
    for (let k = 0; k < 26; k++) { const rad = 40 + r() * 55, x = 300 + (r() + r() + r() - 1.5) * 220, y = 235 + (r() + r() - 1) * 30 - Math.max(0, 110 - Math.abs(x - 300)) * 0.45 * r();
      const gr = cg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    cg.globalCompositeOperation = 'source-atop'; const sh = cg.createLinearGradient(0, 150, 0, 320); sh.addColorStop(0, 'rgba(170,176,200,0)'); sh.addColorStop(1, 'rgba(150,156,186,.55)'); cg.fillStyle = sh; cg.fillRect(0, 0, 600, 400);
    cg.filter = 'none'; cg.globalCompositeOperation = 'destination-in'; cg.save(); cg.translate(300, 215); cg.scale(1, 0.62); const em = cg.createRadialGradient(0, 0, 0, 0, 0, 290); em.addColorStop(0, 'rgba(0,0,0,1)'); em.addColorStop(0.62, 'rgba(0,0,0,1)'); em.addColorStop(1, 'rgba(0,0,0,0)'); cg.fillStyle = em; cg.fillRect(-300, -400, 600, 800); cg.restore(); cg.globalCompositeOperation = 'source-over';
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false, color: '#f2f4fa', opacity: 0.9 }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.userData.off = [Math.cos(a) * d, 200 + r() * 180, Math.sin(a) * d]; m.scale.setScalar(200 + r() * 160);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('16,10,20', 0.88));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());
const cardGeoW = new THREE.PlaneGeometry(CM * 1.3, CM); cardGeoW.translate(0, CM / 2 - CM * 0.025, 0);
class CardW extends Card { constructor() { super(); this.c.width = 2600; this.c.height = 2000; this.t.dispose(); this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat.map = this.t; this.mesh.geometry = cardGeoW; this.mesh.userData.nd = cardNd(this.t); this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 }); }
  draw(key, fn) { if (key === this.key) return; this.key = key; const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 2600, 2000); g.setTransform(2, 0, 0, 2, 0, 0); const p = new T.Pen(g); fn(p); this.t.needsUpdate = true; } }
const cardsW = []; const getCardW = (i) => cardsW[i] || (cardsW[i] = new CardW());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 }, bloom: { value: 0.8 }, inkK: { value: 0 }, seed: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash, bloom, inkK, seed; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = inkK > 0. ? edgeAt(vUv, px) * inkK : 0.;
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    vec3 bl = vec3(0.); for (int i=0;i<12;i++){ float a = float(i)*.5236; for (int j=1;j<=3;j++){ vec2 o = vec2(cos(a+float(j)), sin(a+float(j)))*float(j*j)*5./res*vec2(1.,res.x/res.y)*res.y/1920.*1.8;
      vec3 sb = texture2D(col, vUv+o).rgb; float lb = dot(sb, vec3(.299,.587,.114)); bl += sb*smoothstep(.72, .98, lb)/float(j); } }
    c += bl/22.*bloom*.55;
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = clamp(c, 0., 1.); c = mix(c, c*c*(3.-2.*c), .25);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    c += (fract(sin(dot(vUv*res + seed, vec2(12.9898,78.233)))*43758.5453) - .5) * .008;
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, whip: { value: 0 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, whip; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    if (whip > .5) { vec3 a = vec3(0.); for (int i=0;i<40;i++){ float t = (float(i)/39.-.5); a += texture2D(src, vUv + vec2(t*whip/res.x, 0.)).rgb; } gl_FragColor = linearToOutputTexel(vec4(a/40., 1.)); return; }
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.bloom.value = L.bloom ?? 0.8; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  skyU.stars.value = L.stars || 0;
  for (const m of mountMats) m.color.set(L.mtn || '#ffffff');
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function placeSky(obj, o) { // o.ndc = [x,y] screen position, o.s = radius in metres at 600 m
  const v = new THREE.Vector3(o.ndc[0], o.ndc[1], 0.5).unproject(camera).sub(camera.position).normalize();
  obj.position.copy(camera.position).addScaledVector(v, o.d || 600); obj.scale.setScalar(o.s);
}
function worldState(Wd, f, L) {
  const night = !!L.night, cp = camera.position;
  for (const c of clouds) { c.visible = !night && (L.clouds !== false); const o = c.userData.off; c.position.set(cp.x + o[0], o[1], cp.z + o[2]); }
  for (const g of glows) { g.visible = L.candles !== false; g.material.opacity = (L.candleGlow ?? 0.7) * (0.85 + 0.15 * Math.sin(f * 0.9 + g.id2 * 1.7)); }
  fair.visible = !!Wd.fair;
  window.__crowd.mat.map = Wd.cheer === false ? window.__crowd.T[0] : window.__crowd.T[Math.floor(f / 4) % 3];
  window.__banner.visible = !Wd.fair; window.__mugs.set(Wd.mugs || 0);
  if (Wd.map) setBoard(window.__map, JSON.stringify(Wd.map), (g, w, h) => drawMap(g, w, h, Wd.map));
  window.__wheel.rotation.z = -f * 0.006; window.__carousel.rotation.y = f * 0.02;
  confettiSys.visible = !!Wd.confetti; if (Wd.confetti) { const c0 = Wd.confetti, a = confettiSys.geometry.attributes.position, b0 = confettiSys.userData.base; const md = (v, n) => ((v % n) + n) % n;
    for (let i = 0; i < a.count; i++) { a.array[i * 3] = c0[0] + b0[i * 3] + 0.3 * Math.sin(f * 0.07 + i); a.array[i * 3 + 1] = c0[1] + md(b0[i * 3 + 1] - f * 0.035 * (0.7 + (i % 5) * 0.12), 8); a.array[i * 3 + 2] = c0[2] + b0[i * 3 + 2] + 0.3 * Math.cos(f * 0.05 + i); } a.needsUpdate = true; }
  if (Wd.board) setBoard(window.__board, JSON.stringify(Wd.board), (g, w, h) => drawBoard(g, w, h, Wd.board));
  if (Wd.cal) setBoard(window.__cal, 'cal', drawCal);
  if (Wd.years) setBoard(window.__years, Wd.years, (g, w, h) => { g.fillStyle = '#f2e6c8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5a3418'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 170px Georgia, serif'; g.fillText(Wd.years, w / 2, h / 2 + 8); });
  if (Wd.arch) setBoard(window.__arch, Wd.arch, (g, w, h) => { g.fillStyle = '#2e5ea8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c84a'; g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#f6f2ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 96px Georgia, serif'; g.fillText('AGRICULTURAL FAIR', w / 2, h * 0.34); g.fillStyle = '#f2c84a'; g.font = 'bold 110px Georgia, serif'; g.fillText(Wd.arch, w / 2, h * 0.74); });
}
const drawCal = (g, w, h) => { g.fillStyle = '#f2ead6'; g.fillRect(0, 0, w, h); g.fillStyle = '#2e5ea8'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff6e6'; g.textAlign = 'center'; g.font = 'bold 66px Georgia, serif'; g.fillText('OCTOBER', w / 2, 84);
  g.fillStyle = '#2a2420'; g.font = 'bold 46px Georgia, serif'; g.fillText('1810', w / 2, 172); g.font = 'bold 30px sans-serif';
  for (let d = 1; d <= 31; d++) { const k = d, x = 44 + (k % 7) * 59, y = 240 + Math.floor(k / 7) * 66; g.fillStyle = k % 7 === 0 ? '#b8282b' : '#2a2420'; g.fillText(String(d), x, y); }
  g.strokeStyle = '#d0202a'; g.lineWidth = 6; g.beginPath(); g.ellipse(44 + (17 % 7) * 59, 240 + Math.floor(17 / 7) * 66 - 10, 30, 27, 0, 0, 7); g.stroke(); };
const drawBoard = (g, w, h, B) => { g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a6a2a'; g.lineWidth = 22; g.strokeRect(11, 11, w - 22, h - 22);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#2e5ea8'; g.font = 'bold 64px Georgia, serif'; g.fillText('GRAND FINALE', w / 2, 92); g.fillStyle = '#8a6a2a'; g.fillRect(90, 140, w - 180, 6);
  const items = ['CONCERT', 'FIREWORKS', 'BEER TENT']; items.forEach((t, i) => { const y = 230 + i * 130; g.fillStyle = '#2a2420'; g.font = 'bold 72px Georgia, serif'; g.fillText(t, w / 2, y);
    if (i < (B.x || 0)) { g.strokeStyle = '#d0202a'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2 - 230, y - 50); g.lineTo(w / 2 + 230, y + 50); g.moveTo(w / 2 + 230, y - 50); g.lineTo(w / 2 - 230, y + 50); g.stroke(); } });
  if (B.reveal) { g.save(); g.translate(w / 2, 690); g.rotate(-0.06); g.fillStyle = '#d0202a'; g.fillRect(-320, -80, 640, 160); g.fillStyle = '#fff6e6'; g.font = 'bold 74px Georgia, serif'; g.fillText('HORSE RACE!', 0, 8); g.restore(); }
  else { g.fillStyle = '#8a8078'; g.font = 'bold 120px Georgia, serif'; g.fillText('?', w / 2, 690); } };
const clamp01 = (x) => Math.max(0, Math.min(1, x));


function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; }); cardsW.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  let ni = 0, wi = 0;
  list.forEach((a) => {
    const c = a.wide ? getCardW(wi++) : getCard(ni++);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.blob !== 0) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.03, a.z); c.blob.scale.set((a.wide ? 2.8 : 1.2) * s, 0.62 * s, 1); }
  });
}


const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) { if (o.isSprite || o.isLine || o.isPoints) { if (on) { o.userData.vis0 = o.visible; o.visible = false; } else if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; } } return; }
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f, L);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.seed.value = (f * 7.13) % 97; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1; dofU.whip.value = C.whip || 0;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
