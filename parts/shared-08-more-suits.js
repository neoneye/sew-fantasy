  // -------- three more one-piece suits: a halter bodysuit, a tailored jumpsuit and a sequin halter jumpsuit
  // angle from the centre front at which the surface is x out from the middle, at height q
  const angX = (shell, q, x) => { let lo = 0, hi = PI / 2; if (shell(hi, q)[0] < x) return hi; for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (shell(m, q)[0] < x) lo = m; else hi = m; } return (lo + hi) / 2; };
  // a halter tie: from a point on the upper chest, up beside the neck and round to the nape (side = ±1)
  const haltPath = (body, shell, side, th0, q0) => {
    const y = body.y, H = PI / 2, qa = lerp(y.shoulder, y.neck, 0.82), P = (th, q, lift = 0.5) => { const p = shell(side * th, q), o = outOf(p); return [p[0] + o[0] * lift, p[1], p[2] + o[2] * lift]; };
    // From the chest to the side of the neck the tie is taut, so it runs straight (as seen from the front), lying on
    // the body and lifted off it along the surface's own normal. (Stepping it in the chart's angle swung it out
    // towards the shoulder and back, a sharp bend no hanging string would make.)
    const onF = (x, q) => { const ax = Math.abs(x); if (shell(H, q)[0] <= ax) return shell(side * H, q); let lo = 0, hi = H; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (shell(m, q)[0] < ax) lo = m; else hi = m; } return shell(side * (lo + hi) / 2, q); };
    const nrm = (x, q) => { const p = onF(x, q), n = cross(sub(onF(x + side * 0.4, q), p), sub(onF(x, q + 0.4), p)), l = len(n); let v = l < 1e-4 ? [0, 0.4, 1] : n; if (v[1] * 0.5 + v[2] < 0) v = [-v[0], -v[1], -v[2]]; return norm(v); };
    const A = shell(side * th0, q0 - 0.8), B = shell(side * 1.15, qa), out = [];
    for (let i = 0; i <= 8; i++) { const u = i / 8, x = lerp(A[0], B[0], u), q = lerp(A[1], B[1], u), p = onF(x, q), n = nrm(x, q), d = lerp(0.5, 0.7, u); out.push([p[0] + n[0] * d, p[1] + n[1] * d, p[2] + n[2] * d]); }
    out.push(P(1.7, lerp(qa, y.neck - 0.4, 0.5), 0.75), P(2.2, y.neck - 0.4, 0.8), P(2.9, y.neck - 1.2, 0.8), P(PI, y.neck - 1.5, 0.85));
    return out;
  };

  // Halter bodysuit: a high-cut brief joined by a waist seam to two bodice halves that plunge to the waist and tie
  // behind the neck in a bow. The back is bare above a low back panel.
  function halterbody(body, fit) {
    const y = body.y, H = PI / 2, { shell, chart: tc } = swimChart(body);
    const yK = y.crotch - SWIM_U, yW = y.waist + 1, yLeg = Math.min(y.hip + fit.leg, yW - 1.5), yB = Math.min(yW + fit.back, y.armpit - 5), yTp = lerp(y.armpit, y.shoulder, 0.9);
    const lcF = legCurve(body, shell, y.crotch, yLeg, 2.3), lcB = thongCut(body, shell, yLeg, legCurve(body, shell, y.crotch, yLeg, 0.85), fit.thong), t0 = lcF(yK);
    const xi = body.neckR * 0.95, tI = angX(shell, yTp, xi), tO = angX(shell, yTp, xi + 4.4);
    const fl = (a, b) => [frac(a, yK, yW), frac(b, yK, yW)], fb = (a, b) => [frac(a, yK, yB), frac(b, yK, yB)], fu = (a, b) => [frac(a, yW, yTp), frac(b, yW, yTp)];
    const sideF = fnq(lcF, yK, yW), sideB = fnq(q => PI - lcB(q), yK, yB);
    const inner = fnq(q => lerp(0.02, tI, Math.pow(frac(q, yW, yTp), 1.1)), yW, yTp), outer = fnq(q => q <= yB ? H : H - (H - tO) * Math.pow(Math.sin(PI / 2 * frac(q, yB, yTp)), 0.9), yW, yTp);
    const pieces = [
      { id: 'front', name: 'Brief front', chart: tc, grain: 0, nu: 20, nv: 24, B: lin([-t0, yK], [t0, yK]), T: lin([-H, yW], [H, yW]), L: mir(sideF), R: sideF, segs: { legR: ['L', ...fl(yK, yLeg)], sideR: ['L', ...fl(yLeg, yW)], legL: ['R', ...fl(yK, yLeg)], sideL: ['R', ...fl(yLeg, yW)], crotch: ['B', 0, 1], waist: ['T', 0, 1] } },
      { id: 'back', name: 'Back', chart: tc, grain: PI, nu: 22, nv: 34, B: lin([PI - t0, yK], [PI + t0, yK]), T: fnp(H, 3 * H, th => yB - Math.min(3.5, (yB - yW) * 0.6) * Math.pow(Math.cos(th - PI), 2)), L: sideB, R: mir(sideB, PI),
        segs: { legL: ['L', ...fb(yK, yLeg)], sideL: ['L', ...fb(yLeg, yW)], upL: ['L', ...fb(yW, yB)], legR: ['R', ...fb(yK, yLeg)], sideR: ['R', ...fb(yLeg, yW)], upR: ['R', ...fb(yW, yB)], crotch: ['B', 0, 1], top: ['T', 0, 1] } },
      { id: 'bodL', name: 'Bodice, left', chart: tc, grain: 0.5, nu: 14, nv: 28, B: lin([0.02, yW], [H, yW]), T: lin([tI, yTp], [tO, yTp]), L: inner, R: outer, segs: { neck: ['L', 0, 1], side: ['R', ...fu(yW, yB)], arm: ['R', ...fu(yB, yTp)], waist: ['B', 0, 1], top: ['T', 0, 1] } },
      { id: 'bodR', name: 'Bodice, right', chart: tc, grain: -0.5, nu: 14, nv: 28, B: lin([-H, yW], [-0.02, yW]), T: lin([-tO, yTp], [-tI, yTp]), L: mir(outer), R: mir(inner), segs: { neck: ['R', 0, 1], side: ['L', ...fu(yW, yB)], arm: ['L', ...fu(yB, yTp)], waist: ['B', 0, 1], top: ['T', 0, 1] } },
    ];
    const yG = y.crotch + 7, gs = fnq(q => lcF(q) * 0.96, yK, yG);
    pieces.push({ id: 'gusset', name: 'Gusset lining', chart: tc, grain: 0, nu: 6, nv: 8, layer: -0.4, B: lin([-t0 * 0.96, yK], [t0 * 0.96, yK]), T: lin([-lcF(yG) * 0.96, yG], [lcF(yG) * 0.96, yG]), L: mir(gs), R: gs });
    for (const sgn of [1, -1]) {   // each tie runs round its side of the neck to the nape, makes one loop of the bow and hangs down
      const path = haltPath(body, shell, sgn, (tI + tO) / 2, yTp), N = path[path.length - 1], zN = N[2];
      path.push([N[0] + sgn * 3.6, N[1] + 1.9, zN - 1.3], [N[0] + sgn * 7.4, N[1] + 0.9, zN - 1.5], [N[0] + sgn * 4, N[1] - 0.9, zN - 1.5], [N[0] + sgn * 0.6, N[1] - 0.4, zN - 1.7], [N[0] + sgn * 2.2, N[1] - 5, zN - 1.2], [N[0] + sgn * 3.4, N[1] - 10.5, zN - 0.6]);
      pieces.push({ id: 'tie' + (sgn > 0 ? 'L' : 'R'), name: `Neck tie, ${sgn > 0 ? 'left' : 'right'}`, ribbon: true, width: 3.6, nv: 60, small: true, path, out: P => P[2] < zN - 1 ? [0, 0, -1] : [P[0], 0, P[2]] });
    }
    const edge = ['front.legL', 'front.legR', 'back.legL', 'back.legR', 'back.top', 'bodL.arm', 'bodR.arm', 'bodL.neck', 'bodR.neck'];
    const ops = [
      { name: 'Baste the gusset lining to the front', machine: 'zigzag', seam: 'superimposed', lay: true, caught: ['gusset.l', 'gusset.r', 'gusset.b'], stitch: [{ e: 'gusset.t', in: 0.4 }], bring: ['front'], note: 'A small lining panel inside the crotch. Zigzag, because any straight lockstitch would snap when the cloth stretches.' },
      { name: 'Crotch seam', machine: 'overlock4', seam: 'superimposed', joins: [J('front.crotch', 'back.crotch')], note: 'Coated cloth drags under a metal foot, so it is fed with a roller or Teflon foot. Nothing is pinned: every hole stays.' },
      { name: 'Waist seam', machine: 'overlock4', seam: 'superimposed', joins: [J('front.waist', 'bodR.waist+bodL.waist', 0.2)], bring: ['bodL', 'bodR'], note: 'The two bodice halves meet at a point on the centre front and are sewn to the top of the brief in one seam. It is pressed down and topstitched, which gives the line across the waist.' },
      { name: 'Side seams', machine: 'overlock4', seam: 'superimposed', joins: [J('front.sideL', 'back.sideL', 0.1), J('front.sideR', 'back.sideR', 0.1), J('bodL.side', 'back.upL', 0.1), J('bodR.side', 'back.upR', 0.1)], note: 'One run each side from the leg opening up to the top of the back panel.' },
      { name: 'Bind every edge', machine: 'cover', seam: 'hem', stitch: edge.map(e => ({ e, in: 0.6 })), note: 'Coated cloth does not fray and cannot be eased with a zigzag, which would perforate it. A narrow strip of the same cloth is folded over each edge by a folder on the machine and stitched down in one pass, which leaves a smooth, rounded edge round the legs, back, armholes and the plunging neckline.' },
      { name: 'Attach the neck ties', machine: 'lock', seam: 'superimposed', bring: ['tieL', 'tieR'], stitch: [{ e: 'bodL.top', in: 0.4 }, { e: 'bodR.top', in: 0.4 }], tacks: [['tieL', 0.5, 0.02], ['tieR', 0.5, 0.02]], note: 'Each tie is a long folded band sewn across the top of its bodice half. The wearer knots the two in a bow at the nape; that bow is all that holds the bodice up.' },
    ];
    return { pieces, trims: [], ops };
  }

  // Sequin halter jumpsuit: flared legs to a high waist, a midriff band, and two bust pieces that cross over each
  // other to the opposite side of the neck, leaving a keyhole between them. The back is bare above the waist.
  function sequinsuit(body, fit) {
    const y = body.y, H = PI / 2, yW = y.waist, { shell, chart: tc } = swimChart(body);
    const low = trousers(body, { length: fit.length, rise: 2.5, ease: 0.5, flare: fit.flare }, { knit: true, high: true, close: true, long: true, bell: true });
    const pieces = low.pieces.filter(p => p.id !== 'band'), lowOps = low.ops.filter(q => !/waistband/.test(q.name));
    const yM = y.under - 0.5, yBk = Math.min(yW + fit.back, yM - 1), Hs = 1.2, yTp = lerp(y.armpit, y.shoulder, 0.9), xi = body.neckR * 0.8, tI = angX(shell, yTp, xi), tO = angX(shell, yTp, xi + 4.2);
    const fm = (a, b) => [frac(a, yW, yM), frac(b, yW, yM)], sideM = fnq(q => q <= yBk ? H : lerp(H, Hs, smooth(yBk, yM, q)), yW, yM);
    pieces.push({ id: 'front', name: 'Midriff front', chart: tc, grain: 0, nu: 22, nv: 10, B: lin([-H, yW], [H, yW]), T: lin([-Hs, yM], [Hs, yM]), L: mir(sideM), R: sideM, segs: { sideR: ['L', ...fm(yW, yBk)], armR: ['L', ...fm(yBk, yM)], sideL: ['R', ...fm(yW, yBk)], armL: ['R', ...fm(yBk, yM)], waist: ['B', 0, 1], top: ['T', 0, 1] } });
    pieces.push({ id: 'back', name: 'Midriff back', chart: tc, grain: PI, nu: 22, nv: 6, B: lin([H, yW], [3 * H, yW]), T: fnp(H, 3 * H, th => yBk - Math.min(2.5, (yBk - yW) * 0.5) * Math.pow(Math.cos(th - PI), 2)), L: lin([H, yW], [H, yBk]), R: lin([3 * H, yW], [3 * H, yBk]), segs: { sideL: ['L', 0, 1], sideR: ['R', 0, 1], waist: ['B', 0, 1], top: ['T', 0, 1] } });
    // bust pieces: each starts under its own breast and ends on the other side of the neck
    const u = q => frac(q, yM, yTp), inner = fnq(q => 0.03 + 0.26 * Math.sin(PI * clamp(u(q) / 0.5, 0, 1)) + (-tO - 0.03) * smooth(0.38, 1, u(q)), yM, yTp), outer = fnq(q => lerp(Hs, -tI, Math.pow(u(q), 1.7)), yM, yTp);
    pieces.push({ id: 'bustL', name: 'Bust piece, left', chart: tc, grain: 0.3, nu: 14, nv: 30, layer: 0.3, B: lin([0.03, yM], [Hs, yM]), T: lin([-tO, yTp], [-tI, yTp]), L: inner, R: outer, segs: { key: ['L', 0, 1], arm: ['R', 0, 1], base: ['B', 0, 1], top: ['T', 0, 1] } });
    pieces.push({ id: 'bustR', name: 'Bust piece, right', chart: tc, grain: -0.3, nu: 14, nv: 30, layer: 0.9, B: lin([-Hs, yM], [-0.03, yM]), T: lin([tI, yTp], [tO, yTp]), L: mir(outer), R: mir(inner), segs: { key: ['R', 0, 1], arm: ['L', 0, 1], base: ['B', 0, 1], top: ['T', 0, 1] } });
    for (const sgn of [1, -1]) pieces.push({ id: 'neck' + (sgn > 0 ? 'L' : 'R'), name: `Neck band, ${sgn > 0 ? 'left' : 'right'} half`, ribbon: true, width: 3, nv: 30, small: true, path: haltPath(body, shell, sgn, (tI + tO) / 2, yTp) });
    const edge = ['bustL.key', 'bustR.key', 'bustL.arm', 'bustR.arm', 'front.armL', 'front.armR', 'back.top'];
    const ops = [
      { name: 'Side seams of the midriff', machine: 'overlock4', seam: 'superimposed', joins: [J('front.sideL', 'back.sideL', 0.1), J('front.sideR', 'back.sideR', 0.1)], bring: ['front', 'back'], note: 'Sequin cloth is a stretch mesh with thousands of small discs sewn on. Before a seam is sewn, the sequins inside the seam allowance are crushed or picked off, or the needle breaks on them.' },
      { name: 'Sew the bust pieces to the midriff', machine: 'overlock4', seam: 'superimposed', joins: [J('front.top', 'bustR.base+bustL.base', 0.25)], bring: ['bustL', 'bustR'], note: 'The two bust pieces are gathered slightly along their lower edge and sewn to the top of the midriff band. Above it they cross, each going to the opposite side of the neck, which leaves the keyhole between them.' },
      ...lowOps,
      { name: 'Waist seam', machine: 'overlock4', seam: 'superimposed', joins: [J('front.waist', 'frontR.waist+frontL.waist', 0.2), J('back.waist', 'backL.top+backR.top', 0.2)], note: 'The midriff and the finished legs are two tubes, joined in one seam round the high waist with clear elastic caught in.' },
      { name: 'Bind the keyhole, armholes and back', machine: 'cover', seam: 'hem', stitch: edge.map(e => ({ e, in: 0.5, rows: 2 })), note: 'Sequinned edges are too scratchy to turn against the skin, so they are bound with a strip of plain stretch lining.' },
      { name: 'Attach the neck band', machine: 'lock', seam: 'superimposed', bring: ['neckL', 'neckR'], stitch: [{ e: 'bustL.top', in: 0.4 }, { e: 'bustR.top', in: 0.4 }], tacks: [['neckL', 0.5, 0.03], ['neckR', 0.5, 0.03], ['neckL', 0.5, 0.97]], note: 'The top of each bust piece is sewn into a band that goes round the neck and closes at the nape with a hook. With no back above the waist, this band carries the whole bodice.' },
    ];
    return { pieces, trims: [], ops, legs: low.legs };
  }

  // Halter catsuit with a bare back: low-rise leggings, and a front of two triangles that tie behind the neck, plunge to the waist
  // and narrow under the bust to one strip down the centre front, which is sewn to the top of the leggings. A string from the outer
  // corner of each triangle ties across the back. The back seam of the leggings is gathered with elastic.
  function halterplaysuit(body, fit) {
    const y = body.y, H = PI / 2, K = body.M.chest / 92, { shell, chart: tc } = swimChart(body), LR = f => ['L', 'R'].flatMap(f);
    const low = trousers(body, { length: fit.length, rise: fit.rise, ease: 0.4 }, { knit: true, low: true, close: true, long: true, scrunch: true });
    const lowOps = low.ops.filter(q => !/waistband/.test(q.name)), yW = low.pieces.find(p => p.id === 'frontL').T(0)[1];
    const yV = Math.min(yW + fit.strip, y.under - 2), yC = y.under + 1.5, yTp = lerp(y.armpit, y.shoulder, 0.9), xi = body.neckR * 0.95, tI = angX(shell, yTp, xi), tO = angX(shell, yTp, xi + 1.6);
    // how far out from the middle: the strip, the edge under the cup out to its corner, the edge beside the arm; and the neckline
    const xS = q => lerp(fit.width / 2 + 1, fit.width / 2, frac(q, yW, yV)) * K, xC = 0.93 * shell(H, yC)[0];
    const xOut = q => q <= yV ? xS(q) : q <= yC ? lerp(xS(yV), xC, Math.pow(frac(q, yV, yC), 1.8)) : lerp(xC, xi + 1.6, Math.pow(frac(q, yC, yTp), 0.9)), xIn = q => q <= yV ? 0 : xi * frac(q, yV, yTp);
    const aO = q => q >= yTp ? tO : angX(shell, q, xOut(q)), aI = q => q <= yV ? 0 : q >= yTp ? tI : Math.min(angX(shell, q, xIn(q)), aO(q) - 0.02), outer = fnq(aO, yW, yTp), inner = fnq(aI, yW, yTp), fV = frac(yV, yW, yTp), fC = frac(yC, yW, yTp);
    // the elastic in the back seam draws the cloth up into short level folds, deepest at the seam and gone a hand's width from it
    const gather = (p, q) => { const d = (1 - p) / 0.075, t = yW - q; return t < 0.6 || t > fit.ruche || d > 2.4 ? 0 : 0.34 * Math.sin(2.7 * q + 1.1 * Math.sin(26 * (1 - p))) * Math.exp(-d * d) * smooth(0.6, 2.5, t) * smooth(fit.ruche, fit.ruche * 0.6, t); };
    const pieces = low.pieces.filter(p => p.id !== 'band').map(p => {   // only the middle of each front leg's top is sewn to the strip; the rest of it is the top edge of the leggings
      if (/^back[LR]$/.test(p.id)) return { ...p, chart: limbFolds(p.chart, gather) };
      if (!/^front[LR]$/.test(p.id)) return p; let lo = 0, hi = 1; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, c = p.T(m); if (Math.abs((p.chart.f0 || p.chart.f)(c[0], c[1])[0]) < xS(yW)) lo = m; else hi = m; }
      return { ...p, segs: { ...p.segs, waistMid: ['T', 0, lo], waistSide: ['T', lo, 1] } }; });
    pieces.push({ id: 'bodL', name: 'Halter front, left', chart: tc, grain: 0.3, nu: 18, nv: 64, B: lin([0, yW], [aO(yW), yW]), T: lin([tI, yTp], [tO, yTp]), L: inner, R: outer, segs: { cf: ['L', 0, fV], neck: ['L', fV, 1], strip: ['R', 0, fV], under: ['R', fV, fC], arm: ['R', fC, 1], waist: ['B', 0, 1], top: ['T', 0, 1] } });
    pieces.push({ id: 'bodR', name: 'Halter front, right', chart: tc, grain: -0.3, nu: 18, nv: 64, B: lin([-aO(yW), yW], [0, yW]), T: lin([-tO, yTp], [-tI, yTp]), L: mir(outer), R: mir(inner), segs: { cf: ['R', 0, fV], neck: ['R', fV, 1], strip: ['L', 0, fV], under: ['L', fV, fC], arm: ['L', fC, 1], waist: ['B', 0, 1], top: ['T', 0, 1] } });
    const ties = [], on = (th, q, d) => { const P = shell(th, q), n = outOf(P); return [P[0] + n[0] * d, P[1], P[2] + n[2] * d]; };
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', sn = sgn > 0 ? 'left' : 'right';
      // the neck string: round its side of the neck to the nape, one loop of the bow, and an end that hangs down
      const path = haltPath(body, shell, sgn, (tI + tO) / 2, yTp), N = path[path.length - 1], zN = N[2];
      path.push([N[0] + sgn * 2.6, N[1] + 1.3, zN - 1], [N[0] + sgn * 5, N[1] + 0.5, zN - 1.2], [N[0] + sgn * 2.7, N[1] - 0.7, zN - 1.2], [N[0] + sgn * 0.4, N[1] - 0.3, zN - 1.4], [N[0] + sgn * 1.3, N[1] - 6, zN - 1.1], [N[0] + sgn * 1.9, N[1] - fit.tie, zN - 0.9]);
      pieces.push({ id: 'tie' + s, name: `Neck string, ${sn}`, ribbon: true, width: 0.7, nv: 70, small: true, path, out: P => P[2] < zN - 0.8 ? [0, 0, -1] : [P[0], 0, P[2]] }); ties.push('tie' + s);
      // the back string: from the corner of the cup round under the arm to the middle of the back, and the same bow
      const tC = angX(shell, yC, xC), bk = [], qB = yC - 1.5; for (let i = 0; i <= 18; i++) { const t = i / 18; bk.push(on(sgn * lerp(tC, PI - 0.05, t), lerp(yC - 0.2, qB, smooth(0, 0.6, t)), 0.3)); }
      const M = bk[bk.length - 1], zM = M[2] - 0.5; bk.push([sgn * 2.8, M[1] + 1.2, zM - 0.4], [sgn * 5.4, M[1] + 0.3, zM - 0.6], [sgn * 2.9, M[1] - 0.8, zM - 0.6], [sgn * 0.4, M[1] - 0.3, zM - 0.8]);
      for (const [dx, dq] of [[1.2, 0.3], [1.8, 0.65], [2.2, 1]]) { const q = M[1] - dq * fit.tie; bk.push([sgn * dx, q, Math.min(zM, shell(PI, Math.max(q, y.hip))[2] - 0.5) - 0.5]); }
      pieces.push({ id: 'string' + s, name: `Back string, ${sn}`, ribbon: true, width: 0.7, nv: 90, small: true, path: bk, out: P => Math.abs(P[0]) < 6 && P[2] < 0 ? [0, 0, -1] : norm([P[0], 0, P[2]]) }); ties.push('string' + s); }
    const edge = LR(s => [`bod${s}.neck`, `bod${s}.strip`, `bod${s}.under`, `bod${s}.arm`, `front${s}.waistSide`, `back${s}.top`]);
    const ops = [
      { name: 'Centre front seam of the halter', machine: 'overlock4', seam: 'superimposed', bring: ['bodL', 'bodR'], joins: [J('bodL.cf', 'bodR.cf')], note: 'The two halves of the front are joined from the leggings up to the point of the V. Coated cloth is fed with a roller or Teflon foot, and nothing is pinned: every hole stays.' },
      ...lowOps,
      { name: 'Sew the halter to the leggings', machine: 'overlock4', seam: 'superimposed', joins: [J('bodL.waist', 'frontL.waistMid', 0.2), J('bodR.waist', 'frontR.waistMid', 0.2)], note: 'Only the narrow strip at the centre front joins the two. On each side of it the top of the leggings runs free round the hips to the back, and the waist is bare.' },
      { name: 'Turn the edges over elastic', machine: 'cover', seam: 'hem', stitch: edge.map(e => ({ e, in: 0.6 })), note: 'Every free edge is turned once over narrow clear elastic and coverstitched: the plunging neckline, the edges under the cups and beside the arms, and the top of the leggings. The elastic is cut a little short, so the edges lie against the skin.' },
      { name: 'Attach the strings', machine: 'bartack', seam: 'bartack', bring: ties, caught: ['bodL.top', 'bodR.top'], tacks: ties.map(i => [i, 0.5, 0.02]), note: 'Four narrow tubes of the cloth, turned and bartacked on: one at the top of each triangle, tied behind the neck, and one at its outer corner, tied across the back. With no back above the hips, the two bows hold the whole front in place.' },
    ];
    return { pieces, trims: [], ops, legs: low.legs };
  }

  // Tailored jumpsuit: a fitted long-sleeved bodice with a pointed collar and wide straight legs, joined at the
  // waist under a belt, with a zip down the centre front from the neckline to the hip.
  function tailoredsuit(body, fit, o = {}) {   // o.plain: a work coverall, with no belt; o.revers: the front opens in a V fit.neck deep, with revers and a large pointed collar (fit.collar, fit.revers)
    const y = body.y, H = PI / 2, yW = y.waist, e = fit.ease, shell = SF.makeShell(body, { ease: e, loose: 0.25 }), tc = torsoChart(shell);
    const eL = e + 1.4, low = trousers(body, { length: fit.length, rise: 2.5, ease: eL, hem: fit.hem }, { knit: true, high: true, long: true });   /* the legs are cut fuller than the bodice */
    const pieces = low.pieces.filter(p => p.id !== 'band'), lowOps = low.ops.filter(q => !/waistband/.test(q.name)), trims = [];
    const big = Math.max(0, body.M.chest * 0.052 - 4.8), yU = y.armpit - 3.8 - 1.6 * big, yS = y.shoulder + 0.6, yT = y.neck + 0.2, sc = sleeveScoop(body, shell, 0.4 + 0.04 * big, yU, yS), ynF = neckFn(yT, fit.neck, 5), ynB = neckFn(yT, 1.2, 2);   /* a fuller arm needs a deeper, wider armhole */
    const fr = (a, b) => [frac(a, yW, yT), frac(b, yW, yT)], sg = (a, b) => ({ ['side' + a]: ['L', ...fr(yW, yU)], ['arm' + a]: ['L', ...fr(yU, yS)], ['sh' + a]: ['L', ...fr(yS, yT)], ['side' + b]: ['R', ...fr(yW, yU)], ['arm' + b]: ['R', ...fr(yU, yS)], ['sh' + b]: ['R', ...fr(yS, yT)], waist: ['B', 0, 1], neck: ['T', 0, 1] });
    const sideF = fnq(q => H - sc(q), yW, yT), sideB = fnq(q => H + sc(q), yW, yT);
    // o.revers: the neckline runs straight down (seen from the front) from beside the neck to the top of the zip. Its lower half
    // turns back as the revers; the upper half, to the notch, is where the collar is sewn on. The V is sampled evenly along its
    // length, so its steep sides are drawn as finely as the rest.
    const V = o.revers ? (() => {
      const xN = shell(H, yT)[0], yZ = yT - fit.neck, qN = (yT + yZ) / 2, xv = q => xN * clamp((q - yZ) / (yT - yZ), 0, 1), thAt = (q, x) => x <= 0 ? 0 : angX(shell, q, x);
      const pts = [], N = 40, R = 14;
      for (let i = 0; i <= N; i++) { const q = lerp(yT, yZ, i / N); pts.push([i === 0 ? -H : -thAt(q, xv(q)), q]); }
      for (let i = N - 1; i >= 0; i--) { const q = lerp(yT, yZ, i / N); pts.push([i === 0 ? H : thAt(q, xv(q)), q]); }
      const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * R, pts[i][1] - pts[i - 1][1]));
      const len = cum[cum.length - 1], T = s => { const d = s * len; let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const k = clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), 0, 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
      return { xN, yZ, qN, xv, thAt, T, sN: cum[N / 2] / len };
    })() : null;
    const F = { id: 'front', name: 'Bodice front', chart: tc, grain: 0, nu: V ? 64 : 26, nv: 26, B: lin([-H, yW], [H, yW]), T: V ? V.T : fnp(-H, H, ynF), L: mir(sideF), R: sideF, segs: sg('R', 'L') };
    if (V) {
      delete F.segs.neck; Object.assign(F.segs, { neckR: ['T', 0, V.sN], lapR: ['T', V.sN, 0.5], lapL: ['T', 0.5, 1 - V.sN], neckL: ['T', 1 - V.sN, 1] });
      // each column runs straight from the waist to its point on the V; only near the sides does it bend in with the armhole
      // (drawn by the plain patch, the armholes' curve would be carried right across, pulling the cloth over the V)
      F.fill = (u, v) => { const b = F.B(u), t = F.T(u), th = lerp(b[0], t[0], v), q = lerp(b[1], t[1], v), w = smooth(0.5, H, Math.abs(th)); return [th + w * (th < 0 ? F.L(v)[0] + H : F.R(v)[0] - H), q]; };
    }
    pieces.push(F);
    pieces.push({ id: 'back', name: 'Bodice back', chart: tc, grain: PI, nu: 22, nv: 26, B: lin([H, yW], [3 * H, yW]), T: fnp(H, 3 * H, ynB), L: sideB, R: mir(sideB, PI), segs: sg('L', 'R') });
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', A0 = body.rest.arms[sgn], tOf = P => SF.vec.dot(SF.vec.sub(P, A0.S), A0.d);
      const tU = tOf(shell(sgn * H, yU)) + 1.5, tTop = Math.min(-0.5, tOf(shell(sgn * H, yS))), tEnd = body.armLen - 1.5;
      const rg0 = t => body.armR(clamp(t, 0, body.armLen)) + lerp(2.6, 1.1, smooth(1, 20, t)), rg = fitSleeve(body, shell, sc, yU, yS, sgn, rg0, tTop, tU), ac = armChart(body, rg, sgn), cap = th => lerp(tTop, tU, (1 - Math.cos(th)) / 2);
      const hole = a => { const w = lerp(-PI, PI, a), q = lerp(yU, yS, (1 + Math.cos(w)) / 2); const P = shell(sgn * (H - 1.22 * sc(q) * Math.sign(Math.sin(w))), q), n = outOf(P); return [P[0] + n[0] * 0.3, P[1], P[2] + n[2] * 0.3]; };
      pieces.push({ id: 'sleeve' + s, name: `Sleeve, ${sgn > 0 ? 'left' : 'right'}`, chart: ac, grain: 0, nu: 22, nv: 26, B: lin([-PI, tEnd], [PI, tEnd]), T: fnp(-PI, PI, cap), L: lin([-PI, tEnd], [-PI, tU]), R: lin([PI, tEnd], [PI, tU]),
        segs: { cap: ['T', 0, 1], underA: ['L', 0, 1], underB: ['R', 0, 1], wrist: ['B', 0, 1] }, weld: { fn: hole, fill: (u, k) => { const a = lerp(-PI, PI, u), q = lerp(yU, yS, (1 + Math.cos(a)) / 2); return shell(sgn * (H - k * sc(q) * Math.sign(Math.sin(a))), q); } /* the garment's surface inside the armhole: k = 1 is the armhole edge, 0 its middle line */, depth: 0.25 } });
    }
    // collar: a stand that folds over and falls outside, longest at its front points; open down the V of the neckline
    const fall = th => 4.6 + 6.5 * Math.pow((1 + Math.cos(th)) / 2, 3);
    const collar = { orient: 1, f(th, sv) {
      const yn = Math.cos(th) > 0 ? ynF(th) : ynB(th), B = shell(th, yn), k = Math.min(1, sv / 0.4), rr = body.neckR + 0.9;
      const ring = [rr * Math.sin(th), Math.min(y.neck + 2.9 - 3.1 * Math.pow(Math.max(0, Math.cos(th)), 1.5), yn + 3), rr * Math.cos(th) + 0.4], top = lerp3(B, lerp3(B, ring, smooth(0.1, 0.6, Math.abs(th > PI ? TAU - th : th))), k * (2 - k)), h = norm([-B[0], 0, -B[2]]);
      if (sv <= 0.4) return top;
      const f = (sv - 0.4) / 0.6, o = 0.7 * Math.sin(Math.min(1, f * 3) * PI / 2) + 0.3 * fall(th) * f, d = fall(th) * Math.pow(f, 1.15) * 0.94 - 0.35 * Math.sin(Math.min(1, f * 3) * PI / 2);
      return [top[0] - h[0] * o, top[1] - d, top[2] - h[2] * o];
    } };
    // o.revers: the collar of a seventies jumpsuit, with a notch where it meets the revers. Its seam runs round the back of the
    // neck and down the V to the notch, halfway down. Round the back a stand rises close to the neck (2.5 cm at the back, 2 at
    // the sides) and rolls over; down the V it is only a roll along the edge, like the revers below it. The fall comes down
    // outside, to 1 cm below the seam at the back, out over the shoulders, and at the front to two large points that lie on the
    // chest, fit.collar out from the middle: the outer edge runs straight down to each point, the lower edge back up to the notch.
    const FOLD = 0.35, c0 = V ? 0 : 0.2, c1 = TAU - c0, addN = (P, n, d) => [P[0] + n[0] * d, P[1], P[2] + n[2] * d], bearingOf = P => Math.atan2(Math.max(0, P[0]), P[2]);
    // the chart's angle is not the angle round the body: find the chart angle whose point lies in a given direction
    const ray = (surf, alpha, q) => { if (alpha <= 0) return surf(0, q); if (alpha >= PI) return surf(PI, q); let lo = 0, hi = PI; for (let k = 0; k < 22; k++) { const a = (lo + hi) / 2, P = surf(a, q); if (Math.atan2(Math.max(0, P[0]), P[2]) < alpha) lo = a; else hi = a; } return surf((lo + hi) / 2, q); };
    const notched = V ? (() => {
      const ROLL0 = 0.275, ROLL1 = 0.425, RAD = 0.4, kx = body.neckR / 6, xTip = fit.collar * kx, qTip = V.qN - 3 * kx;
      const close = SF.makeShell(body, { ease: Math.min(e, 0.9), loose: 0.25 });
      let lo = y.shoulder, hi = yT; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (shell(H, m)[0] > xTip) lo = m; else hi = m; } const qSh = lo;   // where the shoulder line is that far out
      // a: 0 at the notch, a quarter turn beside the neck, half a turn at the middle of the back
      const seam = a => { if (a >= H) return shell(a, ynB(a)); const q = lerp(V.qN, yT, a / H); return shell(V.thAt(q, V.xv(q)), q); };
      const roots = new Map(), root = a => { if (roots.has(a)) return roots.get(a); const S = seam(a), b = bearingOf(S), h = a >= H ? lerp(2, 2.5, smooth(H, PI, a)) : lerp(RAD + 0.15, 2, smooth(0.45 * H, H, a)), q = S[1] + h - RAD, w = smooth(0.55 * H, H, a), A = ray(shell, b, q), P = lerp3(addN(A, outOf(A), 0.1), ray(close, b, q), w), r = { S, P, n: outOf(P) }; roots.set(a, r); return r; };   // where the stand turns into the roll
      const onFront = (x, q, d) => { const P = shell(angX(shell, q, x), q); return addN(P, outOf(P), d); };
      const edge = a => { if (a <= H) return onFront(xTip, lerp(qTip, qSh, a / H), 0.35); const S = seam(a), P = ray(shell, bearingOf(S), S[1] - lerp(yT - qSh, 1, smooth(H, 0.8 * PI, a))); return addN(P, outOf(P), 0.35); };
      const clear = (Q, d) => { const P = ray(shell, bearingOf(Q), Q[1]), rP = Math.hypot(P[0], P[2]), rQ = Math.hypot(Q[0], Q[2]); if (rQ >= rP + d || rQ < 1e-6) return Q; const k = (rP + d) / rQ; return [Q[0] * k, Q[1], Q[2] * k]; };   // never inside the cloth beneath
      const fallTo = (a, E, t) => {   // from the roll down to the outer edge, bowing a little away from the stand
        const { P, n } = root(a), S = addN(P, n, 2 * RAD), v = 1 - t, K = [S[0], S[1] - (S[1] - E[1]) * 0.3, S[2]], L = lerp3(S, E, 0.72);
        const Q = S.map((s, i) => v * v * v * s + 3 * v * v * t * K[i] + 3 * v * t * t * L[i] + t * t * t * E[i]);
        return clear(addN(Q, n, (0.7 + 0.65 * Math.max(0, e - 1.4)) * Math.sin(PI * t) ** 2), 0.3);
      };
      return { orient: 1, f(th, sv) {
        const side = th > PI ? -1 : 1, a = th > PI ? TAU - th : th;
        let Q; if (sv === 0) Q = seam(a);   // the seam, exactly on the neckline
        else { const { S, P, n } = root(a);
          if (sv <= ROLL0) { const t = sv / ROLL0; Q = lerp3(S, P, t * (2 - t)); }   // the stand
          else if (sv <= ROLL1) { const b = (sv - ROLL0) / (ROLL1 - ROLL0) * PI; Q = [P[0] + RAD * (1 - Math.cos(b)) * n[0], P[1] + RAD * Math.sin(b), P[2] + RAD * (1 - Math.cos(b)) * n[2]]; }   // the roll
          else Q = fallTo(a, edge(a), (sv - ROLL1) / (1 - ROLL1)); }
        return [side * Q[0], Q[1], Q[2]];
      } };
    })() : null;
    pieces.push({ id: 'collar', name: 'Collar', chart: V ? notched : collar, grain: PI, nu: V ? 120 : 40, nv: V ? 40 : 8, layer: V ? 0 : 1.5, turned: V ? FOLD : 0.42, rot: true, B: lin([c0, 0], [c1, 0]), T: lin([c0, 1], [c1, 1]), L: lin([c0, 0], [c0, 1]), R: lin([c1, 0], [c1, 1]) });
    // the revers: the lower half of each side of the V turned back, a triangle with its point out on the chest, below the collar's points
    if (V) {
      const kx = body.neckR / 6, qr = V.qN - 4.2 * kx, xr = V.xv(qr) + fit.revers * kx, bx = 0.45, by = V.yZ + 0.15;
      // it is sewn on along the fold and rolls up just beyond it, then lies flat towards its outer edges
      const rc = { orient: 1, yq: true, f: (th, q) => { const A = shell(th, q), d = Math.max(0, Math.abs(A[0]) - V.xv(q)), k = smooth(V.yZ, V.yZ + 4, q) * smooth(V.qN, V.qN - 1.5, q); return addN(A, outOf(A), 0.55 * k * (d / 0.8) * Math.exp(1 - d / 0.8)); } };
      const P = (x, q) => [V.thAt(q, x), q], line = (a, b) => u => P(lerp(a[0], b[0], u), lerp(a[1], b[1], u));
      const fold = v => { const q = lerp(V.yZ, V.qN, v); return P(V.xv(q), q); }, out = line([bx, by], [xr, qr]), top = line([V.xv(V.qN), V.qN], [xr, qr]), bot = line([0, V.yZ], [bx, by]);
      pieces.push({ id: 'reverL', name: 'Rever, left', chart: rc, grain: 0.3, nu: 10, nv: 30, layer: 1.5, layerAt: u => smooth(0, 0.15, u), B: bot, T: top, L: fold, R: out, segs: { fold: ['L', 0, 1], out: ['R', 0, 1], top: ['T', 0, 1], bot: ['B', 0, 1] } });
      pieces.push({ id: 'reverR', name: 'Rever, right', chart: rc, grain: -0.3, nu: 10, nv: 30, layer: 1.5, layerAt: u => smooth(1, 0.85, u), B: u => mir(bot)(1 - u), T: u => mir(top)(1 - u), L: mir(out), R: mir(fold), segs: { fold: ['R', 0, 1], out: ['L', 0, 1], top: ['T', 0, 1], bot: ['B', 0, 1] } });
    }
    // belt, in the same cloth, with a covered buckle
    const bs = SF.makeShell(body, { ease: eL + 0.7, loose: 0.25 }), b0 = yW - 1.6, b1 = yW + 1.8;   /* outside both the bodice and the fuller legs */
    if (!o.plain) pieces.push({ id: 'belt', name: 'Belt', chart: torsoChart(bs), grain: 0, nu: 44, nv: 2, layer: 1.4, rot: true, B: lin([-PI, b0], [PI, b0]), T: lin([-PI, b1], [PI, b1]), L: lin([-PI, b0], [-PI, b1]), R: lin([PI, b0], [PI, b1]) });
    if (!o.plain) { const P = bs(0, yW + 0.1); trims.push(button('buckle', 'belt', [0, P[1], P[2] + 0.5], [0, 0, 1], 1.9, 'tack')); }
    // zip: from the bottom of the neckline down the centre front, through the waist seam, to the hip
    const ls = SF.makeShell(body, { ease: eL, loose: 0, full: true }), yTop = (V ? V.yZ : ynF(0)) - 0.3, yBot = y.hip + 3, path = [];
    for (let i = 0; i <= 14; i++) { const q = lerp(yTop, yW, i / 14), P = shell(0, q); path.push([0, q, P[2] + 0.5]); }
    for (let i = 1; i <= 8; i++) { const q = lerp(yW, yBot, i / 8), P = ls(0, q); path.push([0, q, P[2] + 0.5]); }
    pieces.push({ id: 'zip', name: 'Front zip', kind: 'zip', ribbon: true, width: 2.2, nv: 40, path, out: () => [0, 0, 1] });
    const row = off => ({ p: 'front', mid: { off, v: [0.01, 0.97] } });   /* off: cm from the centre line, so the rows run parallel to the zip */
    const ops = [
      { name: 'Shoulder seams', machine: 'safety5', seam: 'superimposed', joins: [J('front.shL', 'back.shL', 0.3), J('front.shR', 'back.shR', 0.3)], bring: ['front', 'back'], note: 'A woven suiting does not stretch, so its seams are sewn on a five-thread safety stitch machine: a chainstitch for strength and an overedge that stops the cut edges fraying, in one pass.' },
      { name: 'Set in the sleeves', machine: 'safety5', seam: 'superimposed', joins: [J('sleeveL.cap', 'front.armL+back.armL', 0.3), J('sleeveR.cap', 'front.armR+back.armR', 0.3)], note: 'The sleeves go in flat while the sides are still open. The sleeve head is a little longer than the armhole and is eased in, which gives the shoulder its shape.' },
      { name: 'Close side and underarm seams of the bodice', machine: 'safety5', seam: 'superimposed', joins: [J('front.sideL', 'back.sideL', 0.1), J('front.sideR', 'back.sideR', 0.1), J('sleeveL.underA', 'sleeveL.underB'), J('sleeveR.underA', 'sleeveR.underB')], note: 'One run from the waist, through the armpit and down to the wrist.' },
      ...lowOps,
      { name: 'Waist seam', machine: 'safety5', seam: 'superimposed', gather: true, joins: [J('front.waist', 'frontR.waist+frontL.waist', 0.3), J('back.waist', 'backL.top+backR.top', 0.3)], note: 'The bodice and the legs are joined round the waist. The legs are cut a little fuller than the bodice, as on most coveralls; the extra is drawn up in small gathers, most of it across the back. The seam will be hidden under the belt.' },
      { name: 'Attach the collar', machine: 'lock', seam: 'superimposed', stitch: [{ e: 'collar.b', in: 0.3 }, { e: 'collar.t', in: 0.5 }, { e: 'collar.l', in: 0.5 }, { e: 'collar.r', in: 0.5 }], bring: ['collar'], note: 'The collar is made up first (stitched, turned, pressed, topstitched), then sewn round the neckline. Its long points lie open either side of the zip.' },
      { name: 'Set in the front zip', machine: 'lock', seam: 'zip', bring: ['zip'], stitch: [row(-1.35), row(1.35)], note: 'The centre front is open from the neckline to the hip. One zip tape is sewn to each edge with a zipper foot, across the waist seam, and the seam is closed below the zip stop.' },
      { name: 'Hem the sleeves', machine: 'lock', seam: 'hem', stitch: ['sleeveL.wrist', 'sleeveR.wrist'].map(s => ({ e: s, in: 2 })), note: 'The sleeve ends are turned up 2 cm and stitched. A tailor would use a blind-stitch machine here, whose curved needle catches only a thread of the outer cloth so the hem does not show; this line has none, so it is a plain lockstitch.' },
      { name: 'Make and thread the belt', machine: 'lock', seam: 'topstitch', bring: ['belt', 'buckle'], stitch: [{ e: 'belt.t', in: 0.25 }, { e: 'belt.b', in: 0.25 }], note: 'The belt is a strip of the same cloth over a stiff interlining, turned and topstitched along both edges, with a buckle covered to match.' },
    ];
    if (V) {   // the collar is sewn down the V to the notch as well as round the neck; below it the V is faced, and the facing turned out as the revers
      const at = ops.findIndex(q => q.name === 'Attach the collar');
      ops.splice(at, 1, { name: 'Face the V and turn back the revers', machine: 'lock', seam: 'superimposed', bring: ['reverL', 'reverR'], joins: [J('reverL.fold', 'front.lapL', 0.3), J('reverR.fold', 'front.lapR', 0.3)], stitch: [{ e: 'reverL.out', in: 0.4 }, { e: 'reverL.top', in: 0.4 }, { e: 'reverR.out', in: 0.4 }, { e: 'reverR.top', in: 0.4 }], caught: ['reverL.bot', 'reverR.bot'], note: 'Each rever is the top of a facing cut from the corduroy. It is sewn to its side of the V right side to right side, turned out and pressed back flat over the front, so the seam is the edge of the V, then topstitched down along its other edges. Its foot goes into the zip seam.' },
        { name: 'Attach the collar', machine: 'lock', seam: 'superimposed', bring: ['collar'], joins: [J('collar.b', 'front.neckL+back.neck+front.neckR', 1)], stitch: [{ e: 'collar.t', in: 0.5 }, { e: 'collar.l', in: 0.5 }, { e: 'collar.r', in: 0.5 }], note: 'The collar is made up first (stitched, turned, pressed, topstitched), then sewn round the back of the neck and down each side of the V to the notch, where it meets the rever. Its large points lie out on the chest.' });
      ops.find(q => q.name === 'Set in the front zip').note = 'The centre front is open from the point of the V to the hip. One zip tape is sewn to each edge with a zipper foot, across the waist seam, and the seam is closed below the zip stop.';
    }
    if (o.plain) { ops.splice(ops.findIndex(q => /thread the belt/.test(q.name)), 1); ops.find(q => q.name === 'Waist seam').note = 'The bodice and the legs are joined round the waist, with a length of elastic caught in the seam at the back so the coverall sits close without a belt.'; }
    return { pieces, trims, ops, legs: low.legs, notions: o.plain ? ['Elastic 2.5 cm wide for the back waist: three quarters of the length of the back waist edge (given under The pieces)'] : [] };
  }

  // A scroll of gold sequins for each side of the chest: its two pieces and the step that sews them on. edgeAt(q): the angle of the
  // front's edge at a height; top: how high they may reach.
  function sequinScrolls(body, shell, edgeAt, top) {
    const y = body.y, pieces = [];
    // a scroll of gold sequins on each side of the chest, up from under the bust to beside the neckline. Across a piece runs the
    // distance from the middle over the cloth, so the motif keeps its shape round the bust; its outline is a mask.
    const K = clamp(body.M.chest / 92, 0.85, 1.35), W = 13.5 * K, Hm = 19.5 * K, q0 = y.bust - 6.4 * K, q1 = Math.min(q0 + Hm, top), s0 = 3.1 * K, rows = new Map();
    const row = j => { let T = rows.get(j); if (T) return T; T = [0]; let p = shell(0, j / 4); for (let i = 1; i <= 120; i++) { const c = shell(2 * i / 120, j / 4); T.push(T[i - 1] + dist(p, c)); p = c; } rows.set(j, T); return T; };
    const angR = (j, d) => { const T = row(j); let i = 1; while (i < 120 && T[i] < d) i++; return 2 * (i - 1 + clamp((d - T[i - 1]) / ((T[i] - T[i - 1]) || 1), 0, 1.5)) / 120; }, ang = (d, q) => { const j = Math.floor(q * 4), t = q * 4 - j; return lerp(angR(j, d), angR(j + 1, d), t); };
    const arcCh = { orient: 1, yq: true, f: (d, q) => shell((d < 0 ? -1 : 1) * ang(Math.abs(d), q), q), f0: (d, q) => [d, q, 0] };
    // it has to stay on the cloth: where the armhole comes in, the whole motif moves towards the middle
    let shift = 0; for (const [fx, fy] of [[0.86, 0.02], [0.74, 0.12], [0.86, 0.45], [1, 0.55], [0.9, 0.75]]) { const q = lerp(q1, q0, fy), th = edgeAt(q), j = Math.round(q * 4), T = row(j), k = clamp(th / 2 * 120, 0, 119.99), arc = lerp(T[Math.floor(k)], T[Math.floor(k) + 1], k % 1); shift = Math.max(shift, s0 + fx * W + 1.3 - arc); }
    const a0 = Math.max(0.8, s0 - shift), a1 = a0 + W;
    for (const sgn of [1, -1]) { const id = 'scroll' + (sgn > 0 ? 'L' : 'R'), x0 = sgn > 0 ? a0 : -a1, x1 = sgn > 0 ? a1 : -a0; 
      pieces.push({ id, name: `Gold sequin scroll, ${sgn > 0 ? 'left' : 'right'}`, chart: arcCh, grain: (x0 + x1) / 2, nu: 44, nv: 60, layer: 1.1, place: true, mask: 'scroll', flip: sgn < 0, free: true, fab: { cloth: 'satinlycra', print: sgn > 0 ? 'goldscroll' : 'goldscroll2', colour: '#f0b53a' }, B: lin([x0, q0], [x1, q0]), T: lin([x0, q1], [x1, q1]), L: lin([x0, q0], [x0, q1]), R: lin([x1, q0], [x1, q1]) }); }
    return { pieces, op: { name: 'Sew on the sequin scrolls', machine: null, seam: 'topstitch', lay: true, bring: ['scrollL', 'scrollR'], how: () => ['Lay the suit on a board or a dress form, stretched as it will be worn, so that the scrolls do not pucker it later.', 'Lay the two scrolls as the drawing shows, mirror images of each other and the same distance from the middle, and hold them with a few basting stitches.', 'Sew each one down by hand along its edge and down the middle of every curl, with gold-coloured thread and small, loose stitches. A machine needle would break the sequins.', 'Take out the basting. The cloth has to be able to stretch between the curls.'], note: 'The scrolls are bought ready made: sequins on a thin felt or net, cut out along the edge. The pattern piece shows the rectangle that one fills.' } };
  }

  // o.bottomOnly: just the bottom. o.balcony: underwired half cups on shoulder straps instead of triangles on
  // neck ties. o.ruched: the cups and the bottom front are gathered into fine folds.
  function bikini(body, fit, o = {}) {
    const y = body.y, H = PI / 2, { shell, chart: tc } = swimChart(body);
    const yUb = y.bust - 7.2, k = fit.cup / 100, pieces = [], ops = [];
    const bt = body.bustTh, apex = [bt, y.bust + 9.5 * k], wI = Math.max(0.03, bt - 0.42 * k), wO = bt + 0.55 * k;
    if (!o.bottomOnly && !o.balcony) for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', m = f => sgn > 0 ? f : mir(f);
      const bow = (a, b, d) => u => { const c = lin(a, b)(u); return [c[0] + d * Math.sin(PI * u), c[1]]; };
      const sp = { id: 'cup' + s, name: `Cup, ${side}`, chart: tc, grain: sgn * bt, nu: 10, nv: 12, layer: 0.6, B: m(lin([wI, yUb], [wO, yUb])), T: m(() => apex), L: m(bow([wI, yUb], apex, -0.05 * k)), R: m(bow([wO, yUb], apex, 0.1 * k)) };
      if (sgn < 0) { [sp.L, sp.R] = [sp.R, sp.L]; const B = sp.B; sp.B = u => B(1 - u); }
      pieces.push(sp);
      const P = (th, q, lift = 0.5) => { const p = shell(sgn * th, q), o = outOf(p); return [p[0] + o[0] * lift, p[1], p[2] + o[2] * lift]; };
      pieces.push({ id: 'tie' + s, name: `Neck tie, ${side}`, ribbon: true, width: 1.1, nv: 30, small: true,
        // taut from the point of the cup straight up to the side of the neck, then round to the nape, where the two are knotted;
        // the loose ends hang down the back. (Stepped in the chart's angle the tie turned on its way up the chest.)
        path: [...haltPath(body, shell, sgn, bt, apex[1] - 0.6), P(PI - 0.07, y.neck - 3.2, 1.0), P(PI - 0.2, y.neck - 8.5, 0.9)] });
    }
    if (!o.bottomOnly) pieces.push({ id: 'band', name: 'Under-bust band', chart: torsoChart(SF.makeShell(body, { ease: 0.3 })), grain: PI, nu: 40, nv: 2, layer: 1.2, rot: true, B: lin([0, yUb - 1.5], [TAU, yUb - 1.5]), T: lin([0, yUb + 0.3], [TAU, yUb + 0.3]), L: lin([0, yUb - 1.5], [0, yUb + 0.3]), R: lin([TAU, yUb - 1.5], [TAU, yUb + 0.3]) });
    if (o.balcony && !o.bottomOnly) {
      const at = clamp((y.bust + 6 - y.armpit) / (y.shoulder - y.armpit), 0.05, 0.6), ST = strapTop(body, shell, y.armpit - 3, { at, x: 0.52, w: 1 }), yC = ST.yA, aO = Math.max(ST.tF + 0.1, bt + 0.5 * k), a0 = 0.07, yIn = y.bust + 2.2 * k;
      const fold = (P, q) => { const n = outOf(P), r = o.ruched ? 0.2 * (0.5 + 0.5 * Math.sin(q * 5.2)) : 0; return [P[0] + n[0] * r, P[1], P[2] + n[2] * r]; };   // gathers lie across the cup
      const cc = { orient: 1, yq: true, f: (th, q) => fold(tc.f(th, q), q), f0: (th, q) => fold(tc.f0(th, q), q) };
      for (const sgn of [1, -1]) {
        const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', m = f => sgn > 0 ? f : mir(f);
        const sp = { id: 'cup' + s, name: `Cup, ${side}`, chart: cc, grain: sgn * bt, nu: 14, nv: 22, layer: 0.6, B: m(u => [lerp(a0, aO, u), yUb - 1.3 * k * Math.sin(PI * u)]), T: m(lin([a0, yIn], [ST.tF, yC])), L: m(lin([a0, yUb], [a0, yIn])), R: m(lin([aO, yUb], [ST.tF, yC])) };
        if (sgn < 0) { [sp.L, sp.R] = [sp.R, sp.L]; const Bq = sp.B, Tq = sp.T; sp.B = u => Bq(1 - u); sp.T = u => Tq(1 - u); }
        pieces.push(sp, strapOver(body, shell, ST, sgn, 'strap' + s, `Shoulder strap, ${side}`, 1, 0.85, yUb - 0.4));
      }
      const zp = q => { const P = shell(0, q); return [0, q, P[2] + 0.9]; };
      pieces.push({ id: 'knot', name: 'Centre loop', ribbon: true, width: 2.2, nv: 6, small: true, path: [zp(yUb - 0.8), zp((yUb + yIn) / 2), zp(yIn + 0.4)], out: () => [0, 0, 1] });
      ops.push({ name: 'Gather the cups', machine: 'zigzag', seam: 'elastic', stitch: ['cupL.l', 'cupL.r', 'cupR.l', 'cupR.r'].map(e => ({ e, in: 0.3, zig: true })), note: 'Each cup is cut about twice as tall as it will be. Elastic zigzagged down its two side edges while stretched draws the cloth up into the fine folds that run across the cup.' });
      ops.push({ name: 'Sew the cups to the band over the underwires', machine: 'cover', seam: 'hem', bring: ['band'], stitch: [{ e: 'band.t', in: 0.3, rows: 2 }, { e: 'band.b', in: 0.3 }, { e: 'cupL.b', in: 0.4 }, { e: 'cupR.b', in: 0.4 }, { e: 'cupL.t', in: 0.3 }, { e: 'cupR.t', in: 0.3 }], note: 'The top edge of each cup is turned and stitched. A curved wire in a cloth channel runs under each cup and gives it its half-moon shape. The channel is stitched to the lower edge of the cup, and the cup bases are then caught in the band.' });
      ops.push({ name: 'Bartack the centre loop and the straps', machine: 'bartack', seam: 'bartack', bring: ['knot', 'strapL', 'strapR'], tacks: [['knot', 0.5, 0.05], ['knot', 0.5, 0.95], ['strapL', 0.5, 0.02], ['strapL', 0.5, 0.98], ['strapR', 0.5, 0.02], ['strapR', 0.5, 0.98]], note: 'A loop of cloth wraps the join between the cups and pinches it in, which looks like a knot. The thin straps run from the top of each cup over the shoulder to the band at the back.' });
    }
    const rcF = (P, th, q) => { const n = outOf(P), r = o.ruched && Math.cos(th) > 0 ? 0.2 * smooth(y.crotch + 1, y.crotch + 5, q) * (0.5 + 0.5 * Math.sin(th * 36)) : 0; return [P[0] + n[0] * r, P[1], P[2] + n[2] * r]; };   // o.ruched: the bottom front is gathered into lengthwise folds
    const rc = { orient: 1, yq: true, f: (th, q) => rcF(tc.f(th, q), th, q), f0: (th, q) => rcF(tc.f0(th, q), th, q) };
    // o.highSides: the bottom's sides rise to this height (the top's corners), while its middle stays at the rise: the top edge is a deep U, front and back
    // A thong (fit.thong) needs the leg line up over the seat. On a low bottom the side band, seamed to the front, holds it down, so the
    // thong also narrows the band, front and back, as far as needed to bring the leg line 4 cm over the hip, and never below 1.2 cm.
    const yTop = o.highSides || y.hip + fit.rise, yLeg0 = yTop - fit.side, yLeg = lerp(yLeg0, Math.max(yLeg0, Math.min(yTop - 1.2, y.hip + 4)), clamp((fit.thong || 0) / 100, 0, 1));
    const yK = y.crotch - SWIM_U, deep = o.highSides ? yTop - (y.hip + fit.rise) : 0;
    const lcF = legCurve(body, shell, y.crotch, yLeg, o.legF || 2.2) /* o.legF: a lower number leaves a wider front */, lcB = thongCut(body, shell, yLeg, legCurve(body, shell, y.crotch, yLeg, o.backCut || 0.9), fit.thong) /* o.backCut: a higher number cuts the back's leg openings further in, for a narrower seat */, t0 = lcF(yK), fr = (a, b) => [frac(a, yK, yTop), frac(b, yK, yTop)];
    const sideF = fnq(lcF, yK, yTop), sideB = fnq(q => PI - lcB(q), yK, yTop), dip = c => p => deep ? yTop - deep * Math.pow(Math.abs(Math.cos(p - c)), 1.3) : yTop - 1.6 * Math.pow(Math.cos(p - c), 2);
    pieces.push({ id: 'botF', name: 'Bottom front', chart: o.ruched ? rc : tc, grain: 0, rise: yTop, nu: o.ruched ? 84 : deep ? 44 : 18, nv: deep ? 40 : 18, B: lin([-t0, yK], [t0, yK]), T: fnp(-H, H, dip(0)), L: mir(sideF), R: sideF, segs: { legR: ['L', ...fr(yK, yLeg)], sideR: ['L', ...fr(yLeg, yTop)], legL: ['R', ...fr(yK, yLeg)], sideL: ['R', ...fr(yLeg, yTop)], crotch: ['B', 0, 1], waist: ['T', 0, 1] } });
    pieces.push({ id: 'botB', name: 'Bottom back', chart: tc, grain: PI, rise: yTop, nu: deep ? 44 : 18, nv: deep ? 40 : 18, B: lin([PI - t0, yK], [PI + t0, yK]), T: deep ? fnp(H, 3 * H, dip(PI)) : lin([H, yTop], [3 * H, yTop]), L: sideB, R: mir(sideB, PI), segs: { legL: ['L', ...fr(yK, yLeg)], sideL: ['L', ...fr(yLeg, yTop)], legR: ['R', ...fr(yK, yLeg)], sideR: ['R', ...fr(yLeg, yTop)], crotch: ['B', 0, 1], waist: ['T', 0, 1] } });
    if (o.bottomOnly) {   // sold alone, so it gets its crotch lining like a swimsuit
      const yG = Math.min(y.crotch + 7, y.hip + fit.rise - 3.5), gs = fnq(q => lcF(q) * 0.96, yK, yG);
      pieces.push({ id: 'gusset', name: 'Gusset lining', chart: tc, grain: 0, nu: 6, nv: 8, layer: -0.4, B: lin([-t0 * 0.96, yK], [t0 * 0.96, yK]), T: lin([-lcF(yG) * 0.96, yG], [lcF(yG) * 0.96, yG]), L: mir(gs), R: gs });
      ops.push({ name: 'Baste the gusset lining to the front', machine: 'zigzag', seam: 'superimposed', lay: true, caught: ['gusset.l', 'gusset.r', 'gusset.b'], stitch: [{ e: 'gusset.t', in: 0.4 }], bring: ['botF'], note: 'A small lining panel inside the crotch. Zigzag, because any straight lockstitch would snap when the cloth stretches.' });
    }
    const edge = ['cupL.l', 'cupL.r', 'cupR.l', 'cupR.r'];
    if (!o.bottomOnly && !o.balcony) ops.push({ name: 'Elasticate the cup edges', machine: 'zigzag', seam: 'elastic', stitch: edge.map(e => ({ e, in: 0.25, zig: true })), note: 'Elastic is zigzagged to the slanted edges of each triangle so they lie snug.' });
    if (!o.bottomOnly && !o.balcony) ops.push({ name: 'Turn and coverstitch the cup edges', machine: 'cover', seam: 'hem', stitch: edge.map(e => ({ e, in: 0.7, rows: 2 })), note: 'The edge folds over the elastic; the coverstitch holds it and still stretches.' });
    if (!o.bottomOnly && !o.balcony) ops.push({ name: 'Sew the cups into the band', machine: 'cover', seam: 'hem', caught: ['cupL.b', 'cupR.b'], bring: ['band'], stitch: [{ e: 'band.t', in: 0.3, rows: 2 }, { e: 'band.b', in: 0.3 }], note: 'The band is a folded strip with elastic inside; the cup bases are caught in its fold.' });
    if (!o.bottomOnly && !o.balcony) ops.push({ name: 'Bartack the neck ties', machine: 'bartack', seam: 'bartack', bring: ['tieL', 'tieR'], tacks: [['tieL', 0.5, 0.03], ['tieR', 0.5, 0.03]], note: 'The ties are narrow tubes of the same cloth. A bartack anchors each to the point of its cup. The wearer knots them behind the neck; that knot is what holds the top up.' });
    ops.push({ name: 'Crotch seam of the bottom', machine: 'overlock4', seam: 'superimposed', joins: [J('botF.crotch', 'botB.crotch')], note: 'Four-thread overlock: two needle threads for strength, two looper threads wrapping the edge.' });
    ops.push({ name: 'Side seams of the bottom', machine: 'overlock4', seam: 'superimposed', joins: [J('botF.sideL', 'botB.sideL', 0.3), J('botF.sideR', 'botB.sideR', 0.3)], note: 'Short seams at the hips.' });
    const be = ['botF.legL', 'botF.legR', 'botB.legL', 'botB.legR', 'botF.waist', 'botB.waist'];
    ops.push({ name: 'Apply elastic to waist and legs', machine: 'zigzag', seam: 'elastic', stitch: be.map(e => ({ e, in: 0.25, zig: true })), note: 'The elastic is cut shorter than the opening and stretched as it is sewn.' });
    ops.push({ name: 'Turn the edges and coverstitch', machine: 'cover', seam: 'hem', stitch: be.map(e => ({ e, in: 0.7, rows: 2 })), note: 'The final pass hides the elastic inside a neat twin-needle hem.' });
    return { pieces, trims: [], ops };
  }

