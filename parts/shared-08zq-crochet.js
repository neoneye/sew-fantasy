  // -------- crocheted by hand: a bikini in cotton yarn, after reference photos. Nothing in it is cut or sewn: every piece is
  // worked to its shape with a hook, and its edges are finished rows.

  // Crocheted triangle bikini: two openwork cups that run on up into wide bands round the neck, a cord through the foot of the
  // cups that ties at the back, and a high-cut bottom with a thick edging along its top, narrow over the seat. The cords end in
  // wooden beads.
  function crochetbikini(body, fit) {
    const y = body.y, H = PI / 2, { shell, chart: tc } = swimChart(body), MESH = { print: 'crochetmesh' }, ROWS = { print: 'crochetrows' }, WOOD = '#a8662f';
    const yTop = y.hip + fit.rise + fit.high, bot = bikini(body, { rise: fit.rise, side: fit.side, cup: 100, thong: fit.thong }, { bottomOnly: true, highSides: yTop, backCut: 3.2 /* narrow over the seat even before any of it is cut away */, legF: 1.5 });
    const pieces = bot.pieces.filter(p => p.id !== 'gusset'), trims = [], k = fit.cup / 100, bt = body.bustTh, yUb = y.bust - 7.2;
    pieces.find(p => p.id === 'botB').fab = ROWS;
    // the cups: wide at the foot, and at the top as wide as the neck band that carries on from them
    const qa = lerp(y.shoulder, y.neck, 0.82), yT = y.bust + 9.5 * k, A0 = shell(bt, y.bust), Bn = shell(1.15, qa), xc = lerp(A0[0], Bn[0], (yT - y.bust) / (qa - y.bust)), wT = 4.2;
    const tI = angX(shell, yT, Math.max(0.6, xc - wT / 2)), tO = angX(shell, yT, xc + wT / 2), wI = Math.max(0.06, bt - 0.5 * k), wO = bt + 0.62 * k;
    const lift = (th, q, d) => { const p = shell(th, q), o = outOf(p); return [p[0] + o[0] * d, p[1], p[2] + o[2] * d]; };
    const cord = (id, name, path, o = {}) => pieces.push({ id, name, ribbon: true, width: 0.55, nv: Math.max(16, Math.round(path.length * 1.5)), small: true, fab: ROWS, path, ...o });
    const bead = (id, host, P) => trims.push({ ...button(id, host, [P[0], P[1] - 0.5, P[2]], [0, 0, -1], 0.42, 'bead'), colour: WOOD });
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', m = f => sgn > 0 ? f : mir(f);
      const bow = (a, b, d) => u => { const c = lin(a, b)(u); return [c[0] + d * Math.sin(PI * u), c[1]]; };
      const sp = { id: 'cup' + s, name: `Cup, ${side}`, chart: tc, grain: sgn * bt, nu: 12, nv: 16, layer: 0.6, B: m(lin([wI, yUb], [wO, yUb])), T: m(lin([tI, yT], [tO, yT])), L: m(bow([wI, yUb], [tI, yT], -0.03 * k)), R: m(bow([wO, yUb], [tO, yT], 0.12 * k)) };
      if (sgn < 0) { [sp.L, sp.R] = [sp.R, sp.L]; const Bq = sp.B, Tq = sp.T; sp.B = u => Bq(1 - u); sp.T = u => Tq(1 - u); }
      pieces.push(sp);
      // the band narrows on its way up to the side of the neck and round to the nape
      const path = haltPath(body, shell, sgn, (tI + tO) / 2, yT - 0.4);
      pieces.push({ id: 'tie' + s, name: `Neck band, ${side}`, ribbon: true, widthAt: u => lerp(wT, 2, smooth(0, 0.75, u)), width: wT, nv: 44, small: true, fab: MESH, path });
      // the cord it ends in is knotted to the other at the nape and hangs down the back
      const n = sgn > 0 ? 11 : 9, cp = []; for (let i = 0; i <= n; i++) cp.push(lift(sgn * (PI - 0.03 - 0.012 * i), y.neck - 1.5 - 2.1 * i, lerp(0.9, 0.7, Math.min(1, i / 3))));
      cord('cordN' + s, `Neck cord, ${side}`, cp); bead('beadN' + s, 'cordN' + s, cp[n]);
    }
    // one cord through the foot of both cups and right round the body, tied in a bow at the centre back
    const bs = SF.makeShell(body, { ease: 0.3 }), yC = yUb - 0.2, ring = []; for (let i = 0; i <= 90; i++) { const th = lerp(-PI, PI, i / 90), p = bs(th, yC), o = outOf(p); ring.push([p[0] + o[0] * 0.3, yC, p[2] + o[2] * 0.3]); }
    cord('band', 'Under-bust cord', ring, { nv: 120 });
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', n = sgn > 0 ? 13 : 11, cp = [], bk = (th, q, d) => { const p = bs(th, q), o = outOf(p); return [p[0] + o[0] * d, q, p[2] + o[2] * d]; };
      for (let i = 0; i <= n; i++) cp.push(bk(PI - sgn * (0.02 + 0.07 * Math.min(1, i / 2) + 0.006 * i), yC - 2.2 * i, 0.55 + 0.25 * Math.min(1, i / 2)));
      const lp = []; for (let i = 0; i <= 12; i++) { const a = TAU * i / 12, c = bk(PI - sgn * 0.02, yC, 0.9); lp.push([c[0] - sgn * 1.9 * (1 - Math.cos(a)) * 0.9, c[1] + 1.0 * Math.sin(a) - 0.5 * (1 - Math.cos(a)), c[2] - 0.25 * Math.sin(a / 2)]); }
      cord('cordB' + s, `End of the under-bust cord, ${sgn > 0 ? 'left' : 'right'}`, cp); cord('loopB' + s, `Loop of the bow, ${sgn > 0 ? 'left' : 'right'}`, lp, { out: () => [0, 0, -1] }); bead('beadB' + s, 'cordB' + s, cp[n]); }
    // the thick edging along the top of the bottom: a string of small shells, so it stands up from the cloth in ripples
    { const deep = fit.high, edge = []; for (let i = 0; i <= 240; i++) { const th = lerp(-PI, PI, i / 240), q = yTop - deep * Math.pow(Math.hypot(Math.cos(th), 0.16), 1.3) - 0.1   /* rounded over the hip, where the top edge itself comes to a corner */, d = 0.42 + 0.14 * Math.sin(i * TAU / 4); edge.push(lift(th, q, d)); }
      pieces.push({ id: 'edging', name: 'Shell edging of the bottom', ribbon: true, width: 1.5, nv: 240, small: true, fab: ROWS, path: edge }); }
    const hand = (name, bring, note, o = {}) => ({ name, machine: null, seam: 'button', hand: true, lay: true, selfEdged: true, bring, note, ...o });
    const ops = [
      hand('Crochet the two cups', ['cupL', 'cupR'], 'Each cup starts as a round flower motif: a ring of chain stitches, a round of trebles and a round of petals. It is then squared off with chain loops and worked to and fro into a triangle, a stitch fewer at each side in every row, until it is as wide as the neck band.'),
      hand('Work the neck bands on to the cups', ['tieL', 'tieR'], 'The band is worked straight on from the top of the cup in rows of open mesh (a treble, two chains, a treble), a stitch fewer every few rows so that it narrows towards the neck. It ends in a long cord of chain stitches with a row of double crochet back along it.'),
      hand('Run the cord through the cups and bead the ends', ['band', 'cordBL', 'cordBR', 'loopBL', 'loopBR', 'cordNL', 'cordNR', 'beadNL', 'beadNR', 'beadBL', 'beadBR'], 'One cord about 150 cm long is threaded in and out through the last row of both cups, so that they can be slid apart or together on it. A wooden bead is slipped on to each of the four cord ends and held by a knot. The wearer ties the neck cords at the nape and the long cord in a bow at the back.'),
      hand('Crochet the bottom and join it at the crotch', ['botF', 'botB'], 'The front begins at the crotch and widens row by row to the hips, with the same flower motif let into its middle. The back is worked in close rows of trebles and stays narrow over the seat. The two are joined at the crotch with a row of slip stitches worked through both.', { joins: [J('botF.crotch', 'botB.crotch')] }),
      hand('Join the sides', ['botF', 'botB'], 'Front and back are slip-stitched together at each hip. The join is only as long as the side is high.', { joins: [J('botF.sideL', 'botB.sideL', 0.3), J('botF.sideR', 'botB.sideR', 0.3)] }),
      hand('Work the shell edging and the leg edges', ['edging'], 'A round of shells, five trebles into one stitch and a slip stitch into the next but one, right round the top: it draws the edge in a little, so the bottom grips the hips with nothing but its own yarn. The leg openings get one round of double crochet, worked a little tight for the same reason.'),
    ];
    return { pieces, trims, ops };
  }
