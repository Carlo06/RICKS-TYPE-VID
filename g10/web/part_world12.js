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
