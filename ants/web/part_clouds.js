// clouds: painted billboards (follow camera) -- day only
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 16; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const cg = c.getContext('2d'); cg.filter = 'blur(10px)';
    for (let k = 0; k < 26; k++) { const rad = 40 + r() * 55, x = 300 + (r() + r() + r() - 1.5) * 220, y = 235 + (r() + r() - 1) * 30 - Math.max(0, 110 - Math.abs(x - 300)) * 0.45 * r();
      const gr = cg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    cg.globalCompositeOperation = 'source-atop'; const sh = cg.createLinearGradient(0, 150, 0, 320); sh.addColorStop(0, 'rgba(170,176,200,0)'); sh.addColorStop(1, 'rgba(150,156,186,.55)'); cg.fillStyle = sh; cg.fillRect(0, 0, 600, 400);
    cg.filter = 'none'; cg.globalCompositeOperation = 'destination-in'; cg.save(); cg.translate(300, 215); cg.scale(1, 0.62); const em = cg.createRadialGradient(0, 0, 0, 0, 0, 290); em.addColorStop(0, 'rgba(0,0,0,1)'); em.addColorStop(0.62, 'rgba(0,0,0,1)'); em.addColorStop(1, 'rgba(0,0,0,0)'); cg.fillStyle = em; cg.fillRect(-300, -400, 600, 800); cg.restore(); cg.globalCompositeOperation = 'source-over';
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false, color: '#f2f4fa', opacity: 0.9 }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.userData.off = [Math.cos(a) * d, 200 + r() * 180, Math.sin(a) * d]; m.scale.setScalar(200 + r() * 160);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
