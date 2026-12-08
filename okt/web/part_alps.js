// Alps on the northern horizon: ridge bands with a crisp snowline (unfogged, hazy)
const mountMats = [];
{ const r = P.rng(31);
  const layer = (R, hmin, hmax, cb, cr, cs, span) => { const N = 700, pos = [], col = [], idx = [], C = [cb, cr, cs, cs].map((x) => new THREE.Color(x)); const ph = [r() * 6, r() * 6, r() * 6, r() * 6, r() * 6];
    for (let i = 0; i <= N; i++) { const a = -Math.PI / 2 + (i / N - 0.5) * span;
      let h = 0.42 * (0.5 + 0.5 * Math.sin(a * 6 + ph[0])) + 0.3 * (1 - Math.abs(Math.sin(a * 17 + ph[1]))) + 0.18 * (1 - Math.abs(Math.sin(a * 47 + ph[2]))) + 0.07 * (1 - Math.abs(Math.sin(a * 121 + ph[3]))) + 0.03 * Math.sin(a * 311 + ph[4]);
      const H = hmin + (hmax - hmin) * h, sl = hmin + (hmax - hmin) * (0.5 + 0.08 * Math.sin(a * 29 + ph[1])), x = Math.cos(a) * R, z = Math.sin(a) * R, S = Math.min(sl, H);
      pos.push(x, -20, z, x, S - 0.5, z, x, S, z, x, H, z); for (let k = 0; k < 4; k++) col.push(C[k].r, C[k].g, C[k].b); }
    for (let i = 0; i < N; i++) { const b = i * 4, n = b + 4; for (let k = 0; k < 3; k++) idx.push(b + k, n + k, b + k + 1, n + k, n + k + 1, b + k + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx);
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }); mountMats.push(mat);
    const m = add(g, mat, 0, 0, 0, meadow, { cast: false }); m.userData.ndSkip = true; m.renderOrder = -1; };
  layer(1180, 110, 300, '#a4b0c8', '#94a2bc', '#f2f5fa', 2.6); layer(1080, 40, 150, '#8494b0', '#7a8aa6', '#e2e8f2', 2.4); }
// ---- forest: instanced pines with snow ----
const tierG = (r, h, y, seed, droop = 0.22) => { const g = new THREE.ConeGeometry(r, h, 12, 1); const p = g.attributes.position, rr = P.rng(seed), jag = []; for (let i = 0; i < 12; i++) jag.push(0.74 + rr() * 0.46);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i); if (Math.hypot(x, z) < 1e-4) continue; const a = Math.atan2(z, x), k = Math.round((a + Math.PI) / (2 * Math.PI) * 12) % 12, t = (h / 2 - yy) / h, f = 1 + (jag[k] - 1) * t;
    p.setX(i, x * f); p.setZ(i, z * f); if (t > 0.95) p.setY(i, yy - droop * h * (jag[k] - 0.7)); }
  g.computeVertexNormals(); return tr(g, 0, y, 0); };
window.__pineGeo = merge([tierG(2.5, 4.6, 3.5, 1), tierG(2.0, 4.0, 6.0, 2), tierG(1.45, 3.4, 8.4, 3), tierG(0.9, 2.8, 10.4, 4), tierG(0.45, 2.0, 12.0, 5)]);
window.__capGeo = merge([tierG(1.5, 1.4, 5.0, 2, 0.05), tierG(1.05, 1.1, 7.4, 3, 0.05), tierG(0.65, 0.9, 9.9, 4, 0.05), tierG(0.32, 0.7, 11.6, 5, 0.05)]);
