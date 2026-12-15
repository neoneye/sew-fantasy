  // -------- the 1900s: what was worn in the first decade of the century. The rest of it is in the garment list: a walking skirt, a petticoat,
  // a tea gown, a striped bathing suit, a sack suit and a motoring duster, cut by the builders of their kind.

  // An ankle-length skirt cut in two panels, front and back: each must still come out of a 150 cm cloth, so the flare is held to what the
  // figure allows. On a full or a very tall figure the hem is let out less. (A real walking skirt is gored, in seven or nine panels.)
  function longSkirt(body, fit, o, k = 1) {
    const d = body.y.hip - body.y.ankle - 2, cap = k * (138 - 0.56 * body.M.hip - 6) / (2 + 0.012 * d);
    return skirt(body, { ...fit, flare: Math.max(4, Math.min(fit.flare, cap)) }, o);
  }

  // Shirtwaist: the white blouse of the Gibson girl, the shirt cut in embroidered lawn, with a narrow black ribbon tied in a bow under the collar
  // o: a wider bow for a cravat (w its width, loop and tail their lengths)
  function shirtwaistbow(body, fit, o = {}) {
    const g = shirt(body, fit), y = body.y, sh = SF.makeShell(body, { ease: fit.ease + 0.5, loose: 0 }), q0 = y.neck - (o.down ?? 1.4), z0 = sh(0, q0)[2] + 0.7, RIB = { cloth: 'satin', print: 'solid', colour: '#141416' };
    const bw = tapeBow('bow', o.cravat ? 'Cravat' : 'Bow at the collar', [0, q0, z0], o.w ?? 0.8, o.loop ?? 3.2, o.tail ?? 9, o.spread ?? 1.1, q => sh(0, q)[2] + 0.5 - z0).map(p => ({ ...p, fab: RIB }));
    g.pieces.push(...bw);
    g.ops.push({ name: o.cravat ? 'Tie the cravat' : 'Tie the ribbon', machine: null, seam: 'button', bring: bw.map(p => p.id), note: o.cravat ? 'A long strip of black silk, folded lengthwise, wrapped twice round the high collar and tied in a wide flat bow in front.' : 'A narrow black silk ribbon, passed round the neck under the collar and tied in a bow in front, its ends left long.' });
    return g;
  }

  // Drawers: wide knee-length drawers in white cotton, gathered into a band at the waist, with broad lace at the knees and a tape tied in a bow
  // above each knee. Under the skirts of the 1900s, as the combinations' lower half on its own.
  function drawers(body, fit) {
    const LACE = { cloth: 'net', print: 'guipure' }, TAPE = { cloth: 'batiste', print: 'solid' }, G = trousers(body, { length: fit.length, hem: fit.width, rise: -0.8, ease: 1.4 }, { knit: true, high: true, wide: true, smooth: true, bandH: 1.4, even: true, gathered: true });
    const pieces = G.pieces, byId = id => pieces.find(p => p.id === id), hemQ = byId('frontL').B(0)[1], legs = [], tapes = [];
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', ch = byId('front' + s).chart; for (const [k, nm, p0, p1] of [['F', 'front', 0, 0.5], ['B', 'back', 0.5, 1]]) { const id = `frillL${k}${s}`; legs.push(id); frillOn(pieces, id, `Lace of the leg, ${nm} ${sgn > 0 ? 'left' : 'right'}`, u => { const p = lerp(p0, p1, u), P = ch.f(p, hemQ + 0.2), C = body.poseLeg(sgn, [sgn * body.legSect(hemQ).cx, hemQ, body.legSect(hemQ).cz]), n = norm([P[0] - C[0], 0, P[2] - C[2]]); return [P, n, norm([0.1 * n[0], -1, 0.1 * n[2]])]; }, { n: 40, wide: fit.lace, times: 1.6, fab: LACE, amp: 0.9, stand: 0.6, scal: 9, nw: 10 }); } }
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', ch = byId('front' + s).chart, P = ch.f(0.46, hemQ + 1.6), bw = tapeBow('legBow' + s, `Bow at the knee, ${sgn > 0 ? 'left' : 'right'}`, [P[0] + sgn * 0.9, P[1], P[2]], 0.6, 2.8, 7, 1).map(p => ({ ...p, path: p.path.map(Q => [P[0] + sgn * (0.9 + (Q[2] - P[2]) * 0.8), Q[1], P[2] + (Q[0] - P[0] - sgn * 0.9)]), out: () => [sgn, 0, 0], fab: TAPE, cut: 7.5 })); pieces.push(...bw); tapes.push(...bw.map(p => p.id)); }
    const LR = f => ['L', 'R'].flatMap(f), hemI = G.ops.findIndex(o => /leg hems/.test(o.name));
    const ops = [...G.ops.slice(0, hemI).map(o => ({ ...o, machine: o.machine === 'overlock4' ? 'lock' : o.machine, seam: o.seam === 'superimposed' ? 'felled' : o.seam })), ...G.ops.slice(hemI + 1),
      { name: 'Gather the lace on to the legs', machine: 'zigzag', seam: 'elastic', bring: legs, joins: LR(s => [J(`frillLF${s}.sewn`, `front${s}.hem`, 1), J(`frillLB${s}.sewn`, `back${s}.hem`, 1)]), caught: frillEnds(legs), note: 'A broad cotton lace with a scalloped edge. A tape in the seam draws the leg in above the knee.' },
      { name: 'Thread the tapes', machine: null, seam: 'button', bring: tapes, note: 'One above each knee, tied in a bow at the outside of the leg.' }];
    return { pieces, trims: G.trims, ops, legs: G.legs };
  }

  // Bathing dress: a navy wool tunic with short sleeves to the middle of the thigh, white bands round the neck and the sleeves, over bloomers to the knee
  function bathingdress(body, fit) {
    const NAVY = { cloth: 'jersey', print: 'solid', colour: '#1d2747' }, WHITE = { cloth: 'finerib', print: 'solid', colour: '#f3f2ee' };
    const top = ringBands(captee(body, { length: 30, sleeve: fit.sleeve, rise: 0, neck: fit.neck, band: 1.8, ease: fit.ease }), body, WHITE, 'The sleeves of a bathing dress are not hemmed.');
    // the skirt: a short flared skirt sewn on over the tunic at the waist, to the middle of the thigh
    top.ops.find(o => /^Hem/.test(o.name)).name = 'Hem the tunic';
    const sk = skirt(body, { length: fit.length, flare: fit.flare, rise: 0, ease: fit.ease + 0.8 }, { band: 0 });
    for (const p of sk.pieces) p.layer = (p.layer || 0) + 0.5;
    const ops = [...top.ops, ...sk.ops.filter(o => !JSON.stringify([o.joins, o.stitch, o.bring]).includes('yoke')), { name: 'Sew the skirt on at the waist', machine: 'lock', seam: 'topstitch', stitch: sk.pieces.map(p => ({ e: p.id + '.top', in: 0.4 })), note: 'Its top edge turned under and stitched on round the waist of the tunic, which goes on below it to the hip.' }];
    const over = outer({ pieces: [...top.pieces, ...sk.pieces], trims: [...(top.trims || []), ...(sk.trims || [])], ops }, 0.6);
    const under = trousers(body, { length: fit.legs, hem: 58, rise: -0.8, ease: 1.2 }, { knit: true, high: true, wide: true, smooth: true, bandH: 1.4, even: true, gathered: true });   // no names in common with the tunic's, and the audit knows the waistband by its own
    return wornOver(over, under, NAVY, 'bloomers');
  }

  // Tweed suit for the country: a belted jacket over knickerbockers with a band at the knee, and long wool socks. (A Norfolk jacket buttons, and
  // has box pleats down the front and back; this one is the belted jacket's cut, with its zip.)
  function norfolk(body, fit) {
    const TWEED = { cloth: 'herringbone', print: 'solid', colour: '#5a4c3a' }, SOCKS = { cloth: 'cableknit', print: 'solid', colour: '#4c5240' };
    const jacket = outer(beltedjacket(body, { length: fit.length, ease: fit.ease, sleeve: fit.sleeve }), 1.4);
    const knick = trousers(body, { length: body.y.crotch - body.y.knee + fit.legs, hem: 42, ease: 2.4, rise: 0 }, { cuff: true, high: true });   // fit.legs: so far below the knee
    const socks = hosiery(body, { welt: 4 }, { knee: true });
    return { ...wornOver(wornOver(jacket, prefixIds(knick, 'kn', ['band']), TWEED, 'knickerbockers'), socks, SOCKS, 'socks'), legs: knick.legs };   // the knickerbockers' legs, for boots
  }
