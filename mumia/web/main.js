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
M.cobble = toon({ map: texR(P3.cobble(), 120, 120) });
M.timber = [0, 1, 2, 3].map((i) => toon({ map: P.tex(P4.timber(i + 1, ['#efe3c8', '#f2d9b0', '#e6e0d0', '#f0e8d8'][i], ['#4a3020', '#5a3a24', '#3a2a1e', '#6a4428'][i])) }));
M.plasterIn = toon({ map: P.tex(P4.plasterWall(2, [34, 38, 74])) });
M.floor = toon({ map: texR(P.planks(31), 3, 3), color: '#d8b48a' });
M.shelf = toon({ map: P.tex(P.planks(5)), color: '#a87a52' });
M.glassCols = ['#4a8a6a', '#3a5f9a', '#9a4a3a', '#c9a040', '#6a4a8a', '#4a7a8a', '#8a6a3a'].map((c) => toon({ color: c }));
M.lid = toon({ color: '#5a3a24' }); M.cork = toon({ color: '#b08a5a' });
M.velvet = toon({ color: '#8a1e2a' }); M.goldM = toon({ color: '#d9a845' }); M.brass = toon({ color: '#c09040' });
M.bone = toon({ color: '#f2ead8' }); M.candle = toon({ color: '#f4eedc' }); M.flame = new THREE.MeshBasicMaterial({ color: '#ffd060' });
M.sand = toon({ map: texR(P4.sand(), 60, 60) }); M.stoneB = toon({ map: P.tex(P4.stoneBlock()) }); M.pyr = toon({ color: '#e0c080' });
M.damask = toon({ map: texR(P4.damask(), 6, 3) }); M.curtain = toon({ color: '#6a1420' });
M.tileW = toon({ map: texR(P4.tiles(6), 4, 4) }); M.labWall = toon({ color: '#e8eef4' }); M.bench = toon({ color: '#d8dee6' });
M.homeWall = toon({ color: '#f2dcc0' }); M.homeFloor = toon({ map: texR(P4.tiles(7, '#e8d8c0', '#c8b498', 6), 3, 3) }); M.fridge = toon({ color: '#f4f6f8' });
M.white = toon({ color: '#eef1f4' }); M.dark = toon({ color: '#2b2d36' }); M.redGlass = toon({ color: '#d22a2a' });
const flameGlowTex = P.tex(P.radial('255,190,90', 0.9));
const glows = [];
const candleAt = (x, y, z, parent, s = 1) => { add(new THREE.CylinderGeometry(0.05 * s, 0.05 * s, 0.3 * s, 10), M.candle, x, y + 0.15 * s, z, parent, { cast: false }); const fl = add(new THREE.SphereGeometry(0.035 * s, 8, 6), M.flame, x, y + 0.34 * s, z, parent, { cast: false }); fl.scale.y = 1.8; fl.userData.ndSkip = true;
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameGlowTex, color: '#ffc070', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 })); gl.position.set(x, y + 0.36 * s, z); gl.scale.set(0.7 * s, 0.7 * s, 1); parent.add(gl); glows.push(gl); };
const jar = (x, y, z, parent, h = 0.4, r_ = 0.14, mat = M.glassCols[0]) => { add(new THREE.CylinderGeometry(r_, r_ * 0.9, h, 14), mat, x, y + h / 2, z, parent); add(new THREE.CylinderGeometry(r_ * 0.75, r_ * 0.75, 0.06, 14), M.lid, x, y + h + 0.03, z, parent, { cast: false }); };
// --- outside ground + town square ---
const townG = new THREE.Group(); world.add(townG);
const ground = add(new THREE.PlaneGeometry(400, 400), M.cobble, 0, 0, 20, townG, { cast: false }); ground.rotation.x = -Math.PI / 2;
const grass = add(new THREE.PlaneGeometry(3000, 3000), M.hill, 0, -0.05, 0, world, { cast: false }); grass.rotation.x = -Math.PI / 2;
const halfTimber = (x, z, w, d, h, rot, i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; townG.add(g);
  add(tbox(w, h * 0.45, d, 3), M.stone, 0, h * 0.225, 0, g); add(tbox(w + 0.4, h * 0.55, d + 0.4, 3.2), M.timber[i % 4], 0, h * 0.45 + h * 0.275, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.8, 3.6, 4), toon({ color: ['#a8402a', '#7a3a2a', '#5a4a3a', '#9a5a3a'][i % 4] }), 0, h + 1.8, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  add(box(1.2, 2.2, 0.12), M.door, 0, 1.1, d / 2 + 0.05, g, { cast: false });
  for (const s of [-1, 1]) { add(box(0.9, 1.1, 0.1), M.window, s * w * 0.3, 1.7, d / 2 + 0.05, g, { cast: false }); add(box(0.9, 1.1, 0.1), M.window, s * w * 0.3, h * 0.72, d / 2 + 0.25, g, { cast: false }); }
  return g; };
{ const r = P.rng(5); let i = 0;
  for (const [x, z, rot] of [[-12, 14, Math.PI / 2], [-12, 22, Math.PI / 2], [-12, 30, Math.PI / 2], [12, 14, -Math.PI / 2], [12, 22, -Math.PI / 2], [12, 30, -Math.PI / 2], [-6, 37, Math.PI], [6, 37, Math.PI], [-9, 5.5, 0], [9, 5.5, 0]])
    halfTimber(x, z, 7 + r() * 1.5, 7, 8 + r() * 3, rot, i++); }
