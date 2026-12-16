// -------- Hair from 1850 to 1920. Women's hair then was long but seldom worn down: it was parted, smoothed or waved over the
// head and pinned up, in a chignon low at the nape, a knot high on the crown, coils over the ears; and at the end of it
// cut short in a bob. Men wore it short, parted and oiled. These cuts are drawn as the short cuts are (shortHair in
// ui-03-figure.js): the hair on the head is the scalp pushed out by its thickness, which each cut sets point by point. What is
// pinned up or hangs apart from the rest (a bun, a coil, a ringlet) is a rope of hair of its own, its strands running along
// it, given by the cut's extra(k, X), with X from shortCtx. The cuts of 1920 to 1950 are in ui-03c-hair-1920.js, those of
// 1950 to 1980 in ui-03d-hair-1950.js.

const oldDir = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
// a parting from the hairline to the crown, at x = xp: the hair is thinner along it (thickness times this), and a fine line of scalp shows
const oldPartZone = P => shortSm(-0.35, 0.05, P[2]) * shortSm(0.25, 0.5, P[1]);
const oldParting = (P, k, xp) => lerp(1, 0.35 + 0.65 * shortSm(0, k.c(0.7), Math.abs(P[0] - xp)), oldPartZone(P));
const oldPartLine = (P, k, xp) => 0.6 * (1 - shortSm(k.c(0.02), k.c(0.09), Math.abs(P[0] - xp))) * oldPartZone(P);
// combed down from a parting at xp: across the strands, how far back; along them, the angle down from the parting
const oldPartFlow = (P, xp) => [P[2], Math.atan2(Math.abs(P[0] - xp), P[1])];
// combed to a bun at B (a direction from the middle of the head): strands run on great circles into it, counted round it
function oldBunFlow(P, B) {
  const r = [0, 1, 0], d = r[0] * B[0] + r[1] * B[1] + r[2] * B[2]; let e1 = [r[0] - d * B[0], r[1] - d * B[1], r[2] - d * B[2]]; if (Math.hypot(...e1) < 0.1) e1 = [1, 0, 0];
  const l1 = Math.hypot(...e1); e1 = e1.map(v => v / l1); const e2 = [B[1] * e1[2] - B[2] * e1[1], B[2] * e1[0] - B[0] * e1[2], B[0] * e1[1] - B[1] * e1[0]], l = Math.hypot(...P) || 1;
  return [Math.atan2(P[0] * e2[0] + P[1] * e2[1] + P[2] * e2[2], P[0] * e1[0] + P[1] * e1[1] + P[2] * e1[2]) * 0.9, Math.acos(clamp((P[0] * B[0] + P[1] * B[1] + P[2] * B[2]) / l, -1, 1))];
}
// down from a parting in front and over the sides, into the bun behind
const oldFlow = (P, xp, B) => { const a = oldPartFlow(P, xp), b = oldBunFlow(P, B); return [a[0], a[1], b[0], b[1], shortSm(-0.1, -0.55, P[2])]; };
// the side hair of the 1850s to the 1910s: looped down over the ear and back to the bun, a soft roll at each side
const oldSide = P => { const a = Math.atan2(Math.abs(P[0]), P[2]); return shortG(P[1], -0.02, 0.26) * shortSm(0.75, 1.1, a) * shortSm(2.3, 1.7, a); };
const oldEars = (P, k, cm = 2.2) => k.c(cm) * shortSm(2.4, 1.0, k.earD(P));   // the hair passed over the ears clears them

