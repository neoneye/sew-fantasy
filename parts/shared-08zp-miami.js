  // -------- Miami, the 1980s: pastel linen, unlined jackets with their sleeves pushed up over a T-shirt, loose pleatless
  // trousers, camp-collar and aloha shirts, a high-cut swimsuit, and a belted jumpsuit. Most are the blocks the catalogue
  // already has, cut in the colours of the look; two are made of two garments worn together.

  // The pieces and trims of g renamed by nm0 (an id → its new id), wherever a step names or joins them.
  function renameIds(g, nm0) {
    const ids = new Set([...g.pieces.map(p => p.id), ...(g.trims || []).map(t => t.id)]), nm = id => ids.has(id) ? nm0(id) : id;
    const ren = v => typeof v === 'string' ? v.split('+').map(t => { const [id, ...r] = t.split('.'); return [nm(id), ...r].join('.'); }).join('+') : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'name' || k === 'note' || k === 'machine' || k === 'seam' || typeof x === 'function' ? x : ren(x)])) : v;
    g.ops = g.ops.map(ren); for (const t of g.trims || []) { if (t.host) t.host = nm(t.host); t.id = nm(t.id); }
    for (const p of g.pieces) p.id = nm(p.id);
    return g;
  }
  // An unlined linen jacket, its sleeves pushed up the forearm, as the linen suit's is.
  function pushedjacket(body, fit) {
    const UP = 16, y = body.y;
    return pushUp(furcollarcoat(body, { flare: 3, button: fit.button, lapel: fit.lapel, sleeve: fit.sleeve - UP }, { yHem: y.hip - fit.jacket, collar: null, buttons: 2, bstep: 10, vent: 20, what: 'jacket', button: '#e6dfcf' }), body, fit.sleeve - UP);
  }
  // A linen suit over a pastel T-shirt (pink unless teeColour says otherwise), tucked into the trousers: the suit's jacket sleeves pushed up, no tie.
  function suitovertee(body, fit, teeColour = '#f6a9c4') {
    const UP = 16, suit = pushUp(loungesuit(body, { ...fit, sleeve: fit.sleeve - UP }, { buttons: 2, button: '#e6dfcf' }), body, fit.sleeve - UP);
    const tee = renameIds(captee(body, { length: 4, sleeve: 1, rise: 0, neck: 2.4, band: 1.6, ease: 0.4 })   /* its sleeves are under the jacket's: a short cap keeps them clear of the jacket's sleeve head */, id => 'tee' + id[0].toUpperCase() + id.slice(1));
    const PINK = { cloth: 'jersey', print: 'solid', colour: teeColour };
    for (const p of tee.pieces) { p.fab = PINK; p.name = 'T-shirt: ' + p.name.toLowerCase(); }
    /* worn, the tee's sleeves lie 0.5 cm nearer the body than they are cut, so that they stay inside the jacket's sleeve heads */
    for (const p of tee.pieces) if (/^teeCap/.test(p.id)) { const c = p.chart, f = (u, v) => { const P = c.f(u, v), S = body.sect(Math.min(P[1], body.y.shoulder)), dx = P[0], dz = P[2] - (S.df - S.db) / 2, k = 0.5 / (Math.hypot(dx, dz) || 1); return [P[0] - dx * k, P[1], P[2] - dz * k]; }; p.chart = { ...c, f, f0: c.f0 || c.f }; }
    for (const q of tee.ops) q.name = `${q.name} (T-shirt)`;
    return { pieces: [...tee.pieces, ...suit.pieces], trims: [...(tee.trims || []), ...(suit.trims || [])], ops: [...tee.ops, ...suit.ops], legs: suit.legs };
  }
  // Loose high-waisted linen trousers with belt loops, the suit's own.
  const linentrousers = (body, fit) => trousers(body, { length: fit.length, rise: 1, ease: fit.ease, hem: fit.hem }, { high: true, long: true, loops: true });
