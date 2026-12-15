// -------- jewellery: earrings, piercings, necklaces, bracelets
// Earrings hang from the lobes of the head's own ears (they go with the ears' size and angle and with the head); piercings
// sit on the face, placed from where the nose, the mouth and the brows are; necklaces lie on the neck and the chest, worked
// out from the body's own surface. Each card's Colour changes its metal (or its pearls, or its band) without rebuilding.
// They are built in cm and scaled to where they go. The x-ray leaves them off (userData.xrayHide).

// mat: the main material, which the Colour changes: 'metal', 'pearl' or 'velvet'.
const EARRINGS = {
  none: { name: 'None' },
  goldstuds: { name: 'Gold ball studs', c: '#e0b85c', mat: 'metal' },
  pearlstuds: { name: 'Pearl studs', c: '#f3ede2', mat: 'pearl' },
  smallhoops: { name: 'Small gold hoops', c: '#e0b85c', mat: 'metal' },
  bighoops: { name: 'Large silver hoops', c: '#dfe2e8', mat: 'metal' },
  drops: { name: 'Long gold drops', c: '#e0b85c', mat: 'metal' },
  diamond: { name: 'Diamond drops', c: '#e8ebf0', mat: 'metal' },
  cuffs: { name: 'Gold ear cuffs', c: '#e0b85c', mat: 'metal' },
  mismatch: { name: 'Mismatched: a gold hoop and a pearl drop', c: '#e0b85c', mat: 'metal' },
};
const PIERCINGS = {
  none: { name: 'None' },
  nosestud: { name: 'Nose stud', c: '#dfe2e8', mat: 'metal' },
  nosering: { name: 'Nose ring', c: '#dfe2e8', mat: 'metal' },
  septum: { name: 'Septum ring', c: '#dfe2e8', mat: 'metal' },
  lipring: { name: 'Lip ring', c: '#dfe2e8', mat: 'metal' },
  labret: { name: 'Labret stud under the lip', c: '#dfe2e8', mat: 'metal' },
  brow: { name: 'Eyebrow bar', c: '#dfe2e8', mat: 'metal' },
  bridge: { name: 'Bridge bar', c: '#dfe2e8', mat: 'metal' },
  several: { name: 'Nose stud, eyebrow bar and lip ring', c: '#dfe2e8', mat: 'metal' },
};
const NECKLACES = {
  none: { name: 'None' },
  choker: { name: 'Black velvet choker', c: '#141216', mat: 'velvet' },
  pearlchoker: { name: 'Pearl choker', c: '#f3ede2', mat: 'pearl' },
  chain: { name: 'Fine gold chain', c: '#e0b85c', mat: 'metal' },
  pendant: { name: 'Gold chain with a pendant', c: '#e0b85c', mat: 'metal' },
  pearls: { name: 'Long string of pearls', c: '#f3ede2', mat: 'pearl' },
  layered: { name: 'Layered gold chains', c: '#e0b85c', mat: 'metal' },
  collar: { name: 'Silver collar', c: '#dfe2e8', mat: 'metal' },
};

// Each card's materials: its main one (which the Colour changes), and a gem and a gold for the stones and settings.
const _jwMats = {};
function jwMats(card) {
  if (_jwMats[card]) return _jwMats[card];
  const env = metalEnv(), M = {
    metal: new THREE.MeshPhysicalMaterial({ color: '#e0b85c', roughness: 0.2, metalness: 1, envMap: env, envMapIntensity: 1.4 }),
    pearl: new THREE.MeshPhysicalMaterial({ color: '#f3ede2', roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15, sheen: 1, sheenColor: new THREE.Color('#ffd9e6'), iridescence: 0.35, iridescenceIOR: 1.5, envMap: env, envMapIntensity: 0.9 }),
    velvet: new THREE.MeshPhysicalMaterial({ color: '#141216', roughness: 0.92, sheen: 1, sheenRoughness: 0.45, sheenColor: new THREE.Color('#5a5560') }),
    gem: faceGemMats()[0], gold: faceGemMats()[1],
  };
  for (const m of Object.values(M)) m.userData.shared = true;
  return (_jwMats[card] = M);
}
// the cards' colours, on their main materials (nothing is rebuilt)
function jewelApply() {
  for (const [card, T, key, ck] of [['ear', EARRINGS, 'earrings', 'earringC'], ['pierce', PIERCINGS, 'piercings', 'piercingC'], ['neck', NECKLACES, 'necklace', 'necklaceC'], ['navel', NAVELS, 'navel', 'navelC'], ['wrist', BRACELETS, 'bracelet', 'braceletC']]) {
    const it = T[S[key]]; if (!it || !it.c || it.multi) continue;   /* a bracelet of several colours is drawn again instead */
    (it.mat === 'metal' || it.mat === 'pearl' || it.mat === 'velvet' ? jwMats(card)[it.mat] : braceletMats()[it.mat]).color.set(S[ck] || it.c);
  }
}
const jwV = (...a) => new THREE.Vector3(...a);
// a ring of wire: radius R, wire radius r, in the plane at right angles to `axis`, centred at c; arc < 2 PI leaves it open
function jwRing(mat, R, r, c, axis, arc = TAU, spin = 0) {
  const g = new THREE.TorusGeometry(R, r, 10, Math.max(24, Math.round(48 * arc / TAU)), arc); g.rotateZ(spin);
  const m = new THREE.Mesh(g, mat); m.position.copy(c); m.quaternion.setFromUnitVectors(jwV(0, 0, 1), axis.clone().normalize()); return m;
}
function jwBall(mat, r, c) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), mat); m.position.copy(c); return m; }
function jwRod(mat, r, a, b) { const d = b.clone().sub(a), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8, 1), mat); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(jwV(0, 1, 0), d.normalize()); return m; }
// a teardrop, point up, hanging from c
function jwDrop(mat, h, w, c) { const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16, rr = w * Math.sin(PI * t) * Math.pow(t, 0.6); pts.push(new THREE.Vector2(rr, -h * t)); } const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), mat); m.position.copy(c); return m; }

