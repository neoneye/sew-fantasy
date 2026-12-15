  // -------- the 1990s

  // Handkerchief top: a satin top cut like a scarf folded corner to corner. The front hangs from a straight neckline to a point
  // below the navel; the back is only a narrow band round the ribs, its lower edge rising to a notch in the middle. Thin clear
  // straps hold it up, and a band of lace edges the top all round.
  function hankytop(body, fit) {
    const y = body.y, H = PI / 2, shell = SF.makeShell(body, { ease: fit.ease, loose: 0.06, soft: true, full: true }), tc = torsoChart(shell);
    const yT = Math.min(y.bust + fit.top, y.armpit - 1.5), yTB = yT - 1.5, sw = 0.6, ST = strapTop(body, shell, y.armpit - 3.5, { at: (yT - y.armpit) / (y.shoulder - y.armpit), x: 0.5, w: sw });
    const yS = Math.min(y.waist + fit.side, yTB - 8), yP = Math.min(yS - 4, y.waist - fit.point), yN = Math.min(yTB - 4, yS + fit.notch);
    const hemF = th => lerp(yP, yS, Math.pow(Math.min(1, Math.abs(th) / H), 0.92)), hemB = th => lerp(yS, yN, Math.pow(Math.max(0, Math.cos(th - PI)), 1.4)), topB = th => yT - (yT - yTB) * Math.pow(Math.cos(th - PI), 2);
    const topAt = th => th <= H ? yT : topB(th);
    const LACE = { cloth: 'net', print: 'edgelace', colour: fit.trim === 1 ? '#f2efe8' : fit.trim === 2 ? '#1d1d22' : '#7e8a80' }, CLEAR = { cloth: 'clearpvc', print: 'solid', colour: '#e9edf0' };
    const pieces = [
      { id: 'front', name: 'Front', chart: tc, grain: PI / 4, nu: 40, nv: 36, B: fnp(-H, H, hemF), T: lin([-H, yT], [H, yT]), L: lin([-H, yS], [-H, yT]), R: lin([H, yS], [H, yT]), segs: { sideR: ['L', 0, 1], sideL: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } },
      { id: 'back', name: 'Back band', chart: tc, grain: PI / 4, nu: 30, nv: 10, B: fnp(H, 3 * H, hemB), T: fnp(H, 3 * H, topB), L: lin([H, yS], [H, yT]), R: lin([3 * H, yS], [3 * H, yT]), segs: { sideL: ['L', 0, 1], sideR: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } },
      { id: 'lace', name: 'Lace edging', chart: torsoChart(SF.makeShell(body, { ease: fit.ease + 0.15, loose: 0.06, soft: true, full: true })), grain: PI, nu: 90, nv: 3, layer: 0.5, rot: true, fab: LACE, B: fnp(-H, 3 * H, th => topAt(th) - 1.8), T: fnp(-H, 3 * H, topAt), L: lin([-H, yT - 1.8], [-H, yT]), R: lin([3 * H, yT - 1.8], [3 * H, yT]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } },
    ];
    for (const sgn of [1, -1]) pieces.push({ ...strapOver(body, shell, ST, sgn, 'strap' + (sgn > 0 ? 'L' : 'R'), `Shoulder strap, ${sgn > 0 ? 'left' : 'right'}`, sw, 0.55, yTB - 0.6), fab: CLEAR });
    const ops = [
      { name: 'Side seams', machine: 'overlock4', seam: 'superimposed', joins: [J('front.sideL', 'back.sideL', 0.1), J('front.sideR', 'back.sideR', 0.1)], bring: ['front', 'back'], note: 'The front is a triangle and the back a narrow band; they meet only in two short side seams under the arms. Both are cut on the cross of the satin, so the point of the front hangs soft and the band gives round the ribs.' },
      { name: 'Roll the hem', machine: 'overlock3', seam: 'edge', stitch: ['front.hem', 'back.hem'].map(e => ({ e, in: 0.2 })), note: 'A rolled hem on the three-thread overlock, all along the two long sides of the point and the notched edge of the back. Satin cut on the cross frays quickly, and a narrow roll is the lightest finish it will take.' },
      { name: 'Sew on the lace edging', machine: 'zigzag', seam: 'superimposed', lay: true, bring: ['lace'], caught: ['lace.endA', 'lace.endB'], stitch: [{ e: 'lace.b', in: 0.3, zig: true }, { e: 'lace.t', in: 0.3, zig: true }, { e: 'front.top', in: 0.4 }, { e: 'back.top', in: 0.4 }], note: 'A band of lace laid over the top edge and zigzagged on along both its edges. Lace does not fray: its ends are lapped one over the other at the left side seam and caught in the stitching.' },
      { name: 'Attach the shoulder straps', machine: 'bartack', seam: 'bartack', bring: ['strapL', 'strapR'], tacks: [['strapL', 0.5, 0.02], ['strapL', 0.5, 0.98], ['strapR', 0.5, 0.02], ['strapR', 0.5, 0.98]], note: 'Clear elastic straps, the kind sold for bras, so they hardly show. Each runs from the top of the front over the shoulder and straight down to the back band, and is bartacked under the lace at both ends.' },
    ];
    return { pieces, trims: [], ops };
  }

  // Two garments worn together must not share an id: prefixIds(g, 'tee') renames every piece and trim of g (front becomes teeFront),
  // and every step's references to them.
  function prefixIds(g, pre, keep = []) {   // keep: ids left as they are (the audit knows a waistband, a collar or a cuff by its id)
    const map = new Map(), nm = id => pre + id[0].toUpperCase() + id.slice(1);
    for (const p of g.pieces) { if (keep.includes(p.id)) continue; map.set(p.id, nm(p.id)); p.id = nm(p.id); }
    for (const t of g.trims || []) { map.set(t.id, nm(t.id)); t.id = nm(t.id); }
    for (const t of g.trims || []) if (map.has(t.host)) t.host = map.get(t.host);
    const one = s => { const [id, ...r] = s.split('.'); return [map.get(id) || id, ...r].join('.'); }, many = s => s.split('+').map(one).join('+'), head = a => { a[0] = map.get(a[0]) || a[0]; };
    for (const q of g.ops) {
      if (q.bring) q.bring = q.bring.map(one);
      if (q.caught) q.caught = q.caught.map(many);
      if (q.stitch) for (const s of q.stitch) if (s.e) s.e = many(s.e);
      if (q.joins) for (const j of q.joins) for (const side of [j.a, j.b]) side.forEach(head);
      for (const k of ['tacks', 'holes']) if (q[k]) q[k].forEach(head);
    }
    return g;
  }
  // a garment worn over another: drawn a little further out, so that what is under it does not come through
  const outer = (g, k) => { for (const p of g.pieces) p.layer = (p.layer || 0) + k; return g; };
  const WHITE_TEE = { cloth: 'jersey', print: 'solid', colour: '#f4f4f2' };

  // Carpenter jeans: loose straight jeans with a narrow tool pocket on the outside of the right thigh and a hammer loop hanging from
  // the side seam of the left one.
  function carpenter(body, fit) {
    const g = trousers(body, fit, { denim: true, long: true }), yc = body.y.crotch, ch = s => g.pieces.find(p => p.id === 'front' + s).chart;
    const t1 = yc - 4, t0 = Math.max(body.y.knee + 8, yc - 26), h1 = yc - 3, h0 = yc - 12;
    g.pieces.push({ id: 'tool', name: 'Tool pocket', chart: ch('R'), grain: 0.5, nu: 8, nv: 28, layer: 1.6, B: lin([0.455, t0], [0.565, t0]), T: lin([0.455, t1], [0.565, t1]), L: lin([0.455, t0], [0.455, t1]), R: lin([0.565, t0], [0.565, t1]) },
      { id: 'hammer', name: 'Hammer loop', chart: ch('L'), grain: 0.5, nu: 4, nv: 16, layer: 3, layerAt: (u, v) => 0.3 + 0.7 * Math.sin(PI * v), B: lin([0.47, h0], [0.53, h0]), T: lin([0.47, h1], [0.53, h1]), L: lin([0.47, h0], [0.47, h1]), R: lin([0.53, h0], [0.53, h1]) });
    const i = g.ops.findIndex(q => /^Hem/.test(q.name)), add = [
      { name: 'Sew on the tool pocket', machine: 'lock', seam: 'topstitch', bring: ['tool'], stitch: [...['tool.l', 'tool.b', 'tool.r'].map(e => ({ e, in: 0.3, rows: 2 })), { e: 'tool.t', in: 1.2, rows: 2 }], note: 'A narrow patch pocket, long enough for a folding rule or a pencil. Its mouth is turned under and stitched first; then it is topstitched with two rows on the outside of the right thigh, across the side seam.' },
      { name: 'Set the hammer loop', machine: 'bartack', seam: 'bartack', bring: ['hammer'], tacks: [['hammer', 0.5, 0.06], ['hammer', 0.5, 0.94]], note: 'A strip of the denim, folded and stitched along both edges, bartacked at its two ends over the left side seam below the pocket. It hangs a little loose between them, so the handle of a hammer goes through.' }];
    g.ops.splice(i < 0 ? g.ops.length : i, 0, ...add);
    return g;
  }

  // Popper track pants: shiny knit track trousers with a white stripe down the outside of each leg and press studs all along it.
  function poppers(body, fit) {
    const g = trousers(body, fit, { knit: true, long: true }), STRIPE = { cloth: 'gloss', print: 'solid', colour: '#f3f3f1' }, snaps = [];
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', F = g.pieces.find(p => p.id === 'front' + s), ch = F.chart, yT = F.T(1)[1] - 0.2, yH = F.B(1)[1];
      // the same width all the way down, 3.2 cm: a share of the girth would widen it over the thigh
      // each half measured on its own, along the surface at rest from the side seam: it stretches unevenly round the top of the thigh, and the pose must not change the pattern
      const F0 = ch.f0 || ch.f, arc = (p0, p1, q) => { let d = 0, P = F0(p0, q); for (let i = 1; i <= 8; i++) { const Q = F0(lerp(p0, p1, i / 8), q); d += Math.hypot(Q[0] - P[0], Q[2] - P[2]); P = Q; } return d; };
      const edge = sd => q => { let lo = 0, hi = 0.08; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (arc(0.5, 0.5 + sd * m, q) < 1.6) lo = m; else hi = m; } return 0.5 + sd * (lo + hi) / 2; }, pL = edge(-1), pR = edge(1);
      g.pieces.push({ id: 'stripe' + s, name: `Side stripe, ${sgn > 0 ? 'left' : 'right'}`, chart: ch, grain: 0.5, nu: 6, nv: 90, layer: 1, fab: STRIPE, B: lin([pL(yH), yH], [pR(yH), yH]), T: lin([pL(yT), yT], [pR(yT), yT]), L: fnq(pL, yH, yT), R: fnq(pR, yH, yT) });
      for (let q = yH + 3; q < yT - 7; q += 6.5) { const P = ch.f(0.5, q), n = outOf(P), id = `snap${s}${snaps.length + 1}`; g.trims.push({ ...button(id, 'front' + s, [P[0] + n[0] * 0.2, P[1], P[2] + n[2] * 0.2], n, 0.55, 'snap'), colour: '#f4f4f4' }); snaps.push(id); }
    }
    const i = g.ops.findIndex(q => /^Hem/.test(q.name));
    g.ops.splice(i < 0 ? g.ops.length : i, 0, { name: 'Sew on the side stripes', machine: 'cover', seam: 'topstitch', bring: ['stripeL', 'stripeR'], stitch: ['stripeL.l', 'stripeL.r', 'stripeR.l', 'stripeR.r'].map(e => ({ e, in: 0.2, rows: 2 })), note: 'A strip of white tricot down the outside of each leg, over the side seam, coverstitched along both edges.' });
    g.ops.push({ name: 'Press on the poppers', machine: null, seam: 'button', bring: snaps, note: 'Press studs all down each stripe, from the hem to the hip. They are not sewn: a press sets each cap and socket through the cloth. On the real thing the side seam under them is left open, so the trousers can be torn off over shoes.' });
    return g;
  }

  // Denim pinafore dress over a white T-shirt: a sleeveless denim dress with a low square neck and wide straps
  function pinafore(body, fit) {
    const over = outer(dress(body, { length: fit.length, flare: fit.flare, neck: fit.neck, ease: fit.ease }, { strap: 4.2 }), 0.6);
    return wornOver(over, prefixIds(captee(body, { length: 8, sleeve: fit.sleeve, rise: 3, neck: 2.2, band: 1.6, ease: 0.6 }), 'tee'), WHITE_TEE, 'T-shirt');
  }
  // Slip dress over a T-shirt: the satin slip dress, worn over a white T-shirt
  function slipovertee(body, fit) {
    const over = outer(slipdress(body, { length: fit.length, neck: fit.neck, ease: fit.ease }), 0.6);
    return wornOver(over, prefixIds(captee(body, { length: 10, sleeve: fit.sleeve, rise: 3, neck: 2.2, band: 1.6, ease: 0.5 }), 'tee'), WHITE_TEE, 'T-shirt');
  }

  // Ringer tee: a small close T-shirt with a band of another colour round the neck and round each sleeve
  function ringertee(body, fit) {
    return ringBands(captee(body, { ...fit, rise: 0 }), body, { cloth: 'finerib', print: 'solid', colour: ['#c8202c', '#1f2c5c', '#2e7d4f'][fit.ring | 0] }, 'A ringer has no turned hem on its sleeves.');
  }
  // the neck band and a band round the end of each sleeve of a captee in another colour
  function ringBands(g, body, RING, why) {
    const bands = [];
    g.pieces.find(p => p.id === 'neckBand').fab = RING;
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', cap = g.pieces.find(p => p.id === 'cap' + s); let tH = Infinity; for (let i = 0; i <= 40; i++) tH = Math.min(tH, cap.B(i / 40)[1]);
      const band = cuffRing(body, sgn, 'ringBand', 'Sleeve band', tH - 0.3, tH + 1.6, t => body.armR(clamp(t, 0, body.armLen)) + 0.9, { fab: RING, nv: 6, on: { f: cap.chart.f, t: tH } }); g.pieces.push(band); bands.push(band.id);
    }
    const hem = g.ops.find(q => /^Hem/.test(q.name)); hem.name = 'Hem the shirt'; hem.stitch = hem.stitch.filter(t => !/^cap/.test(t.e));
    g.ops.splice(g.ops.indexOf(hem), 0, { name: 'Attach the sleeve bands', machine: 'overlock4', seam: 'superimposed', bring: bands, joins: ['L', 'R'].flatMap(s => [J(`ringBand${s}.l`, `ringBand${s}.r`, 0.2), J(`ringBand${s}.t`, `cap${s}.wrist`, 1)]), note: 'A strip of rib in the colour of the neck band, joined into a ring, folded double and stretched on round the end of each sleeve, edges level. ' + why });
    return g;
  }

  // Ribs round the armholes of a sleeveless knit on softBlock's tank cut: each one strip, from the underarm up the front edge of the
  // armhole, over the shoulder and down the back edge, lying on the body inside the edge.
  function armRibs(B, w, fab) {
    const out = [];
    for (const s of ['L', 'R']) {
      const eF = edgeAt(B, u => B.fF(s === 'L' ? 1 : 0, frac(lerp(B.yU, B.qc, u), B.yHem, B.yT)), false), eB = edgeAt(B, u => B.fB(s === 'L' ? 0 : 1, frac(lerp(B.yU, B.qc, u), B.yHem, B.yT)), false);
      const at = u => u <= 0.5 ? eF(2 * u) : eB(2 - 2 * u);
      const f = (u, v) => { const [P, n, d0] = at(u), x = P[0] < 0 ? -1 : 1, d = -x * d0[0] - 0.6 * d0[1] < 0 ? d0.map(c => -c) : d0, o = 0.18 + 0.12 * Math.sin(PI * v); return [P[0] + d[0] * w * v + n[0] * o, P[1] + d[1] * w * v + n[1] * o, P[2] + d[2] * w * v + n[2] * o]; };
      out.push({ id: 'armRib' + s, name: `Rib of the armhole, ${s === 'L' ? 'left' : 'right'}`, chart: { orient: 1, f }, grain: 0.5, nu: 140, nv: 6, fab, B: lin([0, 0], [1, 0]), T: lin([0, 1], [1, 1]), L: lin([0, 0], [0, 1]), R: lin([1, 0], [1, 1]), segs: { sewn: ['B', 0, 1], top: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } });
    }
    return out;
  }
  // Sweater vest over a shirt: the V-neck sweater without sleeves, over a white oxford shirt
  function vestovershirt(body, fit) {
    const v = prefixIds(outer(vnecksweater(body, { length: fit.length, ease: fit.ease, vee: fit.vee, band: 1.8, rib: 5, sleeve: 40, cuff: 4, full: 0 }, { vest: { share: 0.8, low: 4 } }), 3), 'vest');   // the vest renamed, not the shirt: its collar and cuffs are known by their names
    return wornOver(v, shirt(body, { length: fit.shirt, sleeve: fit.sleeve, ease: 1.7 }), { cloth: 'oxford', print: 'solid', colour: '#f3f4f6' }, 'shirt');
  }

  // Plaid skirt suit: the short fitted jacket of the bouclé suit over a pleated mini skirt, in a plaid wool, with white knee socks
  function plaidsuit(body, fit) {
    const g = bouclesuit(body, { jacket: fit.jacket, neck: fit.neck, sleeve: fit.sleeve, ease: fit.ease, length: fit.length }, { flare: 30, skirt: { pleats: 40, band: 5 } });
    return wornOver(g, hosiery(body, { welt: 4 }, { knee: true }), { cloth: 'finerib', print: 'solid', colour: '#f4f3ef' }, 'knee socks');
  }

  // Bandage dress: a strapless dress that holds the figure close, made of strips of firm knit sewn edge to edge round the body
  function bandage(body, fit) {
    const y = body.y, H = PI / 2, shell = thighClear(body, legRoom(body, SF.makeShell(body, { ease: fit.ease, loose: 0.1, hangTop: y.waist, soft: true, full: true }))), tc = torsoChart(shell);
    const yT = y.bust + fit.top, yHem = y.waist - fit.length, topAt = th => th <= H ? yT : yT - 1.5 * Math.pow(Math.cos(th - PI), 2), n = Math.max(4, Math.round((yT - yHem) / fit.band)), at = k => th => lerp(yHem, topAt(th), k / n);
    const pieces = [], F = [], Bk = [];
    for (let k = 0; k < n; k++) for (const [side, a, b, list] of [['F', -H, H, F], ['B', H, 3 * H, Bk]]) {
      const id = `band${side}${k + 1}`, lo = at(k), hi = at(k + 1); list.push(id);
      pieces.push({ id, name: `${side === 'F' ? 'Front' : 'Back'} band ${k + 1}`, chart: tc, grain: side === 'F' ? 0.5 : PI + 0.5, nu: 40, nv: 4, layer: 1, layerAt: (u, v) => 0.25 + 0.75 * Math.sin(PI * v), B: fnp(a, b, lo), T: fnp(a, b, hi), L: lin([a, lo(a)], [a, hi(a)]), R: lin([b, lo(b)], [b, hi(b)]), segs: side === 'F' ? { sideR: ['L', 0, 1], sideL: ['R', 0, 1], low: ['B', 0, 1], top: ['T', 0, 1] } : { sideL: ['L', 0, 1], sideR: ['R', 0, 1], low: ['B', 0, 1], top: ['T', 0, 1] } });
    }
    const chain = L => L.slice(1).map((id, k) => J(`${L[k]}.top`, `${id}.low`, 0.2)), side = s => J(F.map(i => `${i}.side${s}`).join('+'), Bk.map(i => `${i}.side${s}`).join('+'), 0.2);
    const ops = [
      { name: 'Join the bands', machine: 'overlock4', seam: 'superimposed', bring: [...F, ...Bk], joins: [...chain(F), ...chain(Bk)], note: 'Each band is a strip of firm knit with a little rubber in it, as wide as a bandage. The front bands are joined edge to edge into one panel, and the back bands into another, each seam pressed down so the bands overlap like scales.' },
      { name: 'Side seams', machine: 'overlock4', seam: 'superimposed', joins: [side('L'), side('R')], note: 'Two long seams, from the hem to the top, matching the bands across them.' },
      { name: 'Elastic into the top edge', machine: 'zigzag', seam: 'elastic', stitch: [{ e: F[n - 1] + '.top', in: 0.3, zig: true }, { e: Bk[n - 1] + '.top', in: 0.3, zig: true }], note: 'A strapless dress is held up by its fit and by the elastic in its top edge, which has a silicone grip on its inside.' },
      { name: 'Hem', machine: 'cover', seam: 'hem', stitch: [{ e: F[0] + '.low', in: 0.8, rows: 2 }, { e: Bk[0] + '.low', in: 0.8, rows: 2 }], note: 'The lowest band is turned up once and coverstitched.' },
    ];
    return { pieces, trims: [], ops };
  }
