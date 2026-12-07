import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as P2 from './paint2.js';
import * as PL from './places.js';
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
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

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

// ---------- world ----------
const DECK = 0;
const pressFlags = [];
const world = new THREE.Group(); scene.add(world);
const townG = new THREE.Group(), hillG = new THREE.Group(), pressG = new THREE.Group(), labG = new THREE.Group(), spaceG = new THREE.Group();
world.add(townG, hillG, pressG, labG, spaceG);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } };
M.asphalt = texM(P2.asphalt(), 1, 1); M.asphalt.map.repeat.set(60, 1);
M.pave = texM(P2.pavement(), 1, 1); M.pave.map.repeat.set(120, 2);
M.winLit = new THREE.MeshBasicMaterial({ color: '#ffd780' }); M.bulb = new THREE.MeshBasicMaterial({ color: '#fff2c0' }); M.bulbOff = toon({ color: '#cfd3da' });
M.white = toon({ color: '#eef1f4' }); M.dark = toon({ color: '#2b2d36' }); M.gold = toon({ color: '#d9a845' }); M.navy = toon({ color: '#26304a' });
// ground: big grass field
const ground = add(new THREE.PlaneGeometry(2400, 2400), M.grass, 0, 0, 0, townG, { cast: false }); ground.rotation.x = -Math.PI / 2; M.grass.map.repeat.set(160, 160);
const road = add(new THREE.PlaneGeometry(600, 7), M.asphalt, 0, 0.02, 0, townG, { cast: false }); road.rotation.x = -Math.PI / 2;
for (const s of [-1, 1]) { const sw = add(new THREE.BoxGeometry(600, 0.16, 2.6), M.pave, 0, 0.08, s * 4.8, townG, { cast: false }); }
// houses
const windows = [], lamps = [];
const HCOL = ['#f2d9a8', '#cfe3f2', '#f2c4b8', '#d8f0c8', '#e8d4f0', '#f5e6b8', '#c8e0e8'];
const ROOFC = ['#b8423a', '#3f5f9a', '#7a4a3a', '#4f7a4a', '#9a3f6a'];
const house = (x, z, w, d, h, rot, i) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; townG.add(g);
  const wallM = toon({ map: M.plaster.map, color: HCOL[i % HCOL.length] }); add(tbox(w, h, d, 2), wallM, 0, h / 2, 0, g);
  const rf = add(new THREE.ConeGeometry(Math.hypot(w, d) / 2 + 0.6, 2.4, 4), toon({ color: ROOFC[i % ROOFC.length] }), 0, h + 1.2, 0, g); rf.rotation.y = Math.PI / 4; rf.scale.set(w / Math.hypot(w, d) * 1.414, 1, d / Math.hypot(w, d) * 1.414);
  add(box(1.1, 2.1, 0.12), M.door, 0, 1.05, d / 2 + 0.04, g, { cast: false });
  const floors = h > 5.5 ? 2 : 1;
  for (let fl = 0; fl < floors; fl++) for (const s of [-1, 1]) { const wm = add(box(0.9, 1.0, 0.1), M.window, s * w * 0.3, 1.6 + fl * 2.6 + (floors == 1 ? 0.3 : 0), d / 2 + 0.04, g, { cast: false }); wm.userData.lit = ((i * 3 + fl * 2 + (s > 0 ? 1 : 0)) % 4) !== 0; windows.push(wm);
    add(box(1.1, 0.12, 0.2), M.white, s * w * 0.3, 1.05 + fl * 2.6 + (floors == 1 ? 0.3 : 0), d / 2 + 0.1, g, { cast: false }); }
  if (i % 3 === 0) add(tbox(0.7, 1.6, 0.7, 1), M.stone, w * 0.3, h + 1.4, -d * 0.2, g);
  return g;
};
{ const r = P.rng(12); let i = 0;
  for (let x = -110; x <= 110; x += 9 + r() * 3) for (const s of [-1, 1]) { const w = 6 + r() * 2.5, d = 6 + r() * 2, h = 4.4 + r() * 3.2; house(x, s * (6.4 + d / 2 + 0.6), w, d, h, s > 0 ? Math.PI : 0, i++); } }