// The part of the earrings for one ear that sits on the ear, in cm, with the hole in the lobe at the origin, x out from the
// ear, y up, z along it (forward on the right ear, back on the left one): studs, cuffs, and the tops that drops hang from.
// sx: which ear (1 the figure's right).
function earringFor(id, sx, k) {
  const M = jwMats('ear'), G = new THREE.Group(), it = EARRINGS[id], main = M[it.mat], X = 0.32;   // X: the outer face of the lobe
  if (id === 'goldstuds') G.add(jwBall(main, 0.22, jwV(X, 0, 0)));
  if (id === 'pearlstuds') G.add(jwBall(main, 0.33, jwV(X + 0.08, 0, 0)));
  if (id === 'drops' || (id === 'mismatch' && sx < 0)) G.add(jwBall(main, 0.15, jwV(X, 0, 0)));
  if (id === 'diamond') G.add(gemMesh(M.gem, 0.3, [X + 0.05, 0, 0], jwV(1, 0, 0), 0.7));
  // cuffs: two open rings clipped on the back rim of the ear, their gap towards the middle of the ear (k: cm in the ear's own units)
  if (id === 'cuffs') for (const dy of [0.5, 0.25]) { const yl = 0.22 * dy, zr = -sx * 0.125 * Math.pow(1 - Math.pow(dy, 2.8), 1 / 2.8) + sx * 0.004;
    G.add(jwRing(main, 0.42, 0.08, jwV(0, (yl + 0.165) * k, (zr - 0.01) * k), jwV(0, 1, 0), 1.45 * PI, sx > 0 ? -0.225 * PI : -1.225 * PI)); }
  G.userData.xrayHide = true;
  return G;
}
// The part that hangs from the lobe, or null: in cm from the point it hangs from, x out from the head, y up, z along it
// (forward on the right ear, back on the left one), upright as the head stands rather than tilted with the ear. at: that
// point, in earringFor's frame. yaw: how far a hoop is turned from facing forward towards lying along the side of the head,
// its inner half back, as a large hoop lies against the neck; a small one stays round the lobe.
function earHang(id, sx) {
  const M = jwMats('ear'), it = EARRINGS[id], main = M[it.mat], X = 0.32, P = new THREE.Group(), O = jwV(0, 0, 0);
  const hoop = (R, r, yaw) => { P.add(jwRing(main, R, r, jwV(0, -R + r, 0), jwV(0, 0, 1))); return { P, at: O, yaw }; };
  if (id === 'smallhoops') return hoop(0.75, 0.1, 0.9);
  if (id === 'bighoops') return hoop(2.4, 0.13, 1.35);
  if (id === 'mismatch' && sx > 0) return hoop(1.2, 0.11, 1.15);
  if (id === 'drops' || id === 'mismatch') { const pearl = id === 'mismatch', bot = jwV(0.1, pearl ? -1.4 : -3.2, 0); P.add(jwRod(main, 0.04, O, bot)); P.add(pearl ? jwBall(M.pearl, 0.42, bot.clone().add(jwV(0, -0.38, 0))) : jwDrop(main, 1.3, 0.42, bot)); return { P, at: jwV(X, 0, 0), yaw: 0 }; }
  if (id === 'diamond') { const b = jwV(0, -1.0, 0); P.add(jwRod(M.gold, 0.035, O, b)); P.add(gemMesh(M.gem, 0.42, [0, b.y - 0.35, 0], jwV(1, 0, 0), 0.7)); return { P, at: jwV(X + 0.05, -0.3, 0), yaw: 0 }; }
  return null;
}
// Earrings on both ears of the head mesh hm (its children are the ears); hr: the head's half-height in cm, hEar the ear size.
// What hangs is kept in hm.userData.earHangs for fitEarrings, once the head is in place on the figure.
function addEarrings(hm, hr, hEar) {
  const it = EARRINGS[S.earrings]; hm.userData.earHangs = []; if (!it || !it.c) return;
  const B = new THREE.Matrix4();
  hm.children.forEach((ear, i) => { if (!ear.isMesh) return; const sx = i === 0 ? 1 : -1, s = 1 / (hr * hEar), on = g => { g.position.set(0, -0.165, 0.01); g.scale.setScalar(s); g.userData.xrayHide = true; ear.add(g); return g; };
    on(earringFor(S.earrings, sx, hr * hEar));
    const h = earHang(S.earrings, sx); if (!h) return;
    const g = on(new THREE.Group()), T = new THREE.Group(); g.position.addScaledVector(h.at, s);
    B.makeBasis(jwV(sx, 0, 0), jwV(0, 1, 0), jwV(0, 0, sx)); g.quaternion.setFromRotationMatrix(B).premultiply(ear.quaternion.clone().invert());   // upright in the head's frame
    h.P.rotation.y = -sx * h.yaw; T.add(h.P); g.add(T); hm.userData.earHangs.push({ g, T }); });
  jewelApply();
}
// Each hanging earring is tilted out at its foot (about the head's forward line through the lobe) as little as lets it clear
// the head, the neck and the shoulders: straight down where nothing is in its way, and resting against them, turned out,
// where something is, so a large hoop no longer goes through the jaw and the neck. The figure's own frame: fig; vt its torso.
function fitEarrings(hm, fig, vt) {
  const hs = hm.userData.earHangs; if (!hs || !hs.length || hm.children.some(e => e.isMesh && !e.visible)) return;
  fig.updateMatrixWorld(true); const inv = fig.matrixWorld.clone().invert(), v = new THREE.Vector3(), M = new THREE.Matrix4(), Rz = new THREE.Matrix4();
  // the points of each, in its tilt group's frame (cm), leaving out its top, which the lobe holds: the lobe sits all but on the head
  const sets = hs.map(({ g, T }) => { T.rotation.z = 0; T.updateMatrixWorld(true); const ti = T.matrixWorld.clone().invert(), out = [];
    T.traverse(m => { if (!m.isMesh) return; const P = m.geometry.attributes.position; M.multiplyMatrices(ti, m.matrixWorld); const st = Math.max(1, Math.floor(P.count / 300));
      for (let k = 0; k < P.count; k += st) { v.fromBufferAttribute(P, k).applyMatrix4(M); if (v.y < -0.9) out.push(v.clone()); } });
    return { g, T, pts: out, G: new THREE.Matrix4().multiplyMatrices(inv, g.matrixWorld) }; });
  let y0 = 1e9, y1 = -1e9; for (const s of sets) { v.setFromMatrixPosition(s.G); y0 = Math.min(y0, v.y - 9); y1 = Math.max(y1, v.y + 2); }
  // how far the head and the body reach from the figure's axis at each height (every half cm) and bearing
  const NB = 180, NY = Math.ceil((y1 - y0) / 0.5) + 1, env = new Float32Array(NB * NY), bin = (x, z) => Math.min(NB - 1, Math.floor((Math.atan2(x, z) + PI) / TAU * NB));
  const put = (x, yy, z) => { const j = Math.round((yy - y0) / 0.5); if (j < 0 || j >= NY) return; const k = j * NB + bin(x, z), r = Math.hypot(x, z); if (r > env[k]) env[k] = r; };
  { const P = hm.geometry.attributes.position; M.multiplyMatrices(inv, hm.matrixWorld); for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k).applyMatrix4(M); put(v.x, v.y, v.z); } }
  for (let yy = y0; yy <= y1; yy += 0.25) for (let i = 0; i < 360; i++) { const p = vt(-PI + TAU * i / 360, yy); put(p[0], yy, p[2]); }
  { const t = env.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NB; i++) env[j * NB + i] = Math.max(t[j * NB + i], t[j * NB + (i + 1) % NB], t[j * NB + (i + NB - 1) % NB]); }   // fills the gaps between the head's points
  const inside = p => { const j = Math.round((p.y - y0) / 0.5); return j >= 0 && j < NY && Math.hypot(p.x, p.z) < env[j * NB + bin(p.x, p.z)] + 0.12; };
  for (const s of sets) { let best = 0, fewest = Infinity;
    for (let a = 0; a <= 1.4; a += 0.035) { Rz.makeRotationZ(a); M.multiplyMatrices(s.G, Rz); let n = 0; for (const p of s.pts) if (inside(v.copy(p).applyMatrix4(M))) n++;
      if (n < fewest) { fewest = n; best = a; } if (!n) break; }
    s.T.rotation.z = best; }
}

