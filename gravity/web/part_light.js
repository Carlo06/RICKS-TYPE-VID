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

