  // -------- gloves
  // The hand as the page draws it (smoothHandBase in ui-03-figure.js): round cones melted into each other, in the hand's own frame
  // (wrist at the origin, fingers along +y, the palm towards +x, the thumb towards +z), 19.15 cm from the wrist to the tip of the
  // middle finger. The same shape here as a distance, so a glove can be laid over it. thumbTo: only so much of the thumb, in cm from
  // where it starts, as the rest has a piece of its own; fingers: leave the four fingers out.
  function handDistance(specs, { thumbTo = Infinity, fingers = true } = {}) {
    const D = PI / 180, smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    const cone = (a, b, ra, rb) => { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, dd = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / dd; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t; return Math.sqrt(ex * ex + ey * ey + ez * ez) - (ra + (rb - ra) * t); }; };
    const finger = ([base, yaw0, lean0, lens, rs, bends0], upTo = Infinity) => {
      const yaw = yaw0 * D, ends = lens.map((L, i) => lens.slice(0, i + 1).reduce((s, v) => s + v, 0)), T = ends[lens.length - 1], N = 22, rad = SF.pchip([0, 1.8, ...ends], [rs[0] * 0.6, rs[0] * 0.93, ...rs.slice(1)]), dir = SF.fingerDir(lean0 * D, lens, bends0.map(v => v * D)), out = [], mid = [0, 0, 0]; let p = base;
      for (let i = 0; i < N; i++) { const a = dir(T * (i + 0.5) / N), L = T / N, q = [p[0] + Math.sin(a) * L, p[1] + Math.cos(a) * Math.cos(yaw) * L, p[2] + Math.cos(a) * Math.sin(yaw) * L]; if (L * i < upTo) out.push(cone(p, q, rad(L * i), rad(L * (i + 1)))); p = q; if (i === N >> 1) for (let k = 0; k < 3; k++) mid[k] = q[k]; }
      const far = T / 2 + T / N + rs[0];
      return (x, y, z) => { const gap = Math.sqrt((x - mid[0]) ** 2 + (y - mid[1]) ** 2 + (z - mid[2]) ** 2) - far; if (gap > 2) return gap; let d = 1e9; for (const c of out) { const e = c(x, y, z); if (e < d) d = e; } return d; };
    };
    const F = specs.map((s, n) => finger(s, n === 4 ? thumbTo : Infinity)), armA = y => lerp(3, 2.1, smooth(-16, 0.3, y)), armB = y => lerp(3, 2.7, smooth(-16, 0.3, y));
    const palm = [cone([0, 1.6, 0.95], [0, 8.6, 2.8], 1.2, 0.95), cone([0, 1.6, 0.35], [0, 9.0, 0.95], 1.2, 0.97), cone([0, 1.6, -0.35], [0, 8.7, -0.95], 1.2, 0.93), cone([0.05, 1.6, -0.95], [0.1, 8.0, -2.65], 1.2, 0.84),
      cone([0.35, 2.4, 1.5], [0.6, 4.6, 2.6], 1.1, 1.05), cone([0.35, 2.8, -1.5], [0.25, 5.2, -2.1], 0.95, 0.8)];
    const wrist = (x, y, z) => { const u = smooth(-2, 3, y), in_ = smooth(-0.5, 7.5, y), a = lerp(lerp(armA(y), 1.45, u), 0.2, in_), b = lerp(lerp(armB(y), 2.45, u), 0.3, in_); return Math.max((Math.sqrt(x * x / (a * a) + z * z / (b * b)) - 1) * Math.min(a, b), y - 7); };
    return (x, y, z) => {
      if (y < -3) return wrist(x, y, z);
      let d = palm[0](x, y, z); for (let i = 1; i < palm.length; i++) d = smin(d, palm[i](x, y, z), 1.0);
      d = smin(d, wrist(x, y, z), 1.6);
      if (fingers) { let g = 1e9; for (let i = 0; i < 4; i++) g = Math.min(g, F[i](x, y, z)); d = smin(d, g, 0.9); }
      return thumbTo > 0 ? smin(d, F[4](x, y, z), 1.4) : d;
    };
  }

  // Where the hand is, as the page places it (handPlace and smoothHand in the page): put(p) takes a point of the hand's own frame
  // to the figure. Up the forearm (y < 0) the drawn hand is fitted to the arm's own section and stretched to the arm's length;
  // past the wrist it bends as the pose bends the wrist. The fingers are curled as the pose curls them, to the nearest 10 %.
  function handPlace(body, sgn) {
    const D = PI / 180, f = body.handFrame(sgn, false), kh = body.handLen / 19.15, ky = body.armCuff / (16 * kh), om = body.pose('wrist', sgn) * D, si = body.pose('wristSide', sgn) * D;
    const armA = y => lerp(3, 2.1, smooth(-16, 0.3, y)), armB = y => lerp(3, 2.7, smooth(-16, 0.3, y));
    const sec = v => { const t = body.armLen + v * kh, r = body.armR(t) / kh, o = body.armOval(t); return [r * o[0], r * o[1]]; };
    const fit = y => { const v = Math.min(y, 0), S = sec(v * ky), k = smooth(-1, 5, y); return [lerp(S[0] / armA(v), 1, k), lerp(S[1] / armB(v), 1, k)]; };
    const turn = (v, k) => { const a = om * k, c = si * k, y = v[1] * Math.cos(c) - v[2] * Math.sin(c), z = v[1] * Math.sin(c) + v[2] * Math.cos(c); return [v[0] * Math.cos(a) + y * Math.sin(a), -v[0] * Math.sin(a) + y * Math.cos(a), z]; };
    const put = p => { const s = fit(p[1]), q = [p[0] * s[0], p[1] * (p[1] < 0 ? ky : 1), p[2] * s[1]], k = q[1] < -1.5 ? 0 : smooth(-1.5, 1, q[1]), r = (om || si) && k ? turn(q, k) : q; return [0, 1, 2].map(i => f.c[i] + kh * (r[0] * f.x[i] + r[1] * f.y[i] + r[2] * f.z[i])); };
    const specs = SF.handFingers(Math.round(body.pose('fingers', sgn) / 10) * 10, Math.round(body.pose('fingerRing', sgn) / 10) * 10);
    // which way round the arm a bearing of the hand's frame is: phi = 0 faces the palm, PI / 2 the thumb's side
    const w = body.armFrame(sgn, body.armLen).w, s = Math.sign(f.z[0] * w[0] + f.z[1] * w[1] + f.z[2] * w[2]) || 1;
    return { kh, ky, put, specs, s };
  }

  const memo = f => { const m = new Map(); return (p, q) => { const k = Math.round(p * 1e4) + ',' + Math.round(q * 1e4); let v = m.get(k); if (!v) { v = f(p, q); m.set(k, v); } return v; }; };

  // A glove on one hand. o:
  //   arm: how far up the arm it reaches, in cm above the wrist; top: where the hand part ends, in the hand's frame, at each bearing phi
  //   (10.8 for a glove with fingers: a little past the knuckles, so it lies over the fingers' own pieces where they start; mitten: on over the fingers, as a mitten); fingers: [from, to] of each finger, in cm of the hand's
  //   frame along it (to: Infinity for the whole finger, closed at the tip), or null for none; thumb likewise;
  //   ease: how far off the skin, in cm; flare(t): more ease up the arm, t cm above the wrist; layer.
  function glovePieces(body, sgn, o) {
    const H = handPlace(body, sgn), { kh, ky, put, specs } = H, side = sgn > 0 ? 'left' : 'right', S = sgn > 0 ? 'L' : 'R', ease = o.ease ?? 0.15, off = ease / kh, pieces = [];
    const flare = o.flare || (() => 0);
    // the hand and the arm: bearing phi round the hand (the seam on the little finger's side), y along it in the hand's frame
    const FF = handDistance(specs, { thumbTo: 3 });   /* the fingers are in it, so the hand's edge closes between them, and a mitten goes on over them; and the root of the thumb, so no skin shows where the thumb comes out */
    const ray = (y, phi) => { const c = Math.cos(phi), s = Math.sin(phi), ox = 0.15, at = r => FF(ox + c * r, y, s * r) - off; let r = 7.5; while (r > 0.05 && at(r) > 0) r -= 0.12; let a = Math.max(0, r), b = r + 0.12; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (at(m) <= 0) a = m; else b = m; } return [ox + c * a, y, s * a]; };
    const arm = (phi, y) => { const t = Math.max(1, body.armLen + y * ky * kh), up = body.armLen - t, r = body.armR(t), ov = body.armOval(t), th = Math.atan2(H.s * Math.sin(phi) / ov[1], -Math.cos(phi) / ov[0]); return body.armPoint(sgn, th, t, r + ease + flare(up)); };
    const hand = (phi, y) => y < -1.6 ? arm(phi, y) : y > -0.8 ? put(ray(y, phi)) : lerp3(arm(phi, y), put(ray(y, phi)), smooth(-1.6, -0.8, y));
    const yBot = -(o.arm ?? 2) / (ky * kh), a0 = -PI / 2, a1 = 1.5 * PI, top = o.top || (() => 10.8);
    pieces.push({ id: 'hand' + S, name: `${o.name || 'Glove'}, ${side} hand`, chart: { orient: sgn, face: sgn, f: memo(hand) }, grain: 0, nu: 48, nv: Math.max(30, Math.round((o.arm ?? 2) * 1.2) + 24), layer: o.layer || 0,
      covers: { arm: o.arm ?? 2, whole: !o.openTop && (!!o.mitten || (!o.top && !!o.fingers && o.fingers[1] === Infinity && !!o.thumb && o.thumb[1] === Infinity)) },   /* for the page: how far up the arm it goes, and whether it closes over the whole hand */
      B: lin([a0, yBot], [a1, yBot]), T: fnp(a0, a1, top), L: lin([a0, yBot], [a0, top(a0)]), R: lin([a1, yBot], [a1, top(a1)]), segs: { cuff: ['B', 0, 1], top: ['T', 0, 1], sideA: ['L', 0, 1], sideB: ['R', 0, 1] } });
    // the fingers and the thumb: bearing psi round each, s along it from where it starts in the palm
    const names = ['index finger', 'middle finger', 'ring finger', 'little finger', 'thumb'], ids = ['Index', 'Middle', 'Ring', 'Little', 'Thumb'];
    specs.forEach((spec, n) => {
      const span = n === 4 ? o.thumb : o.fingers; if (!span) return;
      const [base, yaw0, lean0, lens, rs, bends0] = spec, Dg = PI / 180, yaw = yaw0 * Dg, ends = lens.map((L, i) => lens.slice(0, i + 1).reduce((s, v) => s + v, 0)), T = ends[2], rad = SF.pchip([0, 1.8, ...ends], [rs[0] * 0.6, rs[0] * 0.93, ...rs.slice(1)]), dir = SF.fingerDir(lean0 * Dg, lens, bends0.map(v => v * Dg));
      const NS = 120, C = [base], A = [dir(0)]; { let p = base; for (let i = 0; i < NS; i++) { const a = dir(T * (i + 0.5) / NS), L = T / NS; p = [p[0] + Math.sin(a) * L, p[1] + Math.cos(a) * Math.cos(yaw) * L, p[2] + Math.cos(a) * Math.sin(yaw) * L]; C.push(p); A.push(dir(T * (i + 1) / NS)); } }
      const Rend = rs[3] + off, closed = span[1] === Infinity, s0 = span[0], s1 = closed ? T + 0.97 * Rend : Math.min(span[1], T), e2 = [0, -Math.sin(yaw), Math.cos(yaw)];
      const at = (psi, s) => {
        const sc = clamp(s, 0, T), k = Math.min(NS - 1, Math.floor(sc / T * NS)), w = sc / T * NS - k, P = lerp3(C[k], C[k + 1], w), a = lerp(A[k], A[k + 1], w), d = [Math.sin(a), Math.cos(a) * Math.cos(yaw), Math.cos(a) * Math.sin(yaw)], e1 = [Math.cos(a), -Math.sin(a) * Math.cos(yaw), -Math.sin(a) * Math.sin(yaw)];
        const x = Math.max(0, s - T) / Rend, r = rad(sc) + off, r1 = s > T ? Rend * Math.sqrt(Math.max(0, 1 - x * x)) : r, r2 = s > T ? Rend * (1 - 0.3 * x * x) : r, ex = Math.max(0, s - T);
        return put([0, 1, 2].map(i => P[i] + d[i] * ex + e1[i] * r1 * Math.cos(psi) + e2[i] * r2 * Math.sin(psi)));
      };
      const b0 = PI / 2, b1 = PI / 2 + TAU, id = ids[n].toLowerCase() + S;
      pieces.push({ id, name: `${o.name || 'Glove'}, ${side} ${names[n]}`, chart: { orient: sgn, face: sgn, f: memo(at) }, grain: PI, nu: 24, nv: closed ? 30 : 14, layer: (o.layer || 0) + 0.2, small: true,
        B: lin([b0, s0], [b1, s0]), T: lin([b0, s1], [b1, s1]), L: lin([b0, s0], [b0, s1]), R: lin([b1, s0], [b1, s1]), segs: { base: ['B', 0, 1], end: ['T', 0, 1], sideA: ['L', 0, 1], sideB: ['R', 0, 1] }, fingerOf: closed ? 'closed' : 'open' });
    });
    return pieces;
  }

  // A pair of gloves, with the steps that make them. o as glovePieces, and: what (the name of the pair, for the steps), cuff: 'hem'
  // (turned and stitched), 'rib' (a knitted cuff), 'raw' (cut edge, as leather may be left); buttons: so many at the inside of the
  // wrist, on a slit; snap: a strap with a snap across the back of the wrist; stitch: 'lock' or 'overlock4' (knits), 'pique' (leather).
  function gloves(body, o) {
    const pieces = [...glovePieces(body, 1, o), ...glovePieces(body, -1, o)], trims = [], fing = pieces.filter(p => p.fingerOf), hands = pieces.filter(p => p.id.startsWith('hand'));
    const m = o.machine || 'lock', leather = o.leather;
    const ops = [{ name: 'Close the hand', machine: m, seam: 'superimposed', bring: hands.map(p => p.id), joins: hands.map(p => J(p.id + '.sideA', p.id + '.sideB', 0.4)), note: leather ? 'The trank, the one piece that goes round the hand, is cut from the skin with the stretch across the hand, never along it, and is closed on the little finger\'s side with a fine seam.' : 'The piece that goes round the hand is closed on the little finger\'s side.' }];
    if (fing.length) {
      ops.push({ name: o.mitten ? 'Close the thumbs' : 'Close the fingers', machine: m, seam: 'superimposed', bring: fing.map(p => p.id), joins: fing.map(p => J(p.id + '.sideA', p.id + '.sideB', 0.3)), note: leather ? 'Each finger is a narrow tube sewn by hand or on a glove machine with a piqué seam: one edge lapped over the other and stitched through both, so no seam lies inside to press on the finger.' : 'Each finger is a narrow tube, closed down its side.' });
      const closed = fing.filter(p => p.fingerOf === 'closed'), open = fing.filter(p => p.fingerOf === 'open');
      if (closed.length) ops.push({ name: 'Close the tips', machine: m, seam: 'superimposed', stitch: closed.map(p => ({ e: p.id + '.end', in: 0.2 })), note: 'The end of each finger is pinched together and stitched across, front to back, which rounds it off over the fingertip.' });
      if (open.length) ops.push({ name: 'Bind the open ends', machine: m, seam: leather ? 'edge' : 'hem', stitch: open.map(p => ({ e: p.id + '.end', in: 0.3 })), note: leather ? 'The ends of the cut-off fingers are left as cut, or edged with a row of stitching to stop them stretching.' : 'The ends of the cut-off fingers are turned in and stitched.' });
      ops.push({ name: o.mitten ? 'Set in the thumbs' : 'Set in the fingers and thumbs', machine: m, seam: 'superimposed', stitch: [...fing.map(p => ({ e: p.id + '.base', in: 0.3 })), ...(o.mitten ? [] : hands.map(p => ({ e: p.id + '.top', in: 0.3 })))], note: 'Each finger is sewn into its opening in the hand, and the thumb into its hole on the palm side, set so that it lies forward as a thumb rests.' });
    }
    if (!fing.length || o.mitten || o.openTop) ops.push({ name: o.mitten ? 'Close the top of the mitten' : 'Finish the top', machine: m, seam: o.mitten ? 'superimposed' : 'hem', stitch: hands.map(p => ({ e: p.id + '.top', in: 0.3 })), note: o.mitten ? 'The top is gathered in over the fingers and closed.' : 'The edge across the knuckles is turned in and stitched, or left cut on leather.' });
    const cuff = o.cuff || 'hem';
    ops.push({ name: cuff === 'rib' ? 'Knit on the cuffs' : 'Finish the cuffs', machine: cuff === 'rib' ? 'overlock4' : 'lock', seam: cuff === 'rib' ? 'elastic' : cuff === 'raw' ? 'edge' : 'hem', stitch: hands.map(p => ({ e: p.id + '.cuff', in: 0.5 })), note: cuff === 'rib' ? 'A tube of rib knitted on, which holds the glove at the wrist.' : cuff === 'raw' ? 'Leather does not fray: the top edge is left as cut, with a row of stitching near it.' : 'The top edge is turned in once and stitched.' });
    if (o.buttons) {
      for (const sgn of [1, -1]) { const S = sgn > 0 ? 'L' : 'R', H = handPlace(body, sgn), ch = pieces.find(p => p.id === 'hand' + S).chart; for (let k = 0; k < o.buttons; k++) { const up = 1.2 + 2.2 * k, P = ch.f(0.35, -up / (H.ky * H.kh)), C = body.armPoint(sgn, 0, body.armLen - up, 0), n = norm(sub(P, C)); trims.push({ ...button('btn' + S + (k + 1), 'hand' + S, P, n, 0.32, 'sewn'), colour: o.buttonColour || '#f3eee4' }); } }   /* up the inside of the wrist, a little towards the thumb */
      ops.push({ name: 'Sew on the buttons', machine: 'buttonsew', seam: 'button', bring: trims.map(t => t.id), note: `A short slit is left open at the inside of each wrist, so the hand goes in, and closed with ${o.buttons === 1 ? 'a button' : o.buttons + ' small buttons'} through worked loops.` });
    }
    if (o.snap) {
      const st = []; for (const sgn of [1, -1]) { const S = sgn > 0 ? 'L' : 'R', P = pieces.find(p => p.id === 'hand' + S).chart.f(PI, -0.4), C = body.armPoint(sgn, PI, body.armLen, 0), n = norm(sub(P, C)); st.push({ ...button('snap' + S, 'hand' + S, P, n, 0.45, 'snap'), colour: o.snapColour || '#b8b8bc' }); }
      trims.push(...st); ops.push({ name: 'Set the snaps', machine: 'buttonsew', seam: 'button', bring: st.map(t => t.id), note: 'A short slit at the back of the wrist, with a tab across it closed by a press stud.' });
    }
    return { pieces, trims, ops };
  }
