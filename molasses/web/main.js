import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import * as P2 from './paint2.js';
import * as PL from './places.js';
import * as P3 from './paint3.js';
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
M.cobble = texM(P3.cobble(), 1, 1); M.cobble.map.repeat.set(240, 3.2);
M.pave = texM(P2.pavement(), 1, 1); M.pave.map.repeat.set(120, 2);
M.yard = texM(P3.yard(), 1, 1); M.yard.map.repeat.set(30, 30);
M.steel = toon({ map: P.tex(P3.steel(), 1, 1), color: '#ffffff' });
M.steelIn = toon({ color: '#3a3430', side: THREE.BackSide });
M.mol = toon({ map: P.tex(P3.molasses(), 1, 1), color: '#ffffff' }); M.mol.map.repeat.set(3, 1);
M.molFlat = toon({ map: P.tex(P3.molasses(9, '#6e3614'), 1, 1), color: '#ffffff' }); M.molFlat.map.repeat.set(40, 20);
M.molDrip = toon({ color: '#4f240c' });
M.paint = toon({ color: '#8a5030' });
M.water = toon({ map: P.tex(P3.water(), 1, 1) }); M.water.map.repeat.set(40, 20);
M.elSteel = toon({ color: '#4d5b52' }); M.elDark = toon({ color: '#2f3832' });
M.snow = toon({ map: P.tex(P3.snow()), color: '#ffffff' });
M.winLit = new THREE.MeshBasicMaterial({ color: '#ffd780' }); M.bulb = new THREE.MeshBasicMaterial({ color: '#fff2c0' }); M.bulbOff = toon({ color: '#cfd3da' });
M.white = toon({ color: '#eef1f4' }); M.dark = toon({ color: '#2b2d36' }); M.trim = toon({ color: '#e8dcc4' });
M.hull = toon({ color: '#2f3640' }); M.hullRed = toon({ color: '#a8362e' }); M.cabin = toon({ color: '#efe8d8' });
const ground = add(new THREE.PlaneGeometry(2400, 2400), M.yard, 0, 0, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2; M.yard.map.repeat.set(160, 160);
const road = add(new THREE.PlaneGeometry(600, 8), M.cobble, 0, 0.02, 0, world, { cast: false }); road.rotation.x = -Math.PI / 2;
for (const s of [-1, 1]) add(new THREE.BoxGeometry(600, 0.16, 2.6), M.pave, 0, 0.08, s * 5.3, world, { cast: false });
const windows = [], lamps = [];
// --- brick rowhouses (south side, facing -z) + warehouses north side ---
const BRICK = [[8, 50, 42], [14, 45, 36], [4, 40, 48], [20, 35, 40], [10, 30, 30]];
const brickMats = BRICK.map((b, i) => toon({ map: P.tex(P3.brick(i + 1, ...b), 1, 1) }));
const tbx = (w, h, d, t) => tbox(w, h, d, t);
const row = (x, z, w, d, h, face, i) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face; world.add(g);
  add(tbx(w, h, d, 3.2), brickMats[i % brickMats.length], 0, h / 2, 0, g);
  add(box(w + 0.4, 0.5, d + 0.4), M.trim, 0, h + 0.1, 0, g);
  add(box(w + 0.3, 0.25, d + 0.3), M.snow, 0, h + 0.45, 0, g);                       // snow on the flat roof
  add(box(1.3, 2.4, 0.14), toon({ color: ['#3f5f4a', '#5a2a22', '#2b3550'][i % 3] }), 0, 1.2, d / 2 + 0.05, g, { cast: false });
  add(box(2.0, 0.3, 0.8), M.trim, 0, 0.15, d / 2 + 0.4, g);
  const floors = Math.max(2, Math.floor((h - 1) / 3));
  for (let fl = 0; fl < floors; fl++) for (const s of [-1, 0, 1]) { if (fl === 0 && s === 0) continue;
    const wm = add(box(1.0, 1.5, 0.1), M.window, s * w * 0.3, 1.6 + fl * 3, d / 2 + 0.05, g, { cast: false }); wm.userData.lit = ((i + fl * 2 + s) % 3) !== 0; windows.push(wm);
    add(box(1.25, 0.18, 0.22), M.trim, s * w * 0.3, 2.45 + fl * 3, d / 2 + 0.1, g, { cast: false }); add(box(1.2, 0.12, 0.25), M.trim, s * w * 0.3, 0.82 + fl * 3, d / 2 + 0.1, g, { cast: false }); }
  return g;
};
{ const r = P.rng(12); let i = 0;
  for (let x = -120; x <= 120; x += 0) { const w = 7 + r() * 3, d = 9, h = 9 + r() * 5; row(x + w / 2, 6.6 + d / 2 + 0.5, w, d, h, Math.PI, i++); x += w + 0.05; }
  for (let x = -120; x <= 120; x += 0) { const w = 9 + r() * 4, d = 12, h = 8 + r() * 6; if (Math.abs(x + w / 2) < 26) { x += w; continue; } row(x + w / 2, -10.5 - d / 2, w, d, h, 0, i++); x += w + 0.05; } }
