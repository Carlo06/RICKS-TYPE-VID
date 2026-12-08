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

// ---- textures ----
const snowT = () => { const [c, g] = cvs(512, 512), r = P.rng(71); g.fillStyle = '#eef2f7'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(170,190,220,${0.12 + r() * 0.2})`; g.beginPath(); g.ellipse(r() * 512, r() * 512, 10 + r() * 40, 3 + r() * 10, r() * 0.4, 0, 7); g.fill(); }
  for (let k = 0; k < 400; k++) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(r() * 512, r() * 512, 2, 2); } return c; };
const trodden = () => { const [c, g] = cvs(512, 512), r = P.rng(72); g.fillStyle = '#c9c4bc'; g.fillRect(0, 0, 512, 512);
  for (let k = 0; k < 300; k++) { g.fillStyle = r() < 0.5 ? 'rgba(120,100,80,.25)' : 'rgba(245,248,252,.55)'; g.beginPath(); g.ellipse(r() * 512, r() * 512, 6 + r() * 30, 3 + r() * 10, r() * 3, 0, 7); g.fill(); } return c; };
const printT = () => { const [c, g] = cvs(128, 256); g.fillStyle = 'rgba(60,78,120,0.75)'; g.beginPath(); g.ellipse(64, 80, 34, 60, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(64, 196, 26, 40, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(40,55,90,0.35)'; g.beginPath(); g.ellipse(60, 84, 22, 44, 0, 0, 7); g.fill(); return c; };
const wallpaper = () => { const [c, g] = cvs(256, 256), r = P.rng(5); g.fillStyle = '#b8b08a'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(120,110,70,.35)'; g.fillRect(x, 0, 6, 256); }
  for (let y = 16; y < 256; y += 48) for (let x = 16; x < 256; x += 32) { g.fillStyle = 'rgba(140,60,50,.45)'; g.beginPath(); g.arc(x + ((y / 48) % 2) * 16, y, 5, 0, 7); g.fill(); g.fillStyle = 'rgba(80,110,60,.45)'; g.beginPath(); g.ellipse(x + ((y / 48) % 2) * 16 + 7, y + 6, 6, 3, 0.6, 0, 7); g.fill(); }
  for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(90,70,40,.08)'; g.fillRect(r() * 256, r() * 256, 30, 30); } return c; };
const curtainT = () => { const [c, g] = cvs(256, 256); for (let x = 0; x < 256; x++) { const v = 200 + 40 * Math.sin(x * 0.15); g.fillStyle = `rgb(${v + 30},${v + 15},${v - 20})`; g.fillRect(x, 0, 1, 256); } return c; };
const strawT = (imp = false) => { const [c, g] = cvs(512, 512), r = P.rng(imp ? 81 : 80); g.fillStyle = '#b89a52'; g.fillRect(0, 0, 512, 512);
  const strand = (x, y, a, l, col) => { g.strokeStyle = col; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); };
  const pits = imp ? [[190, 250, 70, 150, 0.25], [330, 270, 62, 140, -0.15]] : [];
  for (let k = 0; k < 2600; k++) { const x = r() * 512, y = r() * 512; let a = r() * Math.PI * 2;
    for (const [px, py, ra, rb, rot] of pits) { const dx = x - px, dy = y - py, d = Math.hypot(dx / ra, dy / rb); if (d < 1.15) a = rot + Math.PI / 2 + (r() - 0.5) * 0.3; }
    strand(x, y, a, 10 + r() * 26, ['#d9bf6a', '#c9a84a', '#a8863a', '#e8d08a', '#8a6a2a'][Math.floor(r() * 5)]); }
  for (const [px, py, ra, rb, rot] of pits) { g.save(); g.translate(px, py); g.rotate(rot); const gr = g.createRadialGradient(0, 0, 10, 0, 0, rb); gr.addColorStop(0, 'rgba(60,40,15,.6)'); gr.addColorStop(0.75, 'rgba(60,40,15,.35)'); gr.addColorStop(1, 'rgba(70,50,20,0)');
    g.scale(ra / rb, 1); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rb, 0, 7); g.fill(); g.restore();
    g.save(); g.translate(px, py); g.rotate(rot); g.strokeStyle = 'rgba(240,220,150,.5)'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 0, ra * 1.05, rb * 1.03, 0, 0, 7); g.stroke(); g.restore(); }
  return c; };
const newsT = () => { const [c, g] = cvs(512, 680), r = P.rng(33); g.fillStyle = '#e4dcc8'; g.fillRect(0, 0, 512, 680);
  g.fillStyle = '#2a2624'; for (let x = 40; x < -1; x += 16) { const h = 34 + r() * 22; g.fillRect(x + r() * 4, 40 + (50 - h) / 2, 8 + r() * 6, h); g.beginPath(); g.arc(x + 6, 38, 5, 0, 7); g.fill(); }
  g.fillStyle = '#e4dcc8'; g.fillRect(20, 10, 472, 96); g.fillStyle = '#1e1a18'; g.textAlign = 'center'; g.font = 'bold 50px serif'; g.fillText('Münchner Zeitung', 256, 72);
  g.font = 'bold 20px serif'; g.fillText('MÄRZ 1922', 256, 100); g.font = 'bold 34px serif'; g.fillText('NACHRICHTEN', 256, 160); g.textAlign = 'left';
  g.fillRect(24, 110, 464, 5); g.fillRect(24, 122, 464, 2); g.fillStyle = '#6a6460'; g.fillRect(24, 130, 300, 6);
  for (let col = 0; col < 4; col++) { const x0 = 24 + col * 118; g.fillStyle = '#4a4440'; g.fillRect(x0, 172, 100, 10); for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(70,64,60,${0.35 + r() * 0.3})`; g.fillRect(x0, 176 + k * 12, 70 + r() * 30, 4); } }
  g.fillStyle = '#9a9488'; g.fillRect(260, 200, 110, 130); return c; };
const paintingT = () => { const [c, g] = cvs(256, 320); g.fillStyle = '#5a3a1e'; g.fillRect(0, 0, 256, 320); g.fillStyle = '#7a8aa0'; g.fillRect(18, 18, 220, 284);
  g.fillStyle = '#6a8a5a'; g.fillRect(18, 200, 220, 102); g.fillStyle = '#e8e4d8'; g.beginPath(); g.moveTo(18, 200); g.lineTo(90, 90); g.lineTo(150, 170); g.lineTo(200, 110); g.lineTo(238, 200); g.fill(); return c; };
const cowT = () => { const [c, g] = cvs(512, 256), r = P.rng(55); g.fillStyle = '#f2ece2'; g.fillRect(0, 0, 512, 256);
  for (let k = 0; k < 9; k++) { g.fillStyle = '#9a5a2e'; g.beginPath(); g.ellipse(r() * 512, r() * 256, 30 + r() * 60, 20 + r() * 40, r() * 3, 0, 7); g.fill(); } return c; };
const ghostT = () => { const [c, g] = cvs(1024, 512); g.fillStyle = 'rgba(30,34,44,1)'; g.beginPath(); g.moveTo(80, 512); g.lineTo(80, 300); g.lineTo(330, 140); g.lineTo(900, 140); g.lineTo(980, 300); g.lineTo(980, 512); g.fill();
  g.fillRect(260, 90, 30, 80); return c; };

const calT = () => { const [c, g] = cvs(320, 440); g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 320, 440); g.fillStyle = '#b8282b'; g.fillRect(0, 0, 320, 90);
  g.fillStyle = '#fff6e6'; g.textAlign = 'center'; g.font = 'bold 58px serif'; g.fillText('MÄRZ', 160, 62); g.fillStyle = '#2a2420'; g.font = 'bold 40px serif'; g.fillText('1922', 160, 136);
  g.font = 'bold 22px sans-serif'; for (let d = 1; d <= 31; d++) { const k = d + 2, x = 34 + (k % 7) * 42, y = 190 + Math.floor(k / 7) * 46; g.fillStyle = k % 7 === 6 ? '#b8282b' : '#2a2420'; g.fillText(String(d), x, y); }
  g.strokeStyle = '#d0202a'; g.lineWidth = 4; g.beginPath(); g.ellipse(34 + (33 % 7) * 42, 190 + Math.floor(33 / 7) * 46 - 8, 20, 18, 0, 0, 7); g.stroke(); return c; };
const signT = () => { const [c, g] = cvs(640, 200); g.fillStyle = '#7a4a26'; g.fillRect(0, 0, 640, 200); g.fillStyle = '#5a3418'; for (let y = 0; y < 200; y += 40) g.fillRect(0, y, 640, 4);
  g.strokeStyle = '#3a2210'; g.lineWidth = 12; g.strokeRect(6, 6, 628, 188); g.fillStyle = '#f6ecd4'; g.textAlign = 'center'; g.font = 'bold 78px serif'; g.fillText('HINTERKAIFECK', 320, 128);
  g.font = 'bold 26px serif'; g.fillText('EINÖDE · GRUBER', 320, 172); return c; };
const plaqueT = () => { const [c, g] = cvs(448, 288); g.fillStyle = '#2a2a2a'; g.fillRect(0, 0, 448, 288); g.strokeStyle = '#c9a040'; g.lineWidth = 8; g.strokeRect(10, 10, 428, 268);
  g.fillStyle = '#e8d08a'; g.textAlign = 'center'; g.font = 'bold 54px serif'; g.fillText('HINTERKAIFECK', 224, 100); g.font = 'bold 30px serif'; g.fillText('31. MÄRZ 1922', 224, 160);
  g.font = 'italic 26px serif'; g.fillText('Ruhet in Frieden', 224, 222); return c; };
