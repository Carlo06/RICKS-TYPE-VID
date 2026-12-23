// scene-engine.js: slim three.js stage for 2.5D Shorts: sky, sun + soft shadows, 2.5D cast, bloom + grade, focus blur, whip blur.
// const E = makeEngine25(canvas); build the set into E.scene; per frame: E.render(f, { cam, light, actors, dof, flash, whip, shadowAt }).
import * as THREE from './lib/three.module.js';
import { makeStage25 } from './new-character-in-scene.js';
const rx = (a) => a * Math.PI / 180;
export const DAY = { sunDir: [-0.55, 0.72, 0.5], sun: '#fff0d2', sunI: 3.3, sky: '#bfe0ff', ground: '#8fae62', hemi: 1.55, skyTop: '#2f8fe6', skyMid: '#7cc4f8', skyHor: '#dff2ff', fog: '#cfe8fb', fogNear: 45, fogFar: 420, sat: 1.12, vig: 0.16, bloom: 0.75, gain: '#ffffff', lift: '#000000', shadowExt: 11 };
export function makeEngine25(canvas, { W = 1080, H = 1920, shadow = 2048 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true }); renderer.setPixelRatio(1); renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1600); scene.fog = new THREE.Fog('#fff', 40, 600);
  const hemi = new THREE.HemisphereLight('#fff', '#fff', 1), sun = new THREE.DirectionalLight('#fff', 3); sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.025; sun.shadow.radius = 2.4; scene.add(hemi, sun, sun.target);
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sd: { value: new THREE.Vector3(0, 1, 0) }, sc: { value: new THREE.Color('#fff4d8') } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 20), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `uniform vec3 top, mid, hor, sd, sc; varying vec3 vP; void main(){ vec3 p=normalize(vP); float h=clamp(p.y,0.,1.); vec3 c=mix(hor, mid, smoothstep(0.,.22,h)); c=mix(c, top, smoothstep(.16,.85,h)); float s=max(dot(p,normalize(sd)),0.); c+=sc*(.55*pow(s,260.)+.22*pow(s,18.)+.10*pow(s,4.)); gl_FragColor=vec4(c,1.); }` }));
  sky.userData.sky = true; sky.renderOrder = -5; scene.add(sky);
  const ndMat = new THREE.ShaderMaterial({ side: THREE.DoubleSide,
    vertexShader: `varying vec3 vN; varying float vD; void main(){ vec4 pp=vec4(position,1.); vec3 nn=normal;
#ifdef USE_INSTANCING
 pp=instanceMatrix*pp; nn=mat3(instanceMatrix)*nn;
#endif
 vN=normalize(normalMatrix*nn); vec4 mv=modelViewMatrix*pp; vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
    fragmentShader: 'varying vec3 vN; varying float vD; void main(){ gl_FragColor=vec4(normalize(vN)*.5+.5, vD); }' });
  const stage = makeStage25(THREE, { scene, camera, W, H });
  const rtC = new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }), rtN = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), rtG = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
  const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.PlaneGeometry(2, 2), vs = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }', pass = (u, fs) => { const s = new THREE.Scene(), m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, toneMapped: false }); s.add(new THREE.Mesh(quad, m)); return s; };
  const gU = { col: { value: rtC.texture }, nd: { value: rtN.texture }, res: { value: new THREE.Vector2(W, H) }, sat: { value: 1.1 }, lift: { value: new THREE.Color() }, gain: { value: new THREE.Color() }, vig: { value: 0.2 }, flash: { value: 0 }, bloom: { value: 0.8 }, seed: { value: 0 } };
  const grade = pass(gU, `uniform sampler2D col, nd; uniform vec2 res; uniform float sat, vig, flash, bloom, seed; uniform vec3 lift, gain; varying vec2 vUv;
    void main(){ vec3 c=texture2D(col,vUv).rgb, bl=vec3(0.);
      for(int i=0;i<12;i++){ float a=float(i)*.5236; for(int j=1;j<=3;j++){ vec2 o=vec2(cos(a+float(j)),sin(a+float(j)))*float(j*j)*5./res*1.8; vec4 sn=texture2D(nd,vUv+o); if(dot(sn.rgb,sn.rgb)<.01&&sn.a>0.) continue; vec3 sb=texture2D(col,vUv+o).rgb; float lb=dot(sb,vec3(.299,.587,.114)); bl+=sb*smoothstep(.72,1.,lb)/float(j); } }
      vec4 n0=texture2D(nd,vUv); float card=(dot(n0.rgb,n0.rgb)<.01&&n0.a>0.)?.7:0.; c+=bl/22.*bloom*.5*(1.-1.32*card); vec3 raw=clamp(c,0.,1.); float l=dot(c,vec3(.299,.587,.114)); c=mix(vec3(l),c,sat); c=clamp(c,0.,1.); c=mix(c,c*c*(3.-2.*c),.22); c=mix(c,raw,card); c=c*gain+lift; vec2 q=(vUv-.5)*vec2(1.,.75); c*=1.-vig*dot(q,q)*2.2; c=mix(c,vec3(1.),flash);
      c+=(fract(sin(dot(vUv*res+seed,vec2(12.9898,78.233)))*43758.5453)-.5)*.006; gl_FragColor=vec4(c,1.); }`);
  const dU = { src: { value: rtG.texture }, nd: { value: rtN.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 }, whip: { value: new THREE.Vector2() } };
  const lens = pass(dU, `uniform sampler2D src, nd; uniform vec2 res, whip; uniform float focus, cinf, near; varying vec2 vUv;
    float coc(vec2 uv){ float d=texture2D(nd,uv).a; if(d<=0.) d=2000.; float k=1.-focus/d; return k>0.?cinf*k:min(-k*cinf*near,cinf*1.4); }
    void main(){ if(dot(whip,whip)>1.){ vec3 a=vec3(0.); for(int i=0;i<36;i++){ float t=float(i)/35.-.5; a+=texture2D(src,vUv+whip*t/res).rgb; } gl_FragColor=linearToOutputTexel(vec4(a/36.,1.)); return; }
      float c0=coc(vUv); if(cinf<.5||c0<.6){ gl_FragColor=linearToOutputTexel(vec4(texture2D(src,vUv).rgb,1.)); return; }
      vec3 acc=vec3(0.); float w0=0.; for(int i=0;i<48;i++){ float fi=float(i),r=sqrt((fi+.5)/48.),a=fi*2.39996; vec2 o=vec2(cos(a),sin(a))*r*c0/res; float cs=coc(vUv+o),w=smoothstep(r*c0-1.5,r*c0+.5,cs+.5); acc+=texture2D(src,vUv+o).rgb*w; w0+=w; } gl_FragColor=linearToOutputTexel(vec4(acc/max(w0,1e-3),1.)); }`);
  const swap = (on) => scene.traverse((o) => {
    if (!o.isMesh) { if (o.isSprite || o.isLine || o.isPoints) { if (on) { o.userData.v0 = o.visible; o.visible = false; } else if (o.userData.v0 !== undefined) { o.visible = o.userData.v0; delete o.userData.v0; } } return; }
    if (on) { o.userData.m0 = o.material; if (o.userData.ndSkip || o.userData.sky) { o.userData.v0 = o.visible; o.visible = false; return; } o.material = o.userData.nd || ndMat; }
    else { o.material = o.userData.m0; if (o.userData.v0 !== undefined) { o.visible = o.userData.v0; delete o.userData.v0; } } });
  const sdir = new THREE.Vector3(), foc = new THREE.Vector3();
  const E = { THREE, renderer, scene, camera, stage, hemi, sun, sky, skyU, joints: [], sunDir: sdir,
    render(f, S) {
      const L = { ...DAY, ...(S.light || {}) }, C = S.cam; sdir.set(...L.sunDir).normalize();
      hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi; sun.color.set(L.sun); sun.intensity = L.sunI; scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
      skyU.top.value.set(L.skyTop); skyU.mid.value.set(L.skyMid); skyU.hor.value.set(L.skyHor); skyU.sd.value.copy(sdir);
      camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0)); camera.fov = C.fov; camera.near = C.near || 0.08; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      foc.set(...(S.shadowAt || C.look)); sun.position.copy(foc).addScaledVector(sdir, 80); sun.target.position.copy(foc); const e = L.shadowExt, sc = sun.shadow.camera; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = L.shadowNear || 1; sc.far = 200; sc.updateProjectionMatrix(); sky.position.copy(camera.position);
      if (S.world) S.world(f); E.joints = stage.draw(S.actors || [], sdir, f);
      renderer.setRenderTarget(rtC); renderer.setClearColor(0, 1); renderer.clear(); renderer.render(scene, camera);
      const fog = scene.fog; scene.fog = null; renderer.shadowMap.autoUpdate = false; swap(true); renderer.setRenderTarget(rtN); renderer.setClearColor(0, 0); renderer.clear(); renderer.render(scene, camera); swap(false); scene.fog = fog; renderer.shadowMap.autoUpdate = true;
      gU.sat.value = L.sat; gU.vig.value = L.vig; gU.bloom.value = L.bloom; gU.gain.value.set(L.gain); gU.lift.value.set(L.lift); gU.flash.value = S.flash || 0; gU.seed.value = (f * 7.13) % 97; renderer.setRenderTarget(rtG); renderer.render(grade, cam2);
      const D = S.dof || { focus: 8, cinf: 0 }; dU.focus.value = D.focus; dU.cinf.value = D.cinf; dU.near.value = D.near ?? 1; dU.whip.value.set(...(S.whip || [0, 0])); renderer.setRenderTarget(null); renderer.render(lens, cam2); return true;
    } };
  return E;
}
export { THREE };