// street lamps
const lampGlowTex = P.tex(P.radial('255,214,130', 0.9));
for (let x = -93; x <= 93; x += 12) for (const s of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(x + (s > 0 ? 6 : 0), 0, s * 4.3); townG.add(g);
  add(new THREE.CylinderGeometry(0.08, 0.11, 4.6, 8), M.iron, 0, 2.3, 0, g); const arm = add(box(0.9, 0.08, 0.08), M.iron, 0, 4.55, -s * 0.4, g); arm.rotation.y = Math.PI / 2;
  add(new THREE.ConeGeometry(0.32, 0.36, 8), M.iron, 0, 4.55, -s * 0.85, g);
  const bulb = add(new THREE.SphereGeometry(0.16, 10, 8), M.bulb, 0, 4.36, -s * 0.85, g, { cast: false });
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlowTex, color: '#ffd890', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); gl.position.set(0, 4.3, -s * 0.85); gl.scale.set(1.5, 1.5, 1); g.add(gl);
  lamps.push({ bulb, gl });
}
// trees
const cypress = (x, z, h = 7, y = 0, parent = townG) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); add(new THREE.CylinderGeometry(0.15, 0.2, 1, 6), M.trunk, 0, 0.5, 0, g); const c = add(new THREE.SphereGeometry(1, 10, 10), M.cypress, 0, 0.9 + h / 2, 0, g); c.scale.set(0.95, h / 2, 0.95); return g; };
const pine = (x, z, h = 6, y = 0, parent = townG) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); add(new THREE.CylinderGeometry(0.2, 0.3, h, 6), M.trunk, 0, h / 2, 0, g); for (let k = 0; k < 3; k++) add(new THREE.ConeGeometry(2.2 - k * 0.55, 2.4, 8), M.pine, 0, h * 0.45 + k * 1.3, 0, g); return g; };
{ const rt = P.rng(44); for (let i = 0; i < 60; i++) { const x = (rt() - 0.5) * 240, s = rt() < 0.5 ? -1 : 1, z = s * (18 + rt() * 40); (i % 2 ? cypress : pine)(x, z, 5 + rt() * 4); } }
// far hills + mountains
{ const rt = P.rng(45); for (let i = 0; i < 18; i++) { const a = rt() * Math.PI * 2, d = 220 + rt() * 200; const h = add(new THREE.SphereGeometry(50 + rt() * 50, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, townG, { cast: false }); h.scale.y = 0.45 + rt() * 0.3; }
  for (let i = 0; i < 14; i++) { const a = rt() * Math.PI * 2, d = 620 + rt() * 200, hh = 130 + rt() * 120, r_ = 110 + rt() * 70; const g = new THREE.Group(); g.position.set(Math.cos(a) * d, -5, Math.sin(a) * d); townG.add(g); add(new THREE.ConeGeometry(r_, hh, 7), M.mount, 0, hh / 2, 0, g, { cast: false }); add(new THREE.ConeGeometry(r_ * 0.3, hh * 0.3, 7), M.snow, 0, hh * 0.86, 0, g, { cast: false }); } }
// ---- the hill with the observatory ----
const knoll = add(new THREE.SphereGeometry(PL.HILLR, 48, 24), M.hill, ...PL.HILLC, hillG, { cast: false });
const obsG = new THREE.Group(); obsG.position.set(...PL.OBS); obsG.rotation.y = 0.5; hillG.add(obsG);
add(new THREE.CylinderGeometry(3.2, 3.4, 4, 32), toon({ map: M.plaster.map, color: '#e8e4dc' }), 0, 1.6, 0, obsG);
const dome = add(new THREE.SphereGeometry(3.3, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#c9d2de' }), 0, 3.6, 0, obsG);
const slit = add(box(1.2, 3.6, 1.0), M.window, 0, 5.0, 2.4, obsG, { cast: false }); slit.rotation.x = -0.55;
add(box(1.2, 2.2, 0.12), M.door, 0, 1.1, 3.3, obsG, { cast: false });
const obsWin = add(box(0.8, 0.8, 0.1), M.window, 1.8, 2.4, 2.7, obsG, { cast: false }); obsWin.rotation.y = 0.6; obsWin.userData.lit = true; windows.push(obsWin);
{ const rt = P.rng(46); for (let i = 0; i < 12; i++) { const a = rt() * 6.28, d = 14 + rt() * 14, x = Math.cos(a) * d, z = PL.HILLC[2] + Math.sin(a) * d; pine(x, z, 5 + rt() * 3, PL.hillY(x, z) - 0.3, hillG); } }
// telescope (pivoted tube on a tripod)
const scope = new THREE.Group(); hillG.add(scope);
const scopeTube = new THREE.Group(); scopeTube.position.y = 1.45; scope.add(scopeTube);
{ const t = add(new THREE.CylinderGeometry(0.2, 0.15, 2.0, 20), M.white, 0, 0, 0, scopeTube); t.rotation.x = Math.PI / 2; t.position.z = 0.3;
  const ring = add(new THREE.CylinderGeometry(0.23, 0.23, 0.2, 20), M.navy, 0, 0, 1.25, scopeTube); ring.rotation.x = Math.PI / 2;
  const ep = add(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 10), M.dark, 0, 0, -0.85, scopeTube); ep.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.12, 10, 8), M.dark, 0, -0.12, 0, scopeTube);
  for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.4, top = new THREE.Vector3(0, 1.35, 0), bot = new THREE.Vector3(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65), d = bot.clone().sub(top);
    const l = add(new THREE.CylinderGeometry(0.035, 0.035, d.length(), 6), M.dark, 0, 0, 0, scope); l.position.copy(top).addScaledVector(d, 0.5); l.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); } }
