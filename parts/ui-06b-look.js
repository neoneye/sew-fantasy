// -------- the other garments of the look (ui-07d-look.js): drawn as worn, beside the chosen garment
// Each is drawn by the very code that draws the chosen garment (buildPieces: its cloth, trims, fur, the liners at the
// shoulder, its stitching), run with the page's garment swapped for it (asGarment), into a group of its own. It is
// only ever worn: once drawn, its pieces are put on the figure and stay there, so nothing of it moves from frame to
// frame. It is drawn again only when what it depends on changes: the figure, the pose, or its own record.
// sideGarments: { slot, key, garment, marker, objs, trimObjs, opLines, group, ms } for each garment worn but the chosen one.
let sideGarments = [], lookHidden = 0;   // lookHidden: while the document's pictures are taken (bare)
// The page's garment, and everything drawn of it that buildPieces and the code it calls read or write, swapped for the
// side garment's while fn runs; the stage as the Finished page, where a garment is all sewn and worn.
function asGarment(side, rec, fn) {
  const keep = { garment, marker, objs, trimObjs, opLines, cloth, lineMats: lineMats.slice(), g: S.garment, fit: S.fit, fabric: S.fabric, over: S.over, thread: S.thread, stage: S.stage, op: S.op, opT: S.opT, sel: S.sel };
  garment = side.garment; marker = side.marker; objs = side.objs; trimObjs = side.trimObjs; opLines = side.opLines; cloth = side.group; lineMats.length = 0;
  S.garment = rec.garment; S.fit = rec.fit; S.fabric = rec.fabric; S.over = rec.over; S.thread = rec.thread; S.stage = 7; S.op = 0; S.opT = 0; S.sel = null;
  try { return fn(); } finally {
    side.objs = objs; side.trimObjs = trimObjs; side.opLines = opLines;
    ({ garment, marker, objs, trimObjs, opLines, cloth } = keep); lineMats.length = 0; lineMats.push(...keep.lineMats);
    S.garment = keep.g; S.fit = keep.fit; S.fabric = keep.fabric; S.over = keep.over; S.thread = keep.thread; S.stage = keep.stage; S.op = keep.op; S.opT = keep.opT; S.sel = keep.sel;
  }
}
// Shown where the figure is shown dressed: not on Customize, Sew or Export, where only the chosen garment is, nor in the
// document's pictures; on Studio only if the figure is shown dressed there.
const lookShown = () => !lookHidden && ![5, 6, 8].includes(S.stage) && (S.stage > 1 || S.dress);
function showLook() { for (const s of sideGarments) s.group.visible = lookShown() && !s.held; }
// What a garment as worn depends on: the garment, its fit and the figure, and what is done to it after (boots, a hood up).
const wornKey = (id, fit) => SF.garmentKey(id, body, fit) + '|' + [S.shoe, S.headTurn || 0, S.headNod || 0].join(',');   // boots and the head's turn: in the layering key, so the garments are drawn again
const sideKey = rec => wornKey(rec.garment, rec.fit) + '|' + JSON.stringify([rec.fabric, rec.over, rec.thread]);

