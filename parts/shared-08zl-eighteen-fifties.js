  // -------- the 1850s: the crinoline decade. Its skirts stood out on hoops, wider each year; under them went a chemise and pantalettes.
  // Men wore a frock coat to the knee, a waistcoat, a shirt with a cravat, and trousers strapped under the foot.

  // A dome: round the figure, from the waist down to the hem, standing out on hoops. dome(q) is its radius at the height q, from the
  // middle of the hips; at(th, q, d) a place on it (th as on the torso: 0 in front, PI behind), d further out. It never goes inside the
  // figure: near the waist, where the dome is no wider than the body, it lies on the body.
  function domeOf(body, { hem, yTop, yHem, clear = 1.6 }) {
    const y = body.y, sh = SF.makeShell(body, { ease: 1.2, loose: 0, soft: true, full: true }), cz = (sh(0, y.hip)[2] + sh(PI, y.hip)[2]) / 2, Rw = (sh(PI / 2, yTop)[0] + (sh(0, yTop)[2] - sh(PI, yTop)[2]) / 2) / 2, Rh = Math.max(hem / TAU, Rw + 20);
    const dome = q => { const s = clamp((yTop - q) / (yTop - yHem), 0, 1); return Rw + (Rh - Rw) * (1 - Math.pow(1 - s, 2.4)); };
    const at = (th, q, d = 0) => { const dx = Math.sin(th), dz = Math.cos(th), P = sh(th, Math.max(q, y.crotch + 2)), r0 = q > y.crotch + 2 ? Math.hypot(P[0], P[2] - cz) + clear : 0, r = Math.max(dome(q), r0) + d; return [dx * r, q, cz + dz * r]; };
    return { dome, at, cz, Rw, Rh };
  }

  // A waistband in two halves, joined at the centre front and open at the centre back, so neither is wider than the cloth
  function halfBands(pieces, chart, id, name, y0, y1, layer = 0) {
    for (const [s, a, b, side] of [['L', -PI + 0.02, 0, 'left'], ['R', 0, PI - 0.02, 'right']]) pieces.push({ id: id + s, name: `${name}, ${side}`, chart, grain: 0, nu: 30, nv: 4, layer, B: lin([a, y0], [b, y0]), T: lin([a, y1], [b, y1]), L: lin([a, y0], [a, y1]), R: lin([b, y0], [b, y1]), segs: { bot: ['B', 0, 1], top: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } });
    return [id + 'L', id + 'R'];
  }

  // Dome skirt: cut in gores, each as wide at the hem as the cloth allows, pleated into a waistband. o.flounces: so many flounces round
  // the lower part, each a gathered strip that hangs over the one below.
  function domeSkirt(body, fit, o = {}) {
    const y = body.y, H = PI / 2, yTop = y.waist + 0.5, yHem = y.ankle + 1, D = domeOf(body, { hem: fit.hem, yTop, yHem }), n = Math.max(8, Math.ceil(D.Rh * TAU / 70)), pieces = [], trims = [];
    const pl = Math.round(fit.pleats || 40), chart = { orient: 1, yq: true, f: (th, q) => { const s = clamp((yTop - q) / (yTop - yHem), 0, 1), f = (0.9 * Math.pow(1 - s, 3) + 0.5 * s) * (0.5 + 0.5 * Math.sin(pl * th + 0.6 * Math.sin(5 * th))); return D.at(th, q, f); } };
    const ids = [];
    for (let i = 0; i < n; i++) { const a = (i - 0.5) * TAU / n, b = (i + 0.5) * TAU / n, id = 'gore' + (i + 1); ids.push(id);
      pieces.push({ id, name: `Gore ${i + 1}`, chart, grain: i * TAU / n, nu: 14, nv: 46, B: lin([a, yHem], [b, yHem]), T: lin([a, yTop], [b, yTop]), L: lin([a, yHem], [a, yTop]), R: lin([b, yHem], [b, yTop]), segs: { l: ['L', 0, 1], r: ['R', 0, 1], hem: ['B', 0, 1], top: ['T', 0, 1] } }); }
    const wb = SF.makeShell(body, { ease: 1, loose: 0, soft: true });
    const WB = halfBands(pieces, torsoChart(wb), 'waistband', 'Waistband', yTop - 0.4, yTop + 2.6, 0.6);
    for (let k = 0; k < 2; k++) { const P = wb(PI, yTop + 0.6 + 1.4 * k); trims.push({ ...button('hook' + (k + 1), 'waistbandR', [P[0] - 0.4, P[1], P[2] - 0.5], [0, 0, -1], 0.3, 'snap'), colour: '#3a3a3a' }); }
    const ops = [
      { name: 'Join the gores', machine: 'lock', seam: 'superimposed', bring: ids, joins: ids.map((id, i) => J(`${id}.r`, `${ids[(i + 1) % n]}.l`, 0.3)), note: `${n} gores, each narrow at the waist and wide at the hem, joined edge to edge. The seam at the centre back is left open at the top for the placket.` },
      { name: 'Hem', machine: 'lock', seam: 'hem', stitch: ids.map(i => ({ e: i + '.hem', in: 3 })), note: 'A deep hem, faced inside with a strip of stiff braid that takes the wear where the skirt brushes the ground.' },
    ];
    if (o.flounces) {
      const fl = [], nF = o.flounces, seg = 6, depth = (yTop - yHem) * 0.62 / nF + 4;
      for (let f = 0; f < nF; f++) { const q = yHem + 2 + (nF - 1 - f) * (depth - 4) + depth - 1.5;
        for (let k = 0; k < seg; k++) { const id = `flounce${f + 1}${'abcdef'[k]}`; fl.push(id);
          frillOn(pieces, id, `Flounce ${f + 1}, part ${k + 1}`, u => { const th = (k + u) * TAU / seg, P = D.at(th, q, 1 + 0.4 * f), Q = D.at(th, q - 1, 1 + 0.4 * f), d = norm(sub(Q, P)), r = norm([Math.sin(th), 0, Math.cos(th)]); return [P, r, d]; },
            { n: 34, wide: depth, times: 1.6, amp: 0.9, lift: 0.5, stand: 0.4, nw: 10, layer: 1 + f, over: (Q, l) => { const th = Math.atan2(Q[0], Q[2] - D.cz), A = D.at(th, Q[1], l + 0.6 + 0.4 * f), r = Math.hypot(Q[0], Q[2] - D.cz), ra = Math.hypot(A[0], A[2] - D.cz); return r < ra ? A : Q; } }); } }
      ops.push({ name: 'Gather on the flounces', machine: 'lock', seam: 'topstitch', lay: true, bring: fl, stitch: fl.map(i => ({ e: i + '.sewn', in: 0.5 })), caught: frillEnds(fl), note: `${nF} flounces, each a straight strip half as long again as the skirt is round there, gathered and sewn on from the bottom up, so each one hangs over the top of the one below. Their edges are pinked or bound.` });
    }
    ops.push({ name: 'Join the halves of the waistband', machine: 'lock', seam: 'superimposed', bring: WB, joins: [J('waistbandL.endB', 'waistbandR.endA', 0.2)], note: 'Two strips of the cloth, doubled, joined at the centre front. They are open at the centre back.' },
      { name: 'Pleat the skirt into the waistband', machine: 'lock', seam: 'elastic', joins: [J(ids.map(i => i + '.top').join('+'), 'waistbandL.bot+waistbandR.bot', 6)], stitch: [{ e: 'waistbandL.top', in: 0.4 }, { e: 'waistbandR.top', in: 0.4 }, { e: 'waistbandL.endA', in: 0.5 }, { e: 'waistbandR.endB', in: 0.5 }], note: 'The top of the skirt, several times the waist, is laid into small deep pleats (gauged, or cartridge-pleated at the back) and whipped to the waistband. The ends of the band are turned in.' },
      { name: 'Sew on the hooks', machine: 'buttonsew', seam: 'button', bring: trims.map(t => t.id), note: 'Two hooks and bars at the back of the waistband.' });
    return { pieces, trims, ops };
  }

  // Crinoline cage: steel hoops, wider down the figure, hung from the waist on cotton tapes
  function crinoline(body, fit) {
    const y = body.y, yTop = y.waist + 0.5, yHem = y.ankle + 3, D = domeOf(body, { hem: fit.hem, yTop, yHem, clear: 1 }), pieces = [], hoops = [], tapes = [], nH = Math.round(fit.hoops), nT = 8;
    for (let k = 0; k < nH; k++) { const q = lerp(yHem, y.hip - 2, Math.pow(k / (nH - 1), 1.15));   /* each hoop is two lengths of steel, which overlap a little at the sides */
      for (const [h, a] of [['a', -0.04], ['b', PI - 0.04]]) { const path = []; for (let i = 0; i <= 50; i++) path.push(D.at(a + i * (PI + 0.08) / 50, q, h === 'a' ? -1.2 : -1.25)); const id = `hoop${k + 1}${h}`; hoops.push(id);
        pieces.push({ id, name: `Hoop ${k + 1}, ${h === 'a' ? 'left' : 'right'} half`, ribbon: true, width: 1.1, nv: 50, small: true, fab: { cloth: 'satin', print: 'solid', colour: '#d9d6cc' }, out: P => norm([P[0], 0, P[2] - D.cz]), path }); } }
    for (let t = 0; t < nT; t++) { const th = t * TAU / nT, path = []; for (let i = 0; i <= 40; i++) path.push(D.at(th, lerp(yTop - 0.5, yHem - 0.6, i / 40), -0.9)); const id = 'tape' + (t + 1); tapes.push(id);
      pieces.push({ id, name: `Tape ${t + 1}`, ribbon: true, width: 2.2, nv: 40, small: true, out: P => norm([P[0], 0, P[2] - D.cz]), path }); }
    const wb = SF.makeShell(body, { ease: 0.8, loose: 0, soft: true });
    const WB = halfBands(pieces, torsoChart(wb), 'waistband', 'Waistband', yTop - 0.6, yTop + 2.4);
    const ops = [
      { name: 'Make the waistband', machine: 'lock', seam: 'hem', bring: WB, joins: [J('waistbandL.endB', 'waistbandR.endA', 0.2)], stitch: [...WB.flatMap(w => ['bot', 'top'].map(e => ({ e: w + '.' + e, in: 0.4 }))), { e: 'waistbandL.endA', in: 0.4 }, { e: 'waistbandR.endB', in: 0.4 }], note: 'Two strips of strong cotton, doubled and joined at the centre front, their ends left open behind and tied with tapes.' },
      { name: 'Sew the tapes to the waistband', machine: 'bartack', seam: 'bartack', bring: tapes, tacks: tapes.map(i => [i, 0.5, 0.98]), note: `${nT} tapes of strong cotton webbing, spaced evenly round the waist.` },
      { name: 'Thread the hoops through the tapes', machine: null, seam: 'button', bring: hoops, note: `${nH} hoops of flat watch-spring steel, cased in cotton, each passed through a loop in every tape and riveted shut. They are wider down the figure, and the cage folds flat when the wearer sits.` },
      { name: 'Rivet the hoops to the tapes', machine: 'bartack', seam: 'bartack', tacks: hoops.flatMap(h => tapes.map((_, t) => [h, 0.5, (t + 0.5) / tapes.length])), note: 'Where each hoop crosses a tape, a small brass clip holds it at its height.' },
    ];
    return { pieces, trims: [], ops };
  }

  // A skirt over the crinoline: each worn over the cage, which is the inner of the two
  function overCage(skirtG, body, fit) {
    const cage = crinoline(body, { hem: fit.hem - 25, hoops: 7 });
    const re = s => s.replace(/(^|\+)waistband([LR])/g, '$1cageBand$2');
    for (const p of cage.pieces) p.id = re(p.id);
    for (const q of cage.ops) { if (q.bring) q.bring = q.bring.map(re); if (q.stitch) for (const s of q.stitch) s.e = re(s.e); if (q.joins) for (const j of q.joins) for (const k of ['a', 'b']) j[k] = j[k].map(([pid, seg]) => [re(pid), seg]); }
    return wornOver(skirtG, cage, { cloth: 'batiste', print: 'solid', colour: '#ece6d8' }, 'crinoline');
  }

  // A bodice and a skirt sewn together at the waist: a T-shirt cut (captee, with short sleeves) or the raglan tee (long sleeves) and the
  // ordinary skirt without its yoke. For a chemise, a bathing dress, the dress of the Bloomer costume.
  function tunicDress(top, body, fit, hemName = 'Hem the bodice') {
    const h = top.ops.find(o => /^Hem( the shirt)?$/.test(o.name)); if (h) h.name = hemName; else for (const o of top.ops) if (o.name === 'Hem the shirt and the sleeves') o.name = hemName + ' and the sleeves';
    const cap = (138 - 0.56 * body.M.hip - 6) / (2 + 0.012 * fit.length), sk = skirt(body, { length: fit.length, flare: Math.max(4, Math.min(fit.flare, cap)), rise: 0, ease: (fit.ease ?? 1) + 0.8 }, { band: 0 });   /* no wider than the cloth on a large figure */
    for (const p of sk.pieces) p.layer = (p.layer || 0) + 0.5;
    const ops = [...top.ops, ...sk.ops.filter(o => !JSON.stringify([o.joins, o.stitch, o.bring]).includes('yoke')), { name: 'Sew the skirt on at the waist', machine: 'lock', seam: 'topstitch', stitch: sk.pieces.map(p => ({ e: p.id + '.top', in: 0.4 })), note: 'Its top edge gathered a little, turned under and stitched on round the waist of the bodice, which goes on below it to the hip.' }];
    return { pieces: [...top.pieces, ...sk.pieces], trims: [...(top.trims || []), ...(sk.trims || [])], ops };
  }

  // Chemise: the first layer under everything, a loose linen shift with short sleeves and a wide neck, to the knee
  function chemise(body, fit) {
    return tunicDress(captee(body, { length: 30, sleeve: fit.sleeve, rise: 0, neck: fit.neck, band: 1.2, ease: fit.ease }), body, fit);
  }
  // Bloomer costume: a dress to below the knee, with long sleeves, over full trousers gathered at the ankle
  function bloomercostume(body, fit) {
    const top = raglantee(body, { length: 14, dip: 0, neck: 2.4, ease: 1.4, sleeve: 56 }); for (const p of top.pieces) delete p.fab;   /* the tee's sleeves are of another colour; the dress is all of one print */
    const over = outer(tunicDress(top, body, fit), 0.8);
    const under = trousers(body, { length: 96, hem: fit.trousers, rise: 0, ease: 2.6 }, { long: true, gathered: true, wide: 'balloon', smooth: true });
    const g = wornOver(over, under, { cloth: 'batiste', print: 'solid', colour: '#efe7d6' }, 'Turkish trousers'), band = g.pieces.find(p => p.id === 'band');
    if (band) delete band.fab;   /* the trousers' waistband shows at the waist of the dress: it is cut of the dress's cloth, as a belt */
    return { ...g, legs: under.legs };
  }

  // Waistcoat: two buttoned fronts with a deep neck, and a back, on the sleeveless block; the armholes and the edges bound
  function waistcoat(body, fit) {
    const y = body.y, a = SF.makeShell(body, { ease: fit.ease, loose: 0, soft: true, full: true }), yB = y.waist - fit.length, pieces = [], trims = [], holes = [];
    const B = softBlock(body, { shell: a, yHem: yB, neck: fit.neck, neckB: 1.6, nk: 3.4, lift: 0.2, NR: 170, tank: { share: 0.9, low: 2.4 } }), lap = 1.4, eL = B.upright(false, -1, () => lap), eR = B.upright(false, 1, () => lap);
    pieces.push(B.cell('frontL', 'Front, left', { u0: eL, u1: 1, nu: 40, names: { l: 'front', b: 'hem' } }), B.cell('frontR', 'Front, right', { u0: 0, u1: eR, nu: 40, names: { r: 'front', b: 'hem' }, layer: 0.4 }), B.cell('back', 'Back', { back: true, nu: 56, names: { b: 'hem' }, fab: { cloth: 'satin', print: 'solid', colour: '#2a2522' } }));
    const nB = Math.round(fit.buttons), qT = B.ring.at(0) - 2, q0 = yB + 2;
    for (let i = 0; i < nB; i++) { const q = lerp(qT, q0, i / (nB - 1)), P = B.pt(0, q, 0.7); trims.push({ ...button('btn' + (i + 1), 'frontR', [0, P[1], P[2]], [0, 0, 1], 0.55, 'sewn'), colour: '#c6a35a' }); holes.push(['frontR', 0.97, clamp(frac(q, yB, B.ring.at(0)), 0.02, 0.98), 0]); }
    const LR = f => ['L', 'R'].flatMap(f);
    const ops = [
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['frontL', 'frontR', 'back'], joins: LR(s => [J(`front${s}.sh${s}`, `back.sh${s}`, 0.3)]), note: 'The fronts in the brocade, the back in a plain lining satin, as a waistcoat is worn under a coat.' },
      { name: 'Side seams', machine: 'lock', seam: 'superimposed', joins: LR(s => [J(`front${s}.side${s}`, `back.side${s}`, 0.3)]), note: 'Pressed open.' },
      { name: 'Bind the edges', machine: 'lock', seam: 'hem', stitch: [...LR(s => [{ e: `front${s}.front`, in: 0.6 }, { e: `front${s}.hem`, in: 0.6 }, { e: `front${s}.arm${s}`, in: 0.5 }, { e: `back.arm${s}`, in: 0.5 }]), { e: 'frontL.neck', in: 0.6 }, { e: 'frontR.neck', in: 0.6 }, { e: 'back.neck', in: 0.5 }, { e: 'back.hem', in: 0.6 }], note: 'Faced inside with the lining, turned and edge-stitched: the fronts, the neck, the armholes and the hem.' },
      { name: 'Buttonholes', machine: 'buttonhole', seam: 'buttonhole', holes, note: `${nB} worked buttonholes down the right front.` },
      { name: 'Sew on the buttons', machine: 'buttonsew', seam: 'button', bring: trims.map(t => t.id), note: 'Gilt buttons.' },
    ];
    return { pieces, trims, ops };
  }
