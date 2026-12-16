  // -------- hi-vis and emergency uniforms: road workers, railway workers, firefighters, paramedics, traffic officers.
  // Fluorescent cloth is seen by day, and bands of retroreflective tape, which send a headlight's beam straight back to
  // the driver, by night. The tape goes round the body, the arms and the legs, where a driver sees a person's shape.

  const HV_TAPE = { cloth: 'reflective', print: 'solid', colour: '#c9ccd2' };
  const HV_TRIPLE = { cloth: 'reflective', print: 'tripletrim', colour: '#c9ccd2' };   // a firefighter's: silver between two lime stripes

  // The tape on a garment g: rings round the body at the heights in torso (the bottom edge of each, in cm; open at the
  // centre front where the garment opens), round each sleeve d cm up from the wrist for each d in arms, and round each leg at
  // the heights in legs. Each is a strip w wide, laid on the piece under it, on that piece's own chart, so it follows its
  // folds. o.fabs: a cloth for each ring round the body, in place of fab. o.legIds: the leg pieces' ids, without L or R.
  // o.what names the strips, o.step and o.note the step that sews them on, when they are not reflective tape.
  function hivisTape(g, body, { torso = [], arms = [], legs = [], w = 5, fab = HV_TAPE, open = true, fabs = [], legIds = 'front', wTorso = w, what = 'Reflective tape', step = 'Sew on the reflective tape', note }) {
    const P = id => g.pieces.find(p => p.id === id), ids = [], c0 = open ? 0.03 : 0, c1 = TAU - c0, ord = ['lower', 'upper', 'third'];
    const ring = (id, name, chart, a0, a1, q0, q1, f, n) => { g.pieces.push({ id, name, chart, grain: PI, nu: n, nv: 4, layer: 0.5, rot: true, fab: f, ...(SF.PRINTS[f.print] && SF.PRINTS[f.print].place ? { place: 'grid' } : {}), B: lin([a0, q0], [a1, q0]), T: lin([a0, q1], [a1, q1]), L: lin([a0, q0], [a0, q1]), R: lin([a1, q0], [a1, q1]) }); ids.push(id); };
    if (torso.length) {
      const F = (P('front') || P('frontL')).chart, Bk = P('back').chart, pick = th => Math.cos(th) >= 0 ? F : Bk;
      const tc = F === Bk ? F : { orient: 1, yq: true, f0: (th, q) => { const c = pick(th); return (c.f0 || c.f)(th, q); }, f: (th, q) => pick(th).f(th, q) };
      torso.forEach((q, i) => ring('tapeBody' + (i + 1), `${what} round the body, ${torso.length > 1 ? ord[i] : 'chest'}`, tc, c0, c1, q, q + wTorso, fabs[i] || fab, 220));
    }
    for (const [s, sn] of [['L', 'left'], ['R', 'right']]) {
      const sl = P('sleeve' + s) || P('cap' + s);
      if (sl) { const t1 = sl.B(0)[1], tU = sl.R(1)[1] + 2.5; arms.forEach((d, i) => { const b = t1 - d, t = Math.max(tU, b - w); if (b - t > 0.5) ring(`tapeArm${s}${i + 1}`, `${what} round the ${sn} sleeve, ${arms.length > 2 ? 'ring ' + (i + 1) : arms.length > 1 ? ['lower', 'upper'][i] : 'forearm'}`, sl.chart, -PI, PI, b, t, fab, 90); }); }   /* t rises towards the wrist: the strip's bottom edge is the one nearer the hand */
      const lg = P(legIds + s);
      if (lg) legs.forEach((q, i) => ring(`tapeLeg${s}${i + 1}`, `${what} round the ${sn} leg, ${legs.length > 1 ? ord[i] : 'shin'}`, lg.chart, 0, 1, q, q + w, fab, 100));
    }
    g.ops.push({ name: step, machine: 'lock', seam: 'topstitch', bring: ids, stitch: ids.flatMap(id => ['t', 'b'].map(e => ({ e: `${id}.${e}`, in: 0.3 }))), caught: ids.flatMap(id => [`${id}.l`, `${id}.r`]),
      note: note || `Strips of retroreflective tape, ${w} cm wide, are stitched along both edges. On a real garment they go on while the pieces are flat, before the side, underarm and inside leg seams are closed, so their ends are caught in those seams; here the garment is whole and each strip is laid round it.` });
    return g;
  }

  // braces of tape on a vest or a coat: from the lower ring up the front, over the shoulder and down the back, as straps
  // lying on the chart tc of the garment's body, from q0 up
  function hivisBraces(g, body, tc, q0, w, fab) {
    const y = body.y, ids = [];
    for (const [sgn, s, sn] of [[1, 'L', 'left'], [-1, 'R', 'right']]) {
      const aF = sgn * 0.62, aB = sgn * (PI - 0.62), top = y.shoulder + 0.5 * (y.neck - y.shoulder), path = [];
      for (let i = 0; i <= 14; i++) path.push(tc.f(aF, lerp(q0, top, i / 14)));
      const A = path[path.length - 1], Bt = tc.f(aB, top); path.push([(A[0] + Bt[0]) / 2, Math.max(A[1], Bt[1]) + 0.8, (A[2] + Bt[2]) / 2]);
      for (let i = 14; i >= 0; i--) path.push(tc.f(aB, lerp(q0, top, i / 14)));
      const mid = q => { const F = tc.f(0, q), Bq = tc.f(PI, q); return (F[2] + Bq[2]) / 2; };
      const out = Q => { const zc = mid(Math.min(Q[1], top)), up = smooth(top - 6, top + 1, Q[1]), d = [Q[0] * 0.2 * (1 - up), up + 0.15, (Q[2] - zc) * (1 - up)], l = Math.hypot(...d) || 1; return d.map(v => v / l); };
      const off = path.map(Q => { const n = out(Q); return Q.map((v, a) => v + n[a] * 0.45); });
      g.pieces.push({ id: 'brace' + s, name: `Reflective tape brace, ${sn}`, ribbon: true, width: w, nv: 120, fab, path: off, out });
      ids.push('brace' + s);
    }
    const op = g.ops.find(q => q.name === 'Sew on the reflective tape');
    op.bring.push(...ids); op.note += ' Two more strips run as braces from the lower ring up the front, over the shoulders and down the back.';
    return g;
  }

  // The road worker's hi-vis vest: loose, sleeveless, to the hip, a zip down the front, two rings of tape round the body and
  // braces of tape over the shoulders.
  function hivisvest(body, fit) {
    const y = body.y, g = top(body, fit, { kind: 'vest' }), yHem = Math.max(y.crotch + 3, y.waist + fit.crop), P = id => g.pieces.find(p => p.id === id);
    hivisTape(g, body, { torso: [yHem + 4, yHem + 14] });
    /* the vest is loose, so its stand collar flares from the neckline to the neck and its ends are long: they are turned in and stitched shut with the collar */
    { const co = g.ops.find(q => q.name === 'Attach the stand collar'); co.caught = [...(co.caught || []), 'collar.l', 'collar.r']; co.note += ' Its two ends are turned in and stitched shut beside the zip.'; }
    const fr = P('frontL'); return hivisBraces(g, body, { f: (th, q) => (Math.cos(th) >= 0 ? fr.chart : P('back').chart).f(th, q) }, yHem + 19, 5, HV_TAPE);
  }

  // hi-vis jackets on the uniform block: a zip, a collar or a hood, two rings round the body and two round each sleeve
  function hivisCoat(body, fit, uni, tape = {}) {
    const y = body.y, yHem = Math.max(6, y.waist - fit.length), g = qipao(body, fit, { uni: { front: 'zip', ...uni } });
    return hivisTape(g, body, { torso: [yHem + 5, Math.min(y.bust - 3, yHem + 40)], arms: [9, 27], ...tape });
  }
  // The paramedic's jacket: the body fluorescent yellow, the sleeves bottle green.
  function paramedicjacket(body, fit) {
    const g = hivisCoat(body, fit, { collarH: 4.5 });
    for (const p of g.pieces) if (/^sleeve[LR]$/.test(p.id)) p.fab = { cloth: 'gabardine', print: 'solid', colour: '#1d5236' };
    return g;
  }
  // The traffic officer's jacket: fluorescent yellow, a deep band of blue and white checks round the body, silver tape on the sleeves.
  function checkbandjacket(body, fit) {
    const y = body.y, yHem = Math.max(6, y.waist - fit.length);
    return hivisCoat(body, fit, { collarH: 4.5 }, { torso: [Math.min(y.bust - 6, yHem + 30)], wTorso: 10, fabs: [{ cloth: 'reflective', print: 'checkband', colour: '#1f3d96' }] });
  }
  // The firefighter's turnout coat: to mid-thigh in flame-resistant aramid, a tall storm collar, a zip under a flap, and
  // 7.5 cm triple trim round the body and the sleeves.
  function turnoutcoat(body, fit) {
    const y = body.y, yHem = Math.max(6, y.waist - fit.length), g = qipao(body, fit, { uni: { front: 'zip', collarH: 7 } });
    return hivisTape(g, body, { torso: [yHem + 3, Math.min(y.bust - 4, yHem + 38)], arms: [5, 24], w: 7.5, fab: HV_TRIPLE });
  }
  // Hi-vis work trousers: straight, belt loops, cargo pockets, two rings of tape round each leg below the knee.
  function hivistrousers(body, fit) {
    const g = trousers(body, { length: fit.length, rise: -1.5, ease: fit.ease, hem: fit.hem }, { high: true, long: true, loops: true, cargo: true, rowK: 2 /* cut low in the rise, as the patrol trousers are: finer rows keep the fork's corner */ });
    return hivisTape(g, body, { legs: [g.legs.hem + 12, g.legs.hem + 22] });
  }
  // The firefighter's turnout trousers: wide, high in the waist, big bellows pockets, held up by braces, one ring of triple
  // trim round each leg.
  function turnoutpants(body, fit) {
    const y = body.y, g = trousers(body, { length: fit.length, rise: 1, ease: fit.ease, hem: fit.hem }, { high: true, long: true, cargo: true });
    hivisTape(g, body, { legs: [g.legs.hem + 10], w: 7.5, fab: HV_TRIPLE });
    const shell = SF.makeShell(body, { ease: 1.6, loose: 0, full: true });
    hivisBraces(g, body, { f: shell }, y.waist + 2.5, 4, { cloth: 'canvas', print: 'solid', colour: '#1a1a1c' });
    const op = g.ops.find(q => q.name === 'Sew on the reflective tape'); op.note = op.note.replace(' Two more strips run as braces from the lower ring up the front, over the shoulders and down the back.', ' The braces are black webbing, buttoned to the waistband front and back.');
    for (const p of g.pieces) if (/^brace/.test(p.id)) p.name = p.name.replace('Reflective tape brace', 'Brace');
    return g;
  }
  // A coverall with tape round the body, arms and legs, after a railway worker's
  function hiviscoverall(body, fit) {
    const y = body.y, g = tailoredsuit(body, fit, { plain: true });
    return hivisTape(g, body, { torso: [y.waist - 1, y.bust - 4], arms: [9, 27], legs: [g.legs.hem + 12, g.legs.hem + 22] });
  }
  // Bib-and-brace overalls in fluorescent cloth, tape round each leg
  function hivisbib(body, fit) {
    const g = overalls(body, fit);
    return hivisTape(g, body, { legs: [g.legs.hem + 12, g.legs.hem + 22] });
  }
  // A warehouse worker's hi-vis hoodie in neon sweatshirting, a ring of tape round the chest and round each sleeve
  function hivishoodie(body, fit) {
    const y = body.y, g = hoodie(body, fit);
    return hivisTape(g, body, { torso: [y.bust - 6], arms: [12], open: false });
  }

  // -------- more uniforms: hospital, airline, armed forces, motor racing, kitchen, sport and security.

  // A top worn over trousers as one garment: the trousers' pieces and steps that share a name with the top's are renamed
  // 'leg…', as the shell suit's are.
  function hvSet(top, low, word = 'Trouser') {
    const ids = new Set([...low.pieces.map(p => p.id), ...(low.trims || []).map(t => t.id)]), nm = id => ids.has(id) && id !== 'band' ? 'leg' + id[0].toUpperCase() + id.slice(1) : id;
    const ren = v => typeof v === 'string' ? v.split('+').map(t => { const [id, ...r] = t.split('.'); return [nm(id), ...r].join('.'); }).join('+') : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'name' || k === 'note' || k === 'machine' || k === 'seam' || typeof x === 'function' ? x : ren(x)])) : v;
    low.ops = low.ops.map(ren); for (const t of low.trims || []) { if (t.host) t.host = nm(t.host); t.id = nm(t.id); }
    for (const p of low.pieces) { p.id = nm(p.id); p.name = word + ' ' + p.name.toLowerCase(); }
    for (const q of low.ops) q.name = q.name + ' (trousers)';
    return { pieces: [...low.pieces, ...top.pieces], trims: [...(low.trims || []), ...(top.trims || [])], ops: [...top.ops, ...low.ops], legs: low.legs };
  }
  // Hospital scrubs: a loose V-neck tunic with short sleeves over trousers with an elastic waist, in the same cloth.
  function scrubs(body, fit) {
    const top = qipao(body, { length: fit.length, sleeve: fit.sleeve, neck: fit.neck, ease: fit.ease }, { v: true, noZip: true });
    const low = trousers(body, { length: 100, hem: fit.hem, rise: 1, ease: 2.8 }, { knit: true, long: true, high: true });   /* an elastic waist: a drawstring's ends would hang under the tunic, unseen */
    for (const p of top.pieces) if (/^(front|back)$/.test(p.id)) p.name = 'Tunic ' + p.name.toLowerCase();
    return hvSet(top, low);
  }
  // The doctor's white coat: to the knee, buttoned down the front, a collar, long sleeves.
  const labcoat = (body, fit) => qipao(body, fit, { uni: { front: 'buttons', collarH: 4 } });
  // The airline captain's jacket: double-breasted, navy, with four gold rings round each cuff (a first officer has three).
  function pilotjacket(body, fit) {
    const y = body.y, g = qipao(body, fit, { uni: { front: 'buttons', buttons: { n: 3, cols: 2, q0: y.bust + 1, q1: y.waist - 8, r: 0.9, gap: 5 }, collarH: 4 } });
    for (const t of g.trims || []) if (t.type === 'button') Object.assign(t, { style: 'tack', colour: '#d4ad52' });   /* gilt metal buttons */
    return hivisTape(g, body, { arms: [6, 8, 10, 12].slice(0, fit.rings), w: 0.9, fab: { cloth: 'lame', print: 'solid', colour: '#d3a536' }, what: 'Gold braid', step: 'Sew on the gold rings', note: `Strips of gold braid, 9 mm wide, go round each sleeve above the cuff, ${fit.rings} on each: the rank. They are stitched along both edges, before the underarm seam is closed, so their ends are caught in it.` });
  }
  // A racing pit crew's coverall: red, with white bands round the chest, the arms and the legs.
  function pitcrewsuit(body, fit) {
    const y = body.y, g = tailoredsuit(body, fit, { plain: true });
    return hivisTape(g, body, { torso: [y.bust - 3], arms: [10], legs: [g.legs.hem + 18], w: 4, fab: { cloth: 'chino', print: 'solid', colour: '#f2f2f0' }, what: 'White band', step: 'Sew on the white bands', note: 'Bands of white twill, 4 cm wide, round the chest, each arm and each leg, stitched along both edges, so the crew are told from each other and from the cars.' });
  }
  // Chef's trousers: loose, elastic and a drawstring at the waist, small black-and-white houndstooth.
  const cheftrousers = (body, fit) => trousers(body, { length: fit.length, hem: fit.hem, rise: 0, ease: fit.ease }, { knit: true, long: true, high: true, tie: true });
