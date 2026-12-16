// -------- belts, socks, scarves and shawls (Accessories): worn with any garment. A belt and a scarf go on over it, socks
// under it. Like the gloves they are drawn in cloth where they are cloth (fabTex, as the garments are), so a knit looks
// knitted and a net has holes; a belt's leather and its buckle have materials of their own.

// ---- what they lie on
// The outside of the figure between the heights y0 and y1 (cm, as it stands), as a radius round its upright axis at each
// bearing phi (0 in front, as surf, the neck and torso's surface) and height: the body, the garment as it is worn (if one is
// on; not its sleeves, which hang beside it), and with o.arms the tops of the arms too (a shawl lies on them, but
// stays on the shoulders when the arms are raised). Each height is the convex hull of what is
// there, as a cloth drawn round it lies. o.hang: going down, it comes in no faster than that (cm per cm), as a cloth falls
// from the bust or the shoulders.
function wearEnv(b, surf, y0, y1, o = {}) {
  const NB = 144, dy = 0.5, rows = Math.max(2, Math.ceil((y1 - y0) / dy) + 1), F = surf(0, (y0 + y1) / 2), f0 = Math.atan2(F[0], F[2]);
  const pts = Array.from({ length: rows }, () => []), row = yy => Math.round((yy - y0) / dy);
  for (let j = 0; j < rows; j++) { const yy = y0 + j * dy; for (let i = 0; i < 96; i++) { const p = surf(TAU * i / 96, yy); pts[j].push([p[0], p[2]]); } }
  // the arms' axes, so a sleeve (or the arm itself) hanging beside the torso is not taken for the torso's outside
  const axes = []; for (const sgn of [1, -1]) for (let t = 0; t <= b.armLen; t += 2) axes.push([b.armFrame(sgn, t).c, b.armR(t) + 4]);
  const byArm = (x, yy, z) => axes.some(([c, r]) => (x - c[0]) ** 2 + (yy - c[1]) ** 2 + (z - c[2]) ** 2 < r * r);
  for (const p of lookPieces()) { const P = p.pos; if (!P) continue;   // every garment of the look the figure shows
    for (let k = 0; k < P.length; k += 3) { const j = row(P[k + 1]); if (j < -3 || j > rows + 2 || byArm(P[k], P[k + 1], P[k + 2])) continue; for (let jj = Math.max(0, j - 3); jj <= Math.min(rows - 1, j + 3); jj++) pts[jj].push([P[k], P[k + 2]]); } }   // the cloth's rows are a cm or two apart: each counts for those within 1.5 cm of it
  if (o.arms) for (const sgn of [1, -1]) for (let t = 0; t <= b.armLen * 0.3; t += 0.75) for (let i = 0; i < 24; i++) { const p = b.armPoint(sgn, TAU * i / 24, t, b.armR(t) * 1.15 + 0.6), j = row(p[1]); if (j >= 0 && j < rows) pts[j].push([p[0], p[2]]); }
  const R = pts.map(P => {   // the hull, then how far out it is at each bearing
    P.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], hi = [];
    for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    const H = lo.slice(0, -1).concat(hi.slice(0, -1)), out = new Float32Array(NB);
    for (let i = 0; i < NB; i++) { const a = f0 + TAU * i / NB, dx = Math.sin(a), dz = Math.cos(a); let best = 0;
      for (let k = 0; k < H.length; k++) { const A = H[k], B = H[(k + 1) % H.length], ex = B[0] - A[0], ez = B[1] - A[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
        const t = (A[0] * ez - A[1] * ex) / den, s = (A[0] * dz - A[1] * dx) / den; if (s >= -1e-6 && s <= 1 + 1e-6 && t > best) best = t; }
      out[i] = best; }
    return out;
  });
  if (o.hang) for (let j = rows - 2; j >= 0; j--) for (let i = 0; i < NB; i++) R[j][i] = Math.max(R[j][i], R[j + 1][i] - o.hang * dy);
  if (o.arms) for (let j = 1; j < rows; j++) for (let i = 0; i < NB; i++) R[j][i] = Math.max(R[j][i], R[j - 1][i] - 0.9 * dy);   // and over the top of the shoulder, rounded, not a step
  const r = (phi, yy) => { const u = ((phi / TAU) % 1 + 1) % 1 * NB, i0 = Math.floor(u) % NB, i1 = (i0 + 1) % NB, fu = u - Math.floor(u), v = clamp((yy - y0) / dy, 0, rows - 1), j0 = Math.min(rows - 2, Math.floor(v)), fv = v - j0;
    return lerp(lerp(R[j0][i0], R[j0][i1], fu), lerp(R[j0 + 1][i0], R[j0 + 1][i1], fu), fv); };
  const dir = phi => [Math.sin(f0 + phi), 0, Math.cos(f0 + phi)];
  return { r, dir, at: (phi, yy, off = 0) => { const d = dir(phi), q = r(phi, yy) + off; return [d[0] * q, yy, d[2] * q]; } };
}