// A rope of hair through the points pts (head space), radius rad[i] there: its strands run along it, twisted round it by
// twist (turns per unit of length), or with o.around round it, as in a roll of hair. In the hair's colours, as the rest of it.
function shortRope(pts, rad, H, k, o = {}) {
  const N = pts.length, M = o.M || 14, W = M + 1, pos = new Float32Array(N * W * 3), col = new Float32Array(N * W * 4), flow = new Float32Array(N * W * 4), look = new Float32Array(N * W * 4), idx = [];
  const c1 = new THREE.Color(H.c1), c2 = new THREE.Color(H.c2), tmp = new THREE.Color();
  const tg = i => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], v = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  let T = tg(0), nn = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], s = 0;
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };
  let Bn = unit(cross(T, nn)), Nn = cross(Bn, T);
  for (let i = 0; i < N; i++) {
    if (i) { s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]); const T2 = tg(i); Bn = unit(cross(T2, Nn)); Nn = cross(Bn, T2); T = T2; }   // carried along without turning
    for (let j = 0; j <= M; j++) {
      const th = TAU * j / M, q = i * W + j, r = rad[i], cs = Math.cos(th), sn = Math.sin(th);
      for (let a = 0; a < 3; a++) pos[3 * q + a] = pts[i][a] + r * (cs * Nn[a] + sn * Bn[a]);
      const across = th * Math.max(r, k.c(0.6)) + (o.twist || 0) * s * TAU * Math.max(r, k.c(0.6));
      const fa = o.around ? s : across, fb = o.around ? th * Math.max(r, k.c(0.6)) : s; flow[4 * q] = fa; flow[4 * q + 1] = fb; flow[4 * q + 2] = fa; flow[4 * q + 3] = fb;
      look[4 * q] = 0; look[4 * q + 1] = o.coil || 0; look[4 * q + 2] = o.rough ?? 0.45; look[4 * q + 3] = 0;
      tmp.copy(H.mix === 'split' && pts[i][0] > k.xp ? c2 : c1);
      if (H.mix === 'streaks') tmp.lerp(c2, 0.7 * shortSm(0.62, 0.8, shortNoise(across * 26, s * 0.6, 0.3)));
      if (H.mix === 'tips') tmp.lerp(c2, shortSm(0.3, 1, i / (N - 1)));
      tmp.multiplyScalar(0.84 + 0.14 * shortNoise(pos[3 * q] * 6, pos[3 * q + 1] * 6, pos[3 * q + 2] * 6));
      col[4 * q] = tmp.r; col[4 * q + 1] = tmp.g; col[4 * q + 2] = tmp.b; col[4 * q + 3] = 1;
    }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < M; j++) { const a = i * W + j, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, d, a, d, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4));
  g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 4)); g.setAttribute('aLook', new THREE.BufferAttribute(look, 4)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// What a cut's extra pieces are placed by. surf(d): the outside of the hair in the direction d from the middle of the head,
// and which way it faces there. bun(d, R, o): a rope wound flat on itself into a round bun of radius R on the hair there
// (o.turns, o.flat: wider across than high, o.dome: how high it stands). ringlet(d, L, rad, pitch): a curl hanging from
// there under gravity, L long, kept off the neck and shoulders. roll(dirs, R): a roll of hair of radius R lying on the hair
// along the directions dirs. hemRoll(R, aMin): the ends of hanging hair turned under in a roll, round from the side at the
// bearing aMin (from the front) behind the head to the other side; with f.out flipped up and out instead.
function shortCtx(H, o, k, pos, DIR, C) {
  const base = HEAD_BASE, n = base.length, hat = o.hat;
  const surf = d => {
    let best = -1, bq = 0; for (let q = 0; q < n; q++) { const P = base[q], l = Math.hypot(P[0], P[1], P[2]) || 1, cs = (P[0] * d[0] + P[1] * d[1] + P[2] * d[2]) / l; if (cs > best) { best = cs; bq = q; } }
    return { p: [pos[3 * bq], pos[3 * bq + 1], pos[3 * bq + 2]], n: [DIR[3 * bq], DIR[3 * bq + 1], DIR[3 * bq + 2]] };
  };
  const qi = o.quat.clone().invert(), Uv = new THREE.Vector3(0, 1, 0).applyQuaternion(qi), down = [-Uv.x, -Uv.y, -Uv.z], V = new THREE.Vector3(), rad = hwRad();
  const toFig = X => V.set(X[0] * o.hr, X[1] * o.hr + o.hy, X[2] * o.hr + 0.5).multiplyScalar(o.hs).applyQuaternion(o.quat).add(o.pos);
  const toHead = p => { V.copy(p).sub(o.pos).divideScalar(o.hs).applyQuaternion(qi); return [V.x / o.hr, (V.y - o.hy) / o.hr, (V.z - 0.5) / o.hr]; };
  const keepOff = (X, r0) => {   // off the head, then the neck, the shoulders and the back
    const r = Math.hypot(...X), R = rad(Math.atan2(X[0], X[2]), Math.acos(clamp(X[1] / (r || 1), -1, 1))) + r0; if (r < R) X = X.map(v => v * R / (r || 1));
    const p = toFig(X); if (p.y < o.yTop) { const rr = Math.hypot(p.x, p.z), Rb = o.bodyAt(Math.atan2(p.x, p.z), p.y) + 0.8 + r0 * o.hr; if (rr < Rb) { const s = Rb / Math.max(rr, 1e-3); p.x *= s; p.z *= s; X = toHead(p); } }
    return X;
  };
  const underHat = pts => hat && pts.some(P => P[1] > hat.band(P[0], P[2]) - 0.04);   // a hat sits on it: left off
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  return { H, down, surf, keepOff, underHat,
    bun(d, R, b = {}) {
      const S0 = surf(d), ax = unit(S0.n), e1 = unit(cross(ax, Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), e2 = cross(ax, e1), turns = b.turns || 3, flat = b.flat || 1, dome = b.dome ?? 0.5;
      const rho = 0.8 * R * 0.85 / turns, NP = Math.round(90 * turns), pts = [], rd = [];
      for (let i = 0; i <= NP; i++) { const t = i / NP, th = t * turns * TAU, r = R * (1 - 0.85 * t), h = rho * 0.6 + dome * R * Math.sqrt(Math.max(0, 1 - (r / R) ** 2)) - r * r / 2;
        pts.push([0, 1, 2].map(a => S0.p[a] + ax[a] * h + (e1[a] * Math.cos(th) * flat + e2[a] * Math.sin(th)) * r)); rd.push(rho * Math.min(1, 0.3 + 0.7 * shortSm(0, 0.04, t)) * (1 - 0.6 * shortSm(0.93, 1, t))); }
      return underHat(pts) ? null : shortRope(pts, rd, H, k, { twist: b.twist ?? 0.6, rough: b.rough });
    },
    ringlet(d, L, rr, pitch) {
      const S0 = surf(d), out = unit(S0.n), s1 = unit(cross(down, out)), s2 = cross(s1, down), NP = Math.max(40, Math.round(L / pitch * 24)), hx = rr * 0.4, pts = [], rd = [];
      let A = S0.p.map((v, a) => v + out[a] * rr * 0.6);
      for (let i = 0; i <= NP; i++) { const t = i / NP, th = t * L / pitch * TAU, e = shortSm(0, 0.06, t);
        let C = A.map((v, a) => v + down[a] * L * t); C = keepOff(C, rr * 1.1);
        pts.push(C.map((v, a) => v + hx * e * (s1[a] * Math.cos(th) + s2[a] * Math.sin(th)))); rd.push(rr * 0.8 * (0.55 + 0.45 * shortSm(0, 0.08, t)) * (1 - 0.55 * shortSm(0.9, 1, t))); }
      return shortRope(pts, rd, H, k, { twist: 1 / pitch * 0.9, coil: 0 });   // the strands wound round it as the curl turns
    },
    roll(dirs, R) {
      const S = dirs.map(d => surf(unit(d))), ctl = S.map(s0 => s0.p.map((v, a) => v + unit(s0.n)[a] * R * 0.45)), pts = [], rd = [], NP = 60;
      const curve = new THREE.CatmullRomCurve3(ctl.map(p => new THREE.Vector3(...p)));
      for (let i = 0; i <= NP; i++) { const t = i / NP, p = curve.getPoint(t); pts.push([p.x, p.y, p.z]); rd.push(R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 6)))); }   // closed at both ends
      return underHat(pts) ? null : shortRope(pts, rd, H, k, { around: true, M: 20 });
    },
    hemRoll(R, aMin, f = {}) {   // each column of the grid, round the head, ends at the hem: there the roll is, tucked under and in towards the neck
      const NU = 200, NV = 240, W = NU + 1, ends = [];
      for (let i = 0; i < NU; i++) { let last = -1, a = 0; for (let j = 0; j <= NV; j++) { const q = j * W + i, Q = [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]]; a = Math.atan2(Math.abs(Q[0]), Q[2]); if (Q[1] >= C.hem(a, k)) last = q; } if (last < 0) { ends.push(null); continue; }
        const Q = [pos[3 * last], pos[3 * last + 1], pos[3 * last + 2]]; ends.push(Math.atan2(Math.abs(Q[0]), Q[2]) >= aMin && Q[1] < C.hem(0, k) - 0.2 ? Q : null); }
      let start = ends.findIndex((e, i) => e && !ends[(i + NU - 1) % NU]); if (start < 0) start = 0;
      const ring = []; for (let i = 0; i < NU; i++) { const e = ends[(start + i) % NU]; if (!e) break; ring.push(e); }
      if (ring.length < 8) return null;
      const pts = [], rd = [], NP = ring.length;
      for (let i = 0; i < NP; i++) { const e = ring[i], h = Math.hypot(e[0], e[2]) || 1, inw = [-e[0] / h, 0, -e[2] / h];
        pts.push(keepOff(e.map((v, a) => v + inw[a] * R * (f.out ? -0.35 : 0.55) + down[a] * -R * 0.45), R * 0.6)); const t = i / (NP - 1); rd.push(R * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 8)))); }
      for (let pass = 0; pass < 4; pass++) for (let i = 1; i < NP - 1; i++) pts[i] = pts[i].map((v, a) => (pts[i - 1][a] + 2 * v + pts[i + 1][a]) / 4);
      return shortRope(pts, rd, H, k, { around: true, M: 20 });
    } };
}

