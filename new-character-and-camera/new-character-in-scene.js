// new-character-in-scene.js: puts the 2.5D ink character into a three.js scene.
// Every joint is projected with the real camera and the figure is drawn at full screen resolution each frame, so the ink stays
// crisp at any zoom and the body turns continuously when the camera orbits. The drawing is shown on an upright plane at the
// character's depth (sampled in screen space), so 3D objects can pass in front of and behind it, and fog / focus blur work.
// Usage:  const st = makeStage25(THREE, { scene, W, H, camera });  st.draw(actors, sunDir, frame);
// actor: { x, y, z, yaw (degrees, 0 = facing +z; default = facing the camera), s, outfit, pose, expr, look, blink, talk, t, light:[x,y],
//          hands, held, fx, rim, tint, alpha, zOff (metres towards the camera, for sitting on or in things), shadow, blob, flap, order, after(S) }
import { drawChar, ortho, M_PER_UNIT, clamp, CAPMAN } from './new-character.js';
const D = Math.PI / 180;

/** Projection of body-space points through a real camera. */
export function perspView(a, cam, W, H) {
  const s = (a.s || 1) * M_PER_UNIT, th = a.yaw * D, c = Math.cos(th), sn = Math.sin(th), e = cam.matrixWorldInverse.elements, P = cam.projectionMatrix.elements, C = cam.position;
  const world = (p) => [a.x + s * (p[0] * c + p[2] * sn), a.y + s * p[1], a.z + s * (-p[0] * sn + p[2] * c)];
  const depth = (w) => -(e[2] * w[0] + e[6] * w[1] + e[10] * w[2] + e[14]), d0 = depth(world([0, 150, 0]));
  return { d0, world, psi: (p) => { const w = world(p); return a.yaw - Math.atan2(C.x - w[0], C.z - w[2]) / D; }, el: (p) => { const w = world(p); return Math.atan2(C.y - w[1], Math.hypot(C.x - w[0], C.z - w[2])) / D; },
    proj: (p) => { const w = world(p), d = Math.max(0.06, depth(w)), vx = e[0] * w[0] + e[4] * w[1] + e[8] * w[2] + e[12], vy = e[1] * w[0] + e[5] * w[1] + e[9] * w[2] + e[13];
      return { x: W / 2 * (1 + vx * P[0] / d), y: H / 2 * (1 - vy * P[5] / d), k: s * P[5] / d * H / 2, z: (d0 - d) / s, w }; } };
}