// ---- how they are drawn
// A band: P(u, a, e) is a point of it, u along it (0 to 1), a across it and e through its thickness (both -1 to 1). It is
// drawn closed, as a flat strip with rounded edges: NA steps across each face (as many as it needs to follow what it lies on).
// The cloth's texture goes on by the length along it (len, cm) and across it (wide, cm); its grain runs across (a), or with
// alongU along it, as down a scarf.
function wearBand(P, NU, mat, len, wide, NA = 4, alongU = false) {
  const sec = [];
  for (let i = 0; i <= NA; i++) sec.push([lerp(-0.97, 0.97, i / NA), 1]);
  sec.push([1, 0]); for (let i = NA; i >= 0; i--) sec.push([lerp(-0.97, 0.97, i / NA), -1]); sec.push([-1, 0]);
  const W = sec.length, N = (NU + 1) * W, pos = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
  for (let i = 0; i <= NU; i++) for (let k = 0; k < W; k++) { const [a, e] = sec[k], at = i * W + k;
    pos.set(P(i / NU, a, e), 3 * at); const x = i / NU * len / SF.TILE_CM, y = (a + 1) / 2 * wide / SF.TILE_CM; uv[2 * at] = alongU ? y : x; uv[2 * at + 1] = alongU ? x : y; }
  // which way round the faces go depends on which way u and a run: face them out, the way e grows on the top face
  const v = k => wV(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]), m0 = Math.floor(NU / 2) * W, q = Math.floor(NA / 2), A = v(m0 + q), B = v(m0 + q + W), C = v(m0 + q + 1), um = Math.floor(NU / 2) / NU;
  const flip = B.clone().sub(A).cross(C.clone().sub(A)).dot(wV(...P(um, 0, 1)).sub(wV(...P(um, 0, -1)))) > 0;
  for (let i = 0; i < NU; i++) for (let k = 0; k < W; k++) { const a = i * W + k, b = i * W + (k + 1) % W, c = a + W, d = b + W; if (flip) idx.push(a, c, d, a, d, b); else idx.push(a, d, c, a, b, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return new THREE.Mesh(g, mat);
}
// A cloth's material for a card, kept from one build to the next; its texture in the chosen colour (a net lets the skin show).
const wearMats = {};
function wearCloth(key, f) {
  let m = wearMats[key]; if (!m) { m = wearMats[key] = clothMat(f, null); m.userData.shared = true; }
  m.map = fabTex(f); const open = !!m.map.userData.open;
  if (m.transparent !== open) { m.transparent = open; m.depthWrite = !open; m.alphaTest = open ? 0.04 : 0; m.needsUpdate = true; }
  return m;
}
const wearPlain = {};   // plain materials by name: leather, patent, metals
function wearMat(name) {
  if (wearPlain[name]) return wearPlain[name];
  const env = metalEnv(), m = {
    leather: () => new THREE.MeshPhysicalMaterial({ color: '#6b4226', roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
    patent: () => new THREE.MeshPhysicalMaterial({ color: '#b0182a', roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05, envMap: env, envMapIntensity: 0.7 }),
    satin: () => new THREE.MeshPhysicalMaterial({ color: '#f2a7c3', roughness: 0.35, sheen: 1, sheenRoughness: 0.3, sheenColor: '#ffffff' }),
    rubber: () => new THREE.MeshPhysicalMaterial({ color: '#141416', roughness: 0.7 }),
    thread: () => new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.9, vertexColors: true }),
    silver: () => new THREE.MeshPhysicalMaterial({ color: '#d8dade', roughness: 0.18, metalness: 1, envMap: env, envMapIntensity: 1.3 }),
    gold: () => new THREE.MeshPhysicalMaterial({ color: '#d9b45a', roughness: 0.2, metalness: 1, envMap: env, envMapIntensity: 1.3 }),
    chain: () => new THREE.MeshPhysicalMaterial({ color: '#d9b45a', roughness: 0.2, metalness: 1, envMap: env, envMapIntensity: 1.3 }),   // the chain belt's, in the colour chosen for it
    brass: () => new THREE.MeshPhysicalMaterial({ color: '#b8923f', roughness: 0.3, metalness: 1, envMap: env, envMapIntensity: 1.1 }),
    feather: () => new THREE.MeshPhysicalMaterial({ color: '#ff7eb6', roughness: 0.9, sheen: 1, sheenRoughness: 0.5, sheenColor: '#ffffff' }),
  }[name]();
  m.userData.shared = true; return (wearPlain[name] = m);
}
const wV = (...a) => new THREE.Vector3(...a);
function wearPart(geo, mat, at, n, up, scale) {   // a little solid part (a buckle, a stud, a knot) at `at`, facing n, its y up
  const m = new THREE.Mesh(geo, mat), N = wV(...n).normalize(), U = wV(...up), X = U.clone().cross(N).normalize(), Y = N.clone().cross(X).normalize();
  m.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, N)); m.position.set(...at); if (scale) m.scale.set(...scale); return m;
}