// gas street lamps
const lampGlowTex = P.tex(P.radial('255,214,130', 0.9));
for (let x = -96; x <= 96; x += 14) for (const s of [-1, 1]) {
  const g = new THREE.Group(); g.position.set(x + (s > 0 ? 7 : 0), 0, s * 5.9); world.add(g);
  add(new THREE.CylinderGeometry(0.07, 0.12, 3.6, 8), M.dark, 0, 1.8, 0, g);
  add(new THREE.CylinderGeometry(0.22, 0.14, 0.5, 6), M.dark, 0, 3.75, 0, g); add(new THREE.ConeGeometry(0.3, 0.3, 6), M.dark, 0, 4.15, 0, g);
  const bulb = add(new THREE.SphereGeometry(0.14, 10, 8), M.bulb, 0, 3.8, 0, g, { cast: false });
  const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: lampGlowTex, color: '#ffd890', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 })); gl.position.set(0, 3.8, 0); gl.scale.set(1.6, 1.6, 1); g.add(gl);
  lamps.push({ bulb, gl });
}
// --- elevated railway (along x at EL_Z). Middle spans are separate groups so they can bend. ---
const elSpans = [];
const elSpan = (x0, x1) => {
  const g = new THREE.Group(); g.position.set((x0 + x1) / 2, PL.EL_Y, PL.EL_Z); world.add(g); const L = x1 - x0;
  for (const s of [-1, 1]) { add(box(L, 0.9, 0.35), M.elSteel, 0, 0, s * 1.6, g); add(box(L, 0.12, 0.12), M.dark, 0, 0.62, s * 0.75, g); }
  for (let k = -L / 2 + 0.4; k < L / 2; k += 0.8) add(box(0.25, 0.15, 3.6), M.wood, k, 0.48, 0, g, { cast: false });
  for (let k = -L / 2 + 1; k < L / 2; k += 2) { const b = add(box(0.1, 1.0, 0.1), M.elDark, k, -0.05, -1.6, g); b.rotation.z = 0.7; const b2 = add(box(0.1, 1.0, 0.1), M.elDark, k, -0.05, 1.6, g); b2.rotation.z = 0.7; }
  return g;
};
const elCols = [];
for (let x = -96; x < 96; x += 8) {
  const sp = elSpan(x, x + 8); sp.userData.x = x + 4; if (Math.abs(x + 4) < 14) elSpans.push(sp);
  const cg = new THREE.Group(); cg.position.set(x, 0, PL.EL_Z); world.add(cg);
  for (const s of [-1, 1]) { add(box(0.45, PL.EL_Y, 0.45), M.elSteel, 0, PL.EL_Y / 2, s * 1.6, cg); add(box(0.8, 0.3, 0.8), M.stone, 0, 0.15, s * 1.6, cg); }
  add(box(0.4, 0.4, 3.6), M.elSteel, 0, PL.EL_Y - 0.6, 0, cg); cg.userData.x = x; if (Math.abs(x) <= 16) elCols.push(cg);
}
// --- the tank ---
const tankG = new THREE.Group(); tankG.position.set(...PL.TANK); world.add(tankG);
const NP = 18, panels = [];
M.steel.map.repeat.set(1.6, 3.2);
for (let i = 0; i < NP; i++) {
  const t0 = (i / NP) * Math.PI * 2, tl_ = Math.PI * 2 / NP, tc = t0 + tl_ / 2;
  const geo = new THREE.CylinderGeometry(PL.TR, PL.TR, PL.TH, 4, 1, true, t0, tl_);
  const piv = new THREE.Group(); piv.position.set(Math.sin(tc) * PL.TR, 0, Math.cos(tc) * PL.TR); tankG.add(piv);
  const m = add(geo, M.steel, -Math.sin(tc) * PL.TR, PL.TH / 2, -Math.cos(tc) * PL.TR, piv); const mi = add(geo, M.steelIn, -Math.sin(tc) * PL.TR, PL.TH / 2, -Math.cos(tc) * PL.TR, piv, { cast: false }); mi.scale.setScalar(0.995);
  piv.userData = { tc, axis: new THREE.Vector3(Math.cos(tc), 0, -Math.sin(tc)) }; panels.push(piv);
}
const tankRoof = new THREE.Group(); tankRoof.position.y = PL.TH; tankG.add(tankRoof);
add(new THREE.ConeGeometry(PL.TR + 0.3, 2.6, 36), toon({ color: '#7d8590' }), 0, 1.3, 0, tankRoof); add(new THREE.CylinderGeometry(PL.TR + 0.35, PL.TR + 0.35, 0.4, 36), M.dark, 0, 0, 0, tankRoof);
add(new THREE.CylinderGeometry(0.8, 0.8, 0.8, 12), M.dark, 0, 2.8, 0, tankRoof);
// ladder up the side
{ const lg = new THREE.Group(); const a = 0.75; lg.position.set(Math.sin(a) * (PL.TR + 0.3), 0, Math.cos(a) * (PL.TR + 0.3)); lg.rotation.y = a; tankG.add(lg);
  for (const s of [-1, 1]) add(box(0.08, PL.TH, 0.08), M.dark, s * 0.3, PL.TH / 2, 0, lg); for (let y = 0.4; y < PL.TH; y += 0.45) add(box(0.6, 0.05, 0.05), M.dark, 0, y, 0, lg, { cast: false }); }