// church tower
{ const g = new THREE.Group(); g.position.set(0, 0, 46); townG.add(g); add(tbox(6, 18, 6, 3), M.stone, 0, 9, 0, g); const sp = add(new THREE.ConeGeometry(4.4, 9, 4), toon({ color: '#4a5a6a' }), 0, 22.5, 0, g); sp.rotation.y = Math.PI / 4;
  add(new THREE.CircleGeometry(1.2, 24), M.white, 0, 14, -3.05, g, { cast: false }).rotation.y = Math.PI; }
// fountain
{ const g = new THREE.Group(); g.position.set(0, 0, 20); townG.add(g); add(new THREE.CylinderGeometry(2.4, 2.6, 0.7, 24), M.stone, 0, 0.35, 0, g); add(new THREE.CylinderGeometry(2.1, 2.1, 0.05, 24), toon({ color: '#4a8ab8' }), 0, 0.62, 0, g, { cast: false }); add(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 10), M.stone, 0, 1.1, 0, g); add(new THREE.CylinderGeometry(0.9, 0.3, 0.4, 16), M.stone, 0, 2.2, 0, g); }
// far hills
{ const rt = P.rng(45); for (let i = 0; i < 16; i++) { const a = rt() * Math.PI * 2, d = 240 + rt() * 160; const h = add(new THREE.SphereGeometry(50 + rt() * 50, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.4 + rt() * 0.3; } }
// --- the apothecary (interior + facade) ---
const shopG = new THREE.Group(); world.add(shopG);
{ const fl = add(new THREE.PlaneGeometry(10, 8), M.floor, 0, 0.012, 0, shopG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(10.4, 0.2, 8.4), M.beamDark, 0, 4.3, 0, shopG);
  for (let x = -4; x <= 4; x += 2) add(box(0.25, 0.3, 8), M.beamDark, x, 4.1, 0, shopG);
  add(box(10, 4.2, 0.25), M.plasterIn, 0, 2.1, -4.1, shopG); for (const s of [-1, 1]) add(box(0.25, 4.2, 8.4), M.plasterIn, s * 5.1, 2.1, 0, shopG);
  // front wall with door gap (x -0.8..0.8, h 2.5); outside face half-timbered
  for (const s of [-1, 1]) { add(box(4.2, 4.2, 0.25), M.plasterIn, s * 2.9, 2.1, 4.0, shopG); add(box(4.3, 4.6, 0.12), M.timber[0], s * 2.95, 2.3, 4.2, shopG); }
  add(box(1.6, 1.7, 0.25), M.plasterIn, 0, 3.35, 4.0, shopG); add(box(1.7, 2.1, 0.12), M.timber[0], 0, 3.55, 4.2, shopG);
  add(box(10.6, 3.2, 8.8), toon({ color: '#9a4a32' }), 0, 6.2, 0, shopG); const rf = add(new THREE.ConeGeometry(7.2, 3.2, 4), toon({ color: '#a8402a' }), 0, 9.4, 0, shopG); rf.rotation.y = Math.PI / 4; rf.scale.set(1.0, 1, 0.8);
  // door (open, swung inside)
  const dr = add(box(1.5, 2.45, 0.08), M.door, 0, 1.23, 0, shopG); dr.position.set(-0.75 + 0.04, 1.23, 3.85 - 0.7); dr.rotation.y = Math.PI / 2;
  // hanging sign outside
  const sg = add(new THREE.PlaneGeometry(1.8, 0.7), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P4.sign(['APOTHECARY'], { font: 'bold 120px Georgia, serif' })), side: THREE.DoubleSide }), 1.9, 3.2, 5.0, shopG, { cast: false }); sg.rotation.y = Math.PI / 2;
  add(box(0.08, 0.08, 1.3), M.dark, 1.9, 3.6, 4.65, shopG);
  // big MUMIA sign over the door, facing the square
  add(new THREE.PlaneGeometry(1.5, 1.125), toon({ map: P.tex(P4.label('MUMIA', { skull: true, bg: '#3a2418', fg: '#f2d27a' })) }), 0, 3.55, 4.3, shopG, { cast: false });
  // window in right wall
  add(box(0.1, 1.4, 1.8), new THREE.MeshBasicMaterial({ color: '#cfe4ff' }), 4.96, 2.3, 1.2, shopG, { cast: false });
  // back wall shelves full of jars
  const r = P.rng(77);
  for (let k = 0; k < 4; k++) { const y = 0.9 + k * 0.8; add(box(9, 0.08, 0.5), M.shelf, 0, y, -3.75, shopG);
    for (let x = -4.2; x < 4.3; x += 0.38 + r() * 0.12) { const h = 0.25 + r() * 0.25; jar(x, y + 0.04, -3.72, shopG, h, 0.1 + r() * 0.05, M.glassCols[(r() * 7) | 0]); } }
  // side shelves left
  for (let k = 0; k < 3; k++) { const y = 1.2 + k * 0.8; add(box(0.5, 0.08, 3), M.shelf, -4.75, y, 1.8, shopG); for (let z = 0.5; z < 3.2; z += 0.42) jar(-4.75, y + 0.04, z, shopG, 0.28 + r() * 0.2, 0.11, M.glassCols[(r() * 7) | 0]); }
  // counter
  add(tbox(6.4, 1.0, 0.9, 1), toon({ map: P.tex(P.planks(33)), color: '#9a6a44' }), 0.6, 0.5, -1.2, shopG); add(box(6.6, 0.08, 1.0), M.wood, 0.6, 1.04, -1.2, shopG);
  // scales on the counter
  { const sc = new THREE.Group(); sc.position.set(-1.6, 1.08, -1.25); shopG.add(sc); add(new THREE.CylinderGeometry(0.02, 0.02, 0.6, 6), M.brass, 0, 0.3, 0, sc); add(box(0.7, 0.02, 0.02), M.brass, 0, 0.6, 0, sc);
    for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.12, 0.08, 0.04, 14), M.brass, s * 0.33, 0.32, 0, sc); }
  // hanging herbs
  for (let i = 0; i < 7; i++) { const x = -3.8 + i * 1.3; add(new THREE.ConeGeometry(0.16, 0.5, 6), toon({ color: ['#6a8a3a', '#8a7a3a', '#5a7a4a'][i % 3] }), x, 3.6, 2.2, shopG).rotation.x = Math.PI; }
  // candle chandelier + counter candles
  { const ch = new THREE.Group(); ch.position.set(0.5, 3.2, 0.6); shopG.add(ch); add(new THREE.TorusGeometry(0.6, 0.04, 6, 24), M.iron, 0, 0, 0, ch).rotation.x = Math.PI / 2; add(new THREE.CylinderGeometry(0.01, 0.01, 1.0, 4), M.iron, 0, 0.5, 0, ch);
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; candleAt(Math.cos(a) * 0.6, 0.02, Math.sin(a) * 0.6, ch, 0.8); } }
  candleAt(3.2, 1.08, -1.0, shopG); candleAt(-2.6, 1.08, -1.0, shopG);
  // study corner: lectern + book + anatomy scroll on the left wall
  const lec = new THREE.Group(); lec.position.set(-3.6, 0, -2.2); shopG.add(lec); add(box(0.3, 1.1, 0.3), M.wood, 0, 0.55, 0, lec); const top = add(box(0.8, 0.06, 0.6), M.wood, 0, 1.15, 0, lec); top.rotation.x = 0.3;
  const book = add(box(0.7, 0.08, 0.5), toon({ color: '#f2e6c8' }), 0, 1.22, 0.02, lec); book.rotation.x = 0.3; add(box(0.74, 0.04, 0.54), toon({ color: '#7a2a2a' }), 0, 1.17, 0.0, lec).rotation.x = 0.3;
  const sc = add(new THREE.PlaneGeometry(1.4, 2.1), toon({ map: P.tex(P4.anatomy()) }), -4.95, 2.3, -1.6, shopG, { cast: false }); sc.rotation.y = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 8), M.wood, -4.93, 3.38, -1.6, shopG).rotation.x = Math.PI / 2;
}
// the precious MUMIA jar on a velvet cushion (pivot so it can turn)
const mumiaJar = new THREE.Group(); world.add(mumiaJar);
{ add(box(0.5, 0.12, 0.5), M.velvet, 0, 0.06, 0, mumiaJar); for (const [x, z] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) add(new THREE.SphereGeometry(0.035, 8, 6), M.goldM, x, 0.12, z, mumiaJar);
  const jg = new THREE.Group(); jg.position.y = 0.12; mumiaJar.add(jg); mumiaJar.userData.jg = jg;
  { const glass = add(new THREE.CylinderGeometry(0.17, 0.15, 0.42, 24), toon({ color: '#d4ecf2', transparent: true, opacity: 0.28, depthWrite: false }), 0, 0.21, 0, jg, { cast: false }); glass.renderOrder = 3; const pw = toon({ map: P.tex(P4.bonePowder(11), 2, 1) }); add(new THREE.CylinderGeometry(0.162, 0.146, 0.36, 24), pw, 0, 0.185, 0, jg); const mound = add(new THREE.SphereGeometry(0.162, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), pw, 0, 0.365, 0, jg); mound.scale.y = 0.28; const bone = new THREE.Group(); bone.position.set(0.05, 0.4, 0.02); bone.rotation.set(0.3, 0, -0.5); jg.add(bone); add(new THREE.CylinderGeometry(0.014, 0.014, 0.09, 8), M.white, 0, 0, 0, bone); for (const s of [-1, 1]) for (const d of [-1, 1]) add(new THREE.SphereGeometry(0.016, 8, 6), M.white, d * 0.011, s * 0.045, 0, bone); const bone2 = new THREE.Group(); bone2.position.set(-0.07, 0.385, -0.03); bone2.rotation.set(-0.2, 0.6, 0.9); jg.add(bone2); add(new THREE.CylinderGeometry(0.01, 0.01, 0.06, 8), M.white, 0, 0, 0, bone2); for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.013, 8, 6), M.white, 0, s * 0.03, 0, bone2); } const lidG = new THREE.Group(); lidG.position.y = 0.45; jg.add(lidG); mumiaJar.userData.lid = lidG; add(new THREE.CylinderGeometry(0.19, 0.19, 0.05, 20), M.goldM, 0, 0, 0, lidG); add(new THREE.SphereGeometry(0.06, 10, 8), M.goldM, 0, 0.05, 0, lidG);
  const lb = add(new THREE.CylinderGeometry(0.173, 0.173, 0.14, 20, 1, true, -0.6, 1.2), toon({ map: P.tex(P4.label('MUMIA', { skull: true })), side: THREE.DoubleSide }), 0, 0.25, 0, jg, { cast: false }); lb.rotation.y = 0; }
