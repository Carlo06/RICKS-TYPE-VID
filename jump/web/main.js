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

// ================= JUMP WORLD =================
const mountMats = [];
const MAT = {
  asphalt: toon({ map: texR(P2.asphalt(21), 1, 40), color: '#9a9aa4' }), pave: toon({ map: texR(P2.pavement(22), 3, 120), color: '#e4e0e8' }),
  curb: toon({ color: '#b8b4bc' }), iron: toon({ color: '#3a3c44' }), white: toon({ color: '#f4f2ec' }), dark: toon({ color: '#25262e' }),
  glass: new THREE.MeshStandardMaterial({ color: '#8ab4d8', roughness: 0.15, metalness: 0.6 }), gold: new THREE.MeshStandardMaterial({ color: '#f0c048', roughness: 0.4, metalness: 0.35 }),
  wood: toon({ map: texR(P.planks(31), 4, 4), color: '#c89a6a' }), woodD: toon({ color: '#6a4428' }), leaf: toon({ color: '#5c9a42' }), trunk: toon({ color: '#6a4a32' }),
  grass: toon({ map: texR(P.grass(6), 300, 300), color: '#a8c068' }), red: toon({ color: '#c8302a' }), steel: toon({ color: '#b8bec8', roughness: 0.5, metalness: 0.4 }),
};
const textT = (lines, o = {}) => { const W_ = o.w || 1024, H_ = o.h || 256, [c, g] = cvs(W_, H_); g.fillStyle = o.bg || '#f2e6c8'; g.fillRect(0, 0, W_, H_);
  if (o.border !== false) { g.strokeStyle = o.bd || '#5a3418'; g.lineWidth = o.bw || 14; g.strokeRect(8, 8, W_ - 16, H_ - 16); }
  g.fillStyle = o.fg || '#3a2418'; g.textAlign = 'center'; g.textBaseline = 'middle';
  lines.forEach((ln, i) => { const [t, sz] = Array.isArray(ln) ? ln : [ln, o.size || 110]; g.font = `${o.weight || 900} ${sz}px ${o.font || 'Arial Black, Arial, sans-serif'}`; g.fillText(t, W_ / 2, H_ * (i + 0.5) / lines.length + (o.dy || 0)); }); return c; };
const stdT = (c, rx_ = 1, ry_ = 1, extra = {}) => toon({ map: texR(c, rx_, ry_), ...extra });
const dyn = [];
const dynBoard = (w, h, pw, ph, parent, x, y, z, ry = 0, mat = 'std') => { const [c, g] = cvs(pw, ph); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = add(new THREE.PlaneGeometry(w, h), mat === 'basic' ? new THREE.MeshBasicMaterial({ map: t, toneMapped: false }) : toon({ map: t }), x, y, z, parent, { cast: false }); m.rotation.y = ry; const o = { mesh: m, g, c, t, key: '' }; dyn.push(o); return o; };
const setBoard = (o, key, fn) => { if (o.key === key) return; o.key = key; o.g.save(); fn(o.g, o.c.width, o.c.height); o.g.restore(); o.t.needsUpdate = true; };

// ---- crowd texture (modern people), 3 poses: 0 crouched, 1 arms up (jump), 2 cheering / mixed ----
const crowdT = (seed, v) => { const [c, g] = cvs(2048, 256), r = P.rng(seed); const cols = ['#d8463a', '#f2c84a', '#3a8ad0', '#4f9a6a', '#8a5ad0', '#e86a9a', '#2b2f3a', '#f4f2ec', '#e08a3a', '#3ab0b0', '#5a6a8a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 64; i++) { const x = (i + r() * 0.6) * 2048 / 64 + row * 11, s = 0.85 + row * 0.12 + r() * 0.15, col = cols[Math.floor(r() * cols.length)];
    const ph = v === 2 ? Math.floor(r() * 3) : v, cr = ph === 0 ? 14 * s : 0, y = 120 + row * 38 + cr, hair = ['#2b211c', '#7a4a2a', '#c88a3a', '#1a1418', '#d8d8dc'][Math.floor(r() * 5)], mk = Math.floor(r() * 3);
    g.lineWidth = 3; g.strokeStyle = '#1a1418'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 38 * s, 14 * s, (ph === 0 ? 22 : 30) * s, 0, 0, 7); g.fill(); g.stroke(); g.lineCap = 'round';
    if (ph !== 0) { const sw = ph === 2 ? 6 * s : 0; g.beginPath(); g.moveTo(x - 10 * s, y + 20 * s); g.lineTo(x - 18 * s - sw, y - 18 * s); g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + 18 * s + sw, y - 18 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
    g.fillStyle = '#f8f2ea'; g.beginPath(); g.ellipse(x, y, 13 * s, 15 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - 9 * s, 13 * s, 8 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#1a1418';
    if (ph === 1 && mk === 0) { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.6 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.6 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 7 * s, 3.5 * s, 4.5 * s, 0, 0, 7); g.fill(); }
    else if (ph === 0) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 8 * s, y - 1); g.lineTo(x - 2 * s, y); g.moveTo(x + 2 * s, y); g.lineTo(x + 8 * s, y - 1); g.moveTo(x - 4 * s, y + 7 * s); g.lineTo(x + 4 * s, y + 7 * s); g.stroke(); g.lineWidth = 3; }
    else { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.4 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.4 * s, 0, 7); g.fill(); g.fillStyle = '#5a1e28'; g.beginPath(); g.arc(x, y + 4 * s, 6 * s, 0, Math.PI); g.closePath(); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
