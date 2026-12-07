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
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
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
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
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
// ---- painted textures (local) ----
const goldMosaic = () => { const [c, g] = cvs(512, 512), r = P.rng(41); g.fillStyle = '#c99a3a'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 8) for (let x = 0; x < 512; x += 8) { g.fillStyle = `hsl(${40 + r() * 8},${55 + r() * 20}%,${46 + r() * 18}%)`; g.fillRect(x + 1, y + 1, 6, 6); }
  g.strokeStyle = '#7a1e22'; g.lineWidth = 18; g.beginPath(); g.arc(256, 330, 170, Math.PI, 0); g.stroke(); g.strokeStyle = '#2a4a8a'; g.lineWidth = 8; g.beginPath(); g.arc(256, 330, 196, Math.PI, 0); g.stroke();
  g.fillStyle = '#f4ecd0'; for (const [x, y] of [[120, 120], [392, 120], [256, 70], [180, 230], [332, 230]]) { g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? 7 : 16; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  return c; };
const cosmati = () => { const [c, g] = cvs(512, 512); g.fillStyle = '#e8e0cc'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 128, y = j * 128; g.fillStyle = (i + j) % 2 ? '#8a2a2a' : '#2f5a4a'; g.beginPath(); g.moveTo(x + 64, y + 14); g.lineTo(x + 114, y + 64); g.lineTo(x + 64, y + 114); g.lineTo(x + 14, y + 64); g.fill();
    g.fillStyle = '#d8cfb8'; g.beginPath(); g.arc(x + 64, y + 64, 18, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(90,80,60,.5)'; g.lineWidth = 3; for (let k = 0; k <= 512; k += 128) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k, 512); g.stroke(); g.beginPath(); g.moveTo(0, k); g.lineTo(512, k); g.stroke(); }
  return c; };
const brick = (seed = 3) => { const [c, g] = cvs(512, 512), r = P.rng(seed); g.fillStyle = '#b89a78'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 24) for (let x = (y / 24) % 2 ? -32 : 0; x < 512; x += 64) { g.fillStyle = `hsl(${14 + r() * 10},${40 + r() * 15}%,${46 + r() * 12}%)`; g.fillRect(x + 2, y + 2, 60, 20); }
  return c; };
const parchment = (lines, strike = false) => { const [c, g] = cvs(512, 384); g.fillStyle = '#efe0bc'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#b89a6a'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 368);
  g.fillStyle = '#3a2418'; g.textAlign = 'center'; g.font = 'bold 64px Georgia, serif'; g.fillText(lines[0], 256, 110);
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 5; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(70, 170 + k * 36); g.lineTo(442 - (k % 2) * 60, 170 + k * 36); g.stroke(); }
  g.fillStyle = '#b8282b'; g.beginPath(); g.arc(420, 320, 34, 0, 7); g.fill(); return c; };
const mapTex = () => { const [c, g] = cvs(512, 384), r = P.rng(8); g.fillStyle = '#e8d6a8'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#8a6a3a'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 372);
  g.fillStyle = '#c9b07a'; g.beginPath(); g.moveTo(60, 60); for (let k = 0; k < 12; k++) g.lineTo(80 + k * 30 + r() * 20, 80 + Math.sin(k) * 40 + r() * 30); g.lineTo(440, 330); g.lineTo(90, 320); g.fill();
  g.strokeStyle = '#4a7aa8'; g.lineWidth = 6; g.beginPath(); g.moveTo(120, 40); g.bezierCurveTo(220, 160, 160, 240, 300, 360); g.stroke();
  g.fillStyle = '#b8282b'; for (const [x, y] of [[230, 180], [330, 120], [180, 280]]) { g.beginPath(); g.arc(x, y, 9, 0, 7); g.fill(); } return c; };
