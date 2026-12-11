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
    // the leg warmers: tubes of rib, longer than the stretch of leg they cover, so they lie in folds that deepen towards the ankle
    const shell = SF.makeShell(body, { ease: 1, loose: 0, full: true }), y0 = y.ankle + 0.6, y1 = Math.min(y.knee - 4, y0 + fit.warmer), sect = k => q => { const S = body.legSect(q); return { cx: S.cx, rx: S.rx + k, rz: S.rz + k, cz: S.cz, ease: k, sharp: 3, close: true, bell: 0 }; };
    for (const sgn of [1, -1]) { const s = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', A = lowerChart(body, shell, sect(0.7), sgn), Z = lowerChart(body, shell, sect(2.7), sgn), M = lowerChart(body, shell, sect(1.5), sgn);
      const w = (p, q) => { const d = (q - y0) / (y1 - y0), deep = lerp(1, 0.35, smooth(0.1, 0.9, d)) * smooth(0, 0.06, d) * smooth(1, 0.94, d); const u = q - y0, f = 0.5 + 0.5 * Math.sin(1.25 * u + 0.35 * Math.sin(0.5 * u + sgn) + 2.2 * Math.sin(TAU * p + 0.7 * sgn) + 0.8 * Math.sin(2 * TAU * p + 0.3 * u)); return deep * Math.pow(f, 0.8) * (0.75 + 0.25 * Math.sin(3 * TAU * p + 0.9 * u)) + 0.12 * (1 - deep); };
      const ch = { ...M, f0: M.f0 || M.f, f: (p, q) => lerp3(A.f(p, q), Z.f(p, q), w(p, q)) };
      pieces.push({ id: 'warmer' + s, name: `Leg warmer, ${side}`, chart: ch, grain: 0.5, nu: 44, nv: 72, layer: 0.5, fab: WARM, B: lin([0, y0], [1, y0]), T: lin([0, y1], [1, y1]), L: lin([0, y0], [0, y1]), R: lin([1, y0], [1, y1]), segs: { inF: ['L', 0, 1], inB: ['R', 0, 1], foot: ['B', 0, 1], top: ['T', 0, 1] } }); }
    ops.push({ name: 'Close the leg warmers', machine: 'overlock4', seam: 'superimposed', bring: ['warmerL', 'warmerR'], joins: ['L', 'R'].map(s => J(`warmer${s}.inF`, `warmer${s}.inB`, 0.3)), selfEdged: true, note: 'Each leg warmer is a straight length of rib, footless, closed into a tube with one stretchy seam; bought ones are knitted as tubes with no seam at all. Its two ends are the knitting\'s own edges. It is cut half as long again as the calf it covers and pushed down, so it lies in folds round the ankle.' });
    return { pieces, trims: [], ops, legs: low.legs };
  }

  // Prom dress in shot taffeta: a close bodice to a dropped waist, a wide round neck, sleeves puffed out to the elbow, a puffball
  // skirt (a full skirt whose hem is gathered in again and turned up inside, so it stands out like a bubble), and a big bow in front.
  function promdress(body, fit) {
    const y = body.y, H = PI / 2, yW = y.waist - fit.drop, pieces = [], push = legPush(body);
    const B = softBlock(body, { ease: 0.7, yHem: yW, neck: 6.5, neckB: 3.5, nk: 4.2, legs: true });
    pieces.push(B.cell('bodF', 'Bodice front', { nu: 64, names: { b: 'waist' } }));
    for (const s of ['L', 'R']) { const u = s === 'L' ? [0, 0.5] : [0.5, 1], n = s === 'L' ? { r: 'cb' } : { l: 'cb' }; pieces.push(B.cell('bodB' + s, `Bodice back, ${s === 'L' ? 'left' : 'right'}`, { back: true, u0: u[0], u1: u[1], nu: 34, names: { ...n, b: 'waist' } })); }
    const tC = 24, tE = 26.6;
    for (const sgn of [1, -1]) { const sl = fullSleeve(body, B.sleeve(sgn, tC, 0.2), sgn, { wide: 1.9, puff: fit.puff, t1: tC, name: `Puff sleeve, ${sgn > 0 ? 'left' : 'right'}` }); pieces.push({ ...sl, liner: undefined }, cuffRing(body, sgn, 'cuff', 'Sleeve band', tC - 0.3, tE, t => body.armR(clamp(t, 0, body.armLen)) + 0.7, { on: { f: sl.chart.f, t: tC } })); }
    // the skirt: it leaves the dropped waist in gathers, swells, and is drawn in again at the hem
    const hang = SF.makeShell(body, { ease: 0.9, loose: 1, hangTop: yW, full: true }), L = fit.length, out = fit.full;
    const sk = (th, s) => { const d = L * s, P = hang(th, yW - d), n = outOf(P), bell = Math.pow(Math.sin(PI * Math.pow(s, 0.72)), 0.8), g = 0.5 + 0.5 * Math.sin(26 * th + 1.4 * Math.sin(4 * th) + 0.5 * Math.sin(7 * s)), g2 = Math.sin(47 * th + 2 * Math.sin(3 * th)), r = 0.15 + out * bell * (0.82 + 0.18 * g) + (0.5 * g + 0.2 * g2) * (smooth(0, 0.05, s) * smooth(0.4, 0.05, s) + smooth(0.75, 0.97, s) * smooth(1, 0.97, s)) + 0.35 * smooth(0.9, 1, s); return [P[0] + n[0] * r, yW - d, P[2] + n[2] * r]; };
    const S2 = roundSkirt(pieces, 'skirt', 'Puffball skirt', sk, { parts: 2, nu: 150, nv: 44, full: 1.9, w: Math.round(L * 1.25 + out), push });
    // the bow, in front at the dropped waist: its ends hang down over the skirt
    const sK = 0.1, K0 = sk(0, sK), kn = [0, K0[1], K0[2] + 0.8], over = Q => { const th = Math.atan2(Q[0], Q[2]), S = Q[1] < yW ? sk(th, clamp((yW - Q[1]) / L, 0, 1)) : B.shell(th, Q[1]), r = Math.hypot(Q[0], Q[2]), r0 = Math.hypot(S[0], S[2]) + 0.6; return r >= r0 ? Q : [Q[0] * r0 / r, Q[1], Q[2] * r0 / r]; };
    const bow = [], LP = 11.5, TL = Math.min(21, L * (1 - sK) - 3);
    for (const [sgn, s, sn] of [[1, 'L', 'left'], [-1, 'R', 'right']]) {
      /* a loop: a band standing on its edge, out to the side in front and back again behind, wide at its far end and pinched at the knot */
      const lp = []; for (let i = 0; i <= 24; i++) { const a = TAU * i / 24, d = 0.5 * (1 - Math.cos(a)); lp.push([kn[0] + sgn * (0.6 + LP * d), kn[1] + 2.4 * d, kn[2] + 0.5 + 1.7 * Math.sin(a) - 1.6 * d]); }
      bow.push({ id: 'bowLoop' + s, name: `Bow, ${sn} loop`, ribbon: true, width: 9, widthAt: v => lerp(3.2, 10.5, Math.pow(Math.sin(PI * v), 0.55)), nv: 40, small: true, push: over, out: P => [sgn * 0.25, 0, 1], path: lp });
      const tl = []; for (let i = 0; i <= 16; i++) { const t = i / 16; tl.push([kn[0] + sgn * (0.4 + (sgn > 0 ? 6.5 : 5) * Math.pow(t, 0.8)), kn[1] - TL * (sgn > 0 ? 1 : 0.86) * t, kn[2] + 0.3 + 0.5 * Math.sin(5 * t)]); }
      bow.push({ id: 'bowEnd' + s, name: `Bow, ${sn} end`, ribbon: true, width: 6, widthAt: v => lerp(3, 7.5, smooth(0, 0.7, v)), nv: 30, small: true, push: over, out: () => [0, 0, 1], path: tl });
    }
    bow.push({ id: 'bowKnot', name: 'Bow, knot', ribbon: true, width: 3.6, nv: 8, small: true, out: () => [0, 0, 1], path: [-2.3, -1.2, 0, 1.2, 2.3].map(d => [kn[0], kn[1] + d, kn[2] + 2.5 - 0.22 * d * d]) });
    pieces.push(...bow);
    const zp = []; for (let i = 0; i <= 24; i++) { const q = lerp(yW + 0.2, B.ring.at(PI) + 0.2, i / 24), P = B.shell(PI, q); zp.push([0, q, P[2] - 0.35]); } pieces.push({ id: 'zip', name: 'Back zip', kind: 'zip', hidden: true, ribbon: true, width: 1, nv: 50, path: zp, out: () => [0, 0, -1] });
    const ops = [
      { name: 'Shoulder seams', machine: 'lock', seam: 'superimposed', bring: ['bodF', 'bodBL', 'bodBR'], joins: LRs(s => [J(`bodF.sh${s}`, `bodB${s}.sh${s}`, 0.3)]), note: 'Taffeta frays and shows every needle hole, so it is sewn once, with a fine needle, and the seams are neatened at once.' },
      { name: 'Gather the sleeves into the armholes', machine: 'lock', seam: 'elastic', bring: ['capL', 'capR'], joins: LRs(s => [J(`cap${s}.cap`, edgesOf(pieces, 'arm' + s, ['bodF', 'bodB' + s]), 1)]), parts: [{ name: 'Sleeve head of stiff net', n: 2, w: 30, h: 12 }], note: 'The sleeve is cut nearly twice as wide as the arm and its head is gathered over the shoulder. A ruffle of stiff net sewn inside the head holds the puff up.' },
      { name: 'Side and underarm seams', machine: 'lock', seam: 'superimposed', joins: LRs(s => [J(`bodF.side${s}`, `bodB${s}.side${s}`, 0.3), J(`cap${s}.underA`, `cap${s}.underB`)]), note: 'From the dropped waist up the side and down the sleeve in one run.' },
      { name: 'Gather the sleeves into their bands', machine: 'lock', seam: 'elastic', bring: ['cuffL', 'cuffR'], joins: LRs(s => [J(`cuff${s}.l`, `cuff${s}.r`, 0.2), J(`cuff${s}.t`, `cap${s}.wrist`, 1)]), caught: ['cuffL.b', 'cuffR.b'], note: 'A narrow band above the elbow, folded double, with the gathered sleeve end shut inside it.' },
      { name: 'Face the neckline', machine: 'lock', seam: 'superimposed', lay: true, parts: [{ name: 'Neck facing', n: 1, w: 46, h: 30, shaped: true }], stitch: [{ e: 'bodF.neck', in: 0.3 }, { e: 'bodBL.neck', in: 0.3 }, { e: 'bodBR.neck', in: 0.3 }], note: 'The wide neck is finished with a shaped facing, understitched so that it stays inside.' },
      { name: 'Join the skirt', machine: 'lock', seam: 'superimposed', bring: S2, joins: [ringJoins(S2)[1]], note: 'Two straight lengths of taffeta, nearly twice as long as the waist seam; the left side seam is sewn and the right left for now.' },
      { name: 'Gather the skirt on to the bodice', machine: 'lock', seam: 'elastic', joins: [J('bodF.waist', `${S2[0]}.top`, 1), J('bodBL.waist+bodBR.waist', `${S2[1]}.top`, 1), ringJoins(S2)[0]], note: 'Two rows of long stitches are drawn up until the skirt fits the dropped waist, which sits on the hips.' },
      { name: 'Draw in the hem over the lining', machine: 'lock', seam: 'elastic', parts: [{ name: 'Skirt lining, shorter and narrower than the skirt', n: 2, w: 70, h: Math.round(L * 0.8), cloth: 'lining' }, { name: 'Net underskirt', n: 2, w: 140, h: Math.round(L * 0.7) }], stitch: S2.map(i => ({ e: i + '.hem', in: 0.5 })), note: 'What makes a puffball: the hem of the skirt is gathered again and sewn to the hem of a lining that is shorter and narrower. The taffeta, longer than the lining, has nowhere to go but out, and a layer of net between the two keeps it there.' },
      { name: 'Set the back zip', machine: 'lock', seam: 'zip', bring: ['zip'], stitch: [...LRs(s => [{ e: `bodB${s}.cb`, in: 0.35 }])], note: 'A concealed zip down the centre back of the bodice, from the neck to the dropped waist seam on the hips, which is low enough to step into the dress.' },
      { name: 'Make the bow and sew it on', machine: 'lock', seam: 'topstitch', lay: true, bring: bow.map(p => p.id), note: 'A wide strip of the taffeta, sewn into a tube, turned and pressed, is tied in a big bow and tacked to the skirt in front, a little under the waist seam. Its ends are cut on a slant.' },
    ];
    return { pieces, trims: [], ops };
  }
