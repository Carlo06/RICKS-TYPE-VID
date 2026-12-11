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
const crowdT = (seed, v, arr = false) => { const [c, g] = cvs(2048, 256), r = P.rng(seed); const cols = ['#d8463a', '#f2c84a', '#3a8ad0', '#4f9a6a', '#8a5ad0', '#e86a9a', '#2b2f3a', '#f4f2ec', '#e08a3a', '#3ab0b0', '#5a6a8a'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 64; i++) { const x = (i + r() * 0.6) * 2048 / 64 + row * 11, s = 0.85 + row * 0.12 + r() * 0.15, col = cols[Math.floor(r() * cols.length)];
    const ph = v === 2 ? Math.floor(r() * 3) : v === 3 ? (r() < 0.15 ? 2 : 3) : v, cr = ph === 0 ? 14 * s : 0, y = 120 + row * 38 + cr, hair = ['#2b211c', '#7a4a2a', '#c88a3a', '#1a1418', '#d8d8dc'][Math.floor(r() * 5)], mk = Math.floor(r() * 3);
    g.lineWidth = 3; g.strokeStyle = '#1a1418'; g.fillStyle = col; g.beginPath(); g.ellipse(x, y + 38 * s, 14 * s, (ph === 0 ? 22 : 30) * s, 0, 0, 7); g.fill(); g.stroke(); g.lineCap = 'round';
    if (ph === 3) { g.beginPath(); g.moveTo(x - 11 * s, y + 22 * s); g.lineTo(x - 15 * s, y + 52 * s); g.moveTo(x + 11 * s, y + 22 * s); g.lineTo(x + 15 * s, y + 52 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
    else if (ph !== 0) { const sw = ph === 2 ? 6 * s : 0; g.beginPath(); g.moveTo(x - 10 * s, y + 20 * s); g.lineTo(x - 18 * s - sw, y - 18 * s); g.moveTo(x + 10 * s, y + 20 * s); g.lineTo(x + 18 * s + sw, y - 18 * s); g.lineWidth = 7 * s; g.strokeStyle = '#1a1418'; g.stroke(); g.lineWidth = 4.5 * s; g.strokeStyle = col; g.stroke(); g.lineWidth = 3; g.strokeStyle = '#1a1418'; }
    g.fillStyle = '#f8f2ea'; g.beginPath(); g.ellipse(x, y, 13 * s, 15 * s, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = hair; g.beginPath(); g.ellipse(x, y - 9 * s, 13 * s, 8 * s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#1a1418';
    if (ph === 1 && mk === 0) { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.6 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.6 * s, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 7 * s, 3.5 * s, 4.5 * s, 0, 0, 7); g.fill(); }
    else if (ph === 0) { g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 8 * s, y - 1); g.lineTo(x - 2 * s, y); g.moveTo(x + 2 * s, y); g.lineTo(x + 8 * s, y - 1); g.moveTo(x - 4 * s, y + 7 * s); g.lineTo(x + 4 * s, y + 7 * s); g.stroke(); g.lineWidth = 3; }
    else { g.beginPath(); g.arc(x - 5 * s, y - 1, 2.4 * s, 0, 7); g.arc(x + 5 * s, y - 1, 2.4 * s, 0, 7); g.fill(); g.fillStyle = '#5a1e28'; g.beginPath(); g.arc(x, y + 4 * s, 6 * s, 0, Math.PI); g.closePath(); g.fill(); }
    if (arr && row === 2 && i % 2 === 0) { const ay = y + 76 * s; g.fillStyle = '#ff3a3a'; g.strokeStyle = '#1a1418'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 3 * s, ay); g.lineTo(x + 3 * s, ay); g.lineTo(x + 3 * s, ay + 10 * s); g.lineTo(x + 8 * s, ay + 10 * s); g.lineTo(x, ay + 19 * s); g.lineTo(x - 8 * s, ay + 10 * s); g.lineTo(x - 3 * s, ay + 10 * s); g.closePath(); g.fill(); g.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; };
const CT = [crowdT(21, 0), crowdT(21, 1), crowdT(21, 2), crowdT(37, 1), crowdT(37, 2), crowdT(21, 1, true), crowdT(37, 1, true), crowdT(21, 3)];
const crowdRows = []; // {mesh, group, base y, phase}
const crowdRow = (parent, x, z, w, ry = 0, sc = 1, grp = 'city', yb = 0) => { const mat = new THREE.MeshStandardMaterial({ map: CT[0].clone(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1 });
  mat.map.repeat.set(w / (16 * sc), 1); mat.map.offset.x = (crowdRows.length * 0.37) % 1; mat.map.needsUpdate = true;
  const m = add(new THREE.PlaneGeometry(w, 2.0 * sc), mat, x, yb + 1.0 * sc, z, parent, { cast: false }); m.rotation.y = ry; m.userData.ndSkip = true; m.userData.y0 = yb + 1.0 * sc; m.userData.grp = grp; m.userData.k = crowdRows.length; crowdRows.push(m); return m; };

// ---- generic tree ----
const treeAt = (parent, x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); parent.add(g); add(new THREE.CylinderGeometry(0.12, 0.18, 2.4, 7), MAT.trunk, 0, 1.2, 0, g);
  const r = P.rng(Math.floor(x * 7 + z * 3)); for (let i = 0; i < 4; i++) { const b = add(new THREE.IcosahedronGeometry(0.9 + r() * 0.4, 1), MAT.leaf, (r() - 0.5) * 1.0, 2.9 + r() * 0.8, (r() - 0.5) * 1.0, g); b.material = toon({ color: ['#5c9a42', '#6aa84a', '#4f8a3a'][i % 3] }); } (window.WT ||= []).push(g); return g; };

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
const z0r = (z) => z; const bld = (x, z, w, d, h, i, side) => { const g = new THREE.Group(); g.position.set(x, 0, z); city.add(g); const floors = Math.max(3, Math.round(h / 3.4)), cols = Math.max(2, Math.round(d / 3.2));
  const fm = toon({ map: P.tex(facadeT(40 + i, WALLS[i % WALLS.length], ['#5a7898', '#6a88a8', '#4a6888'][i % 3], floors, cols, true)) }), wm = toon({ map: texR(P.plaster(8 + i, 30), 2, 4), color: WALLS[i % WALLS.length] });
  const geo = box(w, h, d); const m = new THREE.Mesh(geo, [wm, wm, toon({ color: '#9a9aa2' }), wm, wm, wm]); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  // street-facing facade plane (faces the road)
  const fp = add(new THREE.PlaneGeometry(d, h), fm, -side * (w / 2 + 0.02), h / 2, 0, g, { cast: false }); fp.rotation.y = -side * Math.PI / 2;
  add(box(w + 0.4, 0.4, d + 0.4), toon({ color: '#d8d4cc' }), 0, h + 0.2, 0, g); // cornice
  const [nm, nc] = SHOPS[i % SHOPS.length]; const aw = add(box(1.3, 0.12, d * 0.8), toon({ color: nc }), -side * (w / 2 + 0.65), 3.3, 0, g); aw.rotation.z = side * 0.25;
  const sg = add(new THREE.PlaneGeometry(d * 0.6, 0.7), stdT(textT([[nm, 150]], { bg: nc, fg: '#ffffff', border: false, w: 1024, h: 200 })), -side * (w / 2 + 0.05), 3.9, 0, g, { cast: false }); sg.rotation.y = -side * Math.PI / 2;
  const door = add(new THREE.PlaneGeometry(d * 0.7, 2.6), toon({ color: '#3a4a5a', roughness: 0.3 }), -side * (w / 2 + 0.03), 1.3, 0, g, { cast: false }); door.rotation.y = -side * Math.PI / 2;
  if (i % 3 !== 2 && z0r(z) > -200) for (let rz = -d / 2 + 1.2; rz < d / 2 - 0.8; rz += 1.9) crowdRow(g, -side * 1.5, rz, w - 4.5, 0, 1, 'roof', h + 0.4);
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
  const R0 = Math.hypot(sp[0], sp[2]); const ring = add(new THREE.TorusGeometry(R0 - 1.4 * PL.ER, 0.12, 6, 360), new THREE.MeshBasicMaterial({ color: '#9fc8ff', transparent: true, opacity: 0.8, fog: false }), ...sp, space, { cast: false }); ring.rotation.x = Math.PI / 2; ring.userData.ndSkip = true; window.__orbit = ring; }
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
  add(new THREE.CylinderGeometry(0.5, 0.5, 0.1, 40), toon({ color: '#2b2f3a' }), -2.6, 4.95, -3.98, cls).rotation.x = Math.PI / 2; window.__clock = dynBoard(0.9, 0.9, 512, 512, cls, -2.6, 4.95, -3.9, 0, 'basic');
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

// ================= ANTS SETS: suburb street + hero house, kitchen + backyard, city intersection + tower + parking lot, macro garden, science stage, forest nest =================
const G4 = {}; window.G4 = G4;
const A4 = { siding: (hue, sat, lig) => toon({ map: texR(P3.clapboard(60 + hue, hue, sat, lig), 1, 1) }) };
const shingleT = (seed, col = [24, 12, 34]) => { const [c, g] = cvs(512, 512), r = P.rng(seed), [h, s, l] = col; g.fillStyle = `hsl(${h},${s}%,${l}%)`; g.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 16; row++) { const y = row * 32, off = (row % 2) * 24; for (let k = -1; k < 12; k++) { const x = k * 48 + off, L = l - 6 + r() * 12; g.fillStyle = `hsl(${h},${s}%,${L}%)`; g.fillRect(x + 2, y + 2, 44, 28); }
    g.fillStyle = `hsla(${h},${s}%,${l - 18}%,.9)`; g.fillRect(0, y + 28, 512, 4); } return c; };
const garageT = (col = '#f2f0ea') => { const [c, g] = cvs(512, 512); g.fillStyle = col; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, i * 128 + 122, 512, 6); for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 4; g.strokeRect(k * 128 + 14, i * 128 + 18, 100, 92); } } return c; };
const soilT = (seed) => { const [c, g] = cvs(1024, 1024), r = P.rng(seed); g.fillStyle = '#6a4a32'; g.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 2600; k++) { const x = r() * 1024, y = r() * 1024, rr = 2 + r() * 9; g.fillStyle = `hsl(${22 + r() * 16},${28 + r() * 18}%,${22 + r() * 26}%)`; g.beginPath(); g.ellipse(x, y, rr, rr * (0.6 + r() * 0.4), r() * 3, 0, 7); g.fill(); }
  for (let k = 0; k < 90; k++) { const x = r() * 1024, y = r() * 1024; g.fillStyle = 'rgba(255,240,220,.22)'; g.beginPath(); g.arc(x, y, 2 + r() * 3, 0, 7); g.fill(); } return c; };