const M2 = {
  snow: toon({ map: texR(snowT(), 120, 120), color: '#ffffff' }), snowS: toon({ map: texR(snowT(), 2, 2), color: '#ffffff' }), trod: toon({ map: texR(trodden(), 6, 6) }),
  plaster: toon({ map: texR(P.plaster(8, 40), 3, 2), color: '#f4efe4' }), stoneW: toon({ map: texR(P.stone(4, 30, 8, 58), 3, 1) }),
  barnWood: toon({ map: texR(P.planks(3, Math.PI / 2), 4, 1), color: '#c8a884' }), woodD: toon({ color: '#5a3a24' }), wood: toon({ color: '#8a6038' }), woodL: toon({ color: '#b08458' }),
  roofTile: toon({ map: texR(P.roof(9), 8, 3), color: '#c08070' }), roofSnow: toon({ color: '#f2f5fa' }), shutter: toon({ color: '#3f6a4a' }), frame: toon({ color: '#ece6da' }),
  winDark: new THREE.MeshBasicMaterial({ color: '#232838' }), winLit: new THREE.MeshBasicMaterial({ color: '#ffc46a' }),
  pine: toon({ color: '#2f4a38' }), pineFar: toon({ color: '#3a5446' }), trunk: toon({ color: '#4a3424' }), bare: toon({ color: '#4e4038' }),
  iron: toon({ color: '#3a3836' }), hay: toon({ color: '#c9a85a' }), dung: toon({ color: '#5a4434' }),
  wallpaper: toon({ map: texR(wallpaper(), 4, 1.2) }), panel: toon({ map: texR(P.planks(11), 6, 1), color: '#a07850' }), floor: toon({ map: texR(P.planks(1), 3, 6), color: '#b89470' }),
  ceil: toon({ map: texR(P.planks(12), 4, 4), color: '#9a7856' }), stove: toon({ map: texR(P4.tiles(6, '#4f8a6a', '#3f7a5a', 6), 1, 2) }), cloth: toon({ color: '#e8e2d4' }),
  straw: toon({ map: texR(strawT(), 3, 3) }), strawImp: toon({ map: texR(strawT(true), 1, 1) }), rope: toon({ color: '#b89a6a' }), roofIn: toon({ map: texR(P.roof(19), 6, 3), color: '#8a6a5a' }),
  cow: toon({ map: P.tex(cowT()) }), cowD: toon({ color: '#9a5a2e' }), pink: toon({ color: '#e8a8a0' }), horn: toon({ color: '#e8e0c8' }),
  plate: toon({ color: '#eef0f2' }), bread: toon({ color: '#b8763a' }), news: toon({ map: P.tex(newsT()) }), grassG: toon({ map: texR(P.grass(6), 80, 80), color: '#9aa486' }), grassD: toon({ color: '#6a7a52' }),
};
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

// ================= FARM (exterior) =================
const farm = new THREE.Group(); farm.position.set(...PL.FARM); world.add(farm);
{ const g = new THREE.PlaneGeometry(2400, 2400, 300, 300); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hgt(p.getX(i), p.getZ(i))); g.computeVertexNormals(); add(g, M2.snow, 0, 0, 0, farm, { cast: false }); }
// trodden yard + path
{ const y = add(new THREE.PlaneGeometry(34, 16), M2.trod, 0, 0.02, 11, farm, { cast: false }); y.rotation.x = -Math.PI / 2;
  const pts = []; for (let z = 18; z < 560; z += 4) pts.push([Math.sin(z * 0.008) * 30 + z * 0.12, z]);
  const pos = [], nor = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1], w = 1.6;
    const q = [[x0 - w, z0], [x0 + w, z0], [x1 + w, z1], [x1 - w, z1]].map(([x, z]) => [x, hgt(x, z) + 0.06, z]);
    pos.push(...q[0], ...q[2], ...q[1], ...q[0], ...q[3], ...q[2]); for (let k = 0; k < 6; k++) nor.push(0, 1, 0); }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  const uv = []; for (let i = 0; i < pos.length / 3; i++) uv.push(pos[i * 3] * 0.2, pos[i * 3 + 2] * 0.2); rg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const rm = add(rg, M2.trod, 0, 0, 0, farm, { cast: false }); rm.userData.ndSkip = true; }
window.roadX = (z) => Math.sin(z * 0.008) * 30 + z * 0.12;

