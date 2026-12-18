  // -------- cabin crew: what flight attendants have worn since the 1960s. No airline's own uniform is copied: these are the
  // kinds of uniform, in colours of their own. All are made of garments the catalogue already has, worn together.

  const CREW_WHITE = { cloth: 'poplin', print: 'solid', colour: '#f4f5f7' }, CREW_GOLD = { cloth: 'lame', print: 'solid', colour: '#d3a536' }, GILT = '#d4ad52';
  // A garment of an outfit sewn in a thread of its own, to match its cloth: a white shirt is not sewn in the navy of the suit
  const inThread = (build, thread) => (b, f) => { const g = build(b, f); for (const q of g.ops) q.thread = thread; return g; };
  // A shirt cut close to the body, so that a jacket or a waistcoat goes over it and nothing of it comes through
  const closeShirt = (b, f) => shirt(b, f, { loose: 0.05 }), tucked = b => b.y.crotch + 2 - (b.y.waist - 6);   /* tucked: a shirt's length that ends 6 cm below the waist, inside a skirt or trousers */
  // A plain white top for under a jacket: a T-shirt with the shortest of sleeves. Worn, its sleeves lie 0.9 cm nearer the body than
  // they are cut, so that they stay inside the jacket's sleeve heads (as under the linen suit of shared-08zp-miami.js).
  const shellTop = (b, f) => { const g = captee(b, { length: 4, sleeve: 1, rise: 0, neck: 2.4, band: 1.6, ease: 0.4 });
    for (const p of g.pieces) if (/^cap/.test(p.id)) { const c = p.chart, fn = (u, v) => { const P = c.f(u, v), S = b.sect(Math.min(P[1], b.y.shoulder)), dx = P[0], dz = P[2] - (S.df - S.db) / 2, k = 0.9 / (Math.hypot(dx, dz) || 1); return [P[0] - dx * k, P[1], P[2] - dz * k]; }; p.chart = { ...c, f: fn, f0: c.f0 || c.f }; }
    return g; };
  // A straight skirt to the knee on a narrow band, as part of an outfit
  const crewSkirt = (len, o = {}) => ['slitskirt', { length: len, flare: 3, rise: 1, ...o.fit }, { build: (b, f) => skirt(b, f, { band: 4 }), word: 'skirt', tag: 'skirt', all: true, ...o }];
  // A fitted jacket whose fronts part in a V below a low standing collar, with three gilt buttons and gold rings round the cuffs
  // (the cut of the crocodile jacket, long in the sleeve)
  const crewJacket = (b, fit) => {
    const y = b.y, g = qipao(b, { length: fit.jacket, sleeve: 60, ease: 1.5 }, { uni: { front: 'buttons', vneck: 22, vw: 0.4, vk: [4.6], seamLean: 0.2, seamAt: 24.1, seamSh: 0.6, flare: 0.05, princess: true, backSeams: true, cuffs: 0, collarH: 4.5, buttons: { n: 3, cols: 1, qs: [lerp(y.neck - 18.2, y.bust - 6, 0.7), lerp(y.bust - 6, y.waist - 2, 0.55), y.waist - 2], r: 0.95, style: 'tack', colour: GILT } } });
    for (const q of g.ops) if (q.name === 'Hem the skirt and sleeves') q.name = 'Hem the jacket and sleeves';   /* the cut is a dress's, and so were its words */
    return fit.rings ? hivisTape(g, b, { arms: [6, 8].slice(0, fit.rings), w: 0.9, fab: CREW_GOLD, what: 'Gold braid', step: 'Sew on the gold rings', note: `Strips of gold braid, 9 mm wide, go round each sleeve above the cuff, ${fit.rings} on each: one for cabin crew, two for the purser. They are stitched along both edges before the sleeve seam is closed, so their ends are caught in it.` }) : g;
  };
  // The skirt suit most airlines settled on: a fitted jacket with a standing collar, gilt buttons and gold rings round the cuffs, a
  // straight skirt to the knee, and a plain white top
  function cabincrewsuit(body, fit) {
    return outfit(body, [['greytee', {}, { build: inThread(shellTop, '#dfe1e6'), fab: { cloth: 'jersey', print: 'solid', colour: '#f4f5f7' }, word: 'top', tag: 'top' }],
      crewSkirt(fit.length),
      ['crocjacket', { jacket: fit.jacket, rings: fit.rings }, { build: crewJacket, word: 'jacket', tag: 'jacket', lift: 0.5 }]]);
  }
  // Summer service dress: a short-sleeved uniform shirt with a strap on each shoulder and flapped chest pockets, tucked into a
  // straight skirt
  function cabincrewshirt(body, fit) {
    return outfit(body, [['stripedshirt', { length: tucked(body), sleeve: fit.sleeve, ease: 1.5 }, { build: (b, f) => shirt(b, f, { uniform: true }), word: 'shirt', tag: 'shirt' }],
      crewSkirt(fit.length, { fab: { cloth: 'gabardine', print: 'solid', colour: '#1f2a4d' }, lift: 1.5, build: inThread((b, f) => skirt(b, f, { band: 4 }), '#18213f') })]);
  }
  // In-flight service: a waistcoat with gilt buttons and trousers of the same cloth, over a white shirt
  function cabincrewvest(body, fit) {
    const OUT = 4, vest = (b, f) => { const g = waistcoat(b, f); for (const p of g.pieces) if (p.fab) p.fab = { cloth: 'satin', print: 'solid', colour: '#1a2140' };   /* the back is a lining satin, as a waistcoat's is */
      for (const t of g.trims || []) if (t.pos && t.n) t.pos = t.pos.map((v, i) => v + t.n[i] * OUT * 0.28);   /* the buttons go out with the cloth, which is drawn further out to lie over the shirt */
      return g; };
    return outfit(body, [['stripedshirt', { length: tucked(body), sleeve: 70, ease: 1.2 }, { build: inThread(closeShirt, '#dfe1e6'), fab: CREW_WHITE, word: 'shirt', tag: 'shirt' }],
      ['pontepants', { length: 100, hem: fit.hem, rise: -1.5, ease: 2.2 }, { build: suitLegs, word: 'trousers', tag: 'leg', all: true, lift: 1.5 }],
      ['waistcoat', { length: fit.length, neck: fit.neck, buttons: 5, ease: 2.6 }, { build: vest, word: 'waistcoat', tag: 'vest', lift: OUT }]]);
  }
