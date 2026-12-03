// -------- swatch: a square of one fabric hanging in soft folds, turned a little back and forth so the light runs over it.
// For the documentation's render script only (tools/render.mjs in sew-fantasy-docs), which calls __sf.swatchURL for each
// frame of a loop. No visitor sees it. The cloth is drawn with the same material as a worn piece (clothMat).
const SWATCH_W = 44, SWATCH_H = 52, SWATCH_BG = new THREE.Color('#4c515b'), swatches = new Map();   // mid grey: black cloth and white cloth both stand out
function swatchMesh(f) {
  const k = fabKey(f); if (swatches.has(k)) return swatches.get(k);
  const nu = 110, nv = 130, W = nu + 1, N = W * (nv + 1), pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, v = j / nv, n = j * W + i, a = 0.8 + 3.4 * v * v;   // held flat along the top, the folds deepen towards the hem
    pos[3 * n] = (u - 0.5) * SWATCH_W; pos[3 * n + 1] = -v * SWATCH_H;
    pos[3 * n + 2] = a * Math.sin(TAU * 2.2 * u + 0.5 + 0.9 * v) + 0.45 * a * Math.sin(TAU * 4.6 * u + 1.9 - 1.4 * v);
    uv[2 * n] = u * SWATCH_W / SF.TILE_CM; uv[2 * n + 1] = (1 - v) * SWATCH_H / SF.TILE_CM;
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const cl = SF.CLOTHS[f.cloth] || {}, mat = clothMat(f, null), open = !!(mat.map && mat.map.userData.open), sheer = cl.sheer || 1;
  if (open || sheer < 1) { mat.transparent = true; mat.opacity = sheer; mat.depthWrite = !!cl.layered; mat.alphaTest = open ? 0.04 : 0; }   // as a worn piece: holes are holes, a sheer cloth half see-through
  const m = new THREE.Mesh(g, mat); m.visible = false; m.position.set(0, 100 + SWATCH_H / 2, 0); scene.add(m); swatches.set(k, m); return m;
}
// The frame at t (0 to 1) of the loop: the swatch turned by a sine of t, so the last frame runs into the first.
function swatchURL(f, t, size = 512, type = 'image/png') {
  const m = swatchMesh(f), pr = renderer.getPixelRatio(), was = [turnG.visible, tableG.visible, floor.visible, blob.visible, backdrop.visible], pos = camera.position.clone(), asp = camera.aspect, bg = scene.background, fog = scene.fog;
  turnG.visible = tableG.visible = floor.visible = blob.visible = backdrop.visible = false; m.visible = true; scene.background = SWATCH_BG; scene.fog = null;
  m.rotation.y = 0.42 * Math.sin(TAU * t); m.rotation.x = 0.06;
  renderer.setPixelRatio(1); renderer.setSize(size, size, false); camera.aspect = 1; camera.updateProjectionMatrix();
  camera.position.set(0, 100, 112); camera.lookAt(0, 100, 0); renderer.render(scene, camera);
  const url = type === 'image/png' ? canvas.toDataURL('image/png') : canvas.toDataURL(type, 0.9);
  m.visible = false; scene.background = bg; scene.fog = fog; [turnG.visible, tableG.visible, floor.visible, blob.visible, backdrop.visible] = was;
  renderer.setPixelRatio(pr); camera.aspect = asp; camera.updateProjectionMatrix(); camera.position.copy(pos); controls.update(); resize();
  return url;
}
// The fabrics of the garment as built, each with the pieces cut from it: what the render script makes a loop of.
function garmentFabrics() {
  const out = new Map();
  for (const p of garment.pieces) { if (p.spec.kind === 'zip') continue; const f = fabOf(p.id), k = fabKey(f); if (!out.has(k)) out.set(k, { cloth: f.cloth, print: f.print, colour: f.colour, ids: [] }); out.get(k).ids.push(p.id); }
  return [...out.values()];
}