// ---- the farmhouse (residence + barn under one roof, stable wing) ----
const winMeshes = []; // lit-able windows, in story order
const house = new THREE.Group(); farm.add(house);
const roofGable = (parent, x0, x1, zc, halfD, eave, rise, axis = 'x') => { // two snowy slabs + gable triangles
  const L = x1 - x0, slope = Math.hypot(halfD + 0.8, rise), ang = Math.atan2(rise, halfD + 0.8);
  for (const s of [-1, 1]) { const mats = [M2.roofTile, M2.roofTile, M2.roofSnow, M2.roofIn, M2.roofTile, M2.roofTile];
    const m = new THREE.Mesh(axis === 'x' ? box(L + 1.2, 0.32, slope) : box(slope, 0.32, L + 1.2), mats); m.castShadow = m.receiveShadow = true;
    if (axis === 'x') { m.position.set((x0 + x1) / 2, eave + rise / 2, zc + s * (halfD + 0.8) / 2); m.rotation.x = s * ang; }
    else { m.position.set(zc + s * (halfD + 0.8) / 2, eave + rise / 2, (x0 + x1) / 2); m.rotation.z = -s * ang; }
    parent.add(m); }
  const tri = new THREE.Shape([new THREE.Vector2(-halfD, 0), new THREE.Vector2(halfD, 0), new THREE.Vector2(0, rise)]);
  for (const e of [x0, x1]) { const m = add(new THREE.ShapeGeometry(tri), axis === 'x' ? M2.barnWood : M2.barnWood, 0, eave, 0, parent); m.material = M2.barnWood;
    if (axis === 'x') { m.position.set(e, eave, zc); m.rotation.y = Math.PI / 2; } else { m.position.set(zc, eave, e); } m.material.side = THREE.DoubleSide; }
};
const windowAt = (parent, x, y, z, ry, w = 0.8, h = 1.0, lit = true, shutters = true) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  add(box(w + 0.16, h + 0.16, 0.08), M2.frame, 0, 0, 0.0, g, { cast: false });
  const pane = add(new THREE.PlaneGeometry(w, h), M2.winDark, 0, 0, 0.05, g, { cast: false }); pane.userData.ndSkip = true;
  add(box(0.05, h, 0.04), M2.frame, 0, 0, 0.07, g, { cast: false }); add(box(w, 0.05, 0.04), M2.frame, 0, h * 0.1, 0.07, g, { cast: false });
  if (shutters) for (const s of [-1, 1]) { const sh = add(box(w * 0.52, h + 0.1, 0.05), M2.shutter, s * (w * 0.78), 0, 0.03, g, { cast: false }); }
  add(box(w + 0.3, 0.06, 0.18), M2.roofSnow, 0, -h / 2 - 0.1, 0.06, g, { cast: false });
  if (lit) winMeshes.push(pane); return g; };
{ // residence x -10..0, z -5..5, walls 5.4
  add(tbox(10, 5.4, 10, 3), M2.plaster, -5, 2.7, 0, house); add(tbox(10.05, 0.7, 10.05, 2), M2.stoneW, -5, 0.35, 0, house);
  add(tbox(18, 5.4, 10, 3), M2.barnWood, 9, 2.7, 0, house); add(tbox(18.05, 1.4, 10.05, 2), M2.stoneW, 9, 0.7, 0, house);
  roofGable(house, -10, 18, 0, 5, 5.4, 4.6, 'x');
  // stable wing x 12..18, z 5..16
  add(tbox(6, 4.4, 11, 3), M2.barnWood, 15, 2.2, 10.5, house); add(tbox(6.05, 1.3, 11.05, 2), M2.stoneW, 15, 0.65, 10.5, house);
  roofGable(house, 5, 16.0, 15, 3, 4.4, 3.2, 'z');
  // front windows (z=+5) : ground then upper
  for (const x of [-8.6, -6.6, -3.0, -1.2]) windowAt(house, x, 1.6, 5.02, 0, 0.8, 1.0, true);
  for (const x of [-8.6, -6.6, -3.0, -1.2]) windowAt(house, x, 4.1, 5.02, 0, 0.8, 1.0, true);
  for (const z of [-3, 2]) { windowAt(house, -10.02, 1.6, z, -Math.PI / 2, 0.8, 1.0, true); windowAt(house, -10.02, 4.1, z, -Math.PI / 2, 0.8, 1.0, false); }
  for (const x of [-7, -3]) windowAt(house, x, 1.6, -5.02, Math.PI, 0.8, 1.0, false);
  for (const x of [3, 9, 13]) windowAt(house, x, 3.6, 5.02, 0, 0.6, 0.5, false, false);
  // front door
  add(box(1.4, 2.5, 0.1), M2.frame, -4.8, 1.25, 5.03, house, { cast: false }); add(box(1.1, 2.2, 0.12), M2.woodD, -4.8, 1.1, 5.06, house, { cast: false });
  add(box(1.8, 0.12, 0.9), M2.woodD, -4.8, 2.7, 5.4, house); add(box(1.9, 0.1, 1.0), M2.roofSnow, -4.8, 2.79, 5.4, house, { cast: false });
  // barn doors
  const bd = new THREE.Group(); bd.position.set(6, 0, 5.04); house.add(bd);
  add(box(3.4, 3.6, 0.12), M2.woodD, 0, 1.8, 0, bd); for (const s of [-1, 1]) add(box(0.12, 4.6, 0.06), M2.wood, s * 0.85, 1.8, 0.08, bd, { cast: false }).rotation.z = s * 0.66; add(box(0.08, 3.6, 0.06), M2.wood, 0, 1.8, 0.08, bd, { cast: false });
  add(box(2.2, 2.4, 0.1), M2.woodD, 15, 1.2, 16.05, house);
  // chimney + smoke origin
  add(box(0.8, 3.0, 0.8), M2.stoneW, -5, 9.7, -1.6, house); add(box(1.0, 0.15, 1.0), M2.roofSnow, -5, 11.25, -1.6, house);
  // upstairs window with curtain & silhouette (above the door)
  const uw = new THREE.Group(); uw.position.set(-4.8, 4.1, 5.07); house.add(uw);
  add(box(1.06, 1.26, 0.06), M2.frame, 0, 0, -0.1, uw, { cast: false });
  const back = add(new THREE.PlaneGeometry(0.9, 1.1), new THREE.MeshBasicMaterial({ color: '#ffa040' }), 0, 0, -0.06, uw, { cast: false }); back.userData.ndSkip = true;
  const sil = add(new THREE.PlaneGeometry(0.75, 1.25), new THREE.MeshBasicMaterial({ map: P.tex(T.silTex ? T.silTex() : (() => { const [c, g] = cvs(256, 420); g.filter = 'blur(10px)'; g.fillStyle = 'rgba(30,14,10,.95)'; g.beginPath(); g.ellipse(128, 110, 52, 60, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(40, 420); g.quadraticCurveTo(50, 190, 128, 180); g.quadraticCurveTo(206, 190, 216, 420); g.fill(); return c; })()), transparent: true, depthWrite: false }), 0, -0.1, -0.02, uw, { cast: false }); sil.userData.ndSkip = true;
  const cur = add(new THREE.PlaneGeometry(0.92, 1.12), new THREE.MeshBasicMaterial({ map: P.tex(curtainT()), transparent: true, opacity: 0.4, depthWrite: false, color: '#ffd8a0' }), 0, 0, 0.0, uw, { cast: false }); cur.userData.ndSkip = true;
  add(box(0.05, 1.1, 0.04), M2.frame, 0, 0, 0.05, uw, { cast: false }); add(box(0.9, 0.05, 0.04), M2.frame, 0, 0.12, 0.05, uw, { cast: false });
  for (const s of [-1, 1]) add(box(0.5, 1.3, 0.05), M2.shutter, s * 0.75, 0, 0.03, uw, { cast: false });
  window.__sil = sil; window.__uw = [back, cur, glowAt(0, 0, 0.3, uw, 1.7)];
  // roof tile gap (shifted tiles) on front roof slope over the barn-side attic
  const gap = add(box(0.7, 0.05, 0.45), new THREE.MeshBasicMaterial({ color: '#141018' }), -1.6, 7.75, 3.0, house, { cast: false }); gap.rotation.x = Math.atan2(4.6, 5.8);
}
// machine house (west), woodpile, well, cart, manure, fence, garden trees, wayside cross
{ const mh = new THREE.Group(); mh.position.set(-18, 0, 6); farm.add(mh);
  add(tbox(6, 3.2, 5, 2), M2.barnWood, 0, 1.6, 0, mh); const r = add(box(7, 0.25, 6.2), [M2.roofTile, M2.roofTile, M2.roofSnow, M2.roofIn, M2.roofTile, M2.roofTile], 0, 3.6, 0, mh); r.rotation.z = -0.18;
  add(box(0.1, 2.3, 1.6), M2.woodD, 3.03, 1.15, 0.5, mh);
  for (let i = 0; i < 4; i++) for (let k = 0; k < 9; k++) { const l = add(new THREE.CylinderGeometry(0.14, 0.14, 1.0, 8), M2.woodL, -10.6, 0.15 + i * 0.27, -4 + k * 0.29 + (i % 2) * 0.14, farm); l.rotation.x = Math.PI / 2; }
  add(box(0.5, 0.2, 2.9), M2.roofSnow, -10.6, 1.25, -2.8, farm, { cast: false });
  const well = new THREE.Group(); well.position.set(-2.5, 0, 11); farm.add(well);
  add(new THREE.CylinderGeometry(0.8, 0.85, 0.9, 16), M2.stoneW, 0, 0.45, 0, well); add(new THREE.CylinderGeometry(0.82, 0.82, 0.1, 16), M2.roofSnow, 0, 0.95, 0, well);
  for (const s of [-1, 1]) add(box(0.1, 1.6, 0.1), M2.woodD, s * 0.75, 1.5, 0, well); add(new THREE.CylinderGeometry(0.07, 0.07, 1.6, 8), M2.wood, 0, 1.9, 0, well).rotation.z = Math.PI / 2;
  const rf = add(box(1.9, 0.08, 1.2), [M2.roofTile, M2.roofTile, M2.roofSnow, M2.roofIn, M2.roofTile, M2.roofTile], 0, 2.45, 0, well);
  const cart = new THREE.Group(); cart.position.set(6, 0, 12.5); cart.rotation.y = 0.4; farm.add(cart);
  add(box(1.4, 0.5, 2.6), M2.wood, 0, 0.9, 0, cart); add(box(1.42, 0.08, 2.62), M2.roofSnow, 0, 1.18, 0, cart, { cast: false });
  for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { const w = add(new THREE.TorusGeometry(0.42, 0.06, 6, 14), M2.woodD, x, 0.45, z, cart); w.rotation.y = Math.PI / 2; }
  add(box(0.08, 0.08, 2.0), M2.wood, -0.3, 0.7, 2.2, cart); add(box(0.08, 0.08, 2.0), M2.wood, 0.3, 0.7, 2.2, cart);
  const dung = add(new THREE.SphereGeometry(1.8, 12, 8), M2.dung, 9.5, -0.6, 9.5, farm); dung.scale.set(1.2, 0.6, 0.9); const dc = add(new THREE.SphereGeometry(1.7, 12, 8), M2.roofSnow, 9.5, -0.45, 9.5, farm); dc.scale.set(1.1, 0.55, 0.8);
  // garden fence + fruit trees
  const fence = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 1.6); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; add(box(0.12, 1.2, 0.12), M2.woodD, x, 0.6 + hgt(x, z), z, farm); add(box(0.16, 0.08, 0.16), M2.roofSnow, x, 1.24 + hgt(x, z), z, farm, { cast: false }); }
    for (const y of [0.45, 0.95]) { const m = add(box(Math.hypot(x1 - x0, z1 - z0), 0.07, 0.05), M2.wood, (x0 + x1) / 2, y + hgt((x0 + x1) / 2, (z0 + z1) / 2), (z0 + z1) / 2, farm); m.rotation.y = -Math.atan2(z1 - z0, x1 - x0); } };
  fence(-22, 14, -6, 14); fence(-22, 14, -22, 26); fence(-22, 26, -6, 26); fence(-6, 26, -6, 18);
  fence(20, -8, 20, 30); fence(-30, 32, 20, 32);
  window.__fence = fence;
}
// bare deciduous trees (recursive branches)
const bareTree = (x, z, s = 1, seed = 1) => { const r = P.rng(seed), g = new THREE.Group(); g.position.set(x, hgt(x, z), z); g.scale.setScalar(s); farm.add(g);
  const br = (x0, y0, z0, len, rad, ax, az, lvl) => { const m = add(new THREE.CylinderGeometry(rad * 0.6, rad, len, 6), M2.bare, 0, 0, 0, g, { cast: lvl < 2 }); m.position.set(x0, y0, z0); m.rotation.set(ax, 0, az); m.translateY(len / 2);
    const tip = new THREE.Vector3(0, len / 2, 0).applyMatrix4(m.matrix.compose(m.position, m.quaternion, m.scale));
    if (lvl < 3) for (let k = 0; k < (lvl === 0 ? 4 : 3); k++) br(tip.x, tip.y, tip.z, len * (0.55 + r() * 0.2), rad * 0.6, ax + (r() - 0.5) * 1.4, az + (r() - 0.5) * 1.4, lvl + 1);
    else { const sn = add(new THREE.SphereGeometry(rad * 2.2, 5, 4), M2.roofSnow, tip.x, tip.y, tip.z, g, { cast: false }); } };
  br(0, 0, 0, 3.2, 0.28, 0, 0, 0); return g; };
[[-19, 20, 1.1], [-12, 22, 0.9], [-15, 17, 0.8], [-9, 18, 0.85], [24, 6, 1.4], [26, -4, 1.2], [-2, 34, 1.3], [32, 22, 1.5], [-34, 18, 1.4]].forEach(([x, z, s], i) => bareTree(x, z, s, 10 + i));
// wayside cross (Marterl)
{ const mt = new THREE.Group(); mt.position.set(window.roadX(40) + 3, hgt(10, 40), 40); farm.add(mt);
  add(box(0.18, 2.6, 0.18), M2.woodD, 0, 1.3, 0, mt); add(box(1.1, 0.14, 0.14), M2.woodD, 0, 2.05, 0.02, mt); const rr = add(box(0.9, 0.08, 0.5), M2.roofTile, 0, 2.75, 0, mt); add(box(0.95, 0.06, 0.55), M2.roofSnow, 0, 2.81, 0, mt, { cast: false }); }
// haystacks & far farmsteads & fences in fields
const haystack = (x, z, s = 1) => { const y = hgt(x, z); add(new THREE.ConeGeometry(1.6 * s, 3.2 * s, 10), M2.hay, x, y + 1.6 * s, z, farm); add(new THREE.ConeGeometry(1.2 * s, 1.4 * s, 10), M2.roofSnow, x, y + 2.75 * s, z, farm, { cast: false }); add(new THREE.CylinderGeometry(0.06, 0.06, 1.2, 5), M2.woodD, x, y + 3.6 * s, z, farm); };
[[30, 40], [44, 52], [-40, 60], [70, 90], [-80, 120], [120, 60], [60, 150]].forEach(([x, z], i) => haystack(x, z, 0.8 + (i % 3) * 0.2));
const smokeSrc = [[-5, 11.6, -1.6]];
const farmstead = (x, z, ry, s = 1) => { const g = new THREE.Group(); g.position.set(x, hgt(x, z), z); g.rotation.y = ry; g.scale.setScalar(s); farm.add(g);
  add(tbox(9, 4.6, 7, 3), M2.plaster, -3, 2.3, 0, g); add(tbox(10, 4.6, 7, 3), M2.barnWood, 6.5, 2.3, 0, g); roofGable(g, -7.5, 11.5, 0, 3.5, 4.6, 3.4, 'x');
  for (const xx of [-6, -4, -2]) for (const yy of [1.4, 3.4]) { const w = add(new THREE.PlaneGeometry(0.7, 0.8), M2.winLit, xx, yy, 3.52, g, { cast: false }); }
  const c = new THREE.Vector3(-3, 8.6, -0.5).applyMatrix4(g.matrixWorld.compose(g.position, g.quaternion, g.scale)); add(box(0.6, 2, 0.6), M2.stoneW, -3, 7.6, -0.5, g); smokeSrc.push([c.x, c.y, c.z]); };
