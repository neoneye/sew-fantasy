  // -------- after the owner's reference photos: black wet-look high-waisted shorts, laced up the back

  // Skin-tight high-waisted shorts on the block of the knit shorts, with a narrow waistband, a seam down the centre front and
  // the centre back, and a short zip up the back seam from the crotch. The back leg is cut high over the cheek. Half way
  // between the back seam and the side seam each half of the back is cut in two from the waistband to the leg, and the cut
  // is left open: a strip of velvet with eyelets is sewn along each of its edges, and a cord is laced criss-cross between
  // them over the bare skin. The opening is narrow under the waistband and wide at the leg.
  // Places on the back are given as centimetres from the back seam as seen from behind, as on the back pockets of jeans.
  function laceupshorts(body, fit) {
    const y = body.y, yc = y.crotch, K = clamp(body.girth(y.hip) / 100, 0.85, 1.35), side = fit.side, len = 1.5;
    const base = trousers(body, { ...fit, length: len, cut: side + len }, { knit: true, high: true, close: true, smooth: true, bandH: 2.5, level: true /* the back below is cut to this hem */ }), get = id => base.pieces.find(p => p.id === id);
    const band = get('band'), yTop = band.B(0.5)[1] + 0.4, yH = yc - len, cut = side + len, sB = frac(yc, yH, yTop), v0 = frac(yc + 2.6, yH, yTop), vZ = frac(yc + 12, yH, yTop);
    // the back leg's hem: as the front's, and lifted over the cheek, most a little in from the inside leg
    const hemB = p => { const t = clamp((1 - p) / 0.5, 0, 1); return yH + cut * (1 - Math.cos(TAU * p)) / 2 + fit.cheek * Math.pow(Math.sin(PI * Math.pow(t, 0.8)), 1.2); };
    const VEL = { cloth: 'velvet', print: 'solid', colour: '#383234' }, CORD = { cloth: 'satin', print: 'solid', colour: '#0a0a0b' }, TAB = { cloth: 'pu', print: 'solid', colour: '#141416' };
    // The waistband is drawn on the legs' own surface, so its lower edge lies on the shorts as they are worn all the way round,
    // only a hair proud of them. On the band's own chart it stood a few millimetres out at the sides and the front, a ledge.
    const chL = get('frontL').chart, chR = get('frontR').chart, onLeg = k => (th, q) => th >= 0 ? chL[k](Math.min(1, th / PI), q) : chR[k](Math.min(1, -th / PI), q);
    const bandOn = { ...band, chart: { orient: 1, yq: true, f0: onLeg('f0'), f: onLeg('f') }, layerAt: () => 0.3 };
    const xi = 8.6 * K, gapTop = 0.5, yS = yTop - 0.4, pieces = base.pieces.filter(p => !/^back/.test(p.id)).map(p => p.id === 'band' ? bandOn : p), trims = [...base.trims], strips = [], eyes = [], cords = [], tabs = [];
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', nm = sgn > 0 ? 'left' : 'right', bk = get('back' + s), ch = bk.chart;
      // the sideways place of the cloth seen from behind, from the back seam (p = 1) out to the side (p = 0.5), at heights a quarter centimetre apart
      const NS = 80, rows = new Map(), xrow = k => { let A = rows.get(k); if (!A) { A = []; for (let i = 0; i <= NS; i++) A.push(sgn * ch.f0(1 - 0.5 * i / NS, k / 4)[0]); rows.set(k, A); } return A; };
      const pRow = (k, x) => { const A = xrow(k); let i = 1; while (i < NS && A[i] < x) i++; return 1 - 0.5 * (i - 1 + clamp((x - A[i - 1]) / Math.max(1e-6, A[i] - A[i - 1]), 0, 1)) / NS; };
      const pAt = (q, x) => { const k = Math.floor(q * 4), t = q * 4 - k; return lerp(pRow(k, x), pRow(k + 1, x), t); };
      // where the leg's hem crosses a line x from the back seam
      const hemOn = X => { let lo = yH - 2, hi = yTop - 2; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (m < hemB(pAt(m, X(m)))) lo = m; else hi = m; } return (lo + hi) / 2; }, hemAt = x => hemOn(() => x);   /* X: the line's place at each height */
      const qI = hemAt(xi), gap = q => gapTop + (fit.gap - gapTop) * (yTop - q) / (yTop - qI), xo = q => xi + gap(q);
      // the two halves of the back. Each runs a millimetre in under the velvet strip on its edge.
      const eI = q => pAt(q, xi - 0.1), eO = q => pAt(q, xo(q) + 0.1), qa = hemAt(xi - 0.1), qb = hemOn(q => xo(q) + 0.1), pa = eI(qa), pb = eO(qb);
      const along = (f, q0) => v => { const q = lerp(q0, yTop, v); return [f(q), q]; }, hemLine = (p0, p1, q0, q1) => u => { const p = lerp(p0, p1, u); return [p, hemB(p) + lerp(q0 - hemB(p0), q1 - hemB(p1), u)]; };
      pieces.push({ ...bk, name: `Back, ${nm}`, nu: 30, B: hemLine(pa, 1, qa, yH), T: lin([eI(yTop), yTop], [1, yTop]), L: along(eI, qa), R: lin([1, yH], [1, yTop]),
        segs: { lace: ['L', 0, 1], inseam: ['R', 0, sB], crotch: ['R', sB, v0], zipped: ['R', v0, vZ], seat: ['R', vZ, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } });
      pieces.push({ ...bk, id: 'hip' + s, name: `Back side, ${nm}`, grain: 0.6, nu: 22, B: hemLine(0.5, pb, yH + cut, qb), T: lin([0.5, yTop], [eO(yTop), yTop]), L: lin([0.5, yH + cut], [0.5, yTop]), R: along(eO, qb),
        segs: { side: ['L', 0, 1], lace: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } });
      // the velvet strips, on a chart of their own: across it, centimetres from the back seam seen from behind (negative, so it runs as the leg's does)
      const sc = { orient: ch.orient, yq: true, f0: (a, q) => ch.f0(pAt(q, -a), q), f: (a, q) => ch.f(pAt(q, -a), q) };
      const nrm = (a, q, rest) => { const f = rest ? sc.f0 : sc.f, n = norm(cross(sub(f(a + 0.3, q), f(a - 0.3, q)), sub(f(a, q + 0.4), f(a, q - 0.4)))); return n[2] > 0 ? n.map(c => -c) : n; };
      const on = (a, q, d, rest) => { const P = (rest ? sc.f0 : sc.f)(a, q), n = nrm(a, q, rest); return [P[0] + n[0] * d, P[1], P[2] + n[2] * d]; };
      const cutOf = (pts, f) => { let L = 0; for (let i = 1; i < pts.length; i++) { const A = f(...pts[i - 1]), B2 = f(...pts[i]); L += Math.hypot(B2[0] - A[0], B2[1] - A[1], B2[2] - A[2]); } return L; };   /* a cord's length at rest, from its places on the chart */
      const strip = (id, name, x0, x1) => {   // x0 at the left edge of the piece, x1 at the right; either may move with the height
        const X0 = typeof x0 === 'function' ? x0 : () => x0, X1 = typeof x1 === 'function' ? x1 : () => x1, q0 = hemOn(X0), q1 = hemOn(X1), h0 = X0(q0), h1 = X1(q1), hx = u => lerp(h0, h1, u);
        pieces.push({ id, name, chart: sc, grain: -(X0(yTop) + X1(yTop)) / 2, nu: 4, nv: 44, layer: 1, fab: VEL,
          B: u => [-hx(u), u <= 0 ? q0 : u >= 1 ? q1 : hemAt(hx(u))], T: lin([-X0(yS), yS], [-X1(yS), yS]),   /* up to the foot of the waistband, which lies closer than they do */
          L: v => { const q = lerp(q0, yS, v); return [-X0(q), q]; }, R: v => { const q = lerp(q1, yS, v); return [-X1(q), q]; } });
        strips.push(id); return { mid: q => (X0(q) + X1(q)) / 2, low: Math.max(q0, q1), foot: hemOn(q => (X0(q) + X1(q)) / 2) };
      };
      const SI = strip('stripIn' + s, `Velvet eyelet strip, inner, ${nm}`, xi, xi - 2), SO = strip('stripOut' + s, `Velvet eyelet strip, outer, ${nm}`, q => xo(q) + 2, xo);
      // eleven pairs of eyelets, level with each other, from under the waistband to just above the leg
      const ne = 11, qE = i => lerp(yTop - 1.2, Math.max(SI.low, SO.low) + 2.5, i / (ne - 1)), at = (k, i) => { const q = qE(i); return [-(k ? SO.mid(q) : SI.mid(q)), q]; };
      for (let i = 0; i < ne; i++) for (const k of [0, 1]) { const [a, q] = at(k, i), P = on(a, q, 0.12), id = `eye${s}${k ? 'o' : 'i'}${i + 1}`; trims.push({ ...button(id, (k ? 'stripOut' : 'stripIn') + s, P, nrm(a, q), 0.36, 'ring'), colour: '#c9ccd2' }); eyes.push(id); }
      // two cords, each from side to side down the eyelets, so they cross between every pair; the second lies a little over the first where they cross
      for (const m of [0, 1]) {
        const path = [], nn = [], spots = [];
        for (let i = 0; i < ne; i++) { const k = (i + m) % 2, [a, q] = at(k, i); spots.push([a, q, 0.62]);
          if (i + 1 < ne) { const [a2, q2] = at(1 - k, i + 1); for (const t of [0.25, 0.5, 0.75]) spots.push([lerp(a, a2, t), lerp(q, q2, t), 0.7 + 0.22 * m * Math.sin(PI * t)]); } }
        for (const [a, q, d] of spots) { path.push(on(a, q, d)); nn.push(nrm(a, q)); }
        const id = `cord${s}${m + 1}`; pieces.push({ id, name: `Lacing cord, ${nm}`, ribbon: true, width: 0.32, nv: 160, small: true, fab: CORD, path, cut: cutOf(spots, (a, q, d) => on(a, q, d, true)), out: P => { let b = 1e9, o = nn[0]; path.forEach((Q, j) => { const d = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]); if (d < b) { b = d; o = nn[j]; } }); return o; } }); cords.push(id);
      }
      // a small tab of the coated cloth on the foot of each strip, flush with the leg, held by a black stud
      for (const [S, k] of [[SI, 'i'], [SO, 'o']]) { const q0 = S.foot, a = -S.mid(q0), id = `tab${s}${k}`, n = nrm(a, q0); const spots = [[a, q0 + 1.6, 0.4], [a, q0 + 0.8, 0.4], [a, q0 + 0.05, 0.4]]; pieces.push({ id, name: 'Tab', ribbon: true, width: 1.5, nv: 6, small: true, fab: TAB, path: spots.map(c => on(...c)), cut: cutOf(spots, (a2, q, d) => on(a2, q, d, true)), out: () => n }); tabs.push(id);
        trims.push({ ...button('stud' + s + k, id, on(a, q0 + 0.75, 0.25), n, 0.28, 'snap'), colour: '#18181a' }); }
    }
    // a black zip up the back seam from the crotch, about ten centimetres
    { const ch = get('backL').chart, zp = []; let nz = [0, 0, -1]; for (let i = 0; i <= 14; i++) { const q = lerp(yc + 2.6, yc + 12, i / 14), P = ch.f(0.999, q), A = ch.f(0.999, q + 0.3), B2 = ch.f(0.999, q - 0.3), t = norm(sub(A, B2)); let n = norm(cross(t, [1, 0, 0])); if (n[2] > 0) n = n.map(c => -c); if (i === 3) nz = n; zp.push([0, P[1] + n[1] * 0.35, P[2] + n[2] * 0.35]); }
      pieces.push({ id: 'zip', name: 'Back zip', kind: 'zip', black: true, ribbon: true, width: 1.1, nv: 24, path: zp, out: () => nz });
      trims.push({ ...button('pull', 'zip', zp[1], nz, 0.36, 'pull'), colour: '#2a2a2e', dir: norm(sub(zp[4], zp[0])) }); }
    const LR = f => ['L', 'R'].flatMap(f), hems = LR(s => [`front${s}.hem`, `back${s}.hem`, `hip${s}.hem`]);
    const ops = [
      { name: 'Sew the velvet strips along the openings', machine: 'lock', seam: 'topstitch', lay: true, bring: ['backL', 'backR', 'hipL', 'hipR', ...strips], stitch: strips.flatMap(id => [{ e: id + '.l', in: 0.2, s: [0.03, 0.98] }, { e: id + '.r', in: 0.2, s: [0.03, 0.98] }]), caught: [...LR(s => [`back${s}.lace`, `hip${s}.lace`]), ...strips.flatMap(id => [id + '.t', id + '.b'])], note: 'Each half of the back is cut in two from the waist to the leg, and the cut is not sewn up. A strip of black stretch velvet two centimetres wide is laid along each edge of it, on the outside, and stitched down along both its edges, so that the raw edge of the coated cloth is hidden under it. Coated cloth keeps every needle hole: the strips are held with clips, not pins.' },
      { name: 'Set the eyelets', machine: null, seam: 'button', bring: eyes, note: 'Eleven small silver eyelets are pressed through the middle of each strip and the coated cloth under it, level with those on the other strip.' },
      { name: 'Centre front and centre back seams', machine: 'overlock4', seam: 'superimposed', bring: ['frontL', 'frontR'], joins: [J('frontL.rise', 'frontR.rise'), J('backL.seat', 'backR.seat'), J('backL.crotch', 'backR.crotch')], note: 'Plain seams from the waist to the crotch; there is no fly. The back seam is left open from 2.6 cm to 12 cm above the crotch, for the zip.' },
      { name: 'Set the zip into the back seam', machine: 'lock', seam: 'zip', bring: ['zip', 'pull'], caught: ['backL.zipped', 'backR.zipped'], stitch: LR(s => ({ p: 'back' + s, uv: [[0.975, v0], [0.975, vZ]] })), note: 'A short black zip goes up the back seam from the crotch. Its tape does not stretch, so this is the one place sewn with a plain lockstitch, with a zipper foot.' },
      { name: 'Inside leg seam', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`front${s}.inseam`, `back${s}.inseam`, 0.25)]), note: 'One short run from leg to leg through the crotch.' },
      { name: 'Side seams', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`front${s}.side`, `hip${s}.side`)]), note: 'From the waist to the leg.' },
      { name: 'Attach the waistband', machine: 'overlock4', seam: 'elastic', bring: ['band'], stitch: [{ e: 'band.b', in: 0.35 }], note: 'A narrow doubled band of the same cloth with a thin elastic inside, cut a little shorter than the waist. It runs on over the tops of the openings and closes them.' },
      { name: 'Coverstitch the leg hems', machine: 'cover', seam: 'hem', stitch: hems.map(e => ({ e, in: 0.9, rows: 2 })), note: 'The leg is turned up once and coverstitched, which stretches with the cloth. At the openings the hem runs on under the velvet strips.' },
      { name: 'Lace the back', machine: null, seam: 'button', bring: [...cords, ...tabs, ...LR(s => [`stud${s}i`, `stud${s}o`])], note: 'A round black cord is laced criss-cross through each pair of strips from the top down, over the bare skin, and its ends are fastened inside. At the foot of each strip a small tab of the coated cloth is laid over the end, flush with the leg, and held with a black stud.' },
    ];
    return { pieces, trims, ops, legs: base.legs };
  }