const handTex = () => { const [c, g] = cvs(512, 512); g.lineJoin = 'round'; g.lineCap = 'round';
  const skin = '#ece8dc', ink = '#1f1a1e'; const fing = [[-90, -60, -150], [-30, -150, -175], [30, -160, -175], [90, -130, -160]];
  g.lineWidth = 64; g.strokeStyle = ink; for (const [x, , top] of fing) { g.beginPath(); g.moveTo(256 + x * 0.8, 260); g.lineTo(256 + x, 260 + top); g.stroke(); }
  g.beginPath(); g.moveTo(150, 330); g.lineTo(80, 250); g.stroke();
  g.lineWidth = 50; g.strokeStyle = skin; for (const [x, , top] of fing) { g.beginPath(); g.moveTo(256 + x * 0.8, 260); g.lineTo(256 + x, 260 + top); g.stroke(); }
  g.beginPath(); g.moveTo(150, 330); g.lineTo(80, 250); g.stroke();
  g.fillStyle = ink; g.beginPath(); g.ellipse(256, 340, 138, 118, 0, 0, 7); g.fill(); g.fillStyle = skin; g.beginPath(); g.ellipse(256, 340, 126, 106, 0, 0, 7); g.fill();
  g.fillStyle = '#d9a845'; g.beginPath(); g.ellipse(276, 150, 30, 18, 0, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 6; g.stroke();
  return c; };
const fingerShadow = () => { const [c, g] = cvs(256, 256); g.fillStyle = 'rgba(20,10,10,0.75)'; for (const [x, a] of [[70, -0.2], [128, 0], [186, 0.2]]) { g.save(); g.translate(x, 128); g.rotate(a); g.beginPath(); g.roundRect(-16, -70, 32, 140, 16); g.fill(); g.restore(); } return c; };
const banner = (lines) => { const [c, g] = cvs(512, 1024); g.fillStyle = '#7a1420'; g.fillRect(0, 0, 512, 1024); g.strokeStyle = '#d9a845'; g.lineWidth = 16; g.strokeRect(24, 24, 464, 976);
  g.fillStyle = '#f2d27a'; g.textAlign = 'center'; g.textBaseline = 'middle'; lines.forEach((t, i) => { g.font = `bold ${i === 2 ? 70 : 92}px Georgia, serif`; g.fillText(t, 256, 260 + i * 170); });
  g.beginPath(); g.moveTo(256, 820); g.lineTo(256, 940); g.moveTo(206, 860); g.lineTo(306, 860); g.lineWidth = 14; g.strokeStyle = '#f2d27a'; g.stroke(); return c; };
const portraitOf = (who) => { const [c, g] = cvs(600, 800); g.fillStyle = '#c9a040'; g.fillRect(0, 0, 600, 800); g.fillStyle = '#2a3a4a'; g.fillRect(36, 36, 528, 728);
  const [cc] = cvs(600, 1000); const pen = new T.Pen(cc.getContext('2d')); T.romanFront(pen, who, { expr: 'smile_closed', seed: 5 }); g.drawImage(cc, 0, 0, 600, 1000, -150, 30, 900, 1500);
  g.strokeStyle = '#8a6a2a'; g.lineWidth = 20; g.strokeRect(10, 10, 580, 780); return c; };

const M2 = {
  marble: toon({ map: texR(P.marble(10), 1, 1), color: '#f4efe4' }), cosmati: toon({ map: texR(cosmati(), 8, 16) }),
  gold: toon({ map: P.tex(goldMosaic()) }), wallIn: toon({ map: texR(P.plaster(8), 3, 2), color: '#e8dcc4' }),
  stone: toon({ map: texR(P.stone(4), 6, 3) }), stoneD: toon({ map: texR(P.stone(14, 30, 10, 48), 4, 2) }), brick: toon({ map: texR(brick(3), 3, 3) }),
  wood: toon({ color: '#6a4428' }), woodD: toon({ color: '#3e2818' }), gilt: toon({ color: '#d9a845' }), red: toon({ color: '#9a1e26' }), redCloth: toon({ color: '#b8282b' }),
  carpet: toon({ color: '#8a1e2a' }), terra: toon({ color: '#b8583a' }), terra2: toon({ color: '#a04a32' }), plaster: toon({ color: '#e6d2a8' }), plaster2: toon({ color: '#d8b888' }),
  pine: toon({ color: '#3f6b36' }), trunk: toon({ color: '#6a4a32' }), grass: toon({ color: '#6c8a42' }), grassN: toon({ color: '#3a4a3a' }), dirt: toon({ color: '#6a5038' }), dirtN: toon({ color: '#4a3a2a' }),
  tomb: toon({ color: '#a8a8a0' }), tombD: toon({ color: '#8a8a84' }), coffin: toon({ color: '#5a3a24' }), iron: toon({ color: '#3a3a40' }), cloth: toon({ color: '#ece6d6' }),
  water: toon({ map: texR(P3.water(5), 30, 6), color: '#c8d8e0' }), curtain: toon({ color: '#6a1420' }), flame: new THREE.MeshBasicMaterial({ color: '#ffd060' }), candle: toon({ color: '#f4eedc' }),
  winLight: new THREE.MeshBasicMaterial({ color: '#fff2d0' }), doorLight: new THREE.MeshBasicMaterial({ color: '#fff0d8' }),
};
const flameGlowTex = P.tex(P.radial('255,190,90', 0.9));
const glows = []; let glowId = 0;
const candleAt = (x, y, z, parent, s = 1, stick = 0) => {
  if (stick) add(new THREE.CylinderGeometry(0.04 * s, 0.05 * s, stick, 8), M2.iron, x, y + stick / 2, z, parent, { cast: false });
  const y0 = y + stick; add(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.3 * s, 10), M2.candle, x, y0 + 0.15 * s, z, parent, { cast: false });
  const fl = add(new THREE.SphereGeometry(0.035 * s, 8, 6), M2.flame, x, y0 + 0.34 * s, z, parent, { cast: false }); fl.scale.y = 1.8; fl.userData.ndSkip = true;
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTex, color: '#ffc070', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); gl.position.set(x, y0 + 0.36 * s, z); gl.scale.set(0.8 * s, 0.8 * s, 1); parent.add(gl); gl.userData.ndSkip = true; gl.id2 = glowId++; glows.push(gl); fl.userData.glow = gl; return fl; };
const beamMat = new THREE.MeshBasicMaterial({ color: '#fff0c8', transparent: true, opacity: 0.12, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
const beams = [];
const lightBeam = (x, y, z, len, rot, parent, w = 1.4) => { const m = add(new THREE.CylinderGeometry(w * 0.6, w, len, 12, 1, true), beamMat, x, y, z, parent, { cast: false }); m.rotation.set(rot[0], rot[1], rot[2]); m.userData.ndSkip = true; beams.push(m); return m; };
const throne = (parent, x, z, big = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); parent.add(g);
  add(tbox(1.25 * big, 0.55, 0.9, 1), M2.woodD, 0, 0.275, 0, g); add(box(1.1 * big, 0.08, 0.8), M2.redCloth, 0, 0.59, 0, g, { cast: false });
  add(tbox(1.3 * big, 2.5 * big, 0.16, 1), M2.woodD, 0, 1.25 * big, -0.48, g); add(box(1.0 * big, 1.6 * big, 0.04), M2.redCloth, 0, 1.45 * big, -0.39, g, { cast: false });
  for (const s of [-1, 1]) { add(box(0.12, 0.42, 0.9), M2.woodD, s * 0.62 * big, 0.76, 0, g); add(new THREE.SphereGeometry(0.09, 10, 8), M2.gilt, s * 0.62 * big, 1.0, 0.42, g); add(new THREE.SphereGeometry(0.1, 10, 8), M2.gilt, s * 0.6 * big, 2.5 * big, -0.48, g); }
  add(new THREE.ConeGeometry(0.16, 0.4, 4), M2.gilt, 0, 2.7 * big, -0.48, g); return g; };

// ===== 1. BASILICA COURTROOM (BAS) =====
const basG = new THREE.Group(); basG.position.set(...PL.BAS); world.add(basG);
{ const fl = add(new THREE.PlaneGeometry(15, 32), M2.cosmati, 0, 0, 1, basG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const cp = add(new THREE.PlaneGeometry(1.8, 22), M2.carpet, 0, 0.01, 4, basG, { cast: false }); cp.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) {
    for (let z = -9; z <= 14; z += 3) { add(new THREE.CylinderGeometry(0.34, 0.38, 5.6, 16), M2.marble, s * 3.9, 2.9, z, basG); add(tbox(0.95, 0.3, 0.95, 1), M2.marble, s * 3.9, 0.15, z, basG); add(tbox(0.95, 0.35, 0.95, 1), M2.gilt, s * 3.9, 5.85, z, basG); }
    add(tbox(0.5, 5.6, 26, 3), M2.wallIn, s * 3.9, 8.8, 2.5, basG); // clerestory wall
    for (let z = -7.5; z <= 12; z += 3) { add(box(0.1, 1.9, 1.1), M2.winLight, s * 3.62, 9.2, z, basG, { cast: false }); }
    add(tbox(0.4, 6.2, 28, 3), M2.wallIn, s * 7.4, 3.1, 2, basG); add(box(3.6, 0.3, 28), M2.woodD, s * 5.6, 6.1, 2, basG, { cast: false });
    for (let z = -7.5; z <= 12; z += 3) add(box(0.1, 1.6, 0.9), M2.winLight, s * 7.18, 4.2, z, basG, { cast: false });
    // benches with seated clergy (cards are placed by story)
    add(tbox(0.55, 0.5, 9, 1), M2.wood, s * 2.5, 0.25, 2.5, basG); add(tbox(0.12, 1.0, 9, 1), M2.wood, s * 2.8, 0.5, 2.5, basG);
    // tall iron candelabra near the throne
    for (const z of [-7.2, -4.2]) candleAt(s * 1.9, 0, z, basG, 1.6, 1.5);
    // god-ray beams from the clerestory windows
    for (const z of [-4.5, 1.5]) lightBeam(-s * 1.6, 5.2, z, 9.5, [0, 0, s * 0.55], basG, 1.0);
  }
  add(tbox(8.3, 0.5, 30, 3), M2.woodD, 0, 11.8, 2.5, basG, { cast: false }); for (let z = -11; z <= 16; z += 2) { } for (let z = -11; z <= 16; z += 2) add(box(8, 0.35, 0.3), M2.wood, 0, 11.45, z, basG);
  // apse wall with gold mosaic + dais + altar
  add(box(7.8, 11.5, 0.4), M2.gold, 0, 5.75, -12.2, basG); add(tbox(15, 6.2, 0.4, 3), M2.wallIn, 0, 3.1, -12.4, basG);
  add(tbox(7.6, 0.2, 3.2, 1), M2.marble, 0, 0.1, -10.4, basG); add(tbox(7.2, 0.2, 2.6, 1), M2.marble, 0, 0.3, -10.7, basG);
  add(tbox(2.0, 1.0, 0.9, 1), M2.marble, 0, 0.9, -11.2, basG); add(box(2.1, 0.06, 1.0), M2.redCloth, 0, 1.43, -11.2, basG);
  for (const x of [-0.7, 0.7]) candleAt(x, 1.46, -11.2, basG, 1.2);
  // entrance doors (open, bright outside)
  add(box(3.2, 5.0, 0.1), M2.doorLight, 0, 2.5, 17.2, basG, { cast: false }); add(tbox(15, 12, 0.5, 3), M2.wallIn, 0, 6, 17.5, basG, { cast: false });
}
// the synod banner (hidden until the title beat)
const synBanner = add(new THREE.PlaneGeometry(2.4, 4.8), toon({ map: P.tex(banner(['CADAVER', 'SYNOD', 'ROMA · 897'])), side: THREE.DoubleSide }), 0, 5.6, -11.9, basG, { cast: false });
const courtThrone = throne(basG, 0, -8.0, 1.05);
const tbMat = new THREE.MeshBasicMaterial({ color: '#fff4d0', transparent: true, opacity: 0.22, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
const throneBeam = add(new THREE.CylinderGeometry(0.9, 1.3, 13, 16, 1, true), tbMat, 1.6, 6.0, -7.4, basG, { cast: false }); throneBeam.rotation.z = 0.28; throneBeam.userData.ndSkip = true;
// verdict table + papers in the court (right side)
// ===== 2. PAPAL CHAMBER (CH) =====
const chG = new THREE.Group(); chG.position.set(...PL.CH); world.add(chG);
const chamberTable = new THREE.Group(); chamberTable.position.set(0, 0, -0.6); chG.add(chamberTable);
const docs = [], docMats = [];
{ const fl = add(new THREE.PlaneGeometry(12, 12), toon({ map: texR(P.planks(31), 3, 3), color: '#a8805a' }), 0, 0, 0, chG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(tbox(12, 6, 0.4, 3), M2.stoneD, 0, 3, -5.2, chG); for (const s of [-1, 1]) add(tbox(0.4, 6, 12, 3), M2.stoneD, s * 5.2, 3, 0, chG);
  for (const x of [-3.2, 3.2]) { add(box(1.4, 5.4, 0.25), M2.curtain, x, 2.9, -4.9, chG); add(box(1.2, 3.0, 0.06), new THREE.MeshBasicMaterial({ color: '#ffe0a8' }), x, 3.0, -5.0, chG, { cast: false }); }
  for (const z of [-4, -1, 2]) add(box(0.3, 0.4, 10.4), M2.woodD, 0, 5.8, z * 0 + 0, chG);
  for (let x = -4.5; x <= 4.5; x += 1.8) add(box(0.3, 0.35, 10.4), M2.woodD, x, 5.85, 0, chG);
  // the portrait of Formosus
  add(new THREE.PlaneGeometry(1.5, 2.0), toon({ map: P.tex(portraitOf('formosus')) }), 0, 2.7, -4.98, chG, { cast: false });
  // doorway on the right wall with light
  add(box(0.1, 2.6, 1.4), M2.doorLight, 4.98, 1.3, 2.2, chG, { cast: false });
  // big table
  add(tbox(2.6, 0.1, 1.3, 1), M2.woodD, 0, 0.98, 0, chamberTable); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(box(0.12, 0.95, 0.12), M2.woodD, sx * 1.15, 0.47, sz * 0.5, chamberTable);
  const mp = add(new THREE.PlaneGeometry(0.9, 0.68), toon({ map: P.tex(mapTex()) }), -0.6, 1.035, 0.05, chamberTable, { cast: false }); mp.rotation.x = -Math.PI / 2; mp.rotation.z = 0.1;
  for (let i = 0; i < 4; i++) { const mat = toon({ map: P.tex(parchment([['FORMOSUS', 'DECRETUM', 'EPISTOLA', 'FORMOSUS'][i]])) }); docMats.push(mat); const d = add(new THREE.PlaneGeometry(0.5, 0.375), mat, 0.35 + (i % 2) * 0.55, 1.037 + i * 0.002, -0.3 + Math.floor(i / 2) * 0.45, chamberTable, { cast: false }); d.rotation.x = -Math.PI / 2; d.rotation.z = (i - 1.5) * 0.12; docs.push(d); }
  for (let i = 0; i < 3; i++) add(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 10), toon({ color: '#efe0bc' }), -1.0 + i * 0.12, 1.08, -0.45, chamberTable).rotation.z = Math.PI / 2;
  const q = add(new THREE.CylinderGeometry(0.006, 0.006, 0.3, 6), M2.candle, 0.9, 1.12, 0.35, chamberTable); q.rotation.z = -0.5;
  for (const x of [-1.1, 1.1]) candleAt(x, 1.03, -0.45, chamberTable, 1.0);
  for (const x of [-3.6, 3.6]) candleAt(x, 0, -3.6, chG, 1.6, 1.4);
}
// strike-through stroke on the first document + the corpse hand + 3 finger shadows
const strike = add(new THREE.PlaneGeometry(0.42, 0.03), new THREE.MeshBasicMaterial({ color: '#1a1010' }), 0.35, 1.045, -0.3 - 0.07, chamberTable, { cast: false }); strike.rotation.x = -Math.PI / 2; strike.rotation.z = 0.18;
const linen = add(new THREE.PlaneGeometry(0.95, 0.5), toon({ color: '#ece4d2' }), -0.2, 1.036, 0.34, chamberTable, { cast: false }); linen.rotation.x = -Math.PI / 2;
const handP = add(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(handTex()), transparent: true, alphaTest: 0.4 }), -0.4, 1.04, 0.33, chamberTable, { cast: false }); handP.rotation.x = -Math.PI / 2;
const fshad = add(new THREE.PlaneGeometry(0.4, 0.4), new THREE.MeshBasicMaterial({ map: P.tex(fingerShadow()), transparent: true, depthWrite: false }), -0.02, 1.041, 0.36, chamberTable, { cast: false }); fshad.rotation.x = -Math.PI / 2; fshad.userData.ndSkip = true;

// ===== 3. ROME exterior (ROME) =====
const romeG = new THREE.Group(); romeG.position.set(...PL.ROME); world.add(romeG);
const house = (x, z, w, d, h, rot, i, parent = romeG) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; parent.add(g);
  add(tbox(w, h, d, 3), [M2.plaster, M2.plaster2, M2.brick][i % 3], 0, h / 2, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.4, 2.2, 4), [M2.terra, M2.terra2][i % 2], 0, h + 1.1, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  for (let k = 0; k < Math.floor(w / 2.2); k++) for (let fl = 0; fl < Math.floor(h / 3); fl++) add(box(0.7, 1.0, 0.1), M2.woodD, -w / 2 + 1.3 + k * 2.2, 1.6 + fl * 3, d / 2 + 0.03, g, { cast: false });
  return g; };
{ const gr = add(new THREE.PlaneGeometry(380, 380), M2.dirt, 0, 0, 0, romeG, { cast: false }); gr.rotation.x = -Math.PI / 2;
  const pz = add(new THREE.PlaneGeometry(30, 40), toon({ map: texR(P3.cobble(), 10, 14) }), 0, 0.01, 6, romeG, { cast: false }); pz.rotation.x = -Math.PI / 2;
  // the great church (facade faces +z at z=-10)
  const ch = new THREE.Group(); ch.position.set(0, 0, -22); romeG.add(ch);
  add(tbox(16, 13, 24, 3), M2.brick, 0, 6.5, 0, ch); const gb = add(new THREE.CylinderGeometry(9.6, 9.6, 24, 3, 1), M2.terra, 0, 13 + 2.4, 0, ch); gb.rotation.x = Math.PI / 2; gb.rotation.z = Math.PI / 2; gb.scale.set(0.5, 1, 1);
  add(tbox(16.4, 1.2, 4, 2), M2.marble, 0, 7.6, 13.6, ch); for (let k = -3; k <= 3; k++) add(new THREE.CylinderGeometry(0.4, 0.45, 7, 14), M2.marble, k * 2.3, 3.5, 14.8, ch);
  for (let k = 0; k < 4; k++) add(tbox(18 - k * 0.6, 0.3, 1.2, 2), M2.marble, 0, 0.15 + k * 0.3, 17 - k * 0.6, ch);
  add(box(3, 5, 0.2), M2.woodD, 0, 2.5, 12.05, ch); add(new THREE.CircleGeometry(1.6, 24), toon({ color: '#3a4a7a' }), 0, 10.5, 12.06, ch, { cast: false });
  // campanile
  const ct = new THREE.Group(); ct.position.set(11, 0, -14); romeG.add(ct); add(tbox(4.4, 28, 4.4, 3), M2.brick, 0, 14, 0, ct);
  for (let fl = 0; fl < 4; fl++) for (const s of [-1, 1]) add(box(0.8, 1.6, 0.1), M2.woodD, s * 0.9, 12 + fl * 4, 2.23, ct, { cast: false });
  const tr = add(new THREE.ConeGeometry(3.4, 4, 4), M2.terra, 0, 30, 0, ct); tr.rotation.y = Math.PI / 4;
  // streets of houses
  const r = P.rng(12); let i = 0;
  for (const s of [-1, 1]) for (let z = -6; z < 60; z += 9) house(s * (15 + r() * 3), z + r() * 2, 8 + r() * 3, 8, 7 + r() * 6, s > 0 ? -Math.PI / 2 : Math.PI / 2, i++);
  for (let k = 0; k < 70; k++) { const a = r() * Math.PI * 2, d = 45 + r() * 110; house(Math.cos(a) * d, Math.sin(a) * d - 20, 7 + r() * 5, 7 + r() * 4, 6 + r() * 10, r() * 3, i++); }
  // domes + distant old St Peter's on the hill
  for (const [x, z, rr] of [[-40, -60, 7], [55, -40, 5], [30, 70, 6]]) { add(new THREE.CylinderGeometry(rr, rr, 8, 20), M2.plaster2, x, 4, z, romeG); add(new THREE.SphereGeometry(rr, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#9aa4a8' }), x, 8, z, romeG); }
  const hill = add(new THREE.SphereGeometry(60, 24, 12), M2.grass, -60, -40, -230, romeG, { cast: false }); hill.scale.y = 0.5;
  const sp = new THREE.Group(); sp.position.set(-60, 0, -215); romeG.add(sp); add(tbox(30, 18, 50, 4), M2.plaster, 0, 9, 0, sp); const spr = add(new THREE.ConeGeometry(28, 8, 4), M2.terra, 0, 22, 0, sp); spr.rotation.y = Math.PI / 4; spr.scale.z = 1.6; add(tbox(6, 34, 6, 3), M2.brick, 20, 17, 10, sp);
  for (let k = 0; k < 18; k++) { const x = (r() - 0.5) * 140, z = -30 - r() * 120; if (Math.abs(x) < 20 && z > -40) continue; add(new THREE.CylinderGeometry(0.25, 0.35, 7, 6), M2.trunk, x, 3.5, z, romeG); const cn = add(new THREE.SphereGeometry(3.2, 12, 8), M2.pine, x, 7.6, z, romeG); cn.scale.y = 0.45; }
}

// ===== 4. CEMETERY at night (GRAVE) =====
const grG = new THREE.Group(); grG.position.set(...PL.GRAVE); world.add(grG);
const coffinLid = new THREE.Group();
{ // ground made of slabs around a pit (1.4 x 2.6, 0.5 deep) at local origin
  const slab = (x, z, w, d) => add(tbox(w, 0.6, d, 2), M2.grassN, x, -0.3, z, grG, { cast: false });
  slab(0, -41.3, 160, 80); slab(0, 41.3, 160, 80); slab(-40.7, 0, 80, 2.6); slab(40.7, 0, 80, 2.6);
  add(box(1.4, 0.05, 2.6), M2.dirtN, 0, -0.55, 0, grG, { cast: false });
  // coffin in the pit
  add(tbox(0.8, 0.36, 2.1, 1), M2.coffin, 0, -0.35, 0, grG); add(box(0.7, 0.02, 2.0), toon({ color: '#d8ccb0' }), 0, -0.5, 0, grG, { cast: false });
  coffinLid.position.set(-0.4, -0.15, 0); grG.add(coffinLid); add(tbox(0.84, 0.07, 2.14, 1), M2.coffin, 0.42, 0.035, 0, coffinLid); add(box(0.08, 0.02, 0.6), M2.gilt, 0.42, 0.08, -0.3, coffinLid); add(box(0.3, 0.02, 0.08), M2.gilt, 0.42, 0.08, -0.45, coffinLid);
  // dirt mound
  const md = add(new THREE.SphereGeometry(1.2, 14, 8), M2.dirtN, 1.6, -0.2, 0.2, grG); md.scale.set(0.8, 0.5, 1.4);
  // tombstones + crypts + twisted trees
  const r = P.rng(31);
  for (let k = 0; k < 40; k++) { const x = (r() - 0.5) * 30, z = -2 - r() * 26; if (Math.abs(x) < 1.6 && z > -4) continue; const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.set(0, (r() - 0.5) * 0.4, (r() - 0.5) * 0.25); grG.add(g);
    const h = 0.7 + r() * 0.6; add(tbox(0.6, h, 0.16, 1), r() < 0.5 ? M2.tomb : M2.tombD, 0, h / 2, 0, g); const tp = add(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 16, 1, false, 0, Math.PI), r() < 0.5 ? M2.tomb : M2.tombD, 0, h, 0, g); tp.rotation.set(Math.PI / 2, 0, -Math.PI / 2); tp.rotation.order = 'ZXY'; }
  for (const [x, z] of [[-5, -9], [6, -14], [-9, -20]]) { const g = new THREE.Group(); g.position.set(x, 0, z); grG.add(g); add(tbox(2.6, 2.4, 3, 2), M2.tomb, 0, 1.2, 0, g); const rf = add(new THREE.ConeGeometry(2.2, 1.2, 4), M2.tombD, 0, 3.0, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 1.2); add(box(1, 1.6, 0.1), M2.iron, 0, 0.8, 1.52, g); }
  for (const [x, z, s] of [[-3.2, -3, 1], [4, -6, 1.3], [-7, -14, 1.5]]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); grG.add(g); const t = add(new THREE.CylinderGeometry(0.12, 0.22, 2.6, 7), M2.woodD, 0, 1.3, 0, g); t.rotation.z = 0.15;
    for (const [a, l, y] of [[0.9, 1.4, 2.2], [-1.1, 1.2, 1.9], [0.4, 1.0, 2.6], [-0.5, 0.9, 2.5]]) { const b = add(new THREE.CylinderGeometry(0.03, 0.07, l, 6), M2.woodD, Math.sin(a) * l / 2 + 0.2, y + Math.cos(a) * l / 2, 0, g); b.rotation.z = -a; } }
  // torches on poles around the grave
  for (const [x, z] of [[-1.3, 1.5], [1.4, -1.6], [-1.5, -1.8]]) candleAt(x, 0, z, grG, 2.6, 1.3);
}

// ===== 5. TIBER river (TIBER) =====
const tbG = new THREE.Group(); tbG.position.set(...PL.TIBER); world.add(tbG);
const bundle = new THREE.Group(); tbG.add(bundle);
{ const w = add(new THREE.PlaneGeometry(400, 24), M2.water, 0, -0.7, 0, tbG, { cast: false }); w.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { add(tbox(400, 1.6, 120, 3), M2.grass, 0, -0.8, s * (12 + 60), tbG, { cast: false }); add(tbox(400, 1.4, 0.6, 2), M2.stone, 0, -0.5, s * 12.1, tbG, { cast: false }); }
  // stone bridge
  const br = new THREE.Group(); br.position.set(-16, 0, 0); tbG.add(br); add(tbox(6, 0.8, 28, 2), M2.stone, 0, 3.0, 0, br);
  for (const z of [-6, 0, 6]) add(tbox(5.4, 3.6, 1.6, 2), M2.stone, 0, 1.0, z, br); for (const s of [-1, 1]) add(tbox(0.3, 0.6, 28, 2), M2.stone, s * 2.85, 3.7, 0, br);
  // round fortress on the far bank + houses
  add(new THREE.CylinderGeometry(11, 12, 14, 32), M2.stone, -40, 7, -38, tbG); add(new THREE.CylinderGeometry(7, 7, 6, 24), M2.plaster2, -40, 17, -38, tbG); add(tbox(5, 6, 5, 2), M2.brick, -40, 23, -38, tbG);
  const r = P.rng(55); for (let k = 0; k < 24; k++) house(-10 + k * 7 + r() * 2, -22 - r() * 6, 6 + r() * 3, 6, 6 + r() * 7, 0, k, tbG);
  for (let k = 0; k < 8; k++) { const x = -60 + k * 5 + r() * 3, z = 26 + r() * 8; add(new THREE.CylinderGeometry(0.2, 0.3, 6, 6), M2.trunk, x, 3, z, tbG); const cn = add(new THREE.SphereGeometry(2.6, 12, 8), M2.pine, x, 6.4, z, tbG); cn.scale.y = 0.45; }
  // the wrapped bundle (cloth-covered body)
  const bd = add(new THREE.CapsuleGeometry(0.28, 1.4, 6, 12), M2.cloth, 0, 0, 0, bundle); bd.rotation.z = Math.PI / 2;
  for (const x of [-0.5, 0, 0.5]) { const rp = add(new THREE.TorusGeometry(0.285, 0.025, 6, 16), toon({ color: '#8a6a3a' }), x, 0, 0, bundle, { cast: false }); rp.rotation.y = Math.PI / 2; }
}

// ===== 6. PRISON corridor (PRISON) =====
const prG = new THREE.Group(); prG.position.set(...PL.PRISON); world.add(prG);
{ const fl = add(new THREE.PlaneGeometry(4, 40), toon({ map: texR(P.stone(24, 30, 10, 40), 2, 16) }), 0, 0, -8, prG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { add(tbox(0.4, 3.6, 40, 2), M2.stoneD, s * 1.9, 1.8, -8, prG); for (let z = 6; z > -22; z -= 5) { add(box(0.08, 2.1, 1.0), M2.woodD, s * 1.68, 1.05, z, prG, { cast: false }); add(box(0.06, 0.08, 0.6), M2.iron, s * 1.63, 1.6, z, prG, { cast: false }); candleAt(s * 1.55, 0, z - 2.5, prG, 2.0, 1.6); } }
  add(tbox(4.2, 0.4, 40, 2), M2.stoneD, 0, 3.8, -8, prG, { cast: false });
  // cell at the far end: bars at z=-20, cell behind (z -20..-24)
  for (let x = -1.6; x <= 1.61; x += 0.22) add(new THREE.CylinderGeometry(0.045, 0.045, 3.4, 6), M2.iron, x, 1.7, -20, prG);
  for (const y of [0.4, 3.2]) add(box(3.4, 0.08, 0.08), M2.iron, 0, y, -20, prG);
  add(tbox(4.2, 3.6, 0.4, 2), M2.stoneD, 0, 1.8, -24.2, prG); add(box(0.6, 0.5, 0.1), new THREE.MeshBasicMaterial({ color: '#9ab8e0' }), 0.6, 2.9, -23.98, prG, { cast: false });
  const st = add(new THREE.SphereGeometry(0.9, 10, 6), toon({ color: '#c9a860' }), -0.9, -0.3, -23, prG); st.scale.set(1, 0.5, 0.7);
  candleAt(1.2, 0, -22.8, prG, 1.0, 0.5);
}
// clouds: painted billboards far away (no fog, no ink) -- day only
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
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
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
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
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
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
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  skyU.stars.value = L.stars || 0;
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
  const night = !!L.night;
  for (const c of clouds) c.visible = !night && (L.clouds !== false);
  for (const g of glows) { g.visible = L.candles !== false; g.material.opacity = (L.candleGlow ?? 0.7) * (0.8 + 0.2 * Math.sin(f * 0.9 + g.id2 * 1.7)) * (Wd.glowMul ?? 1); }
  beamMat.opacity = L.beamOp ?? 0.1; for (const b of beams) b.visible = (L.beamOp ?? 0.1) > 0;
  throneBeam.visible = !!Wd.throneBeam;
  synBanner.visible = !!Wd.banner; if (Wd.banner) { synBanner.scale.y = Math.max(0.01, Wd.banner); synBanner.position.y = 8.0 - 2.4 * Wd.banner; }
  coffinLid.rotation.z = (Wd.lid || 0) * 1.9;
  strike.visible = (Wd.strike || 0) > 0; strike.scale.x = Math.max(0.001, Wd.strike || 0); strike.position.x = 0.35 - 0.21 * (1 - (Wd.strike || 0));
  handP.visible = fshad.visible = linen.visible = !!Wd.hand; fshad.material.opacity = Wd.shadows || 0;
  bundle.visible = !!Wd.bundle; if (Wd.bundle) { bundle.position.set(...Wd.bundle.pos); bundle.rotation.set(Wd.bundle.rx || 0, Wd.bundle.ry || 0, Wd.bundle.rz || 0); }
  M2.water.map.offset.x = f * 0.003;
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
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
