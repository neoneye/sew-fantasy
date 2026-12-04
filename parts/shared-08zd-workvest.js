  // -------- after the owner's reference photos of a 1980s work vest: shiny navy nylon quilted in upright channels, a grey rib-knit
  // stand collar, a zip, deep bound armholes, two large patch hand-warmer pockets, and a back cut longer than the front

  // How far round a torso shell it is at a height, from the angle a0, in cm: X(th, q). Tabulated per half-centimetre row as it is asked for.
  function shellArc(shell, a0) {
    const N = 360, T0 = -PI, T1 = 2 * PI, rows = new Map();
    const row = j => { let r = rows.get(j); if (r) return r; const q = j * 0.5; r = new Float64Array(N + 1); let P = shell(T0, q); for (let i = 1; i <= N; i++) { const Q = shell(T0 + (T1 - T0) * i / N, q); r[i] = r[i - 1] + dist(P, Q); P = Q; } rows.set(j, r); return r; };
    const at = (r, th) => { const f = clamp((th - T0) / (T1 - T0), 0, 1) * N, i = Math.min(N - 1, Math.floor(f)); return lerp(r[i], r[i + 1], f - i); };
    return (th, q) => { const j = Math.floor(q * 2), t = q * 2 - j, A = row(j), B = row(j + 1); return lerp(at(A, th) - at(A, a0), at(B, th) - at(B, a0), t); };
  }
  // the angle between lo and hi at which X(th, q) is x (X rises with the angle)
  const arcAngle = (X, x, q, lo, hi) => { for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (X(m, q) < x) lo = m; else hi = m; } return (lo + hi) / 2; };
  // the shortest distance from (x, q) to a line given as points [x, q]
  const lineDist = (pts, x, q) => { let d = Infinity; for (let i = 1; i < pts.length; i++) { const [ax, aq] = pts[i - 1], [bx, bq] = pts[i], ex = bx - ax, eq = bq - aq, t = clamp(((x - ax) * ex + (q - aq) * eq) / (ex * ex + eq * eq || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - t * ex, q - aq - t * eq)); } return d; };

  // How far the armhole cuts in from the side, at each height: round under the arm, and from there slanting out again to meet the
  // shoulder seam at a corner (a plain round scoop came back out level along the top of the shoulder, which left a step there)
  const armScoop = (W, yU, yS) => q => { if (q <= yU || q >= yS) return 0; const t = (q - yU) / (yS - yU), a = 0.38; return W * (t < a ? Math.pow(1 - Math.pow(1 - t / a, 2.5), 0.4) : Math.pow(Math.cos(PI / 2 * (t - a) / (1 - a)), 0.7)); };

  // Quilted work vest. The front is two halves on a zip, the back one piece; the cloth is quilted before it is cut, so its rows of
  // stitching run straight down every piece from the centre front and the centre back, the same distance apart. Between them the
  // cloth stands up in a soft ridge, which dies away at every seam and edge, where the wadding is pressed flat.
  function workvest(body, fit) {
    const y = body.y, H = PI / 2, big = Math.max(0, body.M.chest * 0.052 - 4.8), GAP = 8 /* cm between the rows of quilting: three to the cloth's tile */, LINING = '#101116';
    // loose and hanging straight from the chest, but closer at the neck and on the shoulders, where it rests
    const loose = SF.makeShell(body, { ease: fit.ease, loose: 0.7, soft: true, full: true }), close = SF.makeShell(body, { ease: 1.1, loose: 0, soft: true, full: true });
    const shell = (th, q) => { const k = smooth(y.armpit - 5, y.neck, q); return k <= 0 ? loose(th, q) : lerp3(loose(th, q), close(th, q), k); };
    const yHem = y.hip - fit.length, drop = fit.drop, yU = y.armpit - fit.arm - 1.6 * big, yS = y.shoulder + 1.8, yT = y.neck - 0.3, sc = armScoop(0.7, yU, yS);
    const ynF = neckFn(yT, 3.5, 1.6), ynB = neckFn(yT, 1.4, 2);
    // the back's tail: level across the middle, rounding up at each side to the front's hem at the side seam
    const hemB = th => { const u = Math.abs(th - PI) / H, t = clamp((u - 0.62) / 0.38, 0, 1); return yHem - drop * Math.sqrt(Math.max(0, 1 - t * t)); };
    const Xf = shellArc(shell, 0), Xb = shellArc(shell, PI);
    // each panel's outline, seen as it is unrolled (cm round from the middle, height), for one side of the middle
    const outline = (X, th0, s, nk, hem) => { const P = []; for (let i = 0; i <= 16; i++) { const th = lerp(th0, th0 + s * H, i / 16), q = hem(th); P.push([Math.abs(X(th, q)), q]); }
      for (let i = 0; i <= 48; i++) { const q = lerp(hem(th0 + s * H), yT, i / 48); P.push([Math.abs(X(th0 + s * (H - sc(q)), q)), q]); }
      for (let i = 0; i <= 16; i++) { const th = lerp(th0 + s * H, th0, i / 16), q = nk(th); P.push([Math.abs(X(th, q)), q]); } return P; };
    const edgeF = outline(Xf, 0, 1, ynF, () => yHem), edgeB = outline(Xb, PI, -1, ynB, hemB);
    // the ridge between two rows of stitching, as high as `rise` in the middle of the channel
    const rise = 0.42, puffAt = (th, q) => { const back = Math.cos(th) < 0, X = Math.abs((back ? Xb : Xf)(th, q)), f = X / GAP - Math.floor(X / GAP), d = lineDist(back ? edgeB : edgeF, X, q); return rise * Math.pow(Math.sin(PI * f), 0.55) * smooth(0, 2.6, d); };
    const puffed = (th, q) => { const P = shell(th, q), r = puffAt(th, q); if (r < 1e-3) return P; const e = 0.004, a = sub(shell(th + e, q), shell(th - e, q)), b = sub(shell(th, q + 0.2), shell(th, q - 0.2)), n = norm(cross(a, b)); return [P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r]; };
    // flat: the cloth is unrolled from the shell without its ridges (f0 is not used, so the vest still goes round the legs)
    const tc = { f: puffed, flat: shell, orient: 1, yq: true };
    const pieces = [], trims = [], ops = [];
    const fr = (a, b) => [frac(a, yHem, yT), frac(b, yHem, yT)], sideF = fnq(q => H - sc(q), yHem, yT), edge = sd => ({ side: [sd, ...fr(yHem, yU)], arm: [sd, ...fr(yU, yS)], sh: [sd, ...fr(yS, yT)] });
    const panel = { chart: tc, texGrain: true, inside: LINING, nu: 40, nv: 70 };
    pieces.push({ ...panel, id: 'frontL', name: 'Front, left', grain: 0, B: lin([0, yHem], [H, yHem]), T: fnp(0, H, ynF), L: lin([0, yHem], [0, ynF(0)]), R: sideF, segs: { cf: ['L', 0, 1], ...edge('R'), hem: ['B', 0, 1], neck: ['T', 0, 1] } });
    pieces.push({ ...panel, id: 'frontR', name: 'Front, right', grain: 0, B: lin([-H, yHem], [0, yHem]), T: fnp(-H, 0, ynF), L: mir(sideF), R: lin([0, yHem], [0, ynF(0)]), segs: { cf: ['R', 0, 1], ...edge('L'), hem: ['B', 0, 1], neck: ['T', 0, 1] } });
    { const yB = hemB(H), sideB = fnq(q => H + sc(q), yB, yT), fb = (a, b) => [frac(a, yB, yT), frac(b, yB, yT)];
      pieces.push({ ...panel, id: 'back', name: 'Back', grain: PI, nu: 80, B: fnp(H, 3 * H, hemB), T: fnp(H, 3 * H, ynB), L: sideB, R: mir(sideB, PI), segs: { sideL: ['L', ...fb(yB, yU)], armL: ['L', ...fb(yU, yS)], shL: ['L', ...fb(yS, yT)], sideR: ['R', ...fb(yB, yU)], armR: ['R', ...fb(yU, yS)], shR: ['R', ...fb(yS, yT)], hem: ['B', 0, 1], neck: ['T', 0, 1] } }); }

    // Patch pockets, low on each front, cut from the same quilted cloth with its rows lined up with the front's. Each is a rectangle
    // whose upper outer corner is cut away in a slanting curve: that is the mouth, and the hand goes in from the side.
    const qB = yHem + fit.pocket, ph = clamp(0.36 * (yT - yHem), 16, 25), qT = Math.min(qB + ph, yU - 4), qC = lerp(qT, qB, 0.5);
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', xIn = 6, xOut = Math.abs(Xf(sgn * H, qB)) - 2.5, xM = lerp(xIn, xOut, 0.48), at = (x, q) => [arcAngle((th, qq) => sgn * Xf(sgn * th, qq), x, q, 0, PI) * sgn, q];
      // the outer edge: up the side, then the mouth, curving in to the top
      const mid = [(xM + xOut) / 2, (qT + qC) / 2], ctl = [lerp(mid[0], xOut, 0.3), lerp(mid[1], qT, 0.3)], la = (qC - qB) / ((qC - qB) + Math.hypot(xOut - xM, qT - qC)), out = t => { if (t <= la) return at(xOut, lerp(qB, qC, t / la)); const k = (t - la) / (1 - la), m = 1 - k; return at(m * m * xOut + 2 * m * k * ctl[0] + k * k * xM, m * m * qC + 2 * m * k * ctl[1] + k * k * qT); };
      const inner = t => at(xIn, lerp(qB, qT, t)), id = 'pocket' + s, more = { id, name: `Patch pocket, ${sgn > 0 ? 'left' : 'right'}`, chart: tc, texGrain: true, grain: 0, nu: 30, nv: 34, layer: 1.5, layerAt: (u, v) => 0.3 + 0.7 * smooth(0, 0.07, Math.min(u, 1 - u, v, 1 - v)) };   /* it is padded too, and rounds down to its edges */
      if (sgn > 0) pieces.push({ ...more, B: t => at(lerp(xIn, xOut, t), qB), T: t => at(lerp(xIn, xM, t), qT), L: inner, R: out, segs: { inner: ['L', 0, 1], bottom: ['B', 0, 1], top: ['T', 0, 1], outer: ['R', 0, la], mouth: ['R', la, 1] } });
      else pieces.push({ ...more, B: t => at(lerp(xOut, xIn, t), qB), T: t => at(lerp(xM, xIn, t), qT), L: out, R: inner, segs: { inner: ['R', 0, 1], bottom: ['B', 0, 1], top: ['T', 0, 1], outer: ['L', 0, la], mouth: ['L', la, 1] } });
    }

    // Armholes bound with a strip of plain nylon, on the front and the back each
    // The edge runs up the side and then over the top of the shoulder, where a step in height is a long way across the
    // cloth. The binding is laid out along the edge by its length as worn, and its width is measured on the cloth as worn too.
    const evenly = f => { const N = 240, L = [0]; let P = tc.f(...f(0)); for (let i = 1; i <= N; i++) { const Q = tc.f(...f(i / N)); L.push(L[i - 1] + Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2])); P = Q; }
      const g = t => { const l = t * L[N]; let i = 1; while (i < N && L[i] < l) i++; return f((i - 1 + (l - L[i - 1]) / (L[i] - L[i - 1] || 1)) / N); };
      g.across = (c, d, w) => { const e = 0.01, P0 = tc.f(c[0], c[1]), Pa = tc.f(c[0] + e, c[1]), Pb = tc.f(c[0], c[1] + e), A = [0, 1, 2].map(k => (Pa[k] - P0[k]) / e), B = [0, 1, 2].map(k => (Pb[k] - P0[k]) / e), dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
        const T = [0, 1, 2].map(k => A[k] * d[0] + B[k] * d[1]), D0 = [0, 1, 2].map(k => -A[k] * d[1] / Math.max(1, Math.hypot(P0[0], P0[2])) ** 2 + B[k] * d[0]), k0 = dot(D0, T) / (dot(T, T) || 1), D = D0.map((v, k) => v - k0 * T[k]), n = Math.hypot(...D) || 1;
        const aa = dot(A, A), ab = dot(A, B), bb = dot(B, B), da = dot(D, A) * w / n, db = dot(D, B) * w / n, det = aa * bb - ab * ab || 1; return [c[0] + (bb * da - ab * db) / det, c[1] + (aa * db - ab * da) / det]; };
      return g; };
    // a strip along the edge f, on the inward side (as bindAlong in the swimsuits), its width taken across the cloth as worn
    const bindWorn = (f0, inward, spec, w) => { const f = evenly(f0), at = s => { const a = f(Math.max(0, s - 0.01)), b = f(Math.min(1, s + 0.01)); return f.across(f(s), [b[0] - a[0], b[1] - a[1]], inward * w); }, left = inward > 0 ? at : f, right = inward > 0 ? f : at;
      return { chart: tc, grain: f(0.5)[0], nu: 3, nv: 50, layer: 1.1, small: true, full: { seg: 'edge', times: 0.98, w }, B: lin(left(0), right(0)), T: lin(left(1), right(1)), L: left, R: right, segs: { edge: [inward > 0 ? 'R' : 'L', 0, 1], sewn: [inward > 0 ? 'L' : 'R', 0, 1] }, ...spec }; };
    const BIND = { cloth: 'satin', print: 'solid' }, binds = [], bindJ = [];
    for (const [pid, seg, sgn, back] of [['frontL', 'arm', 1, false], ['frontR', 'arm', -1, false], ['back', 'armL', 1, true], ['back', 'armR', -1, true]]) {
      const th = q => back ? (sgn > 0 ? H + sc(q) : 3 * H - sc(q)) : sgn * (H - sc(q)), up = !back === sgn > 0, f = t => { const q = lerp(yU, yS, t); return [th(q), q]; }, id = 'bind' + (back ? 'B' : 'F') + (sgn > 0 ? 'L' : 'R');
      // the strip lies on the panel side of the edge: towards the middle of the front or of the back
      pieces.push(bindWorn(f, up ? 1 : -1, { id, name: `Armhole binding, ${back ? 'back' : 'front'} ${sgn > 0 ? 'left' : 'right'}`, fab: BIND }, 0.9));
      binds.push(id); bindJ.push(J(id + '.edge', `${pid}.${seg}`, 0.8));
    }

    let P0collar;
    // a rib-knit stand collar, folded double, round the neckline and in to the neck
    { const ns = SF.makeShell(body, { ease: 0.9, loose: 0 }), hC = 4, nk = th => Math.cos(th) > 0 ? ynF(th) : ynB(th), c0 = 0.015, c1 = TAU - 0.015;
      // it stands up from the neckline and leans in towards the neck, but by no more than 1.8 cm: below a low front neckline it stands
      // off the throat, as a rib collar does, instead of lying back on the chest as a flat ring
      const stand = (th, v) => { const N0 = shell(th, nk(th) - 0.3), n = outOf(N0), N = [N0[0] + n[0] * 0.3, N0[1], N0[2] + n[2] * 0.3], R = ns(th, N0[1] + hC), dx = R[0] - N[0], dz = R[2] - N[2], l = Math.hypot(dx, dz), m = l > 1.8 ? 1.8 / l : 1, k = 1 - Math.pow(1 - v, 1.5); return [N[0] + dx * m * k, N[1] + hC * v, N[2] + dz * m * k]; };
      P0collar = v => stand(0, v);
      pieces.push({ id: 'collar', name: 'Rib-knit collar', chart: { orient: 1, f: stand }, grain: PI, nu: 90, nv: 10, layer: 0.5, straightU: hC /* cut as a straight strip, so its ribs run straight up */, fab: { cloth: 'ribknit', print: 'solid', colour: '#4a4c52' }, B: lin([c0, 0], [c1, 0]), T: lin([c0, 1], [c1, 1]), L: lin([c0, 0], [c0, 1]), R: lin([c1, 0], [c1, 1]) }); }

    // the zip, from the hem up through the collar, closed, with a brass slider at the top
    { const path = [], q0 = yHem + 0.4, q1 = ynF(0) - 0.4; for (let i = 0; i <= 20; i++) { const q = lerp(q0, q1, i / 20), P = shell(0, q); path.push([0, q, P[2] + 0.45]); }
      for (let i = 1; i <= 6; i++) { const C = P0collar(i / 6 * 0.96); path.push([0, C[1], C[2] + 0.4]); }   /* and on up between the ends of the collar */
      pieces.push({ id: 'zip', name: 'Front zip', kind: 'zip', zipStyle: 'metal', ribbon: true, width: 2.2, nv: 40, path, out: () => [0, 0, 1] });
      const Q = path[path.length - 1]; trims.push({ ...button('pull', 'zip', [0, Q[1] - 1.4, Q[2] + 0.2], [0, 0, 1], 0.85, 'pull'), colour: '#b8923f', dir: [0, -1, 0] }); }

    const LR = f => ['L', 'R'].map(f);
    ops.push(
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['frontL', 'frontR', 'back'], joins: [J('frontL.sh', 'back.shL', 0.3), J('frontR.sh', 'back.shR', 0.3)], note: 'The cloth comes ready quilted: a shiny nylon face, a sheet of polyester wadding and a black nylon back, stitched through in straight channels. The pieces are cut so that the channels run straight down, from the centre front and the centre back. Every seam is sewn through all three layers, which presses the wadding flat along it.' },
      { name: 'Hem the pocket mouths', machine: 'lock', seam: 'hem', bring: ['pocketL', 'pocketR'], stitch: LR(s => ({ e: `pocket${s}.mouth`, in: 0.7 })), note: 'The curved mouth of each pocket is turned in over a facing and topstitched, before the pocket is put on.' },
      { name: 'Sew on the patch pockets', machine: 'lock', seam: 'topstitch', lay: true, stitch: ['L', 'R'].flatMap(s => ['inner', 'top', 'bottom', 'outer'].map(sg => ({ e: `pocket${s}.${sg}`, in: 0.25 }))), note: 'Each pocket is laid on the front with its rows of quilting over the front\'s, and stitched down round its straight sides. The mouth is left open on the slant, so the hand goes in from the side.' },
      { name: 'Side seams', machine: 'lock', seam: 'superimposed', joins: [J('frontL.side', 'back.sideL', 0.3), J('frontR.side', 'back.sideR', 0.3)], note: 'From the armhole down to the hem. The back is cut longer than the front, and its tail rounds up at each side to meet the front\'s hem at the seam.' },
      { name: 'Bind the armholes', machine: 'lock', seam: 'hem', bring: binds, joins: bindJ, stitch: binds.map(b => ({ e: b + '.sewn', in: 0.2 })), note: 'A strip of plain navy nylon is folded over the raw edge of each armhole, through all three layers, and stitched down from the outside. The armholes are cut deep, so the vest goes on over a jacket or a thick shirt.' },
      { name: 'Attach the rib collar', machine: 'overlock4', seam: 'superimposed', bring: ['collar'], stitch: [{ e: 'collar.b', in: 0.3 }, { e: 'collar.t', in: 0.3 }], note: 'A band of grey rib knit, folded double and cut a little shorter than the neckline, is stretched on as it is sewn, so it stands up close round the neck.' },
      { name: 'Set in the front zip', machine: 'lock', seam: 'zip', bring: ['zip', 'pull'], joins: [J('frontL.cf', 'frontR.cf')], stitch: [{ e: 'frontL.cf', in: 0.8 }, { e: 'frontR.cf', in: 0.8 }, { e: 'collar.l', in: 0.8 }, { e: 'collar.r', in: 0.8 }], caught: ['collar.l', 'collar.r'], note: 'An open-ended zip with brass teeth, one tape on each front edge from the hem to the top of the collar, sewn with a zipper foot and topstitched. The ends of the collar are caught in with it.' },
      { name: 'Hem', machine: 'lock', seam: 'hem', stitch: ['frontL.hem', 'frontR.hem', 'back.hem'].map(e => ({ e, in: 1 })), note: 'The face is turned in over the wadding and stitched, so the black nylon of the inside shows just above the hem edge. On the back the hem follows the rounded tail.' });
    return { pieces, trims, ops };
  }