farmstead(260, 330, 0.3, 1); farmstead(-300, 260, -0.5, 1); farmstead(380, -60, 1.2, 1); farmstead(-140, 420, 0.1, 1);
// villages with onion-dome churches
const village = (cx, cz, n, seed) => { const r = P.rng(seed);
  for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, d = 8 + r() * 45, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, g = new THREE.Group(); g.position.set(x, hgt(x, z), z); g.rotation.y = r() * 3; farm.add(g);
    const w = 6 + r() * 4, dd = 5 + r() * 2, h = 4 + r() * 2; add(box(w, h, dd), r() < 0.7 ? M2.plaster : M2.barnWood, 0, h / 2, 0, g, { cast: false }); roofGable(g, -w / 2, w / 2, 0, dd / 2, h, 2.6, 'x');
    for (const xx of [-w / 3, 0, w / 3]) add(new THREE.PlaneGeometry(0.7, 0.8), r() < 0.6 ? M2.winLit : M2.winDark, xx, 1.6, dd / 2 + 0.02, g, { cast: false }); }
  const ch = new THREE.Group(); ch.position.set(cx, hgt(cx, cz), cz); farm.add(ch);
  add(box(8, 7, 16), M2.plaster, 0, 3.5, 0, ch); roofGable(ch, -8, 8, 0, 4, 7, 4, 'z'); add(box(4, 18, 4), M2.plaster, 0, 9, 9, ch);
  add(new THREE.SphereGeometry(2.6, 14, 10), toon({ color: '#3f5a4a' }), 0, 19.6, 9, ch).scale.set(1, 1.3, 1); add(new THREE.SphereGeometry(1.1, 10, 8), toon({ color: '#3f5a4a' }), 0, 23.4, 9, ch).scale.set(1, 1.5, 1);
  add(new THREE.CylinderGeometry(0.08, 0.08, 3, 5), toon({ color: '#c9a040' }), 0, 25.6, 9, ch); add(box(1.4, 1.6, 0.1), toon({ color: '#2a2a30' }), 0, 15, 11.05, ch, { cast: false });
  add(new THREE.CircleGeometry(1.0, 20), toon({ color: '#f2ead8' }), 0, 15.2, 11.06, ch, { cast: false }); };
village(330, 520, 22, 5); village(-420, 380, 18, 6); village(520, 120, 16, 7);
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
    const m = add(g, mat, 0, 0, 0, farm, { cast: false }); m.userData.ndSkip = true; m.renderOrder = -1; };
  layer(1180, 110, 300, '#a4b0c8', '#94a2bc', '#f2f5fa', 2.6); layer(1080, 40, 150, '#8494b0', '#7a8aa6', '#e2e8f2', 2.4); }
// ---- forest: instanced pines with snow ----
const tierG = (r, h, y, seed, droop = 0.22) => { const g = new THREE.ConeGeometry(r, h, 12, 1); const p = g.attributes.position, rr = P.rng(seed), jag = []; for (let i = 0; i < 12; i++) jag.push(0.74 + rr() * 0.46);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-4) continue; const a = Math.atan2(z, x), k = Math.round((a + Math.PI) / (2 * Math.PI) * 12) % 12, t = (h / 2 - yy) / h, f = 1 + (jag[k] - 1) * t;
    p.setX(i, x * f); p.setZ(i, z * f); if (t > 0.95) p.setY(i, yy - droop * h * (jag[k] - 0.7)); }
  g.computeVertexNormals(); return tr(g, 0, y, 0); };
window.__pineGeo = merge([tierG(2.5, 4.6, 3.5, 1), tierG(2.0, 4.0, 6.0, 2), tierG(1.45, 3.4, 8.4, 3), tierG(0.9, 2.8, 10.4, 4), tierG(0.45, 2.0, 12.0, 5)]);
window.__capGeo = merge([tierG(1.5, 1.4, 5.0, 2, 0.05), tierG(1.05, 1.1, 7.4, 3, 0.05), tierG(0.65, 0.9, 9.9, 4, 0.05), tierG(0.32, 0.7, 11.6, 5, 0.05)]);
{ const pine = window.__pineGeo, caps = window.__capGeo;
  const trunk = tr(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 6), 0, 1.2, 0);
  const r = P.rng(77), mats = [], N = 5200;
  const pth = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pth.push([-58 + 35.8 * t + 3 * Math.sin(t * 3), -16 + 20.2 * t + 2 * Math.sin(t * 2.2)]); }
  const dens = (x, z) => { const d = Math.hypot(x, z); if (d < 26) return 0; for (const [px, pz] of pth) if (Math.hypot(x - px, z - pz) < 5) return 0; if (Math.hypot(x + 62, z + 20) < 6) return 0; if (Math.abs(x - window.roadX(z)) < 10 && z > 0) return 0;
    const n = 0.5 + 0.25 * Math.sin(x * 0.021 + 1.3) * Math.cos(z * 0.017) + 0.25 * Math.sin((x + z) * 0.009);
    if (z < -24 && x > -260 && x < 300) return 0.95; if (x < -38 && z < 50 && x > -340) return 0.92; if (d > 160 && d < 900) return n > 0.62 ? 0.9 : 0.02; return 0; };
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), s4 = new THREE.Vector3(), p4 = new THREE.Vector3();
  let tries = 0; while (mats.length < N && tries < 300000) { tries++; const x = (r() - 0.5) * 1500, z = (r() - 0.5) * 1500 - 200; if (r() > dens(x, z)) continue;
    const s = 0.8 + r() * 0.7; q4.setFromAxisAngle(new THREE.Vector3(0, 1, 0), r() * 6.28); s4.set(s, s * (0.9 + r() * 0.3), s); p4.set(x, hgt(x, z) - 0.2, z); mats.push(m4.compose(p4, q4, s4).clone()); }
  const cr = P.rng(78), tc = new THREE.Color();
  for (const [g, mat] of [[pine, M2.pine], [caps, M2.roofSnow], [trunk, M2.trunk]]) { const im = new THREE.InstancedMesh(g, mat, mats.length); mats.forEach((m, i) => { im.setMatrixAt(i, m); if (mat === M2.pine) { const k = 0.8 + cr() * 0.4; im.setColorAt(i, tc.setRGB(k, k * (0.95 + cr() * 0.1), k)); } }); im.castShadow = true; im.receiveShadow = true; farm.add(im); } }
// chimney smoke puffs (billboards)
const smokeTex = P.tex(P.radial('200,204,214', 0.85)); const smoke = [];
for (const src of smokeSrc) for (let i = 0; i < 7; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, transparent: true, depthWrite: false, opacity: 0.5 })); sp.userData.src = src; sp.userData.ph = i / 7; scene.add(sp); smoke.push(sp); }
// falling snow (points around the camera)
const snowPts = (() => { const n = 7000, pos = new Float32Array(n * 3), r = P.rng(9); for (let i = 0; i < n; i++) { pos[i * 3] = r() * 60 - 30; pos[i * 3 + 1] = r() * 40 - 10; pos[i * 3 + 2] = r() * 60 - 30; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const base = pos.slice();
  const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 0.07, transparent: true, opacity: 0.85, depthWrite: false })); m.userData.base = base; m.frustumCulled = false; scene.add(m); return m; })();
// footprints: forest edge -> machine house
const prints = new THREE.Group(); farm.add(prints);
{ const pm = new THREE.MeshBasicMaterial({ map: P.tex(printT()), transparent: true, depthWrite: false }); const r = P.rng(4);
  const path = (t) => [lerp3(-58, -22.2, t) + 3 * Math.sin(t * 3), lerp3(-16, 4.2, t) + 2 * Math.sin(t * 2.2)];
  function lerp3(a, b, t) { return a + (b - a) * t; }
  for (let i = 0; i < 52; i++) { const t = i / 51, [x, z] = path(t), [x2, z2] = path(Math.min(1, t + 0.01)), a = Math.atan2(x2 - x, z2 - z), side = i % 2 ? 1 : -1;
    const m = add(new THREE.PlaneGeometry(0.26, 0.48), pm, x + Math.cos(a) * 0.17 * side, 0.035, z - Math.sin(a) * 0.17 * side, prints, { cast: false }); m.rotation.set(-Math.PI / 2, 0, a + Math.PI + (r() - 0.5) * 0.15); m.userData.ndSkip = true; } }