// ---- press room ----
pressG.position.set(...PL.PR);
{ const fl = add(new THREE.PlaneGeometry(30, 24), toon({ map: P.tex(P.planks(31), 6, 6), color: '#c89a6a' }), 0, 0, 0, pressG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const wallM = toon({ map: P.tex(P2.wallPanel('#34406a'), 8, 3) }); add(new THREE.BoxGeometry(30, 9, 0.3), wallM, 0, 4.5, -5.2, pressG);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.3, 9, 24), wallM, s * 9, 4.5, 6, pressG);
  const scr = add(new THREE.PlaneGeometry(5.6, 3.15), new THREE.MeshBasicMaterial({ map: P.tex(P2.warning()) }), 0, 4.6, -5.0, pressG, { cast: false });
  add(new THREE.BoxGeometry(6.0, 3.5, 0.15), M.dark, 0, 4.6, -5.08, pressG, { cast: false });
  const pod = new THREE.Group(); pod.position.set(0, 0, -2.4); pressG.add(pod);
  add(tbox(1.5, 1.25, 0.8, 1), toon({ color: '#6b4a32', map: P.tex(P.planks(33)) }), 0, 0.62, 0, pod);
  add(new THREE.PlaneGeometry(0.62, 0.62), new THREE.MeshBasicMaterial({ map: P.tex(P2.seal()), transparent: true }), 0, 0.78, 0.41, pod, { cast: false });
  for (const s of [-1, 1]) { const m = add(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 6), M.dark, s * 0.18, 1.45, 0.25, pod); m.rotation.x = 0.4; add(new THREE.SphereGeometry(0.05, 8, 6), M.dark, s * 0.18, 1.67, 0.34, pod); }
  for (const [x, c1, c2] of [[-3.6, '#2f5fae', '#f2f2f2'], [3.6, '#2e8a5a', '#f2d24a']]) { add(new THREE.CylinderGeometry(0.05, 0.05, 4, 8), M.gold, x, 2, -4.4, pressG);
    const fm = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P2.flag(c1, c2)), side: THREE.DoubleSide }); const fg = add(new THREE.PlaneGeometry(1.4, 0.9, 10, 1), fm, x + 0.72, 3.5, -4.4, pressG); fg.userData.flag = fg.geometry.attributes.position.array.slice(); pressFlags.push(fg); }
}
// ---- mission control lab ----
labG.position.set(...PL.LB);
const monitors = [];
{ const fl = add(new THREE.PlaneGeometry(30, 24), toon({ color: '#3a4256' }), 0, 0, 0, labG, { cast: false }); fl.rotation.x = -Math.PI / 2;
  const wallM = toon({ map: P.tex(P2.wallPanel('#25304a'), 8, 3) }); add(new THREE.BoxGeometry(30, 9, 0.3), wallM, 0, 4.5, -4.2, labG);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.3, 9, 24), wallM, s * 8, 4.5, 6, labG);
  const big = add(new THREE.PlaneGeometry(3.6, 2.03), new THREE.MeshBasicMaterial({ map: P.tex(P2.rotationMonitor(P2.crackMoon().col)) }), 0, 2.9, -4.0, labG, { cast: false });
  add(new THREE.BoxGeometry(3.9, 2.3, 0.12), M.dark, 0, 2.9, -4.08, labG, { cast: false });
  for (const [x, y, sd] of [[-3.2, 3.3, 1], [3.2, 3.3, 2], [-3.2, 1.7, 3], [3.2, 1.7, 4]]) { add(new THREE.PlaneGeometry(2.2, 1.24), new THREE.MeshBasicMaterial({ map: P.tex(P2.dataMonitor(sd)) }), x, y, -4.0, labG, { cast: false }); add(new THREE.BoxGeometry(2.4, 1.4, 0.1), M.dark, x, y, -4.07, labG, { cast: false }); }
  add(tbox(9, 0.9, 1.3, 1), toon({ color: '#5a6478' }), 0, 0.45, -1.6, labG); add(box(9, 0.08, 1.4), toon({ color: '#c9ced8' }), 0, 0.92, -1.6, labG);
  for (let i = -3; i <= 3; i += 2) { add(box(0.9, 0.55, 0.06), M.dark, i, 1.25, -1.85, labG); add(new THREE.PlaneGeometry(0.8, 0.45), new THREE.MeshBasicMaterial({ map: P.tex(P2.dataMonitor(10 + i)) }), i, 1.25, -1.81, labG, { cast: false }); }
}
// ---- space: Earth, satellite, beams ----
spaceG.position.set(...PL.SP);
const earthG = new THREE.Group(); spaceG.add(earthG);
const earthMesh = add(new THREE.SphereGeometry(10, 64, 32), toon({ map: P.tex(P2.earth()) }), 0, 0, 0, earthG, { cast: false });
const earthClouds = add(new THREE.SphereGeometry(10.15, 64, 32), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P2.clouds()), transparent: true, alphaTest: 0.3 }), 0, 0, 0, earthG, { cast: false }); earthClouds.userData.ndSkip = true;
const atmoTex = P.tex(P.radial('110,170,255', 0.9));
const atmo = new THREE.Sprite(new THREE.SpriteMaterial({ map: atmoTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.5, fog: false })); atmo.scale.set(27, 27, 1); earthG.add(atmo); earthG.rotation.z = 0.35;
const sat = new THREE.Group(); scene.add(sat);
{ const body = add(tbox(0.7, 0.7, 1.0, 1), M.gold, 0, 0, 0, sat); const pm = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P2.screen([], { bg: '#1c3070', border: '#8fb0ff', w: 256, h: 128, img: (g) => { g.strokeStyle = '#8fb0ff'; g.lineWidth = 4; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32, 128); g.stroke(); } g.beginPath(); g.moveTo(0, 64); g.lineTo(256, 64); g.stroke(); } })), side: THREE.DoubleSide });
  for (const s of [-1, 1]) { add(box(2.0, 0.04, 0.8), pm, s * 1.45, 0, 0, sat); add(new THREE.CylinderGeometry(0.03, 0.03, 0.45, 6), M.iron, s * 0.5, 0, 0, sat).rotation.z = Math.PI / 2; }
  const dish = add(new THREE.SphereGeometry(0.4, 20, 8, 0, Math.PI * 2, 0, 0.9), M.white, 0, 0, 0.85, sat); dish.rotation.x = -Math.PI / 2; dish.material = toon({ color: '#eef1f4', side: THREE.DoubleSide });
  const lens = add(new THREE.CylinderGeometry(0.16, 0.16, 0.35, 16), M.dark, 0, -0.22, 0.6, sat); lens.rotation.x = Math.PI / 2; }