Object.assign(SHORT_CUTS, {
  // The 1850s: parted in the middle, smoothed flat over the top, the side hair brought down in a soft loop over each ear
  // (bandeaux) and back to a chignon, a big coiled bun low on the nape. Length: the size of the bun. Volume: how full the
  // loops at the sides are. Curl: a ripple in them.
  bandeaux: { line: { front: 0.58, rec: 0, sb: -0.3, sbA: [0.9, 1.35], nape: -0.44, ear: -4 }, rough: 0.35, tip: [0.3, 0.6], napeTip: [0.6, 1],
    pre(k) { k.bun = oldDir(0, -0.18, -0.98); },
    T(P, N, D, k) { const { c, vt, ct } = k; let t = c(0.6 + 0.4 * vt) + c(0.8 + 2.2 * vt) * oldSide(P) * (1 + 0.25 * ct * Math.sin(P[1] * 30 + P[2] * 8));
      return shortRise(Math.max(t, oldEars(P, k)) * oldParting(P, k, 0), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, 0), flow: (P, Q, k) => oldFlow(P, 0, k.bun),
    extra(k, X) { return [X.bun(k.bun, k.c(3 + 3.5 * k.lt), { turns: 3.2, flat: 1.25 })].filter(Boolean); } },
  // The 1860s: parted in the middle and smooth over the top, the ears half hidden, a small bun behind, and long ringlets,
  // sausage curls, hanging from behind the ears. Length: how long the ringlets are. Volume: how thick. Curl: how tightly they coil.
  ringlets: { line: { front: 0.58, rec: 0, sb: -0.15, sbA: [0.9, 1.35], nape: -0.44, ear: -2 }, rough: 0.35, tip: [0.3, 0.6], napeTip: [0.6, 1],
    pre(k) { k.bun = oldDir(0, -0.25, -0.97); },
    T(P, N, D, k) { const { c, vt } = k; return shortRise(Math.max(c(0.6 + 0.3 * vt) + c(0.5 + 1.2 * vt) * oldSide(P), oldEars(P, k, 1.6)) * oldParting(P, k, 0), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, 0), flow: (P, Q, k) => oldFlow(P, 0, k.bun),
    extra(k, X) { const out = [X.bun(k.bun, k.c(2.5 + 1.5 * k.lt), { turns: 2.6 })];
      for (const s of [1, -1]) [[1.6, -0.02, 1], [1.85, -0.1, 1.12], [2.1, -0.05, 0.94]].forEach(([a, y, f]) => out.push(X.ringlet(oldDir(s * Math.sin(a), y, Math.cos(a)), k.c((10 + 25 * k.lt) * f), k.c(0.9 + 0.7 * k.vt), k.c(2.9 - 1.7 * k.ct))));
      return out.filter(Boolean); } },
  // The 1880s: a short fringe curled tight with hot tongs, frizzed over the forehead, and the rest drawn up and back,
  // smooth, to a knot high on the back of the head. Length: the size of the knot. Volume: how full the fringe is. Curl: how frizzed.
  frizz: { line: { front: 0.44, rec: 0.04, sb: -0.04, nape: -0.44, ear: 0.5 }, rough: 0.5, tip: [0.35, 0.8], napeTip: [0.6, 1],
    pre(k) { k.bun = oldDir(0, 0.5, -0.86); k.fr = P => { const l = Math.hypot(...P) || 1; return shortSm(0.72, 0.55, P[1]) * shortSm(0.2, 0.5, P[2] / l) * shortSm(0.6, 0.35, Math.abs(P[0])); }; },
    T(P, N, D, k) { const { c, vt, ct } = k, f = k.fr(P), lump = 1 + (0.3 + 0.4 * ct) * (shortNoise(P[0] * 14, P[1] * 14, P[2] * 14) - 0.5) * 2;
      return shortRise(lerp(c(0.6 + 0.3 * vt), c(0.9 + 1.6 * vt) * lump, f), D, lerp(1.2, 0.5, f)); },   // the fringe thins out onto the forehead
    coil(Q, t, k) { return clamp(1.6 * k.fr(Q) * (0.4 + 0.6 * k.ct), 0, 1); },
    flow: (P, Q, k) => { const b = oldBunFlow(P, k.bun); return [b[0], b[1], 0, 0, 0]; },
    extra(k, X) { return [X.bun(k.bun, k.c(3 + 2.5 * k.lt), { turns: 3, dome: 0.6 })].filter(Boolean); } },
  // The Gibson girl of the 1890s and 1900s: the hair swept up from the face and all round into one big soft roll standing
  // well off the head, over a pad, and twisted into a topknot on the crown. Length: the size of the topknot. Volume: how
  // big the roll is. Curl: soft waves in it.
  gibson: { line: { front: 0.6, rec: 0.03, sb: 0, nape: -0.44, ear: 0.3 }, rough: 0.45, tip: [0.3, 0.6], napeTip: [0.6, 1], center: [0, 0.25, 0.05],
    pre(k) { k.bun = oldDir(0, 0.93, -0.36); },
    T(P, N, D, k) {
      const { c, vt, ct, hq } = k, S = c(1.5 + 5 * vt), cy = 0.3, rx = 0.77 * hq.hW + S, ru = 0.82 + 0.9 * S, rl = 0.42, rf = 0.9 * hq.hD + 0.9 * S, rb = 0.92 * hq.hD + 0.4 * S;
      const t = shortExit(P, N, (x, y, z) => { const yy = y - cy; return (x / rx) ** 2 + (yy / (yy > 0 ? ru : rl + 0.5 * shortSm(0, -0.8, z))) ** 2 + (z / (z > 0 ? rf : rb)) ** 2 < 1; }, 0, 1.4);   /* behind, it comes down in a smooth curve to the nape */
      return shortRise(Math.max(c(0.5), t) * (1 + 0.12 * ct * Math.sin(Math.atan2(P[0], P[2]) * 9 + P[1] * 6)), D, lerp(1.2, 3, shortSm(0.2, 0.6, P[2])));
    },
    flow: (P, Q, k) => { const b = oldBunFlow(P, k.bun); return [b[0], b[1], 0, 0, 0]; },
    extra(k, X) { return [X.bun(k.bun, k.c(2.5 + 2 * k.lt), { turns: 3, dome: 0.7 })].filter(Boolean); } },
  // The 1910s: parted at the side, set in deep regular Marcel waves with hot irons, brought down over the ears and back to a
  // low wide bun. Length: the size of the bun. Volume: how full the sides are. Curl: how deep the waves.
  marcel: { line: { front: 0.58, rec: 0, sb: -0.28, sbA: [0.9, 1.35], nape: -0.44, ear: -4 }, rough: 0.32, tip: [0.3, 0.6], napeTip: [0.6, 1], part: 0.28,
    pre(k) { k.bun = oldDir(0, -0.15, -0.99); },
    T(P, N, D, k) { const { c, vt, ct } = k, al = oldPartFlow(P, k.xp)[1];
      let t = c(0.7 + 0.5 * vt) + c(0.6 + 1.5 * vt) * oldSide(P); t *= 1 + (0.15 + 0.4 * ct) * Math.sin(al * 11 + P[2] * 2.5) * shortSm(0.2, 0.45, al) * shortSm(-0.55, -0.1, P[2]);   // the waves round the face and over the ears; behind, it is smooth into the bun
      return shortRise(Math.max(t, oldEars(P, k)) * oldParting(P, k, k.xp), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => oldFlow(P, k.xp, k.bun),
    extra(k, X) { return [X.bun(k.bun, k.c(3.5 + 3 * k.lt), { turns: 3, flat: 1.5, dome: 0.35 })].filter(Boolean); } },
  // About 1920: parted in the middle, smooth, and the long hair plaited and wound into a flat coil over each ear
  // ("earphones"). Length: the size of the coils. Volume: how far they stand out. Curl: a wave in the hair over the head.
  earphones: { line: { front: 0.58, rec: 0, sb: -0.2, sbA: [0.9, 1.35], nape: -0.44, ear: -4 }, rough: 0.4, tip: [0.3, 0.6], napeTip: [0.6, 1],
    pre(k) { k.cL = oldDir(0.97, -0.08, -0.15); k.cR = oldDir(-0.97, -0.08, -0.15); },
    T(P, N, D, k) { const { c, vt, ct } = k; return shortRise(Math.max(c(0.6 + 0.3 * vt) * (1 + 0.2 * ct * Math.sin(P[1] * 24)), oldEars(P, k, 1.4)) * oldParting(P, k, 0), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, 0),
    flow: (P, Q, k) => { const b = oldBunFlow(P, P[0] > 0 ? k.cL : k.cR); return [b[0], b[1], 0, 0, 0]; },
    extra(k, X) { return [k.cL, k.cR].map(d => X.bun(d, k.c(3 + 2 * k.lt), { turns: 3.5, dome: 0.2 + 0.4 * k.vt, twist: 1.6 })).filter(Boolean); } },
  // The bob of 1920: cut short, level with the jaw, parted at the side and the front swept across, no fringe, a little
  // shorter at the nape; set in finger waves. Length: how far down it comes. Volume: how full. Curl: how deep the waves.
  bob: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.38, tip: [0.3, 0.5], hemTip: [0.3, 0.6], part: 0.3, hang: { k: 0.3, tuck: 3, off: 0.6, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.45, -0.45 - 0.4 * lt, shortSm(0.8, 1.15, a)), -0.4 - 0.25 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt, ct } = k, al = oldPartFlow(P, k.xp)[1];
      let t = c(1.0 + 2.2 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)); t *= 1 + (0.08 + 0.25 * ct) * Math.sin(al * 10 + P[2] * 3) * shortSm(0.25, 0.6, al) * shortSm(-0.55, -0.1, P[2]);   // finger waves round the face; smooth behind
      return shortRise(Math.max(t, oldEars(P, k, 2)) * oldParting(P, k, k.xp), D, 1.5); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => { const a = oldPartFlow(P, k.xp); return [a[0], a[1], 0, 0, 0]; } },
  // Men of the 1860s: parted at the side, oiled so it shines, the sides full and over the tops of the ears, the hair at the
  // temples brushed forward into a curl, longer at the nape. Length: the length on top. Volume: how full the sides are. Curl: the curls at the temples.
  oiled: { line: { front: 0.58, rec: 0.04, sb: -0.18, nape: -0.5, ear: 0.1 }, rough: 0.22, tip: [0.3, 0.6], napeTip: [0.8, 1], part: 0.3,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, a = Math.atan2(Math.abs(P[0]), P[2]);
      let t = lerp(c(0.6 + 0.9 * vt), c(0.9 + 1.6 * lt), shortSm(0.3, 0.7, P[1])) + c(0.5 + 1.5 * ct) * shortG(a, 1.0, 0.22) * shortG(P[1], 0.3, 0.14);
      t = lerp(t, c(0.3), shortSm(-0.15, -0.5, P[1]) * shortSm(0.1, -0.5, P[2]));
      return shortRise(t * oldParting(P, k, k.xp), D, lerp(1.1, 0.3, shortNape(P))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => SHORT_CUTS.ivy.flow(P) },
  // Men of the 1890s and 1900s: parted in the middle, combed flat to both sides with brilliantine, short back and sides.
  // Length: the length on top. Volume: how full the sides are.
  centrepart: { line: { front: 0.58, rec: 0.08, sb: 0, nape: -0.46, ear: 0.5 }, rough: 0.2, tip: [0.3, 0.6], napeTip: [1.2, 1],
    T(P, N, D, k) { const { c, lt, vt } = k;
      let t = lerp(c(0.25 + 0.4 * vt), c(0.5 + 1.0 * shortSm(0, 0.6, lt)), shortSm(0.3, 0.7, P[1])); t = lerp(t, c(0.12), shortSm(-0.05, -0.45, P[1]) * shortSm(0.1, -0.5, P[2]));
      return shortRise(t * oldParting(P, k, 0), D, lerp(1.1, 0.12, shortNape(P))); },
    scalp: (P, k) => oldPartLine(P, k, 0),
    flow(P) { const a = oldPartFlow(P, 0), b = shortBackFlow(P); return [a[0], a[1], b[0], b[1], 1 - shortSm(0.3, 0.55, P[1]) * shortSm(-0.45, -0.15, P[2])]; } },
  // Men of the 1910s: the undercut, the back and sides clipped close all the way up to the temples, the top left long and
  // slicked back from a side parting, standing a little in front. Length: the length on top. Volume: how far the front stands.
  undercut: { line: { front: 0.58, rec: 0.1, sb: 0.1, nape: -0.44, ear: 0.6 }, rough: 0.24, tip: [0.25, 0.6], napeTip: [0.8, 1], part: 0.35,
    T(P, N, D, k) { const { c, lt, vt } = k;
      let t = lerp(c(0.1), c(0.8 + 2.0 * shortSm(0, 0.6, lt)) * lerp(0.35, 1, shortSm(-0.7, 0.2, P[2])), shortSm(0.34, 0.47, P[1])) + c(0.3 + 0.8 * vt) * shortG(P[2], 0.5, 0.25) * shortSm(0.45, 0.7, P[1]);
      return shortRise(t * oldParting(P, k, k.xp), D, lerp(lerp(1.6, 0.12, shortNape(P)), 2, shortSm(0.2, 0.5, P[2]))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => SHORT_CUTS.ivy.flow(P) },
});