// cartoon skull (for the mortar) + mortar & pestle
const skullG = new THREE.Group(); world.add(skullG);
{ const c = add(new THREE.SphereGeometry(0.16, 20, 14), M.bone, 0, 0.17, 0, skullG); c.scale.set(1, 0.95, 1.05); add(box(0.2, 0.08, 0.16), M.bone, 0, 0.04, 0.04, skullG);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.045, 10, 8), M.dark, s * 0.065, 0.17, 0.135, skullG, { cast: false }); add(new THREE.ConeGeometry(0.02, 0.04, 3), M.dark, 0, 0.11, 0.15, skullG, { cast: false }).rotation.x = Math.PI; }
const mortar = new THREE.Group(); world.add(mortar);
{ add(new THREE.CylinderGeometry(0.28, 0.2, 0.3, 20, 1, true), M.stone, 0, 0.15, 0, mortar); add(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 20), M.stone, 0, 0.02, 0, mortar);
  const powder = add(new THREE.CylinderGeometry(0.26, 0.2, 0.1, 20), M.bone, 0, 0.12, 0, mortar, { cast: false }); mortar.userData.powder = powder;
  const pe = new THREE.Group(); pe.position.set(0, 0.2, 0); mortar.add(pe); add(new THREE.CylinderGeometry(0.035, 0.05, 0.45, 10), M.stone, 0, 0.18, 0, pe); mortar.userData.pe = pe; }
