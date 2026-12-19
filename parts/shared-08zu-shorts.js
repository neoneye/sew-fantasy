  // -------- after the owner's reference photos: black faux leather shorts with a studded turned-down waistband, black faux leather
  // shorts with lace sides, pink satin knickers with flowered sides, a white playsuit of straps, and a shiny black hooded jumpsuit

  // On a leg of a pair of trousers (its chart ch, side sgn): the way out of the cloth at a place, and a place d outside it
  function legOut(ch, sgn) {
    const nrm = (p, q) => { const n = norm(cross(sub(ch.f(p + 0.012, q), ch.f(p - 0.012, q)), sub(ch.f(p, q + 0.5), ch.f(p, q - 0.5)))), r = [sgn * Math.sin(PI * p), 0, Math.cos(PI * p)]; return n[0] * r[0] + n[2] * r[2] < 0 ? n.map(c => -c) : n; };
    return { nrm, on: (p, q, d) => { const P = ch.f(p, q), n = nrm(p, q); return [P[0] + n[0] * d, P[1] + n[1] * d, P[2] + n[2] * d]; } };
  }
  // how many centimetres of cloth there are to one unit across a leg's chart, from a to b at the height q
  const legSpan = (ch, q, a, b) => { let L = 0, A = ch.f0(a, q); for (let i = 1; i <= 16; i++) { const B = ch.f0(lerp(a, b, i / 16), q); L += Math.hypot(B[0] - A[0], B[2] - A[2]); A = B; } return L / Math.abs(b - a); };

  // Low shorts in faux leather with a deep waistband that is turned down over them, set with three rows of domed studs all round.
  function studshorts(body, fit) {
    const G = trousers(body, { length: fit.length, cut: fit.cut, rise: fit.rise, ease: fit.ease }, { knit: true, high: true, close: true, bandH: 1.4 }), get = id => G.pieces.find(p => p.id === id);
    const band = get('band'), yT = band.T(0)[1], yF = yT - fit.fold, chL = get('frontL').chart, chR = get('frontR').chart;
    // the turned-down band lies on the shorts themselves, a little off them, and stands out a hair more at its free edge
    const leg = th => th >= 0 ? [chL, 1, Math.min(1, th / PI)] : [chR, -1, Math.min(1, -th / PI)], onLeg = k => (th, q) => { const [ch, sgn, p] = leg(th), P = ch[k](p, q); if (k === 'f0') return P; const n = legOut(ch, sgn).nrm(p, q), d = 0.22 + 0.2 * frac(q, yT, yF); return [P[0] + n[0] * d, P[1], P[2] + n[2] * d]; };
    const fc = { orient: 1, yq: true, f0: onLeg('f0'), f: onLeg('f') }, E = PI - 0.004;
    G.pieces.push({ id: 'fold', name: 'Turned-down waistband', chart: fc, grain: 0, nu: 90, nv: 10, layer: 0.6, rot: true, B: lin([-E, yF], [E, yF]), T: lin([-E, yT], [E, yT]), L: lin([-E, yF], [-E, yT]), R: lin([E, yF], [E, yT]), segs: { free: ['B', 0, 1], sewn: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } });
    // studs: three rows, evenly spaced over the cloth, the middle row set between those of the other two
    const studs = [], rows = [yT - 1.3, (yT + yF) / 2, yF + 1.3];
    rows.forEach((q, r) => { const N = 240, acc = [0]; let A = fc.f(-E, q); for (let i = 1; i <= N; i++) { const Bp = fc.f(lerp(-E, E, i / N), q); acc.push(acc[i - 1] + Math.hypot(Bp[0] - A[0], Bp[2] - A[2])); A = Bp; }
      const n = Math.max(8, Math.round(acc[N] / fit.space)), thAt = d => { let i = 1; while (i < N && acc[i] < d) i++; return lerp(-E, E, (i - 1 + clamp((d - acc[i - 1]) / Math.max(1e-6, acc[i] - acc[i - 1]), 0, 1)) / N); };
      for (let k = 0; k < n; k++) { const th = thAt(acc[N] * (k + (r === 1 ? 0.5 : 0) + 0.25) / n), [ch, sgn, p] = leg(th), nn = legOut(ch, sgn).nrm(p, q), P = fc.f(th, q), id = `stud${r + 1}_${k + 1}`; G.trims.push({ ...button(id, 'fold', [P[0] - nn[0] * 0.2, P[1], P[2] - nn[2] * 0.2], nn, 0.36, 'snap'), colour: '#c9ccd2' }); studs.push(id); } });
    const bi = G.ops.findIndex(o => /waistband/.test(o.name));
    G.ops.splice(bi, 1, { name: 'Set the studs in the waistband', machine: null, seam: 'button', bring: ['fold', ...studs], note: `The deep waistband is a strip of the same cloth, ${Math.round(2 * fit.fold + 3)} cm wide, folded double along what will be its lower edge. ${studs.length} domed studs are pressed through its outer layer only, in three rows, before it is sewn on: their prongs are bent over inside the fold and never touch the skin.` },
      { name: 'Join the waistband into a ring', machine: 'overlock4', seam: 'superimposed', joins: [J('fold.l', 'fold.r')], note: 'The seam is at the centre back.' },
      { name: 'Sew the waistband on and turn it down', machine: 'overlock4', seam: 'elastic', bring: ['band'], stitch: [{ e: 'band.b', in: 0.35 }], caught: ['fold.sewn', 'fold.free', 'band.t'], note: 'Both raw edges of the folded strip are sewn to the top of the shorts in one seam, with a narrow elastic, from the inside. The band is then turned down over the outside, where it covers the seam and hangs free over the hips. Coated cloth keeps every needle hole, so the seam is held with clips, not pins.' });
    return G;
  }

  // High-waisted shorts in faux leather with a panel of lace let into each side: a point under the waistband that widens to
  // the leg, where its scalloped edge hangs a little below the hem. A row of metal studs runs along each edge of the lace.
  function lacesideshorts(body, fit) {
    const G = trousers(body, { length: fit.length, cut: fit.cut, rise: fit.rise, ease: fit.ease }, { knit: true, high: true, close: true, bandH: 4.5 }), get = id => G.pieces.find(p => p.id === id), LACE = { cloth: 'net', print: 'finelace', colour: '#0b0b0d' };
    const yT = get('frontL').T(1)[1], pieces = [], studs = [], laces = [], LR = f => ['L', 'R'].flatMap(f);
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', sn = sgn > 0 ? 'left' : 'right', fr = get('front' + s), bk = get('back' + s), ch = fr.chart, O = legOut(ch, sgn);
      const hemQ = p => p <= 0.5 ? fr.B(2 * p)[1] : bk.B(2 * (p - 0.5))[1], yS = hemQ(0.5);
      // the width of the lace on each side of the side line, in centimetres over the cloth: next to nothing at the top
      const kF = q => legSpan(ch, q, 0.3, 0.5), kB = q => legSpan(ch, q, 0.5, 0.7), kf0 = kF(yS), kf1 = kF(yT), kb0 = kB(yS), kb1 = kB(yT), w = (q, full) => lerp(0.5, full, Math.pow(clamp((yT - q) / (yT - yS), 0, 1.4), 0.85));
      const pF = q => { const t = frac(q, yS, yT); return 0.5 - w(q, fit.front) / lerp(kf0, kf1, t); }, pK = q => { const t = frac(q, yS, yT); return 0.5 + w(q, fit.back) / lerp(kb0, kb1, t); };
      let qa = yS, qb = yS; for (let i = 0; i < 12; i++) { qa = hemQ(pF(qa)); qb = hemQ(pK(qb)); }
      const pa = pF(qa), pb = pK(qb), eF = fnq(pF, qa, yT), eK = fnq(pK, qb, yT);
      pieces.push({ ...fr, B: u => fr.B(u * pa / 0.5), T: u => fr.T(u * pF(yT) / 0.5), R: eF, segs: { inseam: fr.segs.inseam, rise: fr.segs.rise, lace: ['R', 0, 1], hem: ['B', 0, 1], waist: ['T', 0, 1] } });
      pieces.push({ ...bk, B: u => bk.B(lerp((pb - 0.5) / 0.5, 1, u)), T: lin([pK(yT), yT], [1, yT]), L: eK, segs: { lace: ['L', 0, 1], inseam: bk.segs.inseam, seat: bk.segs.seat, hem: ['B', 0, 1], top: ['T', 0, 1] } });
      // the lace: its lower edge is the scalloped edge of the lace itself, and hangs below the hem of the shorts
      const sc = Math.max(3, Math.round((fit.front + fit.back) / 2.6));
      pieces.push({ id: 'lace' + s, name: `Lace side panel, ${sn}`, chart: ch, grain: 0.5, nu: 12 * sc, nv: 44, fab: LACE, free: ['b'], B: u => { const p = lerp(pa, pb, u), e = Math.pow(Math.sin(PI * u), 0.35); return [p, lerp(lerp(qa, qb, u), hemQ(p), e) - e * (fit.drop - 0.55 * Math.pow(Math.abs(Math.sin(PI * sc * u)), 0.6))]; }, T: lin([pF(yT), yT], [pK(yT), yT]), L: eF, R: eK, segs: { f: ['L', 0, 1], k: ['R', 0, 1], b: ['B', 0, 1], t: ['T', 0, 1] } }); laces.push('lace' + s);
      // the studs, on the coated cloth beside the seam
      for (const [k, pE, q0, host, sd] of [['f', pF, qa, 'front' + s, -1], ['k', pK, qb, 'back' + s, 1]]) { const n = Math.max(4, Math.round((yT - q0) / fit.space)); for (let i = 0; i < n; i++) { const q = lerp(q0 + 0.7, yT - 0.9, i / (n - 1)), p = pE(q) + sd * 0.55 / legSpan(ch, q, 0.4, 0.6), id = `stud${s}${k}${i + 1}`; G.trims.push({ ...button(id, host, O.on(p, q, -0.2), O.nrm(p, q), 0.33, 'ball'), colour: '#d3d6dc' }); studs.push(id); } }
    }
    for (const p of G.pieces) if (!/^(front|back)[LR]$/.test(p.id)) pieces.push(p);
    const si = G.ops.findIndex(o => o.name === 'Side seams');
    G.ops.splice(si, 1, { name: 'Set in the lace side panels', machine: 'lock', seam: 'superimposed', bring: laces, joins: LR(s => [J(`lace${s}.f`, `front${s}.lace`, 0.3), J(`lace${s}.k`, `back${s}.lace`, 0.3)]), caught: laces.map(l => l + '.t'), note: 'There is no side seam. A panel of stretch lace, cut with its scalloped edge at the leg, is sewn in between the front and the back on each side. The coated cloth is laid over the edge of the lace and stitched down once from the right side, so that its cut edge, which does not fray, is the edge of the seam. Coated cloth keeps every needle hole: it is held with clips, not pins.' });
    G.ops.push({ name: 'Set the studs', machine: null, seam: 'button', bring: studs, note: `${studs.length} round metal studs, pressed through the coated cloth and its seam allowance beside each edge of the lace. They also keep the allowance lying flat.` });
    return { ...G, pieces };
  }

  // Loose satin knickers: a plain middle panel in front that narrows to the crotch, a flowered panel on each side of it, a plain
  // back, a strip of lace over the seam between the panels and over each side seam, a wide lace round the legs, a gathered
  // elastic waist and a small satin bow at the centre front.
  function floralknickers(body, fit) {
    const y = body.y, LACE = { cloth: 'net', print: 'finelace', colour: '#f58fb8' }, FLOWER = { cloth: 'satin', print: 'redroses' }, RIBBON = { cloth: 'satin', print: 'solid' };
    const G = trousers(body, { length: fit.length, hem: fit.width, rise: fit.rise, ease: 1.2, cut: fit.cut }, { knit: true, high: true, wide: true, openH: Math.max(4, fit.length + 1), smooth: true, even: true, gathered: true, bandH: 1.8 }), get = id => G.pieces.find(p => p.id === id), LR = f => ['L', 'R'].flatMap(f);
    const lace = legEdging(G, body, 'Lace of the leg', { n: 70, wide: fit.lace, times: 1.12, fab: LACE, amp: 0.15, lift: 0.15, scal: 26, nw: 8 });
    const pieces = [], strips = [], yT = get('frontL').T(1)[1];
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', sn = sgn > 0 ? 'left' : 'right', fr = get('front' + s), ch = fr.chart, O = legOut(ch, sgn), hemQ = p => fr.B(2 * p)[1];
      // the panel seam is placed as it is seen from in front: a share of the way from the middle (below the crotch, from the inside of the leg) out to the side
      const xAt = (p, q) => Math.abs(ch.f0(p, q)[0]), yLow = hemQ(0), memo = new Map(), pS = q => { const k = Math.round(q * 50); let v = memo.get(k); if (v === undefined) { const a = xAt(0, q), X = lerp(a, xAt(0.5, q), lerp(fit.low, fit.high, Math.pow(frac(q, yLow, yT), 0.8)) / 100); let lo = 0, hi = 0.5; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (xAt(m, q) < X) lo = m; else hi = m; } memo.set(k, v = (lo + hi) / 2); } return v; };
      let q0 = yLow; for (let i = 0; i < 8; i++) q0 = hemQ(pS(q0));
      const seam = fnq(pS, q0, yT), u0 = pS(q0) / 0.5, u1 = pS(yT) / 0.5;
      pieces.push({ ...fr, name: `Front, middle, ${sn}`, nu: 30, B: u => fr.B(u * u0), T: u => fr.T(u * u1), R: seam, segs: { inseam: fr.segs.inseam, rise: fr.segs.rise, prin: ['R', 0, 1], hem: ['B', 0, 1], waist: ['T', 0, 1] } });
      pieces.push({ ...fr, id: 'side' + s, name: `Flowered side panel, ${sn}`, grain: 0.4, nu: 30, fab: FLOWER, B: u => fr.B(lerp(u0, 1, u)), T: u => fr.T(lerp(u1, 1, u)), L: seam, R: fr.R, segs: { prin: ['L', 0, 1], side: ['R', 0, 1], hem: ['B', 0, 1], waist: ['T', 0, 1] } });
      // the strips of lace, over the panel seam and over the side seam
      for (const [k, nm, pE, qa] of [['P', 'panel seam', pS, q0], ['S', 'side seam', () => 0.5, hemQ(0.5)]]) { const path = [], nn = []; for (let i = 0; i <= 30; i++) { const q = lerp(qa + 0.2, yT - 0.2, i / 30), p = pE(q); path.push(O.on(p, q, 0.3)); nn.push(O.nrm(p, q)); }
        const id = `strip${k}${s}`; strips.push(id); pieces.push({ id, name: `Lace over the ${nm}, ${sn}`, ribbon: true, width: fit.strip, nv: 60, small: true, fab: LACE, path, cut: yT - qa, out: P => { let b = 1e9, o = nn[0]; path.forEach((Q, j) => { const d = Math.hypot(Q[0] - P[0], Q[1] - P[1], Q[2] - P[2]); if (d < b) { b = d; o = nn[j]; } }); return o; } }); }
    }
    for (const p of G.pieces) if (!/^front[LR]$/.test(p.id)) pieces.push(p);
    // the bow: two loops, two short ends and a knot, of narrow satin ribbon
    const band = get('band'), cb = band.chart.f(0, (band.B(0.5)[1] + band.T(0)[1]) / 2 - 2.2), bz = cb[2] + 0.9, at = (x, q, d = 0) => [1.35 * x, cb[1] + 1.35 * q, bz + d], bow = [];
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R';
      bow.push({ id: 'bowLoop' + s, name: 'Bow, loop', ribbon: true, width: 1.1, nv: 24, small: true, fab: RIBBON, out: () => [0, 0, 1], path: [[0, 0], [1.3, 0.75], [2.7, 0.95], [3.3, 0.1], [2.7, -0.75], [1.3, -0.6], [0, 0]].map(([x, q], i) => at(sgn * x, q, 0.25 * Math.sin(PI * i / 6))) });
      bow.push({ id: 'bowEnd' + s, name: 'Bow, end', ribbon: true, width: 1.1, nv: 10, small: true, fab: RIBBON, out: () => [0, 0, 1], path: [[0.1, -0.1], [0.9, -1.5], [1.5, -3.1]].map(([x, q]) => at(sgn * x, q, 0.1)) }); }
    bow.push({ id: 'bowKnot', name: 'Bow, knot', ribbon: true, width: 0.9, nv: 4, small: true, fab: RIBBON, out: () => [0, 0, 1], path: [-0.55, 0, 0.55].map(d => at(0, d, 0.45 - 0.5 * d * d)) });
    pieces.push(...bow);
    const hemI = G.ops.findIndex(o => /leg hems/.test(o.name)), ops = asWoven(G.ops.filter((o, i) => i !== hemI)).map(o => o.name === 'Side seams' ? { ...o, joins: LR(s => [J(`side${s}.side`, `back${s}.side`)]) } : o);
    ops.unshift({ name: 'Join the flowered panels to the front', machine: 'lock', seam: 'felled', bring: LR(s => ['front' + s, 'side' + s]), joins: LR(s => [J(`front${s}.prin`, `side${s}.prin`, 0.3)]), note: 'The front of each leg is cut in two: a plain panel in the middle and a printed one at the side. Satin frays and shows every unpicked stitch, so the seam is sewn once, as a French seam.' });
    ops.push({ name: 'Sew the lace over the seams', machine: 'zigzag', seam: 'topstitch', lay: true, bring: strips, stitch: strips.flatMap(i => [{ e: i + '.l', in: 0.15 }, { e: i + '.r', in: 0.15 }]), note: 'A strip of lace is laid over each panel seam and each side seam, from the waist to the leg, and held along both its edges with a narrow zigzag.' },
      { name: 'Sew the lace on round the legs', machine: 'zigzag', seam: 'elastic', bring: lace, joins: LR(s => [J(`edgeF${s}.sewn`, `front${s}.hem+side${s}.hem`, 1), J(`edgeB${s}.sewn`, `back${s}.hem`, 1)]), caught: frillEnds(lace), note: 'A wide lace with a scalloped edge, eased on a little so it lies flat round the curve of the leg, and sewn with a small zigzag. It covers the ends of the strips of lace. The raw edge behind it is trimmed away.' },
      { name: 'Sew on the bow', machine: null, seam: 'button', bring: bow.map(p => p.id), note: 'A bow tied of narrow satin ribbon, sewn by hand to the centre front of the waist.' });
    return { pieces, trims: G.trims, ops, legs: G.legs };
  }

  // A playsuit of straps, in a firm white stretch cloth: low shorts, a strapless bandeau, a collar round the neck, and bands
  // between them. One strap runs down the centre front from the collar to the shorts and one down the centre back; across
  // them lie a band over the tops of both arms, a short strap from the centre front out to each side of the bandeau, and a
  // band round the waist. The waistband of the shorts is joined to them in the middle only, front and back: at the sides
  // there is a slit between the two.
  function strapplaysuit(body, fit) {
    const y = body.y, H = PI / 2, w = fit.strap, E = PI - 0.004, LR = f => ['L', 'R'].flatMap(f);
    const G = trousers(body, { length: fit.length, cut: fit.cut, rise: fit.rise, ease: 0.4 }, { knit: true, high: true, close: true, bandH: w }), get = id => G.pieces.find(p => p.id === id);
    const band = get('band'), yTop = band.B(0.5)[1] + 0.4, yBT = band.T(0)[1], slit = p => fit.slit * smooth(0.13, 0.21, p) * smooth(0.87, 0.79, p);
    for (const s of ['L', 'R']) { const fr = get('front' + s), bk = get('back' + s); Object.assign(fr, { T: u => [0.5 * u, yTop - slit(0.5 * u)], R: lin([0.5, fr.R(0)[1]], [0.5, yTop - fit.slit]) }); Object.assign(bk, { T: u => [0.5 + 0.5 * u, yTop - slit(0.5 + 0.5 * u)], L: lin([0.5, bk.L(0)[1]], [0.5, yTop - fit.slit]) }); }
    band.name = 'Hip band';
    const shell = SF.makeShell(body, { ease: 0.35, loose: 0, soft: true }), tc = torsoChart(shell), pieces = [...G.pieces], sg4 = { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] };
    const ring = (id, name, q0, q1, nv, chart = tc, more = {}) => ({ id, name, chart, grain: 0, nu: 84, nv, layer: 0.3, rot: true, B: lin([-E, q0], [E, q0]), T: lin([-E, q1], [E, q1]), L: lin([-E, q0], [-E, q1]), R: lin([E, q0], [E, q1]), segs: sg4, ...more });
    // the bandeau and the band round the waist
    const yB0 = y.under - 1.5, yB1 = Math.min(y.bust + fit.top, y.armpit - 1), yM = (yB0 + yBT) / 2 + 0.5;
    pieces.push({ ...ring('bandeau', 'Bandeau', yB0, yB1, 22), rot: false }, ring('waist', 'Waist band', yM - w / 2, yM + w / 2, 5));
    // the collar: a straight band round the neck (as on the laced halter)
    const yc0 = y.neck - 1.2, yc1 = yc0 + fit.collar, ns = SF.makeShell(body, { ease: 0.8, loose: 0 }), yN = y.neck + 0.6, cN = lerp3(ns(0, yN), ns(PI, yN), 0.5);
    const cs = (th, q) => { const P = ns(th, Math.max(q, yN)), k = 1 + 0.16 * smooth(yN, yc0, q); return [cN[0] + (P[0] - cN[0]) * k, q, cN[2] + (P[2] - cN[2]) * k]; };
    pieces.push(ring('collar', 'Collar', yc0, yc1, 5, torsoChart(cs), { nu: 44, layer: 1 }));
    // the band over the tops of the arms: it takes the outline of the body and both upper arms together, and rides a little higher over the arms
    const yO = y.armpit + fit.up, qO = th => yO + 1.2 * Math.pow(Math.sin(th), 2), hull = armsHull(body, yO + w / 2 + 3, yO - w / 2 - 2, 0.55), F = SF.shoulderField(body);
    const hc = { orient: 1, yq: true, f: (th, q) => { const r = hull(th, q), P = [Math.sin(th) * r, q, Math.cos(th) * r], sgn = P[0] >= 0 ? 1 : -1; return F.hang[sgn] < 1 ? lerp3(clearOf(F, sgn, P, 0.3, true), P, F.hang[sgn]) : P; } };
    pieces.push({ ...ring('shoulder', 'Band over the arms', 0, 0, 5, hc, { nu: 110, layer: 0.5 }), B: u => { const th = lerp(-E, E, u); return [th, qO(th) - w / 2]; }, T: u => { const th = lerp(-E, E, u); return [th, qO(th) + w / 2]; }, L: lin([-E, qO(E) - w / 2], [-E, qO(E) + w / 2]), R: lin([E, qO(E) - w / 2], [E, qO(E) + w / 2]) });
    // the straps down the centre front and the centre back, over all of these
    // They lie on the body itself; only over the bandeau do they span from breast to breast as it does
    const plain = SF.makeShell(body, { ease: 0.4, loose: 0 }), kS = q => smooth(yB1 + 5, yB1 + 0.5, q) * smooth(yB0 - 5, yB0 - 0.5, q), ss = (th, q) => lerp3(plain(th, q), shell(th, q), kS(q)), sc = torsoChart(ss);
    const aF = q => angX(ss, q, w / 2), aB = q => angOut(ss, q, w / 2, true), q0 = yBT - 0.6, q1 = yc0 + 0.6;
    pieces.push({ id: 'stripF', name: 'Centre front strap', chart: sc, grain: 0, nu: 6, nv: 110, layer: 0.9, B: lin([-aF(q0), q0], [aF(q0), q0]), T: lin([-aF(q1), q1], [aF(q1), q1]), L: mir(fnq(aF, q0, q1)), R: fnq(aF, q0, q1), segs: sg4 },
      { id: 'stripB', name: 'Centre back strap', chart: sc, grain: PI, nu: 6, nv: 110, layer: 0.9, B: lin([PI - aB(q0), q0], [PI + aB(q0), q0]), T: lin([PI - aB(q1), q1], [PI + aB(q1), q1]), L: fnq(q => PI - aB(q), q0, q1), R: fnq(q => PI + aB(q), q0, q1), segs: sg4 });
    // a short strap from the centre front, under the band over the arms, out and down to the top of the bandeau on each side
    const along = (f, ww) => { const R = s => { const P = shell(...f(s)); return Math.max(3, Math.hypot(P[0], P[2])); }, off = (s, k) => { const a = f(Math.max(0, s - 0.02)), b = f(Math.min(1, s + 0.02)), c = f(s), r = R(s), dx = (b[0] - a[0]) * r, dq = b[1] - a[1], l = Math.hypot(dx, dq) || 1; return [c[0] - k * dq / l * ww / 2 / r, c[1] + k * dx / l * ww / 2]; }; return { L: s => off(s, 1), R: s => off(s, -1), B: lin(off(0, 1), off(0, -1)), T: lin(off(1, 1), off(1, -1)) }; };
    const xD = (body.M.bustDist ?? 18) / 2 + fit.out, qD = Math.min(yO - w / 2 + 0.6, y.neck - 5), aD = angX(shell, yB1, xD);
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) pieces.push({ id: 'diag' + s, name: `Slanting strap, ${sn}`, chart: tc, grain: sgn * 0.5, nu: 5, nv: 36, layer: 0.6, ...along(lin([sgn * aD, yB1 - 0.8], [sgn * 0.02, qD]), 0.8 * w), segs: sg4 });
    const ops = [...G.ops.map(o => /waistband/.test(o.name) ? { ...o, name: 'Sew the hip band on at the centre front and back', note: 'The hip band is a doubled strip of the cloth, joined into a ring. The top of the shorts is cut down by the depth of the slit from a little way out of the middle, front and back, round the sides; it is sewn to the band in the middle only, and the cut-down edge is turned in and coverstitched.' } : o),
      { name: 'Make the bandeau', machine: 'overlock4', seam: 'superimposed', bring: ['bandeau'], joins: [J('bandeau.l', 'bandeau.r')], stitch: [{ e: 'bandeau.t', in: 1, rows: 2 }, { e: 'bandeau.b', in: 1, rows: 2 }], note: 'A tube of the doubled cloth with a seam at the centre back. A narrow elastic is caught in each edge as it is turned in and coverstitched; clear silicone tape inside the top edge keeps it up.' },
      { name: 'Close the bands into rings', machine: 'overlock4', seam: 'superimposed', bring: ['waist', 'shoulder', 'collar'], joins: [J('waist.l', 'waist.r'), J('shoulder.l', 'shoulder.r')], caught: ['collar.l', 'collar.r', ...['waist', 'shoulder', 'collar'].flatMap(i => [i + '.t', i + '.b'])], note: 'Every band is a strip of the cloth folded double and sewn into a tube, with its seam turned to the inside, so its edges are folds and need no hem. The waist band and the band over the arms are closed at the centre back. The collar closes at the nape with two hooks and eyes.' },
      { name: 'Sew on the centre straps', machine: 'lock', seam: 'topstitch', lay: true, bring: ['stripF', 'stripB'], stitch: ['stripF', 'stripB'].flatMap(i => [{ e: i + '.b', in: 0.3 }, { e: i + '.t', in: 0.3 }]), caught: ['stripF.l', 'stripF.r', 'stripB.l', 'stripB.r'], note: 'One strap down the front and one down the back, from the collar to the hip band. Each is laid over the bands and the bandeau and stitched to them in a square where it crosses: these stitched squares are all that holds the playsuit together.' },
      { name: 'Sew on the slanting straps', machine: 'lock', seam: 'topstitch', lay: true, bring: ['diagL', 'diagR'], stitch: LR(s => [{ e: `diag${s}.b`, in: 0.3 }, { e: `diag${s}.t`, in: 0.3 }]), caught: LR(s => [`diag${s}.l`, `diag${s}.r`]), note: 'A short strap on each side, from the centre strap, where the band over the arms crosses it, out and down to the top edge of the bandeau. Its upper end is tucked under the centre strap.' }];
    return { pieces, trims: G.trims, ops, legs: G.legs };
  }

  // A shiny black jumpsuit with a hood, loose all over: a top that blouses over a shirred elastic waist, long full sleeves and
  // full legs, each drawn in by an elastic at its end, and a zip from the neck down to below the hip.
  function pvcjumpsuit(body, fit) {
    const y = body.y, H = PI / 2, LR = f => ['L', 'R'].flatMap(f), trims = [];
    const G = trousers(body, { length: fit.length, hem: fit.hem, rise: 0, ease: fit.ease }, { knit: true, long: true, high: true, wide: 'balloon', cinch: 0.56, cinchH: 13, smooth: true, gathered: true, ankle: true, bandH: fit.waist }), get = id => G.pieces.find(p => p.id === id);
    const band = get('band'), yW1 = band.T(0)[1], yW0 = band.B(0.5)[1], yHem = yW1 - 0.5; band.name = 'Shirred waistband'; band.nv = 8;
    // the shirring: three rows of elastic, with the cloth puffing out a little between them
    { const c = band.chart; band.chart = { ...c, f: (th, q) => { const P = c.f(th, q), n = outOf(P), g = 0.3 * Math.pow(Math.abs(Math.sin(PI * 3 * frac(q, yW0, yW1))), 0.7); return [P[0] + n[0] * g, P[1], P[2] + n[2] * g]; } }; }
    const shell = blousedShell(body, yHem, { ease: fit.ease + 1, loose: 1, close: fit.ease + 0.4, closeLoose: 0.5, puff: 1.1, rise: 13, draw: 0.9, gather: 0.35 }), B = softBlock(body, { shell, yHem, neck: 2.6, neckB: 1, nk: 2.4, lift: 0.7, NR: 170 }), pieces = [];
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) { const L = s === 'L', e = B.upright(false, sgn, () => 0.06); pieces.push(B.cell('topF' + s, `Top front, ${sn}`, { ...(L ? { u0: e, u1: 1 } : { u0: 0, u1: e }), nu: 44, names: { [L ? 'l' : 'r']: 'edge' } })); }
    pieces.push(B.cell('topB', 'Top back', { back: true, nu: 70 }));
    // the sleeves: full, and drawn in by an elastic at the wrist into small gathers
    const L0 = body.armLen, t1 = clamp(fit.sleeve, 30, L0 - 0.5);
    for (const sgn of [1, -1]) { const w0 = B.sleeve(sgn, t1, 0.9, 1.9), c = w0.chart;
      const f = (a, t) => { const P = c.f(a, t), d = t1 - t; if (d > 7) return P; const C = body.armPoint(sgn, a, clamp(t, 0, L0), 0), D = sub(P, C), R = Math.hypot(...D), n = D.map(x => x / R), k = smooth(3.2, 1, d), r = lerp(R, body.armR(clamp(t, 0, L0)) + 0.75 + 0.22 * Math.sin(17 * a + 1.3 * Math.sin(3 * a)), k) + 0.7 * Math.sin(PI * clamp((d - 1.6) / 5.4, 0, 1)); return [C[0] + n[0] * r, C[1] + n[1] * r, C[2] + n[2] * r]; };
      pieces.push({ ...foldedSleeve(body, { ...w0, chart: { ...c, f, f0: c.f0 || c.f } }, sgn, t1 - 4, 0.8), name: `Sleeve, ${sgn > 0 ? 'left' : 'right'}` }); }
    // the hood, lying on the back, and its cords
    const thE = neckAngle(B, 0.7); pieces.push(...lyingHood(body, B, thE, fit.hood, { flat: 0.5 }), ...hoodCords(B, 3, { cloth: 'satin', colour: '#0c0c0e', print: 'solid' }, { len: 20, width: 0.5 }));
    // the zip: from the neck down the top, over the waistband and on down the centre front of the legs
    const chL = get('frontL').chart, qN = B.ring.at(0) - 0.3, qZ = Math.max(y.crotch + 4, yW0 - fit.zip), path = [];
    for (let i = 0; i <= 60; i++) { const q = lerp(qZ, qN, i / 60); if (q > yW1 + 1) { const P = B.pt(0, q, 0.3); path.push([0, P[1], P[2]]); } else { const P = chL.f(0, Math.min(q, yW0)), t = smooth(yW0 - 1, yW0 + 0.5, q) * smooth(yW1 + 1, yW1 - 0.5, q); path.push([0, q, P[2] + 0.35 + 0.6 * t]); } }
    for (let n = 0; n < 3; n++) for (let i = 1; i < 60; i++) path[i] = [0, path[i][1], 0.25 * path[i - 1][2] + 0.5 * path[i][2] + 0.25 * path[i + 1][2]];
    pieces.push({ id: 'zip', name: 'Front zip', kind: 'zip', zipStyle: 'black', ribbon: true, width: 1.3, nv: 120, path, cut: qN - qZ, out: () => [0, 0, 1] });
    { const Q = path[58]; trims.push({ ...button('pull', 'zip', [Q[0], Q[1], Q[2] + 0.15], [0, 0, 1], 0.5, 'pull'), colour: '#1a1a1c', dir: [0, -1, 0] }); }
    const vZ = frac(qZ, get('frontL').L(0)[1], get('frontL').L(1)[1]);
    const ops = [
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['topFL', 'topFR', 'topB'], joins: LR(s => [J(`topF${s}.sh${s}`, `topB.sh${s}`, 0.3)]), note: 'Coated cloth keeps every needle hole and cannot be pressed with a hot iron: the seams are held with clips, sewn once with a long stitch, and their allowances are topstitched or glued flat.' },
      { name: 'Set in the sleeves', machine: 'lock', seam: 'superimposed', bring: ['capL', 'capR'], joins: LR(s => [J(`cap${s}.cap`, `topF${s}.arm${s}+topB.arm${s}`, 0.4)]), note: 'Flat, before the sides are closed. The sleeve head is nearly straight, so there is hardly any ease to work in.' },
      { name: 'Side and underarm seams', machine: 'lock', seam: 'superimposed', joins: LR(s => [J(`topF${s}.side${s}`, `topB.side${s}`, 0.3), J(`cap${s}.underA`, `cap${s}.underB`)]), note: 'In one run from the waist to the wrist.' },
      { name: 'Elasticate the wrists', machine: 'lock', seam: 'elastic', stitch: [{ e: 'capL.wrist', in: 1.6 }, { e: 'capR.wrist', in: 1.6 }], note: 'The end of each sleeve is turned up as a tunnel and an elastic threaded through it.' },
      { name: 'Make the hood', machine: 'lock', seam: 'superimposed', bring: ['cowlL', 'cowlR'], joins: [J('cowlL.crown', 'cowlR.crown', 0.3)], stitch: [{ e: 'cowlL.face', in: 2 }, { e: 'cowlR.face', in: 2 }, { e: 'cowlL.edge', in: 0.6 }, { e: 'cowlR.edge', in: 0.6 }], note: 'Two halves joined over the crown. The edge round the face is turned in as a tunnel for the cord.' },
      { name: 'Attach the hood', machine: 'lock', seam: 'superimposed', joins: [J('cowlL.sewn+cowlR.sewn', 'topFL.neck+topB.neck+topFR.neck', 1)], note: 'Round the neckline from one front edge to the other.' },
      { name: 'Thread the cord', machine: null, seam: 'button', bring: ['cordL', 'cordR'], note: 'A round black cord through the tunnel of the hood, out of an eyelet on each side, with a metal tip on each end.' },
      ...G.ops.filter(o => !/waistband/.test(o.name)).map(o => ({ ...o, machine: /^overlock/.test(o.machine) ? 'lock' : o.machine, name: `${o.name} (legs)` })),
      { name: 'Join the top and the legs to the waistband', machine: 'lock', seam: 'superimposed', bring: ['band'], stitch: [{ e: 'band.b', in: 0.4 }, { e: 'band.t', in: 0.4 }], caught: ['topFL.hem', 'topFR.hem', 'topB.hem'], note: 'The waistband is a straight strip, as long as the top and the legs are wide. The top is gathered a little on to its upper edge and the legs on to its lower one.' },
      { name: 'Shirr the waistband', machine: 'lock', seam: 'elastic', stitch: [0.25, 0.5, 0.75].map(v => ({ p: 'band', uv: [[0.02, v], [0.25, v], [0.5, v], [0.75, v], [0.98, v]] })), note: 'Rows of narrow elastic are stretched and stitched on inside, round the waist, which draws the band up into small puckers. It stops a little short of the zip on each side.' },
      { name: 'Set the zip into the front', machine: 'lock', seam: 'zip', bring: ['zip', 'pull'], stitch: [{ e: 'topFL.edge', in: 0.5 }, { e: 'topFR.edge', in: 0.5 }, { p: 'frontL', uv: [[0.04, vZ], [0.04, 0.995]] }, { p: 'frontR', uv: [[0.04, vZ], [0.04, 0.995]] }], caught: ['band.l', 'band.r'], note: 'One long zip from the neck, through the waistband, to well below the hip: the suit is stepped into. The centre-front seam of the legs is left open above the zip stop. The tape is held with double-sided tape, not pins, and stitched with a zipper foot.' },
    ];
    return { pieces: [...G.pieces, ...pieces], trims: [...G.trims, ...trims], ops, legs: G.legs };
  }
