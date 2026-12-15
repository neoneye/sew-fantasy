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

  // Cut the openings from the seam underneath, with more coverage over the seat. The ordinary
  // swimsuit starts its flare at the inseam, leaving a straight strip for the last 10 cm.
  const aerobicsHalf = 2.3;   // half-width at the seam, before the cloth draws in between the thighs
  function aerobicsOpenings(body, shell, yLeg) {
    const c = body.y.crotch, a = body.sect(c, true).a, seam = angOut(shell, c, aerobicsHalf, false);
    const fullness = body.M.sex === 'Man' ? body.pouchK : 0;
    const heights = [c - SWIM_U, c - 4, c, lerp(c, yLeg, 0.45), yLeg];
    const curve = (back, angles) => {
      const cut = SF.pchip(heights, angles);
      if (body.pelvicFit === 1) return cut;
      const full = legCurve(body, shell, c, yLeg, back ? 0.85 : 2.3);
      return q => lerp(full(q), cut(q), body.pelvicFit);
    };
    return {
      front: curve(false, [seam, seam + 0.11 * fullness, angOut(shell, c, (0.19 + 0.09 * fullness) * a, false), 0.51 + 0.04 * fullness, PI / 2]),
      back: curve(true, [seam, seam + 0.025, angOut(shell, c, 0.35 * a, true), 0.96, PI / 2])
    };
  }

  // Wrap the leotard under the tights. Both halves turn into the same seam at mid-depth.
  // The edges sit a little lower than the centre, following the arch between the thighs.
  function fitAerobics(body, top, low) {
    const c = body.y.crotch, mid = body.legSect(c).cz, base = top.pieces.find(p => p.id === 'front').chart;
    const narrow = clamp((body.gapH - 0.42) / aerobicsHalf, 0.15, 0.75);   // allow for the tights inside each leg
    const male = body.M.sex === 'Man';
    const worn = (th, q) => {
      if (q >= c) return base.f(th, q);
      const t = clamp((c - q) / SWIM_U, 0, 1);
      if (male) {
        // Follow the longer front of the swimsuit, then bring the back down
        // to the same seam. The middle of the seam stays between the legs.
        const P = base.f0(th, q);
        const back = Math.cos(th) < 0, seam = base.f0(back ? PI - th : th, c)[0] * narrow;
        const drop = Math.min(7.5, body.frontMeet + 0.6);
        const w = smooth(back ? 0.15 : 0.65, 1, t);
        P[0] = lerp(P[0], seam, w);
        P[1] = lerp(P[1], c - lerp(3, drop, body.pouchK), w);
        return lerp3(P, body.poseLeg(P[0] < 0 ? -1 : 1, P), lerp(1, smooth(0, 3, Math.abs(P[0])), w));
      }
      const P = base.f0(th, c);
      const x = P[0] * lerp(1, narrow, 1 - (1 - t) ** 2);
      const dip = 2.45 + 0.23 * smooth(0, 1.4, Math.abs(x)) * smooth(0, 0.45, t);
      const y = c - dip * (1 - (1 - t) ** 3);
      // Keep the outside of the bend over the tights until the fabric turns under.
      const z = lerp(P[2], mid, t ** 3);
      const fit = body.poseLeg(x < 0 ? -1 : 1, [x, y, z]);
      return body.pelvicFit === 1 ? fit : lerp3(base.f(th, q), fit, body.pelvicFit);
    };
    // Share the surface with the lining. Sample both layers closely enough to keep the larger
    // triangles across the hip from cutting through one another.
    const chart = { ...base, f: worn };
    for (const p of top.pieces) {
      if (p.chart !== base) continue;
      p.chart = chart;
      if (p.id === 'gusset') { p.nu = 12; p.nv = 18; }
      else { p.nu = 40; p.nv = male ? 100 : 68; }
    }
    for (const p of low.pieces) if (p.id === 'legL' || p.id === 'legR') { p.nu = 64; p.nv = male ? 152 : 104; }
  }

  // Aerobics set: a high-cut tank leotard worn over shiny footed tights, a narrow elastic belt, and knitted leg warmers pushed
  // down round the ankles. Three garments and a belt in one; each keeps its own pieces and its own steps.
  function aerobics(body, fit) {
    const y = body.y, TIGHTS = { cloth: 'spandex', print: 'solid', colour: '#2a8fd6' }, WARM = { cloth: 'ribknit', print: 'solid', colour: '#f2d21f' }, BELT = { cloth: 'shinyribbon', print: 'solid', colour: '#f2d21f' };
    const thong = clamp((fit.thong || 0) / 100, 0, 1);
    // fit.thong: how much of the seat the back leaves bare, from none (the cut as it was) to a thong. The back's leg opening is
    // drawn in towards the middle: from the crotch seam up to about 40 % of the way to the leg line it is a strip a few cm
    // wide down the centre back, widening a little as it goes up; above that its edges run up and out over the seat to the
    // sides in a V, to where Leg cut height puts the leg line. In between, the cut is that much of the way from the full back
    // to the thong. At the crotch seam itself the back keeps its width, to meet the front.
    const openings = (b, shell, yLeg) => {
      const c = b.y.crotch, base = b.pelvicFit ? aerobicsOpenings(b, shell, yLeg) : { front: legCurve(b, shell, c, yLeg, 2.3), back: legCurve(b, shell, c, yLeg, 0.85) };
      if (!thong) return base;
      const yK = c - SWIM_U, yS = lerp(c, yLeg, 0.4), strip = q => angOut(shell, q, lerp(1, 2.2, smooth(c, yS, q)), true), aS = strip(yS);
      const cut = q => q <= yS ? strip(q) : lerp(aS, PI / 2, Math.pow((q - yS) / (yLeg - yS), 1.25));   /* the V, rounding into the strip at its foot */
      return { front: base.front, back: q => { const a = base.back(q); return q >= yLeg ? a : lerp(a, Math.min(a, cut(q)), thong * smooth(yK, c, q)); } };
    };
    const top = swimsuit(body, { leg: fit.leg, neck: fit.neck, back: fit.back, zip: 0 }, { openings: body.pelvicFit || thong ? openings : null }), low = hosiery(body, { rise: 1 }, { tights: true });
    if (body.pelvicFit) fitAerobics(body, top, low);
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

  // -------- clothes that are not the same on both sides

  // a knot with two hanging ends, on the surface `at(th, q, d)` at the bearing th and the height q
  function hipKnot(id, name, at, th, q, fab, len = 16, w = 5) {
    const K = at(th, q, 1.6), out = P => [P[0], 0, P[2]], side = Math.cos(th) >= 0 ? 1 : -1, ps = [{ id: id + 'Knot', name: `${name}, knot`, ribbon: true, width: w * 0.9, nv: 8, small: true, fab, out, path: [-2, -1, 0, 1, 2].map(d => at(th, q + d, 1.9 - 0.15 * d * d)) }];
    for (const k of [1, -1]) { const path = []; for (let i = 0; i <= 12; i++) { const t = i / 12; path.push(at(th + k * side * 0.05 * (1 + 3 * t), q - 0.8 - len * (k > 0 ? 1 : 0.8) * t, 1.2 + 0.4 * Math.sin(4 * t))); } ps.push({ id: id + 'End' + (k > 0 ? 'A' : 'B'), name: `${name}, end`, ribbon: true, width: w, widthAt: v => lerp(w * 0.6, w * 1.25, v), nv: 24, small: true, fab, out, path }); }
    void K; return ps;
  }
  const knotOp = (name, ps, note) => ({ name, machine: null, seam: 'button', lay: true, selfEdged: true, bring: ps.map(p => p.id), note });
  // Sarong: a rectangle of printed cloth wrapped once round the hips and knotted on the left one, where its edges part over the thigh
  function sarong(body, fit) {
    const H = PI / 2, g = skirt(body, { length: fit.length, flare: 6, rise: fit.rise, ease: 0.8 }, { band: 3, waves: 9, amp: 1.2, maxi: true, slit: { at: H, len: fit.length * 0.78, gap: 0.2 }, hemUp: th => 7 * Math.pow(0.5 + 0.5 * Math.cos(th - H), 3) }), y = body.y, sh = SF.makeShell(body, { ease: 1.2, loose: 0, full: true }), at = (th, q, d) => { const P = sh(th, q), n = outOf(P); return [P[0] + n[0] * d, q, P[2] + n[2] * d]; };
    const kn = hipKnot('wrap', 'Knot of the sarong', (th, q, d) => at(th, q, d + 1.2 + 0.09 * Math.max(0, y.waist + fit.rise - q)), H * 0.8, y.waist + fit.rise - 1.5, undefined, 15, 6); g.pieces.push(...kn); g.ops.push(knotOp('Wrap and knot the sarong', kn, 'A sarong is not sewn to shape: it is a hemmed rectangle, here drawn as it lies when worn. It goes once round the hips, and its two top corners are tied in a knot on the left hip; below the knot the edges overlap a little and then part over the thigh.'));
    for (const q of g.ops) if (q.name === 'Side seams of the skirt') q.note = 'Drawn as two halves so that it can be laid flat; on the real thing the right side is a fold, and the left is the two free edges of the rectangle, which only overlap.';
    return g;
  }

  // A strip of cloth laid over the torso along a path: K = [[bearing, height, half its width in cm], ...]. Its edges keep the same
  // distance from the path on the cloth, so it turns over the shoulder as a real strip would.
  function drape(body, id, name, K, o = {}) {
    const sh = SF.makeShell(body, { ease: o.ease ?? 2.4, loose: 0, soft: true, full: true, hangTop: body.y.hip + 4 }), C = [],   /* below the hip it hangs, and does not follow a leg */ cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < (i === K.length - 2 ? 13 : 12); j++) { const k = m => K[clamp(i + m, 0, K.length - 1)]; C.push([0, 1, 2].map(c => cr(k(-1)[c], k(0)[c], k(1)[c], k(2)[c], j / 12))); }
    const E = C.map((c, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], P = sh(c[0], c[1]), r = Math.max(5, Math.hypot(P[0], P[2])), d = norm([r * (b[0] - a[0]), b[1] - a[1], 0]); return [[c[0] + d[1] * c[2] / r, c[1] - d[0] * c[2]], [c[0] - d[1] * c[2] / r, c[1] + d[0] * c[2]]]; });
    const at = k => t => { const x = clamp(t, 0, 1) * (E.length - 1), i = Math.min(E.length - 2, Math.floor(x)), f = x - i; return [lerp(E[i][k][0], E[i + 1][k][0], f), lerp(E[i][k][1], E[i + 1][k][1], f)]; }, B = at(0), T = at(1), off = o.off || 0, fold = o.fold || 0;
    const chart = { orient: 1, f: (th, q) => { const P = sh(th, q), n = outOf(P), d = off + fold * (0.5 + 0.5 * Math.sin(0.9 * q + 2.6 * th)) + (o.hang ? o.hang[1] * Math.max(0, o.hang[0] - q) : 0); return [P[0] + n[0] * d, P[1], P[2] + n[2] * d]; } };   /* o.hang: [from this height down, so many cm out per cm], to clear a skirt that flares */
    if (o.along) return { id, name, chart, grain: 0, nu: o.nu || 96, nv: 14, layer: o.layer ?? 1.6, fab: o.fab, B, T, L: lin(B(0), T(0)), R: lin(B(1), T(1)), segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } };   /* o.along: a narrow band, meshed along its length */
    return { id, name, chart, grain: 0, nu: 14, nv: o.nu || 96, layer: o.layer ?? 1.6, fab: o.fab, B: lin(T(0), B(0)), T: lin(T(1), B(1)), L: T, R: B, segs: { b: ['B', 0, 1], t: ['T', 0, 1], l: ['L', 0, 1], r: ['R', 0, 1] } };   /* the rows of the mesh go across the strip */
  }
  const drapeOp = (name, ids, note, o = {}) => ({ name, machine: o.machine === undefined ? 'lock' : o.machine, seam: o.seam || 'hem', lay: true, selfEdged: true, bring: ids, caught: ids.flatMap(i => ['b', 't', 'l', 'r'].map(e => `${i}.${e}`)), note });
  // a band right round the body between two heights, in a front and a back half
  function ringBand(body, id, name, y0, y1, o = {}) {
    const H = PI / 2, sh = SF.makeShell(body, { ease: o.ease ?? 1, loose: 0, soft: true, full: true }), tc = torsoChart(sh);
    return [['F', 'front', -H, H, 0], ['B', 'back', H, 3 * H, PI]].map(([s, sn, a, b, gr]) => ({ id: id + s, name: `${name}, ${sn}`, chart: tc, grain: gr, nu: 30, nv: o.nv || 10, layer: o.layer, fab: o.fab, B: lin([a, y0], [b, y0]), T: lin([a, y1], [b, y1]), L: lin([a, y0], [a, y1]), R: lin([b, y0], [b, y1]), segs: { [s === 'F' ? 'sideR' : 'sideL']: ['L', 0, 1], [s === 'F' ? 'sideL' : 'sideR']: ['R', 0, 1], bot: ['B', 0, 1], top: ['T', 0, 1] } }));
  }
  const ringOps = (id, what, machine, note) => [{ name: `Side seams of the ${what}`, machine, seam: 'superimposed', joins: [J(id + 'F.sideL', id + 'B.sideL', 0.1), J(id + 'F.sideR', id + 'B.sideR', 0.1)], bring: [id + 'F', id + 'B'], note }, { name: `Finish the edges of the ${what}`, machine: 'lock', seam: 'hem', stitch: ['F.top', 'B.top', 'F.bot', 'B.bot'].map(e => ({ e: id + e, in: 0.6 })), note: 'Both edges are turned in and stitched.' }];
  const surf = (body, ease) => { const sh = SF.makeShell(body, { ease, loose: 0, soft: true, full: true }); return (th, q, d = 0) => { const P = sh(th, q), n = outOf(P); return [P[0] + n[0] * d, q, P[2] + n[2] * d]; }; };
  const brooch = (id, name, at, th, q, fab) => ({ id, name, ribbon: true, width: 3.4, widthAt: v => 3.4 * Math.sqrt(Math.max(0.06, 1 - Math.pow(2 * v - 1, 2))), nv: 12, small: true, fab, out: P => [P[0], 0.4, P[2]], path: [-1.7, -0.85, 0, 0.85, 1.7].map(d => at(th, q + d, 1.1)) });

  // Wrap dress: a bodice whose right front crosses over the left, and a skirt that wraps the same way, its edge curving away to
  // the hem over the left thigh. A long tie holds it at the left side of the waist.
  function wrapdress(body, fit) {
    const y = body.y, H = PI / 2, L = fit.length, top = wraptee(body, { crop: 0.5, cross: fit.cross, sleeve: fit.sleeve, yoke: 2 }), sk = skirt(body, { length: L, flare: fit.flare, rise: 0.5 }, { band: 4, waves: 9, amp: 1.6, maxi: true, hemUp: th => 0.42 * L * Math.pow(smooth(-1.1, 0.72, th), 2.2) * smooth(0.98, 0.76, th) });
    for (const p of sk.pieces) { p.layer = (p.layer || 0) + 0.4; if (/^yoke/.test(p.id)) p.name = p.name.replace('Yoke', 'Waistband,'); }
    const kn = hipKnot('tie', 'Tie', surf(body, 1.6), H * 0.78, y.waist - 1.6, undefined, 24, 4.2);
    return { pieces: [...top.pieces, ...sk.pieces, ...kn], trims: [...(top.trims || []), ...(sk.trims || [])], ops: [...top.ops, ...sk.ops, knotOp('Tie the dress at the side', kn, 'The dress is one garment: the bodice is sewn to the skirt at the waist, and the whole opens down the front like a coat. One tie passes through a slot in the right side seam, goes round the back and meets the other at the left side, where they are knotted. Here the bodice and the skirt are drawn as two parts that meet at the waistband.')] };
  }

  // Kimono: a straight robe to the ankle with wide sleeves, lapped left over right under a broad collar band, and held by a wide
  // stiff sash, the obi, with a flat drum knot behind.
  function kimono(body, fit) {
    const y = body.y, H = PI / 2, yS = y.shoulder, g = qipao(body, { length: fit.length, sleeve: fit.sleeve, neck: 13, ease: fit.ease }, { v: true, noZip: true, bell: fit.bell });
    const BAND = { cloth: 'satin', print: 'solid', colour: '#f3efe6' }, OBI = { cloth: 'satin', print: 'solid', colour: '#b3202c' }, e = fit.ease + 0.5;
    const over = drape(body, 'collarL', 'Collar band, left (on top)', [[1.25, yS + 0.5, 2.6], [0.62, yS - 7, 2.6], [0.12, y.bust - 2, 2.6], [-0.5, y.waist + 4, 2.6], [-0.85, y.waist - 3, 2.6]], { ease: e, off: 0.5, fab: BAND, nu: 60, layer: 2, along: true });
    const under = drape(body, 'collarR', 'Collar band, right (beneath)', [[-0.2, y.bust - 3, 2.6], [-0.62, yS - 7, 2.6], [-1.25, yS + 0.5, 2.6]], { ease: e, off: 0.15, fab: BAND, nu: 40, layer: 1.8, along: true });
    const obi = ringBand(body, 'obi', 'Obi', y.waist - 6, y.waist + 9, { ease: fit.ease + 1.3, fab: OBI, layer: 2.4 }), at = surf(body, fit.ease + 1.3);
    const drum = { id: 'obiKnot', name: 'Drum knot of the obi', ribbon: true, width: 17, nv: 14, small: true, fab: OBI, out: () => [0, 0, -1], path: [0, 0.25, 0.5, 0.75, 1].map(t => at(PI, lerp(y.waist + 11, y.waist - 8, t), 2.2 + 1.6 * Math.sin(PI * t))) };
    const cord = { id: 'obiCord', name: 'Cord over the obi', ribbon: true, width: 0.9, nv: 80, small: true, fab: { cloth: 'satin', print: 'solid', colour: '#e8c860' }, path: Array.from({ length: 49 }, (_, i) => at(-PI + i * TAU / 48, y.waist + 1.5, 0.5)) };
    g.pieces.push(over, under, ...obi, drum, cord);
    g.ops.push(drapeOp('Sew on the collar band', ['collarL', 'collarR'], 'One long straight band runs up one front edge, round the back of the neck and down the other. It is always worn left side over right.'), ...ringOps('obi', 'obi', 'lock', 'The obi is a long stiff sash wound twice round the waist; here it is drawn as one band.'), { name: 'Tie the obi', machine: null, seam: 'button', lay: true, selfEdged: true, bring: ['obiKnot', 'obiCord'], note: 'Behind, the obi is folded into a flat drum knot, and a cord tied over it holds the knot in place.' });
    return g;
  }

  // Chef's jacket: white drill, double-breasted so that either front can be buttoned on top, with a stand collar and two rows of buttons.
  function chefjacket(body, fit) {
    const y = body.y, g = qipao(body, { length: fit.length, sleeve: fit.sleeve, ease: fit.ease, flare: 0 }, { uni: { front: 'buttons', buttons: { n: 5, cols: 2, q0: y.bust + 6, q1: y.waist - 0.55 * fit.length, r: 0.85, gap: 6 }, closed: true, flare: 0 } });
    const at = surf(body, fit.ease + 0.25), edge = []; for (let i = 0; i <= 30; i++) { const t = i / 30, q = lerp(y.shoulder - 2.5, y.waist - fit.length + 0.4, t); edge.push(at(lerp(-0.78, -0.5, smooth(0, 0.3, t)), q, 0.25)); }
    g.pieces.push({ id: 'lapEdge', name: 'Edge of the front that laps over', ribbon: true, width: 0.5, nv: 60, small: true, fab: { cloth: 'chino', print: 'solid', colour: '#c9cdd3' }, path: edge });
    g.ops.push({ name: 'Topstitch the lapping edge', machine: 'lock', seam: 'topstitch', lay: true, selfEdged: true, bring: ['lapEdge'], note: 'The left front laps right across the chest and its edge runs down the wearer’s right side, well off the centre. Both fronts are cut alike, so a cook can swap which one is on top when the outer one is stained.' });
    return g;
  }

  // Sari: one length of cloth, about five metres. It is wound round the waist over a petticoat, pleated in front, and its free end,
  // the pallu, is carried across the chest and thrown over the left shoulder to hang down the back. Under it, a short fitted blouse.
  function sari(body, fit) {
    const y = body.y, H = PI / 2, yS = y.shoulder, yW = y.waist + fit.rise, CHOLI = { cloth: 'silksatin', print: 'solid', colour: '#c9971c' };
    const top = qipao(body, { length: -fit.crop, sleeve: fit.sleeve, neck: 2, ease: 0.5 }, { v: true, boat: true, noZip: true });
    for (const p of top.pieces) p.fab = CHOLI;
    const sk = skirt(body, { length: fit.length, flare: 9, rise: fit.rise, ease: 0.8 }, { band: 3, waves: 16, amp: 1.5, maxi: true });
    for (const p of sk.pieces) { p.layer = (p.layer || 0) + 0.4; p.name = 'Sari: ' + p.name.toLowerCase(); }
    for (const q of sk.ops) q.name += ' (sari)';
    const pallu = drape(body, 'pallu', 'Pallu', [[-1.25, yW - 9, 12], [-0.55, yW + 3, 12], [0.3, y.bust + 1, 10], [0.98, yS - 3.5, 6.5], [H, yS + 1.7, 4.6], [PI - 0.98, yS - 4, 6.5], [PI - 0.62, y.waist + 2, 10], [PI - 0.5, y.hip - fit.pallu, 12]], { ease: 2.6, fold: 0.7, nu: 120, hang: [yW, 0.05] });
    return { pieces: [...top.pieces, ...sk.pieces, pallu], trims: [], ops: [...top.ops.map(q => ({ ...q, name: q.name + ' (blouse)' })), ...sk.ops, drapeOp('Drape the pallu', ['pallu'], 'A sari is not cut or sewn to shape; only its ends are hemmed. The part round the legs is drawn here as a skirt. The free end is pleated lengthwise, brought up across the chest from the right hip and laid over the left shoulder, from where it hangs down the back.')] };
  }

  // Chiton: a tube of fine cloth pinned on one shoulder only, the other left bare, girdled at the waist and falling to the feet.
  function chiton(body, fit) {
    const y = body.y, H = PI / 2, yS = y.shoulder, GOLD = { cloth: 'lame', print: 'solid', colour: '#c9a544' }, at = surf(body, 2.6);
    const tube = ringBand(body, 'bodice', 'Bodice', y.waist - 1, y.bust + fit.top, { ease: 1.4, nv: 16 }), sk = skirt(body, { length: fit.length, flare: 10, rise: 0, ease: 0.9 }, { band: 3.5, waves: 14, amp: 1.7, maxi: true });
    for (const p of sk.pieces) { p.layer = (p.layer || 0) + 0.5; if (/^yoke/.test(p.id)) { p.fab = GOLD; p.name = p.name.replace('Yoke', 'Girdle,'); } }
    const fall = drape(body, 'fall', 'Shoulder drape', [[-0.75, y.waist + 2, 9], [-0.1, y.bust - 1, 9.5], [0.55, y.bust + 6, 8.5], [1.0, yS - 3.5, 6], [H, yS + 1.7, 4.4], [PI - 1.0, yS - 4, 6], [PI - 0.62, y.waist + 4, 9], [PI - 0.5, y.hip - fit.fall, 10]], { ease: 2.4, fold: 0.8, nu: 120, hang: [y.waist, 0.05] });
    const pin = brooch('fibula', 'Shoulder pin', at, 0.98, yS - 4, GOLD);
    return { pieces: [...tube, ...sk.pieces, fall, pin], trims: [], ops: [...ringOps('bodice', 'bodice', 'lock', 'The upper part is a plain tube that stands just above the bust.'), ...sk.ops, drapeOp('Drape and pin the shoulder', ['fall', 'fibula'], 'A length of the same cloth comes up from the right side of the waist, across the chest and over the left shoulder, where a pin holds it, and falls down the back. The right shoulder is bare.')] };
  }

  // A white shirt, a kilt, and a plaid: a length of the kilt's tartan worn across the chest and over the left shoulder, pinned there with a brooch.
  function flyplaid(body, fit) {
    const y = body.y, H = PI / 2, yS = y.shoulder, TAR = { cloth: 'gabardine', print: 'tartan', colour: '#a3192b' }, g = shirt(body, { ...fit, length: Math.min(fit.length ?? 0, -6) }), k = skirt(body, { length: 48, flare: 22, rise: 2, ease: (fit.ease ?? 2.6) + 3.6 }, { pleats: 40, band: 6 });   /* the kilt goes on over the shirt */
    for (const p of k.pieces) { p.fab = TAR; p.layer = (p.layer || 0) + 0.8; p.name = 'Kilt: ' + p.name.toLowerCase(); } for (const q of k.ops) q.name += ' (kilt)';
    const pl = drape(body, 'plaid', 'Plaid', [[-1.15, y.waist + 3, 5.5], [-0.4, y.waist + 9, 6], [0.4, y.bust + 4, 6.5], [1.0, yS - 3.5, 6], [H, yS + 1.9, 4.6], [PI - 1.0, yS - 4, 6.5], [PI - 0.62, y.waist + 2, 10], [PI - 0.5, y.hip - 2, 11]], { ease: 4.6, fold: 0.6, fab: TAR, nu: 120, layer: 2.4, hang: [y.waist + 4, 0.2] });
    const pin = brooch('plaidPin', 'Plaid brooch', surf(body, 4.8), 0.98, yS - 5, { cloth: 'lame', print: 'solid', colour: '#c8ccd2' });
    g.pieces.push(...k.pieces, pl, pin); g.ops.push(...k.ops, drapeOp('Fringe and pin the plaid', ['plaid', 'plaidPin'], 'The plaid is a straight length of the kilt’s tartan with fringed ends. It is worn across the chest and over the left shoulder, pinned there with a brooch, and hangs down the back to the seat.'));
    return g;
  }

  // The slouchy sweatshirt with its wide cut neck slipped off the right shoulder
  function offshoulder(body, fit) {
    const g = mohairsweater(body, fit, { neck: 9, neckB: 3.4, nk: 10.5, raw: true, hemRib: 6, cuff: 6, close: true, ribAs: { cloth: 'ribknit', print: 'melange' } }), yS = body.y.shoulder, D = 7.5;
    for (const p of g.pieces) { if (/^(dropR|capR)$/.test(p.id) && p.chart) { const c = p.chart, sl = t => t + 0.8 * D * (1 - smooth(14, 50, t)); p.chart = { ...c, f: (a, t) => c.f(a, sl(t)), f0: c.f0 ? (a, t) => c.f0(a, t) : undefined }; continue; }   /* the sleeve slides down the arm with it */
      if (!/^(front|back)$/.test(p.id) || !p.chart) continue; const c = p.chart, w = (th, q) => D * smooth(yS - 9, yS + 6, q) * smooth(0.05, -0.75, Math.sin(th)), f = (th, q) => c.f(th, q - w(th, q)); p.chart = { ...c, yq: false, f, f0: c.f0 ? (th, q) => c.f0(th, q) : undefined }; }
    for (const q of g.ops) if (q.name === 'Continue the body over the shoulder') q.note = 'The shoulder is dropped well down the arm and the neck is cut very wide, so the whole top slides to one side and hangs off the right shoulder.';
    return g;
  }

  // The overalls with one strap undone: it hangs down the back and that corner of the bib is held by the other strap alone
  function onestrap(body, fit) {
    const g = overalls(body, fit), p = g.pieces.find(q => q.id === 'strapR');
    if (p) { const n = p.path.length, A = p.path[n - 1]; let len = 0; for (let i = 1; i < n; i++) len += Math.hypot(p.path[i][0] - p.path[i - 1][0], p.path[i][1] - p.path[i - 1][1], p.path[i][2] - p.path[i - 1][2]);
      p.path = Array.from({ length: 21 }, (_, i) => { const t = 1 - i / 20, d = t * len; return [A[0] - 9 * Math.sin(1.2 * t), A[1] - d * Math.cos(0.45 * t) + 1.2 * smooth(0, 4, d), A[2] - 2 * smooth(0, 5, d) - 3.5 * t * t]; }); p.out = () => [0, 0, -1]; p.name = 'Shoulder strap, right (undone)'; }
    for (const q of g.ops) if (q.name === 'Thread the buckles') q.note += ' Here the right strap is worn undone and hangs down the back.';
    return g;
  }

  // Mi-parti: a close tunic and hose divided down the middle in two colours, the legs the other way round from the body
  function miparti(body, fit) {
    const A = { print: 'solid', colour: fit.second || '#e2b21c' }, top = qipao(body, { length: fit.length, sleeve: fit.sleeve, neck: 2, ease: fit.ease }, { v: true, boat: true, noZip: true, outSeams: true }), hose = trousers(body, { length: 98, rise: 1, ease: 0.4 }, { knit: true, high: true, close: true, long: true });
    for (const p of top.pieces) { if (/^(front|back)R|^sleeveR/.test(p.id)) p.fab = A; p.layer = (p.layer || 0) + 0.3; }
    for (const p of hose.pieces) if (/L$/.test(p.id)) p.fab = A;
    return wornOver(top, hose, null, 'hose');
  }

  // cut one leg of a pair of close trousers short: s = 'L' or 'R', qH = the new hem's height
  function cutLeg(g, s, qH) {
    for (const p of g.pieces) { if (p.id !== 'front' + s && p.id !== 'back' + s) continue;
      const cut = E => { let lo = 0, hi = 1; for (let i = 0; i < 32; i++) { const m = (lo + hi) / 2; if (E(m)[1] < qH) lo = m; else hi = m; } return (lo + hi) / 2; }, sL = cut(p.L), sR = cut(p.R), L0 = p.L, R0 = p.R;
      p.L = t => L0(sL + (1 - sL) * t); p.R = t => R0(sR + (1 - sR) * t); p.B = lin(p.L(0), p.R(0)); p.segs = { ...p.segs };
      for (const k in p.segs) { const [e, a, b] = p.segs[k], c = e === 'L' ? sL : e === 'R' ? sR : null; if (c !== null) p.segs[k] = [e, Math.max(0, (a - c) / (1 - c)), Math.max(0, (b - c) / (1 - c))]; }
    }
    return g;
  }
  // Catsuit with one leg: the right leg stops high on the thigh
  function onelegsuit(body, fit) { return cutLeg(catsuit(body, { length: fit.length, sleeve: fit.sleeve, zip: fit.zip }), 'R', body.y.crotch - fit.cut); }

  // A close top with one long sleeve and one bare shoulder, tucked into leggings
  function onesleeve(body, fit) {
    const top = rashsuit(body, { leg: 4, neck: fit.neck, sleeve: fit.sleeve, zip: 0 }, { plain: true, one: true }), low = trousers(body, { length: 98, rise: 1, ease: 0.4 }, { knit: true, high: true, close: true, long: true });
    for (const p of low.pieces) p.layer = (p.layer || 0) + 0.9;
    for (const p of top.pieces) if (p.id === 'gusset') p.layer = -1.2;
    const g = wornOver(low, top, { cloth: 'jersey', print: 'solid', colour: '#e23b6d' }, 'top'); g.legs = low.legs; return g;
  }