const molInside = add(new THREE.CylinderGeometry(PL.TR - 0.1, PL.TR - 0.1, 1, 36), M.mol, 0, 0, 0, tankG, { cast: false }); molInside.visible = false;
const paintBand = add(new THREE.CylinderGeometry(PL.TR + 0.09, PL.TR + 0.09, 1, 48, 1, true), M.paint, 0, 0, 0, tankG, { cast: false }); paintBand.visible = false;
// leak streaks on the street-facing side
const streaks = [];
{ const r = P.rng(31); for (let i = 0; i < 16; i++) {
  const a = (r() - 0.5) * 1.6, top = 3 + r() * 10, len = top - 0.2 - r() * (top * 0.4);
  const g = new THREE.Group(); g.position.set(Math.sin(a) * (PL.TR + 0.04), top, Math.cos(a) * (PL.TR + 0.04)); g.rotation.y = a; tankG.add(g);
  const m = add(box(0.12 + r() * 0.18, len, 0.04), M.molDrip, 0, -len / 2, 0, g, { cast: false }); const tip = add(new THREE.SphereGeometry(0.1, 10, 8), M.molDrip, 0, -len, 0.02, g, { cast: false }); tip.scale.set(1, 1.4, 0.5);
  g.userData = { len, m, tip, d: r() }; streaks.push(g); } }
// flying rivets
const rivets = []; for (let i = 0; i < 30; i++) { const m = add(new THREE.SphereGeometry(0.12, 8, 6), M.dark, 0, 0, 0, world, { cast: false }); m.visible = false; rivets.push(m); }
// pipe to the ship
{ const a = V3([-4, PL.TH + 0.5, PL.TANK[2] - 8]), b = V3([PL.SHIP[0] + 2, 4, PL.SHIP[2] + 4]), d = b.clone().sub(a);
  const p = add(new THREE.CylinderGeometry(0.35, 0.35, d.length(), 10), M.dark, 0, 0, 0, world); p.position.copy(a).addScaledVector(d, 0.5); p.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  for (let k = 1; k < 4; k++) { const q = a.clone().lerp(b, k / 4); add(box(0.3, q.y, 0.3), M.dark, q.x, q.y / 2, q.z, world); } }