// Piercings on the face, in the head's half-heights, placed and scaled as the head is. o: { hr, hy, hq, cover }
function buildPiercings(o) {
  const it = PIERCINGS[S.piercings]; if (!it || !it.c || o.cover || !HEAD_BASE) return null;
  const { hq } = o, cm = 1 / o.hr, M = jwMats('pierce'), main = M[it.mat], G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(o.hr);
  const face = eyeFace(), at = (x, y) => { const z = face(x, y), e = 0.004, gx = (face(x + e, y) - face(x - e, y)) / (2 * e), gy = (face(x, y + e) - face(x, y - e)) / (2 * e); return [jwV(x, y, z), jwV(-gx, -gy, 1).normalize()]; };
  const r = eyeRig(hq, EYES.none), tip = 0.2 - 0.5 * hq.hNoseL, ml = -0.545 * hq.hMouthY, want = k => S.piercings === k || (S.piercings === 'several' && ['nosestud', 'brow', 'lipring'].includes(k));
  if (want('nosestud')) { const [p, n] = at(0.118 * hq.hNoseW, tip + 0.02); G.add(gemMesh(M.gem, 0.16 * cm, p.toArray(), n, 0.7)); }
  if (want('nosering')) { const [p, n] = at(0.12 * hq.hNoseW, tip - 0.015); const R = 0.45 * cm; G.add(jwRing(main, R, 0.055 * cm, p.clone().add(jwV(0.15, -1, 0).normalize().multiplyScalar(R * 0.8)), jwV(0, -1, 0).cross(n))); }
  if (want('septum')) { const [p] = at(0, tip - 0.055), R = 0.5 * cm; G.add(jwRing(main, R, 0.06 * cm, p.clone().add(jwV(0, -R * 0.75, -0.02)), jwV(0, 0.25, 1))); }
  if (want('lipring')) { const [p] = at(0.075 * hq.hMouthW, ml - 0.075), R = 0.4 * cm; G.add(jwRing(main, R, 0.055 * cm, p.clone().add(jwV(0, -R * 0.55, -R * 0.3)), jwV(1, 0, 0))); }
  if (want('labret')) { const [p, n] = at(0, ml - 0.125); G.add(jwBall(main, 0.17 * cm, p.clone().addScaledVector(n, 0.08 * cm))); }
  if (want('brow')) for (const dy of [0.05, -0.035]) { const [p, n] = at(r.ex + 0.215, r.ey + 0.16 + dy); G.add(jwBall(main, 0.16 * cm, p.clone().addScaledVector(n, 0.08 * cm))); }
  if (want('bridge')) for (const dx of [-0.06, 0.06]) { const [p, n] = at(dx, r.ey + 0.04); G.add(jwBall(main, 0.17 * cm, p.clone().addScaledVector(n, 0.08 * cm))); }
  G.userData.xrayHide = true; jewelApply();
  return G;
}