const lantG = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.8 })); lantG.scale.setScalar(2.2); scene.add(lantG);
// ghost silhouette for the ending
const ghost = add(new THREE.PlaneGeometry(40, 20), new THREE.MeshBasicMaterial({ map: P.tex(ghostT()), transparent: true, opacity: 0, depthWrite: false, fog: false }), 0, 0, 0, world, { cast: false }); ghost.userData.ndSkip = true;
const shadeMat = new THREE.MeshBasicMaterial({ map: P.tex((() => { const [c, g] = cvs(256, 512); g.filter = 'blur(16px)'; g.fillStyle = 'rgba(8,8,14,.9)'; g.beginPath(); g.ellipse(128, 120, 50, 58, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(40, 512); g.quadraticCurveTo(46, 200, 128, 190); g.quadraticCurveTo(210, 200, 216, 512); g.fill(); return c; })()), transparent: true, depthWrite: false });
{ const sg = new THREE.Group(); sg.position.set(4.6, 0, 22); sg.rotation.y = 0.35; farm.add(sg); for (const x of [-0.9, 0.9]) add(box(0.12, 2.0, 0.12), M2.woodD, x, 1.0, -0.05, sg);
  add(box(2.1, 0.68, 0.06), M2.woodD, 0, 1.55, -0.1, sg); add(new THREE.PlaneGeometry(2.0, 0.62), toon({ map: P.tex(signT()) }), 0, 1.55, -0.065, sg, { cast: false }); add(box(2.2, 0.08, 0.2), M2.snowS, 0, 1.93, -0.08, sg, { cast: false }); }
const yardShade = add(new THREE.PlaneGeometry(1.0, 2.0), shadeMat, 0, 1, 0, farm, { cast: false }); yardShade.userData.ndSkip = true;

// ================= ROOM (Stube + kitchen), interior x -4..4, z -3.5..3.5, ceiling 2.6 =================
const room = new THREE.Group(); room.position.set(...PL.ROOM); world.add(room);
const ceilShadow = add(new THREE.PlaneGeometry(1.6, 1.0), new THREE.MeshBasicMaterial({ map: P.tex((() => { const [c, g] = cvs(256, 160); const gr = g.createRadialGradient(128, 80, 5, 128, 80, 80); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.save(); g.scale(1, 1); g.fillRect(0, 0, 256, 160); g.restore(); return c; })()), transparent: true, depthWrite: false, opacity: 0, color: '#000000' }), 0, 2.58, 0, room, { cast: false }); ceilShadow.rotation.x = Math.PI / 2; ceilShadow.userData.ndSkip = true;
const roomWin = [];
{ const fl = add(new THREE.PlaneGeometry(8, 7), M2.floor, 0, 0, 0, room, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const ce = add(new THREE.PlaneGeometry(8, 7), M2.ceil, 0, 2.6, 0, room, { cast: false }); ce.rotation.x = Math.PI / 2;
  for (let x = -3.5; x <= 3.5; x += 1.0) add(box(0.16, 0.16, 7), M2.woodD, x, 2.52, 0, room, { cast: false });
  const wall = (x, z, w, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; room.add(g); add(new THREE.PlaneGeometry(w, 1.7), M2.wallpaper, 0, 1.75, 0, g, { cast: false }); add(new THREE.PlaneGeometry(w, 0.9), M2.panel, 0, 0.45, 0.001, g, { cast: false }); add(box(w, 0.06, 0.05), M2.woodD, 0, 0.9, 0.02, g, { cast: false }); return g; };
  const wb = wall(0, -3.5, 8, 0), wl = wall(-4, 0, 7, Math.PI / 2), wr = wall(4, 0, 7, -Math.PI / 2), wf = wall(0, 3.5, 8, Math.PI);
  // windows on back wall (night forest view)
  for (const x of [-2.2, 1.0]) { const fr = add(box(0.9, 1.0, 0.12), M2.woodD, x, 1.55, -3.46, room, { cast: false }); const pane = add(new THREE.PlaneGeometry(0.76, 0.86), new THREE.MeshBasicMaterial({ color: '#1a2438' }), x, 1.55, -3.39, room, { cast: false }); pane.userData.ndSkip = true; roomWin.push(pane);
    add(box(0.04, 0.86, 0.03), M2.woodD, x, 1.55, -3.37, room, { cast: false }); add(box(0.76, 0.04, 0.03), M2.woodD, x, 1.65, -3.37, room, { cast: false });
    for (const s of [-1, 1]) { const c = add(new THREE.PlaneGeometry(0.34, 1.2), toon({ map: P.tex(curtainT()), side: THREE.DoubleSide }), x + s * 0.55, 1.6, -3.36, room, { cast: false }); }
    add(box(1.0, 0.05, 0.22), M2.woodD, x, 1.02, -3.38, room, { cast: false }); }
  // corner bench + table (Herrgottswinkel, back-left corner)
  add(box(3.2, 0.45, 0.5), M2.wood, -2.4, 0.22, -3.2, room); add(box(3.2, 0.5, 0.08), M2.wood, -2.4, 0.7, -3.42, room);
  add(box(0.5, 0.45, 2.6), M2.wood, -3.7, 0.22, -1.9, room); add(box(0.08, 0.5, 2.6), M2.wood, -3.92, 0.7, -1.9, room);
  const table = new THREE.Group(); table.position.set(-2.1, 0, -1.9); room.add(table);
  add(box(1.9, 0.07, 1.2), M2.woodL, 0, 0.78, 0, table); for (const [x, z] of [[-0.85, -0.5], [0.85, -0.5], [-0.85, 0.5], [0.85, 0.5]]) add(box(0.08, 0.76, 0.08), M2.wood, x, 0.38, z, table);
  add(box(0.6, 0.45, 0.4), M2.wood, -0.3, 0.22, 0.95, table); add(box(0.6, 0.45, 0.4), M2.wood, 0.55, 0.22, 0.95, table); add(box(0.4, 0.45, 0.6), M2.wood, 1.25, 0.22, 0, table);
  // crucifix shelf in the corner
  const cr = new THREE.Group(); cr.position.set(-3.75, 1.85, -3.25); cr.rotation.y = Math.PI / 4; room.add(cr);
  add(box(0.5, 0.04, 0.3), M2.woodD, 0, -0.25, 0, cr); add(box(0.05, 0.5, 0.03), M2.woodD, 0, 0.05, 0, cr); add(box(0.3, 0.05, 0.03), M2.woodD, 0, 0.14, 0, cr);
  // tiled stove (back-right) + iron cook stove (right wall) + dresser
  add(box(1.1, 1.5, 0.9), M2.stove, 2.9, 0.75, -2.9, room); add(box(1.2, 0.1, 1.0), M2.woodD, 2.9, 1.52, -2.9, room); add(box(0.9, 0.5, 0.7), M2.stove, 2.9, 1.82, -2.95, room);
  add(box(0.9, 0.85, 0.7), M2.iron, 3.6, 0.43, 0.2, room); add(box(0.95, 0.04, 0.75), toon({ color: '#5a5654' }), 3.6, 0.87, 0.2, room); add(new THREE.CylinderGeometry(0.08, 0.08, 1.8, 8), M2.iron, 3.8, 1.75, 0.0, room);
  const fire = add(box(0.3, 0.16, 0.02), new THREE.MeshBasicMaterial({ color: '#ff8a3a' }), 3.14, 0.4, 0.2, room, { cast: false }); fire.rotation.y = -Math.PI / 2; fire.userData.ndSkip = true; window.__fire = fire;
  const dr = new THREE.Group(); dr.position.set(3.75, 0, 2.2); dr.rotation.y = -Math.PI / 2; room.add(dr);
  add(box(1.6, 0.9, 0.5), M2.wood, 0, 0.45, 0, dr); add(box(1.6, 1.2, 0.25), M2.wood, 0, 1.5, -0.12, dr); for (const y of [1.25, 1.65]) add(box(1.5, 0.03, 0.22), M2.woodD, 0, y, -0.05, dr, { cast: false });
  for (let i = 0; i < 5; i++) { const pl = add(new THREE.CylinderGeometry(0.11, 0.11, 0.02, 14), M2.plate, -0.6 + i * 0.3, 1.38, 0.02, dr, { cast: false }); pl.rotation.x = Math.PI / 2 - 0.2; }
  for (let i = 0; i < 4; i++) add(new THREE.CylinderGeometry(0.06, 0.05, 0.14, 10), toon({ color: ['#c9a040', '#8a5a3a', '#4a6a8a', '#e8e0d0'][i] }), -0.5 + i * 0.32, 1.74, 0.0, dr, { cast: false });
  // pantry door ajar (front-right), hallway opening (left wall, dark)
  add(box(1.0, 2.1, 0.06), M2.woodD, 2.6, 1.05, 3.3, room).rotation.y = 0.7; add(box(1.1, 2.15, 0.02), new THREE.MeshBasicMaterial({ color: '#0e0a08' }), 2.4, 1.07, 3.48, room, { cast: false });
  add(box(0.02, 2.15, 1.1), new THREE.MeshBasicMaterial({ color: '#0a0806' }), -3.98, 1.07, 2.0, room, { cast: false }); add(box(0.06, 2.3, 0.1), M2.woodD, -3.96, 1.15, 1.42, room); add(box(0.06, 2.3, 0.1), M2.woodD, -3.96, 1.15, 2.58, room); add(box(0.06, 0.1, 1.26), M2.woodD, -3.96, 2.27, 2.0, room);
  // attic hatch in the ceiling
  add(box(0.9, 0.02, 0.9), new THREE.MeshBasicMaterial({ color: '#08060a' }), -0.6, 2.595, 1.6, room, { cast: false }); for (const [dx, dz, w, d] of [[0, -0.48, 1.0, 0.08], [0, 0.48, 1.0, 0.08], [-0.48, 0, 0.08, 1.0], [0.48, 0, 0.08, 1.0]]) add(box(w, 0.1, d), M2.woodD, -0.6 + dx, 2.55, 1.6 + dz, room, { cast: false });
  // hanging lamp over table, wall clock, painting
  add(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 4), M2.iron, -2.1, 2.15, -1.9, room, { cast: false }); add(new THREE.ConeGeometry(0.3, 0.14, 16, 1, true), toon({ color: '#3a5a4a', side: THREE.DoubleSide }), -2.1, 1.72, -1.9, room, { cast: false });
  window.__lampGlow = glowAt(-2.1, 1.6, -1.9, room, 2.4); add(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff2c8' }), -2.1, 1.62, -1.9, room, { cast: false });
  add(box(0.36, 0.5, 0.08), M2.woodD, 0.4, 1.85, -3.44, room); add(new THREE.CircleGeometry(0.13, 20), M2.frame, 0.4, 1.95, -3.39, room, { cast: false });
  add(new THREE.PlaneGeometry(0.5, 0.62), toon({ map: P.tex(paintingT()) }), -3.98, 1.85, -1.2, room, { cast: false }).rotation.y = Math.PI / 2;
  add(new THREE.PlaneGeometry(0.34, 0.47), toon({ map: P.tex(calT()) }), -0.45, 1.55, -3.43, room, { cast: false });
  // table props (toggled): newspaper, used dishes, bread, cups
  const props = new THREE.Group(); table.add(props); window.__dishes = props;
  for (const [x, z] of [[-0.5, -0.25], [0.3, -0.3], [-0.1, 0.25]]) { add(new THREE.CylinderGeometry(0.15, 0.12, 0.025, 16), M2.plate, x, 0.83, z, props, { cast: false }); add(new THREE.SphereGeometry(0.035, 6, 4), M2.bread, x + 0.04, 0.85, z, props, { cast: false }); }
  const br = add(new THREE.SphereGeometry(0.18, 12, 8), M2.bread, 0.55, 0.88, 0.1, props); br.scale.set(1.4, 0.7, 1); add(box(0.2, 0.01, 0.03), toon({ color: '#c9ccd2' }), 0.35, 0.83, 0.25, props, { cast: false });
  for (const [x, z] of [[-0.6, 0.2], [0.1, -0.05]]) add(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 10), toon({ color: '#e8e4dc' }), x, 0.87, z, props, { cast: false });
  const np = add(new THREE.PlaneGeometry(0.42, 0.56), M2.news, 0.15, 0.818, 0.0, table, { cast: false }); np.rotation.set(-Math.PI / 2, 0, 0.25); window.__news = np;
  window.__table = table;
}
// ================= ATTIC: x -4..4, z -8..8, floor y 0, ridge 4.2 =================
const attic = new THREE.Group(); attic.position.set(...PL.ATTIC); world.add(attic);
const dust = (() => { const n = 900, pos = new Float32Array(n * 3), r = P.rng(19); for (let i = 0; i < n; i++) { pos[i * 3] = r() * 7 - 3.5; pos[i * 3 + 1] = r() * 3.6; pos[i * 3 + 2] = r() * 15 - 7.5; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const m = new THREE.Points(g, new THREE.PointsMaterial({ color: '#dfe8ff', size: 0.018, transparent: true, opacity: 0.7, depthWrite: false })); m.userData.base = pos.slice(); attic.add(m); return m; })();
const hatchGlowMat = new THREE.MeshBasicMaterial({ color: '#ffb860', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
const rope = new THREE.Group(); attic.add(rope);
const strawBed = new THREE.Group(); attic.add(strawBed);
{ const sh = new THREE.Shape([new THREE.Vector2(-4.2, -8), new THREE.Vector2(4.2, -8), new THREE.Vector2(4.2, 8), new THREE.Vector2(-4.2, 8)]);
    sh.holes.push(new THREE.Path([new THREE.Vector2(0.4, -4.0), new THREE.Vector2(0.4, -5.0), new THREE.Vector2(1.4, -5.0), new THREE.Vector2(1.4, -4.0)]));
    const ftex = texR(P.planks(21), 0.5, 0.25); const fl = add(new THREE.ShapeGeometry(sh), toon({ map: ftex, color: '#8a6a4e' }), 0, 0, 0, attic, { cast: false }); fl.rotation.x = -Math.PI / 2;
    // stairwell below the hatch
    for (const [x, z, w, d] of [[0.9, 4.0, 1.0, 0.05], [0.9, 5.0, 1.0, 0.05], [0.4, 4.5, 0.05, 1.0], [1.4, 4.5, 0.05, 1.0]]) add(box(w, 2.6, d), M2.woodD, x, -1.3, z, attic, { cast: false });
    const hb = add(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: '#c8783a' }), 0.9, -2.5, 4.5, attic, { cast: false }); hb.rotation.x = -Math.PI / 2;
    for (let k = 0; k < 6; k++) add(box(0.9, 0.05, 0.22), M2.wood, 0.9, -2.3 + k * 0.4, 4.85 - k * 0.07, attic, { cast: false });
  const ang = Math.atan2(4.2, 4.2), sl = Math.hypot(4.2, 4.2);
  for (const s of [-1, 1]) { const rr = add(box(0.06, sl + 0.4, 16), M2.roofIn, s * 2.22, 2.22, 0, attic, { cast: false }); rr.rotation.z = s * ang; }
  for (let z = -7.5; z <= 7.5; z += 1.5) { for (const s of [-1, 1]) { const raf = add(box(0.16, sl + 0.3, 0.16), M2.wood, s * 2.05, 2.1, z, attic); raf.rotation.z = s * ang; }
    add(box(4.2, 0.15, 0.15), M2.wood, 0, 2.4, z, attic); if (Math.abs(z) < 7) add(box(0.15, 2.4, 0.15), M2.wood, 0, 1.2, z, attic); }
  add(box(0.2, 0.2, 16), M2.wood, 0, 4.12, 0, attic); for (const s of [-1, 1]) add(box(0.15, 0.15, 16), M2.wood, s * 2.0, 2.15, 0, attic);
  for (const s of [-1, 1]) add(box(0.1, 0.6, 16), M2.woodD, s * 3.95, 0.3, 0, attic);
  add(new THREE.PlaneGeometry(8.4, 4.3), M2.barnWood, 0, 2.1, -8, attic, { cast: false }); const ew = add(new THREE.PlaneGeometry(8.4, 4.3), M2.barnWood, 0, 2.1, 8, attic, { cast: false }); ew.rotation.y = Math.PI;
  // straw piles & boxes
  const r = P.rng(5); for (let i = 0; i < 14; i++) { const x = (r() < 0.5 ? -1 : 1) * (1.6 + r() * 1.8), z = -7 + r() * 14; if ((x < 0 && z < -1.5) || (x > 0 && z > 4.5)) continue; const m = add(new THREE.SphereGeometry(0.6 + r() * 0.6, 10, 6), M2.straw, x, -0.2, z, attic); m.scale.set(1.4, 0.6, 1.2); }
  for (const [x, z, w, h] of [[2.6, -3.0, 0.7, 0.5], [2.9, -2.2, 0.5, 0.4], [-2.7, 4.2, 0.8, 0.6], [-3.0, 3.3, 0.5, 0.45], [2.5, 5.5, 0.9, 0.5]]) { const b = add(box(w, h, w * 0.8), M2.wood, x, h / 2, z, attic); b.rotation.y = r(); }
  const chest = add(box(1.0, 0.55, 0.55), M2.woodD, -2.8, 0.28, -4.5, attic); add(box(1.02, 0.06, 0.57), M2.iron, -2.8, 0.5, -4.5, attic, { cast: false });
  add(box(0.5, 0.05, 0.5), M2.wood, 2.9, 0.45, 1.5, attic); for (const [x, z] of [[2.7, 1.3], [3.1, 1.3], [2.7, 1.7], [3.1, 1.7]]) add(box(0.05, 0.45, 0.05), M2.wood, x, 0.22, z, attic);
  // floor hatch (stairs below) with warm glow
  for (const [dx, dz, w, d] of [[0, -0.52, 1.1, 0.08], [0, 0.52, 1.1, 0.08], [-0.52, 0, 0.08, 1.1], [0.52, 0, 0.08, 1.1]]) add(box(w, 0.08, d), M2.woodD, 0.9 + dx, 0.04, 4.5 + dz, attic);
  const hg = add(new THREE.PlaneGeometry(0.96, 0.96), hatchGlowMat, 0.9, 0.025, 4.5, attic, { cast: false }); hg.rotation.x = -Math.PI / 2; hg.userData.ndSkip = true;
  window.__hatchBeam = lightBeam(0.9, 1.2, 4.5, 2.4, [0, 0, 0], attic, 0.55, hatchGlowMat);
  // ladder rails visible in the hatch
  for (const s of [-1, 1]) add(box(0.06, 2.0, 0.06), M2.wood, 0.9 + s * 0.3, -0.9, 4.85, attic, { cast: false });
  // moonlight slits through the tiles (front slope) + the shifted-tile gap
  for (const [z, x] of [[-5.5, 1.6], [-1.5, 1.2], [2.5, 1.8]]) { lightBeam(x - 0.5, 1.7, z, 3.6, [0, 0, 0.45], attic, 0.12); }
  const gapP = add(box(0.08, 0.42, 0.62), new THREE.MeshBasicMaterial({ color: '#9ab4e8' }), 2.1, 2.3, -2.0, attic, { cast: false }); gapP.rotation.z = ang; gapP.userData.ndSkip = true; window.__gap = gapP;
  for (const dz of [-0.45, 0.45]) { const t = add(box(0.06, 0.4, 0.4), M2.roofTile, 2.0, 2.35, -2.0 + dz * 1.6, attic, { cast: false }); t.rotation.z = ang; }
  lightBeam(0.8, 1.2, -2.0, 3.0, [0, 0, 0.75], attic, 0.22);
  // loft corner: straw bed with impressions (back-left), rope from the beam down through a floor opening (front-right)
  { const seg = (px, pz, ax, az, bx, bz) => { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz))); return Math.hypot(px - ax - vx * t, pz - az - vz * t); };
    const body = (x, z) => Math.min(Math.hypot(x, z + 0.78) - 0.17, seg(x, z, 0, -0.52, 0, 0.32) - 0.22, seg(x, z, -0.2, -0.45, -0.34, 0.22) - 0.07, seg(x, z, 0.2, -0.45, 0.34, 0.22) - 0.07, seg(x, z, -0.09, 0.32, -0.15, 1.0) - 0.09, seg(x, z, 0.09, 0.32, 0.15, 1.0) - 0.09);
    const g = new THREE.PlaneGeometry(2.8, 3.0, 110, 120); g.rotateX(-Math.PI / 2); const p = g.attributes.position, col = [], rr = P.rng(83);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.hypot(x / 1.4, z / 1.5), d = body(x, z);
      const mound = 0.34 * Math.max(0, 1 - Math.pow(e, 2.4)) + 0.025 * Math.sin(x * 23 + z * 7) * Math.sin(z * 19 - x * 5) * (1 - Math.min(1, e));
      const dip = 0.27 * (1 - smooth(-0.06, 0.05, d)), rim = 0.08 * Math.exp(-Math.pow((d - 0.09) / 0.06, 2));
      p.setY(i, Math.max(0, mound - dip + rim * (e < 1 ? 1 : 0))); const k = d < 0.03 ? 0.42 + 0.3 * smooth(-0.14, 0.03, d) : (d < 0.15 ? 1.12 : 1.0) - 0.06 * rr(); col.push(k, k * 0.97, k * 0.92); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const st = texR(strawT(), 3, 3); const bed = add(g, toon({ map: st, vertexColors: true, roughness: 1 }), -2.3, 0.0, -6.5, strawBed, { cast: false }); bed.rotation.y = 0.12; window.__bed = bed;
    // loose straw wisps around the bed
    for (let i = 0; i < 40; i++) { const a = rr() * 6.28, d = 1.3 + rr() * 0.6, w = add(box(0.24, 0.01, 0.02), M2.hay, -2.3 + Math.cos(a) * d, 0.01, -6.5 + Math.sin(a) * d * 1.05, strawBed, { cast: false }); w.rotation.y = rr() * 3; } }
  { // shifted roof tiles directly above the bed: daylight through the gap, laths, displaced tiles
    const n = new THREE.Vector3(Math.SQRT1_2, -Math.SQRT1_2, 0), c0 = new THREE.Vector3(-2.05, 2.33, -6.75);
    const sky = add(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshBasicMaterial({ color: '#e8f0ff', side: THREE.DoubleSide, fog: false }), c0.x, c0.y, c0.z, strawBed, { cast: false }); sky.lookAt(c0.clone().add(n).add(strawBed.getWorldPosition(new THREE.Vector3()))); sky.userData.ndSkip = true;
    sky.rotation.set(0, 0, 0); sky.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n); window.__gapSky = sky;
    const along = new THREE.Vector3(Math.SQRT1_2, Math.SQRT1_2, 0), q0 = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), along);
    for (const dz of [-0.16, 0.16]) { const l = add(box(0.05, 0.9, 0.05), M2.wood, c0.x + n.x * 0.04, c0.y + n.y * 0.04, c0.z + dz, strawBed, { cast: false }); l.quaternion.copy(q0); }
    for (const t of [-0.22, 0.2]) { const l = add(box(0.04, 0.04, 1.1), M2.woodD, c0.x + along.x * t + n.x * 0.05, c0.y + along.y * t + n.y * 0.05, c0.z, strawBed, { cast: false }); }
    const tileM = toon({ map: texR(P.roof(9), 1, 1), color: '#b86a52' });
    for (const [t, dz, rz, ry] of [[0.36, -0.3, 0.25, 0.3], [0.33, 0.28, -0.3, -0.2], [-0.37, 0.05, 0.4, 0.15], [0.0, -0.46, -0.5, 0.6]]) { const tl = add(box(0.3, 0.025, 0.36), tileM, c0.x + along.x * t + n.x * 0.02, c0.y + along.y * t + n.y * 0.02, c0.z + dz, strawBed, { cast: false });
      tl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n); tl.rotateY(ry); tl.rotateZ(rz * 0.3); }
    const gm = new THREE.MeshBasicMaterial({ color: '#dfe8ff', transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    const bm = add(new THREE.CylinderGeometry(0.28, 0.7, 2.3, 14, 1, true), gm, -2.17, 1.3, -6.75, strawBed, { cast: false }); bm.rotation.z = -0.12; bm.userData.ndSkip = true; window.__gapBeam = bm;
    const sp = new THREE.SpotLight('#dfe8ff', 0, 6, 0.55, 0.6, 1.2); sp.position.set(-2.05, 2.3, -6.75); sp.target.position.set(-2.3, 0, -6.5); strawBed.add(sp); strawBed.add(sp.target); window.__gapSpot = sp; const lp = new THREE.PointLight('#ffb466', 0, 5, 1.4); lp.position.set(-0.9, 1.0, -5.6); strawBed.add(lp); window.__loftLamp = lp; }
  const crv = new THREE.CatmullRomCurve3([new THREE.Vector3(1.8, 2.4, 6.6), new THREE.Vector3(1.85, 1.6, 6.62), new THREE.Vector3(1.9, 0.6, 6.7), new THREE.Vector3(1.95, -0.6, 6.75)]);
  add(new THREE.TubeGeometry(crv, 24, 0.03, 6), M2.rope, 0, 0, 0, rope); add(new THREE.TorusGeometry(0.1, 0.035, 6, 12), M2.rope, 1.8, 2.4, 6.6, rope).rotation.y = Math.PI / 2;
  add(box(0.9, 0.02, 0.7), new THREE.MeshBasicMaterial({ color: '#0e0a08' }), 2.0, 0.012, 6.75, rope, { cast: false });
}
// ================= BARN interior: x -5..5, z -8..8 =================
const barn = new THREE.Group(); barn.position.set(...PL.BARN); world.add(barn);
const cows = [];
{ const fl = add(new THREE.PlaneGeometry(10, 16), toon({ map: texR(P.stone(41, 30, 10, 48), 5, 8) }), 0, 0, 0, barn, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(10, 4, 0.2, 2), M2.barnWood, 0, 2, -8, barn); for (const s of [-1, 1]) add(tbox(0.2, 4, 16, 2), M2.barnWood, s * 5, 2, 0, barn);
  const fw = add(tbox(10, 4, 0.2, 2), M2.barnWood, 0, 2, 8, barn); add(new THREE.PlaneGeometry(10, 16), M2.ceil, 0, 3.9, 0, barn, { cast: false }).rotation.x = Math.PI / 2;
  for (let z = -6; z <= 6; z += 3) { add(box(0.22, 3.9, 0.22), M2.wood, -1.2, 1.95, z, barn); add(box(0.22, 3.9, 0.22), M2.wood, 1.2, 1.95, z, barn); }
  add(box(0.25, 0.25, 16), M2.woodD, -1.2, 3.7, 0, barn); add(box(0.25, 0.25, 16), M2.woodD, 1.2, 3.7, 0, barn);
  // door light (open door on left wall)
  const door = add(new THREE.PlaneGeometry(2.0, 2.8), new THREE.MeshBasicMaterial({ color: '#dfe6f0' }), -4.88, 1.4, 4.5, barn, { cast: false }); door.rotation.y = Math.PI / 2; door.userData.ndSkip = true;
  lightBeam(-2.6, 1.0, 4.5, 5.5, [0, 0, 1.25], barn, 1.2, new THREE.MeshBasicMaterial({ color: '#e8f0ff', transparent: true, opacity: 0.01, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
  for (const z of [-5, -1, 3]) { const w = add(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ color: '#d4deec' }), 4.88, 2.8, z, barn, { cast: false }); w.rotation.y = -Math.PI / 2; w.userData.ndSkip = true; }
  // stalls along right side (x 1.2..5) with cows facing the trough at x=4.5
  for (let i = 0; i < 4; i++) { const z = -6 + i * 3.2; add(box(1.4, 1.2, 0.08), M2.wood, 4.1, 0.6, z - 1.6, barn); }
  add(box(0.6, 0.5, 13), M2.woodD, 1.55, 0.25, -1, barn); for (let i = 0; i < 4; i++) { const h = add(new THREE.SphereGeometry(0.4, 8, 5), M2.hay, 1.55, 0.45, -5.2 + i * 3.2, barn); h.scale.set(0.8, 0.5, 1.8); }
  add(box(0.08, 1.2, 13), M2.wood, 4.85, 1.4, -1, barn); for (let z = -7; z < 6; z += 0.4) add(box(0.05, 1.2, 0.04), M2.wood, 4.8, 1.4, z, barn, { cast: false });
  const cowG = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; barn.add(g);
    const body = add(new THREE.CapsuleGeometry(0.5, 1.1, 6, 12), M2.cow, 0, 1.05, 0, g); body.rotation.z = Math.PI / 2;
    for (const [lx, lz] of [[-0.55, -0.25], [-0.55, 0.25], [0.55, -0.25], [0.55, 0.25]]) add(new THREE.CylinderGeometry(0.09, 0.08, 0.75, 8), M2.cowD, lx, 0.38, lz, g);
    const hd = new THREE.Group(); hd.position.set(1.05, 1.2, 0); g.add(hd); add(box(0.5, 0.4, 0.38), M2.cow, 0.15, 0, 0, hd); add(box(0.22, 0.24, 0.32), M2.pink, 0.45, -0.08, 0, hd);
    for (const s of [-1, 1]) { add(new THREE.ConeGeometry(0.04, 0.2, 6), M2.horn, 0, 0.25, s * 0.16, hd).rotation.x = s * 0.6; add(box(0.06, 0.12, 0.2), M2.cowD, -0.05, 0.1, s * 0.27, hd); add(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: '#141014' }), 0.28, 0.07, s * 0.19, hd, { cast: false }); }
    add(new THREE.SphereGeometry(0.14, 8, 6), M2.pink, -0.25, 0.6, 0, g); add(new THREE.CylinderGeometry(0.025, 0.02, 0.8, 5), M2.cowD, -1.1, 0.95, 0, g).rotation.z = -0.2;
    cows.push(hd); g.visible = false; return g; };
  cowG(3.0, -5.2, Math.PI); cowG(3.0, -2.0, Math.PI); cowG(3.0, 1.2, Math.PI); cowG(3.0, 4.4, Math.PI);
  // hay loft stack, pitchfork, buckets, lantern
  for (let i = 0; i < 6; i++) { const h = add(new THREE.SphereGeometry(1.0, 10, 6), M2.hay, -3.6, 0.2, -6 + i * 1.3, barn); h.scale.set(1.2, 0.8, 1); }
  const pf = add(new THREE.CylinderGeometry(0.025, 0.025, 1.8, 6), M2.wood, -2.2, 0.95, -2, barn); pf.rotation.z = 0.3; for (let k = -1; k <= 1; k++) add(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), M2.iron, -2.45 + k * 0.03, 1.95, -2 + k * 0.06, barn);
  for (const [x, z] of [[-1.8, 0.6], [-2.1, 1.0]]) add(new THREE.CylinderGeometry(0.17, 0.14, 0.32, 12), toon({ color: '#8a8e94' }), x, 0.16, z, barn);
  lampAt(-1.2, 2.2, 0.15, barn, 0.9);
}
// ================= MEMORIAL (today): open green fields =================
const mem = new THREE.Group(); mem.position.set(...PL.MEM); world.add(mem);
{ const g = new THREE.PlaneGeometry(1600, 1600, 160, 160); g.rotateX(-Math.PI / 2); const p = g.attributes.position; const hm = (x, z) => smooth(40, 220, Math.hypot(x, z)) * (6 * Math.sin(x * 0.012) * Math.cos(z * 0.01) + 6);
  for (let i = 0; i < p.count; i++) p.setY(i, hm(p.getX(i), p.getZ(i))); g.computeVertexNormals(); add(g, M2.grassG, 0, 0, 0, mem, { cast: false });
  // gravel lane
  const ln = add(new THREE.PlaneGeometry(3, 300), M2.trod, 8, 0.04, 40, mem, { cast: false }); ln.rotation.x = -Math.PI / 2; ln.material = toon({ map: texR(P.dirt(7), 1, 40), color: '#c8b898' });
  // memorial: stone cross on a plinth + small fence + flowers
  const m = new THREE.Group(); mem.add(m); const st = toon({ color: '#b4b2aa' });
  add(box(1.6, 0.5, 1.0), st, 0, 0.25, 0, m); add(box(0.35, 2.2, 0.3), st, 0, 1.6, 0, m); add(box(1.2, 0.3, 0.3), st, 0, 2.2, 0, m);
  add(new THREE.PlaneGeometry(0.7, 0.45), toon({ map: P.tex(plaqueT()) }), 0, 1.1, 0.176, m, { cast: false });
  for (let i = 0; i < 9; i++) { const a = i * 0.7, fx = Math.cos(a) * 0.6, fz = 0.7 + Math.sin(a) * 0.15; add(new THREE.CylinderGeometry(0.01, 0.01, 0.3, 4), M2.grassD, fx, 0.15, fz, m, { cast: false }); add(new THREE.SphereGeometry(0.035, 6, 4), toon({ color: ['#e04a4a', '#f2f2f2', '#e8c040'][i % 3] }), fx, 0.3, fz, m, { cast: false }); }
  for (const [x, z] of [[-1.4, -1.0], [1.4, -1.0], [-1.4, 1.4], [1.4, 1.4]]) add(box(0.08, 0.6, 0.08), M2.woodD, x, 0.3, z, m);
  for (const [x, z, w, d] of [[0, -1.0, 2.8, 0.05], [0, 1.4, 2.8, 0.05], [-1.4, 0.2, 0.05, 2.4], [1.4, 0.2, 0.05, 2.4]]) add(box(w, 0.05, d), M2.wood, x, 0.45, z, m);
  // birches, tree lines, grass tufts
  const r = P.rng(12); const tuft = merge([tr(new THREE.ConeGeometry(0.035, 0.5, 3), 0, 0.25, 0), tr(new THREE.ConeGeometry(0.03, 0.4, 3), 0.06, 0.2, 0.04), tr(new THREE.ConeGeometry(0.03, 0.45, 3), -0.05, 0.22, -0.03), tr(new THREE.ConeGeometry(0.03, 0.35, 3), 0.02, 0.17, -0.07)]);
  const N = 2600, im = new THREE.InstancedMesh(tuft, toon({ color: '#5e7a46' }), N); im.userData.ndSkip = true; const m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const a = r() * 6.28, d = 1.5 + Math.pow(r(), 1.6) * 60, x = Math.cos(a) * d, z = Math.sin(a) * d; m4.makeRotationY(r() * 6).setPosition(x, hm(x, z), z); im.setMatrixAt(i, m4); } mem.add(im); window.__tufts = im;
  const lpine = window.__pineGeo;
  const tl = []; for (let i = 0; i < 1400; i++) { const a = -Math.PI / 2 + (r() - 0.5) * 2.6, d = 120 + r() * 200, x = Math.cos(a) * d, z = Math.sin(a) * d; tl.push([x, z]); }
  const ip = new THREE.InstancedMesh(lpine, toon({ color: '#3a5a3e' }), tl.length); tl.forEach(([x, z], i) => { const s = 0.8 + r() * 0.6; m4.makeScale(s, s, s).setPosition(x, hm(x, z), z); ip.setMatrixAt(i, m4); }); ip.castShadow = true; mem.add(ip);
  for (let i = 0; i < 7; i++) { const x = -30 + i * 9 + r() * 4, z = -18 - r() * 8, g2 = new THREE.Group(); g2.position.set(x, hm(x, z), z); mem.add(g2);
    add(new THREE.CylinderGeometry(0.22, 0.3, 2.4, 6), M2.trunk, 0, 1.2, 0, g2); add(window.__pineGeo, toon({ color: '#3a5a40' }), 0, 0, 0, g2).scale.setScalar(0.9 + r() * 0.3); }
  window.__hm = hm;
}
// clouds: painted billboards (follow camera) -- day only
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const cg = c.getContext('2d'); cg.filter = 'blur(10px)';
    for (let k = 0; k < 26; k++) { const rad = 40 + r() * 55, x = 300 + (r() + r() + r() - 1.5) * 220, y = 235 + (r() + r() - 1) * 30 - Math.max(0, 110 - Math.abs(x - 300)) * 0.45 * r();
      const gr = cg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    cg.globalCompositeOperation = 'source-atop'; const sh = cg.createLinearGradient(0, 150, 0, 320); sh.addColorStop(0, 'rgba(170,176,200,0)'); sh.addColorStop(1, 'rgba(150,156,186,.55)'); cg.fillStyle = sh; cg.fillRect(0, 0, 600, 400);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false, color: '#f2f4fa', opacity: 0.9 }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.userData.off = [Math.cos(a) * d, 200 + r() * 180, Math.sin(a) * d]; m.scale.setScalar(200 + r() * 160);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