const satFlash = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); satFlash.position.set(0, -0.22, 0.9); satFlash.scale.set(4, 4, 1); sat.add(satFlash);
const beam = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#7fe0ff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); beam.userData.ndSkip = true; scene.add(beam);
const trail = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineDashedMaterial({ color: '#ff5a3a', dashSize: 0.8, gapSize: 0.5, fog: false })); trail.frustumCulled = false; scene.add(trail);
const obsBeams = []; for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.MeshBasicMaterial({ color: '#8fe8ff', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.userData.ndSkip = true; scene.add(m); obsBeams.push(m); }
// ---- moons ----
const moon1 = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.MeshBasicMaterial({ map: P.tex(P2.moon(9)), fog: false })); scene.add(moon1);
const moonHaloTex = P.tex(P.radial('200,215,255', 0.8));
const moon1Halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonHaloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55, fog: false })); scene.add(moon1Halo);
const moon2 = new THREE.Group(); scene.add(moon2);
const CR = P2.crackMoon(); const crCol = P.tex(CR.col), crEm = P.tex(CR.em);
const plateMat = new THREE.MeshToonMaterial({ gradientMap: grad, map: crCol, emissive: '#ff3a18', emissiveMap: crEm, emissiveIntensity: 0, fog: false });
plateMat.userData.baseGlow = { value: 0.5 };
plateMat.onBeforeCompile = (sh) => { sh.uniforms.baseGlow = plateMat.userData.baseGlow; sh.fragmentShader = 'uniform float baseGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb*baseGlow;'); };
const plateIn = new THREE.MeshToonMaterial({ gradientMap: grad, color: '#5a2a2a', side: THREE.BackSide, emissive: '#8a1008', emissiveIntensity: 0, fog: false });
const plates = [];
for (let a = 0; a < 6; a++) for (let b = 0; b < 4; b++) {
  const ps = P2.PH0 + a * Math.PI / 3, pl = Math.PI / 3, ts = b * Math.PI / 4, tl = Math.PI / 4;
  const g = new THREE.SphereGeometry(1, 18, 9, ps, pl, ts, tl), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), v = 1 - uv.getY(i); uv.setXY(i, ((ps + u * pl) / (2 * Math.PI)) % 1.0001, 1 - (ts + v * tl) / Math.PI); }
  const grp = new THREE.Group(); const o = new THREE.Mesh(g, plateMat), i_ = new THREE.Mesh(g, plateIn); i_.scale.setScalar(0.94); grp.add(o, i_);
  const pm = ps + pl / 2, tm = ts + tl / 2, c = new THREE.Vector3(-Math.cos(pm) * Math.sin(tm), Math.cos(tm), Math.sin(pm) * Math.sin(tm)).normalize();
  const ax = new THREE.Vector3().crossVectors(c, new THREE.Vector3(0, 0, 1)); if (ax.lengthSq() < 0.01) ax.set(1, 0, 0); ax.normalize();
  grp.userData = { c, ax, r: P.rng(a * 7 + b + 1)() }; moon2.add(grp); plates.push(grp);
}
const eyeRig = new THREE.Group(); moon2.add(eyeRig);
const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(0.88, 64, 32), new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P2.sclera()), emissive: '#ff2a10', emissiveIntensity: 0.08, fog: false })); eyeRig.add(eyeBall);
const irisMat = new THREE.MeshBasicMaterial({ map: P.tex(P2.iris()), fog: false });
const irisM = new THREE.Mesh(new THREE.SphereGeometry(0.884, 64, 16, 0, Math.PI * 2, 0, 0.52), irisMat); irisM.rotation.x = Math.PI / 2; eyeRig.add(irisM);
const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.889, 48, 8, 0, Math.PI * 2, 0, 0.17), new THREE.MeshBasicMaterial({ color: '#0a0208', fog: false })); pupil.rotation.x = Math.PI / 2; eyeRig.add(pupil);
const hl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); hl.position.set(-0.16, 0.2, 0.875); hl.userData.ndSkip = true; eyeRig.add(hl);
const glowTex = P.tex(P.radial('255,60,30', 0.95));
const m2Glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); m2Glow.scale.set(3.6, 3.6, 1); moon2.add(m2Glow);
const m2Halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: moonHaloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, fog: false })); m2Halo.scale.set(3.2, 3.2, 1); moon2.add(m2Halo);
const innerLight = new THREE.PointLight('#ff3a18', 0, 8, 1.2); moon2.add(innerLight);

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

