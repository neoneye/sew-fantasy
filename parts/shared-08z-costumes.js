  // -------- after the owner's reference photos: a black leather costume (a jacket and trousers), a gold lamé jacket with a
  // rhinestone shawl collar, and a coral tie-dye henley

  // Takes pieces and trims out of a garment, and out of every sewing step that names them. A step left with nothing to do goes.
  function dropParts(g, ids) {
    const gone = new Set(ids), hit = s => typeof s === 'string' && s.split('+').some(t => gone.has(t.split('.')[0])), n = q => (q.bring || []).length + (q.stitch || []).length + (q.joins || []).length + (q.tacks || []).length + (q.holes || []).length;
    g.pieces = g.pieces.filter(p => !gone.has(p.id)); g.trims = (g.trims || []).filter(t => !gone.has(t.id));
    g.ops = g.ops.filter(q => { const had = n(q);
      if (q.bring) q.bring = q.bring.filter(i => !gone.has(i)); if (q.stitch) q.stitch = q.stitch.filter(st => !hit(st.e) && !gone.has(st.p)); if (q.holes) q.holes = q.holes.filter(h => !gone.has(h[0]));
      if (q.joins) q.joins = q.joins.filter(j => !j.a.concat(j.b).some(x => gone.has(x[0]))); if (q.tacks) q.tacks = q.tacks.filter(t => !gone.has(t[0])); if (q.caught) q.caught = q.caught.filter(c => !hit(c));
      return !had || n(q) > 0; });
    return g;
  }
  const LEATHER_SEAM = 'A plain lockstitched seam with a longer stitch (3 to 3.5 mm): every needle hole in leather is permanent, and holes too close together tear like a perforation. The allowances are glued open and topstitched down; leather does not fray, so nothing is overlocked.';
  // leather is not overlocked and has no step for neatening raw edges; its seams are plain lockstitch
  function asLeather(g) {
    g.ops = g.ops.filter(q => q.seam !== 'edge');
    for (const q of g.ops) if (/^(overlock[34]|safety5|felled)$/.test(q.machine || '') && /superimposed|felled/.test(q.seam || '')) { q.machine = 'lock'; q.seam = 'superimposed'; q.note = LEATHER_SEAM; }
    return g;
  }

  // A short black leather jacket: the uniform shirt's body cut to the waist and set into a waistband with two snaps, its collar
  // worn up with red behind it, two flapped chest pockets with a box pleat, and a piped seam from each pocket down to the band.
  function costumejacket(body, fit) {
    const y = body.y, yHem = y.waist + 2.5, ov = 0.085, RED = { cloth: 'satin', print: 'solid', colour: '#c4161f' };
    const g = shirt(body, { length: y.crotch + 2 - yHem, sleeve: 70, ease: fit.ease }, { uniform: true, buttons: 4 });
    dropParts(g, ['epauletteL', 'epauletteR', 'ebtnL', 'ebtnR']);
    const shell = SF.makeShell(body, { ease: fit.ease, loose: 0.12, hangTop: y.armpit }), P = id => g.pieces.find(p => p.id === id);
    for (const t of g.trims) if (t.style === 'steel') t.style = 'dark';
    // the collar worn up: from the top of its stand it goes on up, and a little out, its points the highest
    const cl = P('collar'), c = cl.chart, free = c.f0 || c.f;
    const up = (th, s) => { if (s <= 0.4) return c.f(th, s); const u = (s - 0.4) / 0.6, R = free(th, 0.4), n = norm([R[0], 0, R[2]]), front = Math.pow(Math.max(0, Math.cos(th)), 3), h = (fit.collar - 3) * (1 + 0.3 * front), o = 1.1 * u * u + 2.6 * u * front, sx = Math.sign(Math.sin(th)) * 2.2 * Math.pow(u, 1.5) * front; return [R[0] + n[0] * o + sx, R[1] + h * u, R[2] + n[2] * o]; };   /* its points spread apart and lean out */
    Object.assign(cl, { name: 'Collar, worn up', chart: { ...c, f: up, f0: free }, turned: undefined });
    // red behind it: the collar's own lining, which shows when it stands
    g.pieces.push({ ...cl, id: 'collarLining', name: 'Collar lining', fab: RED, layer: -0.4, chart: { ...cl.chart, f: (th, s) => { const Q = up(th, s), n = norm([Q[0], 0, Q[2]]), d = 0.22 * smooth(0.05, 0.3, s); return [Q[0] - n[0] * d, Q[1], Q[2] - n[2] * d]; } } });
    // and red behind the opening at the neck: the top of the lining, which shows between the collar's points
    { const ins = (th, q) => { const Q = shell(th, q), n = outOf(Q); return [Q[0] - n[0] * 0.2, Q[1], Q[2] - n[2] * 0.2]; }, q0 = y.neck - 15, q1 = y.neck + 1.5;
      g.pieces.push({ id: 'neckLining', name: 'Lining at the neck', chart: torsoChart(ins), grain: 0, nu: 12, nv: 10, layer: -0.6, fab: RED, B: lin([-0.42, q0], [0.42, q0]), T: lin([-0.42, q1], [0.42, q1]), L: lin([-0.42, q0], [-0.42, q1]), R: lin([0.42, q0], [0.42, q1]) }); }
    // the waistband, lapped at the front, closed with two snaps
    const bs = (th, q) => { const Q = shell(th, q), n = outOf(Q); return [Q[0] + n[0] * 0.4, Q[1], Q[2] + n[2] * 0.4]; }, b0 = yHem - fit.band, b1 = yHem + 0.5, a0 = -ov, a1 = TAU + ov;
    g.pieces.push({ id: 'jband', name: 'Waistband', chart: torsoChart(bs), grain: PI, nu: 110, nv: 6, layer: 1.2, rot: true, B: lin([a0, b0], [a1, b0]), T: lin([a0, b1], [a1, b1]), L: lin([a0, b0], [a0, b1]), R: lin([a1, b0], [a1, b1]) });
    for (const [i, k] of [[1, 0.3], [2, 0.74]]) { const Q = bs(-0.03, lerp(b0, b1, k)), n = outOf(Q); g.trims.push(button('bsnap' + i, 'jband', [Q[0] + n[0] * 0.3, Q[1], Q[2] + n[2] * 0.3], n, 0.62, 'dark')); }
    const hem = g.ops.findIndex(q => q.name === 'Hem the shirt');
    g.ops.splice(hem, 1, { name: 'Attach the waistband', machine: 'lock', seam: 'superimposed', bring: ['jband'], joins: [J('jband.t', 'frontR.hem+back.hem+frontL.hem', 1.5)], stitch: [{ e: 'jband.t', in: 0.3 }, { e: 'jband.b', in: 0.3 }], caught: ['jband.l', 'jband.r'], note: 'A band of the same leather, folded double round the bottom of the jacket and topstitched along both edges. Its ends lap at the front, under the snaps.' });
    // the piped seams: from each pocket straight down to the band; and the box pleat down the middle of each pocket
    const vP = clamp((y.bust - 7.5 - yHem) / (y.neck - yHem), 0.1, 0.9);
    g.ops.push({ name: 'Topstitch the seams down the fronts', machine: 'lock', seam: 'topstitch', stitch: [{ p: 'frontL', uv: [[0.446, 0.02], [0.446, vP]], rows: 2 }, { p: 'frontR', uv: [[0.589, 0.02], [0.589, vP]], rows: 2 }, ...['L', 'R'].flatMap(s => [0.42, 0.58].map(u => ({ p: 'pocket' + s, uv: [[u, 0.03], [u, 0.97]] })))], note: 'A seam with a narrow piping of the same leather runs from under each pocket down to the band. It is stitched on each side of the piping. The pockets have a box pleat down the middle, stitched along its folds.' });
    g.ops.push({ name: 'Line the collar', machine: 'lock', seam: 'superimposed', lay: true, bring: ['collarLining', 'neckLining'], stitch: ['collarLining', 'neckLining'].flatMap(i => ['b', 't', 'l', 'r'].map(e => ({ e: `${i}.${e}`, in: 0.3 }))), note: 'The collar is lined in red satin, which shows when it is worn up, and so is the jacket, whose red shows at the neck between the collar points.' });
    g.ops.push({ name: 'Press on the snaps of the waistband', machine: null, seam: 'button', bring: ['bsnap1', 'bsnap2'], note: 'Two snaps, one above the other, set with a press through punched holes.' });
    for (const q of g.ops) if (/chest pockets/i.test(q.name)) q.note = 'Done while the fronts are flat. Each pocket has a box pleat down its middle and is stitched round three sides.';
    return asLeather(g);
  }

  // Slim black leather trousers cut like jeans, without back pockets: a piped seam down the middle of each leg, front and back,
  // and a seam across the front of the knee.
  function costumepants(body, fit) {
    const y = body.y, g = trousers(body, { length: fit.length, hem: fit.hem, ease: fit.ease }, { denim: true, long: true });
    dropParts(g, ['pocketL', 'pocketR']); asLeather(g);
    g.trims = (g.trims || []).map(t => t.type === 'button' ? { ...t, style: 'dark' } : t);
    const F = g.pieces.find(p => p.id === 'frontL'), yH = g.legs.hem, top = F.T(0.5)[1], v = q => clamp((q - yH) / (top - yH), 0, 1);
    g.ops.push({ name: 'Topstitch the piped seams down the legs', machine: 'lock', seam: 'topstitch', stitch: ['L', 'R'].flatMap(s => [{ p: 'front' + s, uv: [[0.5, 0.01], [0.5, v(y.hip - 5)]], rows: 2 }, { p: 'front' + s, uv: [[0.03, v(y.knee + 3)], [0.97, v(y.knee + 3)]] }, { p: 'back' + s, uv: [[0.5, 0.01], [0.5, 0.97]], rows: 2 }]), note: 'Each leg is cut in a front and a back panel on each side, joined down the middle with a narrow piping of the same leather and stitched along both sides of it. A seam crosses the front of the knee.' });
    for (const q of g.ops) if (/back pockets/i.test(q.name)) q.drop = true;
    g.ops = g.ops.filter(q => !q.drop);
    return g;
  }

  // The jacket and the trousers worn together. The trousers' pieces are renamed apart from the jacket's.
  function leathercostume(body, fit) {
    const top = costumejacket(body, { ease: fit.ease, band: fit.band, collar: fit.collar }), low = costumepants(body, { length: fit.leg, hem: fit.hem, ease: fit.legEase });
    const map = { frontL: 'legFrontL', frontR: 'legFrontR', zip: 'flyZip', btn: 'trouserBtn' }, ren = v => typeof v === 'string' ? v.split('+').map(t => { const [id, ...r] = t.split('.'); return [map[id] || id, ...r].join('.'); }).join('+') : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, /^(note|name|seam|machine|style|kind|cloth)$/.test(k) ? x : ren(x)])) : v;
    for (const p of low.pieces) { if (map[p.id]) p.id = map[p.id]; if (!/^Trouser/.test(p.name)) p.name = 'Trouser ' + p.name.toLowerCase(); }
    low.ops = low.ops.map(ren); low.trims = (low.trims || []).map(t => ({ ...ren(t), pos: t.pos, n: t.n }));
    for (const q of low.ops) if (!/trouser|leg|waistband|fly|rise|seat|crotch/i.test(q.name)) q.name += ' (trousers)';
    // the jacket hangs outside the trousers
    for (const p of top.pieces) if (/^(front|back|jband|yoke)/.test(p.id)) p.layer = (p.layer || 0) + 1.2;
    return { pieces: [...low.pieces, ...top.pieces], trims: [...low.trims, ...top.trims], ops: [...low.ops, ...top.ops], legs: low.legs };
  }

  // A flat layout for a piece that is strongly curved worn: across, the length of its row from p0; down, the length of its column
  // from q0. Both are true lengths on the worn surface, so a cloth with a regular pattern (rows of stones) is not drawn stretched.
  const arcFlat = (f, p0, q0, n = 16) => (p, q) => { let x = 0, y = 0, a = f(p0, q), b = f(p, q0); for (let i = 1; i <= n; i++) { const A = f(lerp(p0, p, i / n), q), B = f(p, lerp(q0, q, i / n)); x += dist(a, A); y += dist(b, B); a = A; b = B; } return [Math.sign(p - p0) * x, Math.sign(q - q0) * y]; };

  // A hip-length jacket in gold lamé, closed with one button at the waist: a shawl collar faced with rhinestones on cream,
  // front edges below it studded in gold, rhinestone pocket welts and turned-back rhinestone cuffs.
  // o (the same jacket in other cloths): facing (the cloth of the shawl, the cuffs and the welts in place of rhinestones), studs: false (no studded
  // front edges), button (its colour), note (the cloth's own note for the first step)
  function goldlame(body, fit, o = {}) {
    const y = body.y, kx = clamp(body.M.shoulder / 45, 0.8, 1.25), X = v => v * kx, yHem = y.hip - fit.length;
    const B = jacketBlock(body, { ease: fit.ease, sleeve: fit.sleeve }, { yHem, drop: 0, neck: 3.4, neckB: 0.9, cuffRoom: 1.2 }), { shell, on, nrm, yT, H } = B;
    const STONES = o.facing || { cloth: 'rhinestone', print: 'solid', colour: '#ece6d8' }, STUDS = o.studs === false ? null : { cloth: 'rhinestone', print: 'solid', colour: '#d6ad45' }, FW = o.facing ? 'Satin' : 'Rhinestone';
    const qb = y.waist + 1.5, edge = q => -X(1.5) + X(2.4) * Math.pow(smooth(qb - 3, yHem, q), 1.4), xn = shell(H, yT)[0] * 0.62, tip = [X(fit.lapel + 2.2), y.bust + 7.5];
    const FL = lapelFront(B, 1, { id: 'frontL', name: 'Front, left', edge, qb, xn, tip, layer: 0.6, bow: -2.2, rise: 0.9 }), FR = lapelFront(B, -1, { id: 'frontR', name: 'Front, right', edge, qb: qb + 0.6, xn, tip, bow: -2.2, rise: 0.9 });
    const back = jacketBack(B, { halves: true }), pieces = [FL.piece, FR.piece, ...back.pieces, ...B.sleeves], trims = [];
    // the shawl: the collar round the back of the neck runs on into the lapels with no notch, and is faced with rhinestones
    const collar = lapelCollar(body, B, { th0: FL.thN, tip: [tip[0] - 0.3, tip[1] + 0.4], side: X(4.5), back: 4.6, stand: 2.6, off: 1.3 }); collar.fab = STONES; pieces.push(collar);
    const stone = [];
    for (const [F, s, sgn] of [[FL, 'L', 1], [FR, 'R', -1]]) {
      const v0 = F.vb + 0.015, sh = { orient: 1, f: (a, v) => F.lay(a, v, 1.05) };
      pieces.push({ id: 'shawl' + s, name: `${FW} facing of the lapel, ${sgn > 0 ? 'left' : 'right'}`, chart: sh, flatPart: arcFlat(sh.f, 0.5, v0), grain: 0, nu: 18, nv: 40, layer: 1.4, fab: STONES, B: lin([0.02, v0], [0.98, v0]), T: lin([0.02, 0.995], [0.98, 0.995]), L: lin([0.02, v0], [0.02, 0.995]), R: lin([0.98, v0], [0.98, 0.995]) });
      // the front edge below the lapel, studded in gold
      if (STUDS) { const st = { orient: 1, f: (u, q) => on(sgn * (edge(q) + 4.4 * u), q, 0.95) }, qTop = sgn > 0 ? qb : qb + 0.6; pieces.push({ id: 'studs' + s, name: `Studded front edge, ${sgn > 0 ? 'left' : 'right'}`, chart: st, grain: 0, nu: 8, nv: 30, layer: 1.2, fab: STUDS, B: lin([0, yHem + 0.3], [1, yHem + 0.3]), T: lin([0, qTop], [1, qTop]), L: lin([0, yHem + 0.3], [0, qTop]), R: lin([1, yHem + 0.3], [1, qTop]) }); }
      // a rhinestone welt over each hip pocket
      const pc = { orient: 1, f: (x, q) => on(sgn * x, q, 0.85) }, q0 = y.hip + 1.5, x0 = X(9), x1 = X(16.5);
      pieces.push({ id: 'pwelt' + s, name: `Pocket welt, ${sgn > 0 ? 'left' : 'right'}`, chart: pc, grain: 0, nu: 10, nv: 4, layer: 1.2, fab: STONES, B: lin([x0, q0], [x1, q0 + 0.4]), T: lin([x0, q0 + 3.2], [x1, q0 + 3.6]), L: lin([x0, q0], [x0, q0 + 3.2]), R: lin([x1, q0 + 0.4], [x1, q0 + 3.6]) });
      stone.push('shawl' + s, ...(STUDS ? ['studs' + s] : []), 'pwelt' + s);
      // the cuff, turned back over the end of the sleeve
      const t1 = B.t1, cf = { orient: 1, f: (a, t) => B.arm(sgn, a, t, 0.5 + 0.15 * smooth(t1 - 7, t1, t)) };
      pieces.push({ id: 'turnup' + s, name: `Turned-back cuff, ${sgn > 0 ? 'left' : 'right'}`, chart: cf, grain: 0, nu: 60, nv: 6, layer: 1.2, fab: STONES, B: lin([B.a1, t1 - 0.2], [B.a1 + TAU, t1 - 0.2]), T: lin([B.a1, t1 - 7], [B.a1 + TAU, t1 - 7]), L: lin([B.a1, t1 - 0.2], [B.a1, t1 - 7]), R: lin([B.a1 + TAU, t1 - 0.2], [B.a1 + TAU, t1 - 7]) });
      stone.push('turnup' + s);
    }
    { const pc = { orient: 1, f: (x, q) => on(x, q, 0.85) }, q0 = y.bust + 5, x0 = X(12), x1 = X(18);
      pieces.push({ id: 'cwelt', name: 'Breast pocket welt', chart: pc, grain: 0, nu: 10, nv: 4, layer: 1.2, fab: STONES, B: lin([x0, q0], [x1, q0 + 0.5]), T: lin([x0, q0 + 2.4], [x1, q0 + 2.9]), L: lin([x0, q0], [x0, q0 + 2.4]), R: lin([x1, q0 + 0.5], [x1, q0 + 2.9]) }); stone.push('cwelt'); }
    // one gold button at the waist, on the right front, through a buttonhole in the left
    { const P = on(0, qb, 1.4), n = nrm(0, qb); trims.push({ ...button('btn', 'frontL', P, n, 1, 'tack'), colour: o.button || '#d9b24a' }); }
    const hole = B.uvOf(FL.bodyFill, 0.2, qb, 52, FL.u0, FL.u1), LR = f => ['L', 'R'].flatMap(f), NOTE = o.note || 'Lamé is a woven cloth with metal-coated threads: sewn with a fine sharp needle and a long stitch, and pressed with a cool iron through a cloth, or the metal dulls.';
    const ops = [
      { name: 'Centre back seam', machine: 'lock', seam: 'superimposed', bring: ['backL', 'backR'], joins: [J('backL.cb', 'backR.cb')], note: NOTE },
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', joins: [J('frontL.shL', 'backL.shL', 0.3), J('frontR.shR', 'backR.shR', 0.3)], note: o.facing ? 'Taped, so that they keep their length.' : 'Taped, so that the weight of the stones on the collar does not stretch them.' },
      { name: 'Join the two halves of each sleeve', machine: 'lock', seam: 'superimposed', bring: ['capL', 'capR', 'underL', 'underR'], joins: LR(s => [J(`cap${s}.back`, `under${s}.back`, 0.4), J(`cap${s}.fore`, `under${s}.fore`, 0.4)]), note: 'A seam behind the arm and one in front.' },
      { name: 'Side seams', machine: 'lock', seam: 'superimposed', joins: LR(s => [J(`front${s}.side${s}`, `back${s}.side${s}`)]), note: 'From the hem up to the armhole.' },
      { name: 'Set in the sleeves', machine: 'lock', seam: 'superimposed', joins: LR(s => [J(`cap${s}.cap+under${s}.cap`, `front${s}.arm${s}+back${s}.arm${s}`, 0.4)]), note: 'With a little ease over the top, and a shoulder pad.' },
      { name: 'Attach the collar', machine: 'lock', seam: 'superimposed', bring: ['collar'], stitch: [{ e: 'collar.b', in: 0.4 }], caught: ['collar.l', 'collar.r', 'collar.t', 'frontL.gorge', 'frontR.gorge'], note: 'The shawl collar runs from the fold of one lapel round the back of the neck to that of the other, with no notch where it meets them.' },
      { name: 'Face the fronts and line the jacket', machine: 'lock', seam: 'superimposed', lay: true, parts: [{ name: 'Front facing and lapel', n: 2, w: 22, h: Math.round(yT - yHem + 4) }, { name: 'Body lining', n: 1, w: Math.round(body.M.chest * 0.62), h: Math.round(yT - yHem + 2), cloth: 'lining' }], stitch: LR(s => [{ e: `front${s}.edge`, in: 1 }]), caught: ['frontL.lapel', 'frontR.lapel'], note: 'The facing is cut in one with the lapel. The jacket is lined in black satin.' },
      { name: o.facing ? 'Sew on the satin facings' : 'Sew on the rhinestone panels', machine: 'lock', seam: 'topstitch', lay: true, bring: stone, stitch: stone.flatMap(i => ['b', 't', 'l', 'r'].map(e => ({ e: `${i}.${e}`, in: 0.3 }))), note: o.facing ? 'The shawl, the turned-back cuffs and the pocket welts are faced with silk satin, made up as separate pieces and stitched on round their edges. The cuffs are bands turned back over the sleeve ends.' : 'Cream satin set with rows of rhinestones in metal claws (gold studs on the front edges), made up as separate panels and stitched on round their edges between the rows of stones. The cuffs are bands turned back over the sleeve ends.' },
      { name: 'Turn up the hems', machine: null, seam: 'hem', stitch: [...['frontL', 'frontR', 'backL', 'backR'].map(i => ({ e: i + '.hem', in: 3 })), ...LR(s => [{ e: `cap${s}.wrist`, in: 2 }, { e: `under${s}.wrist`, in: 2 }])], note: 'Turned up four centimetres and slip-stitched by hand.' },
      { name: 'Buttonhole', machine: 'buttonhole', seam: 'buttonhole', holes: [['frontL', hole[0], hole[1], 1]], note: 'One keyhole buttonhole at the waist.' },
      { name: 'Sew on the button', machine: 'buttonsew', seam: 'button', bring: ['btn'], note: o.facing ? 'A covered shank button.' : 'A gold shank button.' },
    ];
    return { pieces, trims, ops };
  }

  // A long-sleeved henley in coral tie-dye jersey: pulled on over the head, with a short buttoned placket and a small flat collar.
  function tiedyehenley(body, fit) {
    const y = body.y, H = PI / 2, yHem = y.hip - fit.length, pieces = [], trims = [];
    const shell = SF.makeShell(body, { ease: fit.ease, loose: 0.8, hangTop: y.armpit, soft: true, full: true });
    const B = softBlock(body, { shell, yHem, neck: 2.4, neckB: 1, nk: 1.8, lift: 0.7, NR: 150, legs: true }), qN = B.ring.at(0), qZ = qN - fit.placket, nOpen = fit.open | 0, qV = lerp(qZ, qN, 1 - 0.27 * nOpen), xw = 1.2, gx = xw + 1.3 * nOpen, thE = neckAngle(B, gx), qE = B.ring.at(thE);
    // the slit: narrow where the placket is buttoned, and above the last button done up it opens into a V
    const slit = B.line(false, x => x < xw ? qZ + (qV - qZ) * x / xw : x < gx ? qV + (qE - qV) * (x - xw) / (gx - xw) : 1e4), NU = 120, uE = (() => { let u = 0.5; while (u > 0.02 && slit(u) < 0.9999) u -= 1 / NU; return Math.round(u * NU) / NU; })();
    const F = B.cell('front', 'Front', { v1: slit, nu: NU, level: true }); delete F.segs.neck; delete F.segs.top; F.segs = { ...F.segs, neckR: ['T', 0, uE], slitR: ['T', uE, 0.5], slitL: ['T', 0.5, 1 - uE], neckL: ['T', 1 - uE, 1] }; pieces.push(F, B.cell('back', 'Back', { back: true, nu: 64 }));
    const L0 = body.armLen, tE = Math.min(fit.sleeve, L0 - 0.5); for (const sgn of [1, -1]) pieces.push(B.sleeve(sgn, tE, 1.2, 1.25));
    // the placket: a strip over the slit where it is buttoned (the one under it is hidden); above that, a narrow strip along each
    // edge of the V, the buttons on the left one undone
    const pw = 1.5, pc = { orient: 1, f: (x, q) => B.pt(x, q, 0.32) }, pTop = qV + 0.8, pBot = qZ - 1, nB = 4, step = (qN - 1.6 - (pBot + 1.6)) / (nB - 1), holes = [];
    pieces.push({ id: 'placket', name: 'Button placket', chart: pc, grain: 0, nu: 8, nv: 18, layer: 1, B: lin([-pw, pBot], [pw, pBot]), T: lin([-pw, pTop], [pw, pTop]), L: lin([-pw, pBot], [-pw, pTop]), R: lin([pw, pBot], [pw, pTop]) });
    const strips = []; if (nOpen) for (const sg of [1, -1]) { const path = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * 0.86, x = lerp(xw, gx, t) + 0.55, q = lerp(qV, qE, t); path.push(B.pt(sg * x, q - 0.1, 0.35)); } const id = 'vstrip' + (sg > 0 ? 'L' : 'R'); strips.push(id); pieces.push({ id, name: `Placket along the V, ${sg > 0 ? 'left' : 'right'}`, ribbon: true, width: 1.7, nv: 24, small: true, path, out: P => outOf(P) }); }
    for (let i = 0; i < nB; i++) { const q = pBot + 1.6 + step * i, open = q > pTop, t = clamp((q - qV) / (qE - qV), 0, 1), x = open ? lerp(xw, gx, t) + 0.55 : 0, P = B.pt(x, q, 0.62); trims.push({ ...button('btn' + (i + 1), open ? 'vstripL' : 'placket', P, outOf(P), 0.42, 'sewn'), colour: '#f6e2da' }); holes.push(open ? ['vstripR', 0.5, t, 1] : ['placket', 0.5, (q - pBot) / (pTop - pBot), 1]); }
    // the collar: a small flat knit collar folded over, open at the placket
    const ynF = th => B.ring.at(th), c0 = thE, c1 = TAU - thE, fc = foldCollar(body, B.shell, ynF, ynF, 6);
    // knit, it lies flatter than a shirt collar: the stand is lower and the fall spreads out over the shoulders
    // its points are rounded off: near either end the part that falls is shorter, most at the very end
    const rsv = (th, sv) => { const e = clamp(Math.min(th - c0, c1 - th) / 0.32, 0, 1); return sv <= 0.4 ? sv : 0.4 + (sv - 0.4) * (0.5 + 0.5 * Math.sqrt(1 - (1 - e) * (1 - e))); };
    const flat = { ...fc, f0: (th, sv) => fc.f(th, rsv(th, sv)), f: (th, sv0) => { const sv = rsv(th, sv0), P = fc.f(th, sv), N = B.shell(th, ynF(th)), n = norm([N[0], 0, N[2]]), k = smooth(0, 0.6, sv); return [N[0] + (P[0] - N[0]) + n[0] * 1.6 * k, N[1] + (P[1] - N[1]) * 0.45, N[2] + (P[2] - N[2]) + n[2] * 1.6 * k]; } };
    pieces.push({ id: 'collar', name: 'Collar', chart: flat, grain: PI, nu: 60, nv: 8, layer: 1.2, turned: 0.42, rot: true, B: lin([c0, 0], [c1, 0]), T: lin([c0, 1], [c1, 1]), L: lin([c0, 0], [c0, 1]), R: lin([c1, 0], [c1, 1]) });
    const LR = f => ['L', 'R'].flatMap(f), ops = [
      { name: 'Face the slit and sew on the placket', machine: 'lock', seam: 'topstitch', lay: true, bring: ['placket', ...strips], parts: [{ name: 'Under placket', n: 1, w: 4, h: Math.round(pTop - pBot + 2) }], stitch: [{ e: 'front.slitL', in: 0.4 }, { e: 'front.slitR', in: 0.4 }, ...['b', 't', 'l', 'r'].map(e => ({ e: 'placket.' + e, in: 0.25 })), ...strips.map(id => ({ e: id + '.t', in: 0.3 }))], note: 'The front is slashed down the middle; a strip is sewn to each side, folded, and the top one laps over the under one. The bottom is boxed with a square of stitching.' },
      { name: 'Shoulder seams', machine: 'overlock4', seam: 'superimposed', bring: ['back'], joins: LR(s => [J(`front.sh${s}`, `back.sh${s}`, 0.3)]), note: 'Taped, so that the knit does not stretch at the shoulder.' },
      { name: 'Set in the sleeves', machine: 'overlock4', seam: 'superimposed', bring: ['capL', 'capR'], joins: LR(s => [J(`cap${s}.cap`, `front.arm${s}+back.arm${s}`, 0.3)]), note: 'Flat, before the sides are closed.' },
      { name: 'Side and underarm seams', machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`front.side${s}`, `back.side${s}`, 0.2), J(`cap${s}.underA`, `cap${s}.underB`)]), note: 'In one run from hem to wrist.' },
      { name: 'Attach the collar', machine: 'overlock4', seam: 'superimposed', bring: ['collar'], joins: [J('collar.b', 'front.neckL+back.neck+front.neckR', 1.5)], stitch: [{ e: 'collar.b', in: 0.3 }], caught: ['collar.l', 'collar.r', 'collar.t'], note: 'A small collar of the same jersey, folded double, sewn round the neckline from one side of the placket to the other.' },
      { name: 'Hem the body and the sleeves', machine: 'cover', seam: 'hem', stitch: [{ e: 'front.hem', in: 1.5, rows: 2 }, { e: 'back.hem', in: 1.5, rows: 2 }, ...LR(s => [{ e: `cap${s}.wrist`, in: 1.5, rows: 2 }])], note: 'Turned once and coverstitched, which stretches with the knit.' },
      { name: 'Buttonholes', machine: 'buttonhole', seam: 'buttonhole', holes, note: 'Four small buttonholes up the placket. The top ones are worn undone, so the neck opens into a V.' },
      { name: 'Sew on the buttons', machine: 'buttonsew', seam: 'button', bring: trims.map(t => t.id), note: 'Small pale pink buttons.' },
    ];
    return { pieces, trims, ops };
  }

  // Cuts a piece in two across, at height q. Its two sides must climb the piece with height in step (as fnq lines do). The
  // lower part keeps the piece's id; the cut edge is 'cutTop' on it and 'cutLow' on the upper part.
  function splitAcross(p, q, upId, upName) {
    const at = e => { const f = p[e], up = f(1)[1] > f(0)[1]; let lo = 0, hi = 1; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((f(m)[1] < q) === up) lo = m; else hi = m; } return (lo + hi) / 2; };
    const sL = at('L'), sR = at('R'), part = (f, a, b) => s => f(lerp(a, b, s)), cut = lin(p.L(sL), p.R(sR));
    const remap = keep => { const out = {}; for (const [k, [e, a, b]] of Object.entries(p.segs || {})) { if (e === 'B' || e === 'T') { if ((e === 'T') === keep) out[k] = [e, a, b]; continue; } const s0 = e === 'L' ? sL : sR, [lo, hi] = keep ? [s0, 1] : [0, s0], A = clamp((a - lo) / (hi - lo), 0, 1), Z = clamp((b - lo) / (hi - lo), 0, 1); if (Z - A > 1e-4) out[k] = [e, A, Z]; } return out; };
    const upper = { ...p, id: upId, name: upName, B: cut, L: part(p.L, sL, 1), R: part(p.R, sR, 1), nv: Math.max(8, Math.round(p.nv * (1 - (sL + sR) / 2))), segs: { ...remap(true), cutLow: ['B', 0, 1] } };
    const lower = { ...p, B: p.B, T: cut, L: part(p.L, 0, sL), R: part(p.R, 0, sR), nv: Math.max(8, Math.round(p.nv * (sL + sR) / 2)), segs: { ...remap(false), cutTop: ['T', 0, 1] } };
    return [upper, lower];
  }

  // A one-piece in two cloths, after the owner's photos: a high-necked black vinyl halter, laced up the front over a keyhole
  // between the cups, on a body of sheer black mesh cut high at the hips, with a band of black guipure lace round the waist
  // where the two meet, and a long panel of the mesh hanging in front and behind, the front one with lace down its middle.
  function meshlace(body, fit) {
    const y = body.y, VINYL = { cloth: 'vinyl', print: 'solid', colour: '#0e0e10' }, LACE = { cloth: 'satin', print: 'guipure', colour: '#0d0d0f' }, yW = y.under - 1.5;
    const g = cutoutsuit(body, { leg: fit.leg, open: 62, back: fit.back, thong: fit.thong }, { oval: true, ovalB: y.under + 0.6, ovalN: y.bust + 5.5 });
    const { shell } = swimChart(body), P = id => g.pieces.find(p => p.id === id);
    dropParts(g, ['zip']); g.ops = g.ops.filter(q => !/front zip/i.test(q.name));
    // the vinyl top and the mesh body: each piece cut across under the bust
    const split = {}; for (const id of ['frontL', 'frontR', 'back']) { const p = P(id), [up, lo] = splitAcross(p, yW, id + 'Top', `${p.name}, vinyl top`); up.fab = VINYL; lo.name = `${p.name}, mesh`; g.pieces.splice(g.pieces.indexOf(p), 1, lo, up); split[id] = { up, lo }; }
    const ref = s => s.split('+').flatMap(t => { const [id, seg] = t.split('.'), S = split[id]; if (!S || !seg) return [t]; const a = S.lo.segs[seg] ? [`${id}.${seg}`] : [], b = S.up.segs[seg] ? [`${S.up.id}.${seg}`] : []; return [...a, ...b]; }).join('+');
    for (const q of g.ops) {
      if (q.joins) q.joins = q.joins.map(j => J(ref(j.a.map(x => x.join('.')).join('+')), ref(j.b.map(x => x.join('.')).join('+')), j.tol));
      if (q.stitch) q.stitch = q.stitch.flatMap(st => st.e ? ref(st.e).split('+').map(e => ({ ...st, e })) : [st]);
      if (q.caught) q.caught = q.caught.flatMap(c => ref(c).split('+'));
      if (q.bring) q.bring = q.bring.flatMap(i => split[i] ? [i, split[i].up.id] : [i]);
    }
    // the lace band over the join
    const bs = (th, q) => { const Q = shell(th, q), n = outOf(Q); return [Q[0] + n[0] * 0.25, Q[1], Q[2] + n[2] * 0.25]; }, b0 = yW - 2.4, b1 = yW + 1.8;
    g.pieces.push({ id: 'laceBand', name: 'Lace band at the waist', chart: torsoChart(bs), grain: 0, nu: 120, nv: 6, layer: 1, fab: LACE, rot: true, B: lin([-PI, b0], [PI, b0]), T: lin([-PI, b1], [PI, b1]), L: lin([-PI, b0], [-PI, b1]), R: lin([PI, b0], [PI, b1]) });
    // eyelets each side of the opening above the keyhole, and a lace criss-crossed through them, its ends hanging in the keyhole
    const yN = y.bust + 5.5, qTop = y.neck - 3, ne = 6, eye = [], path = [], trims = g.trims;
    for (let i = 0; i < ne; i++) { const q = lerp(qTop, yN + 1, i / (ne - 1)); for (const sg of [1, -1]) { const Q = shell(sg * 0.1, q), n = outOf(Q), id = `eye${sg > 0 ? 'L' : 'R'}${i + 1}`; trims.push({ ...button(id, sg > 0 ? 'frontLTop' : 'frontRTop', [Q[0] + n[0] * 0.3, Q[1], Q[2] + n[2] * 0.3], n, 0.42, 'ring'), colour: '#c9ccd2' }); eye.push(id); }
    }
    // two strands, each going from side to side down the eyelets, so that they cross between every pair; their ends hang in the keyhole
    const strand = (k, d) => { const pts = []; for (let i = 0; i < ne; i++) { const q = lerp(qTop, yN + 1, i / (ne - 1)), sg = (i + k) % 2 ? 1 : -1, Q = shell(sg * 0.1, q); pts.push([Q[0], Q[1], Q[2] + d]); } const e = pts[pts.length - 1]; for (let j = 1; j <= 5; j++) pts.push([e[0] * (1 - j / 5) + (k ? 0.5 : -0.5) * j / 5, e[1] - 1.5 * j, e[2] - 0.3 * j]); return pts; };
    for (const [k, d] of [[0, 0.55], [1, 0.7]]) g.pieces.push({ id: 'lace' + (k ? 'B' : 'A'), name: 'Lace through the eyelets', ribbon: true, width: 0.35, nv: 80, small: true, fab: { cloth: 'satin', print: 'solid', colour: '#0c0c0e' }, path: strand(k, d), out: () => [0, 0, 1] });
    // the hanging panels: down from the band, in front of the thighs and behind them, to below the knee
    const yE = y.knee - fit.panel, legF = q => { const S = body.legSect(q); return S.cz + S.rz; }, legB = q => { const S = body.legSect(q); return S.cz - S.rz; };
    const zF = q => q >= y.crotch + 2 ? shell(0, q)[2] : legF(q), zB = q => q >= y.crotch + 2 ? shell(PI, q)[2] : legB(q), hang = (z, sg) => { const pts = []; let m = sg > 0 ? -1e9 : 1e9; for (let i = 0; i <= 24; i++) { const q = lerp(b0 + 0.5, yE, i / 24); m = sg > 0 ? Math.max(m, z(q)) : Math.min(m, z(q)); pts.push([0, q, m + sg * 0.7]); } return pts; };
    const pF = hang(zF, 1), pB = hang(zB, -1), wid = (w0, w1) => t => lerp(w0, w1, Math.pow(t, 0.8));
    g.pieces.push({ id: 'panelF', name: 'Front panel', ribbon: true, width: 22, widthAt: wid(fit.width + 4, fit.width), nv: 48, fab: { cloth: 'tulle', print: 'solid', colour: '#141416' }, path: pF, out: () => [0, 0, 1] },
      { id: 'panelB', name: 'Back panel', ribbon: true, width: 22, widthAt: wid(fit.width + 6, fit.width), nv: 48, fab: { cloth: 'tulle', print: 'solid', colour: '#141416' }, path: pB, out: () => [0, 0, -1] },
      { id: 'panelLace', name: 'Lace down the front panel', ribbon: true, width: 7, widthAt: t => 6 + 3 * Math.sin(PI * t) + 1.5 * Math.sin(9 * t), nv: 60, fab: LACE, path: pF.map(Q => [Q[0], Q[1], Q[2] + 0.35]), out: () => [0, 0, 1] });
    g.ops.push(
      { name: 'Join the vinyl top to the mesh', machine: 'overlock4', seam: 'superimposed', joins: ['frontL', 'frontR', 'back'].map(id => J(`${id}Top.cutLow`, `${id}.cutTop`, 0.3)), note: 'Under the bust the vinyl meets the sheer stretch mesh of the body. The seam is hidden under the lace band.' },
      { name: 'Sew on the lace band', machine: 'zigzag', seam: 'topstitch', lay: true, bring: ['laceBand'], stitch: ['b', 't', 'l', 'r'].map(e => ({ e: 'laceBand.' + e, in: 0.4, zig: true })), note: 'A band of black guipure lace, its flowers standing proud of the edges, is zigzagged on over the join so that it still stretches.' },
      { name: 'Set the eyelets and lace the front', machine: null, seam: 'button', bring: [...eye, 'laceA', 'laceB'], note: 'Small metal eyelets are pressed through each edge of the vinyl above the keyhole, and a thin black lace is criss-crossed through them and tied, its ends left to hang in the keyhole.' },
      { name: 'Sew on the hanging panels', machine: 'zigzag', seam: 'topstitch', lay: true, bring: ['panelF', 'panelB', 'panelLace'], stitch: [{ e: 'panelF.t', in: 0.5 }, { e: 'panelB.t', in: 0.5 }, { e: 'panelLace.t', in: 0.5 }], note: 'Two long straight panels of the same mesh hang from under the lace band, one in front and one behind, open at the sides. The front one has a long lace appliqué down its middle. Their edges are left raw: the mesh does not fray.' },
    );
    for (const q of g.ops) if (/Bind every edge/.test(q.name)) q.note = 'Every edge of the vinyl is bound with a narrow strip of the same cloth folded over it; the mesh edges are turned once and coverstitched.';
    return g;
  }