// ---------- cards ----------
const CW = 1200, CH = 2000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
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
    c += (fract(sin(dot(vUv*res + seed, vec2(12.9898,78.233)))*43758.5453) - .5) * .022;
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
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
  for (const g of glows) { g.visible = L.candles !== false; g.material.opacity = (L.candleGlow ?? 0.7) * (0.85 + 0.15 * Math.sin(f * 0.9 + g.id2 * 1.7)) * (Wd.glowMul ?? 1); }
  beamMat.opacity = L.beamOp ?? 0.1;
  const lit = Wd.lit ?? 0; winMeshes.forEach((w, i) => { w.material = i < lit ? M2.winLit : M2.winDark; });
  window.__sil.visible = !!Wd.sil; if (Wd.sil) window.__sil.position.x = Wd.sil.x; for (const m of window.__uw) m.visible = Wd.upLit !== false;
  for (const sp of smoke) { const t = (f * 0.0045 + sp.userData.ph) % 1, s0 = sp.userData.src; sp.visible = !!Wd.smoke; sp.position.set(s0[0] + t * 7, s0[1] + t * 13, s0[2] + t * 2); sp.scale.setScalar(1.5 + t * 7); sp.material.opacity = 0.5 * (1 - t) * Math.min(1, t * 6) * (Wd.smoke || 0); }
  snowPts.visible = !!Wd.snow; if (Wd.snow) { const a = snowPts.geometry.attributes.position, b0 = snowPts.userData.base; const md = (v, n) => ((v % n) + n) % n;
    for (let i = 0; i < a.count; i++) { a.array[i * 3] = cp.x - 30 + md(b0[i * 3] + 0.4 * Math.sin(f * 0.03 + i) - cp.x + f * 0.02, 60); a.array[i * 3 + 1] = cp.y - 12 + md(b0[i * 3 + 1] - f * 0.06 * (0.7 + (i % 5) * 0.1) - cp.y, 40); a.array[i * 3 + 2] = cp.z - 30 + md(b0[i * 3 + 2] - cp.z, 60); }
    a.needsUpdate = true; snowPts.material.size = Wd.snowSize || 0.07; snowPts.material.opacity = 0.85 * Wd.snow; }
  { const a = dust.geometry.attributes.position, b0 = dust.userData.base; for (let i = 0; i < a.count; i++) { a.array[i * 3 + 1] = b0[i * 3 + 1] + 0.15 * Math.sin(f * 0.02 + i); a.array[i * 3] = b0[i * 3] + 0.1 * Math.sin(f * 0.013 + i * 2); } a.needsUpdate = true; }
  prints.visible = !!Wd.prints;
  ceilShadow.material.opacity = Wd.ceil ? Wd.ceil.op : 0; if (Wd.ceil) ceilShadow.position.x = Wd.ceil.x;
  for (const w of roomWin) w.material.color.set(Wd.roomDay ? '#c8d4e4' : '#141c2e');
  window.__dishes.visible = !!Wd.dishes; window.__news.visible = !!Wd.news;
  window.__fire.material.color.setHSL(0.06, 1, 0.5 + 0.08 * Math.sin(f * 0.7)); window.__fire.visible = Wd.fire !== false;
  hatchGlowMat.opacity = Wd.hatch || 0; window.__hatchBeam.visible = (Wd.hatch || 0) > 0;
  rope.visible = !!Wd.rope;
  window.__gapSpot.intensity = Wd.gapLight ?? 0; window.__gapSpot.visible = !!Wd.gapLight; window.__loftLamp.visible = !!Wd.loftLamp; window.__gapBeam.material.opacity = Wd.beamOp ?? 0.16 * (Wd.gapLight ? 1 : 0.4); window.__loftLamp.intensity = Wd.loftLamp ?? 0;
  lantG.visible = !!Wd.lantern; if (Wd.lantern) { lantG.position.set(...Wd.lantern); lantG.material.opacity = 0.75 + 0.1 * Math.sin(f * 0.8); lantG.scale.setScalar(Wd.lanternS || 2.2); }
  lantG.visible = !!Wd.lantern; if (Wd.lantern) { lantG.position.set(...Wd.lantern); lantG.material.opacity = 0.75 + 0.1 * Math.sin(f * 0.8); lantG.scale.setScalar(Wd.lanternS || 2.2); }
  cows.forEach((h, i) => { h.rotation.z = -0.35 + 0.12 * Math.sin(f * 0.12 + i * 1.7); });
  ghost.visible = !!Wd.ghost; window.__g = ghost; if (Wd.ghost) { ghost.material.opacity = Wd.ghost.op; ghost.position.set(...Wd.ghost.pos); ghost.lookAt(cp.x, Wd.ghost.pos[1], cp.z); }
  yardShade.visible = !!Wd.shade; if (Wd.shade) { yardShade.position.set(...Wd.shade.pos); yardShade.scale.setScalar(Wd.shade.s || 1); yardShade.material.opacity = Wd.shade.op ?? 0.8; yardShade.lookAt(cp.x, Wd.shade.pos[1], cp.z); }
}
const clamp01 = (x) => Math.max(0, Math.min(1, x));


function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.blob !== 0) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? a.y) + 0.03, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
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
  for (const sp of smoke) sp.material.rotation = 0;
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
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
