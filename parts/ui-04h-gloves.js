// -------- gloves (Accessories → Gloves): a pair worn with any garment, from the opera glove of the 1850s to fingerless
// leather. Each is drawn from the shared glove shapes (SF.GLOVES and SF.glove, in shared-08zm-gloves.js) on the posed hand, in
// its own cloth as the garments are drawn. The colour changes the cloth's colour, and redraws only its texture.
const GLOVES = { none: { name: 'None' }, ...Object.fromEntries(Object.entries(SF.GLOVES).map(([id, g]) => [id, { name: g.name, c: g.colour }])) };
const gloveMats = {};   // per glove: its material, kept from one build of the figure to the next
function gloveFab() { const g = SF.GLOVES[S.gloves]; return g ? { cloth: g.cloth, print: g.print, colour: S.gloveC || g.colour } : null; }
function gloveMat() {
  const f = gloveFab(); let m = gloveMats[S.gloves];
  if (!m) { m = gloveMats[S.gloves] = clothMat(f, null); m.userData.shared = true; }
  gloveTex(m, f); return m;
}
// the cloth's texture in the chosen colour; a lace or a net lets the skin show through its holes
function gloveTex(m, f) {
  m.map = fabTex(f); const open = !!m.map.userData.open;
  if (m.transparent !== open) { m.transparent = open; m.depthWrite = !open; m.alphaTest = open ? 0.04 : 0; m.needsUpdate = true; }
}
// The colour, chosen on the card: only the texture is drawn again. A cloth that turns see-through or solid with it (it cannot,
// as the colours are chosen) would need the skin under it back, so the figure is built again then.
function gloveApply() { const m = gloveMats[S.gloves], f = gloveFab(); if (!m || !f) return; const was = m.transparent; gloveTex(m, f); if (m.transparent !== was) needBody = true; }
// One piece of a glove as a mesh: its surface sampled on a grid, the cloth's texture laid on by the length along and round it.
function gloveMesh(p, mat) {
  const NU = p.fingerOf ? 24 : 64, NV = p.fingerOf ? (p.fingerOf === 'closed' ? 28 : 12) : Math.max(30, p.nv), W = NU + 1, N = W * (NV + 1);
  const pos = new Float32Array(N * 3), uv = new Float32Array(N * 2);
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) pos.set(p.surf(i / NU, j / NV), 3 * (j * W + i));
  const gap = (a, c) => Math.hypot(pos[3 * a] - pos[3 * c], pos[3 * a + 1] - pos[3 * c + 1], pos[3 * a + 2] - pos[3 * c + 2]);
  for (let j = 0; j <= NV; j++) { let d = 0; for (let i = 0; i <= NU; i++) { const k = j * W + i; if (i) d += gap(k - 1, k); uv[2 * k] = d / SF.TILE_CM; } }
  for (let i = 0; i <= NU; i++) { let d = 0; for (let j = 0; j <= NV; j++) { const k = j * W + i; if (j) d += gap(k - W, k); uv[2 * k + 1] = d / SF.TILE_CM; } }
  const idx = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
// The glove on one arm of the body b (sgn: 1 the left), or null: { group, whole (it closes over the hand, of a cloth with no
// holes: the skin under it is left out), arm (how far up the arm it goes, cm), hand (the points of its hand piece, for a bracelet over it) }.
function buildGlove(b, sgn) {
  const it = SF.GLOVES[S.gloves]; if (!it) return null;
  const gl = SF.glove(b, sgn, it.o), mat = gloveMat(), G = new THREE.Group();
  const meshes = gl.pieces.map(p => gloveMesh(p, mat)); for (const m of meshes) G.add(m);
  for (const t of gl.trims) { const m = new THREE.Mesh(new THREE.SphereGeometry(t.r, 14, 8), new THREE.MeshStandardMaterial({ color: t.colour, roughness: 0.35, metalness: t.r > 0.4 ? 0.8 : 0.1 }));
    m.position.set(...t.pos); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...t.n)); m.scale.set(1, 0.45, 1); G.add(m); }
  G.userData.xrayHide = true;
  return { group: G, whole: gl.whole && !mat.transparent, arm: gl.arm, hand: meshes[0].geometry.attributes.position.array };
}