// harbor: water, pier, tanker ship
const water = add(new THREE.PlaneGeometry(2400, 1200), M.water, 0, -0.9, PL.WATER_Z - 600, world, { cast: false }); water.rotation.x = -Math.PI / 2;
add(box(140, 1.6, 1.2), M.stone, 0, -0.2, PL.WATER_Z, world);
{ const s = new THREE.Group(); s.position.set(...PL.SHIP); s.rotation.y = 0.08; world.add(s);
  add(box(46, 5, 9), M.hull, 0, 1.4, 0, s); add(box(46.1, 1.2, 9.1), M.hullRed, 0, -0.4, 0, s); add(box(44, 0.3, 8.6), M.wood, 0, 4.0, 0, s);
  add(tbox(8, 4, 7, 2), M.cabin, 14, 6, 0, s); add(new THREE.CylinderGeometry(1.1, 1.1, 5, 14), M.hullRed, 14, 10, 0, s); add(new THREE.CylinderGeometry(1.15, 1.15, 1, 14), M.dark, 14, 12.6, 0, s);
  for (const x of [-12, 2]) { add(new THREE.CylinderGeometry(0.2, 0.25, 12, 8), M.wood, x, 10, 0, s); add(box(0.15, 0.15, 6), M.wood, x, 13, 0, s); } }
// far shore + hills
{ const rt = P.rng(45); for (let i = 0; i < 16; i++) { const x = -500 + i * 70 + rt() * 30, h = add(new THREE.SphereGeometry(40 + rt() * 40, 20, 10), i % 2 ? M.hill : M.hillFar, x, -16, -420 - rt() * 120, world, { cast: false }); h.scale.y = 0.4 + rt() * 0.25; }
  for (let i = 0; i < 14; i++) { const a = rt() * Math.PI + 0.1, d = 260 + rt() * 160; const h = add(new THREE.SphereGeometry(50 + rt() * 50, 20, 10), i % 2 ? M.hill : M.hillFar, Math.cos(a) * d, -14, Math.sin(a) * d, world, { cast: false }); h.scale.y = 0.4 + rt() * 0.3; }
  for (let i = 0; i < 40; i++) { const x = (rt() - 0.5) * 300, z = 30 + rt() * 120; if (Math.abs(z) < 26) continue; add(tbox(8 + rt() * 8, 8 + rt() * 14, 8 + rt() * 6, 3.2), brickMats[i % 5], x, 0, z, world).position.y = 6; } }
// snow patches
{ const r = P.rng(70); for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 70, z = -12 - r() * 32; if (Math.hypot(x - PL.TANK[0], z - PL.TANK[2]) < PL.TR + 1) continue; const m = add(new THREE.CircleGeometry(1, 16), M.snow, x, 0.03, z, world, { cast: false }); m.rotation.x = -Math.PI / 2; m.scale.set(1 + r() * 2.5, 0.6 + r() * 1.5, 1); } }
// --- the wooden house that gets shoved ---
const houseG = new THREE.Group(); houseG.position.set(...PL.HOUSE); world.add(houseG);
add(box(8.6, 0.8, 7.6), M.stone, PL.HOUSE[0], 0.4, PL.HOUSE[2], world);   // foundation stays put
const houseBody = new THREE.Group(); houseG.add(houseBody);
{ const wm = toon({ map: P.tex(P3.clapboard(6, 200, 18, 72), 1, 1) }); add(tbox(8, 6, 7, 4), wm, 0, 3.8, 0, houseBody);
  const rf = add(new THREE.ConeGeometry(5.9, 2.8, 4), toon({ color: '#5a3a34' }), 0, 8.2, 0, houseBody); rf.rotation.y = Math.PI / 4; rf.scale.set(1.0, 1, 0.92);
  add(box(1.2, 2.2, 0.12), M.door, 0, 1.9, 3.55, houseBody, { cast: false });
  for (const [x, y] of [[-2.5, 2.4], [2.5, 2.4], [-2.5, 5.2], [2.5, 5.2], [0, 5.2]]) { add(box(1.0, 1.3, 0.1), M.window, x, y, 3.55, houseBody, { cast: false }); add(box(1.2, 0.15, 0.2), M.white, x, y - 0.75, 3.6, houseBody, { cast: false }); }
  add(box(8.4, 0.3, 7.4), M.snow, 0, 6.85, 0, houseBody, { cast: false }); }
