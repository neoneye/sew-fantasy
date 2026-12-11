  // -------- a denim trucker jacket of the 1980s

  // The shirt block cut short and boxy, ending at the high hip in a straight band that buttons at the front. Each front has a
  // flapped chest pocket, and two rows of topstitching running from under the flap down to the band, drawing together as they
  // go: on the jacket these hold two narrow pleats. All the buttons are tack buttons, pressed on, as on jeans.
  function trucker(body, fit) {
    const y = body.y, H = PI / 2, ov = 0.085, hB = 4.5, nb = 5, yHem = y.crotch + 2 - fit.length;
    const g = shirt(body, fit, { uniform: true, loose: 0.8, buttons: nb, btnTo: yHem + 5 }), P = id => g.pieces.find(p => p.id === id);
    // no shoulder straps
    g.pieces = g.pieces.filter(p => !/^epaulette/.test(p.id)); g.trims = g.trims.filter(t => !/^ebtn/.test(t.id)); g.ops = g.ops.filter(q => q.name !== 'Sew on the shoulder straps');
    for (const t of g.trims) t.style = 'tack';
    // the hem band: a straight doubled strip the length of the jacket's lower edge, its left end lapping over the right
    const shell = SF.makeShell(body, { ease: fit.ease, loose: 0.8, hangTop: y.armpit }), tc = torsoChart(shell), b0 = yHem - hB, b1 = yHem + 0.4, a0 = -ov, a1 = TAU + ov;
    g.pieces.push({ id: 'hemBand', name: 'Hem band', chart: tc, grain: PI, nu: 96, nv: 4, layer: 1.2, layerAt: u => 1 + 0.9 * smooth(0.06, 0, u) /* its left end rises to lap over the right */, rot: true, B: lin([a0, b0], [a1, b0]), T: lin([a0, b1], [a1, b1]), L: lin([a0, b0], [a0, b1]), R: lin([a1, b0], [a1, b1]) });
    { const Q = shell(0, (b0 + b1) / 2), n = outOf(Q); g.trims.push(button('btnBand', 'hemBand', [Q[0] + n[0] * 0.5, Q[1], Q[2] + n[2] * 0.5 + 0.35], [0, 0, 1], 0.62, 'tack')); }
    // the two rows on each front, as places on the piece: across it (0 at its left edge) and up it (0 at the hem)
    const top = body.y.bust + 5 - 12.5 - 1.4, neck = P('frontL').T, rowAt = (sgn, thA, thB) => [0, 0.25, 0.5, 0.75, 1].map(k => {
      const q = lerp(yHem + 0.3, top, k), th = lerp(thA, thB, k), side = P('frontL').R(frac(q, yHem, y.neck + 0.2))[0], u = (th + ov) / (side + ov), yT = neck(u)[1];
      return [sgn > 0 ? u : 1 - u, (q - yHem) / (yT - yHem)]; });
    const rows = [1, -1].flatMap(sgn => [[0.5, 0.4], [0.68, 0.84]].map(([a, b]) => ({ p: sgn > 0 ? 'frontL' : 'frontR', uv: rowAt(sgn, a, b), rows: 2 })));
    const op = n => g.ops.find(q => q.name === n), at = n => g.ops.findIndex(q => q.name === n);
    g.ops.splice(at('Sew on the chest pockets'), 0, { name: 'Stitch the front pleats', machine: 'lock', seam: 'topstitch', stitch: rows, note: 'Two narrow pleats are folded into each front and stitched down with two rows of thread, from under the pocket flap to the band. They draw together as they go down, which is the V on the front of every jacket of this kind. Some wearers unpick them for more room across the chest.' });
    op('Sew on the chest pockets').note = 'Done while the fronts are flat. Each pocket is edge-stitched round three sides with the same thick thread as the seams.';
    op('Stitch the front plackets').note = 'The front edges are folded into a strip a few centimetres wide that will carry the buttons and buttonholes, and stitched with two rows.';
    op('Join the yoke to the back').note = 'The yoke lies across the shoulders. In denim this seam is lapped and stitched with two rows, like the seams of jeans.';
    op('Set in the sleeves').note = 'Sleeves go in flat, before the side seams are closed. The sleeve head is cut low and wide, so it eases in with little fullness.';
    if (op('Attach the cuffs')) op('Attach the cuffs').note = 'The sleeve end is pleated to fit and enclosed in the cuff, which closes with a tack button.';
    g.ops.splice(at('Hem the shirt'), 1, { name: 'Attach the hem band', machine: 'lock', seam: 'topstitch', bring: ['hemBand'], joins: [J('hemBand.t', 'frontL.hem+back.hem+frontR.hem', 0.5)], stitch: [{ e: 'hemBand.t', in: 0.3 }, { e: 'hemBand.b', in: 0.3 }, { e: 'hemBand.l', in: 0.3 }, { e: 'hemBand.r', in: 0.3 }], note: 'The lower edge of the jacket is enclosed in a doubled band and stitched all round. The band reaches past the front edges, so it buttons with them.' });
    const bh = op('Buttonholes'); bh.holes.push(['hemBand', 0.012, 0.5, 0]); bh.note = 'Keyhole buttonholes, as on jeans: a round eye at one end gives the shank of the tack button room. The one in the band lies along it.';
    g.ops.splice(at('Sew on the buttons'), 1, { name: 'Press on the tack buttons', machine: null, seam: 'button', bring: g.trims.map(t => t.id), note: 'The buttons are not sewn. A press drives a tack through the cloth into the back of each: five down the front, one on the band, one on each pocket flap and, on long sleeves, one on each cuff.' });
    g.ops.push({ name: 'Wash with bleached stones', machine: null, seam: 'edge', note: 'The finished jacket is tumbled dry with pumice stones that were soaked in bleach. Where the stones strike, the indigo is taken off; in the creases it stays, which leaves the marbled look. No two come out alike, and the pattern runs over the seams, since it is made after sewing.' });
    return g;
  }