// ---- belts
// at: where it sits, from the natural waist (0) to the hips (1); w: its width, t: its thickness (cm).
const BELTS = {
  none: { name: 'None' },
  petersham: { name: 'Black petersham belt, silver buckle (1890s)', c: '#141416', mat: 'satin', at: 0, w: 3, t: 0.15, buckle: 'frame', metal: 'silver' },
  classic: { name: 'Brown leather belt, pin buckle', c: '#5a3620', mat: 'leather', at: 0.2, w: 3.5, t: 0.4, buckle: 'pin', metal: 'brass' },
  cinch: { name: 'Red patent cinch belt, wide (1950s)', c: '#b0182a', mat: 'patent', at: 0, w: 7, t: 0.3, buckle: 'disc', metal: 'gold' },
  sash: { name: 'Pink satin sash, tied in a bow (1950s)', c: '#f2a7c3', mat: 'satin', at: 0, w: 6, t: 0.2, buckle: 'bow' },
  chain: { name: 'Gold chain belt, low on the hips (1960s–70s)', c: '#d9b45a', mat: 'chain', at: 0.8, chain: true },
  rope: { name: 'Woven rope belt with tassels (1970s)', c: '#c9a46a', mat: 'thread', at: 0.55, w: 2.4, t: 0.6, buckle: 'tassels', multi: true },
  elastic: { name: 'Black wide elastic belt, metal clasp (1980s)', c: '#141416', mat: 'rubber', at: 0, w: 6.5, t: 0.3, buckle: 'clasp', metal: 'gold' },
  studded: { name: 'Black leather belt with pyramid studs (punk, 1980s on)', c: '#151517', mat: 'leather', at: 0.55, w: 4, t: 0.45, buckle: 'frame', metal: 'silver', studs: true },
  western: { name: 'Tan leather belt, big oval buckle (Western)', c: '#8a5a32', mat: 'leather', at: 0.35, w: 3.8, t: 0.45, buckle: 'oval', metal: 'silver' },
  web: { name: 'Khaki canvas web belt, roller buckle (1990s)', c: '#7d7552', mat: 'thread', at: 0.3, w: 3.2, t: 0.25, buckle: 'box', metal: 'brass' },
};
function beltMain(it) { return wearMat(it.mat); }
function beltApply() { const it = BELTS[S.belt]; if (!it || !it.c || it.multi) return; beltMain(it).color.set(S.beltC || it.c); }
function buildBelt(b, surf) {
  const it = BELTS[S.belt]; if (!it || !it.c) return null;
  const y = b.y, yb = lerp(y.waist, y.hip, it.at), G = new THREE.Group(), main = beltMain(it); beltApply();
  if (it.chain) {   // links, each turned a quarter from the last, and an end hanging at the front
    const E = wearEnv(b, surf, yb - 1, yb + 1), L = TAU * (E.r(0, yb) + 0.5), n = Math.floor(L / 1.1), tor = new THREE.TorusGeometry(0.45, 0.09, 6, 14);
    for (let i = 0; i < n; i++) { const ph = TAU * i / n, P = E.at(ph, yb, 0.5), d = E.dir(ph); G.add(wearPart(tor, main, P, i % 2 ? d : [0, 1, 0], i % 2 ? [0, 1, 0] : d, [1.3, 1, 1])); }
    const F = E.at(0.12, yb, 0.6); for (let k = 1; k < 9; k++) G.add(wearPart(tor, main, [F[0], F[1] - 1.05 * k, F[2]], k % 2 ? E.dir(0.12) : [1, 0, 0], [0, 1, 0], [1, 1.3, 1]));
    G.userData.xrayHide = true; return G;
  }
  const E = wearEnv(b, surf, yb - it.w / 2 - 1, yb + it.w / 2 + 1), w = it.w, t = it.t;
  let col = null; if (it.mat === 'thread') { const C = it.multi ? [S.beltC || it.c, '#7a5530', '#e6d6b0'] : null; col = C; }
  const band = wearBand((u, a, e) => E.at(-PI + TAU * u, yb + a * w / 2, 0.08 + t * (1 + e) / 2), 220, main, TAU * E.r(0, yb), w, Math.max(4, Math.round(w)));
  if (col) { const P = band.geometry.attributes.position, c = new Float32Array(P.count * 3), cc = new THREE.Color(); for (let k = 0; k < P.count; k++) { const u = Math.floor(k / 12) / 220, a = (k % 12) / 12; cc.set(col[(Math.floor(u * 160 + a * 2) % 3 + 3) % 3]); c.set([cc.r, cc.g, cc.b], 3 * k); } band.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); main.color.set('#ffffff'); }   // twisted cords: diagonal bands of three colours
  else if (it.mat === 'thread') { const P = band.geometry.attributes.position, c = new Float32Array(P.count * 3).fill(1); band.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); main.color.set(S.beltC || it.c); }
  G.add(band);
  const out = (ph, yy, off) => E.at(ph, yy, off), n0 = E.dir(0), up = [0, 1, 0], front = out(0, yb, 0.08 + t), met = it.metal ? wearMat(it.metal) : null;
  if (it.buckle === 'frame' || it.buckle === 'pin' || it.buckle === 'box') {   // a rectangle of metal round the band's end
    const bw = it.buckle === 'box' ? w * 1.15 : w * 1.3, bx = it.buckle === 'box' ? w * 0.9 : w * 1.1, r = it.buckle === 'box' ? 0.28 : 0.16, P = front;
    for (const [sx, sy, len, horiz] of [[0, 1, bx, true], [0, -1, bx, true], [1, 0, bw, false], [-1, 0, bw, false]]) {
      const geo = new THREE.CylinderGeometry(r, r, len, 10); const at = [P[0], P[1] + sy * bw / 2, P[2]], side = wV(...up).cross(wV(...n0)).normalize(); at[0] += side.x * sx * bx / 2; at[2] += side.z * sx * bx / 2;
      G.add(wearPart(geo, met, at, n0, horiz ? side.toArray() : up)); }
    if (it.buckle === 'pin') G.add(wearPart(new THREE.CylinderGeometry(0.1, 0.1, bx * 0.95, 8), met, [P[0], P[1], P[2]].map((v, i) => v + n0[i] * 0.1), n0, wV(...up).cross(wV(...n0)).toArray()));
    if (it.buckle === 'box') G.add(wearPart(new THREE.BoxGeometry(bx * 0.9, bw * 0.9, 0.25), met, P, n0, up));
  }
  if (it.buckle === 'disc') { G.add(wearPart(new THREE.CylinderGeometry(w * 0.55, w * 0.55, 0.35, 40), met, front, up, n0)); G.add(wearPart(new THREE.TorusGeometry(w * 0.4, 0.18, 8, 36), met, front.map((v, i) => v + n0[i] * 0.25), n0, up)); }
  if (it.buckle === 'oval') { G.add(wearPart(new THREE.SphereGeometry(1, 32, 16), met, front.map((v, i) => v + n0[i] * 0.1), n0, up, [w * 0.9, w * 0.62, 0.35])); G.add(wearPart(new THREE.TorusGeometry(1, 0.06, 8, 48), wearMat('gold'), front.map((v, i) => v + n0[i] * 0.3), n0, up, [w * 0.72, w * 0.48, 1])); }
  if (it.buckle === 'clasp') { const side = wV(...up).cross(wV(...n0)).normalize().toArray(); for (const s of [-1, 1]) G.add(wearPart(new THREE.CylinderGeometry(w * 0.42, w * 0.42, 0.4, 32, 1, false, 0, PI), met, front.map((v, i) => v + side[i] * s * w * 0.12), up, s > 0 ? side : side.map(v => -v))); }
  if (it.buckle === 'bow' || it.buckle === 'tassels') {   // tied a little to the side: a knot, two loops (the bow) and two ends hanging
    const ph = 0.55, K = out(ph, yb, t + 0.6), n = E.dir(ph), side = wV(...up).cross(wV(...n)).normalize().toArray(), bow = it.buckle === 'bow';
    G.add(wearPart(new THREE.SphereGeometry(1, 16, 10), main, K, n, up, bow ? [1.6, 1.8, 0.9] : [1, 1, 1]));
    if (bow) for (const s of [-1, 1]) G.add(wearPart(new THREE.TorusGeometry(2.6, 0.9, 8, 24), main, K.map((v, i) => v + side[i] * s * 3.2), n, up, [1, 0.7, 0.45]));
    const H = wearEnv(b, surf, yb - 26, yb + 1, { hang: 0.2 });
    for (const [s, L] of [[-1, bow ? 20 : 26], [1, bow ? 16 : 22]]) {
      const p0 = ph + s * 0.06; G.add(wearBand((u, a, e) => H.at(p0 + s * 0.08 * u + a * (bow ? 2.6 : 0.4) / H.r(p0, yb), yb - u * L, t + 0.4 + (bow ? 0.12 : 0.3) * (1 + e) + 0.3 * u), 40, main, L, bow ? 5 : 1, bow ? 5 : 2));
      if (!bow) G.add(wearPart(new THREE.ConeGeometry(0.9, 5, 12), main, H.at(p0 + s * 0.08, yb - L - 2, t + 1), n, up, [1, -1, 1]));
    }
  }
  if (it.mat === 'thread') { const cc = new THREE.Color(S.beltC || it.c); G.traverse(m => { if (m.isMesh && !m.geometry.attributes.color) { const n = m.geometry.attributes.position.count, c = new Float32Array(n * 3); for (let k = 0; k < n; k++) c.set([cc.r, cc.g, cc.b], 3 * k); m.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); } }); }   // the knot and the tassels, in the cord's own colour
  if (it.studs) { const geo = new THREE.ConeGeometry(0.45, 0.5, 4); for (let i = 0; i < 64; i++) { const ph = -PI + TAU * (i + 0.5) / 64; if (Math.abs(ph) < 0.25) continue; for (const s of [-1, 1]) G.add(wearPart(geo, met, E.at(ph, yb + s * w * 0.22, 0.08 + t + 0.2), [0, 1, 0], E.dir(ph))); } }
  G.userData.xrayHide = true; return G;
}