// --- the molasses wave (front at local x=0, travelling +x) and the flood sheet ---
const waveG = new THREE.Group(); world.add(waveG);
{ const Wz = 14, sh = new THREE.Shape();
  sh.moveTo(-6, 0); sh.lineTo(0.62, 0); sh.quadraticCurveTo(0.42, 0.04, 0.3, 0.22); sh.bezierCurveTo(0.18, 0.42, 0.2, 0.68, 0.38, 0.84);
  sh.quadraticCurveTo(0.5, 0.92, 0.62, 0.84); sh.quadraticCurveTo(0.72, 0.8, 0.8, 0.78); sh.bezierCurveTo(0.88, 0.88, 0.72, 1.06, 0.45, 1.06);
  sh.lineTo(0.0, 1.0); sh.quadraticCurveTo(-0.8, 0.86, -1.6, 0.84); sh.lineTo(-6, 0.8); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: Wz, bevelEnabled: false, curveSegments: 24 }); geo.translate(0, 0, -Wz / 2);
  const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.5, uv.getY(i) * 0.5);
  const body = add(geo, M.mol, 0, 0, 0, waveG); const lip = body;
  for (let k = 0; k < 16; k++) { const d = add(new THREE.ConeGeometry(0.03, 0.2, 8), M.mol, 0.74, 0.7, -Wz / 2 + 0.4 + k * (Wz - 0.8) / 15, waveG); d.rotation.z = Math.PI; d.scale.y = 0.5 + ((k * 7) % 5) * 0.3; }
  for (let k = 0; k < 12; k++) { const bb = add(new THREE.SphereGeometry(0.1, 12, 8), M.mol, 0.1 + (k % 3) * 0.18, 1.0, -Wz / 2 + 0.6 + k * (Wz - 1.2) / 11, waveG); bb.scale.set(1.4, 0.7, 1.8); }
  waveG.userData = { body, lip }; }
