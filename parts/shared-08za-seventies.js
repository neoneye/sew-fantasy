  // -------- after the owner's reference photo of three 1970s catalogue outfits in rust corduroy and a stone plaid: a zip-front
  // jumpsuit with flared legs, a plaid shirtwaist dress with a corduroy yoke, and a corduroy shirtwaist dress

  const RUST_CORD = { cloth: 'corduroy', print: 'solid', colour: '#8a3f3a' }, PLAID70 = { cloth: 'flannel', print: 'plaid70', colour: '#c4b58d' }, BRASS = '#c9a24a';
  const withFab = (fab, sp) => fab ? { ...sp, fab } : sp;

  // A patch pocket on each side of the chest with a buttoned flap over it, as on a uniform shirt. o.fab: the flaps' cloth, if
  // not the garment's; o.colour: the buttons'.
  function flapPockets(body, shell, o = {}) {
    const y = body.y, tc = torsoChart(shell), pieces = [], trims = [];
    for (const sgn of [1, -1]) {
      const sd = sgn > 0 ? 'L' : 'R', side = sgn > 0 ? 'left' : 'right', t0 = sgn > 0 ? 0.3 : -0.95, t1 = sgn > 0 ? 0.95 : -0.3, tm = (t0 + t1) / 2, yP1 = y.bust + (o.up ?? 5), yP0 = yP1 - 12, yF1 = yP1 + 0.9, yF0 = yF1 - 4.2;
      pieces.push({ id: 'pocket' + sd, name: `Chest pocket, ${side}`, chart: tc, grain: tm, nu: 6, nv: 6, layer: 2.2, B: u => [lerp(t0, t1, u), yP0 + 1.4 * Math.abs(2 * u - 1)], T: lin([t0, yP1], [t1, yP1]), L: lin([t0, yP0 + 1.4], [t0, yP1]), R: lin([t1, yP0 + 1.4], [t1, yP1]) });
      pieces.push(withFab(o.fab, { id: 'pocketFlap' + sd, name: `Pocket flap, ${side}`, chart: tc, grain: tm, nu: 10, nv: 4, layer: 2.9, B: u => [lerp(t0, t1, u), yF0 - 1.7 * Math.pow(1 - Math.abs(2 * u - 1), 0.8)], T: lin([t0, yF1], [t1, yF1]), L: lin([t0, yF0], [t0, yF1]), R: lin([t1, yF0], [t1, yF1]) }));
      const P = shell(tm, yF0 + 0.1), n = outOf(P); trims.push({ ...button('pbtn' + sd, 'pocketFlap' + sd, [P[0] + n[0] * 0.7, P[1], P[2] + n[2] * 0.7], n, 0.62, 'tack'), colour: o.colour || BRASS });
    }
    const ops = [
      { name: 'Sew on the chest pockets', machine: 'lock', seam: 'topstitch', stitch: ['L', 'R'].flatMap(d => [`pocket${d}.l`, `pocket${d}.b`, `pocket${d}.r`]).map(e => ({ e, in: 0.25 })), note: 'Done while the fronts are flat. The top of each pocket is turned in and stitched first; then it is edge-stitched to the front round three sides.' },
      { name: 'Sew on the pocket flaps', machine: 'lock', seam: 'topstitch', lay: true, stitch: ['L', 'R'].flatMap(d => [{ e: `pocketFlap${d}.t`, in: 0.2 }, { e: `pocketFlap${d}.t`, in: 0.8 }, { e: `pocketFlap${d}.l`, in: 0.25 }, { e: `pocketFlap${d}.b`, in: 0.25 }, { e: `pocketFlap${d}.r`, in: 0.25 }]), note: `Each flap is made up first, two layers stitched round the pointed edge and turned. It is sewn on upside down above the pocket, folded down and stitched again, so its raw edge is shut inside.${o.fab ? ' The flaps are in the contrast cloth.' : ''}` },
      { name: 'Press on the pocket snaps', machine: null, seam: 'button', bring: ['pbtnL', 'pbtnR'], note: 'Each flap closes with a metal snap. A press sets the two halves through the flap and the pocket; nothing is sewn.' },
    ];
    return { pieces, trims, ops };
  }

  // Turned-back cuffs on the two sleeves of a built garment: a band sewn to each sleeve end and folded up over it. The sleeve's
  // own hem step loses its sleeve ends to them.
  function turnedCuffs(body, g, depth, fab) {
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', sl = g.byId ? g.byId['sleeve' + s] : g.pieces.find(p => p.id === 'sleeve' + s), tEnd = sl.B(0)[1];
      const rg = t => dist(sl.chart.f(0, t), body.armPoint(sgn, 0, t, 0)), t1 = tEnd + 0.12, t0 = tEnd - depth;
      const rc = t => rg(Math.min(t, tEnd)) + 0.14 + 0.32 * smooth(tEnd, tEnd - 0.5, t) + 0.08 * clamp((tEnd - t) / depth, 0, 1);   /* a sharp fold at the sleeve end, then lying just off the sleeve */
      g.pieces.push(withFab(fab, { id: 'cuff' + s, name: `Turned-back cuff, ${sgn > 0 ? 'left' : 'right'}`, chart: armChart(body, rc, sgn), grain: 0, nu: 22, nv: 6, B: lin([-PI, t1], [PI, t1]), T: lin([-PI, t0], [PI, t0]), L: lin([-PI, t1], [-PI, t0]), R: lin([PI, t1], [PI, t0]) }));
    }
    const hem = g.ops.findIndex(q => (q.stitch || []).some(t => /^sleeve[LR]\.wrist$/.test(t.e || t)));
    if (hem >= 0) { const q = g.ops[hem]; q.stitch = q.stitch.filter(t => !/^sleeve[LR]\.wrist$/.test(t.e || t)); if (!q.stitch.length) g.ops.splice(hem, 1); }
    g.ops.splice(hem < 0 ? g.ops.length : hem, 0, { name: 'Make the cuffs and turn them back', machine: 'lock', seam: 'superimposed', bring: ['cuffL', 'cuffR'], joins: ['L', 'R'].flatMap(c => [J(`cuff${c}.l`, `cuff${c}.r`), J(`cuff${c}.b`, `sleeve${c}.wrist`, 0.2)]), stitch: ['L', 'R'].map(c => ({ e: `cuff${c}.t`, in: 0.4 })), note: `Each cuff is a band closed into a ring, faced, and sewn to the end of the sleeve with its right side against the sleeve's inside. Folded up, it lies on the outside of the sleeve with its right side showing, and the seam is hidden in the fold. A row of stitching holds its free edge.${fab ? ' The cuffs are in the contrast cloth.' : ''}` });
  }

  // A western yoke laid over each front of a shirt (frontL, frontR): it covers the shoulder and dips to a point over the chest.
  // It is cut from the front's own outline, so its neck, shoulder and armhole are the front's.
  function westernYokes(g, fab) {
    const ids = [];
    for (const sgn of [1, -1]) {
      const s = sgn > 0 ? 'L' : 'R', fp = g.pieces.find(p => p.id === 'front' + s), side = sgn > 0 ? 'R' : 'L', mid = sgn > 0 ? 'L' : 'R', yHem = fp.B(0)[1], yT = fp[side](1)[1];
      const [, a0, a1] = fp.segs.armhole, yU = lerp(yHem, yT, a0), yS = lerp(yHem, yT, a1), yA = lerp(yU, yS, 0.3), vA = frac(yA, yHem, yT), sideAt = v => fp[side](lerp(vA, 1, v));
      const thS = Math.abs(sideAt(0)[0]), thC = fp[mid](0)[0], thP = 0.5, yP = yA - 5.5, yC = yA - 2.2;
      const yokeQ = th => { const a = Math.max(0, sgn * th); return a <= thP ? lerp(yC, yP, a / thP) : lerp(yP, yA, clamp((a - thP) / (thS - thP), 0, 1)); };
      const B = sgn > 0 ? fnp(thC, thS, yokeQ) : fnp(-thS, thC, yokeQ), top = sgn > 0 ? fp.T(0) : fp.T(1), cEdge = lin([thC, yokeQ(thC)], top), ar = frac(yS, yA, yT), id = 'yokeF' + s; ids.push(id);
      g.pieces.push(withFab(fab, { id, name: `Front yoke, ${sgn > 0 ? 'left' : 'right'}`, chart: fp.chart, grain: 0, nu: 20, nv: 28 /* rows close enough that it does not cut through the round of the shoulder */, layer: (fp.layer || 0) + 0.6, layerAt: u => { const e = sgn > 0 ? 1 - u : u, k0 = (fp.layer || 0) / ((fp.layer || 0) + 0.6); return lerp(k0, 1, smooth(0, 0.1, e)); } /* down to the front's own level where it is caught in the shoulder seam and the armhole */, B, T: fp.T, [side]: sideAt, [mid]: cEdge,
        segs: { armhole: [side, 0, ar], shoulder: [side, ar, 1], placket: [mid, 0, 1], neck: ['T', 0, 1], bottom: ['B', 0, 1] } }));
    }
    const at = g.ops.findIndex(q => q.name === 'Shoulder seams');
    g.ops.splice(at < 0 ? 0 : at, 0, { name: 'Sew on the front yokes', machine: 'lock', seam: 'topstitch', lay: true, bring: ids, stitch: ids.flatMap(i => [{ e: i + '.bottom', in: 0.3 }, { e: i + '.bottom', in: 0.9 }]), caught: ids.flatMap(i => ['neck', 'shoulder', 'armhole', 'placket'].map(e => `${i}.${e}`)), note: 'A western yoke: a piece cut to the top of each front, with its lower edge in two curves meeting in a point. Its edge is turned under and laid on the front, then stitched down twice. Its other edges are caught in the shoulder seam, the armhole, the collar and the placket.' });
    if (fab) { const by = g.pieces.find(p => p.id === 'yoke'); if (by) by.fab = fab; }
  }

  // A belt round the waist with a ring buckle. lift: how far off the garment it lies.
  function ringBelt(body, shell, fab, w, lift = 0.8) {
    const y = body.y, at = (th, d) => { const Q = shell(th, y.waist), n = outOf(Q); return [Q[0] + n[0] * d, Q[1], Q[2] + n[2] * d]; }, path = [];
    for (let i = 0; i <= 64; i++) path.push(at(-PI + TAU * i / 64, lift));
    return { piece: withFab(fab, { id: 'belt', name: 'Belt', ribbon: true, width: w, nv: 96, small: true, path }), trim: { ...button('buckle', 'belt', at(0, lift + 0.25), [0, 0, 1], w * 0.62, 'ring'), colour: BRASS } };
  }

  // Slanting welt pockets at the hips, their welts piped in the contrast cloth. surf(th, q): a point on the garment there.
  function pipedWelts(body, surf, fab) {
    const y = body.y, pieces = [];
    for (const sgn of [1, -1]) {
      const path = []; for (let i = 0; i <= 8; i++) { const t = i / 8, P = surf(sgn * lerp(0.62, 1.18, t), lerp(y.waist - 4.5, y.waist - 17, t)), n = outOf(P); path.push([P[0] + n[0] * 0.5, P[1], P[2] + n[2] * 0.5]); }
      pieces.push({ id: 'welt' + (sgn > 0 ? 'L' : 'R'), name: `Piped welt, ${sgn > 0 ? 'left' : 'right'}`, ribbon: true, width: 1.1, nv: 12, small: true, fab, path });
    }
    return { pieces, op: { name: 'Make the piped welt pockets', machine: 'lock', seam: 'topstitch', lay: true, bring: ['weltL', 'weltR'], parts: [{ name: 'Pocket bag', n: 2, w: 20, h: 24, cloth: 'lining' }, { name: 'Bias strip for the piping, contrast cloth', n: 2, w: 20, h: 4 }], note: 'Each pocket mouth is a slit cut on a slant. Its edge is piped with a strip of the plaid cut on the bias, so the checks run diagonally along it; the strip is folded over a cord, stitched to the slit, turned through and stitched in the ditch. The bag is sewn in behind.' } };
  }

  // The jumpsuit on the left: the belted jumpsuit with flared legs, in corduroy, with flapped chest pockets, plaid cuffs turned
  // back on the sleeves, a plaid belt with a brass ring, and piped pockets at the hips.
  function cordjumpsuit(body, fit) {
    const g = tailoredsuit(body, fit, { revers: true }), y = body.y, shell = SF.makeShell(body, { ease: fit.ease, loose: 0.25 }), ls = SF.makeShell(body, { ease: fit.ease + 1.4, loose: 0, full: true });
    const pk = flapPockets(body, shell); g.pieces.push(...pk.pieces); g.trims.push(...pk.trims);
    const z = g.ops.findIndex(q => /front zip/.test(q.name)); g.ops.splice(z < 0 ? 2 : z, 0, ...pk.ops);
    turnedCuffs(body, g, 6, PLAID70);
    const belt = g.pieces.find(p => p.id === 'belt'); belt.fab = PLAID70; belt.name = 'Belt, plaid';
    const bk = g.trims.find(t => t.id === 'buckle'); Object.assign(bk, { style: 'ring', colour: BRASS, r: 1.6 });
    const bo = g.ops.find(q => /thread the belt/.test(q.name)); if (bo) bo.note = 'The belt is cut from the plaid, over a stiff interlining, turned and topstitched along both edges. It threads through a brass ring.';
    const w = pipedWelts(body, ls, PLAID70); g.pieces.push(...w.pieces); g.ops.splice(g.ops.findIndex(q => q.name === 'Waist seam'), 0, w.op);
    return g;
  }

  // The two shirtwaist dresses: a shirt made long, close at the waist and flared below it, belted, with a western yoke, short
  // sleeves with turned-back cuffs, and flapped chest pockets. o.trim: the cloth of the yokes, flaps, cuffs, front band and
  // belt, if not the dress's; o.belt: the belt's cloth; o.band: a strip of o.trim down the button front; o.zipPocket: one zipped
  // pocket on the chest instead of the flapped pair; o.welts: piped welt pockets at the hips, in this cloth; o.brass: brass buttons.
  function shirtwaist(body, fit, o = {}) {
    const y = body.y, flare = fit.flare / 100 * 0.45, g = shirt(body, fit, { loose: 1, hangTop: y.waist, flare, buttons: o.buttons || 8, btnTo: o.btnTo ? o.btnTo(y) : y.waist - 3 });   /* close above the waist; below it the skirt falls straight from the hips, and flares */
    const shell = SF.makeShell(body, { ease: fit.ease, loose: 1, hangTop: y.waist, flare, flareTop: y.waist - 2 });
    if (o.brass) for (const t of g.trims) if (/^btn\d/.test(t.id)) Object.assign(t, { style: 'tack', colour: BRASS });   /* o.brass: brass buttons */
    dropParts(g, ['pocket']);
    westernYokes(g, o.trim);
    if (o.band) {   // a strip of the trim down the buttoned front, over the placket
      const fp = g.pieces.find(p => p.id === 'frontL'), yHem = fp.B(0)[1], thC = fp.L(0)[0], a = q => angX(shell, q, 1.7), top = fp.T(0), aT = a(top[1]), uT = clamp((aT - thC) / (fp.T(1)[0] - thC), 0, 1), qT = fp.T(uT)[1];
      g.pieces.push(withFab(o.trim, { id: 'frontBand', name: 'Front band', chart: fp.chart, grain: 0, nu: 4, nv: 46, layer: (fp.layer || 0) + 1.2, B: lin([thC, yHem], [a(yHem), yHem]), T: lin(top, [a(qT), qT]), L: fp.L, R: fnq(a, yHem, qT) }));
      g.ops.splice(1, 0, { name: 'Sew on the front band', machine: 'lock', seam: 'topstitch', lay: true, bring: ['frontBand'], stitch: [{ e: 'frontBand.l', in: 0.25 }, { e: 'frontBand.r', in: 0.25 }], caught: ['frontBand.t', 'frontBand.b'], note: 'A strip of the contrast cloth is laid over the buttonhole placket, its long edges turned under, and edge-stitched down both sides. Its ends go into the collar seam and the hem.' });
    }
    if (o.zipPocket) {   // a zipped pocket across the left of the chest, under the yoke
      const q = y.bust + 3.2, path = []; for (let i = 0; i <= 6; i++) { const P = shell(lerp(0.32, 0.86, i / 6), q + 0.6 * i / 6), n = outOf(P); path.push([P[0] + n[0] * 0.55, P[1], P[2] + n[2] * 0.55]); }
      g.pieces.push({ id: 'pzip', name: 'Chest pocket zip', kind: 'zip', ribbon: true, width: 1.4, nv: 10, path });
      const P = path[1], n = outOf(P); g.trims.push({ ...button('ppull', 'pzip', [P[0], P[1] - 0.3, P[2]], n, 0.55, 'pull'), colour: BRASS, dir: [0, -1, 0] });
      g.ops.splice(1, 0, { name: 'Set the chest zip pocket', machine: 'lock', seam: 'zip', bring: ['pzip', 'ppull'], parts: [{ name: 'Pocket bag', n: 1, w: 16, h: 30, cloth: 'lining' }], note: 'A slot is cut across the left front, faced, and a short brass zip is stitched in behind it with a zipper foot. The pocket bag hangs inside from the zip tapes.' });
    } else { const pk = flapPockets(body, shell, { fab: o.trim, up: 2.5 }); g.pieces.push(...pk.pieces); g.trims.push(...pk.trims); g.ops.splice(1, 0, ...pk.ops); }
    turnedCuffs(body, g, o.cuff || 4, o.trim);
    const b = ringBelt(body, shell, o.belt || o.trim || null, 3); g.pieces.push(b.piece); g.trims.push(b.trim);
    g.ops.push({ name: 'Make the belt', machine: 'lock', seam: 'topstitch', lay: true, bring: ['belt', 'buckle'], note: 'A strip of cloth folded in four over an interlining and stitched along both edges. Its end goes through a brass ring and is tied off under it, so the belt can be set to any size.' });
    if (o.welts) { const w = pipedWelts(body, shell, o.welts); g.pieces.push(...w.pieces); g.ops.splice(2, 0, w.op); }
    const h = g.ops.find(q => q.name === 'Hem the shirt'); if (h) Object.assign(h, { name: 'Hem the dress', stitch: h.stitch.map(t => ({ ...t, in: 2.5 })), note: 'The hem is turned up twice, 2.5 cm in all, and stitched. On a flared skirt the turned edge is a little longer than the place it lies on; the extra is eased in as it is pressed.' });
    return g;
  }

  // -------- after the owner's photo of four 1970s sequin jumpsuits, all the same cut: skin-tight sequin from neck to ankle, a V
  // that plunges to the middle of the body with a broad rhinestone border ending in a point below it, a rhinestone choker the
  // V hangs from, long sleeves that flare at the wrist into two hanging points, and legs that flare from the knee to the floor.
  const RHINE = { cloth: 'rhinestone', print: 'solid', colour: '#d6d8dc' };
  function discosuit(body, fit) {
    const g = catsuit(body, { ...fit, zip: 2 }, { noCollar: true, shortZip: 0.25, flare: true, bell: fit.bell, bellLen: 15, points: fit.points });
    const y = body.y, H = PI / 2, { shell, chart: tc } = swimChart(body, false) /* as the catsuit's own */, yT = y.neck + 0.2, ynF0 = neckFn(yT, 1.4, 1.5), xN = body.neckR * 1.05, R = 14;
    const yV = lerp(y.under, y.waist, fit.plunge / 100), qTop = ynF0(angX(shell, yT - 1, xN)), yTip = yV - fit.border * 1.4;
    const xv = q => xN * clamp((q - yV) / (qTop - yV), 0, 1), thAt = (q, x) => x <= 0 ? 0 : angX(shell, q, x);
    // the front neckline: level round the neck, then straight down (as seen from the front) to the point of the V and up again.
    // It is sampled evenly along its length, so the steep sides of the V are drawn as finely as the rest.
    const pts = [], N = 30, add = (th, q) => pts.push([th, q]);
    for (let i = 0; i <= 10; i++) { const th = lerp(-H, -thAt(qTop, xN), i / 10); add(th, i === 10 ? qTop : ynF0(th)); }
    for (let i = 1; i <= N; i++) { const q = lerp(qTop, yV, i / N); add(-thAt(q, xv(q)), q); }
    for (let i = N - 1; i >= 0; i--) { const q = lerp(qTop, yV, i / N); add(thAt(q, xv(q)), q); }
    for (let i = 1; i <= 10; i++) { const th = lerp(thAt(qTop, xN), H, i / 10); add(th, ynF0(th)); }
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot((pts[i][0] - pts[i - 1][0]) * R, pts[i][1] - pts[i - 1][1]));
    const neckT = s => { const d = s * cum[cum.length - 1]; let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; const k = clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), 0, 1); return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; };
    // Inside the front, each column runs straight from the waist to its point on the neckline. Only near the sides does it
    // bend in with the armhole: drawn by the plain patch, the armholes' curve carried on right across, pulling the cloth over
    // the V.
    const F = g.pieces.find(p => p.id === 'front');
    Object.assign(F, { T: neckT, nu: 64, fill: (u, v) => { const b = F.B(u), t = F.T(u), th = lerp(b[0], t[0], v), q = lerp(b[1], t[1], v), w = smooth(0.5, H, Math.abs(th));
      return [th + w * (th < 0 ? F.L(v)[0] + H : F.R(v)[0] - H), q]; } });
    // the rhinestone border: a band each side along the V, broadest at its point, where the two meet in a point of their own
    const wT = fit.border * 0.7, wB = fit.border, xOut = q => q >= yV ? xv(q) + lerp(wB, wT, (q - yV) / (qTop - yV)) : Math.max(0.35, wB * Math.pow(clamp((q - yTip) / (yV - yTip), 0, 1), 0.7));
    const inner = fnq(q => thAt(q, xv(q)), yTip, qTop), outer = fnq(q => thAt(q, xOut(q)), yTip, qTop);
    g.pieces.push({ id: 'borderL', name: 'Rhinestone border, left', chart: tc, grain: 0, nu: 8, nv: 40, layer: 1, fab: RHINE, B: lin(inner(0), outer(0)), T: lin(inner(1), outer(1)), L: inner, R: outer });
    g.pieces.push({ id: 'borderR', name: 'Rhinestone border, right', chart: tc, grain: 0, nu: 8, nv: 40, layer: 1, fab: RHINE, B: lin(mir(outer)(0), mir(inner)(0)), T: lin(mir(outer)(1), mir(inner)(1)), L: mir(outer), R: mir(inner) });
    // the choker: a band of rhinestones round the neck, closing with a hook at the back over the zip. At the front it crosses
    // the top of the V, and the border runs up into it.
    const ns = SF.makeShell(body, { ease: 0.7, loose: 0 }), yc1 = y.neck + fit.choker, qb = yT - 1;
    const ring = (th, v) => { const N0 = shell(th, qb), n = outOf(N0), Nb = [N0[0] + n[0] * 0.3, N0[1], N0[2] + n[2] * 0.3], T = ns(th, yc1), k = 1 - Math.pow(1 - v, 1.5); return [lerp(Nb[0], T[0], k), lerp(Nb[1], T[1], v), lerp(Nb[2], T[2], k)]; };
    const c0 = -PI + 0.06, c1 = PI - 0.06;
    g.pieces.push({ id: 'choker', name: 'Rhinestone choker', chart: { orient: 1, f: ring }, grain: 0, nu: 72, nv: 6, layer: 1.2, rot: true, fab: RHINE, B: lin([c0, 0], [c1, 0]), T: lin([c0, 1], [c1, 1]), L: lin([c0, 0], [c0, 1]), R: lin([c1, 0], [c1, 1]) });
    const at = g.ops.findIndex(q => q.name === 'Shoulder seams');
    g.ops.splice(at, 0, { name: 'Sew on the rhinestone border', machine: 'lock', seam: 'topstitch', lay: true, bring: ['borderL', 'borderR'], stitch: ['borderL', 'borderR'].flatMap(id => ['l', 'r', 'b'].map(e => ({ e: `${id}.${e}`, in: 0.3 }))), note: 'The border is satin set with rows of rhinestones, cut as two bands that follow the V and meet in a point below it. Each is laid on the flat front with its inner edge on the neckline and stitched down along its edges between the stones, with a zipper foot so the needle runs beside them. The neckline is cut along the inner edge after.' });
    const fin = g.ops.find(q => q.name === 'Finish the neckline'); if (fin) Object.assign(fin, { stitch: [...fin.stitch.map(t => ({ ...t, rows: 1 })), { e: 'borderL.t', in: 0.3 }, { e: 'borderR.t', in: 0.3 }], note: 'The plunging V and the back of the neck are bound with a narrow strip of plain stretch lining, turned to the inside, since sequins and stones are too scratchy to lie against the skin. The tops of the border are caught in at the shoulders.' });
    g.ops.push({ name: 'Make and attach the choker', machine: 'lock', seam: 'superimposed', bring: ['choker'], stitch: [{ e: 'choker.b', in: 0.3 }, { e: 'choker.t', in: 0.3 }, { e: 'choker.l', in: 0.3 }, { e: 'choker.r', in: 0.3 }], note: 'A stiffened band of the rhinestone satin, lined, stitched round its edges and sewn to the neckline at the sides and back. At the front it bridges the top of the V, so the plunge hangs from it. It closes with a hook and eye at the nape, above the back zip.' });
    const lo = g.ops.find(q => /Overlock|Shoulder seams/.test(q.name)); if (lo && !/Sequins/.test(lo.note)) lo.note = 'Sequin cloth is a stretch mesh with thousands of small discs sewn on. Before a seam is sewn, the sequins inside the seam allowance are crushed or picked off, or the needle breaks on them. ' + lo.note;
    return g;
  }
