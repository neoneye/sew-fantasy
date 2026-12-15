  // -------- the future, as the 1980s drew it: long coats with the collar up, clear rainwear, shoulders built far out, padding and chrome

  // Every piece and trim of a garment given a new name (nm: the old name to the new), in its steps too
  function renamed(g, nm) {
    const ren = v => typeof v === 'string' ? v.split('+').map(t => { const [id, ...r] = t.split('.'); return [nm(id), ...r].join('.'); }).join('+') : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'name' || k === 'note' || k === 'machine' || k === 'seam' || k === 'thread' || typeof x === 'function' ? x : ren(x)])) : v;
    g.ops = g.ops.map(ren); for (const t of g.trims || []) { if (t.host) t.host = nm(t.host); t.id = nm(t.id); }
    for (const p of g.pieces) p.id = nm(p.id); return g;
  }
  // Garments of the catalogue worn together as one outfit, listed from the skin outwards: [id, fit, o]. o.build: another cut on that
  // garment's measures; o.fab: the cloth of its pieces (one garment has none, and takes the outfit's own cloth); o.word: what its pieces
  // and steps are marked with; o.tag: what its names begin with where another garment has the same ones (o.all: all its names);
  // o.lift: how much further out its pieces are drawn.
  function outfit(body, parts) {
    const seen = new Set(), out = { pieces: [], trims: [], ops: [] };
    for (const [id, fit, o = {}] of parts) {
      const g = (o.build || SF.GARMENTS[id].build)(body, { ...SF.defaultFit(id), ...fit }), ids = [...g.pieces.map(p => p.id), ...(g.trims || []).map(t => t.id)], own = new Set(ids), tag = o.tag || 'x';
      if (o.all || ids.some(x => seen.has(x))) renamed(g, x => own.has(x) && (seen.has(x) || (o.all && x !== 'band' /* the waistband is known by its name */)) ? tag + x[0].toUpperCase() + x.slice(1) : x);
      for (const p of g.pieces) { seen.add(p.id); if (o.fab && !p.fab) p.fab = o.fab; if (o.lift) p.layer = (p.layer || 0) + o.lift; if (o.word) p.name = o.word[0].toUpperCase() + o.word.slice(1) + ': ' + p.name[0].toLowerCase() + p.name.slice(1); }
      for (const t of g.trims || []) seen.add(t.id);
      if (o.word) for (const q of g.ops) q.name = `${q.name} (${o.word})`;
      out.pieces.push(...g.pieces); out.trims.push(...(g.trims || [])); out.ops.push(...g.ops); if (g.legs !== undefined && !o.noLegs) out.legs = g.legs;
    }
    return out;
  }
  const BLACKTOP = { cloth: 'ribrubber', print: 'solid', colour: '#141418' }, suitLegs = (b, f) => trousers(b, f, { high: true, long: true, loops: true });
  const standTop = (b, f) => rashsuit(b, f, { plain: true, collar: true });

  // A clear raincoat with its hood, over a black wet-look bodysuit with a stand collar: what shows through the coat is part of the look
  function clearmac(body, fit) {
    return outfit(body, [['rashsuit', { leg: 9, neck: 3, sleeve: 70, zip: 0, thong: fit.thong }, { build: standTop, fab: { cloth: 'vinyl', print: 'solid', colour: '#0d0d10' }, word: 'bodysuit', tag: 'body' }],
      ['raincoat', { length: fit.length, flare: fit.flare, ease: fit.ease }]]);
  }
  // A suit for the boardroom of a company that owns the city: a double-breasted jacket with the shoulders padded far out, trousers
  // of the same cloth, and under it no shirt and tie but a close black top with a stand collar
  function execsuit(body, fit) {
    return outfit(body, [['rashsuit', { leg: 4, neck: 3, sleeve: 66, zip: 0 }, { build: standTop, fab: BLACKTOP, word: 'top', tag: 'top', noLegs: true }],
      ['pontepants', { length: 100, hem: fit.hem, rise: -1.5, ease: 2.6 }, { build: suitLegs, word: 'trousers', tag: 'leg', all: true }],
      ['powerblazer', { pads: fit.pads, button: fit.button, lapel: fit.lapel, jacket: fit.jacket }, { lift: 0.5 }]]);
  }
  // The forties as the eighties saw them: a short jacket with wide padded shoulders and a fur collar, over a narrow skirt to below the knee
  function noirsuit(body, fit) {
    return outfit(body, [['slitskirt', { length: fit.length, flare: 5, rise: 1 }, { build: (b, f) => skirt(b, f, { band: 5, waves: 7, amp: 0.6, maxi: true }), word: 'skirt', tag: 'skirt', all: true }],
      ['furcollarcoat', { button: fit.button, lapel: fit.lapel, fur: fit.fur, sleeve: 58 }, { build: (b, f) => furcollarcoat(b, { ...f, flare: 1 }, { yHem: b.y.hip - 6, vent: 12, what: 'jacket', buttons: 2, bstep: 8, pads: fit.pads, padOut: 0.07 }), lift: 0.5 }]]);
  }
  // A tunic that fastens down one side, as uniforms of the future always do, with piping along the lapping edge, and trousers
  function sidetunic(body, fit) {
    const PIPE = { cloth: 'satin', print: 'solid', colour: '#d8262c' };
    const top = (b, f) => { const g = chefjacket(b, f), bs = g.trims.filter(t => t.type === 'button'), xs = bs.map(t => t.pos[0]), mid = (Math.min(...xs) + Math.max(...xs)) / 2, gone = new Set(bs.filter(t => t.pos[0] > mid).map(t => t.id));   /* only the row along the lapping edge is left */
      g.trims = g.trims.filter(t => !gone.has(t.id)); for (const q of g.ops) if (Array.isArray(q.bring)) q.bring = q.bring.filter(i => !gone.has(i));
      const e = g.pieces.find(p => p.id === 'lapEdge'); e.fab = PIPE; e.width = 0.7; e.name = 'Piping of the lapping edge';
      Object.assign(g.ops.find(q => q.name === 'Topstitch the lapping edge'), { name: 'Pipe the lapping edge', note: 'The left front laps right across the chest and fastens down the wearer’s right side with one row of buttons. A cord covered in red satin is sewn into its edge.' });
      return g; };
    return outfit(body, [['pontepants', { length: 100, hem: fit.hem, rise: -1.5, ease: 2.2 }, { build: suitLegs, word: 'trousers', tag: 'leg', all: true }],
      ['chefjacket', { length: fit.length, sleeve: fit.sleeve, ease: fit.ease }, { build: top, lift: 0.4 }]]);
  }
  // A patrol uniform under padding: a vest of hexagon-padded cloth, and guards of the same round the upper arms and the forearms
  function riotsuit(body, fit) {
    const PAD = { cloth: 'hexpad', print: 'solid', colour: '#3a3e46' };
    const g = outfit(body, [['patrol', { ease: fit.ease, hem: fit.hem }], ['navyworkvest', { length: -3, drop: 2, ease: fit.ease + 2.6, arm: 7 }, { fab: PAD, word: 'vest', tag: 'vest', lift: 0.6 }]]);
    const L = body.armLen, gd = [...wristRings(body, 'armGuard', 'Upper-arm guard', [[L - 24, L - 9]], PAD, 1.7), ...wristRings(body, 'foreGuard', 'Forearm guard', [[3, 21]], PAD, 1.5)];
    for (const p of gd) p.small = false; g.pieces.push(...gd);
    g.ops.push({ ...ringOp('Make the arm guards', gd, 'lock', 'Four tubes of the padded cloth, bound at both ends, one for each upper arm and each forearm. They close with hook-and-loop tape along the inside of the arm and are worn over the shirt sleeves.'), parts: [{ name: 'Hook-and-loop tape', n: 4, w: 3, h: 18 }] });
    return g;
  }