const CT = [crowdT(21, 0), crowdT(21, 1), crowdT(21, 2), crowdT(37, 1), crowdT(37, 2)];
const crowdRows = []; // {mesh, group, base y, phase}
const crowdRow = (parent, x, z, w, ry = 0, sc = 1, grp = 'city') => { const mat = new THREE.MeshStandardMaterial({ map: CT[0].clone(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  mat.map.repeat.set(w / (16 * sc), 1); mat.map.offset.x = (crowdRows.length * 0.37) % 1; mat.map.needsUpdate = true;
  const m = add(new THREE.PlaneGeometry(w, 2.0 * sc), mat, x, 1.0 * sc, z, parent, { cast: false }); m.rotation.y = ry; m.userData.ndSkip = true; m.userData.y0 = 1.0 * sc; m.userData.grp = grp; m.userData.k = crowdRows.length; crowdRows.push(m); return m; };

// ---- generic tree ----
const treeAt = (parent, x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); add(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 7), MAT.trunk, 0, 1.2, 0, g);
  const r = P.rng(Math.floor(x * 7 + z * 3)); for (let i = 0; i < 4; i++) { const b = add(new THREE.IcosahedronGeometry(0.9 + r() * 0.4, 1), MAT.leaf, (r() - 0.5) * 1.0, 2.9 + r() * 0.8, (r() - 0.5) * 1.0, g); b.material = toon({ color: ['#5c9a42', '#6aa84a', '#4f8a3a'][i % 3] }); } return g; };

// ================= CITY =================
const city = new THREE.Group(); city.position.set(...PL.CITY); world.add(city);
const facadeT = (seed, wall, glassC, floors, cols, shop) => { const [c, g] = cvs(512, 1024), r = P.rng(seed); g.fillStyle = wall; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.04})`; g.fillRect(r() * 512, r() * 1024, 4 + r() * 20, 2 + r() * 8); }
  const fh = 1024 / floors, cw = 512 / cols; for (let f = shop ? 1 : 0; f < floors; f++) for (let k = 0; k < cols; k++) { const x = k * cw + cw * 0.16, y = f * fh + fh * 0.18, w = cw * 0.68, h = fh * 0.6;
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x - 4, y - 4, w + 8, h + 10); g.fillStyle = glassC; g.fillRect(x, y, w, h);
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x - 4, y + h + 2, w + 8, 5); if (r() < 0.25) { g.fillStyle = ['#f2c84a', '#e86a6a', '#7ab8e8'][Math.floor(r() * 3)]; g.fillRect(x + 4, y + 4, w * 0.4, h - 8); } }
  return c; };
const WALLS = ['#e8d4b8', '#c8d8e8', '#f0c8b0', '#d8e8d0', '#e8e0f0', '#f2e2a8', '#c0c4cc', '#e8b8a8', '#b8c8d8'];
const SHOPS = [['CAFE', '#c8302a'], ['BAKERY', '#2e7ed0'], ['BOOKS', '#3a9a5a'], ['PIZZA', '#e08a3a'], ['FLOWERS', '#e86a9a'], ['MARKET', '#2b6a8a'], ['GYM', '#8a5ad0'], ['DELI', '#c8302a']];
const bld = (x, z, w, d, h, i, side) => { const g = new THREE.Group(); g.position.set(x, 0, z); city.add(g); const floors = Math.max(3, Math.round(h / 3.4)), cols = Math.max(2, Math.round(d / 3.2));
  const fm = toon({ map: P.tex(facadeT(40 + i, WALLS[i % WALLS.length], ['#5a7898', '#6a88a8', '#4a6888'][i % 3], floors, cols, true)) }), wm = toon({ map: texR(P.plaster(8 + i, 30), 2, 4), color: WALLS[i % WALLS.length] });
  const geo = box(w, h, d); const m = new THREE.Mesh(geo, [wm, wm, toon({ color: '#9a9aa2' }), wm, wm, wm]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  // street-facing facade plane (faces the road)
  const fp = add(new THREE.PlaneGeometry(d, h), fm, -side * (w / 2 + 0.02), h / 2, 0, g, { cast: false }); fp.rotation.y = -side * Math.PI / 2;
  add(box(w + 0.4, 0.4, d + 0.4), toon({ color: '#d8d4cc' }), 0, h + 0.2, 0, g); // cornice
  const [nm, nc] = SHOPS[i % SHOPS.length]; const aw = add(box(1.3, 0.12, d * 0.8), toon({ color: nc }), -side * (w / 2 + 0.65), 3.3, 0, g); aw.rotation.z = side * 0.25;
  const sg = add(new THREE.PlaneGeometry(d * 0.6, 0.7), stdT(textT([[nm, 150]], { bg: nc, fg: '#ffffff', border: false, w: 1024, h: 200 })), -side * (w / 2 + 0.05), 3.9, 0, g, { cast: false }); sg.rotation.y = -side * Math.PI / 2;
  const door = add(new THREE.PlaneGeometry(d * 0.7, 2.6), toon({ color: '#3a4a5a', roughness: 0.3 }), -side * (w / 2 + 0.03), 1.3, 0, g, { cast: false }); door.rotation.y = -side * Math.PI / 2;
  if (i % 2 === 0) { add(box(1.4, 1.0, 1.4), toon({ color: '#a8acb4' }), 0, h + 0.9, d * 0.2, g); add(new THREE.CylinderGeometry(0.7, 0.7, 1.6, 12), toon({ color: '#8a6a4a' }), w * 0.2, h + 1.2, -d * 0.25, g); }
  return g; };
{ const g0 = add(new THREE.PlaneGeometry(3000, 3000), toon({ color: '#8a8a90' }), 0, -0.02, 0, city, { cast: false }); g0.rotation.x = -Math.PI / 2;
  const rd = add(new THREE.PlaneGeometry(8, 420), MAT.asphalt, 0, 0.01, -150, city, { cast: false }); rd.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(4, 0.18, 420), MAT.pave, s * 6, 0.09, -150, city, { cast: false }); add(box(0.25, 0.2, 420), MAT.curb, s * 4.05, 0.1, -150, city, { cast: false }); }
  // crosswalk stripes
  for (let k = -3; k <= 3; k++) { const st_ = add(new THREE.PlaneGeometry(0.6, 3), MAT.white, k * 1.1, 0.02, -26, city, { cast: false }); st_.rotation.x = -Math.PI / 2; }
  const r = P.rng(12); let i = 0;
  for (const s of [-1, 1]) { let z = 18; while (z > -330) { const d = 9 + r() * 7, w = 12, h = 12 + r() * 22 + (z < -120 ? 12 : 0); bld(s * (8 + w / 2), z - d / 2, w, d, h, i++, s); z -= d + 0.3; } }
  // far skyline towers at the end of the street
  for (let k = 0; k < 14; k++) { const x = -70 + k * 11 + r() * 4, h = 50 + r() * 70; const m = add(box(9, h, 9), toon({ map: P.tex(facadeT(90 + k, '#c8ccd8', '#7a98b8', Math.round(h / 4), 3, false)), color: '#e0e4ec' }), x, h / 2, -360 - r() * 40, city); }
  // lamps + trees along sidewalks
  for (let z = 10; z > -300; z -= 14) for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(0.07, 0.1, 5, 8), MAT.iron, s * 4.5, 2.5, z, city); add(box(0.9, 0.07, 0.07), MAT.iron, s * 4.1, 5, z, city); add(box(0.5, 0.14, 0.26), toon({ color: '#f2eedc' }), s * 3.7, 4.95, z, city); treeAt(city, s * 6.8, z - 7, 1.1); }
  // traffic light
  const tl = new THREE.Group(); tl.position.set(-4.4, 0, -24); city.add(tl); add(new THREE.CylinderGeometry(0.08, 0.08, 4.2, 8), MAT.iron, 0, 2.1, 0, tl); add(box(0.4, 1.1, 0.3), MAT.dark, 0, 4.4, 0.1, tl);
  for (const [y, col] of [[4.75, '#e8402a'], [4.4, '#4a3a20'], [4.05, '#3a5a3a']]) add(new THREE.CircleGeometry(0.12, 12), new THREE.MeshBasicMaterial({ color: col }), 0, y, 0.26, tl, { cast: false });
  // giant billboard screen (countdown) on the right building
  const bb = new THREE.Group(); bb.position.set(0, 9, -45); for (const sx of [-4.9, 4.9]) add(new THREE.CylinderGeometry(0.22, 0.26, 12, 10), MAT.iron, sx, -3, -0.4, bb); city.add(bb); add(box(9.4, 5.6, 0.4), MAT.dark, 0, 0, -0.25, bb);
  window.__bill = dynBoard(9, 5.2, 1152, 666, bb, 0, 0, 0, 0, 'basic');
  // crowd: sidewalks + rows across the street
  for (const s of [-1, 1]) for (let z = -8; z > -250; z -= 2.2) crowdRow(city, s * 6, z, 3.6, 0, 1, 'city');
  for (let z = -16; z > -250; z -= 2.6) crowdRow(city, 0, z, 7.6, 0, 1, "city");
}
// ================= SPACE =================
const space = new THREE.Group(); space.position.set(...PL.SPACE); world.add(space);
const earthG = new THREE.Group(); space.add(earthG);
const earthMesh = add(new THREE.SphereGeometry(PL.ER, 64, 32), toon({ map: P.tex(P2.earth()), roughness: 0.75 }), 0, 0, 0, earthG, { cast: false });
const earthCl = add(new THREE.SphereGeometry(PL.ER * 1.015, 64, 32), new THREE.MeshStandardMaterial({ map: P.tex(P2.clouds()), transparent: true, alphaTest: 0.3, roughness: 1 }), 0, 0, 0, earthG, { cast: false }); earthCl.userData.ndSkip = true;
const atmoTex = P.tex(P.radial('110,170,255', 0.9));
const atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: atmoTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false })); atmo.scale.set(PL.ER * 2.75, PL.ER * 2.75, 1); earthG.add(atmo); earthG.rotation.z = 0.3;
const moonM = add(new THREE.SphereGeometry(2.7, 40, 20), toon({ map: P.tex(P2.moon(3)) }), 26, 9, -34, space, { cast: false });
// sun + orbit ring (orbit shot)
{ const sp = PL.SUN.map((v, i) => v - PL.SPACE[i]); add(new THREE.SphereGeometry(7, 32, 16), new THREE.MeshBasicMaterial({ color: '#ffe8a0', fog: false }), ...sp, space, { cast: false });
  const sg = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,220,140', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); sg.position.set(...sp); sg.scale.set(40, 40, 1); space.add(sg);
  const R0 = Math.hypot(sp[0], sp[2]); const ring = add(new THREE.TorusGeometry(R0, 0.12, 6, 240), new THREE.MeshBasicMaterial({ color: '#9fc8ff', transparent: true, opacity: 0.8, fog: false }), ...sp, space, { cast: false }); ring.rotation.x = Math.PI / 2; ring.userData.ndSkip = true; window.__orbit = ring; }
// balance scale
const scaleG = new THREE.Group(); scaleG.position.set(...PL.SCALE.c.map((v, i) => v - PL.SPACE[i])); space.add(scaleG);
const beamG = new THREE.Group(); scaleG.add(beamG); const pans = [];
{ add(new THREE.CylinderGeometry(0.5, 1.4, 16, 16), MAT.gold, 0, -8.2, 0, scaleG); add(new THREE.CylinderGeometry(4, 4.6, 1.0, 24), MAT.gold, 0, -16.5, 0, scaleG); add(new THREE.SphereGeometry(0.9, 16, 10), MAT.gold, 0, 0, 0, scaleG);
  add(box(PL.SCALE.half * 2 + 1, 0.6, 0.6), MAT.gold, 0, 0, 0, beamG);
  for (const s of [-1, 1]) { const p = new THREE.Group(); scaleG.add(p); pans.push(p); for (let k = 0; k < 3; k++) { const a = k * 2.094; const ch = add(new THREE.CylinderGeometry(0.05, 0.05, PL.SCALE.hang, 4), MAT.steel, Math.cos(a) * 2.2 * 0.5, PL.SCALE.hang / 2, Math.sin(a) * 2.2 * 0.5, p); ch.rotation.z = -Math.cos(a) * 0.3; ch.rotation.x = Math.sin(a) * 0.3; }
    add(new THREE.CylinderGeometry(4.2, 3.2, 0.5, 32), MAT.gold, 0, 0, 0, p); }
  add(new THREE.SphereGeometry(3.6, 48, 24), toon({ map: P.tex(P2.earth()) }), 0, 3.85, 0, pans[0], { cast: false }); }
window.__scale = (th) => { beamG.rotation.z = th; const H = PL.SCALE.half, h = PL.SCALE.hang; pans[0].position.set(-H * Math.cos(th), -H * Math.sin(th) - h, 0); pans[1].position.set(H * Math.cos(th), H * Math.sin(th) - h, 0); };
window.__scale(0);
// atom model
const atomG = new THREE.Group(); atomG.position.set(...PL.ATOM.map((v, i) => v - PL.SPACE[i])); space.add(atomG); const electrons = [];
{ const r = P.rng(5); for (let i = 0; i < 14; i++) { const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(0.32 * Math.cbrt(r())); add(new THREE.SphereGeometry(0.2, 16, 10), toon({ color: i % 2 ? '#e8503a' : '#9ab0c8', roughness: 0.4 }), v.x, v.y, v.z, atomG, { cast: false }); }
  const nG = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('255,160,120', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.6, fog: false })); nG.scale.set(2.4, 2.4, 1); atomG.add(nG);
  for (let k = 0; k < 3; k++) { const o = new THREE.Group(); o.rotation.set(k * 1.05 + 0.3, k * 0.9, k * 0.5); atomG.add(o); const ring = add(new THREE.TorusGeometry(3.2, 0.025, 6, 160), new THREE.MeshBasicMaterial({ color: '#8fd0ff', fog: false }), 0, 0, 0, o, { cast: false }); ring.scale.y = 0.55; ring.userData.ndSkip = true;
    const e = add(new THREE.SphereGeometry(0.13, 12, 8), new THREE.MeshBasicMaterial({ color: '#c8f0ff', fog: false }), 3.2, 0, 0, o, { cast: false }); const eg = new THREE.Sprite(new THREE.SpriteMaterial({ map: P.tex(P.radial('140,210,255', 0.9)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); eg.scale.set(0.9, 0.9, 1); e.add(eg); electrons.push({ e, k }); } }
// ================= CLASSROOM =================
const cls = new THREE.Group(); cls.position.set(...PL.CLASS); world.add(cls);
{ const fl = add(new THREE.PlaneGeometry(20, 16), MAT.wood, 0, 0, 2, cls, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const wm = toon({ map: texR(P.plaster(8, 30), 4, 2), color: '#d8e4d0' }); add(box(20, 6, 0.3), wm, 0, 3, -4.2, cls); add(box(0.3, 6, 16), wm, -8, 3, 2, cls); add(box(0.3, 6, 16), wm, 8, 3, 2, cls); add(box(20, 0.3, 16), toon({ color: '#eef0ea' }), 0, 6, 2, cls);
  add(box(20, 1.0, 0.1), toon({ color: '#8a6a4a' }), 0, 0.5, -4.0, cls); // wainscot
  add(box(6.6, 3.4, 0.14), MAT.woodD, 0, 2.6, -3.98, cls); window.__chalk = dynBoard(6.2, 3.0, 1600, 774, cls, 0, 2.6, -3.88, 0, 'basic'); add(box(6.4, 0.08, 0.2), MAT.woodD, 0, 1.05, -3.8, cls);
  // wall clock (left of board)
  add(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 40), toon({ color: '#2b2f3a' }), -4.6, 3.6, -3.98, cls).rotation.x = Math.PI / 2; window.__clock = dynBoard(1.1, 1.1, 512, 512, cls, -4.6, 3.6, -3.9, 0, 'basic');
  // poster (right)
  add(new THREE.PlaneGeometry(1.6, 2.0), stdT(textT([['GRAVITY', 90], ['F = G m1 m2 / r²', 56], ['NEWTON\'S 3RD LAW', 54], ['EVERY PUSH HAS', 54], ['A PUSH BACK', 54]], { bg: '#f6f0dc', fg: '#2e4a7a', bd: '#2e4a7a', w: 800, h: 1000 })), 4.6, 2.9, -4.02, cls, { cast: false });
  // side windows with daylight
  for (const z of [-1.5, 2.5]) { const wn = add(new THREE.PlaneGeometry(2.6, 2.4), new THREE.MeshBasicMaterial({ color: '#cfe6ff' }), 7.83, 3.0, z, cls, { cast: false }); wn.rotation.y = -Math.PI / 2; add(box(0.1, 2.6, 0.12), MAT.white, 7.8, 3.0, z, cls); }
  // teacher desk + globe + seismograph
  const dk = new THREE.Group(); dk.position.set(2.0, 0, -1.6); cls.add(dk); add(box(2.6, 0.1, 1.1), MAT.woodD, 0, 0.92, 0, dk); for (const [x, z] of [[-1.2, -0.45], [1.2, -0.45], [-1.2, 0.45], [1.2, 0.45]]) add(box(0.1, 0.9, 0.1), MAT.woodD, x, 0.45, z, dk);
  add(box(2.5, 0.8, 0.06), MAT.woodD, 0, 0.5, -0.5, dk);
  const gb = add(new THREE.SphereGeometry(0.28, 32, 16), toon({ map: P.tex(P2.earth()) }), 0.85, 1.45, 0.05, dk); window.__globe = gb; add(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), MAT.gold, 0.85, 1.12, 0.05, dk); add(new THREE.CylinderGeometry(0.15, 0.18, 0.05, 16), MAT.woodD, 0.85, 0.97, 0.05, dk);
  const sm = new THREE.Group(); sm.position.set(-0.55, 0.97, 0.1); dk.add(sm); add(box(0.9, 0.36, 0.5), toon({ color: '#5a6a7a' }), 0, 0.18, 0, sm); const drum = add(new THREE.CylinderGeometry(0.15, 0.15, 0.62, 20), MAT.white, 0, 0.52, 0.02, sm); drum.rotation.z = Math.PI / 2;
  window.__seis = dynBoard(0.62, 0.3, 768, 372, sm, 0, 0.52, 0.17, 0, 'basic'); add(box(0.03, 0.03, 0.3), MAT.dark, 0.12, 0.62, 0.15, sm).rotation.x = 0.2;
  add(new THREE.PlaneGeometry(0.8, 0.12), stdT(textT([['SEISMOGRAPH', 120]], { bg: '#2b2f3a', fg: '#f2c84a', border: false, w: 1024, h: 160 })), 0, 0.2, 0.26, sm, { cast: false });
  // student desks
  for (const x of [-5, -2.6, 2.6, 5]) for (const z of [3.5, 6]) { add(box(1.2, 0.06, 0.7), MAT.woodD, x, 0.76, z, cls); add(box(0.06, 0.76, 0.06), MAT.iron, x - 0.5, 0.38, z, cls); add(box(0.06, 0.76, 0.06), MAT.iron, x + 0.5, 0.38, z, cls); }
}
// ================= FIELD + STAGE =================
const field = new THREE.Group(); field.position.set(...PL.FIELD); world.add(field);
{ const g = new THREE.PlaneGeometry(4000, 4000, 60, 60); g.rotateX(-Math.PI / 2); add(g, MAT.grass, 0, 0, 0, field, { cast: false });
  for (let z = -6, k = 0; z > -420; z -= 2.3 + k * 0.012, k++) crowdRow(field, 0, z, 520, 0, 1.0 + Math.min(0.6, k * 0.004), 'field');
  // hills + far trees on horizon
  const r = P.rng(70); for (let i = 0; i < 16; i++) { const h = add(new THREE.SphereGeometry(80 + r() * 60, 20, 10), toon({ color: i % 2 ? '#8ab060' : '#9ab870' }), -700 + i * 95, -30, -700 - r() * 200, field, { cast: false }); h.scale.y = 0.5; }
  // giant ruler next to the first row (30 cm jump)
  const rl = new THREE.Group(); rl.position.set(1.15, 0, -5.4); field.add(rl); window.__ruler = rl;
  const [rc, rg] = cvs(128, 1024); rg.fillStyle = '#f2c84a'; rg.fillRect(0, 0, 128, 1024); rg.fillStyle = '#2a2420'; for (let k = 0; k <= 50; k++) { const y = 1024 - k * 1024 / 50, L = k % 10 === 0 ? 70 : k % 5 === 0 ? 45 : 25; rg.fillRect(0, y - 2, L, 4); if (k % 10 === 0 && k) { rg.font = 'bold 34px Arial'; rg.fillText(String(k), 74, y + 12); } }
  rg.fillStyle = '#d0202a'; rg.fillRect(0, 1024 - 30 * 1024 / 50 - 5, 128, 10);
  add(box(0.16, 1.0, 0.04), toon({ map: P.tex(rc), color: '#ffffff' }), 0, 0.5, 0, rl);
  const lbl = add(new THREE.PlaneGeometry(0.5, 0.17), stdT(textT([['30 cm', 140]], { bg: '#d0202a', fg: '#ffffff', border: false, w: 512, h: 160 })), 0.0, 1.14, 0.03, rl, { cast: false });
}
const stage = new THREE.Group(); stage.position.set(...PL.STAGE); stage.rotation.y = Math.PI; world.add(stage);   // local +z faces the crowd (-z world)
{ add(box(12, 1.2, 6), MAT.wood, 0, 0.6, -3, stage); add(box(12.4, 0.2, 6.4), MAT.woodD, 0, 1.25, -3, stage);
  add(box(12, 6, 0.3), toon({ color: '#2a3a6a' }), 0, 4.2, -5.9, stage); window.__banner = dynBoard(10, 2.2, 1600, 352, stage, 0, 5.4, -5.72, 0, 'basic');
  for (const s of [-1, 1]) { add(box(0.4, 8, 0.4), MAT.iron, s * 6.2, 4, -5.9, stage); const spot = glowAt(s * 6.2, 7.8, -5.4, stage, 2.4); }
  // podium + trophy + plaque
  add(box(1.3, 1.2, 0.9), toon({ color: '#f4f2ec' }), 0, 1.9, -2.2, stage); add(box(1.4, 0.1, 1.0), MAT.gold, 0, 2.55, -2.2, stage);
  const tp = []; for (let i = 0; i <= 20; i++) { const t = i / 20; tp.push(new THREE.Vector2(0.06 + 0.42 * Math.pow(t, 1.6) * (t > 0.92 ? 1.05 : 1) + (t < 0.18 ? 0.18 * (1 - t / 0.18) : 0), t * 1.2)); }
  const cup = add(new THREE.LatheGeometry(tp, 32), MAT.gold, 0, 2.6, -2.2, stage); cup.material = new THREE.MeshStandardMaterial({ color: '#f4c84a', roughness: 0.35, metalness: 0.4, emissive: '#3a2a08', side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const hd = add(new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI), MAT.gold, s * 0.5, 3.45, -2.2, stage); hd.rotation.z = -s * Math.PI / 2; }
  add(box(0.6, 0.14, 0.4), MAT.woodD, 0, 2.67, -2.2, stage);
  window.__plaque = dynBoard(1.1, 0.42, 1024, 392, stage, 0, 1.95, -1.74, 0, 'basic');
  // little atom model on top of the trophy (the "achievement")
  const ta = new THREE.Group(); ta.position.set(0, 4.05, -2.2); stage.add(ta); window.__tatom = ta; add(new THREE.SphereGeometry(0.07, 12, 8), toon({ color: '#e8503a' }), 0, 0, 0, ta, { cast: false });
  for (let k = 0; k < 3; k++) { const rr = add(new THREE.TorusGeometry(0.22, 0.008, 4, 60), MAT.gold, 0, 0, 0, ta, { cast: false }); rr.rotation.set(k * 1.05, k * 0.8, 0); rr.scale.y = 0.55; }
}
// per-row pose textures (same source -> shared GPU upload)
for (const m of crowdRows) { const rep = m.material.map.repeat.x, off = m.material.map.offset.x; m.userData.T = CT.map((t) => { const c = t.clone(); c.repeat.set(rep, 1); c.offset.x = off; c.needsUpdate = true; return c; }); m.material.map = m.userData.T[0]; }

// ---------- board painters ----------
const chalkBg = (() => { const [c, g] = cvs(1600, 774), r = P.rng(3); g.fillStyle = '#2f4a3c'; g.fillRect(0, 0, 1600, 774); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`; g.beginPath(); g.ellipse(r() * 1600, r() * 774, 40 + r() * 160, 10 + r() * 40, r() * 3, 0, 7); g.fill(); } return c; })();
const popK = (t, a) => { const x = Math.max(0, Math.min(1, (t - a) / 6)); return x + 0.35 * Math.sin(x * Math.PI); };
const chalkLine = (g, pts, col = '#f4f2ea', w = 9) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = 0.92; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.globalAlpha = 1; };
const chalkText = (g, t, x, y, sz, col = '#f4f2ea', k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = col; g.globalAlpha = 0.93; g.font = `900 ${sz}px Arial Black, Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, 0, 0); g.restore(); };
const arrow = (g, x0, y0, x1, y1, col, w = 12) => { chalkLine(g, [[x0, y0], [x1, y1]], col, w); const a = Math.atan2(y1 - y0, x1 - x0), L = 34; chalkLine(g, [[x1 - L * Math.cos(a - 0.5), y1 - L * Math.sin(a - 0.5)], [x1, y1], [x1 - L * Math.cos(a + 0.5), y1 - L * Math.sin(a + 0.5)]], col, w); };
const stick = (g, x, y, s = 1, col = '#f4f2ea', arms = 1) => { g.strokeStyle = col; g.lineWidth = 8 * s; g.beginPath(); g.arc(x, y - 92 * s, 18 * s, 0, 7); g.stroke(); chalkLine(g, [[x, y - 74 * s], [x, y - 34 * s]], col, 8 * s); chalkLine(g, [[x - 18 * s, y], [x, y - 34 * s], [x + 18 * s, y]], col, 8 * s);
  chalkLine(g, [[x - 26 * s, y - 70 * s - arms * 26 * s], [x, y - 62 * s], [x + 26 * s, y - 70 * s - arms * 26 * s]], col, 8 * s); };
const drawChalk = (g, w, h, S) => { g.drawImage(chalkBg, 0, 0); const t = S.t;
  if (S.mode === 'title') { chalkText(g, 'PHYSICS!', 800, 230, 130, '#f4f2ea', popK(t, 0)); chalkText(g, 'every push', 800, 420, 62, '#f2d86a', popK(t, 14)); chalkText(g, 'gets a push back', 800, 510, 62, '#f2d86a', popK(t, 18)); chalkLine(g, [[520, 580], [1080, 580]], '#f2d86a', 7); }
  if (S.mode === 'push') { g.strokeStyle = '#7ac8f0'; g.lineWidth = 12; g.globalAlpha = 0.9; g.beginPath(); g.arc(800, 1560, 1000, 0, 7); g.stroke(); g.globalAlpha = 1; chalkText(g, 'EARTH', 800, 680, 70, '#7ac8f0');
    const up = Math.min(1, Math.max(0, (t - 10) / 10)), y = 560 - 170 * (up < 1 ? Math.sin(up * Math.PI / 2) : 1); stick(g, 800, y, 1.6, '#f4f2ea', up > 0 ? 1 : -0.5);
    if (t > 10) { arrow(g, 1000, 520, 1000, 520 - 260 * Math.min(1, (t - 10) / 8), '#f4f2ea', 16); chalkText(g, 'YOU', 1110, 330, 70, '#f4f2ea', popK(t, 12)); }
    if (t > 40) { arrow(g, 620, 590, 620, 590 + 150 * Math.min(1, (t - 40) / 8), '#f08aa8', 16); chalkText(g, 'PUSH', 520, 520, 64, '#f08aa8', popK(t, 42)); }
    chalkText(g, 'OPPOSITE!', 800, 110, 110, '#f2d86a', popK(t, 62)); }
  if (S.mode === 'cancel') { const cx = 800, cy = 360, R = 140; g.strokeStyle = '#7ac8f0'; g.lineWidth = 12; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); chalkText(g, 'EARTH', cx, cy, 58, '#7ac8f0');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.2, k = popK(t, i * 3); if (k <= 0) continue; const px = cx + Math.cos(a) * (R + 10), py = cy + Math.sin(a) * (R + 10);
      g.save(); g.translate(px, py); g.rotate(a + Math.PI / 2); stick(g, 0, 0, 0.55 * Math.min(1, k)); g.restore();
      if (t > 26) arrow(g, cx + Math.cos(a) * (R + 105), cy + Math.sin(a) * (R + 105), cx + Math.cos(a) * (R + 22), cy + Math.sin(a) * (R + 22), '#f08aa8', 10); }
    if (t > 58) { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.2; chalkLine(g, [[cx + Math.cos(a) * (R + 120), cy + Math.sin(a) * (R + 120)], [cx - Math.cos(a) * (R + 120), cy - Math.sin(a) * (R + 120)]], '#f2d86a', 8); } }
    chalkText(g, 'CANCEL OUT!', 800, 690, 76, '#f2d86a', popK(t, 60)); }
};
const drawBill = (g, w, h, B) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16285a'); gr.addColorStop(1, '#0a1230'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#7ac8f0'; g.font = '900 64px Arial Black, Arial'; g.fillText('WORLD JUMP DAY', w / 2, 80);
  const n = B.n, k = B.k ?? 1; g.save(); g.translate(w / 2, h / 2 + 50); g.scale(k, k); g.shadowColor = '#ffd860'; g.shadowBlur = 40; g.fillStyle = n === 'JUMP!' ? '#ffd860' : '#ffffff'; g.font = `900 ${n === 'JUMP!' ? 230 : n ? 360 : 150}px Arial Black, Arial`; g.fillText(n || 'GET READY', 0, 0); g.restore(); };
const drawClock = (g, w, h, C) => { g.fillStyle = '#f8f6ee'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.fillStyle = '#2b2f3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px Arial';
  for (let k = 1; k <= 12; k++) { const a = k * Math.PI / 6; g.fillText(String(k), 256 + Math.sin(a) * 200, 256 - Math.cos(a) * 200); } g.font = '900 34px Arial'; g.fillStyle = '#d0202a'; g.fillText('24-HOUR DAY', 256, 350);
  g.lineCap = 'round'; g.strokeStyle = '#2b2f3a'; g.lineWidth = 16; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(C.h) * 110, 256 - Math.cos(C.h) * 110); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + Math.sin(C.m) * 170, 256 - Math.cos(C.m) * 170); g.stroke();
  g.fillStyle = '#d0202a'; g.beginPath(); g.arc(256, 256, 14, 0, 7); g.fill(); };
const drawSeis = (g, w, h, S) => { g.fillStyle = '#fbfaf4'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(80,140,200,.35)'; g.lineWidth = 2; for (let x = 0; x < w; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.strokeStyle = '#1a1418'; g.lineWidth = 6; g.beginPath(); for (let x = 0; x < w; x += 4) { const y = h / 2 + Math.sin((x + S.t * 9) * 0.21) * 2.5 + Math.sin((x + S.t * 9) * 0.07) * 1.5; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); };
const drawBanner = (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2e5ea8'); gr.addColorStop(1, '#5a3a9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c84a'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 130px Arial Black, Arial'; g.fillText('MISSION: JUMP!', w / 2, h / 2 + 6); };
const drawPlaque = (g, w, h) => { g.fillStyle = '#2b2f3a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e0b040'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#f2d86a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 76px Arial Black, Arial'; g.fillText('EARTH MOVED:', w / 2, 130); g.fillStyle = '#ffffff'; g.font = '900 70px Arial Black, Arial'; g.fillText('LESS THAN 1 ATOM', w / 2, 260); };
setBoard(window.__banner, 'b', drawBanner); setBoard(window.__plaque, 'p', drawPlaque);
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
  const cp = camera.position;
  for (const c of clouds) { c.visible = L.clouds !== false; const o = c.userData.off; c.position.set(cp.x + o[0], o[1], cp.z + o[2]); }
  for (const g of glows) { g.visible = L.candles !== false; g.material.opacity = (L.candleGlow ?? 0.7) * (0.85 + 0.15 * Math.sin(f * 0.9 + g.id2 * 1.7)); }
  for (const m of crowdRows) { const C_ = (Wd.crowd || {})[m.userData.grp] || { air: 0, pose: 2 }; const k = m.userData.k;
    let air = C_.air || 0, pose = C_.pose ?? 2;
    if (C_.chaos) { const ph = (f * 0.11 + k * 0.73) % 1, j = Math.max(0, Math.sin(ph * Math.PI * 2)); air = j * 0.5; pose = j > 0.1 ? (k % 2 ? 3 : 1) : 0; }
    if (C_.cheer) { pose = (Math.floor(f / 4) + k) % 2 ? 2 : 4; air = Math.abs(Math.sin(f * 0.25 + k)) * 0.12; }
    m.position.y = m.userData.y0 + air; m.material.map = m.userData.T[pose]; }
  earthG.rotation.y = Wd.earthRot ?? f * 0.002; earthCl.rotation.y = (Wd.earthRot ?? f * 0.002) * 0.3 + 0.4; earthG.position.set(...(Wd.earthOff || [0, 0, 0]));
  window.__scale(Wd.tilt || 0); for (const { e, k } of electrons) { const a = f * (0.09 + k * 0.03) + k * 2; e.position.set(3.2 * Math.cos(a), 3.2 * 0.55 * Math.sin(a), 0); }
  window.__orbit.visible = !!Wd.orbit;
  if (Wd.bill) setBoard(window.__bill, JSON.stringify(Wd.bill), (g, w, h) => drawBill(g, w, h, Wd.bill));
  if (Wd.chalk) setBoard(window.__chalk, JSON.stringify(Wd.chalk), (g, w, h) => drawChalk(g, w, h, Wd.chalk));
  if (Wd.clock) setBoard(window.__clock, JSON.stringify(Wd.clock), (g, w, h) => drawClock(g, w, h, Wd.clock));
  if (Wd.seis !== undefined) setBoard(window.__seis, 's' + Wd.seis, (g, w, h) => drawSeis(g, w, h, { t: Wd.seis }));
  window.__globe.rotation.y = f * 0.03; window.__tatom.rotation.y = f * 0.05; window.__ruler.visible = !!Wd.ruler;
}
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
