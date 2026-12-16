  // -------- knickers: French knickers and bloomers, worn under the shorter skirts from the 1920s on

  // An edging round the hem of each leg of a pair of trousers G: a strip gathered on (times) and running on down the leg's own slope, so
  // on a flared leg it flares too. Its pieces go into G.pieces; their ids are returned.
  function legEdging(G, body, name, o) {
    const byId = id => G.pieces.find(p => p.id === id), ids = [];
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right';
      for (const [k, nm] of [['F', 'front'], ['B', 'back']]) { const pc = byId(nm + s), ch = pc.chart, id = `edge${k}${s}`; ids.push(id);
        frillOn(G.pieces, id, `${name}, ${nm} ${side}`, u => { const [p, q] = pc.B(u), P = ch.f(p, q + 0.15), Q = ch.f(p, q - 1.5), C = body.poseLeg(sgn, [sgn * body.legSect(q).cx, q, body.legSect(q).cz]), n = norm([P[0] - C[0], 0, P[2] - C[2]]), d = norm(sub(Q, P)); return [P, n, norm([d[0] + 0.15 * n[0], Math.min(d[1], -0.6), d[2] + 0.15 * n[2]])]; }, o); } }
    return ids;
  }
  // a knit trousers draft made up as a woven: French seams, which hold a fine cloth that frays, for the knit's overlocked ones
  const asWoven = ops => ops.map(q => ({ ...q, machine: /^overlock|^safety/.test(q.machine) ? 'lock' : q.machine, seam: q.seam === 'superimposed' ? 'felled' : q.seam }));

  // French knickers: short loose legs that open out from the crotch, cut on the cross of a silk satin so they fall in soft folds, the hem
  // higher at the side of the leg than at the inside, edged with a narrow lace. Smooth over the hips on a narrow band. From the 1920s, when
  // the skirts came up to the knee, to the 1940s; worn again since as lingerie and to sleep in.
  function frenchknickers(body, fit) {
    const LACE = { cloth: 'net', print: 'finelace', colour: '#efe3d3' };
    const G = trousers(body, { length: fit.length, hem: fit.width, rise: fit.rise, ease: 1.2, cut: fit.cut }, { knit: true, high: true, wide: true, openH: Math.max(4, fit.length + 1), smooth: true, even: true, bandH: 1.6 });
    const lace = legEdging(G, body, 'Lace of the leg', { n: 70, wide: fit.lace, times: 1.12, fab: LACE, amp: 0.15, lift: 0.15, scal: 26, nw: 8 });
    const hemI = G.ops.findIndex(o => /leg hems/.test(o.name)), LR = f => ['L', 'R'].flatMap(f);
    const ops = [...asWoven(G.ops.slice(0, hemI)), ...asWoven(G.ops.slice(hemI + 1)),
      { name: 'Sew the lace on round the legs', machine: 'zigzag', seam: 'elastic', bring: lace, joins: LR(s => [J(`edgeF${s}.sewn`, `front${s}.hem`, 1), J(`edgeB${s}.sewn`, `back${s}.hem`, 1)]), caught: frillEnds(lace), note: 'A narrow lace with a scalloped edge, eased on a little so it lies flat round the curve of the hem, and sewn with a small zigzag that lets the cross-cut cloth give. The raw edge behind it is trimmed away.' }];
    return { pieces: G.pieces, trims: G.trims, ops, legs: G.legs };
  }

  // Bloomers: full knickers in cotton, gathered into an elastic at the waist and again above the knee, so each leg puffs out, with a frill
  // below the elastic. Worn under the short skirts of the 1920s to the 1950s, by girls for games and gym, and as a petticoat's knickers.
  function bloomers(body, fit) {
    const G = trousers(body, { length: fit.length, hem: fit.width, rise: -0.8, ease: 1.4 }, { knit: true, high: true, wide: 'balloon', cinch: 0.62, cinchH: 11, smooth: true, even: true, gathered: true, bandH: 1.6 });
    const fr = legEdging(G, body, 'Frill of the leg', { n: 46, wide: fit.frill, times: 1.7, amp: 0.8, lift: 0.3, stand: 0.5, nw: 10 });
    const hemI = G.ops.findIndex(o => /leg hems/.test(o.name)), LR = f => ['L', 'R'].flatMap(f);
    const ops = [...asWoven(G.ops.slice(0, hemI)), ...asWoven(G.ops.slice(hemI + 1)),
      { name: 'Gather the frills on to the legs', machine: 'lock', seam: 'elastic', bring: fr, joins: LR(s => [J(`edgeF${s}.sewn`, `front${s}.hem`, 1), J(`edgeB${s}.sewn`, `back${s}.hem`, 1)]), stitch: LR(s => [{ e: `front${s}.hem`, in: 2 }, { e: `back${s}.hem`, in: 2 }]), caught: frillEnds(fr), note: 'A strip of the cloth, hemmed with a narrow rolled hem and gathered on to the leg. A casing is stitched on inside above it and an elastic run through, which draws the leg in above the knee and leaves the frill standing out below.' }];
    return { pieces: G.pieces, trims: G.trims, ops, legs: G.legs };
  }