const gridT = () => { const [c, g] = cvs(512, 512); g.fillStyle = '#0c1424'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,200,255,.55)'; g.lineWidth = 4; g.strokeRect(0, 0, 512, 512); g.strokeStyle = 'rgba(90,200,255,.18)'; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(k * 128, 0); g.lineTo(k * 128, 512); g.moveTo(0, k * 128); g.lineTo(512, k * 128); g.stroke(); } return c; };
const fabricT = (col, seed) => { const [c, g] = cvs(256, 512), r = P.rng(seed); g.fillStyle = col; g.fillRect(0, 0, 256, 512); for (let k = 0; k < 9; k++) { const x = k * 30 + r() * 8; const gr = g.createLinearGradient(x - 14, 0, x + 14, 0); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, 'rgba(0,0,0,.16)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - 14, 0, 28, 512); } return c; };
const leafT = () => { const [c, g] = cvs(1024, 512); g.clearRect(0, 0, 1024, 512); g.fillStyle = '#5a9a3a'; g.beginPath(); g.moveTo(20, 256); g.bezierCurveTo(200, 20, 760, 10, 1004, 256); g.bezierCurveTo(760, 500, 200, 490, 20, 256); g.fill();
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, 'rgba(255,255,200,.18)'); gr.addColorStop(1, 'rgba(0,40,0,.2)'); g.fillStyle = gr; g.fill();
  g.strokeStyle = '#3a7426'; g.lineWidth = 10; g.beginPath(); g.moveTo(20, 256); g.lineTo(1000, 256); g.stroke(); g.lineWidth = 5; for (let k = 1; k < 9; k++) { const x = k * 105; g.beginPath(); g.moveTo(x, 256); g.quadraticCurveTo(x + 50, 180, x + 90, 120 + k * 4); g.moveTo(x, 256); g.quadraticCurveTo(x + 50, 330, x + 90, 392 - k * 4); g.stroke(); } return c; };
const conT = (seed) => { const [c, g] = cvs(512, 512), r = P.rng(seed); g.fillStyle = '#b8b4ac'; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? '60,58,54' : '250,248,240'},${r() * 0.12})`; g.fillRect(r() * 512, r() * 512, 2 + r() * 5, 2 + r() * 5); } g.strokeStyle = 'rgba(60,58,54,.3)'; g.lineWidth = 2; g.beginPath(); g.moveTo(40, 300); g.lineTo(140, 320); g.lineTo(200, 380); g.stroke(); return c; };
const radialT = P.tex(P.radial('16,10,20', 0.88)); const GDOOR = toon({ map: P.tex(garageT('#f2f0ea')) });
const SKYX = toon({ color: '#ffffff' });

// ---------- generic pieces ----------
const prism = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; };
const roofG = (w, h, d, th = 0.18) => { // two sloped slabs over a w x d footprint, ridge along z, rise h
  const L = Math.hypot(w / 2, h), a = Math.atan2(h, w / 2), g = new THREE.Group(); return { L, a }; };
const pickets = (len, h = 0.95, gap = 0.16) => { const parts = []; const n = Math.floor(len / gap); for (let i = 0; i <= n; i++) { const b = new THREE.BoxGeometry(0.08, h, 0.03); b.translate(-len / 2 + i * gap, h / 2, 0); parts.push(b); const t = new THREE.ConeGeometry(0.057, 0.09, 4); t.rotateY(Math.PI / 4); t.translate(-len / 2 + i * gap, h + 0.045, 0); parts.push(t); }
  for (const y of [0.25, h - 0.18]) { const r = new THREE.BoxGeometry(len, 0.07, 0.03); r.translate(0, y, -0.03); parts.push(r); } return merge(parts); };
const woodFence = (len, h = 1.8) => { const parts = []; const n = Math.floor(len / 0.15); for (let i = 0; i < n; i++) { const b = new THREE.BoxGeometry(0.14, h - (i % 2) * 0.03, 0.025); b.translate(-len / 2 + 0.07 + i * 0.15, (h - (i % 2) * 0.03) / 2, 0); parts.push(b); }
  for (let k = 0; k <= Math.floor(len / 2.4); k++) { const p = new THREE.BoxGeometry(0.1, h + 0.05, 0.1); p.translate(-len / 2 + k * 2.4, (h + 0.05) / 2, -0.06); parts.push(p); } for (const y of [0.3, h - 0.3]) { const r = new THREE.BoxGeometry(len, 0.08, 0.04); r.translate(0, y, -0.05); parts.push(r); } return merge(parts); };
const FENCEW = toon({ color: '#f4f2ec' }), FENCEB = toon({ map: texR(P.planks(41), 1, 1), color: '#c8a070' });
const pine = (parent, x, z, s = 1, col = '#3f6b3a') => { const g = grpAt(parent, x, 0, z); g.scale.setScalar(s); add(cyl(0.14, 0.22, 2.2, 7), MAT.trunk, 0, 1.1, 0, g); const m = toon({ color: col }); for (let k = 0; k < 4; k++) add(new THREE.ConeGeometry(1.7 - k * 0.32, 2.2, 9), m, 0, 2.1 + k * 1.25, 0, g); (window.WT ||= []).push(g); g.userData.stiff = 0.5; return g; };
const bushAt = (parent, x, z, s = 1, col = '#4f8a3a') => { const m = toon({ color: col }); for (let k = 0; k < 3; k++) add(new THREE.IcosahedronGeometry(0.55 * s * (1 - k * 0.15), 1), m, x + (k - 1) * 0.45 * s, 0.4 * s, z + ((k * 37) % 5 - 2) * 0.08, parent); };
const streetLight = (parent, x, z, side) => { const g = grpAt(parent, x, 0, z); add(cyl(0.07, 0.1, 5.4, 8), MAT.iron, 0, 2.7, 0, g); add(box(1.4, 0.08, 0.08), MAT.iron, -side * 0.65, 5.35, 0, g); add(box(0.5, 0.14, 0.26), MAT.iron, -side * 1.3, 5.28, 0, g);
  const bulb = add(box(0.42, 0.04, 0.2), new THREE.MeshBasicMaterial({ color: '#fff4d8' }), -side * 1.3, 5.2, 0, g, { cast: false }); G4.bulbs.push(bulb); return g; };
G4.bulbs = []; G4.lampGlows = [];
const winMat = new THREE.MeshStandardMaterial({ color: '#2a3a52', roughness: 0.12, metalness: 0.55 });
const winLit = new THREE.MeshBasicMaterial({ color: '#ffd890' });

// ---------- suburban house (facade faces local +z) ----------
const house = (parent, x, z, side, o = {}) => {
  const g = grpAt(parent, x, 0, z, side > 0 ? -Math.PI / 2 : Math.PI / 2); const W = o.w || 10, D = o.d || 9, H = o.h || 3.1, hue = o.hue ?? 40, sat = o.sat ?? 30, lig = o.lig ?? 72;
  const sid = toon({ map: texR(P3.clapboard(70 + (o.seed || 0), hue, sat, lig), W / 3, H / 3) }), trim = toon({ color: o.trim || '#f6f4ee' }), found = toon({ color: '#8a8682' });
  add(box(W, H, D), sid, 0, H / 2 + 0.3, 0, g); add(box(W + 0.06, 0.32, D + 0.06), found, 0, 0.16, 0, g);
  // gable roof (ridge along x)
  const rise = o.rise || 2.0, ov = 0.45, half = D / 2 + ov, L = Math.hypot(half, rise), ang = Math.atan2(rise, half); const rm = toon({ map: texR(shingleT(80 + (o.seed || 0), o.roofCol || [18, 10, 30]), (W + 1) / 2.5, L / 2.5) });
  for (const s of [-1, 1]) { const sl = add(box(W + 0.9, 0.16, L), rm, 0, H + 0.3 + rise / 2, s * half / 2, g); sl.rotation.x = s * ang; }
  const gab = add(prism(D, rise, W - 0.02), sid, 0, H + 0.3, 0, g); gab.rotation.y = Math.PI / 2; gab.geometry.computeVertexNormals();
  add(box(W + 0.9, 0.22, 0.12), trim, 0, H + 0.24, D / 2 + 0.38, g, { cast: false });
  if (o.chimney) add(box(0.8, 2.2, 0.8), toon({ map: texR(P3.brick(5), 0.5, 1) }), W * 0.3, H + 1.6, -D * 0.15, g);
  // windows on facade
  const zf = D / 2 + 0.005; const win = (wx, wy, ww, wh, lit) => { add(box(ww + 0.16, wh + 0.16, 0.08), trim, wx, wy, zf + 0.02, g, { cast: false }); add(new THREE.PlaneGeometry(ww, wh), lit ? winLit : winMat, wx, wy, zf + 0.065, g, { cast: false });
    add(box(0.05, wh, 0.03), trim, wx, wy, zf + 0.08, g, { cast: false }); add(box(ww, 0.05, 0.03), trim, wx, wy, zf + 0.08, g, { cast: false }); add(box(ww + 0.3, 0.07, 0.16), trim, wx, wy - wh / 2 - 0.1, zf + 0.08, g, { cast: false });
    if (o.shutter) for (const s of [-1, 1]) add(box(0.36, wh + 0.1, 0.05), toon({ color: o.shutter }), wx + s * (ww / 2 + 0.28), wy, zf + 0.04, g, { cast: false }); };
  const wins = o.wins || [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3]]; for (const w of wins) win(...w, o.lit);
  // door + porch
  const dx = o.doorX ?? 0.4; add(box(1.2, 2.25, 0.1), trim, dx, 1.42, zf + 0.03, g, { cast: false }); const door = add(box(1.0, 2.1, 0.08), toon({ color: o.door || '#2e5ea8' }), dx, 1.35, zf + 0.06, g, { cast: false });
  add(new THREE.SphereGeometry(0.045, 8, 6), toon({ color: '#d8b048', metalness: 0.6, roughness: 0.3 }), dx + 0.36, 1.3, zf + 0.13, g, { cast: false });
  add(box(2.2, 0.15, 1.3), found, dx, 0.22, zf + 0.65, g); add(box(2.2, 0.15, 0.6), found, dx, 0.075, zf + 1.4, g);
  if (o.porch !== false) { add(box(2.6, 0.12, 1.5), trim, dx, 2.85, zf + 0.75, g); for (const s of [-1, 1]) add(cyl(0.07, 0.07, 2.55, 10), trim, dx + s * 1.1, 1.57, zf + 1.35, g); }
  // garage
  if (o.garage !== false) { const gx = W / 2 + 2.3; add(box(4.6, 2.8, D - 1.2), sid, gx, 1.4 + 0.15, 0.6, g); add(box(4.8, 0.14, D - 0.8), rm, gx, 3.0, 0.6, g);
    add(new THREE.PlaneGeometry(3.4, 2.2), GDOOR, gx, 1.25, D / 2 + 0.006, g, { cast: false }); add(box(3.6, 0.12, 0.08), trim, gx, 2.42, D / 2 + 0.04, g, { cast: false });
    const dw = add(new THREE.PlaneGeometry(3.8, o.drive || 5.6), toon({ map: texR(conT(3), 1, 1.5), color: '#d8d4cc' }), gx, 0.16, D / 2 + (o.drive || 5.6) / 2, g, { cast: false }); dw.rotation.x = -Math.PI / 2; }
  // front path
  const pp = add(new THREE.PlaneGeometry(1.3, (o.drive || 5.6) - 1.5), toon({ map: texR(conT(4), 0.5, 1.5), color: '#d8d4cc' }), dx, 0.165, D / 2 + 1.7 + ((o.drive || 5.6) - 1.5) / 2, g, { cast: false }); pp.rotation.x = -Math.PI / 2;
  // foundation bushes + flowers
  for (const bx of o.bushes || [-4.2, -1.8, 2.4, 4.2]) bushAt(g, bx, D / 2 + 0.55, 0.85, ['#4f8a3a', '#5c9a42', '#3f7a36'][Math.abs(Math.round(bx)) % 3]);
  if (o.tree !== false) treeAt(g, o.treeX ?? -3.2, D / 2 + 3.6, 1.25);
  return g; };

// ================= SUBURB =================
const sub = new THREE.Group(); sub.position.set(...PL.SUB); world.add(sub); G4.sub = sub;
{ const road = add(new THREE.PlaneGeometry(8.2, 200), toon({ map: texR(P2.asphalt(21), 1, 25), color: '#8a8a94' }), 0, 0.02, -40, sub, { cast: false }); road.rotation.x = -Math.PI / 2;
  for (let z = 58; z > -118; z -= 6) { const d = add(new THREE.PlaneGeometry(0.14, 3), toon({ color: '#f2d24a' }), 0, 0.03, z, sub, { cast: false }); d.rotation.x = -Math.PI / 2; }
  for (const s of [-1, 1]) { add(box(0.18, 0.16, 178), MAT.curb, s * 4.1, 0.08, -29, sub); const sw = add(new THREE.PlaneGeometry(1.9, 178), toon({ map: texR(P2.pavement(22), 1, 60), color: '#e2dfe4' }), s * 5.15, 0.16, -29, sub, { cast: false }); sw.rotation.x = -Math.PI / 2;
    const gr = add(new THREE.PlaneGeometry(200, 210), toon({ map: texR(P.grass(6), 70, 70), color: '#9cc068' }), s * 106.1, 0.155, -40, sub, { cast: false }); gr.rotation.x = -Math.PI / 2; }
  const cul = add(new THREE.CircleGeometry(13, 40), toon({ map: texR(P2.asphalt(21), 3, 3), color: '#8a8a94' }), 0, 0.165, -128, sub, { cast: false }); cul.rotation.x = -Math.PI / 2;
  const cg = add(new THREE.RingGeometry(13, 13.3, 40), MAT.curb, 0, 0.17, -128, sub, { cast: false }); cg.rotation.x = -Math.PI / 2;
  const ff = add(new THREE.PlaneGeometry(420, 300), toon({ map: texR(P.dirt(7), 60, 40), color: '#7a6a48' }), 0, 0.15, -292, sub, { cast: false }); ff.rotation.x = -Math.PI / 2;
  // houses
  const HP = [[40, 18, 34, 74, '#c8302a', [30, 12, 30], '#3a6a8a'], [20, 205, 22, 70, '#2e3a5a', [210, 10, 34], null], [0, 28, 40, 78, '#2e5ea8', [16, 14, 32], '#2e4a6a'], [-20, 120, 18, 72, '#7a3a2a', [24, 8, 28], '#5a3a2a'], [-40, 45, 46, 80, '#3a5a3a', [200, 12, 30], null],
    [-60, 15, 30, 70, '#2b2f3a', [30, 10, 26], '#7a2a2a'], [-80, 190, 16, 74, '#c8302a', [18, 12, 30], null], [-100, 35, 26, 76, '#3a6a4a', [24, 10, 34], '#2e3a5a']];
  HP.forEach(([z, hue, sat, lig, door, roof, sh], i) => { const R = house(sub, 16, z, 1, { seed: i, hue, sat, lig, door, roofCol: roof, shutter: sh, h: i % 3 === 1 ? 5.6 : 3.1, rise: i % 3 === 1 ? 2.4 : 2.0, chimney: i % 2 === 0, garage: true,
      wins: i % 3 === 1 ? [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3], [-3.0, 4.4, 1.4, 1.2], [0.4, 4.4, 1.4, 1.2], [3.2, 4.4, 1.4, 1.2]] : z === 0 ? [[3.3, 1.85, 1.5, 1.3]] : undefined, bushes: z === 0 ? [-4.4, 2.4, 4.3] : undefined, tree: z !== 0, doorX: z === 0 ? 1.1 : 0.4 });
    if (z === 0) G4.heroHouse = R;
    const L = house(sub, -16, z + 6, -1, { seed: i + 20, hue: (hue + 140) % 360, sat: sat - 4, lig: lig + 2, door: ['#2e5ea8', '#c8302a', '#3a6a4a', '#e8a93a'][i % 4], roofCol: [[24, 12, 30], [210, 8, 30], [18, 10, 26]][i % 3], shutter: i % 2 ? '#2e3a5a' : null, h: i % 3 === 2 ? 5.6 : 3.1,
      wins: i % 3 === 2 ? [[-3.0, 1.85, 1.5, 1.3], [3.2, 1.85, 1.5, 1.3], [-3.0, 4.4, 1.4, 1.2], [0.4, 4.4, 1.4, 1.2], [3.2, 4.4, 1.4, 1.2]] : undefined, treeX: 3.6 }); });
  // hero house bay window (local x -2.4, facade z=4.5): protruding box with glass, curtains, room behind
  { const g = G4.heroHouse, zf = 4.5, trim = toon({ color: '#f6f4ee' }), y0 = 1.0, y1 = 2.7, x0 = -3.7, x1 = -1.1, dep = 0.7;
    add(box(x1 - x0 + 0.2, 0.5, dep + 0.1), toon({ map: texR(P3.clapboard(70, 40, 28, 76), 1, 0.3) }), (x0 + x1) / 2, 0.75, zf + dep / 2, g); add(box(x1 - x0 + 0.4, 0.18, dep + 0.3), trim, (x0 + x1) / 2, y1 + 0.09, zf + dep / 2, g);
    for (const x of [x0, x1]) add(box(0.12, y1 - y0, 0.12), trim, x, (y0 + y1) / 2, zf + dep, g); for (const x of [x0, x1]) add(box(0.08, y1 - y0, dep), trim, x, (y0 + y1) / 2, zf + dep / 2, g);
    add(box(x1 - x0, 0.1, 0.12), trim, (x0 + x1) / 2, y0, zf + dep, g); add(box(0.07, y1 - y0, 0.05), trim, (x0 + x1) / 2, (y0 + y1) / 2, zf + dep + 0.02, g, { cast: false });
    markGlass(add(new THREE.PlaneGeometry(x1 - x0, y1 - y0), glassM('#cfe4f4', 0.14), (x0 + x1) / 2, (y0 + y1) / 2, zf + dep + 0.01, g, { cast: false }));
    // room behind (inside the house body, behind the facade: open the facade with a dark interior box)
    add(box(x1 - x0 - 0.02, y1 - y0, 0.04), toon({ color: '#f0d8b0', emissive: '#4a3018' }), (x0 + x1) / 2, (y0 + y1) / 2, zf + 0.01, g, { cast: false });
    const cm = toon({ map: P.tex(fabricT('#c8484a', 3)), side: THREE.DoubleSide }); G4.bayCurt = [0, 1].map((k) => { const cu = add(new THREE.PlaneGeometry(1, y1 - y0 - 0.1), cm, 0, (y0 + y1) / 2 - 0.02, zf + 0.52, g, { cast: false }); return cu; });
    G4.bay = { x0, x1, zf, dep };
    add(box(x1 - x0, 0.05, 0.05), toon({ color: '#5a3a24' }), (x0 + x1) / 2, y1 - 0.06, zf + 0.54, g, { cast: false });
    const lamp = glowAt(x0 + 0.5, 1.9, zf + 0.06, g, 0.9); G4.bayGlow = lamp; }
  // hero house trash bins on the sidewalk by the driveway (world coords)
  const bin = (x, z, col) => { const b = grpAt(sub, x, 0.16, z); add(box(0.62, 0.95, 0.72), toon({ color: col, roughness: 0.6 }), 0, 0.48, 0, b); add(box(0.64, 0.05, 0.6), toon({ color: '#2b2f36' }), 0, 0.2, 0, b, { cast: false });
    for (const s of [-1, 1]) { const w = add(cyl(0.11, 0.11, 0.06, 12), toon({ color: '#1e1f24' }), s * 0.28, 0.11, -0.3, b); w.rotation.z = Math.PI / 2; }
    const lid = grpAt(b, 0, 0.98, -0.37); add(box(0.68, 0.06, 0.78), toon({ color: col, roughness: 0.6 }), 0, 0.03, 0.37, lid); add(box(0.6, 0.04, 0.06), toon({ color: '#2b2f36' }), 0, 0.03, 0.78, lid); return { b, lid }; };
  G4.bin = bin(5.45, 10.2, '#2e6a3a'); G4.bin2 = bin(5.45, 11.05, '#2b3a5a'); G4.bin2.b.rotation.y = 0.08;
  // scraps (instanced later) + spilled bag
  G4.bag = add(new THREE.SphereGeometry(0.28, 12, 8), toon({ color: '#1e1f24', roughness: 0.3 }), 4.9, 0.155 + 0.28 * 0.72, 10.0, sub); G4.bag.scale.set(1, 0.72, 1.2); G4.bag.visible = false;
  { const bs = add(new THREE.PlaneGeometry(0.8, 0.9), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('14,9,16', 0.85)), transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), 4.9, 0.165, 10.0, sub, { cast: false }); bs.rotation.x = -Math.PI / 2; bs.userData.ndSkip = true; G4.bagShadow = bs; bs.visible = false; }
  // fences: picket fence in front of the neighbour at z=20, privacy fences between backyards
  { const pf = add(pickets(9.0), FENCEW, 7.3, 0.155, 21.5, sub); pf.rotation.y = Math.PI / 2; const pf2 = add(pickets(6.0), FENCEW, 7.3, 0.155, 13.6, sub); pf2.rotation.y = Math.PI / 2; G4.picket = pf2; }
  for (const z of [-10, 10, -30, 30, -50]) { const f_ = add(woodFence(12), FENCEB, 23, 0.155, z, sub); }
  for (const z of [-16, 4, -36, -56]) { const f_ = add(woodFence(10), FENCEB, -24, 0.155, z, sub); }
  // mailboxes, streetlights, drains
  for (const [x, z] of [[5.95, -0.8], [5.95, 15.5], [5.95, -24.5], [-5.95, 1.5], [-5.95, -18.5], [-5.95, -38]]) { const m = grpAt(sub, x, 0.16, z); add(box(0.08, 1.05, 0.08), MAT.woodD, 0, 0.52, 0, m); add(box(0.28, 0.24, 0.48), toon({ color: '#2b2f36' }), 0, 1.15, 0, m); }
  for (let z = 30; z > -120; z -= 24) { streetLight(sub, 5.7, z, 1); streetLight(sub, -5.7, z - 12, -1); }
  for (const [x, z] of [[4.12, -6], [-4.12, -30], [4.12, -46], [-4.12, 18]]) { add(box(0.06, 0.12, 1.2), toon({ color: '#1a1a1e' }), x + Math.sign(x) * 0.07, 0.07, z, sub, { cast: false }); const gr = add(new THREE.PlaneGeometry(0.7, 1.2), toon({ color: '#2a2a30' }), x - Math.sign(x) * 0.4, 0.028, z, sub, { cast: false }); gr.rotation.x = -Math.PI / 2; }
  // parked cars
  G4.subCars = [[2.75, -92, '#e8e4dc', Math.PI], [2.75, 900, '#2e5ea8', Math.PI], [2.75, 910, '#3a3d44', Math.PI], [-2.75, 7, '#c8302a', 0], [-2.75, -42, '#f2c84a', 0], [-2.75, -52, '#3a9a5a', 0], [-2.75, -78, '#8a8a92', 0], [2.75, -64, '#c86a3a', Math.PI]]
    .map(([x, z, col, ry]) => { const c = carMesh(col, sub); c.position.set(x, 0.02, z); c.rotation.y = ry; return c; });
  // backyard tree rows + hills behind houses
  for (let z = 50; z > -125; z -= 7) for (const s of [-1, 1]) { const x = s * (33 + ((z * 13) % 9)); if (((z * 7) % 3) === 0) pine(sub, x, z, 1.4 + ((z * 3) % 4) * 0.15, '#3f6b3a'); else treeAt(sub, x, z, 1.6 + ((z * 5) % 3) * 0.2); }
  for (let k = 0; k < 14; k++) { const s = k % 2 ? 1 : -1, x = s * (70 + (k * 23) % 50), z = 40 - k * 14; const h = add(new THREE.SphereGeometry(28, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: k % 3 ? '#7aa64c' : '#6a9a44' }), x, -8, z, sub, { cast: false }); h.scale.set(1.4, 0.55, 1); }
  // woods at the street end + nest clearing
  for (let k = 0; k < 16; k++) { const x = -90 + k * 12, h = add(new THREE.SphereGeometry(13, 18, 10), toon({ color: k % 2 ? '#2a4a2c' : '#30542f' }), x, -2, -252 - (k % 3) * 6, sub, { cast: false }); h.scale.set(1, 1.15, 0.6); }
  { const r = P.rng(77); for (let k = 0; k < 230; k++) { const x = (r() - 0.5) * 150, z = -142 - r() * 120; if (Math.hypot(x, z + 178) < 17) continue; if (Math.abs(x) < 3.5 && z > -160) continue;
      if (r() < 0.55) pine(sub, x, z, 1.5 + r() * 0.9, ['#355f34', '#3f6b3a', '#2f5530'][k % 3]); else treeAt(sub, x, z, 1.8 + r() * 0.8); }
    for (let k = 0; k < 40; k++) { const a = r() * 6.28, rr = 17 + r() * 4; bushAt(sub, Math.cos(a) * rr, -178 + Math.sin(a) * rr, 1.1 + r() * 0.6, ['#3f7a36', '#4f8a3a'][k % 2]); }
    const mound = add(new THREE.SphereGeometry(8.5, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon({ map: texR(soilT(5), 4, 2), color: '#c8a888' }), 0, 0.1, -178, sub); mound.scale.set(1, 0.42, 1);
    const holeT = (() => { const [c, g] = cvs(256, 256), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128); gr.addColorStop(0, 'rgba(18,10,6,1)'); gr.addColorStop(0.5, 'rgba(26,15,9,1)'); gr.addColorStop(0.72, 'rgba(70,46,28,0.75)'); gr.addColorStop(1, 'rgba(106,74,50,0)'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return P.tex(c); })();
    const holeM = toon({ map: holeT, transparent: true, depthWrite: false });
    const crater = add(new THREE.CircleGeometry(1.9, 32), holeM, 0, 3.7, -178, sub, { cast: false }); crater.rotation.x = -Math.PI / 2; crater.userData.ndSkip = true;
    for (let k = 0; k < 5; k++) { const a = k * 1.26 + 0.4, R_ = 8.05, y = 0.1 + 0.42 * Math.sqrt(8.5 * 8.5 - R_ * R_), nx = R_ / 72.25, ny = (y - 0.1) / 12.74, nl = Math.hypot(nx, ny);
      const hole = add(new THREE.CircleGeometry(1.25, 28), holeM, Math.cos(a) * R_, y, -178 + Math.sin(a) * R_, sub, { cast: false }); hole.userData.ndSkip = true; hole.scale.set(1, 0.8, 1);
      hole.lookAt(sub.position.x + Math.cos(a) * (R_ + 10 * nx / nl), y + 10 * ny / nl, sub.position.z - 178 + Math.sin(a) * (R_ + 10 * nx / nl)); hole.position.addScaledVector(new THREE.Vector3(Math.cos(a) * nx, ny, Math.sin(a) * nx).normalize(), 0.03); }
    for (let k = 0; k < 60; k++) { const a = r() * 6.28, rr = 8.6 + r() * 6, p = add(new THREE.IcosahedronGeometry(0.15 + r() * 0.35, 0), toon({ color: ['#8a6a4a', '#6a5038', '#9a8a70'][k % 3] }), Math.cos(a) * rr, 0.1, -178 + Math.sin(a) * rr, sub); p.scale.y = 0.6; }
    const tr_ = add(new THREE.PlaneGeometry(6, 40), toon({ map: texR(P.dirt(8), 1, 8), color: '#8a6a48' }), 0, 0.16, -158, sub, { cast: false }); tr_.rotation.x = -Math.PI / 2; }
}

// ================= KITCHEN + BACKYARD =================
const kit = new THREE.Group(); kit.position.set(...PL.KIT); world.add(kit); G4.kit = kit;
{ const WALLK = toon({ color: '#efe2cc' }), WALLH = toon({ color: '#e2e6e6' }), CEIL = toon({ color: '#fbfaf7', emissive: '#3a3630' });
  const TOP = toon({ map: P.tex(P.marble(10)), color: '#f2efe8', roughness: 0.35 }), CAB = toon({ color: '#5a8a7a', roughness: 0.6 }), CABL = toon({ color: '#f4f1ea' }), STEEL = toon({ color: '#c8ccd2', roughness: 0.3, metalness: 0.5 });
  const fl = add(new THREE.PlaneGeometry(6, 5), toon({ map: texR(P4.tiles(6, '#f2efe8', '#d8d2c6', 8), 3, 2.5), roughness: 0.4 }), 0, 0, -1.5, kit, { cast: false }); fl.rotation.x = -Math.PI / 2;
  { const [c, g] = cvs(2048, 2048), r = P.rng(91);   // 1 m x 1 m patch, x [-0.5,0.5], z [-1.75,-0.75], same 0.25 m checker + grout as the floor texture
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const I = i + 10, J = j + 9; g.fillStyle = (I + J) % 2 ? '#f2efe8' : '#d8d2c6'; g.fillRect(i * 512, j * 512, 512, 512); }
    for (let k = 0; k < 16000; k++) { const x = r() * 2048, y = r() * 2048, a = r(); g.fillStyle = a < 0.5 ? 'rgba(110,88,66,0.22)' : 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(x, y, 1.5 + r() * 4, 1.5 + r() * 3, r() * 3, 0, 7); g.fill(); }
    g.strokeStyle = 'rgba(92,80,70,0.9)'; g.lineWidth = 9; for (let k = 0; k <= 4; k++) { g.beginPath(); g.moveTo(k * 512, 0); g.lineTo(k * 512, 2048); g.stroke(); g.beginPath(); g.moveTo(0, k * 512); g.lineTo(2048, k * 512); g.stroke(); }
    const t = P.tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8;
    const mf = add(new THREE.PlaneGeometry(1, 1), toon({ map: t, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0, 0.0002, -1.25, kit, { cast: false }); mf.rotation.x = -Math.PI / 2; G4.macroFloor = mf; mf.visible = false; }
  const hf = add(new THREE.PlaneGeometry(4.6, 5.6), toon({ map: texR(floorT(5), 2, 2), roughness: 0.55 }), -5.3, 0, -1.7, kit, { cast: false }); hf.rotation.x = -Math.PI / 2;
  // back wall with window opening x[-1.1,1.1] y[1.05,2.25]
  add(box(1.9, 2.7, 0.2), WALLK, -2.05, 1.35, -4.0, kit); add(box(1.9, 2.7, 0.2), WALLK, 2.05, 1.35, -4.0, kit); add(box(2.2, 1.05, 0.2), WALLK, 0, 0.525, -4.0, kit); add(box(2.2, 0.45, 0.2), WALLK, 0, 2.475, -4.0, kit);
  add(box(4.6, 2.7, 0.2), WALLH, -5.3, 1.35, -4.5, kit); // hallway back wall
  add(box(0.2, 2.7, 5.4), WALLK, 3.0, 1.35, -1.5, kit); // right wall
  add(box(0.2, 2.7, 1.3), WALLK, -3.0, 1.35, -3.35, kit); add(box(0.2, 2.7, 2.2), WALLK, -3.0, 1.35, 0.0, kit); add(box(0.2, 0.4, 1.6), WALLK, -3.0, 2.5, -1.9, kit); // left wall with doorway z[-2.7,-1.1]
  for (const z of [-2.72, -1.08]) add(box(0.26, 2.32, 0.07), toon({ color: '#f8f6f0' }), -3.0, 1.16, z, kit, { cast: false }); add(box(0.26, 0.08, 1.7), toon({ color: '#f8f6f0' }), -3.0, 2.32, -1.9, kit, { cast: false });
  add(box(0.2, 2.7, 6.0), WALLH, -7.6, 1.35, -1.5, kit); add(box(10.8, 2.7, 0.2), WALLK, -2.3, 1.35, 1.2, kit); add(box(10.8, 0.2, 6.0), CEIL, -2.3, 2.8, -1.5, kit, { cast: false });
  // window frame + glass + curtains
  for (const x of [-1.1, 1.1]) add(box(0.07, 1.2, 0.26), toon({ color: '#f8f8f4' }), x, 1.65, -4.0, kit, { cast: false }); for (const y of [1.05, 2.25]) add(box(2.26, 0.07, 0.26), toon({ color: '#f8f8f4' }), 0, y, -4.0, kit, { cast: false });
  add(box(0.05, 1.2, 0.05), toon({ color: '#f8f8f4' }), 0, 1.65, -4.0, kit, { cast: false }); markGlass(add(new THREE.PlaneGeometry(2.2, 1.2), glassM('#dff0ff', 0.08), 0, 1.65, -4.0, kit, { cast: false }));
  const ck = toon({ map: P.tex(fabricT('#f2c84a', 5)), side: THREE.DoubleSide }); G4.kitCurt = [0, 1].map(() => add(new THREE.PlaneGeometry(1, 1.35), ck, 0, 1.6, -3.84, kit, { cast: false }));
  add(cyl(0.02, 0.02, 2.9, 6), STEEL, 0, 2.33, -3.84, kit, { cast: false }).rotation.z = Math.PI / 2;
  // counter run along the back wall
  add(box(5.0, 0.88, 0.62), CAB, -0.4, 0.44, -3.6, kit); add(box(5.1, 0.05, 0.68), TOP, -0.4, 0.905, -3.58, kit);
  for (let i = 0; i < 8; i++) add(box(0.58, 0.74, 0.02), toon({ color: '#6a9a8a' }), -2.6 + i * 0.63, 0.47, -3.28, kit, { cast: false });
  for (let i = 0; i < 8; i++) add(box(0.14, 0.02, 0.03), STEEL, -2.6 + i * 0.63, 0.75, -3.26, kit, { cast: false });
  add(box(0.7, 0.05, 0.42), STEEL, 0, 0.92, -3.62, kit, { cast: false }); const tap = add(cyl(0.02, 0.02, 0.3, 8), STEEL, 0, 1.07, -3.85, kit, { cast: false }); add(box(0.04, 0.03, 0.18), STEEL, 0, 1.21, -3.78, kit, { cast: false });
  add(box(0.6, 0.06, 0.5), toon({ color: '#1e1e22' }), -1.75, 0.93, -3.6, kit, { cast: false }); // stove top
  add(box(1.4, 0.72, 0.36), CABL, -2.15, 1.92, -3.72, kit); add(box(0.62, 0.72, 0.36), CABL, 1.75, 1.92, -3.72, kit); // uppers
  for (const x of [-2.5, -1.8]) add(box(0.6, 0.66, 0.02), toon({ color: '#ffffff' }), x, 1.92, -3.53, kit, { cast: false });
  const fridge = add(box(0.78, 1.95, 0.7), STEEL, 2.55, 0.975, -3.55, kit); add(box(0.03, 0.55, 0.04), toon({ color: '#888' }), 2.22, 1.3, -3.18, kit, { cast: false }); add(box(0.76, 0.015, 0.02), toon({ color: '#888' }), 2.55, 1.25, -3.2, kit, { cast: false });
  // fridge magnets + kid drawing
  for (let k = 0; k < 4; k++) add(box(0.06, 0.06, 0.01), toon({ color: ['#e8402a', '#2e5ea8', '#f2c84a', '#3a9a5a'][k] }), 2.35 + (k % 2) * 0.3, 1.5 + Math.floor(k / 2) * 0.22, -3.195, kit, { cast: false });
  // counter props: kettle, fruit bowl, jar of sugar (ant bait!), cutting board
  add(cyl(0.11, 0.13, 0.22, 16), toon({ color: '#e8402a', roughness: 0.3 }), -2.4, 1.04, -3.65, kit); add(cyl(0.025, 0.025, 0.08, 6), toon({ color: '#2b2f36' }), -2.4, 1.18, -3.65, kit);
  add(new THREE.SphereGeometry(0.17, 16, 8, 0, 7, Math.PI / 2, Math.PI / 2), toon({ color: '#3a8ad0', side: THREE.DoubleSide }), -0.95, 1.1, -3.6, kit).rotation.x = Math.PI;
  for (let k = 0; k < 4; k++) add(new THREE.SphereGeometry(0.06, 10, 8), toon({ color: ['#e8402a', '#f2c84a', '#7ab83a', '#e8402a'][k] }), -0.95 + (k - 1.5) * 0.06, 1.0 + (k % 2) * 0.04, -3.6 + (k % 2 ? 0.04 : -0.04), kit);
  const jar = add(cyl(0.08, 0.08, 0.2, 16), toon({ color: '#f4f4f0', transparent: true, opacity: 0.85 }), -1.3, 1.03, -3.75, kit); add(cyl(0.085, 0.085, 0.04, 16), toon({ color: '#c8302a' }), -1.3, 1.15, -3.75, kit);
  add(box(0.4, 0.02, 0.28), toon({ map: P.tex(woodT(9)) }), 1.0, 0.93, -3.6, kit, { cast: false });
  // pendant lamp + table + wooden chair
  add(cyl(0.008, 0.008, 0.8, 4), toon({ color: '#222' }), 2.0, 2.4, -0.6, kit, { cast: false }); add(new THREE.ConeGeometry(0.26, 0.24, 20, 1, true), toon({ color: '#2b2f36', side: THREE.DoubleSide }), 2.0, 1.95, -0.6, kit, { cast: false });
  G4.pendant = add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2d0' }), 2.0, 1.86, -0.6, kit, { cast: false }); G4.pendantGlow = glowAt(2.0, 1.8, -0.6, kit, 1.4);
  const tw = toon({ map: P.tex(woodT(7)), roughness: 0.55 }); const tb = grpAt(kit, 2.0, 0, -0.6); add(box(1.1, 0.05, 0.8), tw, 0, 0.76, 0, tb); for (const [dx, dz] of [[-0.48, -0.33], [0.48, -0.33], [-0.48, 0.33], [0.48, 0.33]]) add(box(0.05, 0.74, 0.05), tw, dx, 0.37, dz, tb);
  add(cyl(0.1, 0.08, 0.02, 20), toon({ color: '#f8f6f0' }), 0.2, 0.79, 0, tb, { cast: false });
  const ch = grpAt(kit, 0.45, 0, -1.9, -Math.PI / 2); add(box(0.48, 0.05, 0.46), tw, 0, 0.46, 0, ch); for (const [dx, dz] of [[-0.2, -0.19], [0.2, -0.19], [-0.2, 0.19], [0.2, 0.19]]) add(box(0.045, 0.46, 0.045), tw, dx, 0.23, dz, ch);
  for (const dx of [-0.2, 0.2]) add(box(0.045, 0.55, 0.045), tw, dx, 0.74, -0.2, ch); add(box(0.46, 0.14, 0.035), tw, 0, 0.92, -0.2, ch); add(box(0.46, 0.06, 0.03), tw, 0, 0.7, -0.2, ch); G4.chair = ch;
  // hallway / living room: sofa, framed pictures, rug, lamp
  const sofa = grpAt(kit, -5.3, 0, -3.95, 0); const SOF = toon({ color: '#4a6a9a' }); add(box(2.2, 0.42, 0.9), SOF, 0, 0.21, 0, sofa); add(box(2.2, 0.75, 0.22), SOF, 0, 0.6, -0.36, sofa); for (const s of [-1, 1]) add(box(0.22, 0.6, 0.9), SOF, s * 1.1, 0.3, 0, sofa);
  const rug = add(new THREE.PlaneGeometry(2.4, 3.0), toon({ color: '#c86a5a' }), -5.4, 0.005, -1.8, kit, { cast: false }); rug.rotation.x = -Math.PI / 2;
  for (const [x, col] of [[-6.4, '#e8a05a'], [-4.4, '#5ab0d0']]) { add(box(0.9, 0.7, 0.04), toon({ color: '#2b2f36' }), x, 1.6, -4.38, kit, { cast: false }); add(new THREE.PlaneGeometry(0.78, 0.58), toon({ color: col }), x, 1.6, -4.355, kit, { cast: false }); }
  const fl2 = grpAt(kit, -3.6, 0, -4.1); add(cyl(0.015, 0.015, 1.5, 6), toon({ color: '#2b2f36' }), 0, 0.75, 0, fl2); add(new THREE.ConeGeometry(0.2, 0.25, 16, 1, true), toon({ color: '#f4ecd8', side: THREE.DoubleSide }), 0, 1.55, 0, fl2); G4.hallGlow = glowAt(-3.6, 1.5, -4.1, kit, 1.2);
  // ---- exterior back of the house (seen from the backyard) ----
  const sid = toon({ map: texR(P3.clapboard(91, 40, 26, 78), 5, 1) }); add(box(16, 3.0, 0.1), sid, -1.0, 1.5, -4.16, kit); // siding skin (window cut by layering: siding pieces around window)
  kit.children[kit.children.length - 1].visible = false;
  for (const [x, w] of [[-5.05, 7.9], [5.05, 7.9]]) add(box(w, 3.0, 0.08), sid, x, 1.5, -4.15, kit); add(box(2.2, 1.05, 0.08), sid, 0, 0.525, -4.15, kit); add(box(2.2, 0.75, 0.08), sid, 0, 2.625, -4.15, kit);
  for (const x of [-1.18, 1.18]) add(box(0.14, 1.36, 0.1), toon({ color: '#f8f8f4' }), x, 1.65, -4.22, kit, { cast: false }); for (const y of [0.98, 2.32]) add(box(2.5, 0.14, 0.1), toon({ color: '#f8f8f4' }), 0, y, -4.22, kit, { cast: false });
  add(box(2.7, 0.08, 0.22), toon({ color: '#f8f8f4' }), 0, 0.92, -4.28, kit, { cast: false });
  const rmK = toon({ map: texR(shingleT(88, [16, 14, 32]), 6, 2) }); const eave = add(box(16.6, 0.16, 4.2), rmK, -1.0, 3.6, -3.0, kit); eave.rotation.x = 0.42; add(box(16.6, 0.22, 0.14), toon({ color: '#f8f8f4' }), -1.0, 2.86, -4.88, kit, { cast: false });
  for (const x of [-6.2]) { add(box(1.3, 1.3, 0.08), toon({ color: '#f8f8f4' }), x, 1.7, -4.22, kit, { cast: false }); add(new THREE.PlaneGeometry(1.1, 1.1), winMat, x, 1.7, -4.27, kit, { cast: false }).rotation.y = Math.PI; }
  add(box(16, 0.3, 0.3), toon({ color: '#8a8682' }), -1.0, 0.15, -4.3, kit); // foundation
  // backyard
  const yd = add(new THREE.PlaneGeometry(60, 50), toon({ map: texR(P.grass(6), 22, 18), color: '#9cc068' }), 0, -0.01, -29.3, kit, { cast: false }); yd.rotation.x = -Math.PI / 2;
  const pat = add(new THREE.PlaneGeometry(6, 2.6), toon({ map: texR(conT(9), 3, 1.3), color: '#d8d0c4' }), -0.5, 0.005, -5.6, kit, { cast: false }); pat.rotation.x = -Math.PI / 2;
  const fenceL = add(woodFence(14), FENCEB, -9, 0, -22, kit), fenceR = add(woodFence(10), FENCEB, 11, 0, -22, kit); G4.fenceKnock = [];
  for (let k = 0; k < 3; k++) { const p = grpAt(kit, 2.6 + k * 2.0, 0, -22); add(woodFence(2.0), FENCEB, 0, 0, 0, p); G4.fenceKnock.push(p); }
  for (const s of [-1, 1]) { const sf = add(woodFence(18), FENCEB, s * 16, 0, -13, kit); sf.rotation.y = Math.PI / 2; }
  const shed = grpAt(kit, -10.5, 0, -15); add(box(3, 2.3, 2.4), toon({ map: texR(P.planks(44), 2, 1), color: '#b8784a' }), 0, 1.15, 0, shed); const sr = add(prism(2.6, 0.9, 3.4), toon({ color: '#6a4a3a' }), 0, 2.3, 0, shed); sr.rotation.y = Math.PI / 2; add(box(0.9, 1.8, 0.05), toon({ color: '#7a4a2a' }), 0, 0.9, 1.22, shed);
  treeAt(kit, 9.5, -14, 1.7); treeAt(kit, -13.5, -8, 1.4); bushAt(kit, 6, -6, 1.2); bushAt(kit, -6, -7, 1.1);
  for (let k = 0; k < 5; k++) { const h = house(kit, -20 + k * 10, -36, -1, { seed: 50 + k, hue: [30, 200, 120, 15, 210][k], sat: 22, lig: 70, garage: false, tree: false, porch: false, bushes: [] }); h.rotation.y = 0; }
  // dirt mounds + holes + branches (construction site)
  G4.dig = []; const soilM = toon({ map: texR(soilT(11), 1, 1), color: '#b89878' });
  for (const [x, z, r] of [[-3.5, -11, 1.6], [3.8, -15, 2.0], [-6.5, -18, 1.3], [0.8, -18.5, 1.1], [6.5, -9.5, 1.2]]) { const m = add(new THREE.SphereGeometry(r, 20, 10, 0, 7, 0, Math.PI / 2), soilM, x, 0, z, kit); m.scale.y = 0.55; const h = add(new THREE.CircleGeometry(r * 0.55, 20), toon({ color: '#2a1a10' }), x + r * 1.3, 0.01, z + 0.4, kit, { cast: false }); h.rotation.x = -Math.PI / 2; G4.dig.push(m, h); }
  for (let k = 0; k < 7; k++) { const b = add(cyl(0.06, 0.09, 2.4, 6), toon({ color: '#6a4a30' }), -7 + k * 2.2, 0.08, -8 - (k % 3) * 3.5, kit); b.rotation.set(Math.PI / 2, 0, k * 0.9); }
  // night: outside dark-blue glow plane behind window (only visible at night)
  G4.nightOut = add(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ color: '#0e1a34', fog: false }), 0, 4, -6.5, kit, { cast: false }); G4.nightOut.visible = false;
}

// ================= CITY INTERSECTION + TOWER + PARKING =================
const cx = new THREE.Group(); cx.position.set(...PL.CX); world.add(cx); G4.cx = cx;
{ const asphM = toon({ map: texR(P2.asphalt(23), 2, 30), color: '#7e7e88' });
  for (const rot of [0, 1]) { const r_ = add(new THREE.PlaneGeometry(10, 200), asphM, 0, 0.02, 0, cx, { cast: false }); r_.rotation.set(-Math.PI / 2, 0, rot * Math.PI / 2); }
  const pave = toon({ map: texR(P2.pavement(24), 12, 12), color: '#dcd8de' }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const p = add(new THREE.PlaneGeometry(95, 95), pave, sx * 52.5, 0.16, sz * 52.5, cx, { cast: false }); p.rotation.x = -Math.PI / 2;
    add(box(95, 0.16, 0.2), MAT.curb, sx * 52.5, 0.08, sz * 5.05, cx); add(box(0.2, 0.16, 95), MAT.curb, sx * 5.05, 0.08, sz * 52.5, cx); }
  const zeb = toon({ color: '#f4f2ec' }); for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { const a = add(new THREE.PlaneGeometry(0.55, 3.2), zeb, -4.2 + k * 1.05, 0.03, s * 7.2, cx, { cast: false }); a.rotation.x = -Math.PI / 2; const b = add(new THREE.PlaneGeometry(3.2, 0.55), zeb, s * 7.2, 0.03, -4.2 + k * 1.05, cx, { cast: false }); b.rotation.x = -Math.PI / 2; }
  for (let z = 12; z < 100; z += 6) for (const s of [-1, 1]) { const d = add(new THREE.PlaneGeometry(0.14, 3), zeb, 0, 0.03, s * z, cx, { cast: false }); d.rotation.x = -Math.PI / 2; const e = add(new THREE.PlaneGeometry(3, 0.14), zeb, s * z, 0.03, 0, cx, { cast: false }); e.rotation.x = -Math.PI / 2; }
  // corner buildings
  const FM = []; for (let k = 0; k < 9; k++) FM.push(toon({ map: P.tex(facadeT(140 + k, WALLS[k % WALLS.length], ['#5a7898', '#6a88a8', '#4a6888'][k % 3], 8, 4, true)) })); const B = (x, z, w, d, h, i) => { const fm = (k) => { const m = FM[(i + k * 4) % 9].clone(); m.map = m.map.clone(); m.map.repeat.set(1, h / 27); m.map.wrapT = THREE.RepeatWrapping; m.map.needsUpdate = true; return m; };
    const m = new THREE.Mesh(box(w, h, d), [fm(1), fm(1), toon({ color: '#9a9aa2' }), toon({ color: '#8a8a92' }), fm(0), fm(0)]); m.position.set(x, h / 2 + 0.16, z); m.castShadow = m.receiveShadow = true; cx.add(m);
    add(box(w + 0.4, 0.5, d + 0.4), toon({ color: '#d8d4cc' }), x, h + 0.4, z, cx); return m; };
  let bi = 0; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (sx === -1 && sz === 1) continue; for (let k = 0; k < 4; k++) { const a = 9 + k * 15; if (sx === 1 && sz === -1 && k === 0) continue; B(sx * (a + 6), sz * 15, 12, 12, 14 + ((bi * 7) % 5) * 6, bi++); if (k) B(sx * 15, sz * (a + 6), 12, 12, 16 + ((bi * 5) % 6) * 5, bi++); } }
  for (let k = 0; k < 6; k++) B(-25 - k * 14, 62, 12, 8, 20 + (k % 3) * 8, 40 + k);
  // apartment tower (x 8..20, z -20..-8), street face at x = 8 faces -x
  { const tw = add(box(12, 38, 12), toon({ color: '#e8dcc8' }), 14, 19.16, -14, cx); const fm = toon({ map: texR(facadeT(201, '#e8dcc8', '#4a6888', 11, 4, true), 1, 1) });
    for (const [x, z, ry] of [[7.98, -14, -Math.PI / 2], [14, -7.98, 0]]) { const f_ = add(new THREE.PlaneGeometry(12, 38), fm, x, 19.16, z, cx, { cast: false }); f_.rotation.y = ry; }
    // bay with residents (3rd floor, z -14)
    const y0 = 3 * 3.45 + 0.9, y1 = y0 + 1.7; G4.bayCX = { y0, y1 }; add(box(0.6, 0.12, 2.6), toon({ color: '#f4f2ec' }), 7.7, y0 - 0.06, -14, cx); add(box(0.6, 0.12, 2.6), toon({ color: '#f4f2ec' }), 7.7, y1 + 0.06, -14, cx);
    for (const z of [-15.3, -12.7]) add(box(0.6, y1 - y0 + 0.24, 0.12), toon({ color: '#f4f2ec' }), 7.7, (y0 + y1) / 2, z, cx);
    add(new THREE.PlaneGeometry(2.6, y1 - y0), toon({ color: '#e8c89a', emissive: '#3a2410' }), 7.96, (y0 + y1) / 2, -14, cx, { cast: false }).rotation.y = -Math.PI / 2;
    }
  // traffic lights + street lamps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const g = grpAt(cx, sx * 6, 0.16, sz * 6); add(cyl(0.09, 0.11, 4.2, 8), MAT.iron, 0, 2.1, 0, g); add(box(0.36, 1.0, 0.3), toon({ color: '#2b2d33' }), 0, 4.4, 0, g);
    for (const [k, col] of [[0, '#ff3a2a'], [1, '#3a2a10'], [2, '#1a3a1a']]) add(new THREE.CircleGeometry(0.1, 12), new THREE.MeshBasicMaterial({ color: col }), 0, 4.72 - k * 0.3, 0.16, g, { cast: false }); }
  for (const z of [20, 44, 68]) for (const s of [-1, 1]) { streetLight(cx, s * 5.8, s * z, s); }
  // stopped cars
  G4.cxCars = [[2.5, 13, 0], [2.5, 19.5, 0], [-2.5, -13, Math.PI], [-2.5, -20, Math.PI], [2.5, 27, 0], [13, -2.5, Math.PI / 2], [20, -2.5, Math.PI / 2], [-13, 2.5, -Math.PI / 2], [-19.5, 2.5, -Math.PI / 2], [-26, 2.5, -Math.PI / 2]].map(([x, z, ry], i) => { const c = carMesh(['#c8302a', '#2e5ea8', '#f2f2f2', '#2b2f36', '#f2c84a', '#3a9a5a', '#e86a3a', '#8a8a92', '#f2f2f2', '#2e5ea8'][i], cx); c.position.set(x, 0.02, z); c.rotation.y = ry; return c; });
  // bus
  { const bus = grpAt(cx, -2.5, 0.02, -34, Math.PI); add(box(2.5, 2.9, 11), toon({ color: '#f2c84a' }), 0, 1.75, 0, bus); add(box(2.52, 0.9, 10.6), winMat, 0, 2.3, 0, bus); for (const z of [-3.8, 3.8]) for (const s of [-1, 1]) { const w = add(cyl(0.5, 0.5, 0.3, 16), toon({ color: '#1e1f24' }), s * 1.2, 0.5, z, bus); w.rotation.z = Math.PI / 2; } }
  // parking lot: x -42..-10, z 12..42
  { const lot = add(new THREE.PlaneGeometry(32, 30), toon({ map: texR(P2.asphalt(25), 4, 4), color: '#8a8a92' }), -26, 0.17, 27, cx, { cast: false }); lot.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 10; k++) for (const z of [17, 35]) { const l = add(new THREE.PlaneGeometry(0.12, 5), zeb, -40 + k * 3, 0.18, z, cx, { cast: false }); l.rotation.x = -Math.PI / 2; }
    G4.lotCars = [[-38.5, 17, '#3a3d44'], [-35.5, 17, '#c8302a'], [-29.5, 17, '#f2f2f2'], [-23.5, 17, '#2e5ea8'], [-44.5, 17, '#8a8a92'], [-38.5, 35, '#3a9a5a'], [-32.5, 35, '#f2c84a'], [-26.5, 35, '#2b2f36'], [-14.5, 35, '#e8e4dc']].map(([x, z, col]) => { const c = carMesh(col, cx); c.position.set(x, 0.18, z); return c; });
    G4.liftCar = carMesh('#e8402a', cx); G4.liftCar.position.set(-26, 0.18, 26);
    const cont = grpAt(cx, -14, 0.18, 27); const ct = document.createElement('canvas'); ct.width = 1024; ct.height = 256; { const g = ct.getContext('2d'); g.fillStyle = '#c8402e'; g.fillRect(0, 0, 1024, 256); for (let k = 0; k < 40; k++) { g.fillStyle = k % 2 ? 'rgba(0,0,0,.18)' : 'rgba(255,255,255,.08)'; g.fillRect(k * 26, 0, 13, 256); } g.fillStyle = '#f4f1ea'; g.font = '900 90px Arial Black, Arial'; g.textAlign = 'center'; g.fillText('CARGO', 512, 160); }
    add(box(2.44, 2.6, 6.1), toon({ map: P.tex(ct) }), 0, 1.3, 0, cont); G4.container = cont;
    G4.crates = [[-12.6, 20.9], [-13.8, 21.3], [-13.2, 21.1]].map(([x, z], k) => { const c = add(box(1.1, 1.1, 1.1), toon({ map: texR(P.planks(50 + k), 1, 1), color: '#d8a868' }), x, 0.73 + (k === 2 ? 1.1 : 0), z, cx); return c; });
    
    for (const [x, z] of [[-41, 26], [-11, 13]]) { const lp = grpAt(cx, x, 0.17, z); add(cyl(0.1, 0.12, 7, 8), MAT.iron, 0, 3.5, 0, lp); add(box(1.2, 0.2, 0.5), MAT.iron, 0, 7, 0, lp); }
    add(box(30, 7, 8), toon({ map: texR(P3.brick(9), 6, 2), color: '#d8c8b8' }), -26, 3.6, 47, cx); }
}

// ================= MACRO GARDEN (x100 scale: 1 m here = 1 cm) =================
const mac = new THREE.Group(); mac.position.set(...PL.MAC); world.add(mac); G4.mac = mac;
{ const gnd = add(new THREE.PlaneGeometry(160, 160), toon({ map: texR(soilT(3), 18, 18), color: '#d8b898' }), 0, 0, -20, mac, { cast: false }); gnd.rotation.x = -Math.PI / 2;
  const r = P.rng(5); const pebM = [toon({ color: '#a8a098', roughness: 0.6 }), toon({ color: '#8a7a6a', roughness: 0.7 }), toon({ color: '#c8bca8', roughness: 0.5 }), toon({ color: '#6a5a4a' })];
  for (let k = 0; k < 90; k++) { const x = (r() - 0.5) * 70, z = 6 - r() * 70; if (Math.abs(x) < 4 && z > -16) continue; const s = 0.25 + r() * (r() < 0.15 ? 2.2 : 0.9); const p = add(new THREE.IcosahedronGeometry(s, 1), pebM[k % 4], x, s * 0.3, z, mac); p.scale.set(1.2, 0.6, 1); p.rotation.y = r() * 6; }
  // grass blades: tapered curved strips
  const blade = (h, w, bend) => { const g = new THREE.PlaneGeometry(w, h, 1, 8); const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { const y = pos.getY(i) + h / 2, t = y / h; pos.setX(i, pos.getX(i) * (1 - t * 0.92)); pos.setZ(i, bend * t * t * h); pos.setY(i, y); } g.computeVertexNormals(); return g; };
  const bm = [toon({ color: '#5a9a3a', side: THREE.DoubleSide }), toon({ color: '#6aa84a', side: THREE.DoubleSide }), toon({ color: '#4a8a32', side: THREE.DoubleSide }), toon({ color: '#7ab84a', side: THREE.DoubleSide })];
  for (let k = 0; k < 170; k++) { const x = (r() - 0.5) * 80, z = 4 - r() * 80; if (Math.abs(x) < 5 && z > -20 && z < 4) continue; const b = add(blade(5 + r() * 12, 0.35 + r() * 0.4, (r() - 0.5) * 0.5), bm[k % 4], x, 0, z, mac); b.rotation.y = r() * 6.28; }
  // big leaf on the ground + twig + petals
  const lf = add(new THREE.PlaneGeometry(9, 4.5), toon({ map: P.tex(leafT()), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0.5, 0.18, -4, mac, { cast: true }); lf.rotation.set(-Math.PI / 2, 0, 0.35); G4.macLeaf = lf;
  const twig = add(cyl(0.22, 0.3, 14, 8), toon({ color: '#6a4a30' }), -5, 0.3, -9, mac); twig.rotation.set(0, 0.5, Math.PI / 2);
  for (let k = 0; k < 6; k++) { const p = add(new THREE.CircleGeometry(0.8, 12), toon({ color: ['#f4c8d8', '#f8f4f0', '#f2c84a'][k % 3], side: THREE.DoubleSide }), -8 + k * 3.4, 0.05 + k * 0.01, -14 - (k % 2) * 4, mac, { cast: false }); p.rotation.set(-Math.PI / 2, 0, k); p.scale.y = 0.6; }
  // dewdrop + flower stems in the background
  add(new THREE.SphereGeometry(0.35, 16, 12), toon({ color: '#dff4ff', transparent: true, opacity: 0.6, roughness: 0.05, metalness: 0.2 }), 2.8, 0.45, -3.2, mac);
  for (let k = 0; k < 5; k++) { const x = -18 + k * 9, z = -30 - (k % 2) * 8; add(cyl(0.3, 0.4, 26, 8), toon({ color: '#5a9a3a' }), x, 13, z, mac); const fl_ = add(new THREE.SphereGeometry(3.5, 14, 10), toon({ color: ['#f2c84a', '#f8f4f0', '#e86a9a'][k % 3] }), x, 26, z, mac); fl_.scale.y = 0.5; }
}

// ================= SCIENCE STAGE =================
const lab = new THREE.Group(); lab.position.set(...PL.LAB); world.add(lab); G4.lab = lab;
{ const fl = add(new THREE.PlaneGeometry(60, 60), toon({ map: texR(gridT(), 60, 60), color: '#ffffff', emissive: '#0a1a30', roughness: 0.25 }), 0, 0, -10, lab, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const cyc_ = add(new THREE.CylinderGeometry(22, 22, 30, 48, 1, true, Math.PI - 1.3, 2.6), toon({ color: '#16264a', side: THREE.BackSide, emissive: '#060c1c' }), 0, 15, 6, lab, { cast: false });
  // lab table (left) + concrete slab (right)
  const tw = toon({ color: '#f4f2ec', roughness: 0.4 }), LT = grpAt(lab, 1.6, 0, 0.7); G4.labTable = LT; add(box(1.8, 0.06, 1.0), tw, 0, 0.9, 0, LT); for (const [dx, dz] of [[-0.82, -0.42], [0.82, -0.42], [-0.82, 0.42], [0.82, 0.42]]) add(box(0.06, 0.88, 0.06), toon({ color: '#8a9098', metalness: 0.5, roughness: 0.3 }), dx, 0.44, dz, LT);
  add(box(1.6, 0.02, 0.8), toon({ color: '#d8e8f0' }), 0, 0.94, 0, LT, { cast: false }); add(box(0.5, 0.03, 0.06), toon({ color: '#f2c84a' }), 0.4, 0.96, 0.3, LT, { cast: false });
  add(box(4.2, 0.28, 2.6), toon({ map: texR(conT(12), 2, 1.3), color: '#c8c4bc' }), 2.0, 0.14, -2, lab);
  // height chart behind
  G4.chart = dynBoard(1.4, 3.2, 256, 600, lab, 4.6, 1.6, -3.4, 0, 'std'); setBoard(G4.chart, 'c', (g, w, h) => { g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#16264a'; g.font = '900 40px Arial Black, Arial'; for (let m = 0; m <= 3; m++) { const y = h - m * h / 3.2 - 6; g.fillRect(0, y - 3, w, 6); if (m) g.fillText(m + ' m', 30, y + 44); } for (let k = 0; k < 32; k++) { const y = h - k * h / 32; g.fillRect(0, y - 1, k % 5 ? 30 : 60, 2); } });
  // HYPOTHETICAL sign
  G4.hypo = dynBoard(3.4, 0.7, 1024, 210, lab, 0, 3.4, -3.6, 0, 'basic'); setBoard(G4.hypo, 'h', (g, w, h) => { g.fillStyle = '#1a1020'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff7a3a'; g.lineWidth = 12; g.strokeRect(10, 10, w - 20, h - 20); g.fillStyle = '#ffb35a'; g.font = '900 118px Arial Black, Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HYPOTHETICAL', w / 2, h / 2 + 6); });
  add(cyl(0.01, 0.01, 1.6, 4), toon({ color: '#222' }), -1.4, 4.55, -3.6, lab, { cast: false }); add(cyl(0.01, 0.01, 1.6, 4), toon({ color: '#222' }), 1.4, 4.55, -3.6, lab, { cast: false });
  // diagram screen
  G4.diag = dynBoard(3.2, 4.4, 1440, 1980, lab, 0, 2.6, -6.5, 0, 'basic');
  // lamps + beams
  for (const [x, z] of [[-2.6, -2], [2.0, -2]]) { add(new THREE.ConeGeometry(0.35, 0.5, 16, 1, true), toon({ color: '#2b2f36', side: THREE.DoubleSide }), x, 5.2, z, lab, { cast: false }); lightBeam(x, 2.6, z, 5.0, [0, 0, 0], lab, 1.6, new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.06, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false })); }
}

// ================= SWARM: instanced ant sprites (atlas of drawAnt frames) =================
{ const CW_ = 512, CH_ = 400; const [ac, ag] = cvs(2048, 2048); ag.clearRect(0, 0, 2048, 2048);
  const cell = (i, o) => { const col = i % 4, row = Math.floor(i / 4); ag.save(); ag.beginPath(); ag.rect(col * CW_, row * CH_, CW_, CH_); ag.clip(); ag.translate(col * CW_, row * CH_); ag.scale(CW_ / 1300, CH_ / 1000); T.drawAnt(new T.Pen(ag), o); ag.restore(); };
  for (let k = 0; k < 4; k++) cell(k, { view: 'side', ph: k / 4, ant: k }); // 0-3 side walk
  cell(4, { view: 'side', ph: 0, carry: 'branch' }); cell(5, { view: 'side', ph: 0.5, carry: 'branch' }); cell(6, { view: 'side', ph: 0, carry: 'dirt' }); cell(7, { view: 'side', ph: 0.5, carry: 'dirt' }); // 4-7 carry
  for (let k = 0; k < 4; k++) cell(8 + k, { view: 'top', ph: k / 4, ant: k }); // 8-11 top
  cell(12, { view: 'front', ph: 0, ant: 0 }); cell(13, { view: 'front', ph: 0.5, ant: 1.5 }); cell(14, { view: 'back', ph: 0 }); cell(15, { view: 'back', ph: 0.5 }); // 12-15
  cell(16, { view: 'side', ph: 0, carry: 'scrap' }); cell(17, { view: 'side', ph: 0.5, carry: 'scrap' }); cell(18, { view: 'top', ph: 0, carry: 'leaf' }); cell(19, { view: 'top', ph: 0.5, carry: 'dirt' });
  const tex = new THREE.CanvasTexture(ac); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true;
  const patch = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv = vec2((mod(cell,4.)+uv.x)*0.25, 1. - (floor(cell/4.)+1.)*0.1953125 + uv.y*0.1953125);\n#endif'); };
  const mk = (geo, n) => { const mat = new THREE.MeshBasicMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, fog: true }); mat.onBeforeCompile = patch;
    const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.5, side: THREE.DoubleSide }); dm.onBeforeCompile = patch;
    const im = new THREE.InstancedMesh(geo, mat, n); im.customDepthMaterial = dm; im.castShadow = true; im.receiveShadow = false; im.frustumCulled = false; im.userData.ndSkip = true; im.count = 0;
    const ca = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); geo.setAttribute('cell', ca); im.setColorAt(0, new THREE.Color('#ffffff')); scene.add(im); return im; };
  const gUp = new THREE.PlaneGeometry(2.925, 2.25); gUp.translate(0, 2.25 / 2 - 2.25 * 0.025, 0); const gFlat = new THREE.PlaneGeometry(2.925, 2.25);
  G4.swUp = mk(gUp, 700); G4.swFlat = mk(gFlat, 700);
  const blobs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: radialT, transparent: true, depthWrite: false, fog: false, opacity: 0.85 }), 700); blobs.userData.ndSkip = true; blobs.frustumCulled = false; blobs.count = 0; blobs.renderOrder = 1; scene.add(blobs); G4.swBlob = blobs; }
const _m4b = new THREE.Matrix4(), _vx = new THREE.Vector3(), _vy = new THREE.Vector3(), _vz = new THREE.Vector3(), _col = new THREE.Color();
const swarmUpdate = (list, f) => { const up = G4.swUp, fl = G4.swFlat, bl = G4.swBlob; let nu = 0, nf = 0, nb = 0; const cp = camera.position;
  const cu = up.geometry.attributes.cell, cf = fl.geometry.attributes.cell;
  for (const a of list || []) { const s = a.s || 1, [x, y, z] = a.p, v = a.v || 'side'; const ph = a.ph || 0, fr = Math.floor(((ph % 1) + 1) % 1 * 4) % 4;
    if (v === 'top' || v === 'wall') { const n = a.n || [0, 1, 0]; _vz.set(...n).normalize(); _vx.set(...(a.d || [1, 0, 0])).normalize(); _vy.crossVectors(_vz, _vx); _m4b.makeBasis(_vx, _vy, _vz).scale(_vy.set(s, s, s)).setPosition(x + n[0] * 0.03, y + n[1] * 0.03, z + n[2] * 0.03);
      fl.setMatrixAt(nf, _m4b); cf.array[nf] = a.c ?? (8 + fr); fl.setColorAt(nf, _col.set(a.tint || '#ffffff')); nf++; continue; }
    const yaw = Math.atan2(cp.x - x, cp.z - z); _vz.set(Math.sin(yaw), 0, Math.cos(yaw)); _vy.set(0, 1, 0); _vx.crossVectors(_vy, _vz); let flip = 1;
    if (v === 'side') { const d = a.d || [1, 0, 0]; if (d[0] * _vx.x + d[2] * _vx.z < 0) flip = -1; }
    _vx.multiplyScalar(flip * s); _vy.multiplyScalar(s); _vz.multiplyScalar(s); _m4b.makeBasis(_vx, _vy, _vz).setPosition(x, y, z); up.setMatrixAt(nu, _m4b);
    cu.array[nu] = a.c ?? (v === 'front' ? 12 + (fr % 2) : v === 'back' ? 14 + (fr % 2) : fr); up.setColorAt(nu, _col.set(a.tint || '#ffffff')); nu++;
    if (a.blob !== false) { _m4b.makeRotationX(-Math.PI / 2).scale(_vx.set(2.4 * s, (v === 'side' ? 0.9 : 1.6) * s, 1)); const yy = Math.atan2(a.d ? a.d[0] : 1, a.d ? a.d[2] : 0); _m4b.premultiply(new THREE.Matrix4().makeRotationY(v === 'side' ? yy - Math.PI / 2 : 0)).setPosition(x, (a.g ?? y) + 0.035, z); bl.setMatrixAt(nb++, _m4b); } }
  up.count = nu; fl.count = nf; bl.count = nb; cu.needsUpdate = true; cf.needsUpdate = true; up.instanceMatrix.needsUpdate = true; fl.instanceMatrix.needsUpdate = true; bl.instanceMatrix.needsUpdate = true;
  if (up.instanceColor) up.instanceColor.needsUpdate = true; if (fl.instanceColor) fl.instanceColor.needsUpdate = true; };

// ---------- diagram painter (square-cube law) ----------
const drawDiag = (g, w, h, D) => { g.fillStyle = '#0e1830'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ac8ff'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 62px Arial Black, Arial'; g.fillText('SIZE \u00d7' + D.k.toFixed(1).replace('.0', ''), w / 2, 92);
  // growing ant icon
  const ks = 0.12 + 0.07 * (D.k - 1); g.save(); g.translate(w / 2 - 650 * ks, 250 - 975 * ks + 60); g.scale(ks, ks); T.drawAnt(new T.Pen(g), { view: 'side', ph: 0.2, sag: D.sag || 0 }); g.restore();
  const base = 860, bw = 190, top = 360, H_ = base - top;
  const bar = (x, val, col, lab, show) => { const hh = Math.min(1, val / 27) * H_ * show; g.fillStyle = 'rgba(255,255,255,.07)'; g.fillRect(x - bw / 2, top, bw, H_); g.fillStyle = col; g.fillRect(x - bw / 2, base - hh, bw, hh); g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(x - bw / 2, top, bw, H_);
    g.fillStyle = col; g.font = '900 44px Arial Black, Arial'; g.fillText(lab, x, base + 62); g.fillStyle = '#ffffff'; g.font = '900 64px Arial Black, Arial'; if (show > 0.05) g.fillText('\u00d7' + Math.round(val), x, Math.max(top + 70, base - hh - 18)); };
  const k = D.k; bar(w * 0.29, k * k, '#4ad07a', 'STRENGTH', Math.max(0, Math.min(1, D.sa))); bar(w * 0.71, k * k * k, '#ff5a4a', 'WEIGHT', Math.max(0, Math.min(1, D.wa)));
  if (D.warn) { g.save(); g.globalAlpha = D.warn; g.fillStyle = '#ffd24a'; g.strokeStyle = '#0e1830'; g.lineWidth = 14; g.font = '900 70px Arial Black, Arial'; g.translate(w / 2, 470); g.rotate(-0.12); g.strokeText('WEIGHT WINS', 0, 0); g.fillText('WEIGHT WINS', 0, 0); g.restore(); } };
const drawHotel = (g, w, h) => { g.fillStyle = '#1e2a4a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#f2c84a'; g.lineWidth = 16; g.strokeRect(14, 14, w - 28, h - 28); g.fillStyle = '#f2c84a'; g.textAlign = 'center'; g.font = '900 150px Arial Black, Arial'; g.fillText('ANT HOTEL', w / 2, 210); g.font = '900 120px Arial'; g.fillText('★★★★★', w / 2, 370); g.fillStyle = '#ff6a5a'; g.font = '900 64px Arial Black, Arial'; g.fillText('NO VACANCY', w / 2, 470); };
{ // ANT HOTEL yard sign in front of the hero house
  const sg = grpAt(sub, 8.4, 0.16, -0.75, -Math.PI / 2 + 0.25); add(box(0.08, 1.6, 0.08), MAT.woodD, -0.8, 0.8, 0, sg); add(box(0.08, 1.6, 0.08), MAT.woodD, 0.8, 0.8, 0, sg); G4.hotelSign = sg;
  const b = dynBoard(2.0, 1.0, 1024, 512, sg, 0, 1.45, 0.06, 0, 'std'); setBoard(b, 'h', drawHotel); add(box(2.08, 1.08, 0.06), toon({ color: '#f4f2ec' }), 0, 1.45, 0.0, sg); }

window.__ws4 = (Wd, f, L) => {
  swarmUpdate(Wd.swarm, f);
  // bin lid + spill
  const bl = Wd.binLid || 0; G4.bin.lid.rotation.x = -bl * 2.1; G4.bag.visible = bl > 0.6; G4.bagShadow.visible = bl > 0.6;
  if (Wd.binLift) { const k = Wd.binLift; G4.bin.lid.visible = k < 0.99; } else G4.bin.lid.visible = true;
  // bay curtains (0 = open, 1 = closed)
  { const c = Wd.bayCurt ?? 0, B_ = G4.bay, w = B_.x1 - B_.x0, half = w / 2, op = 0.32 + (half - 0.32) * c; G4.bayCurt[0].scale.x = op; G4.bayCurt[0].position.x = B_.x0 + op / 2; G4.bayCurt[1].scale.x = op; G4.bayCurt[1].position.x = B_.x1 - op / 2; }
  { const c = Wd.kitCurt ?? 0, op = 0.35 + 0.75 * c; G4.kitCurt[0].scale.x = op; G4.kitCurt[0].position.x = -1.3 + op / 2; G4.kitCurt[1].scale.x = op; G4.kitCurt[1].position.x = 1.3 - op / 2; }
  G4.nightOut.visible = !!Wd.night; G4.pendantGlow.visible = !!Wd.night || L.candles !== false; G4.hallGlow.visible = !!Wd.night;
  for (const b of G4.bulbs) b.material.color.set(L.lampsOn ? '#ffe8b0' : '#e8e4dc');
  // fence knocked over
  const fk = Wd.fence ?? 1; G4.fenceKnock.forEach((p, k) => { const t = Math.max(0, Math.min(1, fk * 1.2 - k * 0.1)); p.rotation.x = t * (1.45 + k * 0.05); p.rotation.y = t * (k - 1) * 0.15; });
  // carried car / container
  if (Wd.liftCar) { const [x, y, z, ry, rl] = Wd.liftCar; G4.liftCar.position.set(x, y, z); G4.liftCar.rotation.set(rl || 0, ry, 0); }
  if (Wd.container) { const [x, y, z, ry] = Wd.container; G4.container.position.set(x, y, z); G4.container.rotation.set(0, ry, 0); }
  // hotel sign pop
  const hs = Wd.hotel ?? 0; G4.hotelSign.visible = hs > 0.001; G4.hotelSign.scale.setScalar(Math.max(0.001, hs) * 0.7);
  if (Wd.diag) setBoard(G4.diag, JSON.stringify(Wd.diag), (g, w, h) => { g.save(); g.scale(2, 2); drawDiag(g, w / 2, h / 2, Wd.diag); g.restore(); });
  G4.hypo.mesh.visible = Wd.hypo !== false; G4.diag.mesh.visible = !!Wd.diag;
  G4.macLeaf.visible = true; G4.labTable.visible = !!Wd.labTable; G4.macroFloor.visible = !!Wd.macroFloor;
};
// ================= WIND SETS: suburb storm props, wind-science field, highway, city square + market + glass tower, airport, living room ================
const G5 = {}; window.G5 = G5;
const rr5 = P.rng(505); const clamp5 = (x) => Math.max(0, Math.min(1, x));
const E5 = { bounce: (t) => { t = clamp5(t); const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375; return n * (t -= 2.625 / d) * t + 0.984375; } };
// ---------- nicer windy tree: trunk + 3 limbs + clustered canopy; lean group + canopy group (bends more) ----------
const wtree = (parent, x, z, s = 1, o = {}) => { const g = grpAt(parent, x, 0, z); g.scale.setScalar(s); const r = P.rng(Math.floor(x * 13 + z * 7 + 99));
  const bark = toon({ color: o.bark || '#5e4630' }); add(cyl(0.16, 0.26, 3.0, 9), bark, 0, 1.5, 0, g);
  const can = grpAt(g, 0, 2.6, 0); g.userData.can = can;
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + r(), l = add(cyl(0.06, 0.11, 1.5, 7), bark, Math.cos(a) * 0.35, 0.5, Math.sin(a) * 0.35, can); l.rotation.set(Math.sin(a) * 0.6, 0, -Math.cos(a) * 0.6); }
  const cols = o.cols || ['#4f8a3a', '#5c9a42', '#3f7a36', '#6aa84a'];
  for (let k = 0; k < 9; k++) { const a = r() * 6.28, rd = r() * 1.1, b = add(new THREE.IcosahedronGeometry(0.75 + r() * 0.45, 2), toon({ color: cols[k % cols.length], roughness: 0.95 }), Math.cos(a) * rd, 1.3 + r() * 1.5, Math.sin(a) * rd, can);
    b.scale.set(1, 0.8 + r() * 0.3, 1); }
  (window.WT ||= []).push(g); return g; };
// ---------- flag on a pole (cloth plane with live vertex wave) ----------
const FLAGS = [];
const flagPole = (parent, x, z, h = 6, col = '#e8402a', col2 = '#f2c84a', w = 1.6, fh = 1.0) => { const g = grpAt(parent, x, 0, z); add(cyl(0.05, 0.07, h, 8), toon({ color: '#d8dce2', metalness: 0.5, roughness: 0.4 }), 0, h / 2, 0, g);
  add(new THREE.SphereGeometry(0.09, 10, 8), toon({ color: '#e8c048', metalness: 0.6 }), 0, h + 0.05, 0, g);
  const [c, cg] = cvs(256, 160); cg.fillStyle = col; cg.fillRect(0, 0, 256, 160); cg.fillStyle = col2; cg.fillRect(0, 53, 256, 54); cg.fillStyle = 'rgba(0,0,0,.12)'; cg.fillRect(0, 0, 8, 160);
  const geo = new THREE.PlaneGeometry(w, fh, 16, 6); geo.translate(w / 2, 0, 0); const m = add(geo, toon({ map: P.tex(c), side: THREE.DoubleSide }), 0, h - fh / 2 - 0.05, 0, g, { cast: true });
  m.userData.p0 = geo.attributes.position.array.slice(); FLAGS.push({ g, m, w }); return g; };
// ---------- debris + rain (instanced, follow the camera) ----------
{ const [c, g] = cvs(512, 512);
  const leaf = (cx, cy, col, vein) => { g.save(); g.translate(cx, cy); g.fillStyle = col; g.beginPath(); g.moveTo(-100, 0); g.bezierCurveTo(-40, -70, 60, -70, 105, 0); g.bezierCurveTo(60, 70, -40, 70, -100, 0); g.fill(); g.strokeStyle = vein; g.lineWidth = 6; g.beginPath(); g.moveTo(-100, 0); g.lineTo(100, 0); g.stroke(); g.restore(); };
  leaf(128, 128, '#5a9a3a', '#3f7a2a'); leaf(384, 128, '#c8862a', '#8a5a1a');
  g.fillStyle = '#f4f2ec'; g.fillRect(40, 300, 176, 168); g.strokeStyle = '#9ab0c8'; g.lineWidth = 4; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(60, 330 + k * 20); g.lineTo(196, 330 + k * 20); g.stroke(); }
  g.fillStyle = '#b8a890'; g.beginPath(); g.ellipse(384, 384, 100, 70, 0.3, 0, 7); g.fill(); g.fillStyle = '#8a7a62'; g.beginPath(); g.ellipse(370, 380, 40, 26, 0.5, 0, 7); g.fill();
  const t = P.tex(c); const N = 900; const mat = new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.9 });
  const geo = new THREE.PlaneGeometry(1, 1); const uvs = new Float32Array(N * 2);
  const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.userData.ndSkip = true; im.castShadow = false; scene.add(im); G5.deb = im;
  // per-instance atlas cell via onBeforeCompile
  const cell = new Float32Array(N * 2); for (let i = 0; i < N; i++) { const k = i % 4 === 3 ? (i % 8 === 3 ? 2 : 3) : (i % 3 === 0 ? 1 : 0); cell[i * 2] = (k % 2) * 0.5; cell[i * 2 + 1] = k < 2 ? 0.5 : 0; }
  geo.setAttribute('cell', new THREE.InstancedBufferAttribute(cell, 2));
  mat.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 cell;').replace('#include <uv_vertex>', '#include <uv_vertex>\n vMapUv = uv*0.5 + cell;'); };
  const rg = new THREE.PlaneGeometry(1, 1); const rmat = new THREE.MeshBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.32, depthWrite: false, fog: false });
  const rain = new THREE.InstancedMesh(rg, rmat, 1400); rain.frustumCulled = false; rain.userData.ndSkip = true; rain.castShadow = false; scene.add(rain); G5.rain = rain; }
const _m5 = new THREE.Matrix4(), _q5 = new THREE.Quaternion(), _e5 = new THREE.Euler(), _p5 = new THREE.Vector3(), _s5 = new THREE.Vector3(), _a5 = new THREE.Vector3(), _b5 = new THREE.Vector3(), _c5 = new THREE.Vector3();
const h5 = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const debrisUpdate = (Wd, f) => { const im = G5.deb, n = Math.floor((Wd.debris || 0) * im.count * 0.38), wd = Wd.windDir || [0, 0, 1], ws = Wd.windSpd ?? 14, t = f / 30, cp = camera.position;
  const fwd = new THREE.Vector3(); camera.getWorldDirection(fwd); const ctr = cp.clone().addScaledVector(fwd, Wd.debCtr ?? 9); const B = Wd.debBox || [26, 9, 26], ds = Wd.debSize ?? 1;
  for (let i = 0; i < im.count; i++) { if (i >= n) { _m5.makeScale(0, 0, 0); im.setMatrixAt(i, _m5); continue; }
    const sp = ws * (0.6 + 0.8 * h5(i + 3)), bx = h5(i) * B[0], by = h5(i + 9) * B[1], bz = h5(i + 17) * B[2];
    const wrap = (v, L, c0) => c0 - L / 2 + ((((v - (c0 - L / 2)) % L) + L) % L);
    const x = wrap(bx + wd[0] * sp * t + Math.sin(t * 3 + i) * 0.3, B[0], ctr.x), z = wrap(bz + wd[2] * sp * t + Math.cos(t * 2.6 + i) * 0.3, B[2], ctr.z);
    const y = (Wd.debGround ?? 0) + 0.05 + ((((by + Math.sin(t * 2 + i * 1.7) * 1.2 + (Wd.debLift || 0) * t) % B[1]) + B[1]) % B[1]);
    if (Math.hypot(x - cp.x, y - cp.y, z - cp.z) < (Wd.debNear ?? 1.6)) { _m5.makeScale(0, 0, 0); im.setMatrixAt(i, _m5); continue; }
    _p5.set(x, y, z); _e5.set(t * (4 + 6 * h5(i + 5)) + i, t * (3 + 5 * h5(i + 7)), i * 0.7); _q5.setFromEuler(_e5); const sc = (0.3 + 0.26 * h5(i + 11)) * ds; _s5.set(sc, sc * 0.7, sc);
    _m5.compose(_p5, _q5, _s5); im.setMatrixAt(i, _m5); }
  im.instanceMatrix.needsUpdate = true; im.visible = n > 0;
  const rn = G5.rain, nr = Math.floor((Wd.rain || 0) * rn.count); rn.visible = nr > 0;
  if (nr > 0) { const vel = new THREE.Vector3(wd[0] * ws * 0.8, -12, wd[2] * ws * 0.8), vd = vel.clone().normalize(), Br = 22;
    for (let i = 0; i < rn.count; i++) { if (i >= nr) { _m5.makeScale(0, 0, 0); rn.setMatrixAt(i, _m5); continue; }
      const L = Br, wrap = (v, c0) => c0 - L / 2 + ((((v - (c0 - L / 2)) % L) + L) % L);
      _p5.set(wrap(h5(i + 1) * L + vel.x * t, ctr.x), wrap(h5(i + 2) * L + vel.y * t, ctr.y + 3), wrap(h5(i + 4) * L + vel.z * t, ctr.z));
      _a5.copy(cp).sub(_p5).normalize(); _b5.crossVectors(vd, _a5).normalize(); _c5.crossVectors(_b5, vd); _m5.makeBasis(_b5, vd, _c5); _m5.scale(_s5.set(0.025, 0.9, 1)); _m5.setPosition(_p5); rn.setMatrixAt(i, _m5); }
    rn.instanceMatrix.needsUpdate = true; } };
// ---------- tree bending + flags ----------
const _qa = new THREE.Quaternion(), _qp = new THREE.Quaternion(), _ax = new THREE.Vector3();
const bendTrees = (Wd, f) => { const w = Wd.wind || 0, wd = Wd.windDir || [0, 0, 1], t = f / 30; _ax.set(wd[2], 0, -wd[0]).normalize();
  for (const g of window.WT || []) { if (!g.userData.qinv) { g.parent.updateMatrixWorld(true); g.parent.getWorldQuaternion(_qp); g.userData.qinv = _qp.clone().invert(); g.userData.ph = (g.position.x * 0.37 + g.position.z * 0.21) % 6.28; }
    const st = g.userData.stiff || 1, ph = g.userData.ph, gust = 0.55 + 0.45 * Math.sin(t * 2.3 + ph) * Math.sin(t * 0.9 + ph * 0.5);
    const a = st * (w * (0.2 + 0.26 * gust) + 0.02 * Math.sin(t * 1.7 + ph) * (0.3 + w)); _qa.setFromAxisAngle(_ax, a); g.quaternion.copy(g.userData.qinv).multiply(_qa);
    const can = g.userData.can; if (can) can.quaternion.setFromAxisAngle(_ax, a * 0.6 + w * 0.07 * Math.sin(t * 9 + ph)); }
  for (const F of FLAGS) { const pa = F.m.geometry.attributes.position, p0 = F.m.userData.p0, amp = 0.05 + 0.18 * w, k = 4.5, sp = 6 + 22 * w;
    F.g.parent.updateMatrixWorld(true); F.g.parent.getWorldQuaternion(_qp); const yaw = Math.atan2(-wd[2], wd[0]); F.g.quaternion.copy(_qp.invert()).multiply(_qa.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw));
    const droop = Math.max(0, 1 - w * 2.5);
    for (let i = 0; i < pa.count; i++) { const x0 = p0[i * 3], y0 = p0[i * 3 + 1], u = x0 / F.w; const wv = Math.sin(k * x0 - t * sp) * amp * u + Math.sin(k * 1.7 * x0 - t * sp * 1.3 + y0 * 3) * amp * 0.4 * u;
      pa.setXYZ(i, x0 * (1 - 0.55 * droop) , y0 - droop * x0 * 0.8, wv); }
    pa.needsUpdate = true; F.m.geometry.computeVertexNormals(); } };

// ================= SUBURB additions (SUB group) =================
{ const sub = G4.sub, bark = toon({ color: '#5e4630' });
  // replace the street-side look with a few big windy trees along the sidewalks (left + right)
  for (const [x, z, s] of [[7.4, -11, 1.35], [7.6, 14, 1.3], [-7.4, -6, 1.3], [-7.4, 22, 1.4], [7.4, -33, 1.3], [-7.6, -28, 1.3], [7.5, -56, 1.3], [-7.4, -60, 1.35]]) wtree(sub, x, z, s);
  // featured big tree whose limb snaps onto the parked yellow car at (-2.75,-42)
  { const g = wtree(sub, -7.8, -43.5, 1.65, { cols: ['#4a8436', '#5a9640', '#3c7232', '#62a046'] }); G5.bigTree = g;
    const lg = grpAt(sub, -7.3, 5.3, -42.2); G5.limb = lg; const L = 5.6; const lb_ = add(cyl(0.11, 0.22, L, 9), bark, L / 2, 0, 0, lg); lb_.rotation.z = Math.PI / 2;
    for (let k = 0; k < 3; k++) { const tw = add(cyl(0.04, 0.07, 1.4, 6), bark, 1.8 + k * 1.3, 0.3, (k % 2 ? 0.4 : -0.4), lg); tw.rotation.set(k % 2 ? 0.6 : -0.6, 0, 0.5); }
    add(cyl(0.2, 0.2, 0.06, 10), toon({ color: '#e8d2a0' }), 0.02, 0, 0, lg).rotation.z = Math.PI / 2; for (let k = 0; k < 7; k++) { const b = add(new THREE.IcosahedronGeometry(0.75 + (k % 3) * 0.15, 1), toon({ color: ['#4a8436', '#5a9640', '#62a046'][k % 3] }), 2.2 + k * 0.55, 0.35 + (k % 2) * 0.3, (k % 3 - 1) * 0.45, lg); }
    G5.snap = add(new THREE.CircleGeometry(0.2, 10), toon({ color: '#e8d2a0' }), -7.3, 5.3, -42.2, sub, { cast: false }); G5.snap.rotation.y = Math.PI / 2; G5.snap.visible = false; }
  // street-name sign + pole (the bag slams into it; Milo grabs it)
  { const g = grpAt(sub, 5.95, 0.16, -12.5); G5.sign = g; add(cyl(0.05, 0.05, 3.1, 10), toon({ color: '#8a929c', metalness: 0.5, roughness: 0.4 }), 0, 1.55, 0, g);
    const tM = stdT(textT([['MAPLE ST', 150]], { bg: '#1f7a46', fg: '#ffffff', bd: '#ffffff', bw: 10, w: 1024, h: 220 })), gM = toon({ color: '#1f7a46' });
    add(box(0.03, 0.26, 1.2), [tM, tM, gM, gM, gM, gM], 0, 3.0, 0, g);
    const sM = stdT(textT([['SLOW', 200]], { bg: '#f2c84a', fg: '#1a1a1e', bd: '#1a1a1e', bw: 26, w: 512, h: 512 })), yM = toon({ color: '#f2c84a' });
    const s2 = add(box(0.03, 0.75, 0.75), [sM, sM, yM, yM, yM, yM], 0, 2.35, 0, g); s2.rotation.x = Math.PI / 4; G5.signPlate = s2; }
  // hero door: open leaf + dark doorway (hero house facade x=11.5, door centre z=1.1)
  { add(new THREE.PlaneGeometry(1.0, 2.1), toon({ color: '#2a2018' }), 11.42, 1.35, 1.1, sub, { cast: false }).rotation.y = -Math.PI / 2;
    const hg = grpAt(sub, 11.4, 0, 0.6); G5.door = hg; add(box(0.06, 2.1, 1.0), toon({ color: '#2e5ea8' }), 0, 1.35, 0.5, hg); hg.rotation.y = -1.4; }
  // brick garden wall in the neighbour's front yard (Milo hides behind it)
  { const bw = add(box(3.6, 1.5, 0.35), toon({ map: texR(P3.brick(5), 3, 1.4) }), 8.6, 0.16 + 0.75, -21.2, sub); add(box(3.8, 0.1, 0.45), toon({ color: '#c8c0b4' }), 8.6, 0.16 + 1.55, -21.2, sub); }
  // patio set (front yard) + trampoline + rolling bin + roof panels + gutter + flags
  { const wht = toon({ color: '#f4f2ec', roughness: 0.6 }); const mk = (x, z, chair) => { const g = grpAt(sub, x, 0.16, z);
      if (chair) { add(box(0.5, 0.06, 0.5), wht, 0, 0.45, 0, g); add(box(0.5, 0.5, 0.06), wht, 0, 0.72, -0.22, g); for (const [a, b] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) add(box(0.05, 0.45, 0.05), wht, a, 0.22, b, g); }
      else { add(cyl(0.55, 0.55, 0.05, 20), wht, 0, 0.72, 0, g); add(cyl(0.04, 0.04, 0.72, 8), wht, 0, 0.36, 0, g); add(cyl(0.3, 0.3, 0.04, 16), wht, 0, 0.02, 0, g);
        add(cyl(0.025, 0.025, 2.0, 6), toon({ color: '#d8dce2' }), 0, 1.4, 0, g); const um = add(new THREE.ConeGeometry(1.2, 0.5, 8, 1, true), toon({ color: '#e8402a', side: THREE.DoubleSide }), 0, 2.3, 0, g); }
      return g; };
    G5.patio = [mk(9.2, -26.5, false), mk(8.4, -27.2, true), mk(10.0, -27.0, true)]; G5.patio.forEach((g) => { g.userData.p0 = g.position.clone(); });
    const tg = grpAt(sub, 9.6, 0.16, -44); G5.tramp = tg; tg.userData.p0 = tg.position.clone(); add(new THREE.TorusGeometry(1.6, 0.06, 8, 40), toon({ color: '#3a8ad0', metalness: 0.3 }), 0, 0.85, 0, tg).rotation.x = Math.PI / 2;
    add(new THREE.CircleGeometry(1.5, 32), toon({ color: '#1e1f24', side: THREE.DoubleSide }), 0, 0.84, 0, tg, { cast: true }).rotation.x = -Math.PI / 2;
    for (let k = 0; k < 6; k++) { const a = k * 1.047; add(cyl(0.035, 0.035, 0.85, 6), toon({ color: '#8a929c' }), Math.cos(a) * 1.55, 0.42, Math.sin(a) * 1.55, tg); }
    const bg = grpAt(sub, 1.4, 0, -30); G5.rbin = bg; const bb = grpAt(bg, 0, 0.36, 0); G5.rbinBody = bb; add(cyl(0.34, 0.3, 0.95, 16), toon({ color: '#2e6a3a', roughness: 0.6 }), 0, 0, 0, bb).rotation.z = Math.PI / 2; add(cyl(0.36, 0.36, 0.05, 16), toon({ color: '#1e4a28' }), 0.49, 0, 0, bb).rotation.z = Math.PI / 2;
    // roof panels on two left-side houses (front slopes face +x): house centres (-16, 6) and (-16, 26); slope from eave x=-11.05,y=3.4 up to ridge x=-16,y=5.4
    const al = Math.atan2(2.0, 4.95), shM = toon({ map: texR(shingleT(80, [18, 10, 30]), 0.6, 0.5) }); G5.panels = [];
    for (const [zc, list] of [[6, [[0.35, -2.4], [0.55, 0.6], [0.3, 2.8]]], [26, [[0.45, -1.6], [0.5, 1.9]]]]) for (const [s, dz] of list) { const pg = grpAt(sub, -11.05 - 4.95 * s, 3.4 + 2.0 * s + 0.17, zc + dz);
      const pm = add(box(1.1, 0.07, 1.5), shM, 0, 0, 0, pg); pg.rotation.z = -al; pg.userData.p0 = pg.position.clone(); pg.userData.k = G5.panels.length; G5.panels.push(pg);
      const hole = add(new THREE.PlaneGeometry(1.1, 1.5), toon({ color: '#6a5040' }), -11.05 - 4.95 * s + 0.06 * Math.sin(al), 3.4 + 2.0 * s + 0.105, zc + dz, sub, { cast: false }); hole.rotation.set(-Math.PI / 2, 0, 0); hole.rotation.order = 'ZXY'; hole.rotation.z = -al; hole.visible = false; pg.userData.hole = hole; }
    const gg = grpAt(sub, -11.0, 3.3, 11.0); G5.gutter = gg; add(box(0.14, 0.14, 10.0), toon({ color: '#e8e8ea', metalness: 0.4 }), 0, 0, -5.0, gg);
    flagPole(sub, 10.5, 17.5, 6.2, '#e8402a', '#f2c84a'); flagPole(sub, -10.6, -14, 5.8, '#2e5ea8', '#f4f2ec'); flagPole(sub, 10.8, -49, 6.0, '#3a9a5a', '#f4f2ec'); }
  // aftermath debris (hidden until Wd.after)
  { const ag = grpAt(sub, 0, 0, 0); G5.after = ag; ag.visible = false; const r = P.rng(31);
    for (let k = 0; k < 16; k++) { const x = (r() - 0.5) * 9, z = 8 - r() * 60, b = grpAt(ag, x, 0.12, z, r() * 6); add(cyl(0.04, 0.08, 1.4 + r() * 1.4, 6), bark, 0, 0.05, 0, b).rotation.z = Math.PI / 2;
      for (let j = 0; j < 3; j++) add(new THREE.IcosahedronGeometry(0.28 + r() * 0.18, 1), toon({ color: ['#4f8a3a', '#5c9a42', '#7a9a3a'][j] }), (r() - 0.5) * 1.4, 0.18, (r() - 0.5) * 0.5, b); }
    for (let k = 0; k < 26; k++) { const s_ = add(box(0.5, 0.03, 0.35), toon({ color: '#4a3a34' }), (r() - 0.5) * 16, 0.17, 10 - r() * 60, ag, { cast: false }); s_.rotation.y = r() * 6; }
    for (let k = 0; k < 260; k++) { const l = add(new THREE.PlaneGeometry(0.22, 0.14), toon({ color: ['#5a9a3a', '#c8862a', '#8aa83a', '#a8682a'][k % 4], side: THREE.DoubleSide }), (r() - 0.5) * 14, 0.175, 10 - r() * 55, ag, { cast: false }); l.rotation.set(-Math.PI / 2, 0, r() * 6); }
    const bin2 = grpAt(ag, -1.2, 0.36, -6, 0.6); add(cyl(0.34, 0.3, 0.95, 16), toon({ color: '#2e6a3a', roughness: 0.6 }), 0, 0, 0, bin2).rotation.z = Math.PI / 2;
    const ch = grpAt(ag, 3.0, 0.4, 2.0, 0.9); ch.rotation.z = 1.9; add(box(0.5, 0.06, 0.5), toon({ color: '#f4f2ec' }), 0, 0, 0, ch); add(box(0.5, 0.5, 0.06), toon({ color: '#f4f2ec' }), 0, 0.27, -0.22, ch); }
}

// ================= WIND-SCIENCE FIELD =================
const fld = new THREE.Group(); fld.position.set(...PL.FLD); world.add(fld); G5.fld = fld;
{ const gr = add(new THREE.PlaneGeometry(900, 900), toon({ map: texR(P.grass(6), 220, 220), color: '#a8c86a' }), 0, 0, -200, fld, { cast: false }); gr.rotation.x = -Math.PI / 2;
  for (let k = 0; k < 18; k++) { const h = add(new THREE.SphereGeometry(40, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: k % 2 ? '#7aa64c' : '#86ad60' }), -260 + k * 32, -14, -240 - (k % 3) * 40, fld, { cast: false }); h.scale.set(1.6, 0.5, 1); }
  for (const x of [-1.75, 1.75]) for (const s of [-1, 1]) { const l = add(new THREE.PlaneGeometry(0.08, 24), toon({ color: '#f4f2ec' }), x + s * 1.45, 0.01, -6, fld, { cast: false }); l.rotation.x = -Math.PI / 2; }
  const ply = toon({ map: texR(P.planks(44), 1, 1), color: '#e8c89a' }); G5.boards = [];
  for (const [x, lab] of [[-1.75, 'A'], [1.75, 'B']]) { const g = grpAt(fld, x, 0, -14); for (const s of [-1, 1]) add(box(0.12, 1.2, 0.12), toon({ color: '#6a4a32' }), s * 0.8, 0.6, -0.05, g);
    const hp = grpAt(g, 0, 1.15, 0); add(box(2.0, 1.5, 0.08), ply, 0, 0.75, 0, hp); const tgt = add(new THREE.CircleGeometry(0.45, 32), stdT((() => { const [c, cg] = cvs(256, 256); for (let k = 0; k < 4; k++) { cg.fillStyle = k % 2 ? '#f4f2ec' : '#d8402a'; cg.beginPath(); cg.arc(128, 128, 124 - k * 30, 0, 7); cg.fill(); } return c; })()), 0, 0.75, 0.045, hp, { cast: false });
    G5.boards.push(hp); }
  // labels over each lane (unlit, readable)
  G5.labA = dynBoard(3.0, 1.5, 1024, 512, fld, -1.75, 4.0, -9.0, 0, 'basic'); G5.labB = dynBoard(3.0, 1.5, 1024, 512, fld, 1.75, 4.0, -9.0, 0, 'basic');
  G5.formula = dynBoard(5.0, 6.4, 1000, 1280, fld, 0, 3.7, -30, 0, 'basic'); G5.formFrame = grpAt(fld, 0, 0, 0); add(box(5.3, 6.7, 0.2), toon({ color: '#2b2f3a' }), 0, 3.7, -30.12, G5.formFrame); for (const s of [-1, 1]) add(box(0.25, 0.6, 0.25), toon({ color: '#2b2f3a' }), s * 2.0, 0.3, -30.12, G5.formFrame);
  // air-current streaks: two lanes (slow A, fast B), additive ribbons
  const [c, g] = cvs(256, 64); const gr2 = g.createLinearGradient(0, 0, 256, 0); gr2.addColorStop(0, 'rgba(255,255,255,0)'); gr2.addColorStop(0.75, 'rgba(255,255,255,.9)'); gr2.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr2; g.fillRect(0, 0, 256, 64);
  const vg = g.createLinearGradient(0, 0, 0, 64); g.globalCompositeOperation = 'destination-in'; vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(0.5, 'rgba(0,0,0,1)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, 256, 64);
  const st = P.tex(c); G5.streak = [];
  for (const [lane, n, col] of [[0, 26, '#8fd0ff'], [1, 70, '#ffd27a']]) { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: st, color: col, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide }), n);
    m.frustumCulled = false; m.userData.ndSkip = true; m.castShadow = false; fld.add(m); G5.streak.push({ m, lane, n }); }
  flagPole(fld, -4.6, -9, 4.5, '#8fd0ff', '#f4f2ec', 1.2, 0.7); flagPole(fld, 4.6, -9, 4.5, '#ffb040', '#f4f2ec', 1.2, 0.7);
  for (let k = 0; k < 10; k++) wtree(fld, (k % 2 ? 1 : -1) * (12 + (k * 7) % 14), -20 - k * 6, 1.3 + (k % 3) * 0.2);
}
const streakUpdate = (Wd, f) => { const t = f / 30, FS = Wd.fieldSpd || [0, 0];
  for (const S of G5.streak) { const v = S.lane ? 18 : 1.8, len = S.lane ? 3.2 : 1.2, x0 = S.lane ? 1.75 : -1.75, on = FS[S.lane];
    for (let i = 0; i < S.n; i++) { if (!on) { _m5.makeScale(0, 0, 0); S.m.setMatrixAt(i, _m5); continue; } const L = 20, z = 6 - ((h5(i + S.lane * 50) * L + v * t) % L), x = x0 + (h5(i + 3 + S.lane * 50) - 0.5) * 2.4, y = 0.3 + h5(i + 7 + S.lane * 50) * 2.3;
      _p5.set(x, y + 0.04 * Math.sin(t * 6 + i), z); _q5.setFromEuler(_e5.set(0, Math.PI / 2, 0)); _s5.set(len * on, (S.lane ? 0.09 : 0.07) * on, 1); _m5.compose(_p5, _q5, _s5); S.m.setMatrixAt(i, _m5); }
    S.m.instanceMatrix.needsUpdate = true; } };
const drawLab = (g, w, h, o) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(14,22,40,.88)'; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 40); g.fill(); g.strokeStyle = o.col; g.lineWidth = 12; g.stroke();
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 92px Arial Black, Arial'; g.fillText('SPEED ' + o.sp, w / 2, 150);
  g.fillStyle = o.col; g.font = '900 72px Arial Black, Arial'; g.fillText('PRESSURE ' + o.pr, w / 2, 290); const bw = w - 140; g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(70, 350, bw, 80); g.fillStyle = o.col; g.fillRect(70, 350, bw * o.bar, 80); };
const drawFormula = (g, w, h, o) => { g.fillStyle = '#0f1a30'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5ac8ff'; g.lineWidth = 14; g.strokeRect(14, 14, w - 28, h - 28);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 118px Arial Black, Arial'; g.fillText('PRESSURE', w / 2, 170); g.fillStyle = '#ffd27a'; g.fillText('∝ SPEED²', w / 2, 310);
  const X0 = 150, Y0 = 1130, XW = 760, YH = 680; g.strokeStyle = '#8aa0c0'; g.lineWidth = 6; g.beginPath(); g.moveTo(X0, Y0 - YH - 20); g.lineTo(X0, Y0); g.lineTo(X0 + XW + 20, Y0); g.stroke();
  g.fillStyle = '#8aa0c0'; g.font = '700 44px Arial'; g.fillText('wind speed →', X0 + XW / 2, Y0 + 70); g.save(); g.translate(X0 - 60, Y0 - YH / 2); g.rotate(-Math.PI / 2); g.fillText('pressure →', 0, 0); g.restore();
  const k = o.k; g.strokeStyle = '#ffd27a'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 60 * k; i++) { const u = i / 60, x = X0 + u * XW, y = Y0 - u * u * YH; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
  g.strokeStyle = '#8fd0ff'; g.lineWidth = 6; g.setLineDash([16, 14]); g.beginPath(); g.moveTo(X0, Y0); g.lineTo(X0 + XW * Math.min(1, k), Y0 - YH * 0.1 * Math.min(1, k)); g.stroke(); g.setLineDash([]);
  for (const [u, t] of [[0.3, '×3 → ×9'], [0.5, '×5 → ×25'], [1.0, '×10 → ×100']]) if (k >= u) { const x = X0 + u * XW, y = Y0 - u * u * YH; g.fillStyle = '#ffd27a'; g.beginPath(); g.arc(x, y, 16, 0, 7); g.fill();
    g.font = '900 52px Arial Black, Arial'; g.fillStyle = '#ffffff'; g.textAlign = u > 0.9 ? 'right' : 'left'; g.fillText(t, x + (u > 0.9 ? -30 : 26), y - 24); g.textAlign = 'center'; } };

// ================= HIGHWAY =================
const hwy = new THREE.Group(); hwy.position.set(...PL.HWY); world.add(hwy); G5.hwy = hwy;
{ const rd = add(new THREE.PlaneGeometry(15, 1400), toon({ map: texR(P2.asphalt(25), 2, 150), color: '#7e7e88' }), 0, 0.02, -500, hwy, { cast: false }); rd.rotation.x = -Math.PI / 2;
  const gr = add(new THREE.PlaneGeometry(1200, 1400), toon({ map: texR(P.grass(6), 300, 350), color: '#b8b868' }), 0, 0, -500, hwy, { cast: false }); gr.rotation.x = -Math.PI / 2;
  for (const x of [-0.12, 0.12]) { const l = add(new THREE.PlaneGeometry(0.12, 1400), toon({ color: '#f2c84a' }), x, 0.03, -500, hwy, { cast: false }); l.rotation.x = -Math.PI / 2; }
  for (const x of [-7.2, 7.2]) { const l = add(new THREE.PlaneGeometry(0.15, 1400), toon({ color: '#f4f2ec' }), x, 0.03, -500, hwy, { cast: false }); l.rotation.x = -Math.PI / 2; }
  for (let z = 150; z > -1150; z -= 12) for (const x of [-3.6, 3.6]) { const d = add(new THREE.PlaneGeometry(0.14, 4), toon({ color: '#f4f2ec' }), x, 0.03, z, hwy, { cast: false }); d.rotation.x = -Math.PI / 2; }
  const gm = toon({ color: '#c0c6ce', metalness: 0.5, roughness: 0.4 }); for (const x of [-8.6, 8.6]) { add(box(0.08, 0.32, 1400), gm, x, 0.6, -500, hwy); for (let z = 150; z > -1150; z -= 4) add(box(0.12, 0.7, 0.12), toon({ color: '#8a8a92' }), x + Math.sign(x) * 0.1, 0.35, z, hwy); }
  for (let z = 120; z > -1100; z -= 30) for (const s of [-1, 1]) { const x = s * (16 + ((z * 7) % 11)); if ((z / 30) % 3 === 0) pine(hwy, x, z, 1.3); else wtree(hwy, x, z, 1.2 + ((z * 3) % 5) * 0.08); }
  // wind turbines on the horizon (blades spin fast)
  G5.turb = []; for (let k = 0; k < 7; k++) { const x = -160 + k * 55, z = -380 - (k % 3) * 60, g = grpAt(hwy, x, 0, z); add(cyl(0.9, 1.6, 60, 12), toon({ color: '#f2f4f6' }), 0, 30, 0, g);
    const hub = grpAt(g, 0, 60, 2); add(box(2.2, 2.2, 5), toon({ color: '#f2f4f6' }), 0, 0, -1, hub); for (let b = 0; b < 3; b++) { const bl = add(box(1.0, 26, 0.3), toon({ color: '#f4f6f8' }), 0, 13, 1.6, grpAt(hub, 0, 0, 0, 0)); bl.parent.rotation.z = b * 2.094; } G5.turb.push(hub); }
  // electronic warning gantry
  { const g = grpAt(hwy, 0, 0, -70); for (const s of [-1, 1]) add(box(0.4, 7.2, 0.4), toon({ color: '#8a929c' }), s * 9.2, 3.6, 0, g); add(box(18.8, 0.5, 0.5), toon({ color: '#8a929c' }), 0, 7.0, 0, g);
    const b = add(new THREE.PlaneGeometry(7.6, 2.0), new THREE.MeshBasicMaterial({ map: P.tex((() => { const [c, cg] = cvs(1520, 400); cg.fillStyle = '#0c0c10'; cg.fillRect(0, 0, 1520, 400); cg.fillStyle = '#ffb020'; cg.textAlign = 'center'; cg.font = '900 150px Arial Black, Arial'; cg.fillText('HIGH WINDS', 760, 170); cg.font = '900 120px Arial Black, Arial'; cg.fillText('SLOW DOWN', 760, 330); return c; })()), toneMapped: false }), 3.4, 6.0, 0.28, g, { cast: false });
    add(box(7.9, 2.3, 0.4), toon({ color: '#2b2f3a' }), 3.4, 6.0, 0.05, g); }
  // little red car (Milo drives) + steering wheel; delivery truck
  const car = carMesh('#d8402a', hwy, 0.15); G5.car = car; const sw = add(new THREE.TorusGeometry(0.19, 0.03, 8, 20), toon({ color: '#1e1f24' }), 0.38, 1.12, 0.32, car); sw.rotation.set(-0.5, 0, 0);
  const tk = grpAt(hwy, 3.6, 0, -40); G5.truck = tk; const tb = grpAt(tk, 0, 0, 0); G5.truckBody = tb;
  const trailerT = textT([['BIG HAUL', 300], ['DELIVERY CO.', 150]], { bg: '#f4f2ec', fg: '#d8402a', border: false, w: 2048, h: 600 });
  const trM = toon({ map: texR(trailerT, 1, 1) }), wM = toon({ color: '#f4f2ec' }); add(box(2.6, 3.0, 11), [trM, trM, wM, wM, wM, wM], 0, 2.35, -2.5, tb);
  add(box(2.5, 2.4, 2.6), toon({ color: '#2e5ea8', roughness: 0.4, metalness: 0.2 }), 0, 1.75, 4.6, tb); markGlass(add(box(2.3, 0.9, 0.06), glassM('#9ab8d0', 0.4), 0, 2.4, 5.92, tb, { cast: false })); add(box(2.6, 0.5, 0.3), toon({ color: '#c0c6ce', metalness: 0.5 }), 0, 0.75, 5.95, tb);
  for (const z of [5, 3.6, -5.5, -6.8]) for (const s of [-1, 1]) { const w = add(cyl(0.5, 0.5, 0.35, 16), toon({ color: '#1e1f24' }), s * 1.15, 0.5, z, tb); w.rotation.z = Math.PI / 2; }
  for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.15, 12), new THREE.MeshBasicMaterial({ color: '#fff6dc' }), s * 0.9, 1.0, 6.11, tb, { cast: false });
}

// ================= CITY SQUARE: market stalls, shop row with shutters, mall with window + interior, glass office tower =================
const sq = new THREE.Group(); sq.position.set(...PL.SQ); world.add(sq); G5.sq = sq;
{ const pv = add(new THREE.PlaneGeometry(400, 400), toon({ map: texR(P2.pavement(22), 80, 80), color: '#d8d0c8' }), 0, 0, 0, sq, { cast: false }); pv.rotation.x = -Math.PI / 2;
  // shop row (west, facades face +x) with rolling shutters
  G5.shutters = []; const SH = [['BAKERY', '#2e7ed0'], ['FLOWERS', '#e86a9a'], ['BOOKS', '#3a9a5a'], ['CAFE', '#c8302a'], ['PHONES', '#8a5ad0']];
  SH.forEach(([nm, col], i) => { const z = 14 - i * 7, g = grpAt(sq, -16, 0, z); add(box(6, 9, 6.8), toon({ map: texR(P.plaster(8 + i, 30), 2, 3), color: WALLS[i % WALLS.length] }), -3, 4.5, 0, g);
    add(new THREE.PlaneGeometry(5.6, 3.2), toon({ color: '#3a4a5a', roughness: 0.2 }), 0.01, 1.7, 0, g, { cast: false }).rotation.y = Math.PI / 2;
    const sg = add(new THREE.PlaneGeometry(5.4, 0.9), stdT(textT([[nm, 150]], { bg: col, fg: '#ffffff', border: false, w: 1024, h: 180 })), 0.03, 3.8, 0, g, { cast: false }); sg.rotation.y = Math.PI / 2;
    const aw = add(box(1.4, 0.1, 5.8), toon({ color: col }), 0.7, 3.25, 0, g); aw.rotation.z = -0.3;
    for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) { add(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshStandardMaterial({ color: '#4a6a8a', roughness: 0.15, metalness: 0.5 }), 0.02, 5.4 + k * 2.2, -2 + j * 2, g, { cast: false }).rotation.y = Math.PI / 2; }
    const shM = toon({ map: texR((() => { const [c, cg] = cvs(256, 256); cg.fillStyle = '#b8bec6'; cg.fillRect(0, 0, 256, 256); for (let k = 0; k < 16; k++) { cg.fillStyle = 'rgba(0,0,0,.25)'; cg.fillRect(0, k * 16, 256, 3); cg.fillStyle = 'rgba(255,255,255,.35)'; cg.fillRect(0, k * 16 + 4, 256, 2); } return c; })(), 3, 2), metalness: 0.4, roughness: 0.5 });
    const sh = grpAt(g, 0.08, 3.3, 0); const shp = add(new THREE.PlaneGeometry(5.6, 3.2), shM, 0, -1.6, 0, sh, { cast: false }); shp.rotation.y = Math.PI / 2; sh.userData.p = shp; G5.shutters.push(sh); });
  // mall (north, facade faces +z at z=-14) with a big window (opening) and interior room behind it
  { const mw = toon({ map: texR(P.plaster(61, 30), 4, 3), color: '#e8e0d4' }), fz = -14; const g = grpAt(sq, 4, 0, fz);
    // facade pieces around a window opening x in [-7,-1], y in [1.0,4.2]; entrance doors x in [2,7]
    add(box(26, 9.6, 0.5), mw, 0, 9.6 + 4.8 - 0.01 + 0.0, -0.25, g); add(box(26, 1.0, 0.5), mw, 0, 0.5, -0.25, g);
    add(box(6, 3.2, 0.5), mw, -10, 2.6, -0.25, g); add(box(3, 3.2, 0.5), mw, 0.5, 2.6, -0.25, g); add(box(4.0, 3.2, 0.5), mw, 11, 2.6, -0.25, g); add(box(26, 5.4, 0.5), mw, 0, 4.2 + 2.7, -0.25, g);
    add(box(6.2, 0.14, 0.62), toon({ color: '#8a929c' }), -4, 1.0, -0.2, g); add(box(6.2, 0.14, 0.62), toon({ color: '#8a929c' }), -4, 4.2, -0.2, g); for (const x of [-7, -4, -1]) add(box(0.14, 3.2, 0.62), toon({ color: '#8a929c' }), x, 2.6, -0.2, g);
    G5.mallGlass = markGlass(add(new THREE.PlaneGeometry(6, 3.2), glassM('#cfe4f4', 0.12), -4, 2.6, -0.1, g, { cast: false }));
    const ent = add(new THREE.PlaneGeometry(7, 3.2), toon({ color: '#2a3442', roughness: 0.2, metalness: 0.4 }), 5.5, 2.6, 0.02, g, { cast: false });
    for (const x of [2.5, 4.3, 6.1, 7.9]) add(box(0.1, 3.2, 0.1), toon({ color: '#c0c6ce', metalness: 0.5 }), x, 2.6, 0.06, g);
    const sg = add(new THREE.PlaneGeometry(9, 1.6), stdT(textT([['CITY MALL', 170]], { bg: '#1e2a4a', fg: '#ffd27a', border: false, w: 1600, h: 280 })), 5.5, 5.6, 0.03, g, { cast: false });
    // interior behind the window
    const fl = add(new THREE.PlaneGeometry(14, 8), toon({ map: texR(P.planks(31), 6, 4), color: '#c89a6a' }), -4, 0.02, -4.4, g, { cast: false }); fl.rotation.x = -Math.PI / 2;
    add(box(14, 4.6, 0.2), toon({ color: '#e8dccc' }), -4, 2.3, -8.4, g); add(box(0.2, 4.6, 8), toon({ color: '#e8dccc' }), -11, 2.3, -4.4, g); add(box(0.2, 4.6, 8), toon({ color: '#e8dccc' }), 3, 2.3, -4.4, g);
    add(box(14, 0.2, 8), toon({ color: '#f4f2ee', emissive: '#2a2620' }), -4, 4.7, -4.4, g);
    for (let k = 0; k < 3; k++) { add(box(3.0, 0.08, 0.6), toon({ color: '#8a6a4a' }), -8 + k * 4, 1.4, -8.0, g); add(box(3.0, 0.08, 0.6), toon({ color: '#8a6a4a' }), -8 + k * 4, 2.3, -8.0, g);
      for (let j = 0; j < 6; j++) add(box(0.35, 0.5, 0.35), toon({ color: ['#e8402a', '#2e5ea8', '#f2c84a', '#3a9a5a'][(j + k) % 4] }), -9.2 + k * 4 + j * 0.48, 1.7, -8.0, g); }
    glowAt(-4, 4.3, -4, g, 1.2); }
  // glass office tower (east), facade faces -x at x=18; featured pane grid near ground for the close-up
  { const tx = 26, g = grpAt(sq, tx, 0, -2); const skyRefl = (() => { const [c, cg] = cvs(512, 1024); const gr = cg.createLinearGradient(0, 0, 0, 1024); gr.addColorStop(0, '#5a6a88'); gr.addColorStop(0.6, '#8a9ab8'); gr.addColorStop(1, '#4a5468'); cg.fillStyle = gr; cg.fillRect(0, 0, 512, 1024);
      for (let k = 0; k < 30; k++) { cg.fillStyle = `rgba(255,255,255,${0.04 + Math.random() * 0.06})`; cg.beginPath(); cg.ellipse(Math.random() * 512, Math.random() * 700, 80 + Math.random() * 120, 14, -0.2, 0, 7); cg.fill(); }
      cg.strokeStyle = '#2b2f3a'; cg.lineWidth = 8; for (let k = 0; k <= 4; k++) { cg.beginPath(); cg.moveTo(k * 128, 0); cg.lineTo(k * 128, 1024); cg.stroke(); } for (let k = 0; k <= 8; k++) { cg.beginPath(); cg.moveTo(0, k * 128); cg.lineTo(512, k * 128); cg.stroke(); } return c; })();
    const gm = toon({ map: texR(skyRefl, 4, 8), roughness: 0.2, metalness: 0.3, color: '#d8e4f0' }); add(box(16, 70, 16), [toon({ color: '#3a4250' }), gm, toon({ color: '#8a929c' }), toon({ color: '#3a4250' }), gm, gm], 0, 35, 0, g);
    // featured panes on the -x face around y 3..12, z -6..6 (each 2 x 2.2 m)
    const paneT = (() => { const [c, cg] = cvs(256, 256); const gr = cg.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#d0def0'); gr.addColorStop(0.5, '#a4b8d2'); gr.addColorStop(1, '#c0d0e6'); cg.fillStyle = gr; cg.fillRect(0, 0, 256, 256);
      cg.fillStyle = 'rgba(255,255,255,.25)'; cg.beginPath(); cg.moveTo(30, 0); cg.lineTo(90, 0); cg.lineTo(0, 120); cg.lineTo(0, 60); cg.fill(); return c; })();
    const crackT = (() => { const [c, cg] = cvs(256, 256); cg.clearRect(0, 0, 256, 256); const r = P.rng(4), segs = [];
      for (let k = 0; k < 14; k++) { const pts = [[128, 118]]; let x = 128, y = 118; const a = k * 0.45 + r() * 0.3; for (let j = 0; j < 6; j++) { x += Math.cos(a + (r() - 0.5) * 0.6) * 26; y += Math.sin(a + (r() - 0.5) * 0.6) * 26; pts.push([x, y]); } segs.push(pts); }
      for (const [col, lw] of [['rgba(20,28,40,.85)', 7], ['rgba(255,255,255,.98)', 3]]) { cg.strokeStyle = col; cg.lineWidth = lw; for (const pts of segs) { cg.beginPath(); pts.forEach(([x, y], i) => i ? cg.lineTo(x, y) : cg.moveTo(x, y)); cg.stroke(); } for (let k = 1; k < 4; k++) { cg.beginPath(); cg.arc(128, 118, k * 28, 0, 7); cg.stroke(); } } return c; })();
    G5.panes = []; const frameM = toon({ color: '#2b2f3a' });
    for (let iy = 0; iy < 5; iy++) for (let iz = 0; iz < 6; iz++) { const y = 2.2 + iy * 2.3, z = -5.5 + iz * 2.1, pg = grpAt(g, -8.02, y, z);
      const pm = add(new THREE.PlaneGeometry(2.0, 2.2), toon({ map: P.tex(paneT), roughness: 0.5, metalness: 0, emissive: '#3a4a60', side: THREE.DoubleSide }), 0, 0, 0, pg, { cast: false }); pm.rotation.y = -Math.PI / 2;
      pg.userData.p0 = pg.position.clone(); G5.panes.push(pg);
      add(box(0.12, 0.1, 2.1), frameM, -8.05, y - 1.15, z, g); add(box(0.12, 2.3, 0.1), frameM, -8.05, y, z - 1.05, g); }
    const fp = G5.panes[2 * 6 + 2]; G5.crackPane = fp; const cr = add(new THREE.PlaneGeometry(2.0, 2.2), new THREE.MeshBasicMaterial({ map: P.tex(crackT), transparent: true, depthWrite: false, side: THREE.DoubleSide }), -0.01, 0, 0, fp, { cast: false }); cr.rotation.y = -Math.PI / 2; cr.userData.ndSkip = true; G5.crack = cr;
    G5.paneHole = add(new THREE.PlaneGeometry(2.0, 2.2), toon({ color: '#1a1e26' }), -8.0, fp.position.y, fp.position.z, g, { cast: false }); G5.paneHole.rotation.y = -Math.PI / 2; G5.paneHole.visible = false; }
  // background towers ring
  { const r = P.rng(9); for (let k = 0; k < 26; k++) { const a = -0.3 + k * 0.24, d = 70 + r() * 60, h = 30 + r() * 60, x = Math.cos(a) * d, z = -Math.abs(Math.sin(a)) * d - 30;
    const m = add(box(12, h, 12), toon({ map: P.tex(facadeT(140 + k, ['#c8ccd8', '#b8c0cc', '#d8d0c4'][k % 3], '#6a7c98', Math.round(h / 4), 3, false)) }), x, h / 2, z, sq); } }
  // market stalls (centre), striped canopies tear off; planter trees
  G5.stalls = []; const stripes = (c1, c2) => { const [c, cg] = cvs(256, 256); for (let k = 0; k < 8; k++) { cg.fillStyle = k % 2 ? c1 : c2; cg.fillRect(k * 32, 0, 32, 256); } return c; };
  const SC = [['#e8402a', '#f4f2ec'], ['#2e7ed0', '#f4f2ec'], ['#3a9a5a', '#f2c84a'], ['#f2c84a', '#f4f2ec'], ['#8a5ad0', '#f4f2ec'], ['#e86a9a', '#f4f2ec']];
  SC.forEach(([a, b], i) => { const x = -6 + (i % 3) * 6.5, z = 6 - Math.floor(i / 3) * 7, g = grpAt(sq, x, 0, z); const wood = toon({ color: '#8a6a4a' });
    const tab = grpAt(g, 0, 0, 0); add(box(2.6, 0.08, 1.2), wood, 0, 0.9, 0.3, tab); for (const [px, pz] of [[-1.2, -0.2], [1.2, -0.2], [-1.2, 0.8], [1.2, 0.8]]) add(box(0.06, 0.9, 0.06), wood, px, 0.45, pz, tab);
    for (let j = 0; j < 5; j++) add(new THREE.SphereGeometry(0.11, 10, 8), toon({ color: ['#e8402a', '#f2a03a', '#8ac04a', '#f2d24a', '#c84a8a'][(i + j) % 5] }), -0.9 + j * 0.45, 1.05, 0.3, tab);
    const poles = []; for (const [px, pz] of [[-1.4, -0.4], [1.4, -0.4], [-1.4, 1.0], [1.4, 1.0]]) { const pg = grpAt(g, px, 0, pz); add(cyl(0.035, 0.035, 2.4, 6), toon({ color: '#c0c6ce', metalness: 0.5 }), 0, 1.2, 0, pg); poles.push(pg); }
    const cg_ = grpAt(g, 0, 2.4, 0.3); const geo = new THREE.PlaneGeometry(3.1, 1.8, 10, 6); geo.rotateX(-Math.PI / 2); const can = add(geo, toon({ map: P.tex(stripes(a, b)), side: THREE.DoubleSide }), 0, 0, 0, cg_); can.userData.p0 = geo.attributes.position.array.slice();
    G5.stalls.push({ g, tab, poles, cg: cg_, can, k: i }); });
  for (const [x, z] of [[-11, -6], [11, -6], [-11, 18], [12, 16]]) { add(box(1.6, 0.6, 1.6), toon({ color: '#b8b0a4' }), x, 0.3, z, sq); wtree(sq, x, z, 1.2); }
  flagPole(sq, 13, 4, 7, '#2e5ea8', '#f2c84a'); flagPole(sq, -10, 22, 6, '#e8402a', '#f4f2ec');
}

// ================= AIRPORT =================
const air = new THREE.Group(); air.position.set(...PL.AIR); world.add(air); G5.air = air;
{ const tar = add(new THREE.PlaneGeometry(800, 800), toon({ map: texR(P2.pavement(27), 120, 120), color: '#a8a8ae' }), 0, 0, 100, air, { cast: false }); tar.rotation.x = -Math.PI / 2;
  const rw = add(new THREE.PlaneGeometry(800, 45), toon({ map: texR(P2.asphalt(26), 80, 4), color: '#6a6a72' }), 0, 0.02, 140, air, { cast: false }); rw.rotation.x = -Math.PI / 2;
  for (let x = -380; x < 380; x += 30) { const d = add(new THREE.PlaneGeometry(14, 0.9), toon({ color: '#f4f2ec' }), x, 0.03, 140, air, { cast: false }); d.rotation.x = -Math.PI / 2; }
  for (let k = 0; k < 4; k++) { const l = add(new THREE.PlaneGeometry(0.4, 50), toon({ color: '#f2c84a' }), -45 + k * 30, 0.025, 40, air, { cast: false }); l.rotation.x = -Math.PI / 2; }
  const far = add(new THREE.PlaneGeometry(1400, 600), toon({ map: texR(P.grass(6), 300, 120), color: '#8aa060' }), 0, -0.05, 500, air, { cast: false }); far.rotation.x = -Math.PI / 2;
  // terminal: glass wall at z=0 facing +z, interior z<0
  const tg = grpAt(air, 0, 0, 0); const roofM = toon({ color: '#d8dce2', metalness: 0.3, roughness: 0.4 });
  add(box(110, 0.6, 26), roofM, 0, 9.3, -12, tg); add(box(110, 9, 0.4), toon({ color: '#c8ccd4' }), 0, 4.5, -25, tg);
  const fl = add(new THREE.PlaneGeometry(110, 26), toon({ color: '#d8d4cc', roughness: 0.25, metalness: 0.1 }), 0, 0.03, -12, tg, { cast: false }); fl.rotation.x = -Math.PI / 2;
  G5.termGlass = markGlass(add(new THREE.PlaneGeometry(110, 9), glassM('#b8d4ec', 0.16), 0, 4.5, 0, tg, { cast: false }));
  for (let x = -54; x <= 54; x += 4) add(box(0.18, 9, 0.18), toon({ color: '#4a5260', metalness: 0.5 }), x, 4.5, 0.05, tg); add(box(110, 0.2, 0.25), toon({ color: '#4a5260' }), 0, 3.0, 0.05, tg);
  for (let x = -40; x <= 40; x += 10) add(cyl(0.35, 0.35, 9, 14), toon({ color: '#eef0f2' }), x, 4.5, -10, tg);
  for (let k = 0; k < 8; k++) { const x = -18 + (k % 4) * 6, z = -6 - Math.floor(k / 4) * 3, s = grpAt(tg, x, 0, z); add(box(4.6, 0.12, 0.6), toon({ color: '#2b2f3a' }), 0, 0.48, 0, s); add(box(4.6, 0.6, 0.1), toon({ color: '#2b2f3a' }), 0, 0.8, -0.28, s); for (const sx of [-2.1, 2.1]) add(box(0.08, 0.48, 0.5), toon({ color: '#8a929c' }), sx, 0.24, 0, s); }
  for (const x of [-30, 25]) glowAt(x, 8.6, -8, tg, 2.0);
  G5.board = dynBoard(7.2, 3.6, 1536, 768, tg, -6, 5.4, -16, 0, 'basic'); add(box(7.5, 3.9, 0.3), toon({ color: '#1e1f24' }), -6, 5.4, -16.2, tg);
  // jet bridges + planes at gates (nose toward terminal)
  const plane = (x, z, liv) => { const g = grpAt(air, x, 0, z); const wM = toon({ color: '#f4f6f8', roughness: 0.35, metalness: 0.15 }), lM = toon({ color: liv });
    const fus = add(cyl(1.9, 1.9, 30, 24), wM, 0, 3.4, 4, g); fus.rotation.x = Math.PI / 2; const nose = add(new THREE.SphereGeometry(1.9, 24, 14), wM, 0, 3.4, -11, g); nose.scale.z = 1.6;
    const tail = add(cyl(1.9, 0.5, 9, 24), wM, 0, 3.9, 23.5, g); tail.rotation.x = Math.PI / 2;
    const st = add(box(3.82, 0.5, 30), lM, 0, 2.9, 4, g); const fin = add(box(0.35, 6, 4.5), lM, 0, 7.6, 25, g); fin.rotation.x = -0.45;
    for (const s of [-1, 1]) { const w = add(box(15, 0.35, 4.2), wM, s * 8.5, 2.5, 6, g); w.rotation.y = s * 0.3; const e = add(cyl(0.9, 0.8, 3.2, 16), toon({ color: '#c0c6ce', metalness: 0.4 }), s * 6, 1.6, 4.5, g); e.rotation.x = Math.PI / 2;
      const ts = add(box(5.5, 0.25, 2.2), wM, s * 3.0, 4.6, 26, g); ts.rotation.y = s * 0.25; }
    for (let k = 0; k < 20; k++) for (const s of [-1, 1]) add(new THREE.CircleGeometry(0.16, 10), toon({ color: '#2b3442' }), s * 1.91, 3.9, -7 + k * 1.3, g, { cast: false }).rotation.y = s * Math.PI / 2;
    for (const [px, pz] of [[0, -9], [-3, 7], [3, 7]]) { add(cyl(0.12, 0.12, 1.6, 8), toon({ color: '#8a929c' }), px, 0.9, pz, g); const w = add(cyl(0.45, 0.45, 0.4, 14), toon({ color: '#1e1f24' }), px, 0.45, pz, g); w.rotation.z = Math.PI / 2; }
    const jb = add(box(3.2, 3.2, 12), toon({ color: '#c8ccd4' }), x - 4.5, 3.8, z - 16, air); return g; };
  plane(-28, 26, '#2e5ea8'); plane(4, 26, '#d8402a'); plane(36, 26, '#3a9a5a');
  // windsock
  { const g = grpAt(air, 22, 0, 62); add(cyl(0.08, 0.1, 7, 8), toon({ color: '#f4f2ec' }), 0, 3.5, 0, g); const sk = grpAt(g, 0, 6.8, 0); G5.sock = sk;
    const [c, cg] = cvs(256, 64); for (let k = 0; k < 5; k++) { cg.fillStyle = k % 2 ? '#f4f2ec' : '#f27a20'; cg.fillRect(k * 51.2, 0, 51.2, 64); } const sg = new THREE.CylinderGeometry(0.25, 0.45, 3.2, 16, 6, true); sg.rotateZ(Math.PI / 2); sg.translate(1.6, 0, 0);
    add(sg, toon({ map: P.tex(c), side: THREE.DoubleSide }), 0, 0, 0, sk); }
  // control tower
  { const g = grpAt(air, -70, 0, -40); add(cyl(2.2, 3, 34, 16), toon({ color: '#e8e4dc' }), 0, 17, 0, g); add(cyl(5, 4, 4, 16), toon({ color: '#3a4a5a', roughness: 0.2, metalness: 0.5 }), 0, 36, 0, g); add(cyl(5.4, 5.4, 0.8, 16), toon({ color: '#d8dce2' }), 0, 38.4, 0, g); }
}
const drawBoard = (g, w, h, o) => { g.fillStyle = '#0c1018'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e2a40'; g.fillRect(0, 0, w, 130); g.fillStyle = '#ffd27a'; g.font = '900 80px Arial Black, Arial'; g.textAlign = 'left'; g.fillText('DEPARTURES', 40, 95);
  g.fillStyle = '#8aa0c0'; g.font = '700 40px Arial'; g.fillText('TIME     DESTINATION              STATUS', 40, 190);
  const R = [['09:10', 'LISBON'], ['09:25', 'TOKYO'], ['09:40', 'NEW YORK'], ['10:05', 'CAIRO'], ['10:20', 'SYDNEY'], ['10:45', 'OSLO']];
  R.forEach(([tm, ds], i) => { const y = 270 + i * 82; g.fillStyle = i % 2 ? '#121a28' : '#0f1520'; g.fillRect(20, y - 58, w - 40, 76); g.fillStyle = '#f4f2ec'; g.font = '900 52px Arial Black, Arial'; g.fillText(tm, 40, y); g.fillText(ds, 300, y);
    const c = i < o.n; g.fillStyle = c ? '#ff3a30' : '#5ad08a'; g.fillText(c ? 'CANCELLED' : 'ON TIME', 1050, y); }); };

// ================= LIVING ROOM =================
const liv = new THREE.Group(); liv.position.set(...PL.LIV); world.add(liv); G5.liv = liv;
{ const wallM = toon({ map: texR(P.plaster(71, 22), 3, 2), color: '#e8d8c0' }), trim = toon({ color: '#f6f2ea' });
  const fl = add(new THREE.PlaneGeometry(8, 8), toon({ map: texR(P.planks(31), 4, 4), color: '#b88a5a' }), 0, 0, 0, liv, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(8, 0.15, 8), toon({ color: '#f8f6f2', emissive: '#2a2620' }), 0, 2.95, 0, liv);
  // back wall z=-3 with a window opening x[-0.6,2.2] y[0.8,2.4]
  const bw = (x0, x1, y0, y1) => add(box(x1 - x0, y1 - y0, 0.2), wallM, (x0 + x1) / 2, (y0 + y1) / 2, -3.1, liv);
  bw(-4, -0.6, 0, 2.9); bw(2.2, 4, 0, 2.9); bw(-0.6, 2.2, 0, 0.8); bw(-0.6, 2.2, 2.4, 2.9);
  for (const [w, h, x, y] of [[3.0, 0.12, 0.8, 0.76], [3.0, 0.12, 0.8, 2.44], [0.12, 1.7, -0.62, 1.6], [0.12, 1.7, 2.22, 1.6], [0.07, 1.6, 0.8, 1.6]]) add(box(w, h, 0.28), trim, x, y, -3.05, liv);
  G5.livGlass = markGlass(add(new THREE.PlaneGeometry(2.8, 1.6), glassM('#dff0ff', 0.1), 0.8, 1.6, -3.02, liv, { cast: false }));
  add(box(0.2, 2.9, 8), wallM, -4, 1.45, 0, liv); add(box(0.2, 2.9, 8), wallM, 4, 1.45, 0, liv);
  // curtains (flutter), rug, couch, coffee table, lamp, frames, plant
  const cm = toon({ map: P.tex(fabricT('#3a6a8a', 5)), side: THREE.DoubleSide }); G5.curt = [-1.0, 2.6].map((x) => add(new THREE.PlaneGeometry(0.7, 2.2), cm, x, 1.45, -2.9, liv, { cast: false }));
  const rug = add(new THREE.PlaneGeometry(4.2, 2.8), toon({ map: P.tex((() => { const [c, cg] = cvs(512, 340); cg.fillStyle = '#b84a3a'; cg.fillRect(0, 0, 512, 340); cg.strokeStyle = '#f2d8a8'; cg.lineWidth = 14; cg.strokeRect(24, 24, 464, 292); cg.strokeStyle = '#2e4a6a'; cg.lineWidth = 8; cg.strokeRect(60, 60, 392, 220); return c; })()) }), 0.4, 0.01, 0.2, liv, { cast: false }); rug.rotation.x = -Math.PI / 2;
  const cg = grpAt(liv, 0.4, 0, -1.6); G5.couch = cg; const fab = toon({ color: '#3e5f9e', roughness: 1 }), fab2 = toon({ color: '#4a6cae', roughness: 1 });
  add(box(3.0, 0.45, 1.0), fab, 0, 0.22, 0, cg); add(box(3.0, 0.75, 0.25), fab, 0, 0.75, -0.42, cg); for (const s of [-1, 1]) add(box(0.28, 0.65, 1.0), fab, s * 1.5, 0.45, 0, cg);
  for (const s of [-1, 1]) add(box(1.3, 0.16, 0.8), fab2, s * 0.68, 0.53, 0.06, cg); add(box(0.5, 0.4, 0.14), toon({ color: '#e8c048' }), -1.05, 0.75, -0.24, cg).rotation.z = 0.2;
  const tb = grpAt(liv, -2.7, 0, 0.4); add(box(1.3, 0.06, 0.65), toon({ color: '#6a4428' }), 0, 0.42, 0, tb); for (const [a, b] of [[-0.58, -0.27], [0.58, -0.27], [-0.58, 0.27], [0.58, 0.27]]) add(box(0.05, 0.4, 0.05), toon({ color: '#4a3020' }), a, 0.2, b, tb);
  add(cyl(0.07, 0.06, 0.12, 12), toon({ color: '#f4f2ec' }), 0.2, 0.51, 0.05, tb); G5.mug = tb;
  const lp = grpAt(liv, -1.9, 0, -1.8); add(box(0.5, 0.55, 0.5), toon({ color: '#6a4428' }), 0, 0.27, 0, lp); const lh = grpAt(lp, 0, 1.9, 0); G5.lamp = lh; add(cyl(0.015, 0.015, 1.3, 6), toon({ color: '#c8a048', metalness: 0.5 }), 0, -0.65, 0, lh);
  add(new THREE.ConeGeometry(0.3, 0.35, 16, 1, true), toon({ color: '#f2e2c0', emissive: '#6a5030', side: THREE.DoubleSide }), 0, -0.1, 0, lh); glowAt(0, -0.25, 0, lh, 0.9);
  G5.frames = []; for (const [x, y, w, h, c] of [[-2.6, 1.8, 0.7, 0.55, '#5a8ac8'], [-3.85, 1.7, 0.05, 0.6, '#c86a3a']]) { const fr = add(box(w, h, 0.05), toon({ color: '#3a2a20' }), x, y, -2.98, liv); G5.frames.push(fr); add(new THREE.PlaneGeometry(w - 0.1, h - 0.1), toon({ color: c }), 0, 0, 0.03, fr, { cast: false }); }
  const pl = grpAt(liv, 3.2, 0, -2.4); add(cyl(0.22, 0.18, 0.45, 12), toon({ color: '#c86a3a' }), 0, 0.22, 0, pl); for (let k = 0; k < 6; k++) { const l = add(new THREE.SphereGeometry(0.22, 8, 6), toon({ color: '#4f8a3a' }), Math.cos(k) * 0.18, 0.6 + (k % 3) * 0.12, Math.sin(k) * 0.18, pl); l.scale.y = 1.4; }
  // outside the window: lawn, fence, trees, neighbour house (bending trees + debris)
  const og = grpAt(liv, 0, 0, -3.2); const ln = add(new THREE.PlaneGeometry(80, 60), toon({ map: texR(P.grass(6), 30, 20), color: '#9cc068' }), 0, -0.05, -30, og, { cast: false }); ln.rotation.x = -Math.PI / 2;
  const fn = add(woodFence(30), FENCEB, -15, 0, -9, og); for (const [x, z, s] of [[-2.5, -6, 1.2], [3.5, -7, 1.35], [0.5, -14, 1.5], [7, -12, 1.3], [-6, -11, 1.3]]) wtree(og, x, z, s);
  house(og, 4, -24, -1, { seed: 9, hue: 200, sat: 20, lig: 70, door: '#c8302a', garage: false, tree: false, porch: false }).rotation.y = 0;
}

// ---------- bicycle (lives in the jump CITY street) ----------
{ const g = grpAt(world, 0, 0, 0); G5.bike = g; g.visible = false; const fm = toon({ color: '#2e7ed0', metalness: 0.4, roughness: 0.4 }), dk = toon({ color: '#1e1f24' }), ch = toon({ color: '#c0c6ce', metalness: 0.6, roughness: 0.3 });
  G5.wheels = [-0.55, 0.55].map((z) => { const w = grpAt(g, 0, 0.36, z); add(new THREE.TorusGeometry(0.34, 0.035, 8, 28), dk, 0, 0, 0, w).rotation.y = Math.PI / 2;
    for (let k = 0; k < 8; k++) { const sp = add(cyl(0.006, 0.006, 0.66, 4), ch, 0, 0, 0, w); sp.rotation.x = k * Math.PI / 8; } add(cyl(0.04, 0.04, 0.1, 10), ch, 0, 0, 0, w).rotation.z = Math.PI / 2; return w; });
  const bar = (a, b, r = 0.025, m = fm) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), L = A.distanceTo(B), c = add(cyl(r, r, L, 8), m, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, g); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize()); };
  bar([0, 0.36, 0.55], [0, 0.95, 0.42]); bar([0, 0.95, 0.42], [0, 0.9, -0.15]); bar([0, 0.9, -0.15], [0, 0.4, 0.0]); bar([0, 0.4, 0.0], [0, 0.95, 0.42]); bar([0, 0.4, 0.0], [0, 0.36, -0.55]); bar([0, 0.9, -0.15], [0, 0.36, -0.55]);
  bar([-0.28, 1.08, 0.45], [0.28, 1.08, 0.45], 0.02, dk); bar([0, 0.95, 0.42], [0, 1.08, 0.45], 0.022, ch); add(box(0.14, 0.05, 0.26), dk, 0, 0.98, -0.18, g);
  const cr = grpAt(g, 0, 0.4, 0); G5.crank = cr; add(cyl(0.012, 0.012, 0.34, 6), ch, 0, 0, 0, cr); for (const s of [-1, 1]) add(box(0.1, 0.025, 0.05), dk, s * 0.05, s * 0.17, 0, cr); }
// ---------- per-frame wind state ----------
window.__ws5 = (Wd, f, L) => { const t = f / 30, wd = Wd.windDir || [0, 0, 1];
  bendTrees(Wd, f); debrisUpdate(Wd, f); streakUpdate(Wd, f);
  for (const c of clouds) { const o = c.userData.off; const sp = (Wd.cloudSpd ?? 0) * f; c.position.x += wd[0] * sp; c.position.z += wd[2] * sp; c.material.color.set(Wd.cloudCol || '#f2f4fa'); }
  // suburb props
  const lb = Wd.limb ?? 0; G5.limb.rotation.z = lb < 0.3 ? -0.08 * (lb / 0.3) + 0.03 * Math.sin(f * 1.3) * (lb > 0) : lb < 1 ? -0.08 - 0.62 * E5.bounce(clamp5((lb - 0.3) / 0.7)) : -0.7; G5.snap.visible = lb > 0.3;
  G5.limb.position.x = -7.3 + (lb > 0.3 ? 0.2 : 0);
  const dr = Wd.door ?? 1.4; G5.door.rotation.y = -dr;
  for (const pg of G5.panels) { const k = Wd.roof === undefined ? 0 : clamp5((Wd.roof - pg.userData.k * 0.08) / 0.6); const p0 = pg.userData.p0;
    if (Wd.after) { pg.visible = false; pg.userData.hole.visible = true; continue; } pg.visible = true; pg.userData.hole.visible = k > 0.15;
    const fl = k < 0.15 ? Math.sin(f * 2.2 + pg.userData.k) * 0.12 * (k / 0.15) : 0, fly = Math.max(0, k - 0.15) / 0.85;
    pg.position.set(p0.x + fly * 4, p0.y + fly * 6 + Math.sin(fly * 6) * 0.6, p0.z + wd[2] * (fly * fly * 30 + fly * 4));
    pg.rotation.set(fl + fly * (7 + pg.userData.k), fly * 4, -Math.atan2(2, 4.95) + fly * 5 + fl * 0.5); }
  G5.gutter.rotation.x = Wd.after ? 1.2 : -(Wd.gutter ?? 0) * 1.2 + (Wd.gutter > 0 ? 0.05 * Math.sin(f * 1.7) : 0);
  { const k = Wd.patio ?? 0; G5.patio.forEach((g, i) => { const kk = Wd.after ? 1 : clamp5(k * 1.3 - i * 0.15), p0 = g.userData.p0; g.visible = !Wd.after;
      g.position.set(p0.x - kk * 2.5 + Math.sin(kk * 7 + i) * 0.4, p0.y + Math.abs(Math.sin(kk * 9 + i)) * 1.2 * kk, p0.z + kk * kk * 26 * wd[2]); g.rotation.set(kk * (5 + i * 3), kk * 3, kk * (4 - i)); }); }
  { const k = Wd.tramp ?? 0, g = G5.tramp, p0 = g.userData.p0; if (Wd.after) { g.position.set(-15.4, 6.0, 9.0); g.rotation.set(0.32, 0, 0.42); } else { g.position.set(p0.x - k * (Wd.trampX ?? 3), p0.y + Math.sin(Math.min(1, k) * Math.PI * 0.6) * 9 * k, p0.z + (Wd.trampZ !== undefined ? k * Wd.trampZ : k * k * 34)); g.rotation.set(k * 4.4, k * 1.2, k * 2.2); } }
  { const k = Wd.bin; G5.rbin.visible = k !== undefined && !Wd.after; if (k !== undefined) { G5.rbin.position.set(1.4 + Math.sin(k * 3) * 0.6, 0, -30 + k * 46); G5.rbinBody.rotation.x = k * 46 / 0.34; G5.rbinBody.position.y = 0.34; } }
  G5.after.visible = !!Wd.after;
  // field
  G5.boards.forEach((b, i) => { const s = (Wd.fieldSpd || [0, 0])[i] || 0, p = Wd.boardP ? Wd.boardP[i] : 0; b.rotation.x = -(p * 1.25 + (s ? (i ? 0.06 : 0.02) * Math.sin(f * (i ? 2.4 : 0.9)) : 0)); });
  if (Wd.labs) { setBoard(G5.labA, JSON.stringify(Wd.labs[0]), (g, w, h) => drawLab(g, w, h, Wd.labs[0])); setBoard(G5.labB, JSON.stringify(Wd.labs[1]), (g, w, h) => drawLab(g, w, h, Wd.labs[1])); }
  G5.labA.mesh.visible = G5.labB.mesh.visible = !!Wd.labs;
  if (Wd.formula !== undefined) setBoard(G5.formula, 'f' + Wd.formula, (g, w, h) => drawFormula(g, w, h, { k: Wd.formula })); G5.formula.mesh.visible = G5.formFrame.visible = !!Wd.formulaOn;
  // highway
  for (const h of G5.turb) h.rotation.z = -f * 0.35;
  if (Wd.car) { const [x, z, yaw] = Wd.car; G5.car.position.set(x, 0, z); G5.car.rotation.set(0, Math.PI + yaw, 0); }
  if (Wd.truck) { const [x, z, roll] = Wd.truck; G5.truck.position.set(x, 0, z); G5.truck.rotation.y = Math.PI; G5.truckBody.rotation.z = roll; }
  // square
  const sh = Wd.shut ?? 0; G5.shutters.forEach((s, i) => { const k = clamp5(sh * 1.4 - i * 0.12); s.userData.p.scale.y = Math.max(0.01, k); s.userData.p.position.y = -1.6 * k; s.visible = k > 0.01; });
  G5.stalls.forEach((S) => { const k = clamp5((Wd.market ?? 0) * 1.4 - S.k * 0.07), pa = S.can.geometry.attributes.position, p0 = S.can.userData.p0;
    for (let i = 0; i < pa.count; i++) { const x = p0[i * 3], z = p0[i * 3 + 2]; pa.setXYZ(i, x, p0[i * 3 + 1] + (0.12 + 0.3 * Math.min(1, k * 2)) * Math.sin(x * 2.2 - f * 0.9 + z * 3) * (z + 0.9) / 1.8 * Math.min(1, 0.2 + k * 3), z); } pa.needsUpdate = true; S.can.geometry.computeVertexNormals();
    const fly = clamp5((k - 0.35) / 0.65); S.cg.position.set(0 - fly * 3, 2.4 + fly * 6 + fly * fly * 4, 0.3 + fly * fly * 30 * wd[2]); S.cg.rotation.set(fly * 5, fly * 2, fly * 3);
    S.poles.forEach((p, j) => { p.visible = !Wd.noPoles; p.rotation.z = clamp5((k - 0.5) / 0.4) * (j % 2 ? 1.2 : 0.9); p.rotation.x = clamp5((k - 0.5) / 0.4) * 0.6; });
    S.tab.position.z = clamp5((k - 0.3) / 0.7) ** 2 * 5; S.tab.rotation.y = clamp5((k - 0.3) / 0.7) * 0.6 * (S.k % 2 ? 1 : -1); });
  { const v = Wd.panes ?? 0; G5.panes.forEach((p, i) => { const p0 = p.userData.p0; p.position.x = p0.x + v * 0.03 * Math.sin(f * 2.9 + i * 1.3); p.rotation.x = v * 0.015 * Math.sin(f * 3.3 + i); });
    const ck = Wd.crack ?? 0; G5.crack.visible = ck > 0; G5.crack.material.opacity = Math.min(1, ck * 3); const fp = G5.crackPane, p0 = fp.userData.p0, fl = clamp5((ck - 0.4) / 0.6); G5.paneHole.visible = fl > 0;
    if (fl > 0) { fp.position.set(p0.x - fl * 3 + fl * fl * 2, p0.y - fl * fl * 9 + fl * 1.5, p0.z + fl * fl * 24 * wd[2] + fl * 4); fp.rotation.set(fl * 4, fl * 3, fl * 2); } else fp.rotation.set(0, 0, 0); }
  G5.bike.visible = !!Wd.bike; if (Wd.bike) { const [x, z, wr, cr, yaw] = Wd.bike; G5.bike.position.set(x, 0, z); G5.bike.rotation.y = yaw || 0; G5.wheels.forEach((w) => { w.rotation.x = wr; }); G5.crank.rotation.x = cr; }
  // airport + room
  if (Wd.board !== undefined) setBoard(G5.board, 'b' + Wd.board, (g, w, h) => drawBoard(g, w, h, { n: Wd.board }));
  G5.sock.rotation.y = Math.atan2(-wd[2], wd[0]); G5.sock.rotation.z = -0.15 + 0.06 * Math.sin(f * 1.9); G5.sock.scale.set(1, 1 + 0.05 * Math.sin(f * 3), 1);
  const sk = Wd.shake || 0; G5.lamp.rotation.z = 0.12 * sk * Math.sin(f * 0.55) + 0.04 * Math.sin(f * 0.3); G5.lamp.rotation.x = 0.08 * sk * Math.sin(f * 0.41);
  G5.frames.forEach((fr, i) => { fr.rotation.z = sk * 0.06 * Math.sin(f * 1.7 + i); }); G5.curt.forEach((c, i) => { c.rotation.x = -0.15 * (Wd.wind || 0) * (1 + Math.sin(f * 0.7 + i)); });
};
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
// ================= AMAZON: rainforest set (JNG) -- giant trees, buttress roots, canopy ceiling with dappled light, ferns, big leaves, palms,
// lianas, mud, roots, fallen logs, shaking bushes, fireflies, glowing eyes, light shafts =================
const G8 = {}; window.G8 = G8;
{ const JNG = [145000, 0, 0]; const jg = grpAt(scene, JNG[0], JNG[1], JNG[2]); G8.root = jg;
  const R = P.rng(808); const rr = (a, b) => a + (b - a) * R();
  // ---------- painted textures ----------
  const tx = (c, rx_ = 1, ry_ = 1) => { const t = P.tex(c, 1, 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx_, ry_); t.anisotropy = 4; return t; };
  const frondC = (() => { const [c, g] = cvs(256, 512); g.lineCap = 'round';
    g.strokeStyle = '#3e6a1e'; g.lineWidth = 7; g.beginPath(); g.moveTo(128, 510); g.quadraticCurveTo(122, 250, 128, 8); g.stroke();
    for (let i = 0; i < 26; i++) { const y = 490 - i * 18.5, w = 116 * Math.sin(Math.PI * (0.12 + 0.86 * i / 26)) ** 0.8, sh = 0.82 + 0.18 * Math.sin(i * 1.7);
      for (const s of [-1, 1]) { g.fillStyle = `rgb(${Math.round(70 * sh)},${Math.round(128 * sh)},${Math.round(40 * sh)})`; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * w * 0.6, y - 22, 128 + s * w, y - 30); g.quadraticCurveTo(128 + s * w * 0.55, y - 2, 128, y + 9); g.fill(); } }
    return c; })();
  const leafC = (() => { const [c, g] = cvs(256, 512); const gr = g.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#2e6a22'); gr.addColorStop(0.5, '#4f9a32'); gr.addColorStop(1, '#2a5e1e');
    g.fillStyle = gr; g.beginPath(); g.moveTo(128, 508); g.bezierCurveTo(-10, 400, 0, 80, 128, 6); g.bezierCurveTo(256, 80, 266, 400, 128, 508); g.fill();
    g.strokeStyle = 'rgba(200,240,150,.55)'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 505); g.lineTo(128, 20); g.stroke(); g.lineWidth = 2.5;
    for (let i = 1; i < 11; i++) { const y = 480 - i * 42; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * 50, y - 26, 128 + s * 96 * Math.sin(Math.PI * (0.1 + 0.85 * i / 11)), y - 50); g.stroke(); } }
    return c; })();
  const palmC = (() => { const [c, g] = cvs(256, 512); g.strokeStyle = '#4a6a24'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 510); g.lineTo(128, 10); g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const y = 500 - i * 14.5, w = 120 * Math.sin(Math.PI * (0.08 + 0.9 * i / 34)); for (const s of [-1, 1]) { g.strokeStyle = i % 3 ? '#4e8a2a' : '#5e9c32'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * w * 0.5, y - 8, 128 + s * w, y + 26); g.stroke(); } }
    return c; })();
  const canopyC = (() => { const [c, g] = cvs(1024, 1024); const r = P.rng(31);
    for (let i = 0; i < 900; i++) { const x = r() * 1024, y = r() * 1024, s = 18 + r() * 46, sh = 0.55 + 0.45 * r(); g.fillStyle = `rgb(${Math.round(34 * sh)},${Math.round(70 * sh)},${Math.round(26 * sh)})`;
      for (const [dx, dy] of [[0, 0], [1024, 0], [-1024, 0], [0, 1024], [0, -1024]]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.6, r() * 3, 0, 7); g.fill(); } }
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 70; i++) { const x = r() * 1024, y = r() * 1024, s = 10 + r() * 34; g.beginPath(); g.ellipse(x, y, s, s * 0.8, r() * 3, 0, 7); g.fill(); }
    return c; })();
  const litterC = (() => { const [c, g] = cvs(512, 512); const r = P.rng(44); g.fillStyle = '#4a3a22'; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 1400; i++) { const x = r() * 512, y = r() * 512, s = 5 + r() * 13, k = r(); g.fillStyle = k < 0.45 ? `rgb(${110 + 50 * r() | 0},${74 + 30 * r() | 0},${34 + 14 * r() | 0})` : k < 0.75 ? `rgb(${70 + 30 * r() | 0},${56 + 20 * r() | 0},${30 | 0})` : `rgb(${54 + 30 * r() | 0},${86 + 40 * r() | 0},${34 + 10 * r() | 0})`;
      g.beginPath(); g.ellipse(x, y, s, s * 0.42, r() * 6.3, 0, 7); g.fill(); }
    return c; })();
  const mudC = (() => { const [c, g] = cvs(256, 256); const r = P.rng(55); g.fillStyle = '#3e2a18'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,62,36,.5)' : 'rgba(28,18,10,.5)'; g.beginPath(); g.ellipse(r() * 256, r() * 256, 4 + r() * 18, 3 + r() * 8, r() * 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(190,200,190,.25)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(r() * 256, r() * 256, 6 + r() * 14, 2 + r() * 3, 0, 0, 7); g.fill(); } return c; })();
  const barkC = (() => { const [c, g] = cvs(256, 512); const r = P.rng(66); g.fillStyle = '#5e5240'; g.fillRect(0, 0, 256, 512);
    for (let i = 0; i < 120; i++) { const x = r() * 256; g.strokeStyle = r() < 0.5 ? 'rgba(40,32,24,.6)' : 'rgba(130,118,96,.5)'; g.lineWidth = 2 + r() * 5; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 10 * (r() - .5), 170, x + 14 * (r() - .5), 340, x + 8 * (r() - .5), 512); g.stroke(); }
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(${70 + 40 * r() | 0},${110 + 40 * r() | 0},${40},${0.35 + 0.4 * r()})`; g.beginPath(); g.ellipse(r() * 256, r() * 512, 8 + r() * 26, 14 + r() * 40, 0, 0, 7); g.fill(); }
    return c; })();
  const fT = tx(frondC), lT = tx(leafC), pT = tx(palmC), cT = tx(canopyC, 7, 4), bT = tx(barkC, 2, 3);
  const aMat = (t, col = '#ffffff', em = '#000000') => { const m = toon({ map: t, color: col, alphaTest: 0.45, side: THREE.DoubleSide, emissive: em, roughness: 0.8 }); return m; };
  const frondM = aMat(fT, '#e6f0d8', '#0c1a06'), leafM = aMat(lT, '#ffffff', '#0a1806'), palmM = aMat(pT, '#e8f0d8', '#0a1606'), leafDk = aMat(lT, '#9ab48a', '#060c04');
  const barkM = toon({ map: bT, color: '#d8ccb8' }), barkDk = toon({ map: tx(barkC, 1, 2), color: '#a89a84' });
  const alphaMesh = (geo, mat, parent, cast = false) => { const m = add(geo, mat, 0, 0, 0, parent, { cast }); m.userData.nd = cardNd(mat.map); if (cast) m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: 0.45 }); return m; };
  // merge geometries keeping uv
  const mergeU = (list) => { const pos = [], nor = [], uv = []; for (const g0 of list) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g; };
  // one bent blade (plane, base at origin, extends +y then bends by droop), then rotate (tilt outward a, yaw y)
  const blade = (w, L, droop, tilt, yaw, x, y, z, twist = 0) => { const g = new THREE.PlaneGeometry(w, L, 1, 4); g.translate(0, L / 2, 0); const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = p.getY(i) / L; p.setZ(i, p.getZ(i) + droop * L * t * t); p.setY(i, p.getY(i) * (1 - 0.25 * droop * t)); }
    g.computeVertexNormals(); g.rotateY(twist); g.rotateX(-tilt); g.rotateY(yaw); g.translate(x, y, z); return g; };
  // ---------- layout: keep-clear zones (action spots + corridors) ----------
  const SEG = [[0, 0, 0, 0, 6.2], [-24, 0, 0, 0, 2.4], [0, 0, 40, 0, 2.8], [28, -8.6, 45, -8.6, 1.6], [6, 14.4, 18, 14.4, 3.2], [12, 0, 12, 14, 2.2], [40, 0, 49, 0, 3.6], [48, 0, 48, 12, 2.2], [41, 12.6, 55, 12.6, 3.4], [36, -1, 36, 4, 2.6],
    [-0.6, 2.1, 1, 2.3, 1.2], [1.7, 4.7, 1.8, 5.2, 1.4], [2.8, 7, 4.2, 11.5, 1.8], [2, 4.4, 9.5, 4.4, 0.9], [26.4, 4.6, 26, 4.2, 1.4], [16.5, 20.5, 16.2, 20, 1.4], [12.75, 17.6, 14.4, 17, 1.4], [31.6, 3.6, 31.4, 3.4, 1.3],
    [39.6, 4.4, 39.3, 4, 1.6], [40.4, 2.2, 40, 1.9, 1.4], [50.6, 5.6, 50.3, 5.2, 1.4], [51.2, 4.8, 49, 4.3, 1.4], [48, 15, 48, 21, 2.2], [49.8, 19.6, 49.5, 19, 1.5], [48.6, 17.6, 50.5, 23.5, 2.0], [36.4, -1, 36.2, -7.4, 1.7], [37.5, 0, 41, -7.6, 1.9]];
  const dseg = (x, z, s) => { const [ax, az, bx, bz] = s, vx = bx - ax, vz = bz - az, L2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / L2)); return Math.hypot(x - ax - t * vx, z - az - t * vz); };
  const clear = (x, z, pad = 0) => SEG.every((s) => dseg(x, z, s) > s[4] + pad);
  G8.clear = clear;
  // ---------- ground ----------
  const gr = add(new THREE.PlaneGeometry(260, 150), toon({ map: tx(litterC, 70, 40), color: '#c8b8a0' }), 35, 0, 4, jg, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const mudM = toon({ map: tx(mudC, 2, 2), color: '#ffffff', roughness: 0.22, metalness: 0.05 });
  G8.mud = []; for (const [x, z, rx_, rz_] of [[24, 0.5, 2.6, 1.8], [36, 2.8, 1.9, 1.5], [30, 1.2, 1.2, 0.9], [-8, 0.6, 1.0, 0.7]]) { const m = add(new THREE.CircleGeometry(1, 40), mudM, x, 0.012, z, jg, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(rx_, rz_, 1); G8.mud.push(m);
    const rim = add(new THREE.RingGeometry(0.95, 1.15, 40), toon({ color: '#2e2214', roughness: 0.6 }), x, 0.011, z, jg, { cast: false }); rim.rotation.x = -Math.PI / 2; rim.scale.set(rx_, rz_, 1); }
  // ---------- trees ----------
  const trunks = [], trunksDk = [], fronds = [], leaves = [], leavesDk = [], palms = [], vines = [];
  const bigTree = (x, z, r, h) => { trunks.push(tr(new THREE.CylinderGeometry(r * 0.55, r, h, 14, 4), x, h / 2, z));
    const nb = 4 + (R() * 3 | 0); for (let k = 0; k < nb; k++) { const a = k / nb * 6.28 + R(), L = r * (2.2 + R()), hb = r * (2.4 + 1.6 * R());   // buttress fins
      const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(L, 0); s.quadraticCurveTo(L * 0.25, hb * 0.2, 0, hb); s.lineTo(0, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.16 + r * 0.1, bevelEnabled: false, curveSegments: 6 }); g.translate(r * 0.5, 0, -0.1); g.rotateY(a); g.translate(x, 0, z); trunksDk.push(g); }
    for (let k = 0; k < 7; k++) { const a = R() * 6.28, y = h * (0.75 + 0.25 * R()), d = 2 + 3 * R(); for (let j = 0; j < 9; j++) leavesDk.push(blade(2.2, 3.4, 0.6, 0.4 + R() * 1.6, R() * 6.28, x + Math.cos(a) * d, y, z + Math.sin(a) * d, R())); } };
  const midTree = (x, z, r, h) => { trunks.push(tr(new THREE.CylinderGeometry(r * 0.6, r, h, 9, 3), x, h / 2, z)); const n = 3 + (R() * 3 | 0);
    for (let k = 0; k < n; k++) { const a = R() * 6.28, y = h * (0.6 + 0.4 * R()), d = 0.8 + 1.6 * R(); for (let j = 0; j < 7; j++) leaves.push(blade(1.3, 2.0, 0.7, 0.5 + R() * 1.4, R() * 6.28, x + Math.cos(a) * d, y, z + Math.sin(a) * d, R())); } };
  const palm = (x, z, h) => { trunksDk.push(tr(new THREE.CylinderGeometry(0.08, 0.12, h, 7), x + 0, h / 2, z)); for (let k = 0; k < 9; k++) palms.push(blade(1.0, 2.6, 0.9, 0.55 + R() * 0.5, k / 9 * 6.28 + R() * 0.3, x, h, z)); };
  const fern = (x, z, s = 1) => { const n = 8 + (R() * 5 | 0); for (let k = 0; k < n; k++) fronds.push(blade(0.55 * s, 1.5 * s, 0.75, 0.5 + R() * 0.7, k / n * 6.28 + R() * 0.4, x, 0, z, R() * 0.3)); };
  const bigLeaf = (x, z, s = 1, dark = false) => { const n = 4 + (R() * 3 | 0); for (let k = 0; k < n; k++) { const a = R() * 6.28, st = (0.4 + 0.7 * R()) * s; vines.push(tr(new THREE.CylinderGeometry(0.015, 0.02, st, 4), x + Math.cos(a) * 0.1, st / 2, z + Math.sin(a) * 0.1));
      (dark ? leavesDk : leaves).push(blade(0.75 * s, 1.15 * s, 0.5, 0.9 + R() * 0.5, a, x + Math.cos(a) * 0.15, st, z + Math.sin(a) * 0.15)); } };
  const placeN = (n, f, pad, xr = [-40, 100], zr = [-32, 40]) => { let k = 0, tries = 0; while (k < n && tries < n * 40) { tries++; const x = rr(...xr), z = rr(...zr); if (!clear(x, z, pad)) continue; f(x, z); k++; } };
  placeN(70, (x, z) => bigTree(x, z, rr(0.7, 1.4), rr(24, 32)), 2.5);
  placeN(170, (x, z) => midTree(x, z, rr(0.12, 0.32), rr(8, 18)), 0.8);
  placeN(70, (x, z) => palm(x, z, rr(3, 7)), 0.8);
  placeN(900, (x, z) => fern(x, z, rr(0.8, 1.4)), 0.2);
  placeN(420, (x, z) => bigLeaf(x, z, rr(0.8, 1.6), R() < 0.4), 0.3);
  // framing trees near the action (fixed, so every spot has big trunks close by)
  for (const [x, z, r] of [[-5.5, -6, 1.2], [6.5, -5.5, 1.0], [-7.5, 5.5, 1.1], [7, 6.2, 0.9], [15, -4.5, 0.8], [27, -5, 1.3], [21, 4.8, 0.9], [44, -4.5, 1.4], [52, -5, 1.0], [44.5, 5.4, 1.1], [53, 5, 1.0], [40, 17.5, 1.3], [57, 17, 1.0], [10, 19, 1.0], [18, 9.5, 0.8]]) bigTree(x, z, r, rr(24, 30));
  // lianas: hang from the canopy, some loop across the corridors
  const liana = (pts, r = 0.04) => vines.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), 24, r, 5, false));
  placeN(80, (x, z) => { const h = rr(14, 22), sw = rr(-1.5, 1.5); liana([[x, h, z], [x + sw * 0.3, h * 0.6, z + 0.3], [x + sw, rr(0.5, 3), z + sw * 0.4], [x + sw * 1.2, 0, z + sw * 0.6]], rr(0.025, 0.06)); }, 0.4);
  for (const [x0, x1, z0, sag] of [[-3, 4, -3.5, 2.2], [9, 15, -2.5, 1.6], [10, 14, 2.6, 2.0], [20, 27, -2.2, 1.4], [31, 38, -3, 1.8], [-16, -10, 2.0, 1.6], [-20, -14, -2.0, 1.4], [44, 51, -3.4, 2.0]]) liana([[x0, 9, z0], [x0 + (x1 - x0) * 0.3, sag + 1.2, z0 + 0.4], [x0 + (x1 - x0) * 0.6, sag, z0 + 0.6], [x1, 10, z0 + 0.2]], 0.045);
  // ground vines across the mud (snare ankles at P3)
  for (let k = 0; k < 6; k++) { const z = rr(-1.2, 2.2); liana([[21.5, 0.02, z], [23, 0.12, z + rr(-0.5, 0.5)], [24.5, 0.05, z + rr(-0.5, 0.5)], [26.5, 0.1, z + rr(-0.4, 0.4)]], 0.03); }
  add(mergeU(trunks), barkM, 0, 0, 0, jg); add(mergeU(trunksDk), barkDk, 0, 0, 0, jg);
  const vineM = toon({ color: '#4a5a2a', roughness: 0.9 }); add(merge(vines), vineM, 0, 0, 0, jg, { cast: false });
  alphaMesh(mergeU(fronds), frondM, jg); alphaMesh(mergeU(leaves), leafM, jg); alphaMesh(mergeU(leavesDk), leafDk, jg); alphaMesh(mergeU(palms), palmM, jg);
  // canopy ceiling: leafy alpha plane (dappled shadows) + a second higher layer
  for (const [y, k] of [[22, 1], [27, 0.8]]) { const cm = aMat(cT, k === 1 ? '#c8d8b8' : '#a8bca0', '#081004'); const c = alphaMesh(new THREE.PlaneGeometry(260, 150), cm, jg, true); c.rotation.x = Math.PI / 2; c.position.set(35, y, 4); }
  // exposed roots (stumble spot next to the P5 mud, and a few others)
  const rootM = toon({ map: tx(barkC, 3, 1), color: '#8a6a4a' });
  G8.roots = []; for (const [x, z, rad, ry, s] of [[36.9, 3.5, 0.55, 0.3, 1], [35.2, 3.9, 0.4, -0.5, 0.8], [23, -1.6, 0.5, 0.2, 0.9], [26, 2.4, 0.45, 1.2, 0.9], [-2.5, 2.6, 0.5, 0.8, 1], [2.8, -2.8, 0.45, -0.6, 1], [47, 10.2, 0.5, 0.4, 1]]) {
    const m = add(new THREE.TorusGeometry(rad, 0.07 * s, 8, 18, Math.PI), rootM, x, -0.02, z, jg); m.rotation.y = ry; G8.roots.push(m); }
  // fallen logs: P4 (sit, seat top ~0.56) and P7 (big fallen tree, shelter)
  const logM = toon({ map: tx(P.mossy(P.rotten(4), 5, 1.4), 3, 1), color: '#c8c0a8' });
  const lg1 = add(new THREE.CylinderGeometry(0.16, 0.19, 6.5, 18), logM, 12, 0.15, 14.7, jg); lg1.rotation.z = Math.PI / 2; lg1.rotation.y = 0.04;
  const lg2 = add(new THREE.CylinderGeometry(0.62, 0.78, 13, 22), logM, 48.5, 0.62, 13.4, jg); lg2.rotation.z = Math.PI / 2; lg2.rotation.y = -0.05;
  { const rp = add(new THREE.CylinderGeometry(1.6, 1.6, 0.35, 20), toon({ map: tx(litterC, 1, 1), color: '#8a6a48' }), 55.2, 1.3, 13.1, jg); rp.rotation.z = Math.PI / 2;   // upturned root plate
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28; const m = add(new THREE.CylinderGeometry(0.03, 0.08, 1.2, 5), rootM, 55.4, 1.3 + Math.sin(a) * 1.4, 13.1 + Math.cos(a) * 1.4, jg); m.rotation.x = a; m.rotation.z = 0.6; }
    for (const [x, a] of [[45, 0.7], [50.5, -0.9], [43, -0.5]]) { const b = add(new THREE.CylinderGeometry(0.08, 0.16, 1.6, 8), logM, x, 1.2, 13.4, jg); b.rotation.x = a; b.rotation.z = 0.3; } }
  { const lg3 = add(new THREE.CylinderGeometry(0.16, 0.18, 3.2, 16), logM, 47.4, 0.16, 14.72, jg); lg3.rotation.z = Math.PI / 2; lg3.rotation.y = 0.06; }   // low branch he sits on
  G8.bottleSpot = [47.3, 0.06, 14.35];
  // shaking bushes (P5) in front of the animal path
  G8.bush = []; for (const [x, z, s] of [[34.2, -5.6, 0.72], [35.9, -6.1, 0.8], [37.7, -5.5, 0.75], [39.3, -6.2, 0.7], [32.6, -6.3, 0.7]]) { const g = grpAt(jg, x, 0, z), bl = [];
    for (let k = 0; k < 26; k++) bl.push(blade(0.8 * s, 1.3 * s, 0.6, 0.2 + R() * 1.2, R() * 6.28, rr(-0.4, 0.4) * s, rr(0, 0.6) * s, rr(-0.3, 0.3) * s, R()));
    alphaMesh(mergeU(bl), leafM, g); G8.bush.push(g); }
  // light shafts (sun beams through canopy gaps)
  const shaftMat = new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color('#fff2c0') }, opacity: { value: 0.09 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); vY = uv.y; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float opacity; varying vec3 vN; varying vec3 vV; varying float vY; void main(){ float e = pow(abs(dot(normalize(vN), normalize(vV))), 3.0); float v = smoothstep(0.0, 0.35, vY) * smoothstep(1.0, 0.75, vY); gl_FragColor = vec4(col * opacity * 2.2 * e * v, 1.0); }` });
  G8.shaftMat = shaftMat; G8.shafts = [];
  for (const [x, z, w] of [[0.8, -1.2, 1.3], [-2.5, 1.8, 0.9], [3, 2.5, 0.8], [12, -1.2, 1.0], [24, -2, 1.2], [36, -3.5, 1.0], [13, 13, 1.0], [48, 11, 1.3], [50.5, 14.5, 0.9], [46, 15, 0.8], [-12, 0, 1.0]]) G8.shafts.push(lightBeam(x + 3, 11, z - 1.5, 24, [0.12, 0, -0.25], jg, w, shaftMat));
  // fireflies + glowing eyes (night)
  const dot = (col) => new THREE.SpriteMaterial({ map: P.tex(P.radial(col, 1)), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  G8.ff = []; const ffM = dot('200,255,140'); for (let k = 0; k < 46; k++) { const sp = new THREE.Sprite(ffM); const c = k < 26 ? [48, 0] : [48, 12]; sp.userData.o = [c[0] + rr(-7, 7), rr(0.4, 3.2), c[1] + rr(-6, 6), R() * 6.28]; sp.scale.set(0.12, 0.12, 1); jg.add(sp); G8.ff.push(sp); }
  G8.eyes = []; const eyM = dot('255,220,120'); for (const [x, y, z] of [[43.5, 0.7, -9], [52.5, 1.1, -10.5], [56, 0.5, -6], [40, 1.6, -7], [49.5, 0.45, -12], [58, 0.9, 1]]) for (const dx of [-0.09, 0.09]) { const sp = new THREE.Sprite(eyM); sp.position.set(x + dx, y, z); sp.scale.set(0.16, 0.16, 1); jg.add(sp); G8.eyes.push(sp); }
  // morning mist sprites
  G8.mist = []; const miM = new THREE.SpriteMaterial({ map: P.tex(P.radial('235,240,225', 0.5)), transparent: true, depthWrite: false, opacity: 0, fog: false }); for (let k = 0; k < 16; k++) { const sp = new THREE.Sprite(miM); sp.position.set(48 + rr(-12, 12), rr(0.5, 2.5), 12 + rr(-10, 8)); sp.scale.set(9, 3, 1); jg.add(sp); G8.mist.push(sp); } G8.mistM = miM;
}
window.__ws8 = (W, f, L) => { const J = W.jng || {}; const on = !!J.on; G8.root.visible = on; if (!on) return;
  // bushes shake
  G8.bush.forEach((g, i) => { const s = (J.shake || 0) * (i === 1 || i === 2 ? 1 : 0.45); g.rotation.z = s * 0.09 * Math.sin(f * 1.3 + i * 2); g.rotation.x = s * 0.07 * Math.sin(f * 1.7 + i); g.position.y = s * 0.02 * Math.abs(Math.sin(f * 2.1 + i)); });
  G8.shaftMat.uniforms.opacity.value = J.shaft ?? 0.09; for (const s of G8.shafts) s.visible = (J.shaft ?? 0.09) > 0.001;
  G8.ff.forEach((sp, k) => { const o = sp.userData.o; sp.visible = !!J.night; sp.position.set(o[0] + 0.4 * Math.sin(f * 0.05 + o[3]), o[1] + 0.25 * Math.sin(f * 0.07 + o[3] * 2), o[2] + 0.4 * Math.cos(f * 0.04 + o[3])); const tw = 0.5 + 0.5 * Math.sin(f * 0.21 + o[3] * 3); sp.scale.set(0.05 + 0.12 * tw, 0.05 + 0.12 * tw, 1); });
  G8.eyes.forEach((sp, k) => { const pair = k >> 1, bl = ((f + pair * 37) % 70) < 4; sp.visible = !!J.eyes && !bl && ((f + pair * 23) % 150) > 30 * (pair % 3); });
  G8.mistM.opacity = J.mist || 0;
};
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
// ================= GRAVITY x10: Jupiter beside the SPACE Earth, shrinkable atmosphere shell, car squash + tree snap hooks =================
const G12 = {}; window.G12 = G12;
{ // Jupiter: banded sphere, placed behind/right of the SPACE Earth
  const [c, g] = cvs(1024, 512); const bands = ['#e8d8c0', '#c89a6a', '#f0e4d0', '#b07850', '#e0c8a0', '#a8704a', '#f2e8d8', '#c8945e', '#e8d4b4', '#9a6a48', '#ecdcc4'];
  let y = 0; for (let k = 0; y < 512; k++) { const h = 22 + ((k * 37) % 41); g.fillStyle = bands[k % bands.length]; g.fillRect(0, y, 1024, h + 2); y += h; }
  const r = P.rng(12); g.globalAlpha = 0.35; for (let k = 0; k < 120; k++) { g.fillStyle = r() < 0.5 ? '#fff4e4' : '#8a5a3a'; g.beginPath(); g.ellipse(r() * 1024, r() * 512, 20 + r() * 60, 3 + r() * 5, 0, 0, 7); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = '#c0603a'; g.beginPath(); g.ellipse(640, 330, 64, 30, 0, 0, 7); g.fill(); g.fillStyle = '#d8805a'; g.beginPath(); g.ellipse(640, 330, 44, 18, 0, 0, 7); g.fill();
  const jg = new THREE.Group(); jg.position.set(PL.SPACE[0] + 95, 0, PL.SPACE[2] - 60); world.add(jg); G12.jup = jg;
  const jm = add(new THREE.SphereGeometry(30, 64, 32), toon({ map: P.tex(c), roughness: 0.9 }), 0, 0, 0, jg, { cast: false }); jm.rotation.z = 0.05;
  // atmosphere shell around the SPACE Earth (fresnel rim, additive) -- scaled by Wd.atmo
  const am = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide,
    uniforms: { col: { value: new THREE.Color('#5aa8ff') }, k: { value: 1 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 col; uniform float k; varying vec3 vN; varying vec3 vV; void main(){ float f = 1. - abs(dot(vN, vV)); gl_FragColor = vec4(col*(pow(f, 2.2)*1.6 + .08)*k, 1.); }` });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(PL.ER, 64, 32), am); shell.userData.ndSkip = true; shell.renderOrder = 3; earthG.add(shell); G12.shell = shell; G12.shellM = am; }