// A necklace on the body: surf(th, y) is a point of the neck and torso's surface at bearing th (0 in front) and height y;
// y: the body's heights. In the figure's own cm.
function buildNecklace(surf, y) {
  const it = NECKLACES[S.necklace]; if (!it || !it.c) return null;
  const M = jwMats('neck'), main = M[it.mat], G = new THREE.Group(), id = S.necklace, yMid = y.neck + 0.007 * y.top, tilt = th => yMid + 0.012 * y.top * (1 - Math.cos(th)) / 2;   // low on the neck in front (the jaw hides the rest), higher behind
  // a point and the outward normal of the surface
  const on = (th, yy, off) => { const P = jwV(...surf(th, yy)), A = jwV(...surf(th + 0.01, yy)), B = jwV(...surf(th, yy + 0.1)), n = A.sub(P).cross(B.sub(P)).normalize(); if (n.x * P.x + n.z * P.z < 0) n.negate(); return [P.clone().addScaledVector(n, off), n]; };
  // The line it lies along: behind, round the neck at yBack; in front, a U from the sides of the neck down to `drop` below
  // that at the middle, laid on the chest (each point found on the surface at its height where it is that far to the side),
  // so a long one hangs down the front rather than sliding out over the shoulders.
  const path = (yBack, drop, off, N = 160) => {
    const W = Math.abs(surf(PI / 2, yBack)[0]), out = [];
    for (let i = 0; i <= N; i++) {
      const s = -PI + TAU * i / N;
      if (Math.abs(s) >= PI / 2) { out.push(on(s, yBack, off)); continue; }
      const yy = yBack - drop * Math.pow(Math.cos(s), 1.6), want = W * Math.abs(Math.sin(s));
      let lo = 0, hi = PI / 2; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (Math.abs(surf(m, yy)[0]) < want) lo = m; else hi = m; }
      out.push(on(Math.sign(s) * (lo + hi) / 2, yy, off));
    }
    return out;
  };
  const tube = (pts, r, mat) => { const c = new THREE.CatmullRomCurve3(pts.map(q => q[0]), true); G.add(new THREE.Mesh(new THREE.TubeGeometry(c, pts.length * 2, r, 8, true), mat)); };
  const beads = (pts, r, mat) => { const c = new THREE.CatmullRomCurve3(pts.map(q => q[0]), true), L = c.getLength(), n = Math.floor(L / (2 * r * 1.02)); for (let i = 0; i < n; i++) G.add(jwBall(mat, r, c.getPointAt(i / n))); };
  const base = y.neck - 0.6;
  if (id === 'choker') { // a band round the neck: a strip lying on it, a little wider than it is thick
    const N = 120, pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const th = -PI + TAU * i / N; for (const [dy, off] of [[0.8, 0.12], [0.8, 0.3], [-0.8, 0.3], [-0.8, 0.12]]) pos.push(...on(th, tilt(th) + dy, off)[0].toArray()); }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4, c = a + 4, d = b + 4; idx.push(a, c, d, a, d, b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, main));
  }
  if (id === 'pearlchoker') for (const dy of [0.72, 0, -0.72]) { const pts = []; for (let i = 0; i <= 120; i++) { const th = -PI + TAU * i / 120; pts.push(on(th, tilt(th) + dy, 0.4)); } beads(pts, 0.36, main); }
  if (id === 'chain') tube(path(base, 6, 0.12), 0.07, main);
  if (id === 'pendant') { const pts = path(base, 9, 0.12); tube(pts, 0.07, main); const [p, n] = on(0, base - 9 - 0.3, 0.42); const d = jwDrop(main, 2.2, 0.75, p.clone().add(jwV(0, 0.15, 0))); d.scale.set(1, 1, 0.4); d.rotation.x = -Math.atan2(n.y, n.z); G.add(d); G.add(jwRing(main, 0.18, 0.05, p.clone().add(jwV(0, 0.3, 0)), jwV(1, 0, 0))); }   // a flat drop on a little ring
  if (id === 'pearls') beads(path(base + 0.3, 21, 0.42), 0.4, main);
  if (id === 'layered') { tube(path(base + 0.5, 2.5, 0.1), 0.06, main); tube(path(base, 7, 0.12), 0.07, main); tube(path(base - 0.3, 13, 0.14), 0.09, main); const [p] = on(0, base - 0.3 - 13 - 0.4, 0.3); G.add(jwBall(main, 0.35, p)); }
  if (id === 'collar') tube(path(base + 0.4, 1.5, 0.45), 0.28, main);
  G.userData.xrayHide = true; jewelApply();
  return G;
}

