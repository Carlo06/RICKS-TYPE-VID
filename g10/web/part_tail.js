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