window.__ws12 = (Wd, f, L) => {
  const a = Wd.atmo ?? 1.12; G12.shell.scale.setScalar(a); G12.shellM.uniforms.k.value = Wd.atmoK ?? 1; atmo.scale.set(PL.ER * 2 * (1 + (a - 1) * 3.1), PL.ER * 2 * (1 + (a - 1) * 3.1), 1);
  atmo.material.opacity = 0.55 * (Wd.atmoK ?? 1);
  // squashed car (red parked car at -2.75, 7): body sinks, tyres flatten
  const sq = Wd.squash ?? 0, car = G4.subCars[3]; car.scale.set(1, 1 - 0.28 * sq, 1 + 0.04 * sq); car.position.y = 0.02 - 0.02 * sq;
  if (Wd.spin !== undefined) earthG.rotation.y = Wd.spin;
  if (Wd.jup) G12.jup.position.set(...Wd.jup); else G12.jup.position.set(PL.SPACE[0] + 95, 0, PL.SPACE[2] - 60);
};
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
const blobTex = P.tex((() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(14,9,16,0.92)'); gr.addColorStop(0.5, 'rgba(14,9,16,0.8)'); gr.addColorStop(0.78, 'rgba(14,9,16,0.32)'); gr.addColorStop(1, 'rgba(14,9,16,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); return c; })());
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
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
window.__cardsDbg2 = () => { const c = cards.find(c => c.mesh.visible); const m = c.blob.material; const w = new THREE.Vector3(); c.blob.getWorldPosition(w); return { vis: c.blob.visible, layers: c.blob.layers.mask, camLayers: camera.layers.mask, map: !!m.map, img: m.map && m.map.image && m.map.image.width, op: m.opacity, side: m.side, frustum: c.blob.frustumCulled, wpos: w.toArray(), mvis: c.mesh.visible, parentIsScene: c.blob.parent === scene, sceneHas: scene.children.includes(c.blob), mat: m.type, colorWrite: m.colorWrite, depthTest: m.depthTest, blend: m.blending }; };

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
      vec4 sn = texture2D(nd, vUv+o); if (dot(sn.rgb,sn.rgb) < .01 && sn.a > 0.) continue; vec3 sb = texture2D(col, vUv+o).rgb; float lb = dot(sb, vec3(.299,.587,.114)); bl += sb*smoothstep(.72, .98, lb)/float(j); } }
    c += bl/22.*bloom*.55;
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = clamp(c, 0., 1.); c = mix(c, c*c*(3.-2.*c), .25);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    c += (fract(sin(dot(vUv*res + seed, vec2(12.9898,78.233)))*43758.5453) - .5) * .008;
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, whip: { value: 0 }, haze: { value: 0 }, ht: { value: 0 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near, whip, haze, ht; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    vec2 uv = vUv;
    if (haze > 0.) { float d = texture2D(nd, uv).a; float w = d <= 0. ? 1. : smoothstep(5., 45., d); w *= smoothstep(.0, .25, uv.y) * (1. - .55*smoothstep(.55, .9, uv.y));
      uv += haze * w * vec2(.0022*sin(uv.y*170. + ht*7.) + .0011*sin(uv.y*390. - ht*11. + uv.x*20.), .0012*sin(uv.x*120. + ht*5.)); }
    if (whip > .5) { vec3 a = vec3(0.); for (int i=0;i<40;i++){ float t = (float(i)/39.-.5); a += texture2D(src, uv + vec2(t*whip/res.x, 0.)).rgb; } gl_FragColor = linearToOutputTexel(vec4(a/40., 1.)); return; }
    float c0 = coc(uv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, uv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<48;i++){ float fi = float(i); float r = sqrt((fi+.5)/48.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(uv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, uv+o).rgb*w; wsum += w; }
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
    let air = C_.air || 0, pose = C_.pose ?? 2; m.visible = !C_.hide;
    if (C_.float !== undefined) { const hk = ((k * 0.618) % 1), fl = C_.float * (0.35 + 1.3 * hk) + 0.12 * Math.sin(f * 0.05 + k); const dr = C_.drop || 0; air = Math.max(0, fl * (1 - dr * dr)); pose = dr > 0.97 ? 0 : (k % 3 === 0 ? 2 : 1); }
    if (C_.chaos) { const ph = (f * 0.11 + k * 0.73) % 1, j = Math.max(0, Math.sin(ph * Math.PI * 2)); air = j * 0.5; pose = j > 0.1 ? (k % 2 ? 3 : 1) : 0; }
    if (C_.hop) { const j = Math.abs(Math.sin(f * 0.21 + k * 0.9)); air = j * C_.hop; pose = j > 0.2 ? (C_.arr ? 5 + (k % 2) : 1 + (k % 2) * 2) : 0; }
    if (C_.cheer) { pose = (Math.floor(f / 4) + k) % 2 ? 2 : 4; air = Math.abs(Math.sin(f * 0.25 + k)) * 0.12; }
    m.position.y = m.userData.y0 + air; m.material.map = m.userData.T[pose]; }
  if (Wd.face) { const d = new THREE.Vector3(...Wd.face.dir).normalize(), q0 = new THREE.Quaternion().setFromUnitVectors(window.__swarm.p0, d), qs = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Wd.face.spin || 0); earthG.quaternion.copy(qs.multiply(q0)); }
  else earthG.rotation.set(0, Wd.earthRot ?? f * 0.002, Wd.earthTilt ?? 0.3);
  earthCl.rotation.y = Wd.clRot ?? (f * 0.0006 + 0.4); earthCl.visible = !Wd.noCl; earthCl.scale.setScalar(Wd.clS ?? 1); earthG.position.set(...(Wd.earthOff || [0, 0, 0]));
  { const S_ = window.__swarm, w = Wd.swarm; S_.mesh.visible = !!w; if (w) { S_.U.uT.value = f; S_.U.uHop.value = w.hop || 0; S_.U.uAir.value = w.air || 0; S_.U.uSz.value = w.sz || 0.09; S_.U.uPose.value = w.pose ?? 0; S_.U.uFloat.value = w.float || 0; S_.U.uSun.value.copy(skyU.sunDir.value); }
    for (const p of S_.pins) { p.visible = !!Wd.pins; if (Wd.pins) p.material.opacity = Wd.pins * (0.7 + 0.3 * Math.sin(f * 0.3 + p.id)); } }
  scaleG.visible = false; atomG.visible = true; moonM.visible = Wd.moon !== false;
  for (const { e, k } of electrons) { const a = f * (0.09 + k * 0.03) + k * 2; e.position.set(3.2 * Math.cos(a), 3.2 * 0.55 * Math.sin(a), 0); }
  window.__orbit.visible = false; window.__orbit.parent.children.forEach((o) => { if (o.isSprite || (o.geometry && o.geometry.type === 'SphereGeometry' && o.material.isMeshBasicMaterial)) o.visible = false; });
  window.__cutG.position.y = Wd.cutDy || 0; window.__gp.position.y = 1.1 - (Wd.gpDip || 0); window.__bigGlobe.rotation.y = f * 0.012; window.__ruler2.visible = !!Wd.ruler2;
  if (Wd.bill) setBoard(window.__bill, JSON.stringify(Wd.bill), (g, w, h) => drawBill(g, w, h, Wd.bill));
  if (Wd.chalk) setBoard(window.__chalk, JSON.stringify(Wd.chalk), (g, w, h) => drawChalk(g, w, h, Wd.chalk));
  if (Wd.clock) setBoard(window.__clock, JSON.stringify(Wd.clock), (g, w, h) => drawClock(g, w, h, Wd.clock));
  if (Wd.seis !== undefined) setBoard(window.__seis, 's' + Wd.seis, (g, w, h) => drawSeis(g, w, h, { t: Wd.seis }));
  if (window.__ws3) window.__ws3(Wd, f, L); if (window.__ws4) window.__ws4(Wd, f, L); if (window.__ws5) window.__ws5(Wd, f, L); if (window.__ws6) window.__ws6(Wd, f, L); if (window.__ws7) window.__ws7(Wd, f, L); if (window.__ws8) window.__ws8(Wd, f, L); if (window.__ws9) window.__ws9(Wd, f, L); if (window.__ws10) window.__ws10(Wd, f, L); if (window.__ws11) window.__ws11(Wd, f, L); if (window.__ws12) window.__ws12(Wd, f, L);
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
    if (a.basis) { const [X_, Y_, Z_] = a.basis; c.mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...X_), new THREE.Vector3(...Y_), new THREE.Vector3(...Z_))); } else if (a.face) c.mesh.quaternion.copy(cam.quaternion); else c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1; c.mat.depthTest = !a.over; c.mat.depthWrite = !a.over;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.blob !== 0) { c.blob.visible = true; const by = (a.ground ?? a.y) + (a.blobLift ?? 0.012), dx = cam.position.x - a.x, dz = cam.position.z - a.z, hd = Math.hypot(dx, dz) || 1, dy = Math.max(0.001, cam.position.y - by);
      const sinE = dy / Math.hypot(hd, dy), kk = Math.min(3.2, Math.max(1, 0.4 / Math.max(sinE, 0.05)));   // stretch along the view ray so low cameras still see it
      c.blob.position.set(a.x, by, a.z); c.blob.rotation.set(-Math.PI / 2, 0, Math.atan2(-dx, -dz)); c.blob.scale.set((a.wide ? 2.3 : 0.72) * s, (a.wide ? 0.55 : 0.24) * s * kk, 1); }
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
  if (window.__oldF) f = window.__oldF(f);
  const S = shotAt(f), L = window.__L ? { ...lightFor(S, f), ...window.__L } : lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.near = C.near || 0.08; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = window.__W ? { ...worldAt(f), ...window.__W } : worldAt(f); worldState(W_, f, L);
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
  const D = window.__cam ? (window.__cam.dof || { focus: 10, cinf: 0 }) : dofAt(f);
  inkU.px.value = 2.5; inkU.seed.value = (f * 7.13) % 97; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1; dofU.whip.value = C.whip || 0; dofU.haze.value = W_.haze || 0; dofU.ht.value = f / 30;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
