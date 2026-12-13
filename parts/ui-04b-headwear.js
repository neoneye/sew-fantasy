// -------- headwear
// Hats and face covers. Each is drawn in the frame of the unit head (the head headMesh shapes at half-height 1, scales by
// hr and sets at (0, hy, 0.5), its face towards +z), so it nods and turns with the head and follows the Head sliders. A hat
// rests on a band, a line round the head given by its height in front and behind; the hair above that line is pressed
// flat under the hat and comes out below it. The helmet and the balaclava hide the hair and the ears.
let HW_RAD = null, HW_FACE = null, _hwMats = null, _hwMask = null;
const hwSm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, hwG = (v, c, w) => Math.exp(-Math.pow((v - c) / w, 2));
const hwWrap = th => Math.atan2(Math.sin(th), Math.cos(th));   // a bearing round the head, 0 in front, between -PI and PI
const hwDir = (th, ph) => [Math.sin(ph) * Math.sin(th), Math.cos(ph), Math.sin(ph) * Math.cos(th)];
// a band from its height in front to its height behind, eased round the sides
const hwBand = (front, back) => th => lerp(back, front, Math.pow((1 + Math.cos(th)) / 2, 0.9));
// How far the head's surface lies from its middle in each direction (th round from the front, ph down from the top), read off
// the sculpt once for each shape of head.
function hwRad() {
  if (HW_RAD && HW_RAD.base === HEAD_BASE) return HW_RAD.fn;
  const NT = 96, NP = 72, tab = new Float32Array(NT * NP);
  for (const P of HEAD_BASE) { const r = Math.hypot(P[0], P[1], P[2]); if (r < 1e-6) continue; const i = Math.min(NT - 1, Math.floor((Math.atan2(P[0], P[2]) + PI) / TAU * NT)), j = Math.min(NP - 1, Math.floor(Math.acos(clamp(P[1] / r, -1, 1)) / PI * NP)); if (r > tab[j * NT + i]) tab[j * NT + i] = r; }
  for (let pass = 0; pass < 8; pass++) for (let j = 0; j < NP; j++) for (let i = 0; i < NT; i++) if (!tab[j * NT + i]) { let m = 0; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const jj = j + dj; if (jj >= 0 && jj < NP) m = Math.max(m, tab[jj * NT + (i + di + NT) % NT]); } tab[j * NT + i] = m; }
  const fn = (th, ph) => { let fi = ((th + PI) / TAU * NT - 0.5) % NT; if (fi < 0) fi += NT; const fj = clamp(ph / PI * NP - 0.5, 0, NP - 1), i0 = Math.floor(fi) % NT, i1 = (i0 + 1) % NT, j0 = Math.floor(fj), j1 = Math.min(NP - 1, j0 + 1), a = fi - Math.floor(fi), b = fj - j0;
    return lerp(lerp(tab[j0 * NT + i0], tab[j0 * NT + i1], a), lerp(tab[j1 * NT + i0], tab[j1 * NT + i1], a), b); };
  HW_RAD = { base: HEAD_BASE, fn }; return fn;
}
// How far forward the face comes at each point (x across, y up), for the masks.
function hwFace() {
  if (HW_FACE && HW_FACE.base === HEAD_BASE) return HW_FACE.fn;
  const X0 = -1, Y0 = -1.25, S = 0.02, NX = 100, NY = 120, tab = new Float32Array(NX * NY).fill(-9);
  for (const P of HEAD_BASE) { if (P[2] <= 0) continue; const i = Math.floor((P[0] - X0) / S), j = Math.floor((P[1] - Y0) / S); if (i < 0 || j < 0 || i >= NX || j >= NY) continue; if (P[2] > tab[j * NX + i]) tab[j * NX + i] = P[2]; }
  for (let pass = 0; pass < 12; pass++) { const nt = tab.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (tab[j * NX + i] === -9) { let m = -9; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < NX && jj < NY) m = Math.max(m, tab[jj * NX + ii]); } nt[j * NX + i] = m; } tab.set(nt); }
  for (let k = 0; k < tab.length; k++) tab[k] = Math.max(0, tab[k]);
  for (let pass = 0; pass < 3; pass++) { const t = tab.slice(); for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { let sum = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) sum += t[(j + b) * NX + i + a] * (a ? 1 : 2) * (b ? 1 : 2); tab[j * NX + i] = sum / 16; } }   // smoothed, so a mask lies on it without lumps
  const at = (i, j) => tab[clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)];
  const fn = (x, y) => { const fi = (x - X0) / S - 0.5, fj = (y - Y0) / S - 0.5, i = Math.floor(fi), j = Math.floor(fj), a = fi - i, b = fj - j; return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); };
  HW_FACE = { base: HEAD_BASE, fn }; return fn;
}
// the face as a cloth stretched over it sees it: it bridges the hollows beside the nose and under the lips
const hwTent = (face, R, slope, n = 2) => (x, y) => { let m = -9; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const dx = a * R / n, dy = b * R / n, d = Math.hypot(dx, dy); if (d <= R * 1.01) m = Math.max(m, face(x + dx, y + dy) - slope * d); } return m; };
// where a band meets the head: the angle down from the top at which the head's surface comes down to the band's height
function hwPhB(rad, band, th) { const yb = band(th); let lo = 0.02, hi = PI * 0.97; for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; if (rad(th, m) * Math.cos(m) > yb) lo = m; else hi = m; } return (lo + hi) / 2; }
// how high the head's surface is above the point (x, z), for a dented crown to keep clear of it
function hwTopAt(rad, x, z) { const d = Math.hypot(x, z), th = Math.atan2(x, z); let lo = 0, hi = PI / 2; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (rad(th, m) * Math.sin(m) < d) lo = m; else hi = m; } return rad(th, lo) * Math.cos(lo); }
// a grid surface with some of its quads left out (keep(u, v) at each quad's middle)
function hwGrid(nu, nv, fn, keep, closeU) {
  const g = gridGeo(nu, nv, fn, closeU); if (!keep) return g;
  const idx = g.index.array, out = []; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) if (keep((i + 0.5) / nu, (j + 0.5) / nv)) { const q = 6 * (j * nu + i); for (let t = 0; t < 6; t++) out.push(idx[q + t]); }
  g.setIndex(out); return g;
}
// colours a grid surface point by point: the colour col, made lighter or darker by s(u, v)
function hwTint(g, col, s) { const U = g.attributes.uv, c = new Float32Array(U.count * 3), C = new THREE.Color(col); for (let k = 0; k < U.count; k++) { const v = s(U.getX(k), U.getY(k)); c[3 * k] = C.r * v; c[3 * k + 1] = C.g * v; c[3 * k + 2] = C.b * v; } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; }
// The crown of a snug hat: the head's own surface above the band, d(th, v) proud of it (v: 0 at the top, 1 at the band).
function hwSnug(rad, band, d, nu, nv) {
  const pb = []; for (let i = 0; i <= nu; i++) pb.push(hwPhB(rad, band, -TAU * i / nu));
  return gridGeo(nu, nv, (u, v) => { const th = -TAU * u, ph = v * pb[Math.round(u * nu)], r = rad(th, ph) + d(th, v), D = hwDir(th, ph); return [r * D[0], r * D[1], r * D[2]]; }, true);
}
// The line round the head that a stiff hat's crown stands on: at each bearing, as far out as the head reaches anywhere above the band.
function hwRim(rad, band, allow) {
  const N = 96, r = new Float32Array(N + 1);
  for (let i = 0; i <= N; i++) { const th = -PI + TAU * i / N, pb = hwPhB(rad, band, th); let m = 0; for (let k = 0; k <= 24; k++) { const ph = pb * k / 24; m = Math.max(m, (rad(th, ph) + allow) * Math.sin(ph)); } r[i] = m; }
  for (let pass = 0; pass < 3; pass++) { const t = r.slice(); for (let i = 0; i <= N; i++) r[i] = Math.max(t[i], (t[(i + N - 1) % N] + 2 * t[i] + t[(i + 1) % N]) / 4); r[N] = r[0]; }
  return th => { const f = (hwWrap(th) + PI) / TAU * N, i = Math.min(N - 1, Math.floor(f)); return lerp(r[i], r[i + 1], f - i); };
}
// a surface of revolution about the head's upright axis: f(th, v) gives its distance out and its height
const hwRev = (nu, nv, f) => gridGeo(nu, nv, (u, v) => { const th = -TAU * u, [r, y] = f(th, v); return [r * Math.sin(th), y, r * Math.cos(th)]; }, true);
// A brim: a thin flat band round the crown, w(th) wide, bent up or down by lift(th, t) (t: 0 at the crown, 1 at the edge),
// T thick, with a rounded edge.
const hwBrim = (rim, band, w, lift, T) => gridGeo(160, 20, (u, a0) => { const th = -TAU * u, a = TAU * a0, t = (1 - Math.cos(a)) / 2, r = rim(th) - 0.02 + t * (w(th) + 0.02), y = band(th) + lift(th, t) + T / 2 * Math.sin(a); return [r * Math.sin(th), y, r * Math.cos(th)]; }, true);
// an edge cut by alpha: f(u, v) > 0 is kept, and the line where it is 0 is drawn smoothly across the grid's quads
function hwAlpha(g, f) { const U = g.attributes.uv, c = new Float32Array(U.count * 4).fill(1); for (let k = 0; k < U.count; k++) c[4 * k + 3] = clamp(0.5 + f(U.getX(k), U.getY(k)), 0, 1); g.setAttribute('color', new THREE.BufferAttribute(c, 4)); return g; }
// a thin round cord along points in the head's frame
const hwCord = (pts, R, closed) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])), !!closed, 'centripetal'), closed ? 160 : 64, R, 8, !!closed);
function hwMats() {
  if (_hwMats) return _hwMats;
  const M = o => { const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o }); m.userData.shared = true; return m; };
  const tile = (cloth, col, rx, ry) => { const t = new THREE.DataTexture(SF.fabricTile(cloth, 'solid', col, 256), 256, 256); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };
  return (_hwMats = {
    yellow: M({ color: '#f2b705', roughness: 0.3, envMap: metalEnv(), envMapIntensity: 0.6 }),
    navy: M({ color: '#ffffff', vertexColors: true, roughness: 0.88 }), navyBill: M({ color: '#1d2949', roughness: 0.85 }),
    silk: M({ color: '#141417', roughness: 0.24, envMap: metalEnv(), envMapIntensity: 0.9 }), grosgrain: M({ color: '#08080a', roughness: 0.75 }),
    felt: M({ map: tile('melton', '#6a5240', 6, 4), roughness: 0.92 }), feltBand: M({ color: '#181312', roughness: 0.55 }),
    beret: M({ map: tile('melton', '#22222a', 6, 6), roughness: 0.97 }),
    knit: M({ color: '#ffffff', vertexColors: true, roughness: 0.96 }), pom: M({ color: '#c38f2e', roughness: 1 }),
    shell: M({ color: '#b5121b', roughness: 0.18, envMap: metalEnv(), envMapIntensity: 0.9, vertexColors: true, alphaTest: 0.5 }), visor: M({ color: '#0b0d12', roughness: 0.04, metalness: 0.4, envMap: metalEnv(), envMapIntensity: 1.8, vertexColors: true, alphaTest: 0.5 }), rubber: M({ color: '#141416', roughness: 0.8 }),
    surgical: M({ color: '#ffffff', vertexColors: true, roughness: 0.92 }), elastic: M({ color: '#f1f1ee', roughness: 0.7 }), band: M({ color: '#0d0d0e', roughness: 0.6 }),
    balaclava: M({ map: tile('fineknit', '#1c1c20', 28, 22), roughness: 0.97 }), balaclavaCut: M({ map: tile('fineknit', '#1c1c20', 28, 22), roughness: 0.97, vertexColors: true, alphaTest: 0.5 }),
  });
}
// the painted face of the grinning mask, on its own texture: x from -0.8 to 0.8 and y from -1.3 to 0.9 across it
const HW_MASK_BOX = [-0.8, 0.8, -1.3, 0.9];
function hwMaskTex() {
  if (_hwMask) return _hwMask;
  const W = 512, H = 704, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d');
  const X = x => (x - HW_MASK_BOX[0]) / (HW_MASK_BOX[1] - HW_MASK_BOX[0]) * W, Y = y => (HW_MASK_BOX[3] - y) / (HW_MASK_BOX[3] - HW_MASK_BOX[2]) * H, S = W / 1.6;
  c.fillStyle = '#f7f1e6'; c.fillRect(0, 0, W, H);
  for (const sx of [-1, 1]) { const gr = c.createRadialGradient(X(sx * 0.36), Y(-0.2), 0, X(sx * 0.36), Y(-0.2), 0.2 * S); gr.addColorStop(0, 'rgba(214,92,96,0.75)'); gr.addColorStop(1, 'rgba(214,92,96,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); }   // rosy cheeks
  c.lineCap = 'round'; c.lineJoin = 'round';
  // shading lines: from the wings of the nose down round the smile, and the line of the nose
  c.strokeStyle = 'rgba(120,84,60,0.45)'; c.lineWidth = 0.012 * S;
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(X(sx * 0.13), Y(-0.22)); c.quadraticCurveTo(X(sx * 0.36), Y(-0.36), X(sx * 0.42), Y(-0.6)); c.stroke(); c.beginPath(); c.moveTo(X(sx * 0.05), Y(0.18)); c.quadraticCurveTo(X(sx * 0.07), Y(-0.05), X(sx * 0.1), Y(-0.2)); c.stroke(); }
  // eyebrows, arched high and thin at their ends
  c.fillStyle = '#111';
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(X(sx * 0.07), Y(0.25)); c.quadraticCurveTo(X(sx * 0.3), Y(0.47), X(sx * 0.55), Y(0.36)); c.quadraticCurveTo(X(sx * 0.3), Y(0.4), X(sx * 0.07), Y(0.2)); c.closePath(); c.fill(); }
  // the eyes: dark slits, looking out through the mask
  for (const sx of [-1, 1]) { c.beginPath(); c.ellipse(X(sx * 0.25), Y(0.08), 0.11 * S, 0.035 * S, sx * -0.12, 0, TAU); c.fill(); }
  // the smile: wide and turned up at the corners, with a thin pink lower lip
  c.fillStyle = 'rgba(200,110,110,0.8)'; c.beginPath(); c.moveTo(X(-0.3), Y(-0.48)); c.quadraticCurveTo(X(0), Y(-0.66), X(0.3), Y(-0.48)); c.quadraticCurveTo(X(0), Y(-0.6), X(-0.3), Y(-0.48)); c.fill();
  c.strokeStyle = '#3a1612'; c.lineWidth = 0.014 * S; c.beginPath(); c.moveTo(X(-0.36), Y(-0.42)); c.quadraticCurveTo(X(0), Y(-0.62), X(0.36), Y(-0.42)); c.stroke();
  // the moustache: thin, from under the nose out over the smile, its ends curled up
  c.fillStyle = '#111';
  for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(X(0), Y(-0.33)); c.bezierCurveTo(X(sx * 0.18), Y(-0.29), X(sx * 0.34), Y(-0.44), X(sx * 0.46), Y(-0.33)); c.bezierCurveTo(X(sx * 0.52), Y(-0.27), X(sx * 0.5), Y(-0.18), X(sx * 0.44), Y(-0.17)); c.bezierCurveTo(X(sx * 0.49), Y(-0.23), X(sx * 0.46), Y(-0.31), X(sx * 0.4), Y(-0.34)); c.bezierCurveTo(X(sx * 0.3), Y(-0.39), X(sx * 0.16), Y(-0.35), X(0), Y(-0.38)); c.fill(); }
  // the beard: a thin stripe down the chin to a point
  c.beginPath(); c.moveTo(X(-0.035), Y(-0.68)); c.lineTo(X(0.035), Y(-0.68)); c.quadraticCurveTo(X(0.03), Y(-0.95), X(0), Y(-1.22)); c.quadraticCurveTo(X(-0.03), Y(-0.95), X(-0.035), Y(-0.68)); c.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  _hwMask = new THREE.MeshStandardMaterial({ map: t, roughness: 0.42, envMap: metalEnv(), envMapIntensity: 0.35, side: THREE.DoubleSide }); _hwMask.userData.shared = true; return _hwMask;
}
// Each item: its name, whether it is a hat (its band, for the hair under it) or covers the face, and how it is built.
// build(o) adds its meshes to o.G, in the unit head's frame; o: { hr, hq, neck, hair, rad, c } where c(cm) is a length in that frame.
const HEADWEAR = {
  none: { name: 'None' },
  hardhat: { name: 'Yellow hard hat', band: [0.4, 0.18], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), rim = hwRim(rad, band, c(o.hair ? 1.2 : 0.9)), top = 1.04 + c(o.hair ? 3 : 2.5);
    G.add(new THREE.Mesh(hwRev(160, 48, (th, v) => { const t = v * PI / 2, ct = Math.cos(t), st = Math.sin(t), yb = band(th), r = rim(th) * Math.pow(ct, 0.8), y = yb + (top - yb) * Math.pow(st, 0.8), bump = c(0.5) * Math.exp(-Math.pow(r * Math.sin(th) / 0.07, 2)); return [r + bump * ct, y + bump * st]; }), m.yellow));   // a dome with a ridge from front to back
    G.add(new THREE.Mesh(hwBrim(rim, band, th => c(1.3 + 3.6 * Math.pow(Math.max(0, Math.cos(th)), 2)), (th, t) => -c(0.7) * t * Math.max(0, Math.cos(th)), c(0.4)), m.yellow));   // a narrow brim with a peak in front
  } },
  cap: { name: 'Navy baseball cap', band: [0.46, 0.12], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), d = (th, v) => c(o.hair ? 0.75 : 0.45) + c(0.7) * Math.pow(Math.max(0, Math.cos(th)), 2) * Math.sin(v * PI) * (1 - 0.6 * v);   // the front panels stand up off the forehead
    // six panels: a seam down the middle of the front and every sixth of the way round, and a button on top
    const crown = hwTint(hwSnug(rad, band, d, 240, 60), '#1d2949', (u, v) => { const a = ((u * 6) % 1 + 1) % 1, s = Math.min(a, 1 - a) * TAU / 6; const k = 1 - 0.45 * Math.exp(-Math.pow(s / 0.022, 2)) - 0.25 * hwSm(0.94, 1, v); return k; });   // darker on the seams
    G.add(new THREE.Mesh(crown, m.navy));
    const tp = rad(0, 0) + d(0, 0), btn = new THREE.Mesh(new THREE.SphereGeometry(c(0.75), 16, 10), m.navyBill); btn.scale.set(1, 0.45, 1); btn.position.set(0, tp, 0); G.add(btn);
    // the bill: from the front of the band, forward and a little down, curved down at its sides
    const A = 1.3, pb = th => hwPhB(rad, band, th);
    G.add(new THREE.Mesh(gridGeo(80, 20, (u, a0) => { const th = lerp(-A, A, u), a = TAU * a0, t = (1 - Math.cos(a)) / 2, ph = pb(th), r = rad(th, ph) + d(th, 1) - c(0.5) * (1 - t), D = hwDir(th, ph), L = c(7.4) * Math.sqrt(Math.max(0, 1 - Math.pow(th / A, 2))) + c(0.5), nx = 0.5 * Math.sin(th), nz = Math.cos(th) + 0.5, nl = Math.hypot(nx, nz);
      return [r * D[0] + nx / nl * L * t, r * D[1] + c(0.25) * (1 - t) - L * t * 0.2 - c(1.5) * Math.pow(Math.sin(th), 2) * t + c(0.16) * Math.sin(a), r * D[2] + nz / nl * L * t]; }), m.navyBill));
  } },
  tophat: { name: 'Black silk top hat', band: [0.36, 0.28], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), rim = hwRim(rad, band, c(o.hair ? 0.8 : 0.5)), Yt = Math.max(band(0), band(PI)) + c(15.5), fl = 0.07;
    G.add(new THREE.Mesh(hwRev(160, 48, (th, v) => { const yb = band(th); if (v < 0.84) { const s = v / 0.84; return [rim(th) * (1 + fl * s), yb + (Yt - yb) * s]; } const s = (v - 0.84) / 0.16; return [rim(th) * (1 + fl) * (1 - s), Yt]; }), m.silk));   // a tall crown, a little wider at the top
    G.add(new THREE.Mesh(hwRev(160, 4, (th, v) => { const yb = band(th), h = c(3.6) * v; return [rim(th) * (1 + fl * h / (Yt - yb)) + c(0.08), yb + h]; }), m.grosgrain));   // the hat band
    G.add(new THREE.Mesh(hwBrim(rim, band, th => c(4.6 + 0.6 * Math.abs(Math.cos(th))), (th, t) => c(2.4) * t * t * Math.pow(Math.sin(th), 2) - c(0.5) * t * Math.pow(Math.cos(th), 2), c(0.3)), m.silk));   // the brim curls up at the sides
  } },
  beanie: { name: 'Mustard ribbed beanie', band: [0.36, -0.02], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), base = c(o.hair ? 0.7 : 0.45);
    const d = (th, v) => lerp(c(0.25), base + c(1.5) * Math.pow(1 - v, 1.5) * (0.7 + 0.3 * Math.max(0, -Math.cos(th))) + c(0.45) * hwSm(0.68, 0.71, v) + c(0.09) * Math.cos(th * 84), hwSm(1, 0.975, v));   // slouched a little at the back, a turned-up cuff, ribs all round
    const g = hwTint(hwSnug(rad, band, d, 336, 90), '#c28a2e', (u, v) => { const s = (0.84 + 0.16 * (0.5 + 0.5 * Math.cos(-TAU * u * 84))) * (1 - 0.3 * hwG(v, 0.7, 0.012)); return s; });
    G.add(new THREE.Mesh(g, m.knit));
    // a pompom of loose yarn on top
    const R = c(3.4), pg = new THREE.SphereGeometry(R, 48, 32), P = pg.attributes.position; for (let k = 0; k < P.count; k++) { const x = P.getX(k) / R, y = P.getY(k) / R, z = P.getZ(k) / R, h = Math.sin(Math.round(x * 1e3) * 12.9898 + Math.round(y * 1e3) * 78.233 + Math.round(z * 1e3) * 37.719) * 43758.5453, s = 1 + 0.07 * Math.sin(17 * x + 3) * Math.sin(19 * y + 1) * Math.sin(23 * z) + 0.07 * (h - Math.floor(h)); P.setXYZ(k, P.getX(k) * s, P.getY(k) * s, P.getZ(k) * s); } pg.computeVertexNormals();
    const pom = new THREE.Mesh(pg, m.pom); pom.position.set(0, rad(0, 0) + d(0, 0) + R * 0.7, -c(0.6)); G.add(pom);
  } },
  fedora: { name: 'Brown felt fedora', band: [0.38, 0.27], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), rim = hwRim(rad, band, c(o.hair ? 0.8 : 0.5)), Yt = Math.max(band(0), band(PI)) + c(10);
    // the crown tapers to the top, is pinched in at both sides of the front and creased down the middle of the top
    const pinch = th => 0.2 * (hwG(hwWrap(th), 0.6, 0.3) + hwG(hwWrap(th), -0.6, 0.3)), side = (th, s) => rim(th) * (1 - 0.12 * s * s) * (1 - pinch(th) * s * s);
    G.add(new THREE.Mesh(hwRev(160, 60, (th, v) => { const yb = band(th);
      if (v < 0.7) { const s = v / 0.7; return [side(th, s), yb + (Yt - c(1) - yb) * s]; }
      const s = (v - 0.7) / 0.3, rho = 1 - s, r = side(th, 1) * rho, x = r * Math.sin(th), z = r * Math.cos(th), round = c(1) * Math.sin(Math.min(1, s / 0.3) * PI / 2), crease = c(3.4) * Math.exp(-Math.pow(x / (0.16 + 0.08 * hwSm(0.5, -0.5, z)), 2)) * (1 - Math.pow(rho, 4));
      const a = Yt - c(1) + round - crease, b = hwTopAt(rad, x, z) + c(o.hair ? 1 : 0.6), k = c(0.8); return [r, (a + b + Math.sqrt((a - b) * (a - b) + k * k)) / 2]; }), m.felt));   // the crease never reaches down to the head
    G.add(new THREE.Mesh(hwRev(160, 4, (th, v) => { const yb = band(th), s = c(3.2) * v / (Yt - c(1) - yb); return [side(th, s) + c(0.1), yb + c(3.2) * v]; }), m.feltBand));   // the ribbon
    const bow = new THREE.Mesh(new THREE.BoxGeometry(c(0.5), c(2.6), c(3)), m.feltBand), bt = PI / 2 + 0.25; bow.position.set((side(bt, 0.1) + c(0.3)) * Math.sin(bt), band(bt) + c(1.6), (side(bt, 0.1) + c(0.3)) * Math.cos(bt)); bow.rotation.y = bt; G.add(bow);   // a flat bow on the left
    G.add(new THREE.Mesh(hwBrim(rim, band, () => c(5.8), (th, t) => c(5.8) * t * (0.3 * Math.pow(Math.max(0, -Math.cos(th)), 1.5) - 0.32 * Math.pow(Math.max(0, Math.cos(th)), 1.5)) + c(0.6) * t * t * Math.pow(Math.sin(th), 2), c(0.35)), m.felt));   // snapped down in front, up behind
  } },
  sweatband: { name: 'Yellow terry sweatband', band: [0.3, 0.14], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), h = c(4.4), off = c(o.hair ? 0.75 : 0.4);
    // a strip of towelling round the brow, five centimetres deep, a little fuller in the middle of its depth, with loops all over
    const g = hwTint(gridGeo(200, 10, (u, v) => { const th = -TAU * u, ph = hwPhB(rad, t => band(t) + v * h, th), r = rad(th, ph) + off + c(0.3) * Math.sin(PI * v) + c(0.05) * Math.cos(th * 110) * Math.cos(v * 22), D = hwDir(th, ph); return [r * D[0], r * D[1], r * D[2]]; }, true), '#f2d21f', (u, v) => 0.86 + 0.14 * (0.5 + 0.5 * Math.cos(TAU * u * 110) * Math.cos(v * 22)));
    G.add(new THREE.Mesh(g, m.knit));
  } },
  hairbow: { name: 'Huge pink hair bow', build(o) {
    const { rad, c, G } = o, bowM = new THREE.MeshStandardMaterial({ color: '#ff3d94', roughness: 0.3, side: THREE.DoubleSide }), y0 = rad(0, 0.12) * Math.cos(0.12) + c(o.hair ? 1.6 : 0.6), L = c(12), W = c(9);
    // two loops standing on edge, wide at their far ends and pinched at the knot, and a knot between them
    for (const sgn of [1, -1]) G.add(new THREE.Mesh(gridGeo(32, 6, (u, v) => { const a = TAU * u, d = 0.5 * (1 - Math.cos(a)), w = lerp(c(2.4), W, Math.pow(Math.sin(PI * u), 0.55)) * (v - 0.5); return [sgn * (c(0.8) + L * d), y0 + c(1.8) + 0.22 * L * d + w, c(1.5) * Math.sin(a) - c(1.2) * d]; }), bowM));
    const kn = new THREE.Mesh(new THREE.SphereGeometry(c(1.9), 20, 14), bowM); kn.scale.set(0.8, 1.15, 0.9); kn.position.set(0, y0 + c(1.8), c(0.3)); G.add(kn);
  } },
  snapback: { name: 'Teal snapback cap, flat pink bill', band: [0.46, 0.12], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), pink = new THREE.MeshStandardMaterial({ color: '#ff3d94', roughness: 0.8, side: THREE.DoubleSide }), d = (th, v) => c(o.hair ? 0.75 : 0.45) + c(1.7) * Math.pow(Math.max(0, Math.cos(th)), 2) * Math.sin(v * PI) * (1 - 0.5 * v);   // the two front panels are stiffened and stand up high and square off the forehead
    const crown = hwTint(hwSnug(rad, band, d, 240, 60), '#16b8b0', (u, v) => { const a = ((u * 6) % 1 + 1) % 1, s = Math.min(a, 1 - a) * TAU / 6; return 1 - 0.4 * Math.exp(-Math.pow(s / 0.022, 2)) - 0.2 * hwSm(0.94, 1, v); });
    G.add(new THREE.Mesh(crown, m.navy));
    const tp = rad(0, 0) + d(0, 0), btn = new THREE.Mesh(new THREE.SphereGeometry(c(0.8), 16, 10), pink); btn.scale.set(1, 0.45, 1); btn.position.set(0, tp, 0); G.add(btn);
    // the bill: wide, long and quite flat, as it came from the shop
    const A = 1.3, pb = th => hwPhB(rad, band, th);
    G.add(new THREE.Mesh(gridGeo(80, 20, (u, a0) => { const th = lerp(-A, A, u), a = TAU * a0, t = (1 - Math.cos(a)) / 2, ph = pb(th), r = rad(th, ph) + d(th, 1) - c(0.5) * (1 - t), D = hwDir(th, ph), L = c(7.8) * Math.pow(Math.max(0, 1 - Math.pow(th / A, 2)), 0.42) + c(0.5), nx = 0.5 * Math.sin(th), nz = Math.cos(th) + 0.5, nl = Math.hypot(nx, nz);
      return [r * D[0] + nx / nl * L * t, r * D[1] + c(0.25) * (1 - t) - L * t * 0.08 - c(0.25) * Math.pow(Math.sin(th), 2) * t + c(0.18) * Math.sin(a), r * D[2] + nz / nl * L * t]; }), pink));
  } },
  bandana: { name: 'Red spotted bandana, tied round the head', band: [0.34, 0.2], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), h = c(3.6), off = c(o.hair ? 0.7 : 0.35), dot = (u, v) => { const a = u * 44, b = v * 3 + 0.5 * (Math.floor(a) & 1), fx = a - Math.floor(a) - 0.5, fy = b - Math.floor(b) - 0.5; return Math.hypot(fx, fy) < 0.2 ? 1.9 : 0.92 + 0.08 * Math.sin(v * 40 + 9 * Math.sin(u * 30)); };
    // a square of cotton folded to a strip, with creases along it, knotted at the back with its two corners hanging down
    G.add(new THREE.Mesh(hwTint(gridGeo(200, 10, (u, v) => { const th = -TAU * u, ph = hwPhB(rad, t => band(t) + v * h, th), r = rad(th, ph) + off + c(0.12) * Math.sin(PI * v) + c(0.06) * Math.sin(v * 16 + 5 * Math.sin(th * 3)), D = hwDir(th, ph); return [r * D[0], r * D[1], r * D[2]]; }, true), '#c21f2b', dot), m.knit));
    const ph = hwPhB(rad, t => band(t) + h / 2, PI), r = rad(PI, ph) + off + c(0.7), K = hwDir(PI, ph).map(x => x * r), kn = new THREE.Mesh(hwTint(new THREE.SphereGeometry(c(1.5), 16, 12), '#c21f2b', () => 0.9), m.knit); kn.scale.set(1.2, 0.9, 0.8); kn.position.set(K[0], K[1], K[2]); G.add(kn);
    for (const sgn of [1, -1]) G.add(new THREE.Mesh(hwTint(gridGeo(12, 6, (u, v) => [K[0] + sgn * (c(0.4) + c(2.6) * u) + c(0.5 + 3 * u) * (v - 0.5) * (1 - 0.9 * u * u), K[1] - c(8) * u + c(0.6) * Math.sin(3 * u) * (v - 0.5), K[2] - c(0.6) - c(1.4) * Math.sin(PI * u * 0.8)]), '#c21f2b', (u, v) => dot(u * 0.2, v) * (0.85 + 0.15 * v)), m.knit));
  } },
  headphones: { name: 'Orange foam headphones on a steel band', build(o) {
    const { rad, c, G, hq } = o, M = p => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...p }), steel = M({ color: '#c9ccd2', roughness: 0.25, metalness: 0.95, envMap: metalEnv() }), foam = M({ color: '#f07a1c', roughness: 1 }), black = M({ color: '#141416', roughness: 0.5 });
    const xe = 0.75 * hq.hW + c(o.hair ? 1.4 : 0.9), ye = -0.02, ze = -0.06 * hq.hD, lift = c(o.hair ? 2.6 : 0.7);
    // two thin steel wires over the top of the head from ear to ear, a hand's breadth apart at most, held clear of the hair
    for (const dz of [-0.9, 0.9]) { const pts = []; for (let k = -14; k <= 14; k++) { const a = k / 14 * PI * 0.5, D = [Math.sin(a), Math.cos(a), 0], th = Math.atan2(D[0], 0.0001 + ze), R = rad(k < 0 ? -PI / 2 : PI / 2, Math.abs(a)) + lift, t = Math.pow(Math.abs(k) / 14, 3); pts.push([lerp(R * D[0], Math.sign(k) * xe, t), lerp(R * D[1], ye + c(2.2), t), ze + c(dz) * (1 - 0.6 * t)]); } G.add(new THREE.Mesh(hwCord(pts, c(0.13)), steel)); }
    for (const sx of [1, -1]) { const pad = new THREE.Mesh(new THREE.SphereGeometry(c(2.7), 24, 16), foam); pad.scale.set(0.42, 1, 1); pad.position.set(sx * xe, ye, ze); G.add(pad);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(c(1.9), c(2.1), c(0.9), 24), black); cup.rotation.z = PI / 2; cup.position.set(sx * (xe + c(1.1)), ye, ze); G.add(cup);
      const yoke = new THREE.Mesh(new THREE.BoxGeometry(c(0.5), c(2.4), c(2.4)), black); yoke.position.set(sx * (xe + c(0.9)), ye + c(1.9), ze); G.add(yoke); }
  } },
  beret: { name: 'Black wool beret', band: [0.48, 0.24], build(o) {
    const { rad, c, G } = o, m = hwMats(), band = hwBand(...this.band), rim = hwRim(rad, band, c(o.hair ? 0.6 : 0.35)), Ytop = 1.04 + c(o.hair ? 2.4 : 1.8);
    // the profile from the band out to the edge and over the flat top; it is fuller and lower on the right and leans that way
    const cr = (a, b, c2, d2, t) => 0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d2) * t * t + (3 * b - a - 3 * c2 + d2) * t * t * t);
    G.add(new THREE.Mesh(hwRev(160, 64, (th, v) => { const yb = band(th), hc = Ytop - yb, sk = Math.pow(Math.max(0, -Math.sin(th)), 2);
      const Q = [[1, 0], [1, 0], [1.13, 0.12], [1.36 + 0.2 * sk, 0.42 - 0.2 * sk], [1.22 + 0.16 * sk, 0.76 - 0.12 * sk], [0.66, 0.97], [0, 1], [-0.66, 0.97]];
      const f = v * 5, i = Math.min(4, Math.floor(f)), t = f - i, mm = cr(Q[i][0], Q[i + 1][0], Q[i + 2][0], Q[i + 3][0], t), hh = cr(Q[i][1], Q[i + 1][1], Q[i + 2][1], Q[i + 3][1], t);
      return [Math.max(0, mm) * rim(th), yb + hh * hc]; }), m.beret));
    const st = new THREE.Mesh(new THREE.CylinderGeometry(c(0.2), c(0.3), c(1.4), 10), m.beret); st.position.set(0, Ytop + c(0.6), 0); G.add(st);   // the little stalk in the middle
  } },
  birdcage: { name: 'Black birdcage veil and a little felt hat', build(o) {
    const { rad, c, G } = o, NT = 120, NY = 48, T0 = -2.2, T1 = 2.2, Y0 = -0.5, Y1 = 1.0, R = new Float32Array(NT * NY);
    // the head's outline in each level slice (how far out it reaches at each bearing), and the net laid round it as a stiff
    // net stands: at each bearing as far out as the head reaches anywhere near it, so it bridges the eyes and the nose
    for (let j = 0; j < NY; j++) { const yy = lerp(Y0, Y1, j / (NY - 1)); for (let i = 0; i < NT; i++) { const th = lerp(T0, T1, i / (NT - 1)), ph = hwPhB(rad, () => yy, th); R[j * NT + i] = rad(th, ph) * Math.sin(ph); } }
    const Rat = (th, yy) => { const fi = clamp((th - T0) / (T1 - T0) * (NT - 1), 0, NT - 1), fj = clamp((yy - Y0) / (Y1 - Y0) * (NY - 1), 0, NY - 1), i = Math.min(NT - 2, Math.floor(fi)), j = Math.min(NY - 2, Math.floor(fj)), a = fi - i, b = fj - j; return lerp(lerp(R[j * NT + i], R[j * NT + i + 1], a), lerp(R[(j + 1) * NT + i], R[(j + 1) * NT + i + 1], a), b); };
    const reach = (th, yy) => { let m = 0; for (let d = -0.6; d <= 0.6001; d += 0.05) m = Math.max(m, Rat(th + d, yy) * Math.cos(d)); for (const dy of [-0.08, 0.08]) m = Math.max(m, Rat(th, yy + dy)); return m; };
    const A = 1.5, yT = s => 0.62 + 0.22 * s * s, yB = s => -0.24 + 0.32 * s * s, gl = S.glasses && S.glasses !== 'none' ? c(1) : 0;   // from the forehead to the tip of the nose, rising to the temples
    const g = gridGeo(110, 36, (u, v) => { const s = lerp(-1, 1, u), th = s * A, yy = lerp(yT(s), yB(s), v), r = reach(th, yy) + c(0.5 + (o.hair ? 0.6 : 0) * s * s) + (c(1.3) + gl) * Math.pow(Math.cos(th), 2) + c(0.7) * v; return [r * Math.sin(th), yy, r * Math.cos(th)]; });
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x2 = cv.getContext('2d'); x2.strokeStyle = '#000'; x2.lineWidth = 3.2;
    for (const [a, b, c2, d] of [[0, 0, 64, 64], [64, 0, 0, 64], [-32, 32, 32, 96], [32, -32, 96, 32], [32, 96, 96, 32], [-32, 32, 32, -32]]) { x2.beginPath(); x2.moveTo(a, b); x2.lineTo(c2, d); x2.stroke(); }   // a diamond net, one diamond to the tile
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(2 * A * 0.9 * o.hr / 1.3), Math.round(0.9 * o.hr / 1.3)); t.anisotropy = 4;
    G.add(new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#141216', map: t, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.7 })));
    // the hat: a small felt disc pinned on the left of the head, where the net is gathered, and a curled feather
    const m = hwMats(), th = 0.95, ph = 0.6, D = new THREE.Vector3(...hwDir(th, ph)), P = D.clone().multiplyScalar(rad(th, ph) + c(o.hair ? 1.1 : 0.5)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D);
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(c(3.6), c(3.9), c(1.4), 40), m.beret); hat.position.copy(P).addScaledVector(D, c(0.6)); hat.quaternion.copy(q); G.add(hat);
    const back = new THREE.Vector3(0, 0, -1).projectOnPlane(D).normalize(), side = new THREE.Vector3().crossVectors(D, back), top = P.clone().addScaledVector(D, c(1.4));
    G.add(new THREE.Mesh(gridGeo(30, 4, (u, v) => { const L = c(11), w = c(1.6) * Math.sin(PI * Math.pow(u, 0.7)) * (v - 0.5), cu = Math.sin(u * 2.2); return top.clone().addScaledVector(back, L * u - c(2)).addScaledVector(D, c(4) * cu).addScaledVector(side, w + c(1.5) * u * u).toArray(); }), m.grosgrain));
  } },
  weddingveil: { name: 'Long white wedding veil', veil: true },
  helmet: { name: 'Red full-face motorbike helmet', cover: true, hideHair: true, hideEars: true, noGlasses: true, build(o) {
    const { c, G } = o, m = hwMats(); let xm = 0, zf = 0, zb = 0; for (const P of HEAD_BASE) { xm = Math.max(xm, Math.abs(P[0])); if (P[1] > -0.8) zf = Math.max(zf, P[2]); zb = Math.min(zb, P[2]); }
    const cy = -0.08, cz = 0.1, mg = c(2.6), ax = xm + 0.1 + mg, ayT = 1.04 - cy + mg, ayB = cy + 1.35, azF = zf - cz + c(2.2), azB = cz - zb + mg, p = 2.15;
    const R = (th, ph) => { const D = hwDir(th, ph); return 1 / Math.pow(Math.pow(Math.abs(D[0]) / ax, p) + Math.pow(Math.abs(D[1]) / (D[1] > 0 ? ayT : ayB), p) + Math.pow(Math.abs(D[2]) / (D[2] > 0 ? azF : azB), p), 1 / p); };
    const cut = th => lerp(-0.6, -1.14, Math.pow((1 + Math.cos(th)) / 2, 1.4)), NU = 180, pc = [];   // the lower edge: under the chin in front, at the nape behind
    for (let i = 0; i <= NU; i++) { const th = -TAU * i / NU; let lo = 0.02, hi = PI * 0.99; for (let k = 0; k < 28; k++) { const mid = (lo + hi) / 2; if (cy + R(th, mid) * Math.cos(mid) > cut(th)) lo = mid; else hi = mid; } pc.push((lo + hi) / 2); }
    const at = (u, v, out) => { const th = -TAU * u, ph = v * pc[Math.round(u * NU)], r = R(th, ph) + out, D = hwDir(th, ph); return [r * D[0], cy + r * D[1], cz + r * D[2]]; };
    const port = (u, v) => { const P = at(u, v, 0), th = hwWrap(-TAU * u); return Math.pow(Math.pow(th / 1.02, 6) + Math.pow((P[1] - 0.04) / 0.38, 6), 1 / 6); };   // the opening for the eyes, which the visor closes
    G.add(new THREE.Mesh(hwAlpha(hwGrid(NU, 96, (u, v) => at(u, v, 0), (u, v) => port(u, v) > 0.85, true), (u, v) => 12 * (port(u, v) - 0.985)), m.shell));
    G.add(new THREE.Mesh(hwAlpha(hwGrid(NU, 96, (u, v) => at(u, v, c(0.18)), (u, v) => port(u, v) < 1.12, true), (u, v) => 12 * (1 - port(u, v))), m.visor));
    const edge = []; for (let i = 0; i < NU; i += 2) edge.push(at(i / NU, 0.995, -c(0.2))); G.add(new THREE.Mesh(hwCord(edge, c(0.55), true), m.rubber));   // a rubber edge round the bottom
    for (const sx of [1, -1]) { const th = sx * 1.12, u = (((-th / TAU) % 1) + 1) % 1, P = at(u, 0.38 / 1, c(0.1)), pv = new THREE.Mesh(new THREE.CylinderGeometry(c(1.5), c(1.5), c(0.5), 24), m.rubber); pv.position.set(P[0], 0.12, P[2]); pv.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(Math.sin(th), 0, Math.cos(th))); G.add(pv); }   // the visor's pivots
  } },
  smilemask: { name: 'White grinning mask with moustache', cover: true, under: 0.6, build(o) {
    const { c, G, rad } = o, face = hwFace(), tent = hwTent(face, 0.06, 0.8), W = 0.74;
    const yT = x => 0.8 - 0.55 * Math.pow(x / W, 2), yB = x => -1.24 + 1.08 * Math.pow(Math.abs(x / W), 1.25);   // the outline: a high brow, the cheeks, and the chin drawn down to the point of the beard
    const z = (x, y) => { const yy = Math.max(y, -0.98), z0 = tent(x, yy) + c(0.4) + 0.05 * hwG(Math.abs(x), 0.33, 0.14) * hwG(y, -0.2, 0.16); return y < -0.98 ? z0 - 0.15 * (-0.98 - y) : z0; };
    const g = gridGeo(96, 120, (u, v) => { const x = lerp(-W, W, u) * 0.999, y = lerp(yB(x), yT(x), v); return [x, y, z(x, y)]; });
    const U = g.attributes.uv, P = g.attributes.position; for (let k = 0; k < U.count; k++) U.setXY(k, (P.getX(k) - HW_MASK_BOX[0]) / (HW_MASK_BOX[1] - HW_MASK_BOX[0]), (P.getY(k) - HW_MASK_BOX[2]) / (HW_MASK_BOX[3] - HW_MASK_BOX[2]));
    G.add(new THREE.Mesh(g, hwMaskTex()));
    // the elastic round the back of the head
    const yb = 0.36, xe = W * Math.sqrt((0.8 - yb) / 0.55) * 0.97, pts = [[xe, yb, z(xe, yb) - c(0.1)]]; for (let k = 0; k <= 40; k++) { const th = lerp(1.15, TAU - 1.15, k / 40), pb = hwPhB(rad, () => yb, th), r = rad(th, pb) + c(o.hair ? 0.5 : 0.2), D = hwDir(th, pb); pts.push([r * D[0], r * D[1], r * D[2]]); }
    pts.push([-xe, yb, z(-xe, yb) - c(0.1)]); G.add(new THREE.Mesh(hwCord(pts, c(0.15)), hwMats().band));
  } },
  surgical: { name: 'Blue surgical face mask', cover: true, under: 0.9, build(o) {
    const { c, G, hq } = o, m = hwMats(), face = hwFace(), W = 0.66;
    // over the bridge of the nose to under the chin; with eyes in the head, lower, under the lower lids
    const yT = o.eyes ? x => -0.1 + 0.07 * Math.pow(Math.cos(x / W * PI / 2), 4) : x => 0.03 + 0.07 * Math.cos(x / W * PI / 2), yB = x => -1.0 + 0.24 * Math.pow(x / W, 2);
    const fold = v => { const f = (v * 3.2 + 0.4) % 1; return v > 0.18 && v < 0.84 ? f : 0; };   // three pleats, folded down
    // The cloth is taut: straight across from cheek to cheek over the nose and lips, and from the nose down to the chin. Its
    // height is the face's upper envelope taken along each row of the mask's own grid, then along each column, then smoothed.
    const NU = 110, NV = 90, Z = new Float32Array((NU + 1) * (NV + 1)), X = (i, j) => lerp(-W, W, i / NU), Y = (i, j) => { const x = X(i); return lerp(yB(x), yT(x), j / NV); };
    for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) Z[j * (NU + 1) + i] = face(X(i, j), Y(i, j)) + 0.01;
    const hull = (n, at, ht, set) => { const h = []; for (let k = 0; k <= n; k++) { while (h.length > 1) { const a = h[h.length - 2], b = h[h.length - 1]; if ((at(b) - at(a)) * (ht(k) - ht(a)) - (ht(b) - ht(a)) * (at(k) - at(a)) >= 0) h.pop(); else break; } h.push(k); }
      for (let q = 0; q < h.length - 1; q++) { const a = h[q], b = h[q + 1]; for (let k = a; k <= b; k++) set(k, lerp(ht(a), ht(b), (at(k) - at(a)) / ((at(b) - at(a)) || 1))); } };   // the upper concave envelope, as a taut thread lies over bumps
    for (let j = 0; j <= NV; j++) { const r = [], ht = []; for (let i = 0; i <= NU; i++) ht.push(Z[j * (NU + 1) + i]); hull(NU, i => X(i, j), i => ht[i], (i, v) => { Z[j * (NU + 1) + i] = v; }); }
    for (let i = 0; i <= NU; i++) { const ht = []; for (let j = 0; j <= NV; j++) ht.push(Z[j * (NU + 1) + i]); hull(NV, j => Y(i, j), j => ht[j], (j, v) => { Z[j * (NU + 1) + i] = v; }); }
    for (let pass = 0; pass < 4; pass++) { const t = Z.slice(); for (let j = 1; j < NV; j++) for (let i = 1; i < NU; i++) { const k = j * (NU + 1) + i; Z[k] = Math.max(t[k], (t[k - 1] + t[k + 1] + t[k - NU - 1] + t[k + NU + 1] + 4 * t[k]) / 8); } }
    const zAt = (u, v) => Z[Math.round(v * NV) * (NU + 1) + Math.round(u * NU)];
    const g = gridGeo(NU, NV, (u, v) => { const x = lerp(-W, W, u), y = lerp(yB(x), yT(x), v); return [x, y, zAt(u, v) + c(0.35) + c(0.35) * fold(v) * (1 - 0.6 * hwG(x, 0, 0.3))]; });
    hwTint(g, '#8fc2e3', (u, v) => { const e = u < 0.025 || u > 0.975 || v < 0.035 || v > 0.965 ? 1.06 : 1, s = e * (1 - 0.16 * hwSm(0.75, 1, fold(v))); return s; });   // darker in the folds, the bound edges paler
    G.add(new THREE.Mesh(g, m.surgical));
    // the ear loops, from the corners round behind the ears
    for (const sx of [1, -1]) { const xe = sx * (0.75 * hq.hW + 0.04), ze = -0.08 * hq.hD, uu = sx > 0 ? 1 : 0, top = [sx * W * 0.99, yT(W) - 0.01, zAt(uu, 0.99) + c(0.3)], bot = [sx * W * 0.99, yB(W) + 0.02, zAt(uu, 0.02) + c(0.3)];
      G.add(new THREE.Mesh(hwCord([top, [xe + sx * 0.02, 0.12, ze + 0.12], [xe + sx * 0.01, 0.2, ze - 0.02], [xe - sx * 0.02, 0.08, ze - 0.17], [xe - sx * 0.03, -0.2, ze - 0.12], [xe, -0.34, ze + 0.02], bot], c(0.13)), m.elastic)); }
  } },
  balaclava: { name: 'Black knitted balaclava', cover: true, hideHair: true, hideEars: true, under: 0.5, build(o) {
    const { c, G, hq, neck } = o, m = hwMats(), Pg = HEAD_GEO.attributes.position, Ng = HEAD_GEO.attributes.normal, n = Pg.count, NU = 200, W = NU + 1;
    const pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [], ex = 0.75 * hq.hW, ez = -0.08 * hq.hD;
    for (let k = 0; k < n; k++) { const B = HEAD_BASE[k] || [0, 0, 0], ear = 0.045 * Math.exp(-(Math.pow(Math.abs(B[0]) - ex, 2) + Math.pow(B[1] + 0.06, 2) / 1.6 + Math.pow(B[2] - ez, 2)) / 0.012), off = c(0.4) + ear;   // over the ears, a soft bump each side
      pos[3 * k] = Pg.getX(k) + Ng.getX(k) * off; pos[3 * k + 1] = Pg.getY(k) + Ng.getY(k) * off; pos[3 * k + 2] = Pg.getZ(k) + Ng.getZ(k) * off; uv[2 * k] = (k % W) / NU; uv[2 * k + 1] = Math.floor(k / W) / 240; }
    const slot = B => B[2] > 0 ? Math.pow(Math.pow(Math.abs(B[0]) / 0.5, 4) + Math.pow((B[1] - 0.12) / 0.15, 4), 1 / 4) : 9, col = new Float32Array(n * 4).fill(1);   // one opening across both eyes
    for (let k = 0; k < n; k++) col[4 * k + 3] = clamp(0.5 + 14 * (slot(HEAD_BASE[k] || [0, 0, 0]) - 1), 0, 1);
    for (let j = 0; j < 240; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, cc = a + W, d = cc + 1; idx.push(a, b, d, a, d, cc); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals(); G.add(new THREE.Mesh(g, m.balaclavaCut));
    // down the neck, flaring a little at the bottom
    const nr = neck.nod * PI / 180, na = [0, Math.cos(nr), Math.sin(nr)], e2 = [0, na[2], -na[1]], h0 = (-0.4 - neck.p[1]) / na[1], L = c(7) + 0.35, R0 = neck.r / (0.84 * 0.95) * 1.06 + c(0.5);   // the neck's own radius: the one given is narrowed for the head's skirt
    G.add(new THREE.Mesh(gridGeo(64, 12, (u, v) => { const ph = -TAU * u, h = h0 - L * v, r = R0 * (1 + 0.16 * v * v), cx = Math.sin(ph), cz = Math.cos(ph); return [r * cx, neck.p[1] + na[1] * h + r * cz * e2[1], neck.p[2] + na[2] * h + r * cz * e2[2]]; }, true), m.balaclava));
  } },
};
// Builds the headwear `id` for a head of half-height hr whose middle is at hy; returns the group to add to the head, and
// what it needs of the hair and ears.
function buildHeadwear(id, o) {
  const it = HEADWEAR[id]; if (!it || !it.build || !HEAD_BASE) return null;
  const G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(o.hr);
  const rad = hwRad(); it.build.call(it, { ...o, G, rad, c: cm => cm / o.hr });
  const band = it.band ? hwBand(...it.band) : null;
  return { G, hideHair: !!it.hideHair, hideEars: !!it.hideEars, hat: band ? { band: (x, z) => band(Math.atan2(x, z)), rad } : null };
}
// The wedding veil hangs from a comb on the crown down the back, over the head, the hair and the body: so it is built in the
// figure's own frame, once they are. At each height and bearing round the body it lies as far out as anything above it
// reaches (it falls straight from the back of the head and flares a little), plus a soft fold. o: { head, locks, vt, y, turn }
function buildVeil(o) {
  const pts = [], inv = new THREE.Matrix4(), v = new THREE.Vector3(); o.head.parent.updateMatrixWorld(true); inv.copy(o.head.parent.matrixWorld).invert();
  const take = mesh => { const P = mesh.geometry.attributes.position, M = new THREE.Matrix4().multiplyMatrices(inv, mesh.matrixWorld); for (let k = 0; k < P.count; k += 2) { v.fromBufferAttribute(P, k).applyMatrix4(M); pts.push(v.x, v.y, v.z); } };
  o.head.traverse(m => { if (!m.isMesh || !m.visible) return; for (let p = m; p; p = p.parent) if (p.userData.bone) return; take(m); });
  if (o.locks) take(o.locks);
  let yTop = -1e9; for (let k = 1; k < pts.length; k += 3) yTop = Math.max(yTop, pts[k]);
  const yBot = o.y.hip - 4, NB = 96, NY = Math.ceil(yTop - yBot) + 2, env = new Float32Array(NB * NY), bin = th => Math.min(NB - 1, Math.floor((th + PI) / TAU * NB));
  const put = (x, yy, z) => { const j = Math.round(yy - yBot); if (j < 0 || j >= NY) return; const k = j * NB + bin(Math.atan2(x, z)), r = Math.hypot(x, z); if (r > env[k]) env[k] = r; };
  for (let k = 0; k < pts.length; k += 3) put(pts[k], pts[k + 1], pts[k + 2]);
  for (let yy = yBot; yy <= o.y.neck + 6; yy += 0.5) for (let i = 0; i < 160; i++) { const P = o.vt(-PI + TAU * i / 160, yy); put(P[0], yy, P[2]); }
  for (let j = NY - 2; j >= 0; j--) for (let i = 0; i < NB; i++) env[j * NB + i] = Math.max(env[j * NB + i], env[(j + 1) * NB + i] + 0.05);   // falls, never tucks in
  for (let pass = 0; pass < 3; pass++) { const t = env.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NB; i++) env[j * NB + i] = Math.max(t[j * NB + i], (t[j * NB + (i + NB - 1) % NB] + 2 * t[j * NB + i] + t[j * NB + (i + 1) % NB]) / 4); }
  const at = (th, yy) => { const fj = clamp(yy - yBot, 0, NY - 1), j = Math.min(NY - 2, Math.floor(fj)), b = fj - j, f = ((th + PI) / TAU * NB - 0.5 + NB) % NB, i0 = Math.floor(f) % NB, i1 = (i0 + 1) % NB, a = f - Math.floor(f);
    return lerp(lerp(env[j * NB + i0], env[j * NB + i1], a), lerp(env[(j + 1) * NB + i0], env[(j + 1) * NB + i1], a), b); };
  const yC = yTop - 3, turn = o.turn * PI / 180, G = new THREE.Group();
  const g = gridGeo(90, 140, (u, s) => { const yy = lerp(yC, yBot, s), w = lerp(0.8, 2.5, Math.pow(s, 0.3)), th = PI + turn * Math.pow(1 - s, 2) + (u - 0.5) * w, r = at(hwWrap(th), yy) + 0.4 + 1.6 * s + 1.1 * s * Math.sin(u * TAU * 6 + 1.3) * Math.sin(PI * u); return [r * Math.sin(th), yy, r * Math.cos(th)]; });
  G.add(new THREE.Mesh(g, new THREE.MeshPhysicalMaterial({ color: '#fbf8f2', transparent: true, opacity: 0.36, roughness: 0.85, sheen: 0.8, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide, depthWrite: false })));
  // the comb: a row of small pearls along the top
  const pm = jwMats('veil').pearl; for (let k = 0; k < 9; k++) { const u = 0.1 + 0.8 * k / 8, th = PI + turn + (u - 0.5) * 0.7, r = at(hwWrap(th), yC) + 0.5; G.add(jwBall(pm, 0.32, new THREE.Vector3(r * Math.sin(th), yC + 0.1, r * Math.cos(th)))); }
  return G;
}
// -------- glasses
// Worn on the face, with or without a hat; under the full-face helmet they are left off. The front is drawn in a gently
// wrapped plane in front of the eyes, far enough out to clear the brow and cheeks of the face as the Head sliders leave it;
// each lens is an outline round its middle (x outwards from the nose, y up). The arms run back from the hinges, clear of
// the head, to the tops of the ears and bend down behind them.
let _glMats = null;
function glMats() {
  if (_glMats) return _glMats;
  const M = o => { const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, ...o }); m.userData.shared = true; return m; };
  const tort = (() => { const W = 128, cv = document.createElement('canvas'); cv.width = cv.height = W; const c = cv.getContext('2d'); c.fillStyle = '#6b3a14'; c.fillRect(0, 0, W, W);
    let sd = 7; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let k = 0; k < 90; k++) { const x = r() * W, y = r() * W, s = 4 + r() * 14; c.fillStyle = r() < 0.55 ? 'rgba(30,14,6,0.8)' : 'rgba(196,128,52,0.75)'; for (const dx of [-W, 0, W]) for (const dy of [-W, 0, W]) { c.beginPath(); c.ellipse(x + dx, y + dy, s, s * 0.6, r() * PI, 0, TAU); c.fill(); } }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 1); return t; })();   // tortoiseshell: dark and amber patches, wrapping round
  return (_glMats = {
    gold: M({ color: '#d0aa52', roughness: 0.22, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.2 }),
    black: M({ color: '#0d0d0f', roughness: 0.18, envMap: metalEnv(), envMapIntensity: 0.9 }),
    red: M({ color: '#b3121d', roughness: 0.2, envMap: metalEnv(), envMapIntensity: 0.8 }),
    tortoise: M({ map: tort, roughness: 0.2, envMap: metalEnv(), envMapIntensity: 0.7 }),
    pad: M({ color: '#e8eef0', roughness: 0.1, transparent: true, opacity: 0.6 }),
    green: M({ color: '#26362b', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.88, envMap: metalEnv(), envMapIntensity: 1.6 }),
    smoke: M({ color: '#0f1012', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.92, envMap: metalEnv(), envMapIntensity: 1.6 }),
    brown: M({ color: '#2e1a12', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.86, envMap: metalEnv(), envMapIntensity: 1.6 }),
    mirror: M({ color: '#d7dbe2', roughness: 0.03, metalness: 1, envMap: metalEnv(), envMapIntensity: 2 }),
    redlens: M({ color: '#ff2a1a', roughness: 0.1, emissive: '#ff1a0a', emissiveIntensity: 0.9, transparent: true, opacity: 0.92 }),
    neonpink: M({ color: '#ff2f92', roughness: 0.25, envMap: metalEnv(), envMapIntensity: 0.6 }), white: M({ color: '#f4f4f1', roughness: 0.3, envMap: metalEnv(), envMapIntensity: 0.5 }),
    rose: M({ color: '#f29ab4', roughness: 0.03, transparent: true, opacity: 0.32, envMap: metalEnv(), envMapIntensity: 1.4, depthWrite: false }),
    clear: M({ color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.1, envMap: metalEnv(), envMapIntensity: 1.4, depthWrite: false }),
  });
}
const glSuper = (a, b, p) => f => { const c = Math.cos(f), s = Math.sin(f); return [a * Math.sign(c) * Math.pow(Math.abs(c), 2 / p), b * Math.sign(s) * Math.pow(Math.abs(s), 2 / p)]; };
// Each pair: its name; the lens outline (lens(f): a point of it at angle f, x outwards), how far out the lens middle is from
// the nose (cx, as a share of the eyes' spacing) and how high (cy); the rim's thickness in cm and its material, an optional
// thicker top bar along the brow (brow: [from, to] angles), the lens material, whether it has a second bar across the top
// (aviators) and nose pads (metal frames), and the arms' material and thickness.
const GLASSES = {
  none: { name: 'None' },
  aviators: { name: 'Gold aviator sunglasses', sun: true, cx: 0.31, cy: 0.04, rim: 0.07, frame: 'gold', lens: 'green', pads: true, topBar: true, arm: 0.07,
    shape: f => { const s = Math.sin(f), c = Math.cos(f); return [0.25 * c - 0.07 * Math.max(0, -s) * Math.max(0, -c), s > 0 ? 0.17 * Math.pow(s, 0.75) : -0.25 * Math.pow(-s, 0.9)]; } },   // a teardrop: a straight top, the bottom drawn down towards the nose
  squaresun: { name: 'Black square sunglasses', sun: true, cx: 0.3, cy: 0.07, rim: 0.28, frame: 'black', lens: 'smoke', arm: 0.2,
    shape: f => { const [x, y] = glSuper(0.25, 0.19, 4)(f); return [x * (1 + 0.1 * Math.sin(f)), y]; } },   // a little wider at the top than at the bottom
  cateye: { name: 'Red cat-eye sunglasses', sun: true, cx: 0.3, cy: 0.07, rim: 0.24, frame: 'red', lens: 'brown', arm: 0.18,
    shape: f => { const [x, y] = glSuper(0.24, 0.16, 2.4)(f), up = Math.pow(Math.max(0, Math.cos(f)), 2) * Math.pow(Math.max(0, Math.sin(f)), 0.6); return [x + 0.07 * up, y + 0.15 * up]; } },   // the outer top corner swept up into a point
  roundwire: { name: 'Round gold wire glasses', cx: 0.29, cy: 0.07, rim: 0.06, frame: 'gold', lens: 'clear', pads: true, arm: 0.06, shape: f => [0.2 * Math.cos(f), 0.2 * Math.sin(f)] },
  rectblack: { name: 'Black rectangular glasses', cx: 0.29, cy: 0.07, rim: 0.22, frame: 'black', lens: 'clear', arm: 0.17, shape: glSuper(0.25, 0.15, 5) },
  mirrorshades: { name: 'Mirrored wraparound shades', sun: true, cx: 0.3, cy: 0.06, rim: 0.2, frame: 'black', lens: 'mirror', arm: 0.2, shape: f => { const [x, y] = glSuper(0.29, 0.13, 6)(f); return [x, y * (1 - 0.25 * Math.max(0, -Math.cos(f)))]; } },   // long narrow lenses that all but meet over the nose, lower towards it
  redvisor: { name: 'Slit glasses with glowing red lenses', sun: true, cx: 0.3, cy: 0.06, rim: 0.34, frame: 'black', lens: 'redlens', arm: 0.24, shape: glSuper(0.29, 0.045, 8) },   // two thin lit slots in a black frame
  neonshades: { name: 'Neon pink sunglasses, thick trapezoid frame', sun: true, cx: 0.3, cy: 0.07, rim: 0.34, frame: 'neonpink', lens: 'smoke', arm: 0.24, shape: f => { const [x, y] = glSuper(0.25, 0.185, 4.5)(f), up = Math.max(0, Math.sin(f)); return [x * (1 + 0.17 * up) + 0.03 * up * Math.max(0, Math.cos(f)), y]; } },   // wider along the brow than below, the outer top corners standing out
  shutters: { name: 'White shutter shades', sun: true, cx: 0.3, cy: 0.06, rim: 0.32, frame: 'white', slats: 5, arm: 0.24, shape: glSuper(0.27, 0.17, 5) },   // bars across where the lenses would be
  oversized: { name: 'Oversized tortoiseshell glasses, rose-tinted', cx: 0.32, cy: 0.02, rim: 0.2, frame: 'tortoise', lens: 'rose', arm: 0.16, shape: f => { const [x, y] = glSuper(0.3, 0.27, 2.7)(f); return [x, y - 0.03 * Math.max(0, -Math.sin(f)) * Math.max(0, Math.cos(f))]; } },   // lenses from above the brow to the cheekbone
  patch: { name: 'Black eye patch', build({ G, c, hq, face, rad, o }) {
    const ex = 0.3 * hq.hEyeD + 0.02, ey = 0.06, tent = hwTent(face, 0.07, 0.7), lift = c(0.3 + (o.under || 0)), mat = new THREE.MeshStandardMaterial({ color: '#0e0d0f', roughness: 0.5, side: THREE.DoubleSide });
    const xy = (a, k) => [ex + k * 0.2 * Math.cos(a) * (1 + 0.1 * Math.cos(a)), ey + k * (Math.sin(a) > 0 ? 0.15 : 0.17) * Math.sin(a)], zz = (x, y, k) => tent(x, y) + lift + c(0.35) * (1 - k * k);
    G.add(new THREE.Mesh(gridGeo(64, 8, (u, v) => { const [x, y] = xy(TAU * u, v); return [x, y, zz(x, y, v)]; }, true), mat));   // a little domed, over the eye
    const ring = []; for (let i = 0; i < 64; i++) { const [x, y] = xy(TAU * i / 64, 1); ring.push([x, y, zz(x, y, 1)]); } G.add(new THREE.Mesh(hwCord(ring, c(0.12), true), mat));
    // the strap: from the patch's inner top corner up across the forehead, round the back of the head above the ears, and
    // back to its outer edge
    const [ix, iy] = xy(0.62 * PI, 1), [ox, oy] = xy(0, 1), off = c(o.hair ? 0.9 : 0.25), ti = Math.atan2(ix, 0.8), to = Math.atan2(ox, 0.5) - TAU;
    const key = [[ti, iy], [-0.5, 0.42], [-PI / 2, 0.5], [-PI, 0.42], [-1.5 * PI, 0.3], [to, oy]], hAt = th => { for (let k = 0; k < key.length - 1; k++) { const [a, ya] = key[k], [b, yb] = key[k + 1]; if (th <= a && th >= b) { const t = (a - th) / (a - b); return lerp(ya, yb, t * t * (3 - 2 * t)); } } return oy; };
    const pts = [[ix, iy, zz(ix, iy, 1)]]; for (let k = 1; k < 60; k++) { const th = lerp(ti, to, k / 60), yy = hAt(th), ph = hwPhB(rad, () => yy, th), r = rad(th, ph) + off, Dd = hwDir(th, ph); pts.push([r * Dd[0], r * Dd[1], r * Dd[2]]); } pts.push([ox, oy, zz(ox, oy, 1)]);
    G.add(new THREE.Mesh(hwCord(pts, c(0.18)), mat));
  } },
  monocle: { name: 'Gold monocle on a chain', build({ G, c, hq, face, rad, m }) {
    const ex = -(0.3 * hq.hEyeD + 0.02), ey = 0.06, R = 0.17; let z0 = 0;
    for (let i = 0; i < 32; i++) for (const k of [0, 0.5, 1, 1.15]) { const a = TAU * i / 32; z0 = Math.max(z0, face(ex + k * R * Math.cos(a), ey + k * R * Math.sin(a))); }
    z0 += c(0.25);
    G.add(new THREE.Mesh(gridGeo(48, 4, (u, v) => { const a = TAU * u; return [ex + v * R * Math.cos(a), ey + v * R * Math.sin(a), z0 + c(0.1) * (1 - v * v)]; }, true), m.clear));
    const ring = []; for (let i = 0; i < 64; i++) { const a = TAU * i / 64; ring.push([ex + R * Math.cos(a), ey + R * Math.sin(a), z0]); } G.add(new THREE.Mesh(hwCord(ring, c(0.16), true), m.gold));
    // a fine chain from a loop on its outer edge, hanging in a curve down the cheek and up to the top of the ear, hooked behind it
    const lp = [ex - R - c(0.3), ey, z0], loop = new THREE.Mesh(new THREE.TorusGeometry(c(0.25), c(0.06), 8, 16), m.gold); loop.position.set(...lp); G.add(loop);
    const ear = [-(0.75 * hq.hW + 0.03), 0.17, -0.08 * hq.hD], pts = [];
    for (let k = 0; k <= 40; k++) { const t = k / 40, P = new THREE.Vector3(lerp(lp[0], ear[0], Math.pow(t, 0.7)), lerp(lp[1], ear[1], t) - 0.75 * Math.sin(PI * t) * (1 - 0.3 * t), lerp(lp[2], ear[2], t * t)), l = P.length(), Rh = rad(Math.atan2(P.x, P.z), Math.acos(clamp(P.y / l, -1, 1))) + c(0.35); if (l < Rh) P.multiplyScalar(Rh / l); pts.push(P.toArray()); }
    pts.push([ear[0] + 0.01, ear[1] - 0.06, ear[2] - 0.1]); G.add(new THREE.Mesh(hwCord(pts, c(0.05)), m.gold));
  } },
  browline: { name: 'Tortoiseshell browline glasses', cx: 0.29, cy: 0.07, rim: 0.06, frame: 'gold', lens: 'clear', pads: true, arm: 0.17, armMat: 'tortoise', brow: [0.15, PI - 0.25], browMat: 'tortoise',
    shape: f => { const [x, y] = glSuper(0.24, 0.18, 3)(f); return [x, Math.sin(f) > 0 ? y * 0.8 : y]; } },   // a heavy top along the brows over thin gold rims
};
function buildGlasses(id, o) {
  const it = GLASSES[id]; if (!it || !(it.shape || it.build) || !HEAD_BASE) return null;
  const { hr, hq } = o, c = cm => cm / hr, m = glMats(), face = hwFace(), rad = hwRad(), G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(hr);
  if (it.build) { it.build({ G, c, hq, face, rad, m, o }); return { G }; }   // an eye patch, a monocle
  const cx = it.cx * hq.hEyeD + 0.02, cy = it.cy, wrap = x => 0.26 * Math.pow(x / 0.6, 2), rimR = c(it.rim / 2 + 0.03);
  const at = (sx, f, k = 1) => { const [ox, oy] = it.shape(f); return [sx * (cx + k * ox), cy + k * oy]; };
  // how far forward the front stands: clear of the face everywhere behind the lenses, and of the nose under the bridge
  let z0 = 0; for (let i = 0; i < 48; i++) for (const k of [0, 0.35, 0.7, 1]) { const [x, y] = at(1, TAU * i / 48, k); z0 = Math.max(z0, face(x, y) + wrap(x) + c(0.45 + (o.under || 0))); }   // over a mask, out by its thickness
  const by = cy + 0.75 * it.shape(PI / 2)[1], zf = x => z0 - wrap(x), zb = Math.max(zf(0), face(0, by - 0.02) + c(0.5));
  const P3 = (x, y, dz = 0) => [x, y, zf(x) + dz];
  for (const sx of [1, -1]) {
    // the lens, bulging a little, and the rim round it
if (it.slats) { const P = []; for (let i = 0; i <= 96; i++) P.push(at(sx, TAU * i / 96)); const ys = P.map(q => q[1]), y0 = Math.min(...ys), y1 = Math.max(...ys);   // shutter shades: bars from rim to rim and no lens
      for (let k = 0; k < it.slats; k++) { const yy = lerp(y0, y1, (k + 0.5) / it.slats), xs = []; for (let i = 0; i < 96; i++) { const A = P[i], B = P[i + 1]; if ((A[1] - yy) * (B[1] - yy) <= 0 && A[1] !== B[1]) xs.push(lerp(A[0], B[0], (yy - A[1]) / (B[1] - A[1]))); } if (xs.length < 2) continue; const xa = Math.min(...xs), xb = Math.max(...xs), bar = []; for (let i = 0; i <= 6; i++) { const x = lerp(xa, xb, i / 6); bar.push(P3(x, yy, c(0.05))); } const sl = new THREE.Mesh(hwCord(bar, c(0.2)), m[it.frame]); G.add(sl); } }
    else     G.add(new THREE.Mesh(gridGeo(64, 6, (u, v) => { const [x, y] = at(sx, sx * TAU * u, v); return [x, y, zf(x) + c(0.15) * (1 - v * v)]; }, true), m[it.lens]));
    const ring = []; for (let i = 0; i < 64; i++) { const [x, y] = at(sx, TAU * i / 64); ring.push(P3(x, y, c(0.05))); }
    G.add(new THREE.Mesh(hwCord(ring, rimR, true), m[it.frame]));
    if (it.brow) { const br = []; for (let i = 0; i <= 24; i++) { const f = lerp(it.brow[0], it.brow[1], i / 24), [x, y] = at(sx, f); br.push(P3(x, y + c(0.12), c(0.1))); } G.add(new THREE.Mesh(hwCord(br, c(0.26)), m[it.browMat])); }
    if (it.pads) { const [x, y] = at(sx, PI + 0.5); const pd = new THREE.Mesh(new THREE.SphereGeometry(c(0.45), 12, 8), m.pad); pd.scale.set(0.35, 1, 0.6); const px = sx * Math.max(0.07, Math.abs(x) - 0.02); pd.position.set(px, y + 0.02, Math.max(face(px, y + 0.02) + c(0.2), zf(px) - c(0.6))); G.add(pd); }
    // the arm: from the hinge at the outer top of the lens back along the side of the head, over the ear and down behind it
    const [hx, hy] = at(sx, 0.35), xe = sx * (0.75 * hq.hW + 0.02 + c(o.under || 0)), ze = -0.08 * hq.hD, yE = 0.16, pts = [[hx + sx * rimR, hy, zf(hx)]];
    for (let k = 1; k <= 8; k++) { const t = k / 8, P = new THREE.Vector3(lerp(hx, xe, t), lerp(hy, yE, t), lerp(zf(hx), ze, t)), l = P.length(), R = rad(Math.atan2(P.x, P.z), Math.acos(clamp(P.y / l, -1, 1))) + c(0.6 + (o.under || 0)); if (l < R) P.multiplyScalar(R / l); pts.push([P.x, P.y, P.z]); }
    pts.push([xe - sx * 0.01, yE - 0.06, ze - 0.12], [xe - sx * 0.025, yE - 0.2, ze - 0.15]);
    const arm = new THREE.Mesh(hwCord(pts, c(it.arm)), m[it.armMat || it.frame]); arm.scale.set(1, it.arm > 0.1 ? 1 : 1, 1); G.add(arm);
    if (it.arm > 0.1) { const hb = new THREE.Mesh(new THREE.BoxGeometry(c(0.5), c(it.rim + 0.25), c(1.2)), m[it.armMat || it.frame]); hb.position.set(hx + sx * rimR, hy, zf(hx) - c(0.5)); G.add(hb); }   // the hinge block of a heavy frame
  }
  // the bridge over the nose, and on aviators a straight bar across the top
  const [bx] = at(1, PI - 0.25); G.add(new THREE.Mesh(hwCord([[bx, by, zf(bx)], [0, by + 0.02, zb], [-bx, by, zf(bx)]], it.rim > 0.15 ? c(it.rim / 2) : c(0.06)), m[it.frame]));
  if (it.topBar) { const [tx, ty] = at(1, PI / 2 + 0.6), [ox] = at(1, 0.6); G.add(new THREE.Mesh(hwCord([[ox, ty, zf(ox)], [tx, ty + 0.005, zf(tx)], [0, ty + 0.01, zb + c(0.1)], [-tx, ty + 0.005, zf(tx)], [-ox, ty, zf(ox)]], c(0.06)), m[it.frame])); }
  return { G };
}