export function makeStage25(THREE, { scene, camera, W = 1080, H = 1920, shadowRes = 512 }) {
  const uRes = { value: new THREE.Vector2(W, H) }, SPAN = 4.4;
  // upright plane + a strip on the ground towards the camera, so the nearer foot is not buried in the floor
  const geo = (() => { const w = 2.3, y0 = -1.3, y1 = 3.5, f = 3; const p = new Float32Array([-w, y0, 0, w, y0, 0, w, y1, 0, -w, y0, 0, w, y1, 0, -w, y1, 0]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(12), 2)); return g; })();
  const flapGeo = (() => { const w = 2.3, f = 2.6, y = 0.012; const p = new Float32Array([-w, y, f, w, y, f, w, y, -0.02, -w, y, f, w, y, -0.02, -w, y, -0.02]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(12), 2)); return g; })();
  const shGeo = new THREE.PlaneGeometry(SPAN, SPAN); shGeo.translate(0, SPAN / 2 - 0.5, 0);
  const blobTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), G = g.createRadialGradient(64, 64, 0, 64, 64, 64); G.addColorStop(0, 'rgba(10,8,20,.85)'); G.addColorStop(0.45, 'rgba(10,8,20,.6)'); G.addColorStop(1, 'rgba(10,8,20,0)'); g.fillStyle = G; g.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
  const pool = [];
  const make = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = tex.magFilter = THREE.LinearFilter;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true, toneMapped: false });
    mat.onBeforeCompile = (s) => { s.uniforms.uRes25 = uRes; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec2 uRes25;\nvoid main() {').replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D( map, gl_FragCoord.xy / uRes25 );\n#endif'); };
    const nd = new THREE.ShaderMaterial({ uniforms: { map: { value: tex }, uRes: uRes }, side: THREE.DoubleSide,
      vertexShader: 'varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec2 uRes; varying float vD; void main(){ if(texture2D(map, gl_FragCoord.xy/uRes).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }' });
    const mesh = new THREE.Mesh(geo, mat), flap = new THREE.Mesh(flapGeo, mat); mesh.userData.nd = flap.userData.nd = nd; mesh.frustumCulled = flap.frustumCulled = false; mesh.castShadow = flap.castShadow = false;
    const sc = document.createElement('canvas'); sc.width = sc.height = shadowRes; const sg = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.generateMipmaps = false; st.minFilter = THREE.LinearFilter;
    const cast = new THREE.Mesh(shGeo, new THREE.MeshBasicMaterial({ map: st, alphaTest: 0.4, colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); cast.castShadow = true; cast.userData.ndSkip = true; cast.frustumCulled = false;
    cast.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: st, alphaTest: 0.4, side: THREE.DoubleSide });
    const blobs = [0, 1, 2].map(() => { const b = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); b.rotation.x = -Math.PI / 2; b.userData.ndSkip = true; b.renderOrder = 1; b.castShadow = false; scene.add(b); return b; });
    scene.add(mesh, flap, cast); return { c, g, tex, mat, mesh, flap, sg, st, cast, blobs };
  };
  const hide = (h) => { h.mesh.visible = h.flap.visible = h.cast.visible = false; h.blobs.forEach((b) => { b.visible = false; }); };
  return {
    pool,
    /** Draw every 2.5D actor for this frame. Call after the camera is set and before rendering. Returns the projected joints per actor (S.Rh.w = world position of the right hand...). */
    draw(list, sunDir, f = 0) {
      pool.forEach(hide); camera.updateMatrixWorld(); const out = []; let i = 0;
      const right = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 0), up = new THREE.Vector3().setFromMatrixColumn(camera.matrixWorld, 1);
      for (const a0 of list) {
        const a = { t: f, y: 0, ...a0 }, dx = camera.position.x - a.x, dz = camera.position.z - a.z, face = Math.atan2(dx, dz); if (a.yaw === undefined) a.yaw = face / D;
        const V = perspView(a, camera, W, H); if (V.d0 < 0.35 && !a.crowd) { out.push(null); continue; }
        const h = pool[i] || (pool[i] = make()); i++;
        // light on the drawing: side fixed per shot (a.light) or taken from the sun
        let light = a.light; if (!light) { const lx = sunDir.dot(right), ly = -sunDir.dot(up); light = [(lx >= 0 ? 1 : -1) * clamp(Math.abs(lx), 0.62, 0.85), clamp(ly, -0.75, -0.5)]; }
        const c = { outfit: a.outfit || CAPMAN, pose: a.pose || {}, expr: a.expr || 'neutral', look: a.look || [0, 0], blink: a.blink || 0, talk: a.talk || 0, t: a.t, light, hands: a.hands || {}, held: a.held || [], fx: a.fx || [], rim: a.rim, blush: a.blush, headScale: a.headScale, skinTint: a.skinTint, tintK: a.tintK, order: a.order25, behind: a.behind, mid: a.mid, front: a.front, mouth: a.mouth, browUp: a.browUp, gloom: a.gloom };
        const g = h.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); const S = a.draw ? (a.draw(g, V, a) || {}) : drawChar(g, c, V); out.push(S); h.tex.needsUpdate = true;
        const s = a.s || 1, zo = a.zOff || 0, hd = Math.hypot(dx, dz) || 1, px = a.x + dx / hd * zo, pz = a.z + dz / hd * zo;
        h.mesh.visible = true; h.mesh.position.set(px, a.y, pz); h.mesh.rotation.set(0, a.plane ?? face, 0); h.mesh.scale.setScalar(s * (a.span || 1)); h.mesh.renderOrder = h.flap.renderOrder = a.order || 2;
        h.flap.visible = a.flap !== false; h.flap.position.set(px, a.ground ?? a.y, pz); h.flap.rotation.set(0, a.plane ?? face, 0); h.flap.scale.set(s * (a.span || 1), s, s);
        h.mat.color.set(a.tint || '#ffffff'); h.mat.opacity = a.alpha ?? 1; h.mat.fog = a.fog !== false; h.mat.depthTest = !a.over;
        // shadow: the same pose seen from the sun, on a plane that faces the sun
        if (a.shadow !== false) { const az = Math.atan2(sunDir.x, sunDir.z), k = shadowRes / SPAN * M_PER_UNIT; h.cast.visible = true; h.cast.position.set(a.x, a.y, a.z); h.cast.rotation.set(0, az, 0); h.cast.scale.setScalar(s); const q = h.sg; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, shadowRes, shadowRes); drawChar(q, { ...c, fx: [], behind: null, mid: null, front: null, expr: 'neutral' }, ortho(a.yaw - az / D, 0, shadowRes / 2, shadowRes - 0.5 * shadowRes / SPAN, k)); h.st.needsUpdate = true; }
        // contact shadows under each foot and the body
        h.blobs.forEach((b) => { b.visible = false; });
        if (a.blob !== false) { const gy = (a.ground ?? a.y) + 0.014, fy = (w) => clamp(1 - (w[1] - gy) / (0.42 * s)); [[S.Lan, S.Ltoe], [S.Ran, S.Rtoe]].forEach(([p, t], j) => { const b = h.blobs[j], o = fy(p.w); b.visible = o > 0.02; b.position.set((p.w[0] + t.w[0]) / 2, gy, (p.w[2] + t.w[2]) / 2); b.scale.set(0.34 * s, 0.24 * s, 1); b.material.opacity = 0.75 * o * o; });
          const b = h.blobs[2], o = clamp(1 - (S.piv.w[1] - gy - 0.7 * s) / (1.6 * s)); b.visible = o > 0.02; b.position.set(S.piv.w[0], gy - 0.002, S.piv.w[2]); b.scale.set(1.15 * s, 0.8 * s, 1); b.material.opacity = 0.34 * o; }
        if (a.after) a.after(S, a);
      }
      return out;
    },
  };
}