const V3 = (a) => new THREE.Vector3(...a);
function placeSky(obj, o) { // o.ndc = [x,y] screen position, o.s = radius in metres at 600 m
  const v = new THREE.Vector3(o.ndc[0], o.ndc[1], 0.5).unproject(camera).sub(camera.position).normalize();
  obj.position.copy(camera.position).addScaledVector(v, o.d || 600); obj.scale.setScalar(o.s);
}
function worldState(Wd, f, L) {
  const sets = Wd.sets || ['town'];
  townG.visible = sets.includes('town'); hillG.visible = sets.includes('hill') || sets.includes('town'); pressG.visible = sets.includes('press'); labG.visible = sets.includes('lab'); spaceG.visible = sets.includes('space');
  const night = !!L.night;
  for (const w of windows) w.material = night && w.userData.lit && !(Wd.lightsOff && (w.id % 3 === 0)) ? M.winLit : M.window;
  for (const l of lamps) { l.bulb.material = night ? M.bulb : M.bulbOff; l.gl.visible = night; }
  for (const c of clouds) c.visible = !night && !sets.includes('space') && (L.clouds !== false);
  skyU.spin.value = Wd.spin || 0;
  pressFlags.forEach((fg, i) => { const pa = fg.geometry.attributes.position, base = fg.userData.flag; for (let k = 0; k < pa.count; k++) { const x = base[k * 3]; pa.setZ(k, Math.sin(f * 0.15 + x * 3 + i) * 0.06 * (x + 0.7)); } pa.needsUpdate = true; });
  // moon 1
  const m1 = Wd.m1; moon1.visible = moon1Halo.visible = !!m1;
  if (m1) { if (m1.ndc) placeSky(moon1, m1); else { moon1.position.set(...m1.pos); moon1.scale.setScalar(m1.s); } moon1Halo.position.copy(moon1.position); moon1Halo.scale.setScalar(moon1.scale.x * 4.2); moon1Halo.material.opacity = m1.halo ?? 0.55; }
  // moon 2
  const m2 = Wd.m2; moon2.visible = !!m2;
  if (m2) {
    if (m2.ndc) { placeSky(moon2, m2); moon2.quaternion.identity(); moon2.lookAt(camera.position); }
    else { moon2.position.set(...m2.pos); moon2.scale.setScalar(m2.s); moon2.rotation.set(...(m2.rot || [0, 0, 0])); }
    const open = m2.open || 0;
    plates.forEach((p) => { const d = p.userData; p.position.copy(d.c).multiplyScalar(open * (0.5 + 0.3 * d.r)); p.quaternion.setFromAxisAngle(d.ax, -open * (0.3 + 0.35 * d.r)); });
    plateMat.emissiveIntensity = m2.crack || 0; plateMat.userData.baseGlow.value = m2.base ?? 0.5; plateIn.emissiveIntensity = open > 0 ? 1.2 : 0;
    innerLight.intensity = open * 14; eyeRig.visible = open > 0.001;
    m2Glow.material.opacity = m2.glow || 0; m2Halo.material.opacity = m2.halo ?? 0.35;
    eyeRig.rotation.set(0, 0, 0);
    if (m2.eye) eyeRig.rotation.set(m2.eye[0], m2.eye[1], 0, 'YXZ');
    if (m2.look) { moon2.updateMatrixWorld(true); const t = m2.look === 'cam' ? camera.position.clone() : V3(m2.look); eyeRig.lookAt(moon2.worldToLocal(t)); }
    const pd = m2.pupil ?? 1; pupil.scale.set(pd, 1, pd);
  }
  // telescope
  scope.visible = !!Wd.scope;
  if (Wd.scope) { const sc = Wd.scope; scope.position.set(...sc.pos); scope.rotation.set(0, sc.yaw, 0); scopeTube.rotation.set(-sc.pitch + (sc.wobble || 0), 0, (sc.wobble || 0) * 0.6, 'YXZ'); }
  // satellite + beams
  sat.visible = !!Wd.sat; satFlash.material.opacity = 0;
  if (Wd.sat) { sat.position.set(...Wd.sat.pos); if (Wd.sat.look) sat.lookAt(V3(Wd.sat.look)); else sat.rotation.set(...(Wd.sat.rot || [0, 0, 0])); satFlash.material.opacity = Wd.sat.flash || 0; }
  beam.visible = !!Wd.beam;
  if (Wd.beam) { const a = V3(Wd.beam.from), b = V3(Wd.beam.to), d = b.clone().sub(a); beam.position.copy(a).addScaledVector(d, 0.5); beam.scale.set(Wd.beam.r || 1.4, d.length(), Wd.beam.r || 1.4); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), d.normalize()); }
  trail.visible = !!Wd.trail;
  if (Wd.trail) { trail.geometry.setFromPoints(Wd.trail.map((p) => V3(p))); trail.computeLineDistances(); }
  obsBeams.forEach((b) => (b.visible = false));
  if (Wd.obsBeams) { earthG.updateMatrixWorld(true); const R = P.rng(4); obsBeams.forEach((b, i) => {
    const lat = 0.15 + R() * 0.9, lon = R() * 2.2 - 1.1, p = new THREE.Vector3(Math.cos(lat) * Math.sin(lon), Math.sin(lat), Math.cos(lat) * Math.cos(lon)).multiplyScalar(10.05);
    const wp = earthMesh.localToWorld(p), tg = V3(Wd.obsBeams.target), k = Math.min(1, Math.max(0, Wd.obsBeams.k * 2.2 - i * 0.16)); if (k <= 0.01) return;
    const end = wp.clone().lerp(tg, k), d = end.clone().sub(wp); b.visible = true; b.position.copy(wp).addScaledVector(d, 0.5); b.scale.set(0.09, d.length(), 0.09); b.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }); }
  earthG.rotation.y = Wd.earthRot || 0; earthClouds.rotation.y = (Wd.earthRot || 0) * 0.3;
  earthG.position.set(...(Wd.earthPos || [0, 0, 0])); earthG.visible = Wd.earth !== false;
  waterU.t.value = f / 30;
}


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
