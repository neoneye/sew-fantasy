  // -------- more of the 1980s: a varsity jacket

  // Varsity jacket: the track jacket's cut (raglan sleeves, a stand collar, rib at the wrists and the hem) in other stuff. The body
  // is wool, the sleeves leather right up to the neck, and the collar, cuffs and hem are a striped rib. It closes with snaps
  // instead of a zip, and the slanting pockets have leather welts and no zips. Nothing is piped.
  function varsity(body, fit) {
    const g = trackjacket(body, { ...fit, band: 21 }), SLV = { cloth: 'leather', print: 'solid', colour: '#ece2cc' }, RIB = { cloth: 'ribknit', print: 'varsitystripe', colour: fit.ribColour || '#8f1a26' }, P = id => g.pieces.find(p => p.id === id);
    const zip = P('zip'), gone = new Set(g.pieces.filter(p => /^(pipe|pzip|zip)/.test(p.id)).map(p => p.id).concat(g.trims.filter(t => /pull/.test(t.id)).map(t => t.id)));
    g.pieces = g.pieces.filter(p => !gone.has(p.id)); g.trims = g.trims.filter(t => !gone.has(t.id));
    for (const p of g.pieces) {
      if (/^(frontR[LR]|yoke[LR]|backR[LR]|slv(Top|Blue|Grey|Low)[LR]|und[FB][LR]|lip[LR])$/.test(p.id)) p.fab = SLV;
      if (/^(cuff[LR]|ribHem[LBR])$/.test(p.id)) p.fab = RIB;
      if (p.id === 'collar') { p.fab = RIB; p.rot = false; p.name = 'Rib collar'; }
      p.name = p.name.replace('Sleeve stripe, upper part', 'Top sleeve, upper part').replace('Blue band of the sleeve', 'Top sleeve, second part').replace('Dark band of the sleeve', 'Top sleeve, third part').replace('Sleeve stripe, lower part', 'Top sleeve, lower part').replace('Shoulder stripe', 'Shoulder part of the sleeve').replace('Welts of the pocket', 'Leather welts of the pocket');
    }
    // the snaps: six down the front, from the rib at the hem to the foot of the collar, on the zip's line
    const path = zip.path, i0 = 3, i1 = path.length - 12, snaps = [];
    for (let k = 0; k < 6; k++) { const Q = path[Math.round(lerp(i0, i1, k / 5))]; g.trims.push({ ...button('snap' + (k + 1), 'frontL', [Q[0], Q[1], Q[2] - 0.2], [0, 0, 1], 0.75, 'snap'), colour: '#e8e4da' }); snaps.push('snap' + (k + 1)); }
    const keep = v => Array.isArray(v) ? v.filter(i => !gone.has(i)) : v, op = n => g.ops.find(q => q.name === n);
    for (const q of g.ops) if (q.bring) q.bring = keep(q.bring);
    Object.assign(op('Piece the bands into the sleeve stripes'), { name: 'Piece the top sleeves', machine: 'lock', thread: '#d6ccb4', note: 'The top of each leather sleeve is cut in four lengths, since a hide seldom gives one long enough. They are joined with plain seams, glued open and hammered flat.' });
    Object.assign(op('Pipe the stripes and join the dark parts to them'), { name: 'Join the under sleeves to the top sleeves', machine: 'lock', thread: '#d6ccb4', note: 'Leather is sewn on a lockstitch machine with a wedge-point needle and a long stitch, under a roller or walking foot: an ordinary foot sticks to the grain side, and close needle holes would tear like a stamp.' });
    Object.assign(op('Close the sleeves over the shoulder'), { machine: 'lock', note: 'A raglan sleeve is one piece from the wrist to the neck. Here its parts on the front and the back of the body are drawn as pieces of their own, and the seams between them and the sleeve do not show.' });
    Object.assign(op('Sew the raglan seams'), { machine: 'lock', note: 'Four slanting seams from the neck to the underarm, where the leather of the sleeves meets the wool of the body. The leather lies on top, so the foot runs on it and the wool is eased in underneath.' });
    Object.assign(op('Set the zipped pockets'), { name: 'Set the welt pockets', seam: 'topstitch', note: 'A slit is cut on a slant low on each front and its edges are bound with two narrow welts of the sleeves\' leather. The bag hangs inside.' });
    Object.assign(op('Side and underarm seams'), { machine: 'lock' });
    Object.assign(op('Attach the stand collar'), { name: 'Attach the rib collar', note: 'A strip of striped rib, knitted to its width with the stripes in it, folded double along its top and sewn on round the neck from one side of the front to the other.' });
    op('Attach the cuffs').note = 'Striped rib, folded double and stretched on.';
    op('Attach the rib at the hem').note = 'Striped rib folded double, in three parts sewn together at the side seams, shorter than the hem, so it draws the jacket in. It stops at the front edges.';
    Object.assign(op('Set in the front zip'), { name: 'Face the front edges', seam: 'topstitch', bring: [], parts: [{ name: 'Front facing', n: 2, w: 8, h: 70 }], note: 'Each front edge, with the end of the rib and of the collar, is backed with a strip of the wool and topstitched. The facing gives the snaps something firm to hold in.' });
    g.ops.push({ name: 'Press on the snaps', machine: null, seam: 'button', bring: snaps, note: 'Six snap fasteners down the front. They are not sewn: a press sets the two halves of each through a punched hole, a cap and socket on the one front and a stud on the other.' });
    return g;
  }

  // Two tubes of knit round the lower legs, longer than the stretch of leg they cover, so they lie in folds that deepen towards the ankle
  function slouchTubes(body, id, name, y0, y1, fab, fat = 2.7) {
    const shell = SF.makeShell(body, { ease: 1, loose: 0, full: true }), sect = k => q => { const S = body.legSect(q); return { cx: S.cx, rx: S.rx + k, rz: S.rz + k, cz: S.cz, ease: k, sharp: 3, close: true, bell: 0 }; }, out = [];
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', A = lowerChart(body, shell, sect(0.7), sgn), Z = lowerChart(body, shell, sect(fat), sgn), M = lowerChart(body, shell, sect(1.5), sgn);
      const w = (p, q) => { const d = (q - y0) / (y1 - y0), deep = lerp(1, 0.35, smooth(0.1, 0.9, d)) * smooth(0, 0.06, d) * smooth(1, 0.94, d); const u = q - y0, f = 0.5 + 0.5 * Math.sin(1.25 * u + 0.35 * Math.sin(0.5 * u + sgn) + 2.2 * Math.sin(TAU * p + 0.7 * sgn) + 0.8 * Math.sin(2 * TAU * p + 0.3 * u)); return deep * Math.pow(f, 0.8) * (0.75 + 0.25 * Math.sin(3 * TAU * p + 0.9 * u)) + 0.12 * (1 - deep); };
      const ch = { ...M, f0: M.f0 || M.f, f: (p, q) => lerp3(A.f(p, q), Z.f(p, q), w(p, q)) };
      out.push({ id: id + s, name: `${name}, ${side}`, chart: ch, grain: 0.5, nu: 44, nv: 72, layer: 0.5, fab, B: lin([0, y0], [1, y0]), T: lin([0, y1], [1, y1]), L: lin([0, y0], [0, y1]), R: lin([1, y0], [1, y1]), segs: { inF: ['L', 0, 1], inB: ['R', 0, 1], foot: ['B', 0, 1], top: ['T', 0, 1] } }); }
    return out;
  }
  // Rings round the forearm that are not sewn to anything: sweatbands, bangles, the cuffs of fingerless gloves. bands: [from, to] in cm above the wrist.
  function wristRings(body, id, name, bands, fab, off = 0.45, sides = [1, -1]) {
    const L0 = body.armLen, out = []; bands.forEach(([a, b], i) => { for (const sgn of sides) out.push(cuffRing(body, sgn, id + (bands.length > 1 ? i + 1 : ''), name, L0 - b, L0 - a, t => body.armR(clamp(t, 0, L0)) + off, { fab, nv: Math.max(3, Math.round((b - a) * 2)), small: true })); }); return out;
  }
  const ringOp = (name, rings, machine, note) => ({ name, machine, seam: machine ? 'superimposed' : 'button', lay: true, selfEdged: true, bring: rings.map(p => p.id), joins: rings.map(p => J(p.id + '.l', p.id + '.r', 0.3)), note });
  // A bum bag: a belt of webbing round the waist and a rounded pouch on it in front, standing out from the body
  function bumBag(body, yC, fab, ease = 1.2) {
    const sh = SF.makeShell(body, { ease, loose: 0 }), W = 0.36, Hh = 5.2, pouch = (u, v) => { const th = u * W, q = yC - 0.6 + v * Hh, P = sh(th, q), n = outOf(P), k = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.5) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), 2.6)), 0.5), d = 0.5 + 5.2 * k * (1 - 0.25 * v); return [P[0] + n[0] * d, q - 1.2 * k * (1 - v) * 0.5, P[2] + d * (0.55 + 0.45 * n[2])]; };
    const b0 = yC - 1.6, b1 = yC + 1.6;
    return [{ id: 'bagBelt', name: 'Belt of the bum bag', chart: torsoChart(sh), grain: PI, nu: 60, nv: 3, layer: 1.2, rot: true, fab: { ...fab, colour: '#1c1c22' }, B: lin([0, b0], [TAU, b0]), T: lin([0, b1], [TAU, b1]), L: lin([0, b0], [0, b1]), R: lin([TAU, b0], [TAU, b1]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } },
      { id: 'bagPouch', name: 'Pouch of the bum bag', chart: { orient: 1, f: pouch }, grain: 0, nu: 40, nv: 24, layer: 1.4, small: true, fab, B: lin([-1, -1], [1, -1]), T: lin([-1, 1], [1, 1]), L: lin([-1, -1], [-1, 1]), R: lin([1, -1], [1, 1]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } }];
  }
  const bagOp = () => ({ name: 'Make the bum bag', machine: 'lock', seam: 'topstitch', lay: true, selfEdged: true, bring: ['bagBelt', 'bagPouch'], joins: [J('bagBelt.endA', 'bagBelt.endB', 0.3)], parts: [{ name: 'Back of the pouch', n: 1, w: 26, h: 14 }, { name: 'Zip, 20 cm', n: 1, w: 3, h: 20 }, { name: 'Side-release buckle', n: 1, w: 4, h: 6 }], note: 'A pouch of coated nylon with a zip across its top, sewn to a belt of webbing that closes with a plastic buckle at the back. It is worn in front, over everything else.' });

  // Aerobics set: a high-cut tank leotard worn over shiny footed tights, a narrow elastic belt, and knitted leg warmers pushed
  // down round the ankles. Three garments and a belt in one; each keeps its own pieces and its own steps.
  function aerobics(body, fit) {
    const y = body.y, TIGHTS = { cloth: 'spandex', print: 'solid', colour: '#2a8fd6' }, WARM = { cloth: 'ribknit', print: 'solid', colour: '#f2d21f' }, BELT = { cloth: 'shinyribbon', print: 'solid', colour: '#f2d21f' };
    const top = swimsuit(body, { leg: fit.leg, neck: fit.neck, back: fit.back, zip: 0 }), low = hosiery(body, { rise: 1 }, { tights: true });
    for (const p of low.pieces) { p.fab = TIGHTS; p.name = p.id === 'band' ? 'Waist elastic of the tights' : 'Tights: ' + p.name.toLowerCase(); }
    for (const p of top.pieces) { p.layer = (p.layer || 0) + 0.3; }   /* the leotard lies over the tights */
    for (const q of low.ops) q.name = q.name + ' (tights)';
    const pieces = [...low.pieces, ...top.pieces], ops = [...low.ops, ...top.ops];
    // the belt: a strip of shiny elastic round the waist, over the leotard
    { const bs = SF.makeShell(body, { ease: 0.5, loose: 0 }), b0 = y.waist - 1.3, b1 = y.waist + 1.3;
      pieces.push({ id: 'sash', name: 'Elastic belt', chart: torsoChart(bs), grain: PI, nu: 60, nv: 3, layer: 1.1, rot: true, fab: BELT, B: lin([0, b0], [TAU, b0]), T: lin([0, b1], [TAU, b1]), L: lin([0, b0], [0, b1]), R: lin([TAU, b0], [TAU, b1]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } });
      ops.push({ name: 'Make the belt', machine: 'zigzag', seam: 'elastic', lay: true, bring: ['sash'], joins: [J('sash.endA', 'sash.endB', 0.3)], selfEdged: true, note: 'A length of wide shiny elastic, cut a little shorter than the waist and joined into a ring with a zigzag. Its edges are woven and need no finish. It is worn over the leotard, not sewn to it.' }); }
    pieces.push(...slouchTubes(body, 'warmer', 'Leg warmer', y.ankle + 0.6, Math.min(y.knee - 4, y.ankle + 0.6 + fit.warmer), WARM));
    const wb = wristRings(body, 'wrist', 'Wrist sweatband', [[1, 7]], { cloth: 'terry', print: 'solid', colour: '#f2d21f' }, 0.7); pieces.push(...wb);
    ops.push(ringOp('Make the wrist sweatbands', wb, 'overlock4', 'A tube of stretch terry with elastic thread knitted in, folded double and closed into a ring. It is pulled on over the hand.'));
    ops.push({ name: 'Close the leg warmers', machine: 'overlock4', seam: 'superimposed', bring: ['warmerL', 'warmerR'], joins: ['L', 'R'].map(s => J(`warmer${s}.inF`, `warmer${s}.inB`, 0.3)), selfEdged: true, note: 'Each leg warmer is a straight length of rib, footless, closed into a tube with one stretchy seam; bought ones are knitted as tubes with no seam at all. Its two ends are the knitting\'s own edges. It is cut half as long again as the calf it covers and pushed down, so it lies in folds round the ankle.' });
    return { pieces, trims: [], ops, legs: low.legs };
  }

  // Prom dress in shot taffeta: a close bodice to a dropped waist, a wide round neck, sleeves puffed out to the elbow, a puffball
  // skirt (a full skirt whose hem is gathered in again and turned up inside, so it stands out like a bubble), and a big bow in front.
  function promdress(body, fit, o = {}) {   // o.gown (the bridesmaid's): a full skirt that falls to its hem instead of a puffball, a sash, and the bow behind
    const y = body.y, H = PI / 2, yW = y.waist - fit.drop, pieces = [], push = legPush(body);
    const B = softBlock(body, { ease: 0.7, yHem: yW, neck: 6.5, neckB: 3.5, nk: 4.2, legs: true });
    pieces.push(B.cell('bodF', 'Bodice front', { nu: 64, names: { b: 'waist' } }));
    for (const s of ['L', 'R']) { const u = s === 'L' ? [0, 0.5] : [0.5, 1], n = s === 'L' ? { r: 'cb' } : { l: 'cb' }; pieces.push(B.cell('bodB' + s, `Bodice back, ${s === 'L' ? 'left' : 'right'}`, { back: true, u0: u[0], u1: u[1], nu: 34, names: { ...n, b: 'waist' } })); }
    const tC = 24, tE = 26.6;
    for (const sgn of [1, -1]) { const sl = fullSleeve(body, B.sleeve(sgn, tC, 0.2), sgn, { wide: 1.9, puff: fit.puff, t1: tC, name: `Puff sleeve, ${sgn > 0 ? 'left' : 'right'}` }); pieces.push({ ...sl, liner: undefined }, cuffRing(body, sgn, 'cuff', 'Sleeve band', tC - 0.3, tE, t => body.armR(clamp(t, 0, body.armLen)) + 0.7, { on: { f: sl.chart.f, t: tC } })); }
    // the skirt: it leaves the dropped waist in gathers, swells, and is drawn in again at the hem
    const hang = SF.makeShell(body, { ease: 0.9, loose: 1, hangTop: yW, full: true }), L = fit.length, out = fit.full;
    const sk = (th, s) => { const d = L * s, P = hang(th, yW - d), n = outOf(P), bell = o.gown ? Math.pow(s, 0.62) * (1 + 0.25 * s) : Math.pow(Math.sin(PI * Math.pow(s, 0.72)), 0.8), g = 0.5 + 0.5 * Math.sin(26 * th + 1.4 * Math.sin(4 * th) + 0.5 * Math.sin(7 * s)), g2 = Math.sin(47 * th + 2 * Math.sin(3 * th)), r = 0.15 + out * bell * (0.82 + 0.18 * g) + (0.5 * g + 0.2 * g2) * (smooth(0, 0.05, s) * smooth(0.4, 0.05, s) + (o.gown ? 1.6 * smooth(0.3, 1, s) : smooth(0.75, 0.97, s) * smooth(1, 0.97, s))) + (o.gown ? 0 : 0.35 * smooth(0.9, 1, s)); return [P[0] + n[0] * r, yW - d, P[2] + n[2] * r]; };
    const S2 = roundSkirt(pieces, 'skirt', 'Puffball skirt', sk, { parts: 2, nu: 150, nv: 44, full: 1.9, w: Math.round(L * 1.25 + out), push });
    // the bow, in front at the dropped waist: its ends hang down over the skirt
    const bz = o.gown ? -1 : 1, sK = o.gown ? 0.03 : 0.1, K0 = sk(o.gown ? PI : 0, sK), kn = [0, K0[1], K0[2] + 0.8 * bz], over = Q => { const th = Math.atan2(Q[0], Q[2]), S = Q[1] < yW ? sk(th, clamp((yW - Q[1]) / L, 0, 1)) : B.shell(th, Q[1]), r = Math.hypot(Q[0], Q[2]), r0 = Math.hypot(S[0], S[2]) + 0.6; return r >= r0 ? Q : [Q[0] * r0 / r, Q[1], Q[2] * r0 / r]; };
    const bow = [], LP = 11.5, TL = Math.min(21, L * (1 - sK) - 3);
    for (const [sgn, s, sn] of [[1, 'L', 'left'], [-1, 'R', 'right']]) {
      /* a loop: a band standing on its edge, out to the side in front and back again behind, wide at its far end and pinched at the knot */
      const lp = []; for (let i = 0; i <= 24; i++) { const a = TAU * i / 24, d = 0.5 * (1 - Math.cos(a)); lp.push([kn[0] + sgn * (0.6 + LP * d), kn[1] + 2.4 * d, kn[2] + bz * (0.5 + 1.7 * Math.sin(a) - 1.6 * d)]); }
      bow.push({ id: 'bowLoop' + s, name: `Bow, ${sn} loop`, ribbon: true, width: 9, widthAt: v => lerp(3.2, 10.5, Math.pow(Math.sin(PI * v), 0.55)), nv: 40, small: true, push: over, out: P => [sgn * 0.25, 0, bz], path: lp });
      const tl = []; for (let i = 0; i <= 16; i++) { const t = i / 16; tl.push([kn[0] + sgn * (0.4 + (sgn > 0 ? 6.5 : 5) * Math.pow(t, 0.8)), kn[1] - TL * (sgn > 0 ? 1 : 0.86) * t, kn[2] + bz * (0.3 + 0.5 * Math.sin(5 * t))]); }
      bow.push({ id: 'bowEnd' + s, name: `Bow, ${sn} end`, ribbon: true, width: 6, widthAt: v => lerp(3, 7.5, smooth(0, 0.7, v)), nv: 30, small: true, push: over, out: () => [0, 0, bz], path: tl });
    }
    bow.push({ id: 'bowKnot', name: 'Bow, knot', ribbon: true, width: 3.6, nv: 8, small: true, out: () => [0, 0, bz], path: [-2.3, -1.2, 0, 1.2, 2.3].map(d => [kn[0], kn[1] + d, kn[2] + bz * (2.5 - 0.22 * d * d)]) });
    pieces.push(...bow);
    if (o.gown) { const ss = SF.makeShell(body, { ease: 1.3, loose: 0 }), b0 = yW - 0.5, b1 = yW + 6; pieces.push({ id: 'sash', name: 'Sash', chart: torsoChart(ss), grain: PI, nu: 60, nv: 5, layer: 1.1, rot: true, fab: o.sash, B: lin([0, b0], [TAU, b0]), T: lin([0, b1], [TAU, b1]), L: lin([0, b0], [0, b1]), R: lin([TAU, b0], [TAU, b1]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], endA: ['L', 0, 1], endB: ['R', 0, 1] } }); for (const p of bow) p.fab = o.sash; }
    const zp = []; for (let i = 0; i <= 24; i++) { const q = lerp(yW + 0.2, B.ring.at(PI) + 0.2, i / 24), P = B.shell(PI, q); zp.push([0, q, P[2] - 0.35]); } pieces.push({ id: 'zip', name: 'Back zip', kind: 'zip', hidden: true, ribbon: true, width: 1, nv: 50, path: zp, out: () => [0, 0, -1] });
    const ops = [
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['bodF', 'bodBL', 'bodBR'], joins: LRs(s => [J(`bodF.sh${s}`, `bodB${s}.sh${s}`, 0.3)]), note: 'Taffeta frays and shows every needle hole, so it is sewn once, with a fine needle, and the seams are neatened at once.' },
      { name: 'Gather the sleeves into the armholes', machine: 'lock', seam: 'elastic', bring: ['capL', 'capR'], joins: LRs(s => [J(`cap${s}.cap`, edgesOf(pieces, 'arm' + s, ['bodF', 'bodB' + s]), 1)]), parts: [{ name: 'Sleeve head of stiff net', n: 2, w: 30, h: 12 }], note: 'The sleeve is cut nearly twice as wide as the arm and its head is gathered over the shoulder. A ruffle of stiff net sewn inside the head holds the puff up.' },
      { name: 'Side and underarm seams', machine: 'lock', seam: 'superimposed', joins: LRs(s => [J(`bodF.side${s}`, `bodB${s}.side${s}`, 0.3), J(`cap${s}.underA`, `cap${s}.underB`)]), note: 'From the dropped waist up the side and down the sleeve in one run.' },
      { name: 'Gather the sleeves into their bands', machine: 'lock', seam: 'elastic', bring: ['cuffL', 'cuffR'], joins: LRs(s => [J(`cuff${s}.l`, `cuff${s}.r`, 0.2), J(`cuff${s}.t`, `cap${s}.wrist`, 1)]), caught: ['cuffL.b', 'cuffR.b'], note: 'A narrow band above the elbow, folded double, with the gathered sleeve end shut inside it.' },
      { name: 'Face the neckline', machine: 'lock', seam: 'superimposed', lay: true, parts: [{ name: 'Neck facing', n: 1, w: 46, h: 30, shaped: true }], stitch: [{ e: 'bodF.neck', in: 0.3 }, { e: 'bodBL.neck', in: 0.3 }, { e: 'bodBR.neck', in: 0.3 }], note: 'The wide neck is finished with a shaped facing, understitched so that it stays inside.' },
      { name: 'Join the skirt', machine: 'lock', seam: 'superimposed', bring: S2, joins: [ringJoins(S2)[1]], note: 'Two straight lengths of taffeta, nearly twice as long as the waist seam; the left side seam is sewn and the right left for now.' },
      { name: 'Gather the skirt on to the bodice', machine: 'lock', seam: 'elastic', joins: [J('bodF.waist', `${S2[0]}.top`, 1), J('bodBL.waist+bodBR.waist', `${S2[1]}.top`, 1), ringJoins(S2)[0]], note: 'Two rows of long stitches are drawn up until the skirt fits the dropped waist, which sits on the hips.' },
      o.gown ? { name: 'Hem the skirt', machine: 'lock', seam: 'hem', stitch: S2.map(i => ({ e: i + '.hem', in: 1 })), parts: [{ name: 'Net petticoat, in three tiers', n: 1, w: 140, h: Math.round(L * 0.9) }], note: 'A narrow machine hem. Under the skirt goes a petticoat of stiff net in three gathered tiers, which holds it out.' } : { name: 'Draw in the hem over the lining', machine: 'lock', seam: 'elastic', parts: [{ name: 'Skirt lining, shorter and narrower than the skirt', n: 2, w: 70, h: Math.round(L * 0.8), cloth: 'lining' }, { name: 'Net underskirt', n: 2, w: 140, h: Math.round(L * 0.7) }], stitch: S2.map(i => ({ e: i + '.hem', in: 0.5 })), note: 'What makes a puffball: the hem of the skirt is gathered again and sewn to the hem of a lining that is shorter and narrower. The taffeta, longer than the lining, has nowhere to go but out, and a layer of net between the two keeps it there.' },
      { name: 'Set the back zip', machine: 'lock', seam: 'zip', bring: ['zip'], stitch: [...LRs(s => [{ e: `bodB${s}.cb`, in: 0.35 }])], note: 'A concealed zip down the centre back of the bodice, from the neck to the dropped waist seam on the hips, which is low enough to step into the dress.' },
      { name: 'Make the bow and sew it on', machine: 'lock', seam: 'topstitch', lay: true, bring: bow.map(p => p.id), note: 'A wide strip of the taffeta, sewn into a tube, turned and pressed, is tied in a big bow and tacked to the skirt in front, a little under the waist seam. Its ends are cut on a slant.' },
      ...(o.gown ? [{ name: 'Sew on the sash', machine: 'lock', seam: 'topstitch', lay: true, bring: ['sash'], joins: [J('sash.endA', 'sash.endB', 0.3)], selfEdged: true, note: 'A wide band of satin, folded double and pressed, goes round the waist over the seam and closes at the back under the bow.' }] : []),
    ];
    return { pieces, trims: [], ops };
  }

  // Shell suit: the windbreaker and the gathered trousers as one outfit in thin crisp nylon, in three loud colours: the body and
  // legs in one, the yoke across the chest, back and sleeves in a second, the upper part of the sleeves and the chest in a third.
  function shellsuit(body, fit) {
    const A = { print: 'solid', colour: '#16b8b0' }, C = { print: 'solid', colour: '#ff3d94' };
    const top = plumwindbreaker(body, { length: fit.length, ease: fit.ease, point: 10, rise: 2.5, band: 7, hood: 18, sleeve: fit.sleeve }), low = trousers(body, { length: 97, hem: fit.hem, rise: 0, ease: 2.8 }, { knit: true, long: true, high: true, wide: 'balloon', tie: true });
    for (const p of top.pieces) { if (/^yoke/.test(p.id)) p.fab = A; else if (/^(frontR[LR]|backR[LR])$/.test(p.id)) p.fab = C; else if (/^pocketW/.test(p.id)) p.fab = C; }
    const ids = new Set([...low.pieces.map(p => p.id), ...(low.trims || []).map(t => t.id)]), nm = id => ids.has(id) && id !== 'band' /* the waistband is known by its name */ ? 'leg' + id[0].toUpperCase() + id.slice(1) : id;
    const ren = v => typeof v === 'string' ? v.split('+').map(t => { const [id, ...r] = t.split('.'); return [nm(id), ...r].join('.'); }).join('+') : Array.isArray(v) ? v.map(ren) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === 'name' || k === 'note' || k === 'machine' || k === 'seam' || typeof x === 'function' ? x : ren(x)])) : v;
    low.ops = low.ops.map(ren); for (const t of low.trims || []) { if (t.host) t.host = nm(t.host); t.id = nm(t.id); }
    for (const p of low.pieces) { p.id = nm(p.id); p.name = 'Trouser ' + p.name.toLowerCase(); }
    for (const q of low.ops) q.name = q.name + ' (trousers)';
    return { pieces: [...low.pieces, ...top.pieces], trims: [...(low.trims || []), ...top.trims], ops: [...top.ops, ...low.ops], legs: low.legs };
  }

  // Two garments worn together as one outfit, where none of their pieces share a name: the under one's pieces take the cloth
  // `fab` and its steps are marked with `word`.
  function wornOver(over, under, fab, word) {
    for (const p of under.pieces) { if (fab && !p.fab) p.fab = fab; p.name = word[0].toUpperCase() + word.slice(1) + ': ' + p.name.toLowerCase(); }
    for (const q of under.ops) q.name = `${q.name} (${word})`;
    return { pieces: [...under.pieces, ...over.pieces], trims: [...(under.trims || []), ...(over.trims || [])], ops: [...under.ops, ...over.ops], legs: under.legs };
  }
  // Ra-ra skirt: a short skirt of two gathered frills from a band on the hips, as cheerleaders wore, over footless leggings to the calf.
  function rara(body, fit) {
    const sk = skirt(body, { length: fit.length, flare: fit.flare, rise: fit.rise }, { tiers: 2, band: 6, shirred: true, waves: 15 });
    for (const p of sk.pieces) p.layer = (p.layer || 0) + 0.4;
    const g = wornOver(sk, trousers(body, { length: fit.legs, rise: 1, ease: 0.4 }, { knit: true, high: true, close: true, long: true }), { cloth: 'jersey', print: 'solid', colour: '#17171c' }, 'leggings');
    const cols = ['#ff3d94', '#16b8b0', '#ffd028', '#17171c', '#ff3d94', '#c8f51e'], bg = cols.flatMap((c, i) => wristRings(body, 'bangle' + (i + 1), 'Rubber bangle', [[1.2 + 1.15 * i, 2.1 + 1.15 * i]], { cloth: 'latex', print: 'solid', colour: c }, 1 + 0.25 * (i % 2), [1])); g.pieces.push(...bg);
    g.ops.push({ name: 'Put on the bangles', machine: null, seam: 'button', lay: true, selfEdged: true, bring: bg.map(p => p.id), caught: bg.flatMap(p => [p.id + '.l', p.id + '.r']), note: 'Six thin rubber bangles on the left wrist. They are moulded rings, bought, not sewn.' });
    return g;
  }

  // Leotard over cycling shorts: a zebra leotard cut high on the hip, worn over close black shorts to the thigh, with white socks
  // pushed down round the ankles and a neon bum bag.
  function leotardshorts(body, fit) {
    const y = body.y, top = swimsuit(body, { leg: fit.leg, neck: fit.neck, back: fit.back, zip: 0 });
    for (const p of top.pieces) p.layer = (p.layer || 0) + 0.3;
    const g = wornOver(top, trousers(body, { length: fit.shorts, rise: 1, ease: 0.4 }, { knit: true, high: true, close: true }), { cloth: 'spandex', print: 'solid', colour: '#15151a' }, 'shorts');
    const socks = slouchTubes(body, 'sock', 'Slouch sock', y.ankle - 1, y.ankle + 15, { cloth: 'ribknit', print: 'solid', colour: '#f3f1ea' }, 2.2); g.pieces.push(...socks);
    g.ops.push({ name: 'Close the slouch socks', machine: 'overlock4', seam: 'superimposed', bring: socks.map(p => p.id), joins: ['L', 'R'].map(s => J(`sock${s}.inF`, `sock${s}.inB`, 0.3)), selfEdged: true, note: 'Thick ribbed socks, knitted as tubes much longer than the calf and pushed down round the ankle. Only the leg of each is drafted here; the foot is the figure\'s own.' });
    g.pieces.push(...bumBag(body, y.waist - 1, { cloth: 'nylontaffeta', print: 'solid', colour: '#c8f51e' })); g.ops.push(bagOp());
    g.legs = undefined;
    return g;
  }
  // Jeans with a zip up the outside of each ankle: so narrow at the hem that the foot only goes through with the zip open
  function zipjeans(body, fit) {
    const g = trousers(body, fit, { denim: true, long: true, high: true }), zips = [], ZL = 14;
    for (const [sgn, s] of [[1, 'L'], [-1, 'R']]) { const f = g.pieces.find(p => p.id === 'front' + s), q0 = g.legs.hem + 0.5, path = []; for (let i = 0; i <= 14; i++) { const P = f.chart.f(0.5, q0 + ZL * i / 14); path.push([P[0] + sgn * 0.25, P[1], P[2]]); }
      g.pieces.push({ id: 'ankleZip' + s, name: `Ankle zip, ${sgn > 0 ? 'left' : 'right'}`, kind: 'zip', ribbon: true, width: 1.3, nv: 28, small: true, path, out: () => [sgn, 0, 0], fab: { print: 'solid', colour: '#c9a24a' } }); zips.push('ankleZip' + s); }
    g.ops.push({ name: 'Set the ankle zips', machine: 'lock', seam: 'topstitch', lay: true, bring: zips, parts: [{ name: 'Zip guard', n: 2, w: 5, h: 16 }], note: 'The outside seam of each leg is left open for the last 14 cm and a brass zip is set into it, teeth showing, with a strip of denim behind it to keep them off the skin. With the zip shut the hem is too narrow for the foot.' });
    return g;
  }
  // the prom dress with fingerless lace gloves, and the ra-ra outfit with rubber bangles
  function promgloves(body, fit) { const g = promdress(body, fit), gl = wristRings(body, 'glove', 'Fingerless lace glove', [[0, 13]], { cloth: 'tulle', print: 'lace', colour: '#16161a' }, 0.3); g.pieces.push(...gl); g.ops.push(ringOp('Close the lace gloves', gl, 'overlock4', 'A tube of stretch lace from the knuckles to the middle of the forearm, closed with one narrow seam; the scalloped edges of the lace are its hems. Only the part above the wrist is drafted here: the hand is the figure\'s own.')); return g; }

  // A shirt worn with a narrow tie printed as a piano keyboard. The tie is made, not drafted on the body: a blade that widens
  // to its point, and a knot under the collar.
  function pianotie(body, fit) {
    const g = shirt(body, fit), y = body.y, sh = SF.makeShell(body, { ease: fit.ease + 0.5, loose: 0 }), TIE = { cloth: 'satin', print: 'pianokeys', colour: '#f6f4ee' }, q0 = y.neck - 1.2, q1 = y.waist - 5, at = (q, d) => { const P = sh(0, q); return [0, q, P[2] + d]; };
    const path = []; for (let i = 0; i <= 30; i++) { const t = i / 30; path.push(at(lerp(q0 - 1.5, q1, t), 0.9 + 0.5 * Math.sin(PI * t))); }
    g.pieces.push({ id: 'tieBlade', name: 'Tie', ribbon: true, width: 7, widthAt: v => v > 0.93 ? lerp(7.2, 0.3, (v - 0.93) / 0.07) : lerp(3.2, 7.2, Math.pow(v / 0.93, 0.8)), nv: 60, small: true, fab: TIE, out: () => [0, 0, 1], path });
    g.pieces.push({ id: 'tieKnot', name: 'Knot of the tie', ribbon: true, width: 4, widthAt: v => lerp(4.4, 3, v), nv: 8, small: true, fab: { ...TIE, print: 'solid' }, out: () => [0, 0, 1], path: [0, 1, 2, 3].map(i => at(q0 + 0.9 - i, 1.7 + 0.3 * Math.sin(PI * i / 3))) });
    g.ops.push({ name: 'Make the tie', machine: 'lock', seam: 'superimposed', lay: true, selfEdged: true, bring: ['tieBlade', 'tieKnot'], parts: [{ name: 'Neck band of the tie', n: 1, w: 4, h: 60 }, { name: 'Interlining of the tie', n: 1, w: 7, h: 50 }], note: 'The keyboard is printed on satin along the length of the tie, so the keys run across it. The blade is cut on the straight grain to keep them square, folded round a wool interlining and slip-stitched up the back by hand. It is narrow and square-ended, as ties were then, here with the end cut to a point.' });
    return g;
  }

  // The linen suit as it was worn: the jacket's sleeves pushed up the forearm, where they sit in folds, and a jumper tied round
  // the shoulders: its body hangs down the back and its sleeves come forward over the shoulders and are knotted on the chest.
  function miamisuit(body, fit) {
    const UP = 16, g = loungesuit(body, { ...fit, sleeve: fit.sleeve - UP }, { buttons: 2, button: '#e6dfcf' }), y = body.y, L0 = body.armLen, t1 = fit.sleeve - UP;
    for (const p of g.pieces) { const m = /^(cap|under)([LR])$/.exec(p.id); if (!m) continue; const sgn = m[2] === 'L' ? 1 : -1, c = p.chart, f = (a, t) => { const P = c.f(a, t), d = t1 - t; if (d > 13 || d < -1) return P; const w = smooth(13, 9, d) * smooth(-0.5, 1.2, d), r = w * (0.35 + 1.05 * Math.pow(0.5 + 0.5 * Math.sin(1.5 * d + 0.9 * Math.sin(a + sgn)), 1.4)), n = norm(sub(P, body.armPoint(sgn, a, clamp(t, 0, L0), 0))); return [P[0] + n[0] * r, P[1] + n[1] * r, P[2] + n[2] * r]; }; p.chart = { ...c, f, f0: c.f0 || c.f }; }
    for (const q of g.ops) if (/sleeve/i.test(q.name) && /hem|cuff/i.test(q.name)) q.note = (q.note || '') + ' The sleeves are cut to the wrist as on any jacket; here they are worn pushed up the forearm.';
    const KNIT = { cloth: 'fineknit', print: 'solid', colour: '#f4a7c0' }, sh = SF.makeShell(body, { ease: 2.2, loose: 0, soft: true }), on = (th, q, d) => { const P = sh(th, q), n = outOf(P); return [P[0] + n[0] * d, q + 0.25 * d, P[2] + n[2] * d]; }, yS = y.shoulder, yK = y.bust + 5, cr = (A, B, C, D, t) => A.map((_, i) => 0.5 * (2 * B[i] + (C[i] - A[i]) * t + (2 * A[i] - 5 * B[i] + 4 * C[i] - D[i]) * t * t + (3 * B[i] - A[i] - 3 * C[i] + D[i]) * t * t * t));
    const kn = on(0, yK, 3.4), tied = [];
    for (const [sgn, s, sn] of [[1, 'L', 'left'], [-1, 'R', 'right']]) {
      const K = [[2.55, yS - 9, 2.3], [2.25, yS - 3, 2.5], [PI / 2, yS + 1.2, 2.6], [1.0, yS - 0.5, 3], [0.55, yS - 6, 3.2], [0.22, yK + 5, 3.3], [0.05, yK + 0.6, 3.4]], pts = K.map(([th, q, d]) => on(sgn * th, q, d)), path = [];
      for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 8; j++) path.push(cr(pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)], j / 8)); path.push(pts[pts.length - 1]);
      g.pieces.push({ id: 'tiedSleeve' + s, name: `Sleeve of the tied jumper, ${sn}`, ribbon: true, width: 9, widthAt: v => lerp(8.5, 6.5, smooth(0.2, 1, v)), nv: 60, small: true, fab: KNIT, out: P => { const h = Math.hypot(P[0], P[2]) || 1, w = 0.9 * smooth(yS - 1.2, yS + 1.4, P[1]); return [P[0] / h * (1 - w), w, P[2] / h * (1 - w)]; } /* over the shoulder the cloth lies flat on top of it */, path }); tied.push('tiedSleeve' + s);
      const end = []; for (let i = 0; i <= 10; i++) { const t = i / 10, Q = on(sgn * (0.06 + 0.2 * t), yK - 1 - 11 * t, 3.3); end.push(Q); }
      g.pieces.push({ id: 'tiedEnd' + s, name: `Cuff end of the tied jumper, ${sn}`, ribbon: true, width: 6.5, widthAt: v => lerp(5, 7, v), nv: 20, small: true, fab: KNIT, out: P => [P[0], 0, P[2]], path: end }); tied.push('tiedEnd' + s);
    }
    g.pieces.push({ id: 'tiedKnot', name: 'Knot of the tied jumper', ribbon: true, width: 5.5, nv: 8, small: true, fab: KNIT, out: () => [0, 0, 1], path: [-2.2, -1, 0, 1, 2.2].map(d => [kn[0], kn[1] + d, kn[2] + 1.6 - 0.2 * d * d]) }); tied.push('tiedKnot');
    const a0 = PI - 0.95, a1 = PI + 0.95, b0 = yS - 21, b1 = yS - 2.5, bk = SF.makeShell(body, { ease: 3.6, loose: 0, soft: true });
    g.pieces.push({ id: 'tiedBody', name: 'Body of the tied jumper', chart: torsoChart(bk), grain: PI, nu: 40, nv: 20, layer: 1.6, fab: KNIT, B: lin([a0, b0], [a1, b0]), T: lin([a0, b1], [a1, b1]), L: lin([a0, b0], [a0, b1]), R: lin([a1, b0], [a1, b1]), segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } }); tied.push('tiedBody');
    g.ops.push({ name: 'Tie the jumper round the shoulders', machine: null, seam: 'button', lay: true, selfEdged: true, bring: tied, caught: ['tiedBody.b', 'tiedBody.t', 'tiedBody.l', 'tiedBody.r'], note: 'A fine-knit jumper, bought, not made here: it is laid over the back with its body folded in half, and its sleeves are brought forward over the shoulders and tied in one loose knot on the chest. Only the parts that show are drawn.' });
    return g;
  }