// ---- layering: each garment lies clear of those worn under it
// Worn from the inside out (SF.lookWorn), each garment is moved out wherever it would lie inside the ones under it, to
// LAYER_GAP outside them; where it is already outside it stays where it is, so a loose garment is not moved at all. Only
// how it is worn changes, never its flat pieces. The outside of what is under it is taken as wearEnv takes the outside of
// the figure for a belt: round the body's upright axis, at each height the convex hull of the points there (a cloth
// laid over another bridges its hollows), and for a sleeve the same round its own arm, along it. A piece goes with the
// arm if most of it is near the arm (a sleeve), else with the body; a sleeve is laid clear of the sleeves under it.
const LAYER_GAP = 0.3, LAYER_HANG = 0.25, LAYER_RISE = 1, ENV_NB = 144;
// rings of points: rows[j] a list of [x, z] in that row's plane; R[j][i] how far out the hull of rows j-1..j+1 is at bearing i
// (the points are close enough in height for each row to have a whole ring: layerEnv fills in between a piece's rows)
function hullRings(rows) {
  const n = rows.length, R = [];
  for (let j = 0; j < n; j++) {
    const P = []; for (let jj = Math.max(0, j - 1); jj <= Math.min(n - 1, j + 1); jj++) for (const q of rows[jj]) P.push(q);
    const out = new Float32Array(ENV_NB); R.push(out); if (P.length < 3) continue;
    P.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], hi = [];
    for (const q of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop(); hi.push(q); }
    const H = lo.slice(0, -1).concat(hi.slice(0, -1));
    for (let i = 0; i < ENV_NB; i++) { const a = TAU * i / ENV_NB, dx = Math.sin(a), dz = Math.cos(a); let best = 0;
      for (let k = 0; k < H.length; k++) { const A = H[k], B = H[(k + 1) % H.length], ex = B[0] - A[0], ez = B[1] - A[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue;
        const t = (A[0] * ez - A[1] * ex) / den, u = (A[0] * dz - A[1] * dx) / den; if (u >= -1e-6 && u <= 1 + 1e-6 && t > best) best = t; }
      out[i] = best; }
  }
  // A row with nothing in it between two that have (a garment's points lie in rows a few cm apart) is taken as between them,
  // so the garment over it is not left in bands, moved out at some heights and not between.
  const has = R.map(out => out.some(v => v > 0));
  for (let j = 0, last = -1; j < n; j++) { if (!has[j]) continue;
    if (last >= 0 && j - last > 1 && j - last <= 24) for (let m = last + 1; m < j; m++) { const f = (m - last) / (j - last); for (let i = 0; i < ENV_NB; i++) R[m][i] = lerp(R[last][i], R[j][i], f); }
    last = j; }
  return R;
}
// Rings evened out over ±4 bearings (10°) and ±2 rows, never coming in: the largest near each place, then their mean, so
// that the outer garment lies smoothly over the pleats of a skirt or the ridge of a hem instead of showing them through.
function smoothRings(R) {
  const n = R.length, B = 4, V = 2, pass = (get, len, k) => { const m = new Float32Array(len), a = new Float32Array(len);
    for (let i = 0; i < len; i++) { let v = 0; for (let d = -k; d <= k; d++) v = Math.max(v, get(i + d)); m[i] = v; }
    for (let i = 0; i < len; i++) { let v = 0, c = 0; for (let d = -k; d <= k; d++) { const x = i + d; if (x < 0 || x >= len) continue; v += m[x]; c++; } a[i] = v / c; } return a; };
  for (let j = 0; j < n; j++) { const r = R[j]; R[j] = pass(i => r[((i % ENV_NB) + ENV_NB) % ENV_NB], ENV_NB, B); }
  for (let i = 0; i < ENV_NB; i++) { const col = pass(j => j < 0 || j >= n ? 0 : R[j][i], n, V); for (let j = 0; j < n; j++) R[j][i] = Math.max(R[j][i], col[j]); }
}
// how far out the rings are at bearing a (0 towards +z of the plane, turning towards +x) and row position v (fractional)
function ringR(R, a, v) {
  if (!R.length || v < 0 || v > R.length - 1) return 0;
  const u = ((a / TAU) % 1 + 1) % 1 * ENV_NB, i0 = Math.floor(u) % ENV_NB, i1 = (i0 + 1) % ENV_NB, fu = u - Math.floor(u), j0 = Math.min(R.length - 2, Math.floor(v)), fv = v - j0;
  if (R.length < 2) return lerp(R[0][i0], R[0][i1], fu);
  return lerp(lerp(R[j0][i0], R[j0][i1], fu), lerp(R[j0 + 1][i0], R[j0 + 1][i1], fu), fv);
}
// The arms as a chain of frames, and where a point lies about them: its arm (1 the left, -1 the right, 0 neither), how far
// along it (t), and its offset across the arm in the frame's own u and w, and along it.
function armChain(b) {
  const ch = {}; for (const sgn of [1, -1]) { const F = []; for (let t = -2; t <= b.armLen; t += 0.5) F.push([t, b.armFrame(sgn, t)]); ch[sgn] = F; F.flat = Float64Array.from(F.flatMap(([, f]) => [...f.c, ...f.d])); F.reach = F.map(([t]) => b.armR(clamp(t, 0, b.armLen))); }
  return ch;
}
// wide: for a point already known to be of a sleeve on that arm (sgn), which may stand well out from it (a puffed sleeve)
// and reach up over the shoulder.
function aboutArm(b, ch, P, only = 0, wide = false) {
  let best = null;
  for (let s = only || 1, last = only || -1; ; s = last) { const L = ch[s], A = L.flat;
    for (let i = wide ? 0 : 4, q = 6 * i; i < L.length; i++, q += 6) { const d0 = P[0] - A[q], d1 = P[1] - A[q + 1], d2 = P[2] - A[q + 2], along = d0 * A[q + 3] + d1 * A[q + 4] + d2 * A[q + 5];
      if (along > 0.5 || along < -0.5) continue; const [t, F] = L[i], x = d0 * F.u[0] + d1 * F.u[1] + d2 * F.u[2], z = d0 * F.w[0] + d1 * F.w[1] + d2 * F.w[2], r = Math.hypot(x, z);
      if (r < L.reach[i] + (wide ? 14 : 4) && (!best || r < best.r)) best = { sgn: s, t, x, z, r, along, F }; }
    if (s === last) break; }
  return best;
}
// which pieces of a garment go with an arm: a sleeve, a sleeve cap or cuff, the dropped part of a batwing (by name, as a
// puffed sleeve stands well out from the arm), or any other with most of its points near one
const SLEEVE_ID = /^(tee)?(sleeve|cap|cuff|drop|under)[A-Z]?$/i;
function sleevePieces(b, ch, g) {
  const m = new Map(); for (const p of g.pieces) { const P = p.pos, named = SLEEVE_ID.test(p.id); let n = 0, k1 = 0, total = 0;
    for (let k = 0; k < P.length; k += 3 * 7) { total++; const a = aboutArm(b, ch, [P[k], P[k + 1], P[k + 2]], 0, named); if (a) { n++; k1 += a.sgn; } }
    m.set(p.id, (named ? n > 0 : n > total / 2) ? (k1 > 0 ? 1 : -1) : 0); }
  return m;
}
// the outside of the garments gs as worn now: round the body, and round each arm; a furry cloth with its fur
function layerEnv(b, ch, gs) {
  const y0 = -5, dy = 0.5, rowsT = Array.from({ length: Math.ceil((b.y.top + 10 - y0) / dy) }, () => []), armRows = { 1: Array.from({ length: Math.ceil((b.armLen + 2) / 0.5) + 1 }, () => []), [-1]: Array.from({ length: Math.ceil((b.armLen + 2) / 0.5) + 1 }, () => []) };
  // A point, with what is between it and the next one down the piece's grid at least every 0.4 cm, so that every row has
  // a whole ring: round the body by its height, round an arm by how far along it (from the arm's own coordinates of both).
  const addT = (x, y, z, fur) => { const j = Math.round((y - y0) / dy), r = Math.hypot(x, z), f = r > 1e-3 ? (r + fur) / r : 1; if (j >= 0 && j < rowsT.length) rowsT[j].push([x * f, z * f]); };
  const addA = (sgn, t, x, z, fur) => { const j = Math.round((t + 2) / 0.5), r = Math.hypot(x, z), f = r > 1e-3 ? (r + fur) / r : 1; if (j >= 0 && j < armRows[sgn].length) armRows[sgn][j].push([x * f, z * f]); };
  for (const { g, arms, rec } of gs) for (const p of g.pieces) { const P = p.pos, sgn = arms.get(p.id), W = p.nu + 1, N = P.length / 3, fur = p.spec.kind === 'zip' ? 0 : ((SF.CLOTHS[SF.pieceFab(p, rec.fabric, rec.over).cloth] || {}).fur || {}).len || 0;
    if (!sgn) { for (let k = 0; k < N; k++) { const x = P[3 * k], y = P[3 * k + 1], z = P[3 * k + 2]; addT(x, y, z, fur); if (k + W >= N) continue;
      const x1 = P[3 * (k + W)], y1 = P[3 * (k + W) + 1], z1 = P[3 * (k + W) + 2], n = Math.ceil(Math.hypot(x1 - x, y1 - y, z1 - z) / 0.4);
      for (let i = 1; i < n; i++) addT(lerp(x, x1, i / n), lerp(y, y1, i / n), lerp(z, z1, i / n), fur); } continue; }
    const A = []; for (let k = 0; k < N; k++) A.push(aboutArm(b, ch, [P[3 * k], P[3 * k + 1], P[3 * k + 2]], sgn, true));
    for (let k = 0; k < N; k++) { const a = A[k]; if (!a) continue; addA(sgn, a.t, a.x, a.z, fur); const c = k + W < N && A[k + W]; if (!c) continue;
      const n = Math.ceil(Math.abs(c.t - a.t) / 0.4); for (let i = 1; i < n; i++) addA(sgn, lerp(a.t, c.t, i / n), lerp(a.x, c.x, i / n), lerp(a.z, c.z, i / n), fur); } }
  // Over what is under it a garment hangs: below a wide part (a flared skirt's hem, a thick sweater's, the hem of the
  // dress under a coat) it falls in no faster than LAYER_HANG cm for each cm down, instead of following the figure back in;
  // above a ridge it rises to the cloth above no steeper than LAYER_RISE cm a cm, and past the top of what is under it
  // (a top over the waistband of trousers) comes in as slowly as below a hem.
  const torso = hullRings(rowsT), full = torso.map(R => R.some(v => v > 0)), jHi = full.lastIndexOf(true);
  for (let j = torso.length - 2; j >= 0; j--) for (let i = 0; i < ENV_NB; i++) torso[j][i] = Math.max(torso[j][i], torso[j + 1][i] - LAYER_HANG * dy);
  for (let j = 1; j < torso.length; j++) { const k = (j > jHi ? LAYER_HANG : LAYER_RISE) * dy; for (let i = 0; i < ENV_NB; i++) torso[j][i] = Math.max(torso[j][i], torso[j - 1][i] - k); }
  smoothRings(torso);
  return { y0, dy, torso, arms: { 1: hullRings(armRows[1]), [-1]: hullRings(armRows[-1]) } };
}
// The garments under it as points with the way the cloth faces there, in cells of 2 cm: for the shoulders, where neither the
// body's axis nor the arm's says which way is out.
const LAYER_CELL = 1.7, cellKey = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
function facing(b, p, sgn, ch) {   /* each point's normal, turned to face away from the figure */
  const P = p.pos, W = p.nu + 1, N = P.length / 3, out = new Float32Array(P.length), at = (k, i) => P[3 * k + i], yA = b.y.armpit;
  for (let k = 0; k < N; k++) {
    const c = k % W, l = c > 0 ? k - 1 : k, r = c < W - 1 && k + 1 < N ? k + 1 : k, d = k >= W ? k - W : k, u = k + W < N ? k + W : k;
    const ax = at(r, 0) - at(l, 0), ay = at(r, 1) - at(l, 1), az = at(r, 2) - at(l, 2), bx = at(u, 0) - at(d, 0), by = at(u, 1) - at(d, 1), bz = at(u, 2) - at(d, 2);
    let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx, ox = at(k, 0), oy = Math.max(0, at(k, 1) - yA) * 1.5, oz = at(k, 2);
    if (sgn) { const a = aboutArm(b, ch, [at(k, 0), at(k, 1), at(k, 2)], sgn, true); if (a) { const F = a.F; ox = F.u[0] * a.x + F.w[0] * a.z; oy = F.u[1] * a.x + F.w[1] * a.z; oz = F.u[2] * a.x + F.w[2] * a.z; } }
    let n = Math.hypot(x, y, z); if (n < 1e-6) { x = ox; y = oy; z = oz; n = Math.hypot(x, y, z) || 1; }
    if (x * ox + y * oy + z * oz < 0) n = -n;
    out[3 * k] = x / n; out[3 * k + 1] = y / n; out[3 * k + 2] = z / n; }
  return out;
}
// Move the garment g out of what is under it, as one cloth. Its points are gathered into small patches, whichever pieces they
// are of; each patch has how far it must come out, and which way. The push is then spread like a skin drawn over those needs:
// evened out between neighbouring patches again and again, never less than what each needs, and dying away where nothing is
// under it. So the garment keeps its own shape, only wider; a sleeve stays in its armhole, and a pocket on its front.
function layerOut(b, ch, g, arms, env, under) {
  const cells = new Map(), C = [], cs = LAYER_CELL, yA = b.y.armpit, faces = g.pieces.map(p => facing(b, p, arms.get(p.id), ch));
  for (const [m, p] of g.pieces.entries()) { const P = p.pos, sgn = arms.get(p.id), F = faces[m];
    for (let k = 0; k < P.length; k += 3) { const key = cellKey(Math.floor(P[k] / cs), Math.floor(P[k + 1] / cs), Math.floor(P[k + 2] / cs)); let L = cells.get(key), c = null; if (!L) cells.set(key, L = []);
      for (const e of L) if ((e.n[0] * F[k] + e.n[1] * F[k + 1] + e.n[2] * F[k + 2]) > 0.3 * Math.hypot(...e.n)) { c = e; break; }
      if (!c) { c = { p: [0, 0, 0], n: [0, 0, 0], m: 0, sgn: 0, in: 0, d: [0, 0, 0], need: 0, dir: null, nb: null }; L.push(c); C.push(c); }
      for (let i = 0; i < 3; i++) { c.p[i] += P[k + i]; c.n[i] += F[k + i]; } c.m++; c.sgn += sgn; } }
  for (const c of C) { const l = Math.hypot(...c.n) || 1; for (let i = 0; i < 3; i++) { c.p[i] /= c.m; c.n[i] /= l; } c.sgn = Math.abs(c.sgn) > c.m / 2 ? Math.sign(c.sgn) : 0; }
  const near = (P, n, r, fn) => { const x = Math.floor(P[0] / cs), y = Math.floor(P[1] / cs), z = Math.floor(P[2] / cs); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { const L = cells.get(cellKey(x + i, y + j, z + k)); if (L) for (const c of L) if (!n || c.n[0] * n[0] + c.n[1] * n[1] + c.n[2] * n[2] > 0.1) fn(c); } };
  for (const c of C) { c.nb = []; near(c.p, c.n, 1, e => { if (e !== c) c.nb.push(e, 1 / (0.5 + (e.p[0] - c.p[0]) ** 2 + (e.p[1] - c.p[1]) ** 2 + (e.p[2] - c.p[2]) ** 2)); }); }
  // the points under it, by cell
  const U = new Map(); for (const e of under) for (const p of e.g.pieces) { const P = p.pos, F = facing(b, p, e.arms.get(p.id), ch), fur = p.spec.kind === 'zip' ? 0 : ((SF.CLOTHS[SF.pieceFab(p, e.rec.fabric, e.rec.over).cloth] || {}).fur || {}).len || 0;
    for (let k = 0; k < P.length; k += 3) { if (P[k + 1] < yA - 12) continue; const key = cellKey(Math.floor(P[k] / 2), Math.floor(P[k + 1] / 2), Math.floor(P[k + 2] / 2)); let L = U.get(key); if (!L) U.set(key, L = []); L.push(P[k], P[k + 1], P[k + 2], F[k], F[k + 1], F[k + 2], fur); } }
  for (const c of C) { const [px, py, pz] = c.p; let need = 0, dir = null;
    if (c.sgn) { const a = aboutArm(b, ch, c.p, c.sgn, true); if (a && a.r > 1e-3 && a.t > 3) { const rin = ringR(env.arms[c.sgn], Math.atan2(a.x, a.z), (a.t + 2) / 0.5); if (rin > 0) { need = rin + LAYER_GAP - a.r; const F = a.F; dir = [0, 1, 2].map(i => (F.u[i] * a.x + F.w[i] * a.z) / a.r); } } }
    else if (py < yA) { const r = Math.hypot(px, pz), rin = r > 1e-3 ? ringR(env.torso, Math.atan2(px, pz), (py - env.y0) / env.dy) : 0; if (rin > 0) { need = rin + LAYER_GAP - r; dir = [px / r, 0, pz / r]; } }
    if (py > yA - 10) { let best = 2.2, own = 0, od = null; const x = Math.floor(px / 2), y = Math.floor(py / 2), z = Math.floor(pz / 2);
      for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) { const L = U.get(cellKey(x + i, y + j, z + k)); if (!L) continue;
        for (let q = 0; q < L.length; q += 7) { const nx = L[q + 3], ny = L[q + 4], nz = L[q + 5]; if (nx * c.n[0] + ny * c.n[1] + nz * c.n[2] < 0.35) continue; const dx = px - L[q], dy = py - L[q + 1], dz = pz - L[q + 2], h = dx * nx + dy * ny + dz * nz; if (h < -5 || h > 3) continue;
          const t = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - h * h)) + 0.15 * Math.abs(h); const w = L[q + 6] + 2 * LAYER_GAP - h; if (t < 1.4 ? best >= 1.4 || w > own : t < best) { best = Math.min(t, best); own = w; od = [nx, ny, nz]; } } }   /* of all that lie right under it the one that stands out most: a placket or a pocket on top of a front */
      if (od && own > need) { need = own; dir = od; } }
    if (dir && need > 0) { c.need = need; c.dir = dir; for (let i = 0; i < 3; i++) c.d[i] = dir[i] * need; } }
  if (!C.some(c => c.need > 0)) return;
  const hold = 0.02; for (let it = 0; it < 90; it++) for (let q = 0; q < C.length; q++) { const c = C[it & 1 ? C.length - 1 - q : q], nb = c.nb; let w = 0, x = 0, y = 0, z = 0;
    for (let i = 0; i < nb.length; i += 2) { const e = nb[i].d, k = nb[i + 1]; w += k; x += e[0] * k; y += e[1] * k; z += e[2] * k; }
    if (w) { const f = 1 / (w * (1 + hold)); c.d[0] = x * f; c.d[1] = y * f; c.d[2] = z * f; }
    if (c.dir) { const D = c.dir, s = c.need - (c.d[0] * D[0] + c.d[1] * D[1] + c.d[2] * D[2]); if (s > 0) for (let i = 0; i < 3; i++) c.d[i] += D[i] * s; } }
  const move = (P, k, n) => { let w = 0, x = 0, y = 0, z = 0; const Q = [P[k], P[k + 1], P[k + 2]]; near(Q, n, 1, c => { const r = ((c.p[0] - Q[0]) ** 2 + (c.p[1] - Q[1]) ** 2 + (c.p[2] - Q[2]) ** 2) / (cs * cs * 2.6); if (r >= 1) return; const f = (1 - r) * (1 - r); w += f; x += c.d[0] * f; y += c.d[1] * f; z += c.d[2] * f; }); if (w > 1e-6) { P[k] += x / w; P[k + 1] += y / w; P[k + 2] += z / w; } };
  for (const [m, p] of g.pieces.entries()) { const F = faces[m], P = p.pos, n = [0, 0, 0]; for (let k = 0; k < P.length; k += 3) { n[0] = F[k]; n[1] = F[k + 1]; n[2] = F[k + 2]; move(P, k, n); } }
  for (const t of g.trims) { const P = t.pos.slice(); move(P, 0, null); t.pos = P; }
}
// Each garment's pieces and trims as drafted, before boots, a hood up or layering change how it is worn: kept with it, and
// put back before each time it is laid out (lookLayer).
function keepWorn(g) { if (!g.pos0) { g.pos0 = g.pieces.map(p => Float32Array.from(p.pos)); g.trim0 = g.trims.map(t => t.pos.slice()); } }
function resetWorn(g) { g.pieces.forEach((p, i) => p.pos.set(g.pos0[i])); g.trims.forEach((t, i) => { t.pos = g.trim0[i].slice(); }); }
// The other garments of the look made ready, drafted again where their key changed: before the figure is built, which
// takes its legs, hood and sleeves from whichever garment of the look has them (lookLegsOf, lookPieces).
function lookReady() {
  if (!S.look || !garment || !lookShown()) return;   // hidden (Customize, Sew, Export, the document's pictures): no work for them, until shown again
  lookSync(); const want = SF.lookWorn(S.look).filter(([slot]) => slot !== S.look.chosen);
  for (const s of sideGarments) if (!want.some(([slot, r]) => slot === s.slot && s.garment && r.garment === s.garment.id)) dropSide(s);
  sideGarments = sideGarments.filter(s => !s.dropped);
  for (const [slot, rec] of want) {
    let s = sideGarments.find(x => x.slot === slot);
    const key = sideKey(rec); if (s && s.key === key) { s.held = false; continue; }
    if (grab.on && s && s.ms > 150) { s.held = true; needLook = true; continue; }
    if (!s) { s = { slot, key: null, drawn: null, garment: null, marker: null, objs: [], trimObjs: [], opLines: [], group: new THREE.Group(), ms: 0 }; turnG.add(s.group); sideGarments.push(s); }
    const t0 = performance.now(), g = SF.buildGarment(rec.garment, body, rec.fit);
    s.garment = g; s.marker = SF.makeMarker(g.pieces); s.key = key; s.held = false; s.rec = rec; keepWorn(g);
    s.ms = performance.now() - t0;
  }
}
// Lay out the look, after the figure is built: each garment as drafted, into the boots and with its hood turned with the
// head (tuckIn, headUp), then laid clear of the ones under it. The chosen garment lies so only where the look is shown;
// on Customize, Sew and Export, and in the document's pictures, it is its own. Returns whether the chosen garment's worn
// pieces have changed since they were last laid out.
let laid = [];   // what the look was last laid out from: nothing is done again for the very same garments on the same figure
function lookLayer() {
  if (!garment) return false;
  keepWorn(garment); const chosenWas = garment.layerKey;
  if (!S.look || !lookShown()) { resetWorn(garment); tuckIn(); headUp(); garment.layerKey = 'own'; garment.layered = false; laid = []; return chosenWas !== undefined && chosenWas !== 'own'; }   // the chosen garment on its own; the others left as they were laid out
  lookSync();
  const worn = SF.lookWorn(S.look).map(([slot, rec]) => slot === S.look.chosen ? { slot, g: garment, rec, key: wornKey(S.garment, S.fit) } : (s => s && s.garment && { slot, g: s.garment, rec: s.rec, key: s.key, side: s })(sideGarments.find(x => x.slot === slot))).filter(Boolean);
  const shown = lookShown(), ch = worn.length > 1 ? armChain(body) : null, under = [];
  let keys = figSig + ';', chosenNow = '';
  const from = [body, shown, figSig, S.look.chosen, bootTuck[1], bootTuck[-1], ...worn.flatMap(e => [e.g, e.key])]; if (from.length === laid.length && from.every((v, i) => v === laid[i])) return false; laid = from;
  for (const e of worn) {
    resetWorn(e.g); if (e.side) asGarment(e.side, e.rec, () => { tuckIn(); headUp(); }); else { tuckIn(); headUp(); }
    e.arms = ch ? sleevePieces(body, ch, e.g) : null;
    if (under.length && (e.side || shown)) layerOut(body, ch, e.g, e.arms, layerEnv(body, ch, under), under);
    keys += e.key + ';';
    if (e.side) e.side.drawKey = keys; else chosenNow = shown ? keys : 'own';
    under.push(e);
  }
  garment.layerKey = chosenNow; garment.layered = shown;
  return chosenWas !== undefined && chosenWas !== chosenNow;
}
// What of the look the figure is built with: the garment the legs, the hood and the sleeves come from. Built again when
// it changes (a pair of trousers put on as the other garment, the look shown or no longer).
let figSig = '';
const lookSig = () => { const L = lookLegsOf(); return [L ? L.g.id : '', lookPieces().filter(p => /^(hood|sleeve[LR]$)/i.test(p.id)).map(p => p.id).join(',')].join('|') + (lookShown() ? '' : '|own') + '|' + sideGarments.filter(x => lookShown() && x.garment).map(x => x.garment.id).join(','); };
// The garments of the look as the figure shows them: the chosen one, and the others where the look is shown.
function lookGarments() {
  if (!garment || S.dress === false) return [];
  return [garment, ...(lookShown() ? sideGarments.filter(x => x.garment && !x.dropped).map(x => x.garment) : [])];
}
function lookPieces() { return lookGarments().flatMap(g => g.pieces); }
// The garment of the look that covers the legs (trousers, tights, a jumpsuit), and its cloth: what the figure's feet,
// stockings, stirrups and boots are made for.
function lookLegsOf() {
  const g = lookGarments().find(x => x.legs); if (!g) return null;
  if (g === garment) return { g, fab: id => fabOf(id) };
  const x = sideGarments.find(y => y.garment === g); return { g, fab: id => SF.pieceFab(g.byId[id], x.rec.fabric, x.rec.over) };
}
// A piece by its id in the first garment of the look that has it.
function lookPiece(id) { for (const g of lookGarments()) if (g.byId[id]) return g.byId[id]; return null; }
// The figure built again if what it takes from the look has changed; then the look laid out again.
function refigure() { if (lookSig() === figSig) return false; buildFigure(); return true; }
// Draw the other garments whose pieces as laid out have changed since they were last drawn.
function buildLook() {
  if (!S.look || lookHeld) { needLook = false; return; }   // held: drawn again with the chosen garment, once it is drafted
  const shown = lookShown(); lookReady(); const fig = refigure();
  let again = lookLayer() || fig; if (again) drawPieces();
  for (const s of sideGarments) { if (!shown || s.held || s.drawn === s.drawKey) continue;
    asGarment(s, s.rec, () => {
      buildPieces();
      for (const o of objs) { if (o.decor) { tableG.remove(o.decor); retire(o.decor); o.decor = null; } o.f = o.w = o.tf = o.tw = 1; o.dirty = true; }   // never on the table
      for (const o of trimObjs) { o.f = o.w = o.tf = o.tw = 1; o.dirty = true; }
      movePieces(0); showStitches();
    });
    s.drawn = s.drawKey; again = true; }
  if (again) rewear();   // the belt and scarf over the garments as they now lie
  needLook = shown && sideGarments.some(s => s.held); showLook();
}
// On a page where the look is shown, or no longer: the chosen garment laid clear of the rest of the look, or its own.
function relayLook() {
  if (garment && garment.pos0 && S.look && Object.keys(S.look.slots).length > 1 && (garment.layered !== lookShown() || lookSig() !== figSig)) { needLook = true; buildLook(); }
  showLook();
}
// While the chosen garment is left off (drafted by the workers, or too slow to follow a drag), the rest of the look is
// left off too: it was laid out for the figure as it was.
let lookHeld = false;
function holdLook() { lookHeld = true; for (const s of sideGarments) s.held = true; showLook(); }
function dropSide(s) { for (const o of s.objs) if (o.worn) pendingDispose.push(o.worn); retire(s.group); turnG.remove(s.group); s.dropped = true; }