// -------- the navel, and what is worn in it
// The navel is a hollow in the front of the belly (navelDent, in the torso's own surface) a little below the waist; the
// torso's grid is too coarse for its edge, so its opening is painted on a layer cut from the torso round it, as the
// nostrils are. The Navel card adds jewellery in it, or a chain round the hips; a garment is drawn over them.
const NAVELS = {
  none: { name: 'None: the plain navel' },
  bar: { name: 'Navel bar with a gem', c: '#dfe2e8', mat: 'metal' },
  ring: { name: 'Navel ring with a bead', c: '#e0b85c', mat: 'metal' },
  dangle: { name: 'Dangling gems', c: '#dfe2e8', mat: 'metal' },
  jewel: { name: 'Belly-dancer jewel in a gold setting', c: '#e0b85c', mat: 'metal' },
  chain: { name: 'Gold belly chain, low on the hips', c: '#e0b85c', mat: 'metal' },
};
// the navel's height: a little below the waist
function navelY(y) { return y.waist - 0.04 * (y.neck - y.crotch); }
// How far in the belly is drawn (cm) at s cm round it from the middle of the front and t cm above the navel: an upright
// hollow, deepest a little above its middle under the fold that overhangs it
function navelDent(s, t) { return 0.75 * Math.exp(-Math.pow(s / 0.62, 2) - Math.pow((t - 0.12) / 0.82, 2)) - 0.12 * Math.exp(-Math.pow(s / 0.9, 2) - Math.pow((t - 0.95) / 0.45, 2)); }
let NAVEL_MAT = null;
function navelMat() {
  if (NAVEL_MAT) return NAVEL_MAT;
  const m = new THREE.MeshStandardMaterial({ color: '#1a100e', roughness: 0.95, envMapIntensity: 0, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  m.userData.shared = true;
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec2 nv;\nvarying vec2 vNv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vNv = nv;');
    sh.fragmentShader = 'varying vec2 vNv;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float e = length(vec2(vNv.x / (0.3 * (1.0 - 0.25 * smoothstep(-0.6, 0.4, vNv.y))), (vNv.y - 0.08) / 0.56)), k = 1.0 - smoothstep(0.35, 1.0, e);
    float hood = 0.3 * exp(-pow(vNv.x / 0.75, 2.0) - pow((vNv.y - 0.45) / 0.5, 2.0));
    diffuseColor.a = max(k * k * 0.92, hood * (1.0 - k)); }`); };
  m.customProgramCacheKey = () => 'navel';
  return (NAVEL_MAT = m);
}
// tg: the torso's grid (nu round, nv up, from yJ to yTop, vt its surface); yN: the navel's height. In the figure's own cm.
function buildNavel(tg, nu, nv, yJ, yTop, vt, yN) {
  const G = new THREE.Group(), P = tg.attributes.position, Nn = tg.attributes.normal, W = nu + 1, r0 = Math.hypot(...[vt(0, yN)[0], vt(0, yN)[2]]);
  // the opening: the torso's triangles round the navel, a hair out from it, each point with its place round the navel in cm
  const map = new Map(), pos = [], nor = [], st = [], idx = [], at = k => [(-PI + TAU * (k % W) / nu) * r0, lerp(yJ, yTop, Math.floor(k / W) / nv) - yN];
  const near = k => { const [s, t] = at(k); return Math.abs(s) < 3 && Math.abs(t) < 3; };
  const take = k => { let n = map.get(k); if (n !== undefined) return n; n = map.size; map.set(k, n); const nx = Nn.getX(k), ny = Nn.getY(k), nz = Nn.getZ(k); pos.push(P.getX(k) + 0.02 * nx, P.getY(k) + 0.02 * ny, P.getZ(k) + 0.02 * nz); nor.push(nx, ny, nz); st.push(...at(k)); return n; };
  const I = tg.index.array; for (let t = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2]; if (near(a) && near(b) && near(c)) idx.push(take(a), take(b), take(c)); }
  if (idx.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('nv', new THREE.Float32BufferAttribute(st, 2)); g.setIndex(idx); const m = new THREE.Mesh(g, navelMat()); m.renderOrder = 0.4; m.userData.xrayHide = true; G.add(m); }
  // what is worn in it
  const it = NAVELS[S.navel]; if (it && it.c) {
    const M = jwMats('navel'), main = M[it.mat], J = new THREE.Group(), id = S.navel;
    const on = (s, t, off) => { const th = s / r0, Q = jwV(...vt(th, yN + t)), A = jwV(...vt(th + 0.01, yN + t)), B = jwV(...vt(th, yN + t + 0.1)), n = A.sub(Q).cross(B.sub(Q)).normalize(); if (n.z < 0) n.negate(); return [Q.addScaledVector(n, off), n]; };
    const [top, n] = on(0, 0.95, 0.25), [mid] = on(0, -0.2, 0.05), up = jwV(0, 1, 0).projectOnPlane(n).normalize();
    if (id === 'bar' || id === 'dangle') { J.add(jwBall(main, 0.24, top)); J.add(gemMesh(M.gem, 0.42, mid.clone().addScaledVector(n, 0.25).toArray(), n, 0.7)); }
    if (id === 'ring') { const R = 0.62; J.add(jwRing(main, R, 0.07, top.clone().addScaledVector(up, -R + 0.07).addScaledVector(n, 0.1), n)); J.add(jwBall(main, 0.22, top.clone().addScaledVector(up, -2 * R + 0.14).addScaledVector(n, 0.12))); }
    const hang = (t, off) => on(0, t, off)[0];   // a point down the middle of the belly, as a dangling piece lies on it
    if (id === 'dangle') { let t = -0.9; J.add(jwRod(main, 0.035, mid.clone().addScaledVector(n, 0.3), hang(t, 0.2))); for (const [L, rr] of [[0.7, 0.24], [0.6, 0.3]]) { t -= L; J.add(jwRod(main, 0.035, hang(t + L, 0.2), hang(t, 0.2))); t -= rr; J.add(gemMesh(M.gem, rr, hang(t, 0.12).toArray(), on(0, t, 0)[1], 0.7)); t -= rr; } J.add(jwRod(main, 0.035, hang(t, 0.2), hang(t - 0.4, 0.2))); J.add(jwDrop(main, 1.1, 0.4, hang(t - 0.4, 0.45))); }
    if (id === 'jewel') { const c = on(-0.95, 0, 0)[0].add(on(0.95, 0, 0)[0]).multiplyScalar(0.5).addScaledVector(n, 0.5), R = 0.72, rc = c.clone().addScaledVector(n, -0.12);   // set level with the belly either side of the navel, over its hollow
      J.add(gemMesh(M.gem, 0.6, c.toArray(), n, 0.6)); J.add(jwRing(M.gold, R, 0.12, rc, n)); for (const dx of [-0.45, 0, 0.45]) { const L = dx ? 1.1 : 1.6, a = rc.clone().add(jwV(dx, 0, 0)).addScaledVector(up, -Math.sqrt(R * R - dx * dx) - 0.05), b = on(dx, -1.0 - L, 0.25)[0]; J.add(jwRod(M.gold, 0.03, a, b)); J.add(jwDrop(M.gold, 0.6, 0.22, on(dx, -1.0 - L, 0.45)[0])); } }
    if (id === 'chain') {   // round the hips, dipping in front, with a drop over the navel
      const pts = []; for (let i = 0; i <= 160; i++) { const th = -PI + TAU * i / 160, w = Math.pow((1 + Math.cos(th)) / 2, 2), yy = yN - 3 - 3 * w; pts.push(on(th * r0, yy - yN, 0.15)[0]); }
      J.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 320, 0.06, 6, true), main));
      const [lo] = on(0, -6, 0.2); J.add(jwDrop(main, 1.2, 0.4, lo)); J.add(jwRing(main, 0.15, 0.04, lo.clone().add(jwV(0, 0.15, 0)), jwV(1, 0, 0)));
    }
    J.userData.xrayHide = true; G.add(J); jewelApply();
  }
  return G;
}

// -------- bracelets: what is worn round the wrist, from the 1850s to now
// They go round the arm just above the wrist, worked out from the arm's own section there, so they follow the pose and the
// figure's size: a cuff or a band lies on the skin, a bangle stands a little off it. On: which wrist ('left', 'right',
// 'both'; the figure's own). multi: it is of several colours, which the Colour changes only by drawing it again.
const BRACELETS = {
  none: { name: 'None' },
  victorian: { name: 'Victorian gold bangle with a garnet (1850s–80s)', c: '#d9b45a', mat: 'metal' },
  jet: { name: 'Jet beads, three strands (1860s–80s mourning)', c: '#151518', mat: 'glossy' },
  deco: { name: 'Art Deco platinum and diamond bracelet (1920s)', c: '#e4e6ea', mat: 'metal' },
  watch: { name: 'Gold watch on a leather strap (1920s on)', c: '#6b3f22', mat: 'rubber' },
  bakelite: { name: 'Bakelite bangles, three colours (1930s)', c: '#b5302a', mat: 'glossy', multi: true },
  charm: { name: 'Gold charm bracelet (1950s)', c: '#e0b85c', mat: 'metal' },
  friendship: { name: 'Woven friendship bracelet (1970s on)', c: '#e2453c', mat: 'thread', multi: true },
  jelly: { name: 'Jelly bracelets, a stack (1980s)', c: '#ff4fa3', mat: 'jelly', multi: true },
  tennis: { name: 'Diamond tennis bracelet (1980s on)', c: '#e4e6ea', mat: 'metal' },
  slap: { name: 'Slap bracelet, neon print (1990s)', c: '#ff3fa0', mat: 'thread', multi: true },
  silicone: { name: 'Yellow silicone wristband (2000s)', c: '#f2cf1d', mat: 'rubber' },
  smartwatch: { name: 'Smartwatch, black band (2010s on)', c: '#1a1a1e', mat: 'rubber' },
};
const BRACELET_ON = { left: 'Left wrist', right: 'Right wrist', both: 'Both wrists' };
const BRACELET_MATS = {};
function braceletMats() {
  if (BRACELET_MATS.glossy) return BRACELET_MATS;
  const env = metalEnv();
  Object.assign(BRACELET_MATS, {
    glossy: new THREE.MeshPhysicalMaterial({ color: '#151518', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 0.8 }),
    rubber: new THREE.MeshPhysicalMaterial({ color: '#f2cf1d', roughness: 0.62, sheen: 0.3, sheenRoughness: 0.6 }),
    thread: new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, vertexColors: true }),
    jelly: new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.15, clearcoat: 1, transparent: true, opacity: 0.78, vertexColors: true, envMap: env, envMapIntensity: 0.6 }),
    dark: new THREE.MeshPhysicalMaterial({ color: '#0b0c10', roughness: 0.08, clearcoat: 1, envMap: env, envMapIntensity: 1.2 }),
    dial: new THREE.MeshStandardMaterial({ color: '#f4f0e6', roughness: 0.5 }),
  });
  for (const m of Object.values(BRACELET_MATS)) m.userData.shared = true;
  return BRACELET_MATS;
}
// How far a glove worn on that arm stands off the skin round the wrist, t cm from the shoulder: a bracelet is worn over it,
// as over the long evening gloves of 1890 to 1950. Measured on the glove's hand piece as it is worn (its points within a
// couple of cm of the bracelet), past the skin at each point's own bearing, plus the cloth's thickness; 0 with no glove.
function gloveLift(b, sgn, t) {
  const p = garment && S.dress !== false && garment.byId && garment.byId['hand' + (sgn > 0 ? 'L' : 'R')]; if (!p || !p.pos) return 0;
  const F = b.armFrame(sgn, t), r = b.armR(t), o = b.armOval(t), P = p.pos, out = [];
  for (let k = 0; k < P.length; k += 3) {
    const v = [P[k] - F.c[0], P[k + 1] - F.c[1], P[k + 2] - F.c[2]], dot = a => v[0] * a[0] + v[1] * a[1] + v[2] * a[2], along = dot(F.d); if (along < -2 || along > 1.5) continue;
    const x = dot(F.u), y = dot(F.w), th = Math.atan2(y, x), skin = Math.hypot(Math.cos(th) * r * o[0], Math.sin(th) * r * o[1]), d = Math.hypot(x, y);
    if (d < 3 * skin) out.push(d - skin);   // not the glove's far-off parts (the hand, when the wrist is bent)
  }
  if (out.length < 8) return 0;
  out.sort((a, c) => a - c); return Math.max(0, out[Math.floor(out.length * 0.9)]) + 0.12;
}
// The bracelet on one arm of the body b (sgn: 1 the left), or null.
function buildBracelet(b, sgn) {
  const it = BRACELETS[S.bracelet]; if (!it || !it.c) return null;
  const on = S.braceletOn || 'left'; if (on !== 'both' && (on === 'left') !== (sgn > 0)) return null;
  const id = S.bracelet, J = jwMats('wrist'), BM = braceletMats(), main = it.mat === 'metal' ? J.metal : BM[it.mat], col = S.braceletC || it.c, G = new THREE.Group();
  if (!it.multi) main.color.set(col);
  // a point at bearing th round the arm (0 the back of the wrist, PI / 2 the thumb's side), t cm from the shoulder, off cm off the skin
  const T0 = b.armLen - 1.6, lift = gloveLift(b, sgn, T0);   // just above the wrist bone; over a glove, on the glove
  const at = (th, t, off) => { off += lift; const F = b.armFrame(sgn, t), r = b.armR(t), o = b.armOval(t), c = Math.cos(th) * (r * o[0] + off), s = Math.sin(th) * (r * o[1] + off); return jwV(...[0, 1, 2].map(i => F.c[i] + F.u[i] * c + F.w[i] * s)); };
  const out = (th, t) => { const F = b.armFrame(sgn, t), o = b.armOval(t); return jwV(...[0, 1, 2].map(i => F.u[i] * Math.cos(th) / o[0] + F.w[i] * Math.sin(th) / o[1])).normalize(); };
  // a band round the arm: width w along it, thickness h, off the skin by off; col(th, a) a vertex colour (a: -1..1 across it), if any
  const band = (t, w, h, off, mat, colour, N = 96, round = 0.35) => {
    const pos = [], cols = [], idx = [], M = 8, c = new THREE.Color();
    for (let i = 0; i <= N; i++) { const th = TAU * i / N; for (let k = 0; k < M; k++) { const a = Math.cos(TAU * k / M), e = Math.sin(TAU * k / M), across = Math.sign(a) * Math.pow(Math.abs(a), round), up = Math.sign(e) * Math.pow(Math.abs(e), round); pos.push(...at(th, t + across * w / 2, off + h / 2 + up * h / 2).toArray()); if (colour) { c.set(colour(th, across)); cols.push(c.r, c.g, c.b); } } }
    for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const a = i * M + k, bb = i * M + (k + 1) % M, cc = a + M, d = bb + M; idx.push(a, d, cc, a, bb, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (colour) g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, mat)); };
  // a round ring of wire, loose: radius past the arm's widest by gap
  const loop = (t, rWire, gap, mat, colour) => { const r = b.armR(t), o = b.armOval(t); band(t, rWire * 2, rWire * 2, gap + r * (Math.max(o[0], o[1]) - Math.min(o[0], o[1])) * 0.5, mat, colour, 72, 1); };
  const beads = (t, r, off, mat) => { const L = TAU * (b.armR(t) + lift + off + r), n = Math.floor(L / (2.04 * r)); for (let i = 0; i < n; i++) G.add(jwBall(mat, r, at(TAU * i / n, t, off + r))); };
  const gem = (th, t, rr, off, mat = J.gem) => { const n = out(th, t); G.add(gemMesh(mat, rr, at(th, t, off).toArray(), n, 0.7)); };
  if (id === 'victorian') { band(T0, 1.3, 0.28, 0.35, main); const garnet = J.gem.clone(); garnet.color.set('#8a1424'); garnet.iridescence = 0.1; gem(0, T0, 0.5, 0.62, garnet); for (const s of [-1, 1]) G.add(jwBall(main, 0.14, at(s * 0.28, T0, 0.68))); }
  if (id === 'jet') for (const dt of [-0.75, 0, 0.75]) beads(T0 + dt, 0.3, 0.05, main);
  if (id === 'deco') { band(T0, 1.5, 0.2, 0.12, main); const n = 9; for (let i = 0; i < n; i++) { const th = (i - (n - 1) / 2) * 0.25; gem(th, T0, 0.36, 0.32); for (const s of [-1, 1]) gem(th + 0.125, T0 + s * 0.42, 0.15, 0.32); } }
  if (id === 'watch') { band(T0 - 0.6, 1.8, 0.22, 0.05, main); const F = b.armFrame(sgn, T0 - 0.6), P = at(0, T0 - 0.6, 0.3), n = out(0, T0 - 0.6), cs = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.6, 40), J.metal.clone()); cs.material.color.set('#d9b45a'); cs.position.copy(P).addScaledVector(n, 0.3); cs.quaternion.setFromUnitVectors(jwV(0, 1, 0), n); G.add(cs); const dl = new THREE.Mesh(new THREE.CircleGeometry(1.35, 40), BM.dial); dl.position.copy(P).addScaledVector(n, 0.61); dl.quaternion.setFromUnitVectors(jwV(0, 0, 1), n); G.add(dl); for (const [L, a] of [[0.9, 0.6], [1.15, 2.4]]) { const hd = jwRod(BM.dark, 0.05, dl.position.clone(), dl.position.clone().addScaledVector(jwV(...F.d), -Math.cos(a) * L).addScaledVector(jwV(...F.w), Math.sin(a) * L * sgn).addScaledVector(n, 0.02)); G.add(hd); } }
  if (id === 'bakelite') for (const [c, dt] of [[col, -1.25], ['#e3b13a', 0.05], ['#2f6b46', 1.3]]) { const m = BM.glossy.clone(); m.color.set(c); band(T0 + 0.5 + dt, 1.1, 0.55, 0.6, m, null, 72, 0.6); }
  if (id === 'charm') { loop(T0, 0.13, 0.45, main); const n = 8, down = jwV(0, -1, 0); for (let i = 0; i < n; i++) { const th = TAU * (i + 0.5) / n, P = at(th, T0, 0.75), top = P.clone().addScaledVector(down, 0.12); G.add(jwRing(main, 0.16, 0.05, top, jwV(...b.armFrame(sgn, T0).d))); if (i % 2) { const d = jwDrop(main, 1.25, 0.6, top.clone().addScaledVector(down, 0.15)); d.scale.set(1, 1, 0.3); G.add(d); } else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), main); c.position.copy(top).addScaledVector(down, 0.7); c.quaternion.setFromUnitVectors(jwV(0, 1, 0), out(th, T0)); G.add(c); } } }   // charms: drops and little discs, hanging from rings on the chain
  if (id === 'friendship') { const pal = [col, '#f2c230', '#2a9d8f', '#f4f1ea', '#3d5a9e']; band(T0, 1.1, 0.22, 0.02, BM.thread, (th, a) => pal[((Math.floor(th / TAU * 30 + a * 1.6) % pal.length) + pal.length) % pal.length], 240, 0.5); }   // diagonal stripes, as the knots of a candy-stripe pattern lie
  if (id === 'jelly') { const pal = [col, '#3fd0ff', '#b6ff3f', '#ffffff', '#8a4dff', '#ff8a1f', '#111114']; for (let k = 0; k < 11; k++) loop(T0 + 1.3 - k * 0.26, 0.11, 0.25 + 0.15 * (k % 3), BM.jelly, () => pal[k % pal.length]); }
  if (id === 'tennis') { band(T0, 0.45, 0.12, 0.08, main); const n = Math.round(TAU * (b.armR(T0) + lift + 0.3) / 0.52); for (let i = 0; i < n; i++) gem(TAU * i / n, T0, 0.24, 0.2); }
  if (id === 'slap') { const pal = [col, '#2bff88', '#fff23a', '#111114']; band(T0, 2.4, 0.16, 0.04, BM.thread, (th, a) => pal[(Math.floor(th / TAU * 16 + 2.5 * Math.abs(Math.sin(th * 8 + a * 2))) % pal.length + pal.length) % pal.length], 140, 0.25); }
  if (id === 'silicone') band(T0, 1.3, 0.3, 0.03, main);
  if (id === 'smartwatch') { band(T0 - 0.6, 2.1, 0.25, 0.03, main); const P = at(0, T0 - 0.6, 0.28), n = out(0, T0 - 0.6), F = b.armFrame(sgn, T0 - 0.6); const box = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 3.8, 1, 1, 1), BM.dark); box.position.copy(P).addScaledVector(n, 0.4); const x = jwV(...F.d).cross(n).normalize(), z = n.clone().cross(x).normalize(); box.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, n, z)); G.add(box); }   // the case, square to the band
  G.userData.xrayHide = true;
  return G;
}
