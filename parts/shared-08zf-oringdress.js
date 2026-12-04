  // -------- a cut-out mini dress in stretch jersey after the owner's reference photos: a white crop tank and a mottled royal-blue bodycon skirt,
  // held together only by two metal O-rings, one at the centre front and one at the centre back, so that both sides of the waist are bare

  // The top and the skirt are cut from one close shell, the tank's block running on down to the hem; the two big rounded openings at the
  // waist are what is left between the lower edge of the top and the upper edge of the skirt. Seen from the front (or the back), each edge
  // is a curve from the ring out to the side seam, where it runs level: the top's rises from a narrow tip above the ring, the skirt's drops
  // steeply from a narrow tip below it and then sweeps round the hip. Each tip is gathered and passed through the ring.
  // A close skirt that ends below the crotch still has to go round the thighs, which are fuller at the front and at the top than the
  // ellipse that legRoom allows for. The legs' own outlines are taken from the body's surface every half centimetre, from where they part
  // from the hips down; wherever the shell would lie inside one (or less than gap outside it), it is let out, straight out from the
  // middle of the figure, and the cloth then hangs straight down from there: let out only where it touches, it followed the fold under
  // the seat in lumps. The amount is worked out on a grid of angles and
  // half-centimetre rows and read between them.
  function thighClear(body, base, gap = 0.45) {
    const y = body.y, NB = 96, NT = 720, rings = new Map(), top = y.crotch + body.CAPH, jTop = Math.ceil(top * 2), grid = new Map(), hang = new Map();
    const ring = (sgn, j) => { const key = sgn * (j + 1000); let R = rings.get(key); if (R) return R; const q = Math.min(j * 0.5, top), S = body.legSect(Math.min(q, y.crotch)), T = new Float32Array(NB);
      for (let i = 0; i < 4 * NB; i++) { const L = body.lower(sgn, i / (4 * NB), q), dx = sgn * L[0] - S.cx, dz = L[2] - S.cz, r = Math.hypot(dx, dz), f = (Math.atan2(dz, dx) / TAU + 1) % 1 * NB, i0 = Math.floor(f) % NB, i1 = (i0 + 1) % NB; if (r > T[i0]) T[i0] = r; if (r > T[i1]) T[i1] = r; }
      rings.set(key, R = { S, T }); return R; };
    const inside = (j, X, Z) => { const sgn = X >= 0 ? 1 : -1, R = ring(sgn, j), dx = sgn * X - R.S.cx, dz = Z - R.S.cz, f = (Math.atan2(dz, dx) / TAU + 1) % 1 * NB, i0 = Math.floor(f) % NB, i1 = (i0 + 1) % NB; return Math.hypot(dx, dz) < lerp(R.T[i0], R.T[i1], f - Math.floor(f)) + gap * smooth(top, y.crotch, j * 0.5); };
    // how many times further out from the middle the shell has to lie at the angle i·TAU/NT and the height j/2 to clear the legs
    const need = (i, j) => { const key = i * 4096 + j; let s = grid.get(key); if (s !== undefined) return s; const P = base(i * TAU / NT, j * 0.5); s = 1;
      if (inside(j, P[0], P[2])) { let lo = 1, hi = 1.8; for (let k = 0; k < 14; k++) { const m = (lo + hi) / 2; if (inside(j, P[0] * m, P[2] * m)) lo = m; else hi = m; } s = hi; }
      grid.set(key, s); return s; };
    const hung = (i, j) => { i = ((i % NT) + NT) % NT; if (j > jTop) return 1; const key = i * 4096 + j; let s = hang.get(key); if (s === undefined) { s = Math.max(need(i, j), hung(i, j + 1)); hang.set(key, s); } return s; };
    // and that, smoothed over three centimetres up and down, so that the cloth leaves the seat in a curve and not at a corner
    const soft = new Map(), sm = (i, j) => { i = ((i % NT) + NT) % NT; const key = i * 4096 + j; let s = soft.get(key); if (s === undefined) { let a = 0, w = 0; for (let d = -6; d <= 6; d++) { const k = 7 - Math.abs(d); a += k * hung(i, j + d); w += k; } soft.set(key, s = a / w); } return s; };
    return (th, q) => {
      const P = base(th, q); if (q > top + 3.5) return P;
      const u = (th / TAU - Math.floor(th / TAU)) * NT, i = Math.floor(u), a = u - i, j = Math.floor(q * 2), b = q * 2 - j, s = lerp(lerp(sm(i, j), sm(i + 1, j), a), lerp(sm(i, j + 1), sm(i + 1, j + 1), a), b);
      return s > 1 ? [P[0] * s, P[1], P[2] * s] : P;
    };
  }
  function oringcutoutdress(body, fit) {
    const y = body.y, H = PI / 2, WHITE = { cloth: 'jersey', print: 'solid', colour: '#f3f3f0' }, pieces = [], trims = [];
    const yHem = Math.max(y.knee + 6, y.crotch - fit.length), rr = fit.ring / 2, bar = 0.62 * rr /* each tip runs in behind the ring's wire, where it is folded back */, w0 = 0.7 * rr;   // each tip is gathered to the width of the ring's inside
    const shell = thighClear(body, legRoom(body, SF.makeShell(body, { ease: fit.ease, loose: 0.1, hangTop: y.waist, soft: true, full: true })));
    const B = softBlock(body, { shell, yHem, neck: fit.neck, neckB: 9, nk: 3.4, lift: 0.2, NR: 200, legs: true, tank: { share: 0.86, low: 2 } });
    // the edges at the side seams, and the rings between them; the back ring sits a little lower than the front one
    const yW = Math.min(B.yU - 4, y.under - fit.top), yB = Math.max(yHem + 12, y.waist - fit.cut), yRF = clamp((yW + yB) / 2, yB + bar + 2, yW - bar - 2), yRB = clamp(yRF - 1.5, yB + bar + 2, yW - bar - 2);
    // an edge seen head-on: from the tip, x0 out from the middle at height q0, out to the side seam xS, where it is level at height q1.
    // It leaves the tip straight up (or down), as the gathered point does, and turns out from it in a round curve: c, how long it keeps
    // close to the tip; p, how soon it then runs level. The corners of the tip are rounded over the first f cm.
    const f = 0.9, round = d => d <= 0 ? 0 : d < f ? d * d / (2 * f) : d - f / 2;
    const edge = (q0, q1, xS, p, c) => x => q0 + (q1 - q0) * Math.pow(1 - Math.pow(1 - clamp(round(x - w0) / (xS - w0 - f / 2), 0, 1), p), 1 / c);
    const xS = q => B.shell(H, q)[0];
    const topF = B.line(false, edge(yRF + bar, yW, xS(yW), 2.2, 1.6)), topB = B.line(true, edge(yRB + bar, yW, xS(yW), 2.2, 1.6));
    const skF = B.line(false, edge(yRF - bar, yB, xS(yB), 2.6, 2)), skB = B.line(true, edge(yRB - bar, yB, xS(yB), 2.6, 2));
    pieces.push(B.cell('topF', 'Top, front', { v0: topF, nu: 90, names: { b: 'hem' }, fab: WHITE }), B.cell('topB', 'Top, back', { back: true, v0: topB, nu: 90, names: { b: 'hem' }, fab: WHITE }));
    pieces.push(B.cell('skirtF', 'Skirt, front', { v1: skF, nu: 110, names: { t: 'top' }, level: true }), B.cell('skirtB', 'Skirt, back', { back: true, v1: skB, nu: 110, names: { t: 'top' }, level: true }));
    // the rings, their wire level with the cloth, so that each tip runs into it
    for (const [id, host, back, q] of [['ringF', 'topF', false, yRF], ['ringB', 'topB', true, yRB]]) { const P = B.shell(back ? PI : 0, q), n = [0, 0, back ? -1 : 1]; trims.push({ ...button(id, host, [0, q, P[2] + n[2] * (0.1 - 0.35)], n, rr, 'ring'), colour: '#cfd3d9' }); }
    const LR = f => ['L', 'R'].flatMap(f), WT = '#e9e8e3';   // the top is sewn in white thread
    const ops = [
      { name: 'Shoulder seams of the top', thread: WT, machine: 'overlock4', seam: 'superimposed', bring: ['topF', 'topB'], joins: LR(s => [J(`topF.sh${s}`, `topB.sh${s}`, 0.3)]), note: 'Short seams on top of the wide straps, with clear elastic caught in so that they cannot stretch out of shape.' },
      { name: 'Side seams of the top', thread: WT, machine: 'overlock4', seam: 'superimposed', joins: LR(s => [J(`topF.side${s}`, `topB.side${s}`, 0.2)]), note: 'From under the arm down to the lower edge, which is only just below the bust there.' },
      { name: 'Bind the neck and the armholes', thread: WT, machine: 'cover', seam: 'hem', stitch: ['topF.neck', 'topB.neck', ...LR(s => [`topF.arm${s}`, `topB.arm${s}`])].map(e => ({ e, in: 0.6, rows: 2 })), note: 'A narrow strip of the same jersey is folded over each edge by a binder on the coverstitch machine and stitched down in one pass, so the low scoop in front, the scoop behind and the armholes all have a smooth, narrow edge that stretches with the cloth.' },
      { name: 'Turn the lower edge of the top', thread: WT, machine: 'cover', seam: 'hem', stitch: ['topF.hem', 'topB.hem'].map(e => ({ e, in: 0.5, rows: 2 })), note: 'Turned under once and coverstitched, from the side seams down to the point in the middle of the front and of the back.' },
      { name: 'Side seams of the skirt', machine: 'overlock4', seam: 'superimposed', bring: ['skirtF', 'skirtB'], joins: LR(s => [J(`skirtF.side${s}`, `skirtB.side${s}`, 0.2)]), note: 'The skirt is cut smaller than the hips and stretches on, so it needs no darts or zip.' },
      { name: 'Turn the top edge of the skirt', machine: 'cover', seam: 'hem', stitch: ['skirtF.top', 'skirtB.top'].map(e => ({ e, in: 0.5, rows: 2 })), note: 'The edge that curves up from the hips to the point under each ring, turned under once and coverstitched.' },
      { name: 'Hem the skirt', machine: 'cover', seam: 'hem', stitch: ['skirtF.hem', 'skirtB.hem'].map(e => ({ e, in: 1.5, rows: 2 })), note: 'Turned up once at mid-thigh.' },
      { name: 'Join the top and the skirt through the rings', machine: 'bartack', seam: 'bartack', bring: ['ringF', 'ringB'], note: 'The point of the top and the point of the skirt are each gathered up, put through the ring from either side, folded back on themselves and bartacked. The two rings, one in front and one behind, are all that holds the top and the skirt together.' },
    ];
    return { pieces, trims, ops };
  }