const waveBlobs = []; { const r = P.rng(80); for (let i = 0; i < 26; i++) { const m = add(new THREE.SphereGeometry(1, 12, 8), M.mol, 0, 0, 0, world, { cast: false }); m.userData.r = [r(), r(), r()]; waveBlobs.push(m); } }
const flood = add(new THREE.PlaneGeometry(600, 300), M.molFlat, 0, 0, -40, world, { cast: false }); flood.rotation.x = -Math.PI / 2; flood.visible = false;
// floating cap on the flood (memorial shot)
const capG = new THREE.Group(); world.add(capG);
{ const c = add(new THREE.SphereGeometry(0.28, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon({ color: '#6a5a4a' }), 0, 0, 0, capG); c.scale.y = 0.55; const b = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16), toon({ color: '#5a4a3a' }), 0, 0.01, 0.22, capG); b.scale.z = 0.7; }
// rescue rope & sawhorse etc. are 2D props drawn on cards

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
}function worldState(Wd, f, L) {
  const night = !!L.night;
  for (const w of windows) w.material = night && w.userData.lit ? M.winLit : M.window;
  for (const l of lamps) { l.bulb.material = night ? M.bulb : M.bulbOff; l.gl.visible = night; }
  for (const c of clouds) c.visible = !night && (L.clouds !== false);
  // tank
  const tk = Wd.tank || {}; tankG.visible = tk.hide !== true;
  const wob = tk.wobble || 0; tankG.scale.set(1 + wob, 1, 1 + wob);
  const burst = tk.burst || 0;
  panels.forEach((pv, i) => { const d = pv.userData; const front = Math.cos(d.tc - 0.15); const k = front > 0.55 ? burst * (0.9 + 0.5 * ((i * 0.37) % 1)) : front > 0.2 ? burst * 0.25 : 0; pv.quaternion.setFromAxisAngle(d.axis, Math.min(0.5, k * 0.5)); pv.position.y = -k * 2.5; });
  tankRoof.position.y = PL.TH - burst * 5; tankRoof.rotation.set(burst * 0.18, 0, burst * 0.1);
  streaks.forEach((s) => { const k = clamp01(((tk.streak || 0) * 1.4 - s.userData.d * 0.4)); s.visible = k > 0.01; s.scale.y = Math.max(0.01, k); s.userData.tip.scale.set(1, 1.4 / Math.max(0.05, k), 0.5); });
  paintBand.visible = (tk.paint || 0) > 0.001; if (paintBand.visible) { const h = PL.TH * tk.paint; paintBand.scale.y = h; paintBand.position.y = h / 2; }
  // rivets flying out of the seam
  rivets.forEach((m, i) => { m.visible = false; if (Wd.rivets == null) return; const t = (f - Wd.rivets - (i % 10) * 1.2) / 30; if (t < 0) return;
    const a = (i * 0.618 % 1 - 0.5) * 0.9 + 0.3, y0 = 2 + (i * 0.37 % 1) * 9, r = PL.TR + 0.1; const out = new THREE.Vector3(Math.sin(a), 0, Math.cos(a));
    const v = 9 + (i % 5) * 2; m.visible = true; m.position.set(PL.TANK[0] + out.x * (r + v * t), y0 + 4 * t - 4.9 * t * t, PL.TANK[2] + out.z * (r + v * t)); if (m.position.y < 0.1) m.position.y = 0.1; });
  // elevated railway bend
  const sag = (Wd.el && Wd.el.sag) || 0;
  elSpans.forEach((sp) => { const x = sp.userData.x, b = Math.exp(-(((x + 2) / 7) ** 2)); sp.position.y = PL.EL_Y - sag * 2.8 * b; sp.position.z = PL.EL_Z + sag * 1.6 * b; sp.rotation.set(sag * 0.35 * b, 0, sag * 0.5 * Math.sign(x + 2) * b * Math.abs(x + 2) / 6); });
  elCols.forEach((c) => { const x = c.userData.x, b = Math.exp(-(((x + 2) / 7) ** 2)); c.rotation.set(sag * 0.55 * b, 0, sag * 0.12 * Math.sign(x + 2) * b); });
  // shoved house
  const sh = (Wd.house && Wd.house.shove) || 0; houseBody.position.set(sh * 4.5, sh * 0.3, sh * 1.5); houseBody.rotation.set(0, -sh * 0.12, -sh * 0.16);
  // wave
  waveG.visible = !!Wd.wave; waveBlobs.forEach((b) => (b.visible = false));
  if (Wd.wave) { const w = Wd.wave; waveG.position.set(w.x, 0, w.z || 0); waveG.scale.set(w.h, w.h, 1); waveG.rotation.y = w.rot || 0;
    waveG.scale.x = w.h * (1 + 0.03 * Math.sin(f * 0.3));
    waveBlobs.forEach((b, i) => { const R_ = b.userData.r, ph = ((f * 0.045 + R_[0]) % 1); b.visible = true; const loc = new THREE.Vector3(0.62 + ph * 0.35, 0.02 + Math.sin(ph * Math.PI) * 0.2 * R_[1], (R_[2] - 0.5) * 13); loc.x *= w.h; loc.y *= w.h;
      loc.applyAxisAngle(new THREE.Vector3(0, 1, 0), w.rot || 0); b.position.set(w.x + loc.x, loc.y, (w.z || 0) + loc.z); b.scale.setScalar((0.25 + 0.4 * R_[1]) * w.h * 0.12 * (1 - ph * 0.6)); }); }
  flood.visible = Wd.flood != null; if (flood.visible) flood.position.y = Wd.flood;
  molInside.visible = false;
  capG.visible = !!Wd.cap; if (Wd.cap) { capG.position.set(...Wd.cap); capG.rotation.set(Math.sin(f * 0.05) * 0.08, f * 0.004, Math.cos(f * 0.04) * 0.06); }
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