// ---- socks
// top: how high it comes, from the ankle (0) to the knee (1) and past it; cuff: a turned-down top; slouch: bunched down the leg;
// foot: false for leg warmers, which have none; stripes: rings round the top, [colour, from, to] in cm below its top.
const SOCKS = {
  none: { name: 'None' },
  bobby: { name: 'White bobby socks, turned-down cuff (1950s)', cloth: 'fineknit', print: 'solid', c: '#f4f2ec', top: 0.1, cuff: 2.5 },
  frill: { name: 'White ankle socks with a lace frill (1980s–90s)', cloth: 'fineknit', print: 'solid', c: '#f6f4f0', top: 0.06, frill: true },
  tube: { name: 'White tube socks, two red stripes (1970s)', cloth: 'ribknit', print: 'solid', c: '#f2f0ea', top: 0.62, stripes: [['#c2272d', 2, 3.2], ['#c2272d', 4.4, 5.6]] },
  dress: { name: 'Black fine dress socks, mid-calf', cloth: 'fineknit', print: 'solid', c: '#16161a', top: 0.5 },
  argyle: { name: 'Argyle knee socks (1920s–30s, prep)', cloth: 'fineknit', print: 'argyle', c: '#2c4a7a', top: 0.9 },
  school: { name: 'Navy ribbed knee socks', cloth: 'ribknit', print: 'solid', c: '#1c2440', top: 0.92 },
  overknee: { name: 'Black and white striped over-the-knee socks (2000s)', cloth: 'fineknit', print: 'breton', c: '#141416', top: 1.35 },
  slouch: { name: 'White slouch socks, pushed down (1980s–90s)', cloth: 'ribknit', print: 'solid', c: '#f4f2ec', top: 0.45, slouch: true },
  hiking: { name: 'Grey wool hiking socks, folded over', cloth: 'lambswool', print: 'heather', c: '#8a8a88', top: 0.35, cuff: 3.5, stripes: [['#a8262a', 0.8, 1.6]] },
  fishnet: { name: 'Fishnet ankle socks with a ruffle (1980s)', cloth: 'net', print: 'fishnet2', c: '#f2f0ec', top: 0.08, frill: true },
  warmers: { name: 'Pink knitted leg warmers (1980s)', cloth: 'ribknit', print: 'solid', c: '#e86aa8', top: 0.85, slouch: true, foot: false },
};
function sockFab() { const it = SOCKS[S.socks]; return it && it.cloth ? { cloth: it.cloth, print: it.print, colour: S.sockC || it.c } : null; }
function sockMatAcc() { const f = sockFab(); return f && wearCloth('socks:' + S.socks, f); }
function socksApply() { const m = wearMats['socks:' + S.socks]; if (!m) return; if (wearMats.sockfrill && SOCKS[S.socks].frill) wearCloth('sockfrill', { cloth: 'chiffon', print: 'solid', colour: S.sockC || SOCKS[S.socks].c }); const was = m.transparent; wearCloth('socks:' + S.socks, sockFab()); if (m.transparent !== was) needBody = true; }
// The socks on one leg of the body b (sgn: 1 the left), from y0 (where the leg goes into the foot) up; over: how far they stand
// off the skin (more over tights).
function buildSock(b, sgn, y0, over) {
  const it = SOCKS[S.socks]; if (!it || !it.cloth) return null;
  const y = b.y, mat = sockMatAcc(), G = new THREE.Group(), yT = it.top <= 1 ? lerp(y.ankle + 2, y.knee - 2.5, it.top) : lerp(y.knee - 2.5, y.crotch - 4, it.top - 1);
  const yS = it.foot === false ? y.ankle + 1.5 : y0;
  const C = yy => { const S2 = b.legSect(yy); return b.poseLeg(sgn, [sgn * S2.cx, yy, S2.cz]); };
  const at = (u, yy, off) => { const psi = sgn > 0 ? u : 1 - u, P = b.leg(sgn, psi, yy), c = C(yy), dx = P[0] - c[0], dz = P[2] - c[2], dy = P[1] - c[1], l = Math.hypot(dx, dy, dz) || 1; return [P[0] + dx / l * off, P[1] + dy / l * off, P[2] + dz / l * off]; };
  const bunch = yy => it.slouch ? 0.35 + 0.3 * Math.pow(0.5 + 0.5 * Math.sin((yy - yS) * 1.9), 2) * smooth(yS, yS + 3, yy) : 0;
  const round = TAU * Math.sqrt((b.legSect(yT).rx ** 2 + b.legSect(yT).rz ** 2) / 2);
  // the leg: one band, round the leg (u) and up it (a), its thickness through e
  G.add(wearBand((u, a, e) => { const yy = lerp(yS, yT, (a + 1) / 2); return at(u, yy, over + bunch(yy) + 0.06 * (1 + e)); }, 72, mat, round, yT - yS, Math.max(6, Math.round((yT - yS) * 2))));
  const ring = (y1, y2, off, m, th = 0.12) => G.add(wearBand((u, a, e) => { const yy = lerp(y1, y2, (a + 1) / 2); return at(u, yy, off + bunch(yy) + th * (1 + e) / 2); }, 72, m, round, y2 - y1, Math.max(2, Math.round((y2 - y1) * 2))));
  if (it.cuff) ring(yT - it.cuff, yT + 0.2, over + 0.14, mat, 0.22);   // the turned-down top
  for (const [c, a0, a1] of it.stripes || []) { const k = 'sockstripe:' + c + ':' + it.cloth; wearCloth(k, { cloth: it.cloth, print: 'solid', colour: c }); ring(yT - (it.cuff || 0) - a1, yT - (it.cuff || 0) - a0, over + (it.cuff ? 0.36 : 0.13), wearMats[k], 0.04); }
  if (it.frill) { const fm = wearCloth('sockfrill', { cloth: 'chiffon', print: 'solid', colour: S.sockC || it.c }), fy = yT - 0.4;   /* a gathered ruffle of chiffon round the top, falling a little outward */
    G.add(wearBand((u, a, e) => { const v = (a + 1) / 2, yy = fy + v * 2, ruff = 0.32 * Math.sin(u * TAU * 26) * v; return at(u, yy, over + 0.15 + v * v * 0.9 + ruff + 0.05 * (1 + e)); }, 312, fm, round, 2, 4)); }
  G.userData.xrayHide = true; return G;
}

