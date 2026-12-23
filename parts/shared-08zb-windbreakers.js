  // -------- two 1980s nylon jackets with hoods, after the owner's reference photos: a plum windbreaker with a silver chevron
  // yoke and raglan sleeves, and a red pull-on anorak with a striped band round the chest and both sleeves

  // A sleeve of a softBlock that does what the arm does, standing a little off the forearm, with shallow crinkled folds gathered
  // above the cuff (mostly in the lowest third, down to t1), as thin nylon taffeta makes them. The folds are unevenly spaced, lean
  // a little round the arm and come and go round it, so they do not read as the rings of a quilted sleeve; the upper arm is smooth.
  function foldedSleeve(body, w, sgn, t1, k = 1) {
    const c = w.chart, L0 = body.armLen, wave = (a, t) => { const d = t - 0.42 * L0; if (d <= 0) return 0; const m = smooth(0, 9, d) * smooth(-0.5, 2, t1 - t), low = smooth(0.55 * t1, 0.8 * t1, t),
        p = 1.45 * d + 1.0 * Math.sin(0.31 * d + 1) + 0.5 * Math.sin(0.77 * d) + 1.3 * Math.sin(a + 0.4) + 0.4 * Math.sin(2 * a + 0.3 * d),
        patch = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(1.3 * a + 0.45 * d + 0.8), 2);
      return k * m * (0.32 + 0.45 * low * patch * Math.pow(0.5 + 0.5 * Math.sin(p), 2.2)); };
    const f = (a, t) => { const P = c.f(a, t), r = wave(a, t); if (r < 1e-3) return P; const n = norm(sub(P, body.armPoint(sgn, a, clamp(t, 0, L0), 0))); return [P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r]; };
    return { ...w, chart: { ...c, f, f0: c.f0 || c.f }, nv: 150 };
  }
  // A ribbed band round the hem of a softBlock's body, from yB up to yHem, in pieces between the angles given ([id, name, from,
  // to, name of the edge at from, at to]); it starts a little under the body's edge and draws in below it.
  function hemRib(body, B, yB, yHem, parts, fab) {
    const bs = (th, q) => { const P = B.shell(th, Math.min(q, yHem + 0.3)), n = outOf(P), k = -0.35 * smooth(yHem, yB, q) - 0.1; return [P[0] + n[0] * k, q, P[2] + n[2] * k]; };   // below the hem it follows the close shell the body is drawn in to, so it stays clear of the seat
    return { bs, pieces: parts.map(([id, name, a, b, l, r]) => ({ id, name, chart: torsoChart(bs), grain: (a + b) / 2, nu: Math.max(16, Math.round(60 * (b - a) / PI)), nv: 10, layer: 0.3, push: legPush(body), fab, B: lin([a, yB], [b, yB]), T: lin([a, yHem + 0.3], [b, yHem + 0.3]), L: lin([a, yB], [a, yHem + 0.3]), R: lin([b, yB], [b, yHem + 0.3]), segs: { low: ['B', 0, 1], top: ['T', 0, 1], [l]: ['L', 0, 1], [r]: ['R', 0, 1] } })) };
  }

  // Shiny plum nylon windbreaker with a full zip, raglan sleeves and a silver yoke: a chevron in front whose point is at the zip,
  // a broad rounded yoke behind, and over the top of both sleeves. Rib cuffs and a deep rib waistband, two slanting zipped
  // pockets, and a hood with a drawcord, worn down.
  function plumwindbreaker(body, fit) {
    const y = body.y, H = PI / 2, kx = clamp(body.M.shoulder / 46, 0.75, 1.3), SV = { cloth: 'nylontaffeta', print: 'solid', colour: '#a8a9a8' }, RIB = { cloth: 'ribknit' }, SILVER = '#cfd1d6';
    const yB = y.hip - fit.length, yHem = yB + fit.band, pieces = [], trims = [];
    const shell = blousedShell(body, yHem, { ease: fit.ease, loose: 1, puff: 1.1, rise: 12 }), B = softBlock(body, { shell, yHem, neck: 2.4, neckB: 1, nk: 2.2, lift: 0.7, NR: 170, legs: true });
    // the raglan seams, from the neck down to just above the underarm (qA), as on the raglan tee
    const qA = B.yU + 2.6, vA = frac(qA, yHem, B.yT), vU = frac(B.yU, yHem, B.yT);
    const rag = back => { const c = (back ? B.fB : B.fF)(back ? 0 : 1, vA), xe = Math.abs(B.shell(c[0], c[1])[0]), th = neckAngle(B, body.neckR + 2), qN = B.ring.at(back ? PI - th : th), xN = Math.min(body.neckR + 1.6, xe - 4); return { xe, x: q => q <= qA ? 99 : lerp(xe + 0.05, xN, Math.pow(clamp((q - qA) / (qN - qA), 0, 1), 0.82)) }; };
    const RF = rag(false), RB = rag(true);
    // the lower edge of the yoke: in front straight up and out from its point at the zip to where the raglan seam meets the armhole,
    // behind a broad curve, lowest in the middle
    const chev = B.line(false, x => lerp(y.armpit - fit.point, qA, Math.min(1, x / RF.xe))), yoke = B.line(true, x => lerp(y.armpit - 2, qA, Math.pow(Math.min(1, x / RB.xe), 2)));
    const uL = B.upright(false, 1, RF.x), uR = B.upright(false, -1, RF.x), bL = B.upright(true, 1, RB.x), bR = B.upright(true, -1, RB.x);
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) {
      const L = sgn > 0, u = L ? { u0: 0.5, u1: uL } : { u0: uR, u1: 0.5 }, I = L ? 'L' : 'R', O = L ? 'R' : 'L';
      const f = B.cell('front' + s, `Front, ${sn}`, { ...u, v1: chev, nu: 44 }), tU = vU / chev(L ? 1 : 0); f.segs = { hem: ['B', 0, 1], chev: ['T', 0, 1], zip: [I, 0, 1], ['side' + s]: [O, 0, tU], ['arm' + s]: [O, tU, 1] }; pieces.push(f);
      pieces.push(B.cell('yokeF' + s, `Yoke, front ${sn}`, { ...u, v0: chev, nu: 44, fab: SV, names: L ? { l: 'zip', r: 'rag', b: 'chev', t: 'neck' } : { l: 'rag', r: 'zip', b: 'chev', t: 'neck' } }));
      pieces.push(B.cell('frontR' + s, `Raglan part, front ${sn}`, { u0: L ? uL : 0, u1: L ? 1 : uR, v0: vA, nu: 26, fab: SV, names: { [L ? 'l' : 'r']: 'rag', b: 'tip', t: 'neck' } }));
      pieces.push(B.cell('backR' + s, `Raglan part, back ${sn}`, { back: true, u0: L ? 0 : bR, u1: L ? bL : 1, v0: vA, nu: 26, fab: SV, names: { [L ? 'r' : 'l']: 'rag', b: 'tip', t: 'neck' } }));
    }
    { const p = B.cell('back', 'Back', { back: true, u0: bL, u1: bR, v1: yoke, nu: 64 }), tU = vU / yoke(0); p.segs = { hem: ['B', 0, 1], yoke: ['T', 0, 1], sideL: ['L', 0, tU], armL: ['L', tU, 1], sideR: ['R', 0, tU], armR: ['R', tU, 1] }; pieces.push(p); }
    pieces.push(B.cell('yokeB', 'Yoke, back', { back: true, u0: bL, u1: bR, v0: yoke, nu: 64, fab: SV, names: { l: 'ragL', r: 'ragR', b: 'yoke', t: 'neck' } }));
    // the sleeves: the silver of the yoke goes on over the top of each, down to a line from the one end of the raglan seam to the other
    const L0 = body.armLen, tC = Math.min(fit.sleeve, L0 - 1) - 6;
    // where on the head of the sleeve the raglan seam meets it, as the sleeve's angle (0 on top, plus in front): the head is laid
    // along the armhole by length, from the underarm (a half turn) to the top
    const armA = (sgn, front) => { let Lq = 0, Lt = 0, p = null; for (let i = 0; i <= 120; i++) { const q = lerp(B.yU, B.qc, i / 120), P = B.shell(sgn * (front ? H - B.cut.F(q) : H + B.cut.B(q)), q); if (p) { const d = dist(P, p); Lt += d; if (q <= qA + 1e-9) Lq += d; } p = P; } return PI * (1 - Lq / Lt); };
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) {
      const w = foldedSleeve(body, B.sleeve(sgn, tC, 1.3, 1.35), sgn, tC, 0.7), cap = a => w.T(clamp((a + PI) / TAU, 0, 1))[1], aF = armA(sgn, true), aB = armA(sgn, false);
      // a ring round the arm through both ends, a little higher on top of the arm, so it carries on the slant of the chevron
      const line = a => { const e = a >= 0 ? aF : aB, g = Math.max(0, Math.cos(a) - Math.cos(e)) / (1 - Math.cos(e)); return lerp(cap(-aB), cap(aF), smooth(-0.8, 0.8, a)) - fit.rise * g; }, top = a => Math.max(cap(a), line(a)), sB = (PI - aB) / TAU, sF = (PI + aF) / TAU;
      pieces.push({ ...w, T: fnp(-PI, PI, top), segs: { capB: ['T', 0, sB], yoke: ['T', sB, sF], capF: ['T', sF, 1], underA: ['L', 0, 1], underB: ['R', 0, 1], wrist: ['B', 0, 1] } });
      pieces.push({ ...w, id: 'yokeS' + s, name: `Yoke over the sleeve, ${sn}`, liner: undefined, fab: SV, nu: 60, nv: 40, B: fnp(-aB, aF, line), T: fnp(-aB, aF, cap), L: lin([-aB, cap(-aB)], [-aB, cap(-aB)]), R: lin([aF, cap(aF)], [aF, cap(aF)]), segs: { cap: ['T', 0, 1], low: ['B', 0, 1] } });
      pieces.push(cuffRing(body, sgn, 'cuff', 'Ribbed cuff', tC - 0.4, tC + 6, t => body.armR(clamp(t, 0, L0)) + lerp(1.3, 0.6, smooth(tC - 0.4, tC + 2, t)), { fab: RIB, nv: 16, on: { f: w.chart.f, t: tC } }));
    }
    const rib = hemRib(body, B, yB, yHem, [['bandFL', 'Rib waistband, front left', 0, H, 'zip', 'sideL'], ['bandFR', 'Rib waistband, front right', -H, 0, 'sideR', 'zip'], ['bandB', 'Rib waistband, back', H, 3 * H, 'sideL', 'sideR']], RIB); pieces.push(...rib.pieces);
    // the zip, from the bottom of the waistband to the neck, closed
    { const path = [], qN = B.ring.at(0) - 0.2; for (let i = 0; i <= 60; i++) { const q = lerp(yB + 0.4, qN, i / 60); if (q < yHem) { const P = rib.bs(0, q); path.push([0, q, P[2] + 0.45]); } else path.push(B.pt(0, q, 0.35)); } pieces.push({ id: 'zip', name: 'Front zip', kind: 'zip', zipStyle: 'plum', ribbon: true, width: 1.1, nv: 90, path, out: () => [0, 0, 1] }); const P = B.pt(0, qN - 1.2, 0.75); trims.push({ ...button('pull', 'yokeFL', P, [0, 0, 1], 0.5, 'pull'), colour: SILVER, dir: [0, -1, 0] }); }
    // the hood and its cord, through two eyelets
    const x0 = 3.6, qa = B.ring.at(0.5) - 1; pieces.push(...lyingHood(body, B, neckAngle(B, 0.4), fit.hood, { flat: 0.6 }), ...hoodCords(B, x0, { colour: '#2a1822', print: 'solid' }, { len: 20, spread: 0.9 }));
    for (const [s, sgn] of [['L', 1], ['R', -1]]) { const P = B.pt(sgn * x0, qa, 0.45); trims.push({ ...button('eyelet' + s, 'yokeF' + s, P, outOf(P), 0.42, 'ring'), colour: SILVER }); }
    // the zipped pockets, slanting, low on the front
    const ptF = { orient: 1, yq: true, f: (x, q) => B.pt(x, q, 0) }, q0 = yHem + 4, q1 = q0 + 14, welts = [], pz = [];
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) {
      const id = 'pocketW' + s, x = q => sgn * lerp(15, 12.6, frac(q, q0, q1)) * kx, ww = 0.95; welts.push(id);
      pieces.push({ id, name: `Pocket welt, ${sn}`, chart: ptF, grain: sgn * 9, nu: 4, nv: 24, layer: 1, push: B.push, B: u => [x(q0) + lerp(-ww, ww, u), q0], T: u => [x(q1) + lerp(-ww, ww, u), q1], L: v => { const q = lerp(q0, q1, v); return [x(q) - ww, q]; }, R: v => { const q = lerp(q0, q1, v); return [x(q) + ww, q]; }, segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } });
      const path = []; for (let i = 0; i <= 16; i++) { const q = lerp(q0 + 0.5, q1 - 0.5, i / 16); path.push(B.pt(x(q), q, 0.62)); } pieces.push({ id: 'pocketZip' + s, name: `Pocket zip, ${sn}`, kind: 'zip', zipStyle: 'plum', ribbon: true, width: 0.9, nv: 30, small: true, path, out: P => outOf(P) }); pz.push('pocketZip' + s);
      const P = B.pt(x(q0 + 1.3), q0 + 1.3, 0.85); trims.push({ ...button('pocketPull' + s, id, P, outOf(P), 0.4, 'pull'), colour: SILVER, dir: [0, -1, 0] }); pz.push('pocketPull' + s);
    }
    const LR = f => ['L', 'R'].flatMap(f), neck = 'yokeFR.neck+frontRR.neck+backRR.neck+yokeB.neck+backRL.neck+frontRL.neck+yokeFL.neck', ops = [
      { name: 'Sew the yoke to the fronts and the back', machine: 'lock', seam: 'topstitch', bring: ['frontL', 'frontR', 'back', 'yokeFL', 'yokeFR', 'yokeB'], joins: [...LR(s => [J(`yokeF${s}.chev`, `front${s}.chev`, 0.3)]), J('yokeB.yoke', 'back.yoke', 0.3)], stitch: [...LR(s => [{ e: `yokeF${s}.chev`, in: 0.2 }]), { e: 'yokeB.yoke', in: 0.2 }], note: 'The silver nylon is joined to the plum along the chevron and the curve behind, pressed up and edge-stitched.' },
      { name: 'Set the zipped pockets', machine: 'lock', seam: 'topstitch', lay: true, bring: [...welts, ...pz], parts: [{ name: 'Pocket bag', n: 4, w: 18, h: 22, cloth: 'lining' }], stitch: welts.flatMap(i => ['l', 'r'].map(e => ({ e: `${i}.${e}`, in: 0.2 }))), note: 'A slanting slot is cut in each front and faced with a narrow welt, and a zip is stitched behind it with its teeth showing. The pocket bag hangs inside.' },
      { name: 'Bar-tack the ends of the pockets', machine: 'bartack', seam: 'bartack', stitch: welts.flatMap(i => ['b', 't'].map(e => ({ e: `${i}.${e}`, in: 0.2 }))), note: 'A short, dense zigzag across each end of the slot.' },
      { name: 'Join the silver head to each sleeve', machine: 'lock', seam: 'topstitch', bring: ['capL', 'capR', 'yokeSL', 'yokeSR'], joins: LR(s => [J(`yokeS${s}.low`, `cap${s}.yoke`, 0.3)]), stitch: LR(s => [{ e: `yokeS${s}.low`, in: 0.2 }]), note: 'The line across the top of the sleeve carries on the line of the yoke on the body.' },
      { name: 'Join the sleeves over the shoulder', machine: 'lock', seam: 'superimposed', bring: ['frontRL', 'frontRR', 'backRL', 'backRR'], joins: LR(s => [J(`frontR${s}.sh${s}`, `backR${s}.sh${s}`, 0.3), J(`yokeS${s}.cap`, `frontR${s}.arm${s}+backR${s}.arm${s}`, 0.6), J(`cap${s}.capF`, `front${s}.arm${s}`, 0.4), J(`cap${s}.capB`, `back.arm${s}`, 0.4)]), caught: LR(s => [`frontR${s}.tip`, `backR${s}.tip`]), note: 'A raglan sleeve is one piece from the wrist to the neck. Here it is drawn as the sleeve and the parts that lie on the front and the back, and the seams between them do not show.' },
      { name: 'Sew the raglan seams', machine: 'lock', seam: 'topstitch', joins: LR(s => [J(`yokeF${s}.rag`, `frontR${s}.rag`, 0.4), J(`yokeB.rag${s}`, `backR${s}.rag`, 0.4)]), stitch: LR(s => [{ e: `yokeF${s}.rag`, in: 0.2 }, { e: `yokeB.rag${s}`, in: 0.2 }]), note: 'Four slanting seams from the neck to the underarm, edge-stitched.' },
      { name: 'Side and underarm seams', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`front${s}.side${s}`, `back.side${s}`, 0.3), J(`cap${s}.underA`, `cap${s}.underB`)]), note: 'In one run from hem to wrist.' },
      { name: 'Make the hood', machine: 'lock', seam: 'superimposed', bring: ['cowlL', 'cowlR'], joins: [J('cowlL.crown', 'cowlR.crown', 0.3)], stitch: [{ e: 'cowlL.face', in: 2 }, { e: 'cowlR.face', in: 2 }, { e: 'cowlL.edge', in: 0.6 }, { e: 'cowlR.edge', in: 0.6 }], parts: [{ name: 'Hood lining', n: 2, w: 26, h: 36, cloth: 'lining' }], note: 'Two halves joined over the crown, lined, and a tunnel stitched round the opening for the cord.' },
      { name: 'Attach the hood', machine: 'lock', seam: 'superimposed', joins: [J('cowlL.sewn+cowlR.sewn', neck, 1)], note: 'From the zip on the one side round to the zip on the other. The seam is bound inside.' },
      { name: 'Set in the front zip', machine: 'lock', seam: 'zip', bring: ['zip', 'pull'], stitch: LR(s => [`front${s}.zip`, `yokeF${s}.zip`, `bandF${s}.zip`]).map(e => ({ e, in: 0.5 })), note: 'An open-ended plum coil zip with a silver slider, from the foot of the rib to the neck.' },
      { name: 'Set the eyelets and thread the cord', machine: null, seam: 'button', bring: ['eyeletL', 'eyeletR', 'cordL', 'cordR'], note: 'Two metal eyelets pressed into the front of the neck; the cord runs round the hood through its tunnel.' },
      { name: 'Attach the cuffs', machine: 'overlock4', seam: 'elastic', bring: ['cuffL', 'cuffR'], joins: LR(s => [J(`cuff${s}.l`, `cuff${s}.r`, 0.2), J(`cuff${s}.t`, `cap${s}.wrist`, 1)]), caught: ['cuffL.b', 'cuffR.b'], note: 'Rib, folded double and stretched on.' },
      { name: 'Attach the waistband', machine: 'overlock4', seam: 'elastic', bring: ['bandFL', 'bandFR', 'bandB'], joins: [J('bandFL.sideL', 'bandB.sideL', 0.2), J('bandFR.sideR', 'bandB.sideR', 0.2), ...LR(s => [J(`bandF${s}.top`, `front${s}.hem`, 1)]), J('bandB.top', 'back.hem', 1)], caught: ['bandFL.low', 'bandFR.low', 'bandB.low'], note: 'A deep rib, folded double. It is shorter than the hem, so the nylon blouses over it.' },
    ];
    return { pieces, trims, ops };
  }

  // Red nylon anorak, pulled on over the head: loose and hip length, a short zip at the neck between two upright seams, a hood
  // with a white cord, worn down, and a band right round the body and both sleeves at the chest: a slate-blue stripe between two
  // narrow cream ones. A big pocket in front under the band, with a flap over a zip, and elastic at the wrists and the hem.
  function redanorak(body, fit) {
    const y = body.y, H = PI / 2, kx = clamp(body.M.shoulder / 46, 0.75, 1.3), CREAM = { cloth: 'nylontaffeta', print: 'solid', colour: '#e9dca0' }, SLATE = { cloth: 'nylontaffeta', print: 'solid', colour: '#56708c' }, WHITE = { colour: '#f1efe8', print: 'solid' };
    const yHem = y.hip - fit.length, pieces = [], trims = [];
    const shell = blousedShell(body, yHem, { ease: fit.ease, loose: 1, close: fit.ease - 1.2, closeLoose: 0.8, puff: 0.45, rise: 9, draw: 0.6, gather: 0.3 }), B = softBlock(body, { shell, yHem, neck: 2.8, neckB: 1, nk: 2.6, lift: 0.7, NR: 170, legs: true });
    // the band: its top fit.band below the underarm; the slate panel is sewn in between the body pieces, and the cream stripes are
    // laid over its two seams
    const sw = 2, bw = 7, qT = Math.max(B.yU - fit.band, Math.min(B.yU - 1, yHem + 25.1)), q1 = qT - sw / 2, q0 = qT - 1.5 * sw - bw, hiF = B.line(false, () => q1), loF = B.line(false, () => q0), hiB = B.line(true, () => q1), loB = B.line(true, () => q0);
    // the middle of the front, between two upright seams that run from the neckline down to the band, with the slit for the zip
    const qN = B.ring.at(0), gx = 0.9, qZ = Math.max(qN - fit.zip, q1 + 1.5), qE = B.ring.at(neckAngle(B, gx)), slit = B.line(false, x => x < gx ? qZ + (qE - qZ) * x / gx : 1e4);
    const xNk = Math.abs(B.shell(H, B.ring.at(H))[0]), x1 = Math.min(10.5 * kx, xNk - 1.4), x0s = Math.min(8 * kx, x1), sx = q => lerp(x0s, x1, Math.pow(frac(q, q1, y.neck), 0.9)), sL = B.upright(false, 1, sx), sR = B.upright(false, -1, sx);
    const F = B.cell('front', 'Front, middle', { u0: sR, u1: sL, v0: hiF, v1: slit, nu: 120, level: false, names: { l: 'seamR', r: 'seamL', b: 'low' } });
    const uE = (() => { let u = 0.5; while (u > 0.02) { const c = F.T(u); if (c[1] >= B.ring.at(c[0]) - 0.05) break; u -= 1 / 120; } return Math.round(u * 120) / 120; })();
    delete F.segs.top; F.segs = { ...F.segs, neckR: ['T', 0, uE], slitR: ['T', uE, 0.5], slitL: ['T', 0.5, 1 - uE], neckL: ['T', 1 - uE, 1] }; pieces.push(F);
    // the rows that hold the zip, 0.5 cm out from the slit at each height. Found from the piece's own map, since the slit is a
    // sharp V in the top edge and a row set in from that edge wanders where the columns either side of the V crowd together
    // (between the rows and columns of the mesh it is taken straight across, as the cloth is drawn and measured)
    const mesh = (s, t) => { const x = s * F.nu, y = t * F.nv, i = Math.min(F.nu - 1, Math.floor(x)), j = Math.min(F.nv - 1, Math.floor(y)), a = x - i, b = y - j, c = (di, dj) => F.fill((i + di) / F.nu, (j + dj) / F.nv);
      return [0, 1].map(k => lerp(lerp(c(0, 0)[k], c(1, 0)[k], a), lerp(c(0, 1)[k], c(1, 1)[k], a), b)); };
    const slitUV = (sg, X, Q) => { let lo = 0, hi = 0.5; const tAt = s => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (mesh(s, m)[1] < Q) a = m; else b = m; } return a; };
      for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2, s = 0.5 + sg * m, c = mesh(s, tAt(s)); if (Math.abs(B.shell(c[0], c[1])[0]) < X) lo = m; else hi = m; } const s = 0.5 + sg * lo; return [s, tAt(s)]; };
    const slitRows = [1, -1].map(sg => ({ p: 'front', fine: true, uv: [...Array(13)].map((_, i) => { const q = lerp(qZ + 0.3, qE - 0.4, i / 12); return slitUV(sg, gx * (q - qZ) / (qE - qZ) + 0.5, q); }) }));
    pieces.push(B.cell('panelL', 'Front side panel, left', { u0: sL, u1: 1, v0: hiF, nu: 40, names: { l: 'seam', b: 'low' } }), B.cell('panelR', 'Front side panel, right', { u0: 0, u1: sR, v0: hiF, nu: 40, names: { r: 'seam', b: 'low' } }));
    pieces.push(B.cell('bandF', 'Chest band, front', { v0: loF, v1: hiF, nu: 80, fab: SLATE, names: { b: 'low', t: 'top' } }), B.cell('lowF', 'Front, below the band', { v1: loF, nu: 70, names: { t: 'top' } }));
    pieces.push(B.cell('back', 'Back', { back: true, v0: hiB, nu: 70, names: { b: 'low' } }), B.cell('bandB', 'Chest band, back', { back: true, v0: loB, v1: hiB, nu: 80, fab: SLATE, names: { b: 'low', t: 'top' } }), B.cell('lowB', 'Back, below the band', { back: true, v1: loB, nu: 70, names: { t: 'top' } }));
    // the cream stripes over the seams, round the body
    const stripes = [], strip = (id, name, a, b, l, r, qa, qb, chart, more = {}) => { stripes.push(id); return { id, name, chart, grain: 0, nu: 70, nv: 4, layer: 1.1, fab: CREAM, B: lin([a, qa], [b, qa]), T: lin([a, qb], [b, qb]), L: lin([a, qa], [a, qb]), R: lin([b, qa], [b, qb]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], [l]: ['L', 0, 1], [r]: ['R', 0, 1] }, ...more }; };
    for (const [k, qa] of [['Hi', qT - sw], ['Lo', q0 - sw / 2]]) pieces.push(strip('stripe' + k + 'F', `Cream stripe, ${k === 'Hi' ? 'upper' : 'lower'}, front`, -H, H, 'endR', 'endL', qa, qa + sw, B.tc, { push: B.push }), strip('stripe' + k + 'B', `Cream stripe, ${k === 'Hi' ? 'upper' : 'lower'}, back`, H, 3 * H, 'endL', 'endR', qa, qa + sw, B.tc, { push: B.push }));
    // the sleeves, cut across at the same heights as the body when the arms hang
    const L0 = body.armLen;
    for (const [s, sgn, sn] of [['L', 1, 'left'], ['R', -1, 'right']]) {
      const t1 = clamp(fit.sleeve, 30, L0 - 0.5), w0 = B.sleeve(sgn, t1, 0.9, 1.7), c = w0.chart, cap = a => w0.T(clamp((a + PI) / TAU, 0, 1))[1];
      // at the wrist the sleeve is drawn in by its elastic into small gathers, and puffs out over it
      const f = (a, t) => { const P = c.f(a, t), d = t1 - t; if (d > 7) return P; const C = body.armPoint(sgn, a, clamp(t, 0, L0), 0), D = sub(P, C), R = Math.hypot(...D), n = D.map(x => x / R), k = smooth(3.2, 1, d), r = lerp(R, body.armR(clamp(t, 0, L0)) + 0.75 + 0.22 * Math.sin(17 * a + 1.3 * Math.sin(3 * a)), k) + 0.55 * Math.sin(PI * clamp((d - 1.6) / 5.4, 0, 1)); return [C[0] + n[0] * r, C[1] + n[1] * r, C[2] + n[2] * r]; };
      const w = foldedSleeve(body, { ...w0, chart: { ...c, f, f0: c.f0 || c.f } }, sgn, t1 - 4, 0.6), ch = w.chart;
      // how far down the arm the sleeve is at the height q, at its angle a, with the arm hanging
      const at = q => a => { let lo = cap(a) + 0.3, hi = t1; if (ch.f0(a, lo)[1] < q) return lo; for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (ch.f0(a, m)[1] > q) lo = m; else hi = m; } return (lo + hi) / 2; };
      const memo = fn => { const M = new Map(); return a => { let v = M.get(a); if (v === undefined) M.set(a, v = fn(a)); return v; }; }, tHi = memo(at(q1)), tLo = memo(at(q0)), part = (id, name, T, Bt, more) => ({ ...w, liner: undefined, id, name, nv: 60, T: fnp(-PI, PI, T), B: fnp(-PI, PI, Bt), L: lin([-PI, Bt(-PI)], [-PI, T(-PI)]), R: lin([PI, Bt(PI)], [PI, T(PI)]), ...more });
      pieces.push(part('cap' + s, `Sleeve, ${sn}`, cap, tHi, { liner: w.liner, nv: 50, segs: { cap: ['T', 0, 1], low: ['B', 0, 1], underA: ['L', 0, 1], underB: ['R', 0, 1] } }), part('bandS' + s, `Chest band, ${sn} sleeve`, tHi, tLo, { fab: SLATE, nv: 24, segs: { top: ['T', 0, 1], low: ['B', 0, 1], underA: ['L', 0, 1], underB: ['R', 0, 1] } }), part('low' + s, `Lower sleeve, ${sn}`, tLo, () => t1, { nv: 150, segs: { top: ['T', 0, 1], wrist: ['B', 0, 1], underA: ['L', 0, 1], underB: ['R', 0, 1] } }));
      for (const [k, qa] of [['Hi', qT - sw], ['Lo', q0 - sw / 2]]) { const tb = memo(at(qa)), tt = memo(at(qa + sw)); pieces.push({ ...strip('stripe' + k + s, `Cream stripe, ${k === 'Hi' ? 'upper' : 'lower'}, ${sn} sleeve`, -PI, PI, 'endA', 'endB', 0, 0, ch), nu: 64, layer: 1.2, B: fnp(-PI, PI, tb), T: fnp(-PI, PI, tt), L: lin([-PI, tb(-PI)], [-PI, tt(-PI)]), R: lin([PI, tb(PI)], [PI, tt(PI)]) }); }
    }
    // the kangaroo pocket, just below the band, with a zip across it under a flap (on a short anorak the band rises, if it must, to leave the pocket 10 cm deep). A short pocket (the band low on a short anorak) gets a shallower flap, and the zip stays under it
    const yp1 = q0 - sw / 2 - 0.6, yp0 = Math.max(yHem + 3.5, yp1 - fit.pocket), wp = q => lerp(12.4, 13.4, frac(q, yp0, yp1)) * kx, fd = Math.min(6, 0.4 * (yp1 - yp0)), yf0 = yp1 - fd, wf = 13.9 * kx, bulge = (x, q) => 0.15 + 0.55 * Math.sin(PI * clamp(0.5 + x / (2 * wf), 0, 1)) * Math.sin(PI * frac(q, yp0, yp1)), pC = { orient: 1, f: spanStep(body, (x, q) => B.pt(x, q, bulge(x, q)), wp) }, fC = { orient: 1, f: spanStep(body, (x, q) => B.pt(x, q, flapOff(x, q)), () => wf) };   // the pocket bellies out a little, and the flap's lower edge stands off it
    // the flap is a doubled layer: it stands a little higher off the pocket towards its foot, and its lower edge and sides turn
    // under, so a strip of cloth facing down and in shades it off from the pocket below. Its lower edge stands about 0.3 cm off
    // the pocket at the ends and 0.5 cm at the middle.
    function flapOff(x, q) { const s = frac(yp1 + 0.2 - q, 0, yp1 + 0.2 - yf0), mid = Math.sin(PI * clamp(0.5 + x / (2 * wf), 0, 1)), wq = lerp(wf - 1, wf, frac(q, yf0, yp1 + 0.2)), roll = 0.45 * smooth(0.7, 0, q - yf0) + 0.3 * smooth(0.6, 0, wq - Math.abs(x));
      return bulge(x, q) + 0.2 + smooth(0, 1, s) * (0.55 + 0.2 * mid - roll); }
    pieces.push({ id: 'pocket', name: 'Kangaroo pocket', chart: pC, grain: 0, nu: 50, nv: 40, layer: 1, B: lin([-wp(yp0), yp0], [wp(yp0), yp0]), T: lin([-wp(yp1), yp1], [wp(yp1), yp1]), L: v => { const q = lerp(yp0, yp1, v); return [-wp(q), q]; }, R: v => { const q = lerp(yp0, yp1, v); return [wp(q), q]; }, segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } });
    pieces.push({ id: 'flap', name: 'Pocket flap', chart: fC, grain: 0, nu: 80, nv: 36, layer: 2.4, B: lin([-wf + 1, yf0], [wf - 1, yf0]), T: lin([-wf, yp1 + 0.2], [wf, yp1 + 0.2]), L: lin([-wf + 1, yf0], [-wf, yp1 + 0.2]), R: lin([wf - 1, yf0], [wf, yp1 + 0.2]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } });
    const qz = yp1 - Math.min(3.6, 0.6 * fd), zx = 11 * kx, zipRows = [-0.45, 0.45].map(d => ({ p: 'pocket', uv: [0, 0.25, 0.5, 0.75, 1].map(k => { const q = qz + d, w = wp(q); return [0.5 + lerp(-zx, zx, k) / (2 * w), (q - yp0) / (yp1 - yp0)]; }) })); { const path = []; for (let i = 0; i <= 24; i++) { const x = lerp(-zx, zx, i / 24); path.push(B.pt(x, qz, bulge(x, qz) + 0.4)); } pieces.push({ id: 'pocketZip', name: 'Pocket zip', kind: 'zip', zipStyle: 'red', ribbon: true, width: 0.9, nv: 40, small: true, path, out: P => outOf(P) }); }
    // the zip's slider is drawn to its end on the right as one looks at it, under the flap, and its red pull hangs down from it so far that its tip peeps out below the flap's edge
    { const x = zx - 0.7, P = B.pt(x, qz, bulge(x, qz) + 0.25), rp = clamp((fd - (yp1 - qz) + 1) / 3.1, 0.55, 1.1); trims.push({ ...button('pocketPull', 'pocket', P, outOf(P), rp, 'pull'), colour: '#e2505a', dir: [0, -1, 0] }); }
    // the neck zip, closed
    for (const sg of [1, -1]) { const path = []; for (let i = 0; i <= 20; i++) { const u = lerp(0.5, sg > 0 ? 1 - uE : uE, i / 20), cc = F.T(u), P = B.shell(cc[0], cc[1]), n = outOf(P); path.push([sg * 0.5, P[1], P[2] + n[2] * 0.3]); } pieces.push({ id: 'zip' + (sg > 0 ? 'L' : 'R'), name: `Front zip, ${sg > 0 ? 'left' : 'right'} half`, kind: 'zip', tapes: 1, zipStyle: 'red', ribbon: true, width: 1, nv: 36, small: true, path, out: () => [0, 0.2, 1] }); }
    { const P = B.pt(0, qN - 2.2, 0.6); trims.push({ ...button('pull', 'front', P, [0, 0, 1], 0.5, 'pull'), colour: '#b8222c', dir: [0, -1, 0] }); }
    // the hood and its cord
    pieces.push(...lyingHood(body, B, neckAngle(B, 0.4), fit.hood), ...hoodCords(B, 3.4, WHITE, { len: 21, spread: 1.1, width: 0.6 }));
    // the cord in the hem, out through two eyelets in the middle of the front; both ends go down through one barrel cord stopper
    // and hang below it a little unevenly, each with a small cap on its end
    const Zc = B.pt(0, yHem + 1, 0)[2], hem = [], yT0 = yHem - 2.9, yT1 = yHem - 4.9, Zt = Zc + 1.2;
    for (const sg of [1, -1]) { const A = B.pt(sg * 1.3, yHem + 1, 0.35), end = sg > 0 ? [0.55, yHem - 7.4, Zt - 0.1] : [-0.3, yHem - 8.1, Zt - 0.1], path = [A, [sg * 0.95, yHem - 0.6, Zc + 0.95], [sg * 0.35, yHem - 2.2, Zt - 0.05], [sg * 0.18, yT0, Zt], [sg * 0.18, yT1, Zt], [sg * 0.3, yHem - 5.8, Zt - 0.05], end];
      hem.push('hemCord' + (sg > 0 ? 'L' : 'R')); pieces.push({ id: hem[hem.length - 1], name: 'Cord in the hem', ribbon: true, width: 0.5, nv: 30, small: true, fab: WHITE, path });
      const cap = 'cordEnd' + (sg > 0 ? 'L' : 'R'); trims.push({ ...button(cap, 'lowF', [end[0], end[1] - 0.45, end[2] - 0.35], [0, 0, 1], 0.2, 'endcap'), colour: '#ece9e0', dir: [0, -1, 0] }); hem.push(cap); }
    trims.push({ ...button('toggle', 'lowF', [0, (yT0 + yT1) / 2, Zt - 0.35], [0, 0, 1], 0.9, 'toggle'), colour: '#ece9e0', dir: [0, -1, 0] });
    const LR = f => ['L', 'R'].flatMap(f), ops = [
      { name: 'Set the zip into the front', machine: 'lock', seam: 'zip', bring: ['front', 'zipL', 'zipR', 'pull'], stitch: slitRows, caught: ['front.slitL', 'front.slitR'], parts: [{ name: 'Facing of the slit', n: 1, w: 8, h: Math.round(qE - qZ + 4), shaped: true }], note: 'The slit is faced, slashed and turned, and a red coil zip stitched behind it with its teeth showing. A small metal stop closes its foot.' },
      { name: 'Join the side panels to the middle of the front', machine: 'lock', seam: 'topstitch', bring: ['panelL', 'panelR'], joins: [J('front.seamL', 'panelL.seam', 0.3), J('front.seamR', 'panelR.seam', 0.3)], stitch: [{ e: 'front.seamL', in: 0.6 }, { e: 'front.seamR', in: 0.6 }], note: 'Two upright seams from the neck down to the band, pressed towards the middle and topstitched.' },
      { name: 'Sew in the chest band', machine: 'lock', seam: 'superimposed', bring: ['bandF', 'lowF', 'back', 'bandB', 'lowB'], joins: [J('panelR.low+front.low+panelL.low', 'bandF.top', 0.4), J('bandF.low', 'lowF.top', 0.3), J('back.low', 'bandB.top', 0.3), J('bandB.low', 'lowB.top', 0.3)], note: 'The slate-blue panel is sewn in between the upper and lower body, front and back.' },
      { name: 'Set the zip into the pocket', machine: 'lock', seam: 'zip', lay: true, bring: ['pocket', 'pocketZip', 'pocketPull'], stitch: zipRows, parts: [{ name: 'Facing of the slot', n: 1, w: 6, h: Math.round(2 * zx + 4), shaped: true }], note: 'A slot is cut across the pocket, under its top edge, faced, and a red zip stitched behind it.' },
      { name: 'Sew on the kangaroo pocket and its flap', machine: 'lock', seam: 'topstitch', lay: true, bring: ['flap'], parts: [{ name: 'Pocket facing', n: 1, w: 26, h: 5 }], stitch: [...['l', 'r', 'b', 't'].map(e => ({ e: `pocket.${e}`, in: 0.3 })), { e: 'flap.t', in: 0.4 }, { e: 'flap.t', in: 1 }], note: 'The pocket is stitched down all round, just under the band, and the flap, doubled and turned, is stitched over its zip along its top.' },
      { name: 'Hem the flap', machine: 'lock', seam: 'hem', stitch: ['l', 'r', 'b'].map(e => ({ e: `flap.${e}`, in: 0.4 })), note: 'Done before it goes on: the flap is made of two layers stitched round and turned, then edge-stitched.' },
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['back'], joins: LR(s => [J(`panel${s}.sh${s}`, `back.sh${s}`, 0.3)]), note: 'Overlocked together and topstitched towards the back.' },
      { name: 'Make up the sleeves', machine: 'lock', seam: 'superimposed', bring: ['capL', 'capR', 'bandSL', 'bandSR', 'lowL', 'lowR'], joins: LR(s => [J(`cap${s}.low`, `bandS${s}.top`, 0.3), J(`bandS${s}.low`, `low${s}.top`, 0.3)]), note: 'Each sleeve in three: the upper sleeve, the slate band and the lower sleeve, flat.' },
      { name: 'Lay the cream stripes over the seams of the band', thread: '#e2d496', machine: 'lock', seam: 'topstitch', lay: true, bring: stripes, stitch: stripes.flatMap(i => [{ e: `${i}.t`, in: 0.15 }, { e: `${i}.b`, in: 0.15 }]), caught: stripes.flatMap(i => /[FB]$/.test(i) ? [`${i}.endL`, `${i}.endR`] : [`${i}.endA`, `${i}.endB`]), note: 'A cream tape, its edges folded under, is edge-stitched along both sides over each seam of the band, on the body and on each sleeve. Its ends are caught in the side and underarm seams.' },
      { name: 'Set in the sleeves', machine: 'lock', seam: 'superimposed', joins: LR(s => [J(`cap${s}.cap`, `panel${s}.arm${s}+back.arm${s}`, 0.6)]), note: 'Flat, before the sides are closed, so the band on the sleeve meets the band on the body.' },
      { name: 'Side and underarm seams', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`panel${s}.side${s}+bandF.side${s}+lowF.side${s}`, `back.side${s}+bandB.side${s}+lowB.side${s}`, 0.4), J(`cap${s}.underA+bandS${s}.underA+low${s}.underA`, `cap${s}.underB+bandS${s}.underB+low${s}.underB`)]), note: 'In one run from hem to wrist, matching the stripes at the seam.' },
      { name: 'Make the hood', machine: 'lock', seam: 'superimposed', bring: ['cowlL', 'cowlR'], joins: [J('cowlL.crown', 'cowlR.crown', 0.3)], stitch: [{ e: 'cowlL.face', in: 2 }, { e: 'cowlR.face', in: 2 }, { e: 'cowlL.edge', in: 0.6 }, { e: 'cowlR.edge', in: 0.6 }], note: 'Two halves joined over the crown. A tunnel is stitched round the opening for the cord.' },
      { name: 'Attach the hood', machine: 'lock', seam: 'superimposed', joins: [J('cowlL.sewn+cowlR.sewn', 'front.neckL+panelL.neck+back.neck+panelR.neck+front.neckR', 1)], note: 'From the one side of the zip round to the other. The seam is bound inside.' },
      { name: 'Thread the cord of the hood', machine: null, seam: 'button', bring: ['cordL', 'cordR'], note: 'A round white cord, knotted at its ends.' },
      { name: 'Elastic in the wrists', machine: 'lock', seam: 'elastic', stitch: LR(s => [{ e: `low${s}.wrist`, in: 2.2 }]), note: 'The end of each sleeve is turned up into a casing and an elastic run through it, which draws it into small gathers.' },
      { name: 'Hem casing, elastic and cord', machine: 'lock', seam: 'elastic', bring: [...hem, 'toggle'], stitch: ['lowF.hem', 'lowB.hem'].map(e => ({ e, in: 2.2 })), note: 'The hem is turned up into a casing with an elastic in the back and a white cord all round, which comes out through two eyelets in the middle of the front. Both ends are threaded down through a barrel cord stopper and capped.' },
    ];
    return { pieces, trims, ops };
  }