// red vial prop on stands etc are drawn on cards.
// --- palace parlour ---
const palG = new THREE.Group(); palG.position.set(...PL.PAL); world.add(palG);
{ const fl = add(new THREE.PlaneGeometry(14, 12), toon({ map: texR(P4.tiles(9, '#e8e0d0', '#3a3a44', 8), 2, 2) }), 0, 0.012, 0, palG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(14, 6, 0.3), M.damask, 0, 3, -5, palG); for (const s of [-1, 1]) add(box(0.3, 6, 12), M.damask, s * 7, 3, 1, palG); add(box(14.4, 0.4, 12.4), M.goldM, 0, 6, 0, palG);
  add(new THREE.PlaneGeometry(1.6, 2.1), toon({ map: P.tex(P4.portrait()) }), 0, 3.2, -4.84, palG, { cast: false });
  for (const s of [-1, 1]) { const cu = add(box(1.4, 5.6, 0.2), M.curtain, s * 3.4, 2.8, -4.75, palG); add(box(1.6, 3.0, 0.08), new THREE.MeshBasicMaterial({ color: '#ffe8b8' }), s * 3.4, 3.2, -4.84, palG, { cast: false }); }
  add(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 28), toon({ color: '#f4f0e6' }), 0, 0.95, -1.4, palG); add(new THREE.CylinderGeometry(0.12, 0.25, 0.92, 12), M.goldM, 0, 0.46, -1.4, palG);
  { const tp = new THREE.Group(); tp.position.set(0.3, 0.99, -1.5); palG.add(tp); add(new THREE.SphereGeometry(0.16, 14, 10), M.white, 0, 0.14, 0, tp); add(new THREE.CylinderGeometry(0.03, 0.05, 0.2, 8), M.white, 0.2, 0.18, 0, tp).rotation.z = -1.0; }
  const ch = new THREE.Group(); ch.position.set(0, 4.6, 0); palG.add(ch); add(new THREE.TorusGeometry(1.0, 0.05, 6, 28), M.goldM, 0, 0, 0, ch).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; candleAt(Math.cos(a), 0.03, Math.sin(a), ch, 0.9); }
  for (const x of [-3, 3]) candleAt(x * 0.3, 0.99, -1.0, palG, 0.9);
}
// --- Egyptian desert ---
const egG = new THREE.Group(); egG.position.set(...PL.EG); world.add(egG);
{ const fl = add(new THREE.PlaneGeometry(1200, 1200), M.sand, 0, 0.02, 0, egG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  for (const [x, z, s] of [[-40, -120, 60], [30, -170, 80], [110, -150, 45]]) { const p = add(new THREE.ConeGeometry(s * 0.75, s, 4), M.pyr, x, s / 2, z, egG, { cast: false }); p.rotation.y = Math.PI / 4; }
  const rt = P.rng(9); for (let i = 0; i < 14; i++) { const d = add(new THREE.SphereGeometry(20 + rt() * 30, 20, 10), M.sand, (rt() - 0.5) * 500, -12, -60 - rt() * 300, egG, { cast: false }); d.scale.y = 0.4; }
  // tomb entrance
  add(tbox(8, 4, 3, 2), M.stoneB, 0, 2, -6, egG); add(box(2.0, 2.8, 0.1), M.window, 0, 1.4, -4.45, egG, { cast: false }); add(tbox(9, 0.8, 3.4, 2), M.stoneB, 0, 4.2, -6, egG);
  // crates
  for (const [x, z, r_] of [[3.4, -2.2, 0.2], [4.4, -1.6, -0.3], [3.9, -1.9, 0.1]]) { const c = add(tbox(0.9, 0.7, 0.7, 1), toon({ map: P.tex(P.planks(41)), color: '#c9a070' }), x, 0.37, z, egG); c.rotation.y = r_; }
  add(tbox(0.9, 0.7, 0.7, 1), toon({ map: P.tex(P.planks(41)), color: '#c9a070' }), 3.9, 1.07, -1.9, egG);
  const lab_ = add(new THREE.PlaneGeometry(0.7, 0.45), toon({ map: P.tex(P4.label('MUMIA', { bg: '#e8c88a', fg: '#5a2a1a' })) }), 3.9, 1.1, -1.53, egG, { cast: false });
}
const sarc = new THREE.Group(); sarc.position.set(PL.EG[0] - 1.2, 0, -1.8); world.add(sarc);
{ add(tbox(0.95, 0.6, 2.3, 1), toon({ color: '#c9a040' }), 0, 0.3, 0, sarc); add(box(0.8, 0.05, 2.15), M.dark, 0, 0.6, 0, sarc, { cast: false });
  const lid = new THREE.Group(); lid.position.set(0.48, 0.62, 0); sarc.add(lid); const lm = add(box(0.98, 0.12, 2.34), toon({ map: P.tex(P4.sarcophagus()) }), -0.48, 0.06, 0, lid); lm.rotation.y = 0; sarc.userData.lid = lid; sarc.rotation.y = 0.25; }
// --- modern lab ---
const labG2 = new THREE.Group(); labG2.position.set(...PL.LAB); world.add(labG2);
{ const fl = add(new THREE.PlaneGeometry(14, 12), M.tileW, 0, 0.012, 0, labG2, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(14, 5, 0.3), M.labWall, 0, 2.5, -4, labG2); for (const s of [-1, 1]) add(box(0.3, 5, 12), M.labWall, s * 7, 2.5, 2, labG2);
  add(tbox(6, 0.95, 1.1, 1), M.bench, 0, 0.47, -2.2, labG2); add(box(6.2, 0.06, 1.2), M.dark, 0, 0.97, -2.2, labG2);
  const mi = new THREE.Group(); mi.position.set(-1.2, 1.0, -2.2); labG2.add(mi); add(box(0.4, 0.06, 0.4), M.dark, 0, 0.03, 0, mi); add(box(0.08, 0.5, 0.08), M.white, 0, 0.3, -0.12, mi); const tb = add(new THREE.CylinderGeometry(0.05, 0.05, 0.35, 10), M.white, 0, 0.5, 0, mi); tb.rotation.x = 0.4;
  for (let i = 0; i < 4; i++) { const b = add(new THREE.CylinderGeometry(0.08, 0.1, 0.25, 12), toon({ color: ['#7fd0ff', '#9fe08a', '#ffb0d0', '#ffe08a'][i] }), 0.6 + i * 0.3, 1.12, -2.3, labG2); }
  add(new THREE.PlaneGeometry(3, 1.6), new THREE.MeshBasicMaterial({ map: P.tex(P2.dataMonitor(4)) }), 0, 2.8, -3.83, labG2, { cast: false });
}
const labJar = mumiaJar.clone(); world.add(labJar);
// --- modern kitchen ---
const homeG = new THREE.Group(); homeG.position.set(...PL.HOME); world.add(homeG);
{ const fl = add(new THREE.PlaneGeometry(12, 10), M.homeFloor, 0, 0.012, 0, homeG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  add(box(12, 4, 0.3), M.homeWall, 0, 2, -3.6, homeG); for (const s of [-1, 1]) add(box(0.3, 4, 10), M.homeWall, s * 6, 2, 1, homeG);
  add(tbox(5, 0.95, 0.8, 1), toon({ color: '#5a8fc2' }), 0.5, 0.47, -3.0, homeG); add(box(5.1, 0.06, 0.85), M.white, 0.5, 0.97, -3.0, homeG);
  add(tbox(1.1, 2.2, 0.8, 1), M.fridge, -2.9, 1.1, -3.0, homeG); add(box(0.04, 0.5, 0.04), M.dark, -2.45, 1.5, -2.58, homeG);
  add(box(1.8, 1.2, 0.08), new THREE.MeshBasicMaterial({ color: '#bfe2ff' }), 1.2, 2.2, -3.42, homeG, { cast: false }); add(box(2.0, 1.4, 0.06), M.white, 1.2, 2.2, -3.46, homeG, { cast: false });
  const bt = add(new THREE.CylinderGeometry(0.07, 0.07, 0.25, 12), toon({ color: '#d85a8a' }), 1.6, 1.12, -2.8, homeG); add(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10), M.white, 1.6, 1.28, -2.8, homeG);
  add(box(0.7, 0.04, 0.5), toon({ color: '#ffd27a' }), -0.2, 1.0, -2.85, homeG);
}
// clouds: painted billboards far away (no fog, no ink) -- day only
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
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
  for (const g of glows) { g.visible = L.candles !== false; g.material.opacity = (L.candleGlow ?? 0.7) * (0.85 + 0.15 * Math.sin(f * 0.7 + g.id)); }
  const set = (g, p) => { if (p) g.position.set(...p); g.visible = !!p; };
  // mumia jar(s)
  set(mumiaJar, Wd.jar && Wd.jar.pos); if (Wd.jar) { const jg = mumiaJar.userData.jg, ld = mumiaJar.userData.lid, l = Wd.jar.lid || {}; jg.rotation.set(0, Wd.jar.turn || 0, Wd.jar.wob || 0); mumiaJar.scale.setScalar(Wd.jar.s || 1); ld.position.set(l.x || 0, 0.45 + (l.y || 0), 0); ld.rotation.set(0, 0, l.rz || 0); }
  set(labJar, Wd.labJar);
  // skull + mortar
  set(mortar, Wd.mortar && Wd.mortar.pos); set(skullG, Wd.skull && Wd.skull.pos);
  if (Wd.skull) { skullG.scale.setScalar(Wd.skull.s ?? 1); skullG.rotation.set(Wd.skull.rx || 0, Wd.skull.ry || 0, 0); }
  if (Wd.mortar) { const pe = mortar.userData.pe, a = Wd.mortar.grind || 0; pe.rotation.set(0.5 * Math.sin(a), 0, 0.5 * Math.cos(a)); mortar.userData.powder.scale.y = 0.3 + (Wd.mortar.powder || 0) * 1.2; mortar.userData.powder.position.y = 0.06 + (Wd.mortar.powder || 0) * 0.06; }
  // sarcophagus lid
  sarc.userData.lid.rotation.z = (Wd.lid || 0) * 1.9;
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