// ---- scarves and shawls
// kind: how it is worn. ring: round the neck; tails: ends hanging in front; drape: over the shoulders.
const SCARVES = {
  none: { name: 'None' },
  paisley: { name: 'Woven damask shawl over the shoulders (1850s–60s)', cloth: 'doublewool', print: 'damask', c: '#8a1f24', kind: 'shawl', front: 0.2, back: 0.75, t: 0.25 },
  boa: { name: 'Pink feather boa (1920s, 1970s)', c: '#ff7eb6', kind: 'boa' },
  stole: { name: 'White fur stole round the shoulders (1940s–50s)', cloth: 'foxfur', print: 'solid', c: '#f1ede4', kind: 'shawl', front: 0.45, back: 0.4, t: 1.6, short: true },
  silk: { name: 'Silk neck scarf, tied at the side (1950s)', cloth: 'silksatin', print: 'dots', c: '#c2272d', kind: 'silk' },
  bandana: { name: 'Red bandana, knotted at the throat (cowboy)', cloth: 'poplin', print: 'dots', c: '#b8202a', kind: 'bandana' },
  knit: { name: 'Long knit scarf, ends hanging, fringed (1970s)', cloth: 'ribknit', print: 'solid', c: '#c8902c', kind: 'long', w: 14, t: 0.7, fringe: true },
  pashmina: { name: 'Pashmina round the shoulders (2000s)', cloth: 'lambswool', print: 'solid', c: '#9a8fb0', kind: 'shawl', front: 0.05, back: 0.6, t: 0.3 },
  snood: { name: 'Chunky knit snood, two loose loops (2010s)', cloth: 'cableknit', print: 'solid', c: '#d9d2c4', kind: 'snood' },
  tartan: { name: 'Tartan blanket scarf, wrapped (2010s)', cloth: 'flannel', print: 'tartan', c: '#7a1d24', kind: 'long', w: 22, t: 0.9, wrap: true, fringe: true },
};
function scarfFab() { const it = SCARVES[S.scarf]; return it && it.cloth ? { cloth: it.cloth, print: it.print, colour: S.scarfC || it.c } : null; }
function scarfApply() { const it = SCARVES[S.scarf]; if (!it) return; if (it.kind === 'boa') { wearMat('feather').color.set(S.scarfC || it.c); return; } const m = wearMats['scarf:' + S.scarf]; if (m) wearCloth('scarf:' + S.scarf, scarfFab()); }
function buildScarf(b, surf) {
  const it = SCARVES[S.scarf]; if (!it || !it.c) return null;
  const y = b.y, G = new THREE.Group(), mat = it.kind === 'boa' ? (scarfApply(), wearMat('feather')) : wearCloth('scarf:' + S.scarf, scarfFab());
  const yN = y.neck + 1, top = y.neck + 3;
  // round the neck: a band whose middle is at yc(phi), lower in front; off: how far out
  const neckBand = (E, yc, w, t, off, along = true) => G.add(wearBand((u, a, e) => { const ph = -PI + TAU * u, yy = yc(ph) + a * w / 2; return E.at(ph, yy, off + t * (1 + e) / 2); }, 160, mat, TAU * E.r(0, yN), w, Math.max(4, Math.round(w)), along));
  const fringe = (E, ph, yy, w, off) => { const geo = new THREE.CylinderGeometry(0.18, 0.12, 5, 5); for (let k = 0; k < 14; k++) { const q = ph + (k / 13 - 0.5) * w / E.r(ph, yy), P = E.at(q, yy - 2.5, off); G.add(wearPart(geo, mat, P, E.dir(q), [0, 1, 0])); } };
  if (it.kind === 'silk' || it.kind === 'bandana') {
    const E = wearEnv(b, surf, y.neck - 26, top + 2, { hang: 0.12 }), yc = ph => yN - 1.8 * (1 + Math.cos(ph)) / 2;
    neckBand(E, yc, it.kind === 'silk' ? 3.2 : 2.6, 0.3, 0.25);
    if (it.kind === 'silk') {   // the knot at the side of the throat, and two short ends
      const ph = 0.55, K = E.at(ph, yc(ph), 1.1), n = E.dir(ph); G.add(wearPart(new THREE.SphereGeometry(1, 16, 10), mat, K, n, [0, 1, 0], [1.4, 1.3, 0.9]));
      for (const [s, L] of [[-1, 12], [1, 9]]) { const p0 = ph + s * 0.05; G.add(wearBand((u, a, e) => E.at(p0 + s * 0.12 * u + a * lerp(1.6, 2.6, u) / E.r(p0, yc(ph)), yc(ph) - 0.8 - u * L, 0.9 + 0.12 * (1 + e)), 30, mat, L, 5, 4, true)); }
    } else {   // a triangle down the front, its point at the bottom, and the knot behind it at the throat
      const L = 17, W = 26, y0 = yc(0) - 0.6;
      G.add(wearBand((u, a, e) => { const yy = y0 - u * L, half = W / 2 * (1 - u) + 0.3; return E.at(a * half / E.r(0, yy), yy, 0.45 + 0.1 * (1 + e)); }, 40, mat, L, W, 16));
      G.add(wearPart(new THREE.SphereGeometry(1, 16, 10), mat, E.at(0, y0 + 0.4, 0.9), E.dir(0), [0, 1, 0], [1.3, 1.1, 0.8]));
    }
  }
  if (it.kind === 'long') {   // round the neck once (a blanket scarf twice, bulkier), the two ends hanging in front, a little apart
    const yEnd = it.wrap ? y.waist + 4 : y.waist - 14, E = wearEnv(b, surf, yEnd - 4, top + 3, { hang: 0.1 }), w = it.w, ring = it.wrap ? 9 : 6.5, yc = ph => y.neck - 0.5 - 2.4 * (1 + Math.cos(ph)) / 2;
    neckBand(E, yc, ring, it.t * 1.4, 0.3);
    if (it.wrap) neckBand(E, ph => yc(ph) - 3.5 - 1.5 * (1 + Math.cos(ph)) / 2, ring, it.t * 1.4, 0.3 + it.t * 1.5);
    const sides = it.wrap ? [[0.12, yEnd + 6, 0], [-0.62, yEnd, 1]] : [[0.5, yEnd, 0], [-0.5, yEnd + 3, 0]];
    for (const [p0, ye, over] of sides) { const y1 = yc(p0) - 1, L = y1 - ye, off0 = 0.3 + it.t * (it.wrap ? 4.2 : 2.8) + over * it.t * 1.3, hw = w * 0.3;   /* gathered where it leaves the neck, flat lower down */
      G.add(wearBand((u, a, e) => { const yy = y1 - u * L, half = lerp(hw * 0.6, hw, Math.min(1, u * 3)); return E.at(p0 + a * half / E.r(p0, yy), yy, off0 + it.t * (1 + e) / 2); }, 50, mat, L, 2 * hw, Math.max(4, Math.round(hw)), true));
      if (it.fringe) fringe(E, p0, ye, 2 * hw, off0 + it.t / 2); }
  }
  if (it.kind === 'snood') {   // two loops, one close round the neck, one hanging lower and looser in front
    const E = wearEnv(b, surf, y.neck - 22, top + 3, { hang: 0.15 });
    neckBand(E, ph => y.neck + 0.5 - 2 * (1 + Math.cos(ph)) / 2, 8, 1.6, 0.4, false);
    neckBand(E, ph => y.neck - 5 - 15 * Math.pow((1 + Math.cos(ph)) / 2, 1.6), 9, 1.6, 2.2, false);
  }
  if (it.kind === 'shawl') {   // over the shoulders and round the back, open in front: from the neck down to its hem, lower behind
    const yF = lerp(y.bust, y.waist, it.front), yB = lerp(y.bust, y.waist, it.back) - (it.short ? 0 : 6), lo = Math.min(yF, yB) - 2;
    const E = wearEnv(b, surf, lo, top + 2, { arms: true, hang: 0.08 }), gap = it.short ? 0.5 : 0.32, t = it.t;
    const yTop = ph => y.neck + 0.8 - 2.2 * (1 + Math.cos(ph)) / 2, hem = ph => lerp(yF, yB, (1 - Math.cos(ph)) / 2);
    G.add(wearBand((u, a, e) => { const ph = gap + (TAU - 2 * gap) * u, v = (a + 1) / 2, yy = lerp(yTop(ph), hem(ph), v); return E.at(ph, yy, 0.4 + t * (1 + e) / 2 + 0.5 * v * v); }, 200, mat, TAU * E.r(PI, y.shoulder), y.neck - yB, Math.round((y.neck - yB) * 1.5)));
  }
  if (it.kind === 'boa') {   // a rope of feathers: round the back of the neck, both ends hanging down the front to the thighs
    const yEnd = y.crotch - 8, E = wearEnv(b, surf, yEnd - 2, top + 3, { hang: 0.1 }), pts = [], yc = ph => y.neck - 0.5 - 1.5 * (1 + Math.cos(ph)) / 2;
    for (const s of [1, -1]) { const p0 = s * 0.45, y1 = yc(p0); for (let k = 30; k >= 0; k--) { const yy = lerp(yEnd, y1, k / 30), P = E.at(p0 + s * 0.08 * (1 - k / 30), yy, 2.4); if (s > 0) pts.unshift(P); else pts.push(P); }
      if (s > 0) for (let k = 1; k < 40; k++) { const ph = 0.45 + (TAU - 0.9) * k / 40; pts.unshift(E.at(ph, yc(ph), 2.4)); } }
    // pts: down the left front, round the back, down the right; feathers along it, pointing every way off the rope
    const geo = new THREE.SphereGeometry(1, 8, 6); geo.scale(0.55, 1.7, 0.12); geo.translate(0, 1.2, 0); const curve = new THREE.CatmullRomCurve3(pts.map(p => wV(...p))), L = curve.getLength(), n = Math.round(L * 24);   /* soft flat fronds */
    const inst = new THREE.InstancedMesh(geo, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), rnd = (k => () => (k = (k * 16807) % 2147483647) / 2147483647)(7);
    for (let i = 0; i < n; i++) { const P = curve.getPointAt(i / n), d = wV(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize(); q.setFromUnitVectors(wV(0, 1, 0), d); const k = 0.6 + 0.6 * rnd(); m4.compose(P, q, wV(k, k, k)); inst.setMatrixAt(i, m4); }
    G.add(inst);
  }
  G.userData.xrayHide = true; return G;
}
