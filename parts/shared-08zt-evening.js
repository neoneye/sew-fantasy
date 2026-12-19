  // -------- four evening dresses, after reference photos: two long sequin dresses, a short one with padded shoulders and a
  // keyhole front, and a mesh dress hung with strands of beads

  // Long close dress in sequin mesh that opens out from the knee to the floor. The front is cut high enough to carry its own
  // shoulders; the straps over them are bands of the same cloth.
  // Without options the neckline is a deep V in front and a deeper one behind, down to the waist, with a zip in the centre
  // back seam under it. o.knot: a small V neck, a seam under the bust, sides cut away to the waist, and a bare back: the two
  // shoulder bands run down it to a knot between the shoulder blades, into which the top of the back skirt is drawn up.
  function sequingown(body, fit, o = {}) {
    const y = body.y, H = PI / 2, yW = y.waist, yHem = Math.max(2.5, yW - fit.length), yF = Math.max(yHem + 8, Math.min(yW - 30, y.knee + fit.knee)), k = fit.flare / 100, push = legPush(body), P_ = push ? { push } : {};
    const base = SF.makeShell(body, { ease: fit.ease, loose: 0.12, hangTop: yW, soft: true, full: true });
    const out = fold => (th, q) => { const P = base(th, q); if (q >= yF) return P; const n = outOf(P), d = yF - q, r = k * d * smooth(0, 14, d) * (fold ? 0.62 + 0.38 * (0.5 + 0.5 * Math.sin(8 * th + 1.2 * Math.sin(3 * th + 0.5))) : 0.81); return [P[0] + n[0] * r, P[1], P[2] + n[2] * r]; };
    const shell = out(true), tc = { ...torsoChart(shell), f0: out(false) };
    const sw = o.knot ? 6 : 3.6, yU = o.knot ? yW + fit.side : y.armpit - 2.5, ST = strapTop(body, shell, yU, { at: o.knot ? 0.66 : 0.6, x: o.knot ? 0.6 : 0.62, w: sw }), yT = ST.yA, xs = body.sect(y.shoulder).a * (o.knot ? 0.6 : 0.62);
    const tIn = Math.min(ST.tF - 0.02, SF.angOut(shell, yT, Math.max(1, xs - sw / 2), false)), vee = (drop, t) => d => yT - drop * Math.pow(clamp(1 - Math.abs(d) / t, 0, 1), 0.92);
    // a wide band over the shoulder lies on its slope: without this its outer edge stood off the shoulder like a wing
    const slope = (S, sgn) => { const so = S.out, qc = Math.max(...S.path.map(c => c[1])) - 0.6, dx = Math.abs(shell(H, qc + 0.4)[0] - shell(H, qc - 0.4)[0]), tilt = clamp(0.8 / Math.max(0.3, dx), 0.2, 1.5); return { ...S, small: false, out: c => { const n = so(c); return norm([n[0] + sgn * (tilt * Math.max(0, n[1]) + (n[2] < 0 ? 0.55 : 0.25) * Math.abs(n[2])), n[1], n[2]]); } }; };   /* and below the top it turns a little outwards, as the chest and the shoulder blade do there */
    const qV = o.knot ? yT - fit.neck : Math.min(yT - 4, y.under + fit.neck), ynF = vee(yT - qV, tIn), sideF = q => H - ST.armF(q), pieces = [], trims = [], ops = [];
    const yE = o.knot ? y.under - 0.5 : null, ff = (a, b, lo, hi) => [frac(a, lo, hi), frac(b, lo, hi)];
    const frontPart = (id, name, lo, hi, top, extra) => pieces.push({ id, name, chart: tc, grain: 0, nu: 34, nv: Math.max(14, Math.round((hi - lo) * 1.1)), ...P_, B: lin([-H, lo], [H, lo]), T: top ? fnp(-ST.tF, ST.tF, ynF) : lin([-H, hi], [H, hi]), L: mir(fnq(sideF, lo, hi)), R: fnq(sideF, lo, hi), segs: extra });
    if (o.knot) {
      frontPart('skF', 'Skirt front', yHem, yE, false, { sideR: ['L', ...ff(yHem, yU, yHem, yE)], armR: ['L', ...ff(yU, yE, yHem, yE)], sideL: ['R', ...ff(yHem, yU, yHem, yE)], armL: ['R', ...ff(yU, yE, yHem, yE)], hem: ['B', 0, 1], top: ['T', 0, 1] });
      frontPart('bodF', 'Bodice front', yE, yT, true, { armR: ['L', 0, 1], armL: ['R', 0, 1], low: ['B', 0, 1], neck: ['T', 0, 1] });
    } else frontPart('front', 'Front', yHem, yT, true, { sideR: ['L', ...ff(yHem, yU, yHem, yT)], armR: ['L', ...ff(yU, yT, yHem, yT)], sideL: ['R', ...ff(yHem, yU, yHem, yT)], armL: ['R', ...ff(yU, yT, yHem, yT)], hem: ['B', 0, 1], neck: ['T', 0, 1] });
    const F = o.knot ? 'skF' : 'front', hems = [F + '.hem'];
    if (o.knot) {
      // the back: its top edge rises from the cut-away sides to a peak at the knot
      const yK = Math.max(yU + 2, yW + fit.knot), topB = th => yU + (yK - yU) * Math.exp(-Math.pow((th - PI) / 0.5, 2));
      pieces.push({ id: 'back', name: 'Back', chart: tc, grain: PI, nu: 60, nv: 110, ...P_, B: lin([H, yHem], [3 * H, yHem]), T: fnp(H, 3 * H, topB), L: lin([H, yHem], [H, topB(H)]), R: lin([3 * H, yHem], [3 * H, topB(3 * H)]), segs: { sideL: ['L', 0, 1], sideR: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } });
      for (const sgn of [1, -1]) pieces.push(slope(strapOver(body, shell, ST, sgn, 'band' + (sgn > 0 ? 'L' : 'R'), `Shoulder band, ${sgn > 0 ? 'left' : 'right'}`, sw, 0.07, yK + 0.6), sgn));
      const K = shell(PI, yK + 0.4), zc = K[2] - 0.5, r = 2.1, kp = []; for (let i = 0; i <= 20; i++) { const a = TAU * i / 20; kp.push([0, K[1] + r * Math.sin(a), zc - r * Math.cos(a) * 0.75]); }
      pieces.push({ id: 'knot', name: 'Knot', ribbon: true, width: 3.6, nv: 24, small: true, path: kp, out: c => norm([0, c[1] - K[1], (c[2] - zc) || -1]) });
      hems.push('back.hem');
      ops.push(
        { name: 'Clear the seam allowances', machine: 'overlock3', seam: 'edge', stitch: ['skF.sideL', 'skF.sideR', 'back.sideL', 'back.sideR'].map(e => ({ e, in: 0.2 })), note: 'Sequins in the seam allowances are crushed or picked off first, so the needle does not strike them and the seams lie flat. The cleared edges are then overlocked.' },
        { name: 'Seam under the bust', machine: 'lock', seam: 'superimposed', bring: ['bodF', 'skF'], joins: [J('bodF.low', 'skF.top', 0.3)], note: 'The bodice is cut on the straight grain and the skirt on the bias, so that the skirt clings and then swings out. The seam that joins them follows the line under the bust.' },
        { name: 'Side seams', machine: 'lock', seam: 'superimposed', bring: ['back'], joins: [J('skF.sideL', 'back.sideL', 0.3), J('skF.sideR', 'back.sideR', 0.3)], note: 'From the hem up to the waist, where the sides are cut away.' },
        { name: 'Face the neckline, the sides and the back', machine: 'lock', seam: 'topstitch', stitch: ['bodF.neck', 'bodF.armL', 'bodF.armR', 'skF.armL', 'skF.armR', 'back.top'].map(e => ({ e, in: 0.5 })), note: 'A facing of plain mesh, with no sequins, is sewn to each edge and turned in, so that nothing scratches the skin.' },
        { name: 'Make the shoulder bands and knot them', machine: 'lock', seam: 'superimposed', bring: ['bandL', 'bandR', 'knot'], tacks: [['bandL', 0.5, 0.02], ['bandR', 0.5, 0.02], ['bandL', 0.5, 0.98], ['bandR', 0.5, 0.98]], note: 'Each band is a lined strip sewn to the top of the bodice. The two run over the shoulders and down the bare back, where they are knotted round one another. The top of the back skirt is gathered into the same knot, which is then stitched so that it cannot come undone.' });
    } else {
      const tInB = Math.min(ST.tB - 0.02, SF.angOut(shell, yT, Math.max(1, xs - sw / 2), true)), qB = Math.min(yT - 6, yW + fit.back), ynB = th => vee(yT - qB, tInB)(th - PI), sideB = fnq(q => H + ST.armB(q), yHem, yT);
      pieces.push({ id: 'backL', name: 'Back, left', chart: tc, grain: PI, nu: 22, nv: 120, ...P_, B: lin([H, yHem], [PI, yHem]), T: fnp(PI - ST.tB, PI, ynB), L: sideB, R: lin([PI, yHem], [PI, qB]), segs: { side: ['L', ...ff(yHem, yU, yHem, yT)], arm: ['L', ...ff(yU, yT, yHem, yT)], cb: ['R', 0, 1], hem: ['B', 0, 1], neck: ['T', 0, 1] } });
      pieces.push({ id: 'backR', name: 'Back, right', chart: tc, grain: PI, nu: 22, nv: 120, ...P_, B: lin([PI, yHem], [3 * H, yHem]), T: fnp(PI, PI + ST.tB, ynB), L: lin([PI, yHem], [PI, qB]), R: mir(sideB, PI), segs: { side: ['R', ...ff(yHem, yU, yHem, yT)], arm: ['R', ...ff(yU, yT, yHem, yT)], cb: ['L', 0, 1], hem: ['B', 0, 1], neck: ['T', 0, 1] } });
      pieces.push(slope(ST.strap(1, 'strapL', 'Shoulder strap, left', sw), 1), slope(ST.strap(-1, 'strapR', 'Shoulder strap, right', sw), -1));
      const zTop = qB - 0.6, zBot = Math.max(yHem + 4, y.hip - 4), zpath = []; for (let i = 0; i <= 10; i++) { const P = shell(PI, lerp(zBot, zTop, i / 10)); zpath.push([0, P[1], P[2] - 0.2]); }
      pieces.push({ id: 'zip', name: 'Back zip', kind: 'zip', ribbon: true, width: 1.6, nv: 24, path: zpath, out: () => [0, 0, -1] });
      const zf = frac(zBot, yHem, qB); hems.push('backL.hem', 'backR.hem');
      ops.push(
        { name: 'Clear the seam allowances', machine: 'overlock3', seam: 'edge', stitch: ['front.sideL', 'front.sideR', 'backL.side', 'backR.side', 'backL.cb', 'backR.cb'].map(e => ({ e, in: 0.2 })), note: 'Sequins in the seam allowances are crushed or picked off first, so the needle does not strike them and the seams lie flat. The cleared edges are then overlocked.' },
        { name: 'Centre back seam below the zip', machine: 'lock', seam: 'superimposed', bring: ['backL', 'backR'], joins: [J('backL.cb', 'backR.cb')], stitch: [{ e: 'backL.cb', s: [0, zf], in: 0.2 }], note: 'Both backs are cut on the bias, so the print meets at an angle down this seam. It is sewn from the hem up to where the zip will end.' },
        { name: 'Set in the back zip', machine: 'lock', seam: 'zip', bring: ['zip'], stitch: [{ e: 'backL.cb', s: [zf, 1], in: 0.5 }, { e: 'backR.cb', s: [zf, 1], in: 0.5 }], note: 'A concealed zip from the point of the V down over the seat.' },
        { name: 'Side seams', machine: 'lock', seam: 'superimposed', bring: ['front'], joins: [J('front.sideL', 'backL.side', 0.3), J('front.sideR', 'backR.side', 0.3)], note: 'One run from underarm to hem on each side.' },
        { name: 'Face the necklines and armholes', machine: 'lock', seam: 'topstitch', stitch: ['front.neck', 'backL.neck', 'backR.neck', 'front.armL', 'front.armR', 'backL.arm', 'backR.arm'].map(e => ({ e, in: 0.5 })), note: 'A facing of plain mesh, with no sequins, is sewn to each edge and turned in, so that nothing scratches the skin. A narrow tape in the edge of each V keeps the bias from stretching.' },
        { name: 'Attach the shoulder straps', machine: 'lock', seam: 'superimposed', bring: ['strapL', 'strapR'], tacks: [['strapL', 0.5, 0.03], ['strapL', 0.5, 0.97], ['strapR', 0.5, 0.03], ['strapR', 0.5, 0.97]], note: 'Each strap is a lined band of the dress cloth that carries the edge of the front V over the shoulder into the edge of the back V.' });
    }
    ops.push({ name: 'Hem', machine: 'lock', seam: 'hem', stitch: hems.map(e => ({ e, in: 1 })), note: 'The dress hangs for a day before it is hemmed, because bias-cut cloth drops unevenly. The hem is then levelled, faced with plain mesh and stitched.' });
    return { pieces, trims, ops };
  }

  // Mid-calf dress of stretch jersey hung all over with strands of beads (on the real dress the ground is a fine mesh). The front is a narrow panel that widens from a
  // straight high neckline to the side seams at the waist; the back is bare above the waist. Thin cords run from the top corners
  // over the shoulders, cross on the back and tie at the waist. The hem curves up into an opening at the left side seam.
  function beaddress(body, fit) {
    const y = body.y, H = PI / 2, yW = y.waist, yHem = Math.max(y.ankle + 6, yW - fit.length), push = legPush(body), P_ = push ? { push } : {};
    const shell = SF.makeShell(body, { ease: 0.5, loose: 0.12, hangTop: yW, soft: true, full: true }), tc = torsoChart(shell);
    const yS = yW + fit.side, yBk = yW + fit.back, ST = strapTop(body, shell, yS, { at: 0.66, x: 0.42, w: 0.8 }), yT = ST.yA;
    const aO = q => q <= yS ? H : lerp(H, ST.tF, Math.pow(frac(q, yS, yT), 1.8)), up = fit.slit, hemF = th => yHem + up * Math.exp(-Math.pow((th - H) / 0.42, 2)), hL = hemF(H), topB = th => lerp(yBk, yS, Math.pow(Math.abs(th - PI) / H, 1.7));
    const f = (a, b, lo) => [frac(a, lo, yT), frac(b, lo, yT)], pieces = [], trims = [];
    pieces.push({ id: 'front', name: 'Front', chart: tc, grain: 0, nu: 44, nv: 110, ...P_, B: fnp(-H, H, hemF), T: lin([-ST.tF, yT], [ST.tF, yT]), L: mir(fnq(aO, hemF(-H), yT)), R: fnq(aO, hL, yT), segs: { sideR: ['L', ...f(hemF(-H), yS, hemF(-H))], armR: ['L', ...f(yS, yT, hemF(-H))], sideL: ['R', ...f(hL, yS, hL)], armL: ['R', ...f(yS, yT, hL)], hem: ['B', 0, 1], neck: ['T', 0, 1] } });
    pieces.push({ id: 'back', name: 'Back', chart: tc, grain: PI, nu: 44, nv: 90, ...P_, B: fnp(H, 3 * H, hemF), T: fnp(H, 3 * H, topB), L: lin([H, hL], [H, yS]), R: lin([3 * H, hemF(3 * H)], [3 * H, yS]), segs: { sideL: ['L', 0, 1], sideR: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } });
    const CORD = { cloth: 'satin', print: 'solid' }, mT = -0.62;
    for (const sgn of [1, -1]) pieces.push({ ...strapOver(body, shell, ST, sgn, 'cord' + (sgn > 0 ? 'L' : 'R'), `Shoulder cord, ${sgn > 0 ? 'left' : 'right'}`, 0.6, mT, topB(PI - mT) - 0.4, sgn > 0 ? 0.25 : 0), fab: CORD });
    // the cord across the back at the waist, and its bow
    const qC = yBk + 0.6, wp = []; for (let i = 0; i <= 16; i++) { const P = shell(PI + lerp(mT, -mT, i / 16), qC), n = outOf(P); wp.push([P[0] + n[0] * 0.6, P[1], P[2] + n[2] * 0.6]); }
    pieces.push({ id: 'cordW', name: 'Waist cord', ribbon: true, width: 0.6, nv: 24, small: true, path: wp, fab: CORD });
    const Kn = shell(PI, qC), bow = [];
    for (const [sgn, s, sn] of [[1, 'L', 'left'], [-1, 'R', 'right']]) {
      const lp = [], tl = []; for (let i = 0; i <= 16; i++) { const a = TAU * i / 16; lp.push([sgn * 2.4 * (1 - Math.cos(a)) * 0.5, Kn[1] - 0.9 * (1 - Math.cos(a)) * 0.5 + 1.1 * Math.sin(a), Kn[2] - 0.8 - 0.3 * Math.sin(a / 2)]); }
      for (let i = 0; i <= 14; i++) { const t = i / 14, q = Kn[1] - (sgn > 0 ? 17 : 14) * t, P = shell(PI + sgn * (0.02 + 0.07 * t), Math.max(yHem + 1, q)), n = outOf(P); tl.push([P[0] + n[0] * 0.8, q, Math.min(Kn[2] - 0.7, P[2] + n[2] * 0.8)]); }
      pieces.push({ id: 'bowLoop' + s, name: `Bow, ${sn} loop`, ribbon: true, width: 0.6, nv: 24, small: true, out: () => [0, 0, -1], path: lp, fab: CORD }, { id: 'bowEnd' + s, name: `Bow, ${sn} end`, ribbon: true, width: 0.6, nv: 24, small: true, out: () => [0, 0, -1], path: tl, fab: CORD }); bow.push('bowLoop' + s, 'bowEnd' + s);
    }
    // strands of beads, each hung by its two ends so that it falls in a swag across the dress
    const rnd = (i, k2) => { const s = Math.sin(i * 127.1 + k2 * 311.7) * 43758.5453; return s - Math.floor(s); }, strands = [], tk = [], nS = Math.round(fit.strands);
    const strand = (i, back, q0) => { const span = back ? H * 0.94 : aO(Math.min(q0, yT - 1)) * 0.94, a = lerp(-1, -0.25, rnd(i, 1)) * span, b = lerp(0.25, 1, rnd(i, 2)) * span, dq = lerp(-9, 9, rnd(i, 3)), sag = lerp(2.5, 6, rnd(i, 4)) * (b - a) / PI * 2, path = [];
      for (let j = 0; j <= 22; j++) { const t = j / 22, th = (back ? PI : 0) + lerp(a, b, t), q = Math.max(hemF(th) + 0.5, lerp(q0, q0 + dq, t) - sag * Math.sin(PI * t)), P = shell(th, Math.min(q, back ? topB(th) - 0.5 : yT - 0.5)), n = outOf(P), d = 0.35 + 0.8 * Math.sin(PI * t); path.push([P[0] + n[0] * d, P[1], P[2] + n[2] * d]); }
      const id = 'strand' + (strands.length + 1); pieces.push({ id, name: `Bead strand ${strands.length + 1}`, ribbon: true, width: 0.65, nv: 40, small: true, path, fab: { cloth: 'sequin', print: 'solid', colour: i % 4 === 1 ? '#e6bb4a' : '#4fc2b1' } }); strands.push(id); tk.push([id, 0.5, 0.03], [id, 0.5, 0.97]); };
    const nF = Math.round(nS * 0.6), nB = nS - nF;
    for (let i = 0; i < nF; i++) strand(i, false, lerp(yT - 3, yHem + 14, (i + 0.5) / nF));
    for (let i = 0; i < nB; i++) strand(i + 40, true, lerp(yBk - 4, yHem + 14, (i + 0.5) / nB));
    const ops = [
      { name: 'Side seams', machine: 'overlock4', seam: 'superimposed', bring: ['front', 'back'], joins: [J('front.sideL', 'back.sideL', 0.2), J('front.sideR', 'back.sideR', 0.2)], note: 'The dress is sewn before any bead goes on it. On the left the seam stops short of the hem, which curves up into it.' },
      { name: 'Bind the top edges', machine: 'cover', seam: 'hem', stitch: ['front.neck', 'front.armL', 'front.armR', 'back.top'].map(e => ({ e, in: 0.4, rows: 2 })), note: 'A narrow strip of the cloth, folded over the edge and coverstitched. It carries the weight of the beads, so a clear elastic is fed into it.' },
      { name: 'Hem', machine: 'overlock3', seam: 'edge', stitch: ['front.hem', 'back.hem'].map(e => ({ e, in: 0.2 })), note: 'A narrow rolled hem, which follows the curve up into the opening at the side.' },
      { name: 'Hang the strands of beads', machine: null, seam: 'bartack', bring: strands, tacks: tk, note: 'Small glass beads are threaded on strong thread and each strand is sewn to the dress by hand at its two ends, a little longer than the distance between them, so that it hangs in a swag. Here and there a group of strands is threaded with gold beads. On the real dress there are several hundred strands, which cover a ground of fine mesh almost completely; here the closest ones are a print on jersey and only some stand free.' },
      { name: 'Attach the cords and tie them', machine: 'bartack', seam: 'bartack', bring: ['cordL', 'cordR', 'cordW', ...bow], tacks: [['cordL', 0.5, 0.02], ['cordR', 0.5, 0.02]], note: 'Thin rouleau cords are bartacked to the top corners of the front. They go over the shoulders, cross on the back, pass through a thread loop at each side of the back and tie in a bow at the waist.' },
    ];
    return { pieces, trims, ops };
  }

  // Short close dress with a stand collar, padded shoulders that end in a square corner, and long sleeves that open out a little
  // over the hand. The front bodice is cut in two halves, which are joined only at three points: under the collar, below the bust
  // and above the waist seam; between them it stands open in a large keyhole and a small one, with a metal button at each
  // point. The skirt front is folded into soft pleats that run from the waist seam at the left. A zip closes the centre back.
  // It is the uniform form of the sheath (qipao), with its one-piece front cut up.
  function keyholeshoulder(body, fit) {
    const y = body.y, H = PI / 2, g = qipao(body, { length: fit.length, sleeve: fit.sleeve, ease: fit.ease, flare: 0 }, { bell: fit.bell, bellLast: 16, uni: { front: 'buttons', closed: true, buttons: { n: 1, cols: 1, q0: y.neck - 2, q1: y.waist + 3, r: 0.9 }, backSeams: true, pads: fit.pads, collarH: fit.collar, flare: 0 } });
    const by = id => g.pieces.find(p => p.id === id), F = by('front'), Bk = by('back'), ch = F.chart, yHem = F.B(0)[1], qTop = F.T(0.5)[1], yWs = y.waist - 1.5;
    let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (F.R(m)[1] < yWs) lo = m; else hi = m; } const vW = (lo + hi) / 2, thS = F.R(vW)[0], up = v => vW + v * (1 - vW), re = ([e, a, b]) => [e, clamp((a - vW) / (1 - vW), 0, 1), clamp((b - vW) / (1 - vW), 0, 1)];
    // the keyholes: how far each edge stands from the centre front, in cm, at every height
    const qA = by('collar').B(0)[1] - 0.9, qB = Math.max(y.waist + 7, y.under - 1), qB2 = qB - 1.6, qC = Math.max(yWs + 2.2, qB2 - 6.5), w = fit.key / 2;
    const xK = q => q > qB && q < qA ? w * Math.pow(Math.sin(PI * Math.pow(frac(q, qA, qB), 0.86)), 0.85) : q > qC && q < qB2 ? 0.16 * w * Math.pow(Math.sin(PI * frac(q, qC, qB2)), 0.8) : 0;
    const aK = q => { const x = xK(q); if (x < 1e-4) return 0; let a = 0, b = 1.2; for (let k = 0; k < 22; k++) { const m = (a + b) / 2; if (ch.f(m, q)[0] < x) a = m; else b = m; } return (a + b) / 2; };
    const fq = q => frac(q, yWs, qTop), cfSegs = e => ({ cfLow: [e, 0, fq(qC)], key2: [e, fq(qC), fq(qB2)], mid: [e, fq(qB2), fq(qB)], key: [e, fq(qB), fq(qA)], cfTop: [e, fq(qA), 1] });
    // the folds of the skirt front: they fan out from the waist seam at the wearer's left and die away towards the hem and the other side
    const R0 = 17, fan = (th, q) => { if (Math.abs(th) >= H || q >= yWs) return 0; const dx = (1.42 - th) * R0, dy = yWs + 1.5 - q, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx); return Math.pow(0.5 + 0.5 * Math.cos(38 * a + 0.6), 1.4) * smooth(1, 6, d) * smooth(58, 20, d) * smooth(H, H - 0.3, Math.abs(th)) * smooth(yHem + 1, yHem + 9, q) * smooth(yWs, yWs - 2.5, q); };
    const skCh = { ...ch, f0: ch.f0 || ch.f, f: (th, q) => { const P = ch.f(th, q), r = fit.pleats * fan(th, q); if (r <= 0) return P; const n = outOf(P); return [P[0] + n[0] * r, P[1], P[2] + n[2] * r]; } };
    const nv2 = Math.max(20, Math.round((F.nv || 40) * (1 - vW))), common = { chart: ch, grain: 0, nu: Math.max(14, Math.round((F.nu || 30) / 2)), nv: nv2 };
    const parts = [
      { id: 'skF', name: 'Skirt front', chart: skCh, grain: 0, nu: 110, nv: 60, B: F.B, T: lin([-thS, yWs], [thS, yWs]), L: v => F.L(v * vW), R: v => F.R(v * vW), segs: { sideR: ['L', 0, 1], sideL: ['R', 0, 1], hem: ['B', 0, 1], waist: ['T', 0, 1] } },
      { ...common, id: 'bodFL', name: 'Bodice front, left', B: lin([0, yWs], [thS, yWs]), T: u => F.T(0.5 + u / 2), L: fnq(aK, yWs, qTop), R: v => F.R(up(v)), segs: { sideL: re(F.segs.sideL), armL: re(F.segs.armL), shL: re(F.segs.shL), waist: ['B', 0, 1], neck: ['T', 0, 1], ...cfSegs('L') } },
      { ...common, id: 'bodFR', name: 'Bodice front, right', B: lin([-thS, yWs], [0, yWs]), T: u => F.T(u / 2), L: v => F.L(up(v)), R: mir(fnq(aK, yWs, qTop)), segs: { sideR: re(F.segs.sideR), armR: re(F.segs.armR), shR: re(F.segs.shR), waist: ['B', 0, 1], neck: ['T', 0, 1], ...cfSegs('R') } },
    ];
    const pieces = [...parts, ...g.pieces.filter(p => p.id !== 'front' && p.id !== 'placket')];
    // every seam and row of stitching that named the one-piece front now names the parts it was cut into
    const where = seg => seg === 'hem' ? ['skF'] : seg === 'neck' ? ['bodFR', 'bodFL'] : /^side/.test(seg) ? ['skF', 'bodF' + seg.slice(-1)] : ['bodF' + seg.slice(-1)];
    const ends = l => l.flatMap(([p, seg]) => p === 'front' ? where(seg).map(q => [q, seg]) : [[p, seg]]);
    const ops = g.ops.filter(q => q.name !== 'Make the front placket' && q.name !== 'Sew on the buttons').map(q => ({ ...q,
      ...(q.joins ? { joins: q.joins.map(j => ({ ...j, a: ends(j.a), b: ends(j.b) })) } : {}),
      ...(q.stitch ? { stitch: q.stitch.flatMap(t => t.e && t.e.startsWith('front.') ? where(t.e.slice(6)).map(p => ({ ...t, e: p + '.' + t.e.slice(6) })) : [t]) } : {}),
      ...(q.bring ? { bring: q.bring.flatMap(b => b === 'front' ? ['skF', 'bodFL', 'bodFR'] : [b]) } : {}) }));
    for (const q of ops) { if (q.name === 'Right side and underarm seam') q.note = 'The other side is closed the same way.'; if (q.name === 'Attach the stand collar') q.note = 'A stiffened band standing up round the neck. Its two ends meet at the throat, above the keyhole, and are held together by the top button; at the back it is open, and the zip runs up into it.'; }
    // the buttons: smooth domed metal ones, at the three points where the halves meet
    const trims = [], btn = (i, q) => { const P = ch.f(0, q), n = outOf(P); trims.push({ ...button('btn' + i, 'bodFL', P, n, 0.95, 'ball'), colour: '#d2d5db' }); };
    btn(1, qA + 0.5); btn(2, (qB + qB2) / 2); btn(3, qC - 0.7);
    // the zip down the centre back, and a dart either side of it
    const bc = Bk.chart, zT = by('collar').T(0.5)[1] - 0.4, zB = y.hip - 2, zp = []; for (let i = 0; i <= 14; i++) { const P = bc.f(PI, lerp(zB, Math.min(zT, Bk.T(0.5)[1] + fit.collar - 0.6), i / 14)); zp.push([0, P[1], P[2] - 0.25]); }
    pieces.push({ id: 'zip', name: 'Back zip', kind: 'zip', ribbon: true, width: 1, nv: 30, path: zp, out: () => [0, 0, -1] });
    const bHem = Bk.B(0)[1], bTop = Bk.T(0.5)[1], bv = q => frac(q, bHem, bTop), dart = u => ({ p: 'back', uv: [[u, bv(y.waist - 11)], [u, bv(y.waist + 13)]] });
    const first = [
      { name: 'Join the bodice fronts at three points', machine: 'lock', seam: 'superimposed', bring: ['bodFL', 'bodFR'], joins: [J('bodFL.cfLow', 'bodFR.cfLow'), J('bodFL.mid', 'bodFR.mid'), J('bodFL.cfTop', 'bodFR.cfTop')], note: 'The two halves are sewn together only for a short way above the waist, for a short way below the bust, and at the neck. Between those points their edges curve apart.' },
      { name: 'Face the keyholes', machine: 'lock', seam: 'topstitch', stitch: ['bodFL.key', 'bodFR.key', 'bodFL.key2', 'bodFR.key2'].map(e => ({ e, in: 0.45 })), note: 'A shaped facing is sewn round each opening, turned in and topstitched a little way from the edge, which makes the raised rim that runs round the keyholes.' },
      { name: 'Pleat the skirt front and sew the waist seam', machine: 'lock', seam: 'superimposed', bring: ['skF'], joins: [J('bodFR.waist+bodFL.waist', 'skF.waist', 0.4)], note: 'Soft pleats are folded into the waist seam and the side seam at the left, so that folds run across the front of the skirt and die away towards the hem. On the real dress the skirt front is cut wider and longer on that side to make them; here the piece is drawn without that extra cloth.' },
      { name: 'Back darts', machine: 'lock', seam: 'topstitch', bring: ['back'], stitch: [dart(0.36), dart(0.64)], note: 'A long dart either side of the centre back takes the cloth in at the waist. Each is sewn from the middle out to its two points.' },
      { name: 'Set in the back zip', machine: 'lock', seam: 'zip', bring: ['zip'], stitch: [{ p: 'back', uv: [[0.492, bv(zB)], [0.492, 0.99]] }, { p: 'back', uv: [[0.508, bv(zB)], [0.508, 0.99]] }], note: 'A concealed zip from the top of the collar down over the seat. Here the back is one piece and the zip is laid on it.' },
    ];
    ops.unshift(...first);
    ops.push({ name: 'Sew on the buttons', machine: null, seam: 'button', bring: trims.map(t => t.id), note: 'Three smooth domed metal buttons on shanks, sewn on by hand: one at the throat, one below the bust and one above the waist seam.' });
    return { pieces, trims, ops, ...(g.legs ? { legs: g.legs } : {}) };
  }
