  // -------- an eighties track jacket in shiny polyester tricot, after the owner's reference photos: dark grey with light raglan
  // sleeves, seams piped in blue, a blue and a dark grey band round each sleeve, a stand collar, a zip down the front, zipped
  // pockets, and rib at the wrists and the hem

  // A piping: a strip of cloth folded over a cord and caught in a seam, so that a round edge stands along it. Drawn as a thin
  // ribbon just off the cloth. pts: the seam, as points on the cloth; nrm: the cloth's outward normal at each; cut: its length
  // at rest, since the pose changes the way it runs over a sleeve.
  function pipingAlong(id, name, pts, nrm, cut, fab, w = 0.34) {
    const path = pts.map((P, i) => [P[0] + nrm[i][0] * 0.17, P[1] + nrm[i][1] * 0.17, P[2] + nrm[i][2] * 0.17]);
    const out = P => { let b = 1e9, m = nrm[0]; for (let i = 0; i < path.length; i++) { const d = dist(path[i], P); if (d < b) { b = d; m = nrm[i]; } } return m; };
    return { id, name, ribbon: true, width: w, nv: clamp(Math.round(cut / 0.7), 8, 160), small: true, fab, path, cut, out };
  }
  const polyLen = P => { let L = 0; for (let i = 1; i < P.length; i++) L += dist(P[i - 1], P[i]); return L; };
  // A piece's rows stretched a little up or down, so that one of them meets its edge e (L or R) exactly at the height q. On top
  // of the shoulder the cloth lies so flat that a row a hair below the corner of armhole and shoulder is centimetres off it,
  // and a speck of skin shows between the pieces that meet there.
  function rowOnHeight(p, e, q) {
    let lo = 0, hi = 1; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (p[e](m)[1] < q) lo = m; else hi = m; } const tc = (lo + hi) / 2, k = Math.round(tc * p.nv);
    if (k <= 0 || k >= p.nv) return p; const ts = k / p.nv, g = t => t <= ts ? t * tc / ts : tc + (t - ts) * (1 - tc) / (1 - ts), gi = t => t <= tc ? t * ts / tc : ts + (t - tc) * (1 - ts) / (1 - tc), F = p.fill;
    const segs = Object.fromEntries(Object.entries(p.segs).map(([n, [s, a, b]]) => [n, s === 'L' || s === 'R' ? [s, gi(a), gi(b)] : [s, a, b]]));
    return { ...p, fill: F ? (u, t) => F(u, g(t)) : undefined, L: t => p.L(g(t)), R: t => p.R(g(t)), segs, ...(p.unrollFrom !== undefined ? { unrollFrom: gi(p.unrollFrom) } : {}) };
  }

  // Slim, hip-length track jacket. The body is dark grey and the raglan sleeves light, but the colours do not keep to the
  // pieces of an ordinary raglan: a light stripe runs from the neck along the top of the shoulder and down the outer front of
  // the arm to the cuff, piped in blue along both its edges. On the front its edge is the raglan seam; on the back the raglan
  // part is dark, and the stripe's edge runs along the shoulder above it. Round the upper arm the stripe is cut by a blue band
  // and a dark grey one, each seam piped. A stand collar, a zip from the hem to the top of the collar, two zipped pockets
  // slanting low on the front, and rib at the wrists and the hem.
  function trackjacket(body, fit) {
    const y = body.y, H = PI / 2, K = body.M.chest / 92, L0 = body.armLen, pieces = [], trims = [];
    const LIGHT = { print: 'solid', colour: '#a8aebd' }, BLUE = { print: 'solid', colour: '#2f63c8' }, DARK = { print: 'solid', colour: '#53555e' }, RIB = { cloth: 'ribknit', print: 'solid', colour: '#959cb0' }, BODY = { print: 'solid' };
    const yB = y.hip - fit.length, hB = 6, yHem = yB + hB - 0.4;
    // the body: close, and drawn in a little at the hem by the rib, over which it blouses
    const b0 = SF.makeShell(body, { ease: fit.ease, loose: 0.5, hangTop: y.armpit, soft: true, full: true }), b1 = SF.makeShell(body, { ease: Math.min(fit.ease, 1.2), loose: 0.3, hangTop: y.waist, soft: true, full: true });
    /* The shell is drawn straight between its sections (every 3.75 degrees round, every half centimetre up), so it turns a little at
       each; where a seam lies on such a line, as the shoulder seam does on top of the shoulder, each side's cloth took the turn on its own
       and the glossy tricot showed a ridge down the seam. Round it over: from each corner of the shell to the middle of its neighbours
       in a smooth curve (a quadratic spline), which keeps the shell where it was to within a few hundredths of a millimetre. */
    const yLow = y.crotch - body.CAP, qOff = yLow - Math.floor(yLow / 0.5) * 0.5, spl = (f, x, h, x0) => { const n = x0 + Math.round((x - x0) / h) * h, s = (x - n) / h + 0.5, A = f(n - h / 2), V = f(n), C = f(n + h / 2), a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * A[0] + b * V[0] + c * C[0], 0, a * A[2] + b * V[2] + c * C[2]]; };
    /* the body meets the neck in a sharp corner, at the neck's height, which the neckline crosses at the sides, front and back: there
       the collar seam and the stand collar took a crease. Round the corner, filling it out, over two centimetres either side. */
    const dN = 2.2, upQ = (th, q) => { const e = Math.abs(q - y.neck), P = e >= dN ? spl(r => b0(th, r), q, 0.5, qOff) : null; if (e >= 2 * dN) return P; let x = 0, z = 0, sw = 0; for (let j = -6; j <= 6; j++) { const k = 1 - Math.abs(j) / 7, Q = b0(th, q + dN * j / 6); x += k * Q[0]; z += k * Q[2]; sw += k; } if (!P) return [x / sw, q, z / sw]; const w = 1 - smooth(dN, 2 * dN, e); return [lerp(P[0], x / sw, w), q, lerp(P[2], z / sw, w)]; };
    // upQ at the fixed steps round the body that neckRound blends, kept for each height: the points of a piece along one level
    // ask for the same steps again and again (this was half the time the jacket took to draft)
    const upM = new Map(), upKept = (t, q) => { let m = upM.get(q); if (!m) { if (upM.size >= 400) upM.clear();   /* a piece asks level by level, so a few levels are enough; kept without end they were 180 MB a jacket */ upM.set(q, m = new Map()); } let P = m.get(t); if (!P) m.set(t, P = upQ(t, q)); return P; };
    const neckRound = (th, q) => { const P = spl(t => upKept(t, q), th, TAU / 96, 0); return [P[0], q, P[2]]; };
    const shell = (th, q) => { const P = neckRound(th, q), d = q - yHem; if (d > 12) return P; const Q = b1(th, q), k = smooth(12, -0.5, d) * 0.7, n = outOf(P), r = 0.45 * Math.sin(PI * clamp(d / 12, 0, 1)); return [lerp(P[0], Q[0], k) + n[0] * r, q, lerp(P[2], Q[2], k) + n[2] * r]; };
    const B = softBlock(body, { shell, yHem, neck: 1.8, neckB: 0.6, nk: 1.5, lift: 0.4, NR: 160, legs: true, roundNeck: 0.4 }), S = B.shell, qc = B.qc;
    // the cloth's outward normal at a place of the body
    const sn = (th, q) => { const E = S(th, q - 0.4), F = S(th, q + 0.4), G0 = S(th + 0.025, q), G1 = S(th - 0.025, q); return norm(cross(sub(G0, G1), sub(F, E))); };
    const onBody = c => B.push(S(c[0], c[1]));

    // the raglan seams, as in the raglan tee: from the armhole at qA up to the neck
    const qA = B.yU + 4.5, vA = frac(qA, yHem, B.yT), vU = frac(B.yU, yHem, B.yT), R = {};
    // on the back the seam meets the neck further from the shoulder, to leave room for the light stripe along the shoulder above it
    const neckX = x => { let lo = H, hi = PI; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (S(m, B.ring.at(m))[0] > x) lo = m; else hi = m; } return lo; };
    for (const back of [false, true]) { const xe = (() => { const c = (back ? B.fB : B.fF)(back ? 0 : 1, vA); return Math.abs(S(c[0], c[1])[0]); })(), xN = back ? Math.min(body.neckR - 1, xe - 6) : Math.min(body.neckR + 0.6, xe - 4), qN = back ? B.ring.at(neckX(xN)) : B.ring.at(neckAngle(B, xN)), x = q => q <= qA ? 99 : lerp(xe + 0.05, xN, Math.pow(clamp((q - qA) / (qN - qA), 0, 1), 0.82));
      R[back ? 'B' : 'F'] = { qN, xN, uL: B.upright(back, 1, x), uR: B.upright(back, -1, x) }; }
    const F = R.F, Bk = R.B;
    const fR = B.cell('frontR', 'Front, right', { u0: F.uR, u1: 0.5, nu: 40 }), fL = B.cell('frontL', 'Front, left', { u0: 0.5, u1: F.uL, nu: 40 }), bk = B.cell('back', 'Back', { back: true, u0: Bk.uL, u1: Bk.uR, nu: 64 });
    fR.segs = { hem: ['B', 0, 1], neck: ['T', 0, 1], sideR: ['L', 0, vU], armR: ['L', vU, vA], ragR: ['L', vA, 1], cf: ['R', 0, 1] };
    fL.segs = { hem: ['B', 0, 1], neck: ['T', 0, 1], cf: ['L', 0, 1], sideL: ['R', 0, vU], armL: ['R', vU, vA], ragL: ['R', vA, 1] };
    bk.segs = { hem: ['B', 0, 1], neck: ['T', 0, 1], sideL: ['L', 0, vU], armL: ['L', vU, vA], ragL: ['L', vA, 1], sideR: ['R', 0, vU], armR: ['R', vU, vA], ragR: ['R', vA, 1] };
    pieces.push(fR, fL, bk);
    // above the raglan seams: light on the front; on the back dark, with the light stripe along the shoulder above it. The
    // stripe's lower edge runs straight (as seen from behind) from the raglan seam's end at the neck out to the armhole, dS below
    // its top. The back's grid of rows and columns closes in on the corner of neck and shoulder, so these two are drawn in the
    // body's own angle and height instead: as on the left, u across from the armhole towards the middle of the back, v up; the
    // right is mirrored, with u turned round.
    // where on a sleeve's head its seam meets the armhole at the height q (the sleeve's angle: 0 on top, plus in front)
    const armA = (q, back) => { const g = q2 => S(q2 >= qc - 1e-6 ? H : back ? H + B.cut.B(q2) : H - B.cut.F(q2), q2), N = 120; let Lt = 0, Lq = 0, p = g(B.yU); for (let i = 1; i <= N; i++) { const q2 = lerp(B.yU, qc, i / N), P = g(q2), d = dist(P, p); Lt += d; if (q2 <= q) Lq += d; p = P; } return (back ? -1 : 1) * (1 - Lq / Lt) * PI; };
    /* the sleeve's upper stripe runs from aB to aF in nTop columns, one of them exactly on top (angle 0), or a speck of skin shows at the
       shoulder point; the back's end aB is nudged to make that so, and the stripe on the back meets the armhole at the height qa that gives it */
    const dS = 2.4, aF = armA(qA, false), aB0 = armA(qc - dS, true), nTop = Math.max(8, Math.round(72 * (aF - aB0) / TAU)), kTop = clamp(Math.round(-aB0 / (aF - aB0) * nTop), 1, nTop - 1), aB = -aF * kTop / (nTop - kTop);
    const qa = (() => { let lo = B.yU + 0.5, hi = qc - 0.3; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (armA(m, true) < aB) lo = m; else hi = m; } return (lo + hi) / 2; })();
    const cutB = q => q >= qc - 1e-6 ? 0 : B.cut.B(q), part = {};
    const xAt = (x, q) => { let lo = H, hi = PI; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (S(m, q)[0] > x) lo = m; else hi = m; } return lo; }, xa = S(H + cutB(qa), qa)[0];
    const armUp = (q0, q1) => v => { const q = lerp(q0, q1, v); return [H + cutB(q), q]; }, vq = (qc - qa) / (B.yT - qa), nvS = [...Array(21)].map((_, k) => 30 + k).reduce((b, n) => Math.abs(vq * n - Math.round(vq * n)) < Math.abs(vq * b - Math.round(vq * b)) ? n : b);   /* a row on the corner of armhole and shoulder, or a speck of skin shows there */
    // the back's raglan seam, from the armhole up to the neck, in the left's angles
    const ragB = sgn => t => { const c = sgn > 0 ? bk.L(lerp(vA, 1, t)) : bk.R(lerp(vA, 1, t)); return sgn > 0 ? c : [TAU - c[0], c[1]]; };
    for (const [s, sgn, sn2] of [['L', 1, 'left'], ['R', -1, 'right']]) { const L = s === 'L', fu = L ? { u0: F.uL, u1: 1 } : { u0: 0, u1: F.uR }, fi = L ? 'l' : 'r';
      part['fr' + s] = rowOnHeight(B.cell('frontR' + s, `Raglan part, front ${sn2}`, { ...fu, v0: vA, nu: 26, names: { [fi]: 'rag', b: 'tip', t: 'neck' }, fab: LIGHT }), L ? 'R' : 'L', qc);
      const rg = ragB(sgn), tip = rg(0), Rn = rg(1), xr = S(Rn[0], Rn[1])[0], m = c => L ? c : [TAU - c[0], c[1]];
      const edgeS = t => t <= 0 ? [H + cutB(qa), qa] : t >= 1 ? Rn : [xAt(lerp(xa, xr, t), lerp(qa, Rn[1], t)), lerp(qa, Rn[1], t)], neckOut = u => { const a = lerp(H, Rn[0], u); return [a, B.ring.at(a)]; };
      const dark = { B: () => tip, L: armUp(tip[1], qa), T: edgeS, R: rg }, light = { B: edgeS, L: armUp(qa, B.yT), T: neckOut, R: () => Rn };
      const side = (P, segs) => L ? { B: u => P.B(u), T: u => P.T(u), L: v => P.L(v), R: v => P.R(v), segs } : { B: u => m(P.B(1 - u)), T: u => m(P.T(1 - u)), L: v => m(P.R(v)), R: v => m(P.L(v)), segs: Object.fromEntries(Object.entries(segs).map(([k, [e, a, b]]) => [k, e === 'L' ? ['R', a, b] : e === 'R' ? ['L', a, b] : [e, 1 - b, 1 - a]])) };
      part['bk' + s] = { ...B.K, id: 'backR' + s, name: `Raglan part, back ${sn2}`, grain: PI, nu: 22, nv: 60, unrollFrom: 0.02, ...side(dark, { tip: ['B', 0, 1], ['arm' + s]: ['L', 0, 1], stripe: ['T', 0, 1], rag: ['R', 0, 1] }) };
      part['st' + s] = rowOnHeight({ ...B.K, id: 'yoke' + s, name: `Shoulder stripe, ${sn2}`, grain: PI, nu: 20, nv: nvS, unrollFrom: 0.02, fab: LIGHT, ...side(light, { stripe: ['B', 0, 1], ['arm' + s]: ['L', 0, vq], ['sh' + s]: ['L', vq, 1], neck: ['T', 0, 1], end: ['R', 0, 1] }) }, L ? 'L' : 'R', qc);
      part['edge' + s] = t => m(edgeS(t));
      pieces.push(part['fr' + s], part['bk' + s], part['st' + s]); }


    // the sleeves: the stripe between aB and aF, cut across by the bands, and the dark parts under it, front and back
    const tE = clamp(fit.sleeve, 40, L0 - 0.5), tC = tE - 6, t1 = clamp(fit.band, 10, tC - 16), t2 = t1 + 4, t3 = t2 + 6, pipes = [];
    for (const [s, sgn, sn2] of [['L', 1, 'left'], ['R', -1, 'right']]) {
      /* as many columns as the width calls for, one of them on top of the shoulder (angle 0), where the sleeve meets the shoulder seam */
      const colsOf = (a0, a1) => { if (Math.abs(a0 - aB) < 1e-9 && Math.abs(a1 - aF) < 1e-9) return nTop; const n0 = Math.max(8, Math.round(72 * (a1 - a0) / TAU)); if (!(a0 < 0 && a1 > 0)) return n0; let b = n0; for (let n = n0; n <= n0 + 12; n++) { const x = -a0 / (a1 - a0) * n, y0 = -a0 / (a1 - a0) * b; if (Math.abs(x - Math.round(x)) < Math.abs(y0 - Math.round(y0))) b = n; } return b; };
      const w0 = B.sleeve(sgn, tC, 0.25, 0.85), cap = a => w0.T(clamp((a + PI) / TAU, 0, 1))[1];
      /* The head of the sleeve leaves the armhole heading down the arm, while the shoulder pieces come over the top of the
         shoulder heading out: the two met at an angle, and in this shiny cloth the seam stood up as a ridge round the head. Over
         its first few centimetres the sleeve is bent to leave the seam the way the shoulder comes up to it, so the shoulder
         rounds over smoothly; it fades out only low under the arm. */
      const qOf = a => { const back = a < 0; let lo = B.yU, hi = qc; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if ((armA(m, back) > a) !== back) lo = m; else hi = m; } return (lo + hi) / 2; };
      const LH = 5, rounded = g => { const memo = new Map(); return (a, t) => { const s0 = t - cap(a), wa = smooth(-0.7, 0.25, Math.cos(a)); if (s0 <= 0 || s0 >= LH || wa <= 0) return g(a, t);
        let k = memo.get(a); if (!k) { const c0 = cap(a), P0 = g(a, c0), P1 = g(a, c0 + 0.3), D = norm(sub(P1, P0)), sc = dist(P1, P0) / 0.3, E = sub(g(a + 0.01, cap(a + 0.01)), g(a - 0.01, cap(a - 0.01))), q = qOf(a), th = q >= qc - 1e-6 ? H : a >= 0 ? H - B.cut.F(q) : H + B.cut.B(q); let T = norm(cross(E, sn(sgn * th, q))); if (dot(T, D) < 0) T = T.map(x => -x); k = sub(T, D).map(x => x * sc * wa); memo.set(a, k); }
        const P = g(a, t), f = s0 * (1 - s0 / LH) * (1 - s0 / LH); return [P[0] + k[0] * f, P[1] + k[1] * f, P[2] + k[2] * f]; }; };
      const w = { ...w0, chart: { ...w0.chart, f: rounded(w0.chart.f), f0: rounded(w0.chart.f0) } }, C = w.chart;
      const mk = (id, name, a0, a1, top, bot, segs, more = {}) => { const tt = a => top === null ? cap(a) : top, nv = Math.max(4, Math.round((bot - Math.min(tt(a0), tt(a1), tt((a0 + a1) / 2))) / 0.45));
        return { ...w, id: id + s, name: `${name}, ${sn2}`, liner: undefined, nu: colsOf(a0, a1), nv, B: lin([a0, bot], [a1, bot]), T: top === null ? fnp(a0, a1, cap) : lin([a0, top], [a1, top]), L: lin([a0, bot], [a0, tt(a0)]), R: lin([a1, bot], [a1, tt(a1)]), segs, ...more }; };
      pieces.push(mk('slvTop', 'Sleeve stripe, upper part', aB, aF, null, t1, { cap: ['T', 0, 1], low: ['B', 0, 1], edgeB: ['L', 0, 1], edgeF: ['R', 0, 1] }, { fab: LIGHT, liner: w.liner }),
        mk('slvBlue', 'Blue band of the sleeve', aB, aF, t1, t2, { top: ['T', 0, 1], low: ['B', 0, 1], edgeB: ['L', 0, 1], edgeF: ['R', 0, 1] }, { fab: BLUE }),
        mk('slvGrey', 'Dark band of the sleeve', aB, aF, t2, t3, { top: ['T', 0, 1], low: ['B', 0, 1], edgeB: ['L', 0, 1], edgeF: ['R', 0, 1] }),
        mk('slvLow', 'Sleeve stripe, lower part', aB, aF, t3, tC, { top: ['T', 0, 1], wrist: ['B', 0, 1], edgeB: ['L', 0, 1], edgeF: ['R', 0, 1] }, { fab: LIGHT }),
        mk('undF', 'Under sleeve, front', aF, PI, null, tC, { cap: ['T', 0, 1], wrist: ['B', 0, 1], edge: ['L', 0, 1], underB: ['R', 0, 1] }),
        mk('undB', 'Under sleeve, back', -PI, aB, null, tC, { cap: ['T', 0, 1], wrist: ['B', 0, 1], underA: ['L', 0, 1], edge: ['R', 0, 1] }),
        cuffRing(body, sgn, 'cuff', 'Ribbed cuff', tC - 0.4, tE, t => body.armR(clamp(t, 0, L0)) + lerp(1.05, 0.55, smooth(tC - 0.4, tC + 2.5, t)), { fab: RIB, nv: 16, on: { f: C.f, t: tC } }));
      // the pipings on the sleeve: worn, at rest, and the normals
      const arm = (pts, f = C.f) => pts.map(([a, t]) => f(a, t)), nA = pts => pts.map(([a, t]) => { const P = C.f(a, t), Q = body.armPoint(sgn, a, clamp(t, 0, L0), 0); return norm(sub(P, Q)); });
      const down = a => { const t0 = cap(a) + 0.05, n = Math.ceil((tC - t0) / 0.7); return [...Array(n + 1)].map((_, i) => [a, lerp(t0, tC, i / n)]); }, across = t => { const n = Math.ceil((aF - aB) * 8); return [...Array(n + 1)].map((_, i) => [lerp(aB, aF, i / n), t]); };
      for (const [k, t, fab] of [[1, t1, DARK], [2, t2, DARK], [3, t3, BLUE]]) { const pp = across(t); pipes.push(pipingAlong(`pipe${k}${s}`, `Piping round the sleeve, ${k === 3 ? 'blue' : 'dark grey'}, ${sn2}`, arm(pp), nA(pp), polyLen(arm(pp, C.f0)), fab)); }
      // the two long ones: down the body's seam to the armhole, and on down the sleeve
      const along = (cells, a, name, id) => { const tor = cells.map(c => onBody(c)), tn = cells.map(c => sn(c[0], c[1])), tor0 = cells.map(c => S(c[0], c[1])), pp = down(a); pipes.push(pipingAlong(id + s, `${name}, ${sn2}`, [...tor, ...arm(pp)], [...tn, ...nA(pp)], polyLen(tor0) + polyLen(arm(pp, C.f0)), BLUE)); };
      const fp = part['fr' + s], fe = s === 'L' ? fp.L : fp.R, se = part['edge' + s], n = 40;
      along([...Array(n + 1)].map((_, i) => fe(1 - i / n)), aF, 'Piping of the raglan seam and the sleeve, front', 'pipeF');
      along([...Array(n + 1)].map((_, i) => se(1 - i / n)), aB, 'Piping of the shoulder stripe and the sleeve, back', 'pipeB');
    }
    pieces.push(...pipes);

    // the stand collar, its ends meeting at the zip: standing straight up from the neckline and leaning in a little towards the
    // neck. Its top edge runs smoothly from the back down to the front (the neckline itself rises over the shoulders), a
    // little lower in front, clear of the chin.
    const thC = neckAngle(B, 0.3), qF = B.ring.at(0) - 0.2 + 0.88 * fit.collar, qB = B.ring.at(PI) - 0.2 + fit.collar, zc = (S(0, B.ring.at(0))[2] + S(PI, B.ring.at(PI))[2]) / 2;
    /* the top: from the front's height to the back's, raised over the shoulders in one smooth swell as far as it takes to stand at least 2 cm */
    const qT0 = th => lerp(qF, qB, (1 - Math.cos(th)) / 2), swell = th => Math.pow(Math.sin(th), 2), lift = Math.max(0, ...[...Array(241)].map((_, i) => { const th = 0.15 + i / 240 * (PI - 0.3); return (S(th, B.ring.at(th) - 0.2)[1] + 2.2 - qT0(th)) / swell(th); }));
    const colF = (th, v) => { const N = S(th, B.ring.at(th) - 0.2), dz = N[2] - zc, R0 = Math.hypot(N[0], dz) || 1, k = (R0 - 0.8 * v + 0.3 * Math.sin(PI * v)) / R0, qT = qT0(th) + lift * swell(th); return [N[0] * k, lerp(N[1], Math.max(qT, N[1] + 2), v), zc + dz * k]; };
    const col = { id: 'collar', name: 'Stand collar', chart: { orient: 1, f: colF }, grain: PI, nu: 96, nv: 10, layer: 0.4, rot: true, trueInset: true, fold: ['t'], B: lin([thC, 0], [TAU - thC, 0]), T: lin([thC, 1], [TAU - thC, 1]), L: lin([thC, 0], [thC, 1]), R: lin([TAU - thC, 0], [TAU - thC, 1]) }; pieces.push(col);
    // the rib at the hem, all round from one side of the zip to the other
    const bs = (th, q) => { const P = S(th, yHem + 0.3), n = outOf(P), k = -0.55 * smooth(yHem, yB, q) - 0.12; return [P[0] + n[0] * k, q, P[2] + n[2] * k]; }, c0 = 0.012, c1 = TAU - 0.012;
    /* in three parts, the left front, the back and the right front, sewn together at the side seams: in one, it would be too long to lie across the cloth with its ribs running up and down */
    for (const [id, name, a, b, l, r] of [['ribHemL', 'Rib at the hem, left front', c0, H, 'endL', 'sideL'], ['ribHemB', 'Rib at the hem, back', H, 3 * H, 'sideL', 'sideR'], ['ribHemR', 'Rib at the hem, right front', 3 * H, c1, 'sideR', 'endR']])
      pieces.push({ id, name, chart: torsoChart(bs), grain: (a + b) / 2, nu: Math.round(80 * (b - a) / H), nv: 12, layer: 0.3, push: legPush(body), fab: RIB, B: lin([a, yB], [b, yB]), T: lin([a, yHem + 0.3], [b, yHem + 0.3]), L: lin([a, yB], [a, yHem + 0.3]), R: lin([b, yB], [b, yHem + 0.3]), segs: { low: ['B', 0, 1], top: ['T', 0, 1], [l]: ['L', 0, 1], [r]: ['R', 0, 1] } });
    // the zip, from the bottom of the rib to the top of the collar, closed
    const zp = [], qZ = B.ring.at(0) - 0.2; for (let i = 0; i <= 8; i++) { const q = lerp(yB + 0.4, yHem + 0.3, i / 8), P = bs(0, q); zp.push([0, q, P[2] + 0.35]); }
    for (let i = 1; i <= 30; i++) zp.push(B.pt(0, lerp(yHem + 0.3, qZ, i / 30), 0.35));
    for (let i = 1; i <= 10; i++) { const v = i / 10 * 0.96, P = col.chart.f(thC, v), Q = col.chart.f(TAU - thC, v), M = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, (P[2] + Q[2]) / 2], z = M[2] + 0.15; zp.push([0, M[1], z]); }
    const zipCut = polyLen(zp); pieces.push({ id: 'zip', name: 'Front zip', kind: 'zip', zipStyle: 'grey', ribbon: true, width: 1.1, nv: 70, path: zp, cut: zipCut, out: () => [0, 0.15, 1] });
    { const P = zp[zp.length - 1], Q = zp[zp.length - 4]; trims.push({ ...button('pull', 'zip', [P[0], P[1] - 0.2, P[2] + 0.1], [0, 0, 1], 0.5, 'pull'), colour: '#c9ccd2', dir: norm(sub(Q, P)) }); }
    // the zipped pockets: a slit with welts, slanting down and out, low on each front, the zip's pull at the lower end
    const pk = [], small = [];
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', xS = q => Math.abs(S(H, q)[0]), zx = Math.min(16.6 * K, 0.9 * xS(yHem + 3.2)), A = [sgn * Math.min(10.8 * K, 0.62 * xS(yHem + 19), zx - 4), yHem + 19], Z = [sgn * zx, yHem + 3.2], n = 12, at = (k, d) => B.pt(lerp(A[0], Z[0], k), lerp(A[1], Z[1], k), d), at0 = k => { const x = lerp(A[0], Z[0], k), q = lerp(A[1], Z[1], k); return S(angAt(S, q, Math.abs(x), false) * sgn, q); };
      const lip = [...Array(n + 1)].map((_, i) => at(i / n, 0.22)), zz = [...Array(n + 1)].map((_, i) => at(i / n, 0.3)), m = norm(sub(at(0.5, 1), at(0.5, 0))), c = polyLen([...Array(n + 1)].map((_, i) => at0(i / n)));
      pk.push({ id: 'lip' + s, name: `Welts of the pocket, ${sgn > 0 ? 'left' : 'right'}`, ribbon: true, width: 1.7, nv: 16, small: true, fab: BODY, path: lip, cut: c, out: () => m },
        { id: 'pzip' + s, name: `Pocket zip, ${sgn > 0 ? 'left' : 'right'}`, kind: 'zip', zipStyle: 'grey', ribbon: true, width: 0.75, nv: 16, small: true, path: zz, cut: c, out: () => m });
      const P = zz[n], Q = zz[n - 2]; small.push({ ...button('ppull' + s, 'pzip' + s, [P[0] + m[0] * 0.1, P[1], P[2] + m[2] * 0.1], m, 0.34, 'pull'), colour: '#c9ccd2', dir: norm(sub(P, Q)) }); }
    pieces.push(...pk); trims.push(...small);

    const LR = f => ['L', 'R'].flatMap(f), sl = s => ['slvTop', 'slvBlue', 'slvGrey', 'slvLow'].map(p => p + s), arms = s => edgesOf(pieces, 'arm' + s, ['frontR' + s, 'front' + s, 'yoke' + s, 'backR' + s, 'back']);
    const ops = [
      { name: 'Piece the bands into the sleeve stripes', machine: 'overlock4', seam: 'superimposed', bring: LR(s => [...sl(s), 'pipe1' + s, 'pipe2' + s, 'pipe3' + s]), joins: LR(s => [J(`slvTop${s}.low`, `slvBlue${s}.top`, 0.2), J(`slvBlue${s}.low`, `slvGrey${s}.top`, 0.2), J(`slvGrey${s}.low`, `slvLow${s}.top`, 0.2)]), note: 'Across the light stripe of each sleeve, a blue band 4 cm wide and under it a dark grey one 6 cm wide. Every seam has a piping in it: dark grey on both sides of the blue band, blue under the dark one. A piping is a strip of the cloth folded over a fine cord, laid along the edge with its raw edges outwards and sewn in with the next piece.' },
      { name: 'Pipe the stripes and join the dark parts to them', machine: 'overlock4', seam: 'superimposed', bring: LR(s => ['undF' + s, 'undB' + s, 'backR' + s, 'yoke' + s, 'pipeF' + s, 'pipeB' + s]), joins: LR(s => [J(`undF${s}.edge`, sl(s).map(p => p + '.edgeF').join('+'), 0.2), J(`undB${s}.edge`, sl(s).map(p => p + '.edgeB').join('+'), 0.2), J(`backR${s}.stripe`, `yoke${s}.stripe`, 0.2)]), note: 'A blue piping runs down both long edges of each sleeve\'s stripe, and along the lower edge of the light stripe on the back of the shoulder; it is one length on the back, from the neck over the shoulder to the wrist. The dark under sleeves, front and back, and the dark raglan parts of the back are sewn to it.' },
      { name: 'Close the sleeves over the shoulder', machine: 'overlock4', seam: 'superimposed', bring: LR(s => ['frontR' + s]), joins: LR(s => [J(`frontR${s}.sh${s}`, `yoke${s}.sh${s}`, 0.2), J(`slvTop${s}.cap+undF${s}.cap+undB${s}.cap`, arms(s), 0.6)]), stitch: [], caught: LR(s => [`frontR${s}.tip`, `backR${s}.tip`]), note: 'A raglan sleeve is one piece from the wrist to the neck. Here its parts on the front and the back of the body are drawn as pieces of their own, and the seams between them and the sleeve do not show. The light part runs on over the top of the shoulder to the back.' },
      { name: 'Sew the raglan seams', machine: 'overlock4', seam: 'superimposed', bring: ['frontL', 'frontR', 'back'], joins: LR(s => [J(`front${s}.rag${s}`, `frontR${s}.rag`, 0.2), J(`back.rag${s}`, edgesOf(pieces, 'rag', ['backR' + s, 'yoke' + s]), 0.2)]), note: 'Four slanting seams from the neck to the underarm. On the front the blue piping is already on the sleeve and is caught in the seam; on the back the seam is plain, dark to dark.' },
      { name: 'Set the zipped pockets', machine: 'lock', seam: 'zip', lay: true, bring: [...pk.map(p => p.id), ...small.map(t => t.id)], parts: [{ name: 'Pocket bag', n: 4, w: 18, h: 22, cloth: 'lining' }], note: 'A slit is cut on a slant low on each front, its edges turned in as two narrow welts, and a short zip set behind it, its pull at the lower end. The bag hangs inside.' },
      { name: 'Side and underarm seams', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`front${s}.side${s}`, `back.side${s}`, 0.2), J(`undB${s}.underA`, `undF${s}.underB`, 0.2)]), note: 'In one run from the hem to the wrist.' },
      { name: 'Attach the stand collar', machine: 'overlock4', seam: 'superimposed', bring: ['collar'], joins: [J('collar.b', edgesOf(pieces, 'neck', ['frontR', 'frontRR', 'yokeR', 'back', 'yokeL', 'frontRL', 'frontL']), 1)], note: 'Folded double along its top and sewn on round the neck from one side of the front to the other. The seam is taped at the back.' },
      { name: 'Attach the cuffs', machine: 'overlock4', seam: 'elastic', bring: ['cuffL', 'cuffR'], joins: LR(s => [J(`cuff${s}.l`, `cuff${s}.r`, 0.2), J(`cuff${s}.t`, `slvLow${s}.wrist+undF${s}.wrist+undB${s}.wrist`, 1)]), caught: ['cuffL.b', 'cuffR.b'], note: 'Rib, folded double and stretched on.' },
      { name: 'Attach the rib at the hem', machine: 'overlock4', seam: 'elastic', bring: ['ribHemL', 'ribHemB', 'ribHemR'], joins: [J('ribHemL.sideL', 'ribHemB.sideL', 0.2), J('ribHemB.sideR', 'ribHemR.sideR', 0.2), J('ribHemL.top', 'frontL.hem', 1), J('ribHemB.top', 'back.hem', 1), J('ribHemR.top', 'frontR.hem', 1)], caught: ['ribHemL.low', 'ribHemB.low', 'ribHemR.low'], note: 'Rib folded double, in three parts sewn together at the side seams, shorter than the hem, so it draws the jacket in. It stops at the front edges.' },
      { name: 'Set in the front zip', machine: 'lock', seam: 'zip', bring: ['zip', 'pull'], stitch: [{ e: 'frontL.cf', in: 0.6 }, { e: 'frontR.cf', in: 0.6 }, { e: 'ribHemL.endL', in: 0.6 }, { e: 'ribHemR.endR', in: 0.6 }], caught: ['collar.l', 'collar.r'] /* the collar's ends are turned in over the tape: stitched as part of the front edges, not a band of their own */, note: 'An open-ended zip with a dark grey tape and a silver pull, from the bottom of the rib to the top of the collar. The front edges are turned in over its tape and topstitched.' },
    ];
    return { pieces, trims, ops };
  }
