// ============================================================ tests
(() => {
  const forms = () => Object.entries(SF.FORMS).map(([k, f]) => [k, f]);
  const extremes = () => {
    const out = [];
    for (const [k, f] of forms()) {
      out.push([k + ' default', f]);
      const lo = { ...f }, hi = { ...f };
      for (const m of [...SF.MEASURES, ...SF.SHAPE, ...SF.BUST, ...SF.LEGS]) { lo[m.key] = m.min; hi[m.key] = m.max; }
      out.push([k + ' smallest', lo], [k + ' largest', hi]);
    }
    return out;
  };
  SewTests.add('body: tape girths equal the measurements', () => {
    for (const [label, M] of extremes()) {
      const b = SF.makeBody(M);
      assertNear(b.girth(b.y.bust), M.chest, 0.5, label + ' chest');
      assertNear(b.girth(b.y.waist), M.waist, 0.5, label + ' waist');
      assertNear(b.girth(b.y.hip), M.hip, 0.5, label + ' hip');
      assert(b.y.crotch < b.y.hip && b.y.hip < b.y.waist && b.y.waist < b.y.bust && b.y.bust < b.y.armpit && b.y.armpit < b.y.shoulder && b.y.shoulder < b.y.neck, label + ' level order');
    }
  });
  SewTests.add('body: a girth typed in from a tape measure is the girth of the figure', () => {
    for (const F of [SF.FORMS.w, SF.FORMS.m, SF.FORMS.wl]) for (const d of SF.TAPE) {
      const want = SF.tapeOf(SF.makeBody(F))[d.key] * 1.06, got = SF.tapeOf(SF.makeBody({ ...F, [d.key]: want }))[d.key];
      assertNear(got, want, 0.02 * want, `${F.name} ${d.label}`);
    }
  });
  SewTests.add('body: each cheek rounds under in an arc, not along a level line', () => {
    for (const F of [SF.FORMS.w, SF.FORMS.m, SF.FORMS.wl]) {
      const b = SF.makeBody(F), end = d => { let yy = b.seatY; while (yy > b.y.crotch - 14 && b.seat(Math.PI - d, yy) > 0.02) yy -= 0.05; return yy; };
      const mid = end(b.seatTh), inner = end(b.seatTh * 0.35); assert(inner > mid + 1, `${F.name}: the fold is ${(inner - mid).toFixed(1)} cm higher beside the cleft than under the cheek`);
    }
  });
  SewTests.add('body: bust parameters move the bust without changing the bust girth', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, bust: 7, bustDist: 22, bustHeight: 3, bustSpread: 130, bustLow: 8 });
    assertNear(b.girth(b.y.bust), F.chest, 0.5, 'girth kept'); assertNear(b.y.bust - a.y.bust, 3, 1e-9, 'height');
    assert(b.bustTh > a.bustTh, 'wider apart'); assertNear(b.bump(b.bustTh, b.y.bust), 7, 1e-9, 'projection at the bust point'); assert(b.bump(b.bustTh, b.y.bust - 6) > a.bump(a.bustTh, a.y.bust - 6) * 2, 'fuller below');
    assertNear(a.girth(a.y.under), F.chest * F.underRatio / 100, 0.5, 'under-bust girth');
  });
  SewTests.add('body: the bust is the same whichever way the angle is counted', () => {
    const b = SF.makeBody(SF.FORMS.w), p = b.torso(-b.bustTh, b.y.bust), q = b.torso(2 * Math.PI - b.bustTh, b.y.bust);
    assertNear(p[0], q[0], 1e-9); assertNear(p[2], q[2], 1e-9); assert(b.bump(2 * Math.PI - b.bustTh, b.y.bust) > 3, 'right breast at 2π − θ');
  });
  SewTests.add('pose: moving the arms and feet never changes a cut piece', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, armOut: 86, armFwd: 40, elbow: 90, stance: 100, armTwist: 40, forearmTurn: 60, wrist: 30, fingers: 70, thighFwd: 20, kneeBend: 50, ankleBend: 15 });
    for (const [i, id] of SewTests.garments().entries()) {
      if (!SewTests.mine(i)) continue;
      const ga = SF.buildGarment(id, a, {}), gb = SF.buildGarment(id, b, {});
      for (const p of ga.pieces) { const q = gb.byId[p.id]; assertNear(q.w, p.w, 0.05, `${id} ${p.id} width`); assertNear(q.h, p.h, 0.05, `${id} ${p.id} height`); assertNear(q.area, p.area, 0.5 + p.area * 0.002, `${id} ${p.id} area`); }
    }
    const h0 = a.armPoint(1, 0, a.armLen), h1 = b.armPoint(1, 0, b.armLen);
    assert(h1[1] > h0[1] + 20 && h1[2] > h0[2] + 10, 'the hand goes up and forwards'); const sb = SF.makeBody({ ...F, stance: 100 }), S0 = a.legSect(a.y.ankle), k0 = [S0.cx, a.y.ankle, S0.cz], k1 = sb.poseLeg(1, k0), piv = [a.pivX, a.y.crotch + 8];
    assertNear(2 * (k1[0] - k0[0]), F.inseam, 0.6, 'feet one inside-leg length further apart at 100 %');   // near: the pivot is half the hip's width at the crotch, which the seat takes a little from
    assertNear(Math.hypot(k1[0] - piv[0], k1[1] - piv[1]), Math.hypot(k0[0] - piv[0], k0[1] - piv[1]), 1e-6, 'the leg keeps its length');
    assert(sb.hipDrop > 5 && a.hipDrop === 0, 'the hips come down');
  }, true);
  SewTests.add('body: smooth front across the hip and thigh join', () => {
    for (const M of Object.values(SF.FORMS)) {
      const b = SF.makeBody(M), c = b.y.crotch, a = b.sect(c, true).a;
      // Across a 1 cm span, a change of slope must not pull the midpoint
      // more than 0.35 mm off the chord. Sample both ways across the old diagonal.
      const depth = (x, y) => b.legSurf(x, y, false);
      const start = M.sex === 'Man' ? 4 : 2;   // outside the male front fullness
      for (let i = start; i <= 8; i++) for (let y = c - 1; y <= c + 5.5; y += 0.25) {
        const x = a * i / 10, z = depth(x, y);
        const across = (depth(x - 0.5, y) + depth(x + 0.5, y)) / 2;
        const up = (depth(x, y - 0.5) + depth(x, y + 0.5)) / 2;
        assert(Math.max(Math.abs(across - z), Math.abs(up - z)) < 0.035, M.name + ': ridge at ' + x + ', ' + y);
      }
    }
  });
  SewTests.add('body: a wide stance keeps the hip smooth and the inner thighs joined at the top', () => {
    for (const M of Object.values(SF.FORMS).filter(m => m.sex === 'Woman')) {
      const rest = SF.makeBody(M), c = rest.y.crotch;
      const b = SF.makeBody({ ...M, stance: 70, stanceR: 0 });
      const swing = q => b.leg(1, 0.5, q)[0] - rest.leg(1, 0.5, q)[0];
      assert(swing(c) < 1.6 && swing(c - 12) > 4, M.name + ': turn below the hip');
      assertNear(swing(c + b.CAPH), 0, 1e-8, 'fixed hip');
      for (const p of [0, 0.04, 0.96, 1]) {
        const L = b.leg(1, p, c - 1.5), R = b.leg(-1, p, c - 1.5);
        assert(Math.hypot(...SF.vec.sub(L, R)) < 0.01, M.name + ': no split in the shared strip');
      }
      assert(b.leg(1, 0, c - 3.5)[0] > 0.5, M.name + ': thighs part just below the strip');
    }
  });
  SewTests.add('pose: the thigh swings the knee forwards, the knee takes the shin back, the ankle points the toes', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), y = a.y, c = yy => { const S = a.legSect(yy); return [S.cx, yy, S.cz]; };
    const t = SF.makeBody({ ...F, thighFwd: 90 }), k = SF.makeBody({ ...F, kneeBend: 90 }), n = SF.makeBody({ ...F, ankleBend: 40 });
    const K1 = t.poseLeg(1, c(y.knee)); assert(K1[2] > c(y.knee)[2] + 0.8 * (a.yPiv - y.knee) && K1[1] > a.yPiv - 8, 'thigh 90: the knee comes forwards to hip height');
    const A1 = k.poseLeg(1, c(y.ankle)); assert(A1[2] < c(y.ankle)[2] - 0.8 * (y.knee - y.ankle) && Math.abs(A1[1] - y.knee) < 6, 'knee 90: the shin points backwards');
    const toe = [c(y.ankle)[0], 1, c(y.ankle)[2] + 15], T1 = n.poseLeg(1, toe); assert(T1[1] < toe[1] - 4 || T1[2] < toe[2] - 2, 'ankle 40: the toes go down');
    for (const b of [t, k, n]) for (const yy of [y.crotch + a.CAPH + 1, y.waist, y.bust]) { const P = [3, yy, 5]; assertNear(b.poseLeg(1, P)[1], yy, 1e-9, 'nothing above the hip moves'); }
    const M = SF.makeBody({ ...F, thighFwd: 30, kneeBend: 60, ankleBend: 20 }); for (const yy of [y.knee - 10, y.knee, y.ankle - 2]) { const S = a.legSect(yy), L = M.poseLeg(1, [S.cx + 1, yy, S.cz]), R = M.poseLeg(-1, [-S.cx - 1, yy, S.cz]); assertNear(L[0], -R[0], 1e-9, 'mirrored x'); assertNear(L[1], R[1], 1e-9, 'mirrored y'); assertNear(L[2], R[2], 1e-9, 'mirrored z'); }
    const B = SF.makeBody({ ...F, kneeBend: 140 }), back = yy => { const S = a.legSect(yy); return B.poseLeg(1, [S.cx, yy, S.cz - S.rz]); };
    const gap = Math.hypot(...back(y.knee + 8).map((v, i) => v - back(y.knee - 8)[i])); assert(gap > 2, `knee 140: the back of the knee keeps a gap (${gap.toFixed(1)} cm)`);
    assert(SF.makeBody({ ...F, stance: 40 }).footFrame(1) === null && k.footFrame(1).R.length === 9, 'a foot frame only for the new joints');
  }, true);
  // the heel and the toe of a bare foot, as the body stands on them (its hipDrop is the lowest of these)
  const soles = (b, sgn) => { const S = b.legSect(b.y.ankle), L = b.M.footLen || 0.152 * b.M.height, at = dz => b.poseLow(sgn, [sgn * S.cx, 0, S.cz + dz]); return { heel: at(-0.25 * L), toe: at(0.72 * L) }; };
  SewTests.add('pose: knee bent rests that foot on its toes in front, and the figure stands on the other', () => {
    const b = SF.makeBody({ ...SF.FORMS.w, ...SF.POSES['Knee bent'] }), L = soles(b, 1), R = soles(b, -1), d = b.hipDrop;
    assert(Math.abs(L.toe[1] - d) < 1.5, `the left toes are on the floor (${(L.toe[1] - d).toFixed(1)} cm above it)`);
    assert(L.heel[1] - d >= 3, `the left heel is up (${(L.heel[1] - d).toFixed(1)} cm)`);
    assert(L.toe[2] > R.toe[2], 'the left foot is in front of the right one');
    assertNear(d, Math.min(R.heel[1], R.toe[1]), 1e-9, 'the figure stands on its right foot');
    assert(Math.abs(d) < 0.5, `the straight right leg keeps the figure at its height (${d.toFixed(2)} cm)`);
  });
  SewTests.add('pose: a random standing pose keeps the feet under the hips', () => {
    let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, b0 = SF.makeBody(SF.FORMS.w), H0 = soles(b0, 1).heel;
    let bent = 0; for (let n = 0; n < 300; n++) { const P = SF.standingLegs(rand), b = SF.makeBody({ ...SF.FORMS.w, ...P }), H = soles(b, 1).heel, T = soles(b, 1).toe;   // the sides together: both legs alike
      for (const k of ['thighFwd', 'kneeBend', 'ankleBend']) { const d = SF.POSE.find(q => q.key === k); assert(P[k] >= d.min && P[k] <= d.max && P[k] === Math.round(P[k]), `${k} ${P[k]} is a slider value`); }
      if (P.kneeBend > 20) bent++;
      assert(b.hipDrop < 7, `standing, the hips come down only a little (${b.hipDrop.toFixed(1)} cm, ${JSON.stringify(P)})`);
      assert(Math.abs(H[2] - H0[2]) < 10, `the heel stays under the hip (${(H[2] - H0[2]).toFixed(1)} cm, ${JSON.stringify(P)})`);
      assert(Math.abs(H[1] - T[1]) < 8, `the foot is nearly flat (${JSON.stringify(P)})`); }
    assert(bent > 40, `some random poses bend the knees (${bent} of 300)`);
  });
  SewTests.add('pose: a foot lifted behind stays inside a long skirt', () => {
    const P = { thighFwd: -10, kneeBend: 50, ankleBend: 30, thighFwdR: 0, kneeBendR: 0, ankleBendR: 0 }, b = SF.makeBody({ ...SF.FORMS.w, ...P }), cz = b.legSect(b.y.crotch).cz;
    const S = b.legSect(b.y.ankle), L = b.M.footLen || 0.152 * b.M.height, foot = [];   // the bare left foot: heel to toe, sole to instep, side to side
    for (let t = 0; t <= 1; t += 0.125) for (const h of [0.5, 0.5 * b.y.ankle * (1 - 0.6 * t)]) for (const w of [-0.17, 0, 0.17]) foot.push(b.poseLow(1, [S.cx + w * L, h, S.cz + (-0.25 + 0.97 * t) * L]));
    for (const id of ['velvetgown', 'trenchcoat', 'crossdress']) { const g = SF.buildGarment(id, b, {}), cloth = [];
      for (const p of g.pieces) if (!p.spec.ribbon && !p.spec.weld) for (let k = 0; k < p.pos.length; k += 3) cloth.push([p.pos[k], p.pos[k + 1], p.pos[k + 2]]);
      let worst = 0, at = 0; for (const F of foot) { const a = Math.atan2(F[0], F[2] - cz), r = Math.hypot(F[0], F[2] - cz); let out = -1, any = false;
        for (const C of cloth) { if (Math.abs(C[1] - F[1]) > 1.5) continue; let d = Math.atan2(C[0], C[2] - cz) - a; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); if (d > 0.07) continue; any = true; out = Math.max(out, Math.hypot(C[0], C[2] - cz)); }
        if (any && r - out > worst) { worst = r - out; at = F[1]; } }
      assert(worst < 0.5, `${id}: the lifted foot is ${worst.toFixed(1)} cm through the cloth, ${at.toFixed(0)} cm from the floor`); }
  });
  SewTests.add('pose: in a crouch a long skirt stops at the floor', () => {
    const b = SF.makeBody({ ...SF.FORMS.w, thighFwd: 60, kneeBend: 90, ankleBend: -30 }), floor = b.hipDrop;   // the soles, so the floor, are this high on the figure as drawn at rest
    const lowest = g => { let low = Infinity, pid = ''; for (const p of g.pieces) for (let k = 1; k < p.pos.length; k += 3) if (p.pos[k] < low) { low = p.pos[k]; pid = p.id; } return [low, pid]; };
    for (const id of ['velvetgown', 'trenchcoat', 'crossdress']) { const [low, pid] = lowest(SF.buildGarment(id, b, {}));
      assert(low > floor - 0.1, `${id} ${pid}: ${(floor - low).toFixed(1)} cm through the floor in a crouch`); }
    // kneeling, the feet are up behind and the knees are on the floor: the gown comes down past the feet, to the knees
    const k = SF.makeBody({ ...SF.FORMS.w, kneeBend: 130 }), [low] = lowest(SF.buildGarment('velvetgown', k, {}));
    assert(low < k.hipDrop - 10, `kneeling, the gown reaches below the lifted feet (${low.toFixed(1)} cm, the soles at ${k.hipDrop.toFixed(1)} cm)`);
  });
  SewTests.add('pose: a crouch comes down onto its feet', () => {
    const P = { thighFwd: 60, kneeBend: 90, ankleBend: -30 }, b = SF.makeBody({ ...SF.FORMS.w, ...P });
    assert(b.hipDrop > 15, `a crouch comes down (${b.hipDrop.toFixed(1)} cm)`);
    for (const sgn of [1, -1]) { const S = soles(b, sgn); assert(Math.abs(S.heel[1] - b.hipDrop) < 1 && Math.abs(S.toe[1] - b.hipDrop) < 1, 'the feet are flat on the floor'); }
  });
  SewTests.add('pose: a pose without the new keys is the same as one with them at rest', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, thighFwd: 0, kneeBend: 0, ankleBend: 0, thighFwdR: undefined }), y = a.y;
    for (let i = 0; i < 50; i++) { const sgn = i % 2 ? 1 : -1, P = [sgn * (4 + i % 7), y.ankle + i * (y.crotch + 6 - y.ankle) / 49, -6 + i % 11]; const A = a.poseLeg(sgn, P), B = b.poseLeg(sgn, P); for (let k = 0; k < 3; k++) assert(A[k] === B[k], 'the same leg with the new keys at rest'); }
    assert(a.hipDrop === b.hipDrop, 'the same height');
    const c = SF.makeBody({ ...F, kneeBendR: 40 }); for (const sgn of [1, -1]) for (const yy of [y.knee, y.ankle]) assert(c.poseLeg(sgn, [sgn * 8, yy, 0]).every(Number.isFinite), 'no NaN with only a right key'); assert(Number.isFinite(c.hipDrop), 'a finite drop');
  });
  SewTests.add('pose: the arm twists and the forearm turns, alike on both sides, and nothing moves at the shoulder', () => {
    const F = SF.FORMS.w, mk = o => SF.makeBody({ ...F, armOut: 10, armFwd: 0, elbow: 90, ...o });
    const a = mk({}), b = mk({ armTwist: 60 }), c = mk({ armTwist: -45 });
    for (const s of [1, -1]) {
      assert(s * b.armFrame(s, b.armLen).c[0] < s * a.armFrame(s, a.armLen).c[0] - 10, 'a positive twist brings the hand in across the body');
      assert(s * c.armFrame(s, c.armLen).c[0] > s * a.armFrame(s, a.armLen).c[0] + 10, 'a negative twist takes it out');
      for (const k of [0, 1, 2]) { assertNear(b.armFrame(s, 0).u[k], a.armFrame(s, 0).u[k], 1e-12, 'no twist at the shoulder joint'); assertNear(b.armFrame(s, 0).c[k], a.armFrame(s, 0).c[k], 1e-12); }
      const up = mk({ forearmTurn: 90 }).handFrame(s), down = mk({ forearmTurn: -90 }).handFrame(s);
      assert(up.x[1] > 0.8 && down.x[1] < -0.8, 'palm up / palm down with the forearm forwards');
    }
    const r = SF.makeBody({ ...F }); for (const s of [1, -1]) { const h = r.handFrame(s), u = r.armFrame(s, r.armLen).u; for (const k of [0, 1, 2]) assertNear(h.x[k], -u[k], 1e-12, 'at rest the palm faces the body'); }
    const w = SF.makeBody({ ...F, wrist: 60 }), h0 = r.handFrame(1), h1 = w.handFrame(1), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    assertNear(Math.acos(dot(h0.y, h1.y)), Math.PI / 3, 1e-6, 'the wrist bends by its angle'); assert(dot(h1.y, h0.x) > 0.8, 'towards the palm');
  });
  SewTests.add('pose: arms folded keeps the forearms apart, hands on knees rests the hands on the thighs', () => {
    const F = SF.FORMS.w, seg = (b, s) => [b.armFrame(s, b.armLen / 2 + 4).c, b.armFrame(s, b.armLen).c];
    const f = SF.makeBody({ ...F, ...SF.POSES['Arms folded'] }), A = seg(f, 1), B = seg(f, -1);
    let near = Infinity; for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) { const p = A[0].map((v, k) => v + (A[1][k] - v) * i / 20), q = B[0].map((v, k) => v + (B[1][k] - v) * j / 20); near = Math.min(near, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }
    assert(near > f.armR(f.armLen * 0.7) * 2, 'the forearms do not pass through each other');
    for (const s of [1, -1]) assert(s * seg(f, s)[1][0] < 0, 'each hand reaches across the middle, to the other arm');
    const h = SF.makeBody({ ...F, ...SF.POSES['Hands on knees'] });
    for (const s of [1, -1]) { const H = h.handFrame(s), c = H.c.map((v, i) => v + H.y[i] * h.handLen * 0.45), L = h.legSect(c[1]); assert(c[1] > h.y.knee && c[1] < h.y.crotch, 'the middle of the hand is on the thigh'); assert(c[2] > L.cz + L.rz * 0.8, 'on its front'); assert(H.x[2] < -0.8, 'the palm towards it'); }
  });
  SewTests.add('hand: fingers curl from flat to a fist, and the ring brings thumb and index together', () => {
    const tip = (specs, n) => { const J = SF.fingerJoints(specs[n]); return J[J.length - 1]; }, d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    assert(SF.handFingers(20, 0) === SF.HAND_FINGERS, 'the resting hand is the table itself');
    const flat = SF.handFingers(0, 0), fist = SF.handFingers(100, 0);
    for (let n = 0; n < 4; n++) { const sp = flat[n], L = sp[3].reduce((a, b) => a + b, 0); assert(tip(flat, n)[1] > sp[0][1] + 0.95 * L, 'a flat finger reaches straight out'); assert(tip(fist, n)[1] < sp[0][1], 'a curled one comes back past its knuckle'); }
    const ring = SF.handFingers(20, 100); assert(d(tip(ring, 0), tip(ring, 4)) < 1, 'thumb tip on index tip');
  });
  SewTests.add('gloves: every pair is drawn on every figure, flat and in a fist, round the hand and up the arm as far as it should', () => {
    for (const [fid, F] of Object.entries(SF.FORMS)) for (const curl of [20, 100]) {
      const b = SF.makeBody({ ...F, fingers: curl });
      for (const [gid, g] of Object.entries(SF.GLOVES)) for (const sgn of [1, -1]) {
        const gl = SF.glove(b, sgn, g.o), H = b.handFrame(sgn, false), name = `${gid} on ${fid}, fingers ${curl} %, ${sgn > 0 ? 'left' : 'right'}`;
        assert(gl.pieces[0].id === 'hand' + (sgn > 0 ? 'L' : 'R'), name + ': the hand piece first');
        let lo = Infinity, hi = -Infinity;
        for (const p of gl.pieces) for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) {
          const P = p.surf(i / 8, j / 8); assert(P.every(Number.isFinite), `${name}: ${p.id} is drawn at finite points`);
          const along = (P[0] - H.c[0]) * H.y[0] + (P[1] - H.c[1]) * H.y[1] + (P[2] - H.c[2]) * H.y[2];   // up the hand from the wrist, cm
          assert(along < b.handLen * 1.15, `${name}: ${p.id} stays on the hand`); if (p === gl.pieces[0]) { lo = Math.min(lo, along); hi = Math.max(hi, along); }
        }
        assert(Math.abs(-lo - g.o.arm) < 0.25 * g.o.arm + 1.5, `${name}: up the arm about ${g.o.arm} cm (${(-lo).toFixed(1)})`);
        assert(hi > b.handLen * 0.35, `${name}: over the hand`);
        assert(gl.whole === (!g.o.openTop && (!!g.o.mitten || (!g.o.top && g.o.fingers[1] === Infinity))), `${name}: whole only when it closes over the hand`);
      }
    }
  });
  SewTests.add('body: the arm tapes at its measurement from the shoulder point, and the arm span is about the height', () => {
    for (const [id, F] of Object.entries(SF.FORMS)) {
      // the arm hanging as close to the side as it can (a full figure's rests against its hips, a little out): from the shoulder
      // point down to the joint, then along the straight arm
      const b = SF.makeBody({ ...F, armOut: 0, armFwd: 0, elbow: 0 }), A = b.arms[1], w = b.armFrame(1, b.armLen).c, s = [F.shoulder / 2, b.y.shoulder];
      assertNear(s[1] - A.S[1] + Math.hypot(w[0] - A.S[0], w[1] - A.S[1], w[2] - A.S[2]), F.arm, 0.01, `${id}: shoulder point to wrist, arm hanging`);
      const t = SF.makeBody({ ...F, armOut: 90, armFwd: 0, elbow: 0 }), span = 2 * (t.armFrame(1, t.armLen).c[0] + t.handLen) / F.height;
      const hi = F.handK > 1.5 ? 1.2 : 1.08; assert(span > 0.96 && span < hi, `${id}: arm span ${span.toFixed(3)} of the height`);
    }
  });
  SewTests.add('body: the upper arm is as round as its measurement, the wrist stays, and the sleeve is cut for it', () => {
    for (const id of Object.keys(SF.FORMS)) { const F = SF.FORMS[id], a = SF.makeBody(F), { upperArm, ...rest } = F, z = SF.makeBody(rest);
      for (let k = 0; k <= 10; k++) assertNear(a.armR(a.armLen * k / 10), z.armR(a.armLen * k / 10), 1e-9, `${id}: at its own value the arm is drawn as before`);
      assert(Math.abs(a.armR(0.27 * a.armLen) * 2 * Math.PI - upperArm) <= 0.5, `${id}: the girth at the biceps is the slider's ${upperArm} cm`); }
    for (const id of ['w', 'm', 'wl']) {
      const F = SF.FORMS[id], a = SF.makeBody(F);
      for (const g of [22, 36, 48]) {
        const b = SF.makeBody({ ...F, upperArm: g }), L = b.armLen;
        assertNear(b.armR(0.27 * L) * 2 * Math.PI, g, 0.5, `${id}: at ${g} cm the biceps measures it`);
        assertNear(b.armR(L), a.armR(L), 1e-9, `${id}: at ${g} cm the wrist does not change`);
        for (let k = 0; k <= 20; k++) { const t = L * k / 20; assert(b.armR(t) > 0.5, `${id}: the arm keeps a thickness`); }
      }
      const thin = SF.makeBody({ ...F, upperArm: 22 }), fat = SF.makeBody({ ...F, upperArm: 44 });
      const wide = body => { const g = SF.buildGarment('redvinylbodysuit', body, {}), p = g.byId.sleeveL; let m = 0; for (let k = 0; k <= 40; k++) m += Math.abs(p.flatAt(1, k / 40)[0] - p.flatAt(0, k / 40)[0]) / 41; return m; };   /* its width on the table, on average along its length (the cap's is held by the armhole) */
      const wt = wide(thin), wf = wide(fat); assert(wf > wt + 6, `${id}: the sleeve is cut wider for the heavier arm, on average along it: ${wt.toFixed(1)} → ${wf.toFixed(1)} cm`);
    }
  });
  SewTests.add('body: fat on the inside of the thigh swells it inwards only, and the trousers with it', () => {
    for (const id of ['w', 'm', 'wl']) {
      const F = SF.FORMS[id], a = SF.makeBody(F), b = SF.makeBody({ ...F, thighIn: 4 }), up = a.y.crotch - 0.25 * (a.y.crotch - a.y.knee);
      assert(b.lower(1, 0, up)[0] < a.lower(1, 0, up)[0] - 3, `${id}: the inside comes in`);
      for (const [p, q] of [[0.5, up], [0.25, up], [0.75, up], [0, a.y.crotch], [0.5, a.y.crotch + 3], [0, a.y.knee], [0.3, a.y.knee - 10]]) {
        const P = a.lower(1, p, q), Q = b.lower(1, p, q); assert(Math.hypot(P[0] - Q[0], P[2] - Q[2]) < 0.05, `${id}: unchanged at p ${p}, ${q.toFixed(0)} cm`); }
      assert(b.legGirth(up) > a.legGirth(up) + 4, `${id}: the thigh's girth grows with it`); assertNear(b.legGirth(a.y.knee), a.legGirth(a.y.knee), 1e-9, `${id}: the knee's does not`);
      for (let k = 0; k <= 16; k++) { const q = a.y.knee + (a.y.crotch - a.y.knee) * k / 16, d = b.lower(1, 0, q)[0] - a.lower(1, 0, q)[0]; assert(d <= 1e-9, `${id}: it never comes out at ${q.toFixed(0)} cm`); }
      const ja = SF.buildGarment('straightlegjeans', a, {}), jb = SF.buildGarment('straightlegjeans', b, {});
      const across = (g, v) => ['frontL', 'backL'].reduce((t, k) => t + Math.abs(g.byId[k].flatAt(1, v)[0] - g.byId[k].flatAt(0, v)[0]), 0);
      assert(across(jb, 0.75) > across(ja, 0.75) + 2, `${id}: the jeans' legs are cut wider for it, high on the thigh: ${across(ja, 0.75).toFixed(1)} → ${across(jb, 0.75).toFixed(1)} cm`);
    }
  });
  SewTests.add('body: an arm hanging close to the side rests against it, and is not swung in', () => {
    for (const [id, F] of Object.entries(SF.FORMS)) for (const out of [3, 17, 40]) {
      const b = SF.makeBody({ ...F, armOut: out, armFwd: 3, elbow: 0 });
      for (const sgn of [1, -1]) {
        const A = b.arms[sgn]; assert(A.out >= out * Math.PI / 180 - 1e-9, `${id}: an arm out ${out}° is never swung in`);
        for (let k = 0; k <= 6; k++) {
          const t = b.armLen * (0.45 + 0.55 * k / 6), c = b.armFrame(sgn, t).c, r = b.armR(t); if (c[1] > b.y.armpit - 2 || c[1] < b.y.crotch + 2) continue;
          let x = 0; for (let i = 0; i <= 24; i++) { const P = b.torso(sgn * (0.75 + 1.64 * i / 24), c[1], false, true); if (Math.abs(P[2] - c[2]) < r) x = Math.max(x, sgn * P[0]); }
          assert(sgn * c[0] - r > x - 2.2, `${id}, out ${out}°: the arm ${(x - (sgn * c[0] - r)).toFixed(1)} cm into the side at ${c[1].toFixed(0)} cm`);
        }
      }
      if (out === 40) assertNear(b.arms[1].out, 40 * Math.PI / 180, 1e-9, `${id}: an arm well out is left where it was put`);
    }
  });
  SewTests.add('body: buttocks and leg girths follow their parameters, and the hip girth is kept', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, seat: 6, seatApart: 55, seatHeight: 2, seatSpread: 130, seatHigh: 12, seatLow: 9, seatCleft: 2.5, thigh: 130, calf: 80 }), PI = Math.PI;
    assertNear(b.girth(b.y.hip), F.hip, 0.5, 'hip girth kept'); assertNear(b.seatY - a.seatY, 2, 1e-9, 'height'); assert(b.seatTh > a.seatTh, 'further apart');
    assertNear(b.seat(PI - b.seatTh, b.seatY), 6, 0.01, 'cheek projection'); assertNear(b.seat(-(PI - b.seatTh), b.seatY), 6, 0.01, 'both cheeks');
    const d = SF.makeBody({ ...F, seatCleft: F.seatCleft + 1.3 });
    assert(a.seat(PI, a.seatY) < 0, 'a cleft between the cheeks'); assertNear(d.seat(PI, d.seatY) - a.seat(PI, a.seatY), -1.3, 1e-9, 'as deep as asked');
    const s0 = SF.makeBody({ ...F, seat: 0 }), s1 = SF.makeBody({ ...F, seat: 0.1 });
    assert(Math.abs(s1.torso(PI, s1.seatY)[2] - s0.torso(PI, s0.seatY)[2]) < 0.1, 'the cleft comes in with the cheeks, not all at once');
    assert(b.seat(PI - b.seatTh - 0.4, b.seatY) / 6 > a.seat(PI - a.seatTh - 0.4, a.seatY) / F.seat + 0.1, 'wider cheeks');
    assert(b.seat(PI - b.seatTh, b.seatY - 8.9) > 0 && b.seat(PI - b.seatTh, b.seatY - 9.01) === 0 && a.seat(PI - a.seatTh, a.seatY - 7.01) === 0, 'each cheek has gone by the fold, the fullness below under its fullest point');
    assert(b.seat(PI - b.seatTh, b.seatY + 8) / 6 > a.seat(PI - a.seatTh, a.seatY + 8) / F.seat + 0.1, 'fuller above');
    assert(b.legBack(0.75, b.seatY - 4) > 2 && b.legBack(0.25, b.seatY - 4) === 0, 'the cheek runs on to the back of the thigh only');
    assertNear(b.legGirth(b.yMidThigh) / a.legGirth(a.yMidThigh), 1.3, 0.01, 'thigh'); assertNear(b.legGirth(b.y.calf) / a.legGirth(a.y.calf), 0.8, 0.01, 'calf');
    const ja = SF.buildGarment('straightlegjeans', a, {}), jb = SF.buildGarment('straightlegjeans', b, {});
    const across = g => { const A = g.byId.frontL.flatAt(0, 0.6), B = g.byId.frontL.flatAt(1, 0.6); return Math.abs(B[0] - A[0]); };   /* halfway up the thigh: the whole width of the piece is that of its fork */
    assert(across(jb) > across(ja) + 5 && jb.byId.frontL.w > ja.byId.frontL.w + 1, 'wider thighs make a wider trouser leg');
  });
  SewTests.add('body: a man is full at the front of the crotch, a woman is not', () => {
    for (const [k, F] of Object.entries(SF.FORMS)) assert(F.sex === 'Man' ? F.pouch > 0 : !F.pouch, `${k}: ${F.sex} with front fullness ${F.pouch}`);
    const F = SF.FORMS.m, a = SF.makeBody({ ...F, pouch: 0 }), b = SF.makeBody(F), c = b.y.crotch, front = (B, q, x = 0.4) => B.legSurf(x, q, false);
    let top = -Infinity, at = 0; for (let q = c - 8; q < c + b.CAPH; q += 0.1) { const z = front(b, q); if (z !== null && z > top) { top = z; at = q - c; } }
    assertNear(top - front(a, c), F.pouch, 0.15, 'as full as asked, in front of the front at the crotch line');
    assert(at > -4.5 && at < -2.5, `fullest a little under the crotch line (${at.toFixed(1)})`);
    assert(front(b, c - 6) !== null && front(a, c - 6) === null && front(b, c - 10) === null, 'his thighs meet lower in front, under it, and part below');
    assertNear(front(b, c + b.CAPH + 0.2), front(a, c + b.CAPH + 0.2), 1e-9, 'none above the top of the thighs');
    for (const q of [c - 2, c + 1]) assertNear(front(b, q, 9), front(a, q, 9), 0.02, 'at the centre only, not across the thighs');
    const little = SF.makeBody({ ...F, pouch: 0.1 }); assert(Math.abs(front(little, c + 1) - front(a, c + 1)) < 0.05, 'a little is a little');
    assertNear(b.girth(b.y.hip), F.hip, 0.5, 'the hip girth is kept');
    const w = SF.FORMS.w, w0 = SF.makeBody(w), w1 = SF.makeBody({ ...w, pouch: 0 });
    for (const p of [0.05, 0.15, 0.25]) for (const dq of [-3, 0, 1, 3]) assert(w0.lower(1, p, w0.y.crotch + dq)[2] === w1.lower(1, p, w1.y.crotch + dq)[2], 'the woman is as before');
    // smooth over it, at the fullest the slider allows: no corner round a row or down a column
    const B = SF.makeBody({ ...F, pouch: 3 }), e = 1e-4, z = (p, q) => B.lower(1, p, q)[2];
    for (let q = c - 9; q < c + B.CAPH; q += 0.25) for (let p = 0.005; p < 0.5; p += 0.0025) {
      const dp = Math.abs(z(p + e, q) - 2 * z(p, q) + z(p - e, q)), dq = p < 0.15 ? 0 : Math.abs(z(p, q + 20 * e) - 2 * z(p, q) + z(p, q - 20 * e));   // the strip under the crotch turns level at the crotch line by design
      assert(dp < 2e-3 && dq < 2e-3, `a corner in the front at p ${p.toFixed(4)}, ${(q - c).toFixed(2)} from the crotch (${dp.toFixed(4)}, ${dq.toFixed(4)})`); }
  });
  SewTests.add('garments: the cloth goes over the front of a man’s crotch, not through it', () => {
    // Seen from the front, where the man's fullness is, the outermost cloth is never inside him: inside him, but not inside
    // the same man without it. (Cloth that lies inside him behind cloth of its own is not seen: a close-cut leg follows his
    // whole surface, and that runs on behind the fullness, as the body's own does.) Rays run straight back from the front,
    // from half a centimetre off the middle (closer, the two sides overlap there and are not told apart); each meets the
    // pieces' surfaces, and the frontmost meeting counts. How deep a point lies is read off the ring of one side at its
    // height (the centre plane is no edge: the body goes on into the other side there).
    // At a little fullness, as the men have and at the most the slider gives: each drafts the cloth a little differently.
    const b0 = SF.makeBody({ ...SF.FORMS.m, pouch: 0 }), c = b0.y.crotch, yTop = c + b0.CAPH;
    const depthIn = B => { const rings = new Map(); return (x, z, yy) => {
      const key = Math.round(yy * 20); if (!rings.has(key)) { const R = []; for (let i = 0; i < 720; i++) { const Q = B.lower(1, i / 720, key / 20); R.push([Q[0], Q[2]]); } rings.set(key, R); }
      const R = rings.get(key); let inside = false, d = Infinity;
      for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [xi, zi] = R[i], [xj, zj] = R[j];
        if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) inside = !inside;
        if (Math.abs(xi) < 1e-6 && Math.abs(xj) < 1e-6) continue;
        const ex = xj - xi, ez = zj - zi, t = Math.max(0, Math.min(1, ((x - xi) * ex + (z - zi) * ez) / (ex * ex + ez * ez || 1))); d = Math.min(d, Math.hypot(x - xi - t * ex, z - zi - t * ez)); }
      return inside ? d : 0; }; };
    const inPlain = depthIn(b0), men = [0.3, 1, 3].map(pouch => { const b = SF.makeBody({ ...SF.FORMS.m, pouch }); return [b, depthIn(b), pouch]; }), xs = [], ys = [];
    for (let x = 0.5; x <= 4; x += 0.25) xs.push(x); for (let yy = c - 10; yy <= yTop; yy += 0.3) ys.push(yy);
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const [b, inMan, pouch] of men) {
      const g = SF.buildGarment(id, b, {}), top = new Map();
      for (const p of g.pieces) { if (p.spec.ribbon || p.spec.weld) continue;
        const W = p.nu + 1, H = p.nv + 1, A = p.pos, V = k => [Math.abs(A[3 * k]), A[3 * k + 1], A[3 * k + 2]];
        for (let j = 0; j + 1 < H; j++) for (let u = 0; u + 1 < W; u++) { const a = j * W + u, q = [V(a), V(a + 1), V(a + W + 1), V(a + W)];
          for (const [P0, P1, P2] of [[q[0], q[1], q[2]], [q[0], q[2], q[3]]]) {
            const x0 = Math.min(P0[0], P1[0], P2[0]), x1 = Math.max(P0[0], P1[0], P2[0]), y0 = Math.min(P0[1], P1[1], P2[1]), y1 = Math.max(P0[1], P1[1], P2[1]);
            if (x1 < 0.5 || x0 > 4 || y1 < c - 10 || y0 > yTop) continue;
            const den = (P1[1] - P2[1]) * (P0[0] - P2[0]) + (P2[0] - P1[0]) * (P0[1] - P2[1]); if (Math.abs(den) < 1e-9) continue;
            for (let xi = 0; xi < xs.length; xi++) { const x = xs[xi]; if (x < x0 || x > x1) continue;
              for (let yi = 0; yi < ys.length; yi++) { const yy = ys[yi]; if (yy < y0 || yy > y1) continue;
                const l0 = ((P1[1] - P2[1]) * (x - P2[0]) + (P2[0] - P1[0]) * (yy - P2[1])) / den, l1 = ((P2[1] - P0[1]) * (x - P2[0]) + (P0[0] - P2[0]) * (yy - P2[1])) / den, l2 = 1 - l0 - l1;
                if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
                const z = l0 * P0[2] + l1 * P1[2] + l2 * P2[2], k = xi * 1000 + yi; if (z >= 0 && !(top.get(k)?.z > z)) top.set(k, { z, x, yy, piece: p.id }); } } } } }
      for (const o of top.values()) { const d = inMan(o.x, o.z, o.yy); if (d > 0.3 && inPlain(o.x, o.z, o.yy) === 0) assert(false, `${id} ${o.piece}, fullness ${pouch}: ${d.toFixed(1)} cm inside him at ${(o.yy - c).toFixed(1)} cm from the crotch, ${o.x.toFixed(1)} from the centre`); }
      // a through-zip and a crotch gusset run under him, where no ray from the front sees them: every point of them, then
      for (const p of g.pieces) { if (p.spec.kind !== 'zip' && p.id !== 'gusset') continue;
        for (let k = 0; k < p.pos.length; k += 3) { const x = Math.abs(p.pos[k]), yy = p.pos[k + 1], z = p.pos[k + 2]; if (x > 4 || yy < c - 10 || yy > yTop) continue;
          const d = inMan(x, z, yy); if (d > 0.3 && inPlain(x, z, yy) === 0) assert(false, `${id} ${p.id}, fullness ${pouch}: ${d.toFixed(1)} cm inside him at ${(yy - c).toFixed(1)} cm from the crotch, ${x.toFixed(1)} from the centre`); } } } }
  }, true);
  SewTests.add('body: a man posed keeps his front joined, and his fullness whole', () => {
    // His two sides meet in front well under the crotch line. Posed, the legs swing and bend, but not there: the join
    // stays shut and the fullness goes nowhere, as it does not on a real man spreading his legs.
    // Every man, with some fullness or much, and with one thigh raised as far as it goes. While the fullness is only
    // coming in (below 0.6), his front is part way to a woman's, whose bridge parts with a raised thigh: it parts no more
    // than it does with no fullness at all.
    const parting = (B, pose) => { const c = B.y.crotch, cz = B.legSect(c).cz; let w = 0, at = 0;
      // (the bridge under the crotch, from the back up to 5 cm in front of the hips, parts a little as it always has: anyone's does)
      for (let q = c - 9; q <= c - 0.5; q += 0.25) for (let p = 0; p <= 0.3; p += 0.0025) { const P = B.lower(1, p, q); if (Math.abs(P[0]) > 1e-3 || P[2] < cz + 5) continue;   // (fine: where the sides part, the join runs back to 5 cm only for a step or two)
        const L = B.poseLeg(1, P), R = B.poseLeg(-1, [-P[0], P[1], P[2]]), d = Math.hypot(L[0] - R[0], L[1] - R[1], L[2] - R[2]); if (d > w) { w = d; at = q - c; } }
      return [w, at]; };
    const poses = [{ stance: 60 }, { thighFwd: 40, thighFwdR: 0 }, { stance: 40, kneeBend: 60, thighFwd: 30 }, { thighFwd: 90, thighFwdR: 0 }, { thighFwd: 0, thighFwdR: 90 }, { thighFwd: 90, kneeBend: 90 }];
    for (const [k, F] of Object.entries(SF.FORMS)) { if (F.sex !== 'Man') continue;
      for (const pose of poses) { const none = parting(SF.makeBody({ ...F, ...pose, pouch: 0 }), pose)[0];
        for (const pouch of [0.1, 0.3, 0.6, 1, 2, 3]) { const [w, at] = parting(SF.makeBody({ ...F, ...pose, pouch }), pose);
          assert(pouch < 0.6 ? w <= none + 0.05 : w < 0.3, `${k}, fullness ${pouch}, ${JSON.stringify(pose)}: the two sides part by ${w.toFixed(2)} cm in front, ${at.toFixed(1)} from the crotch`); } } }
    // With his thighs together (no gap between them) they touch behind the fullness too, and come apart there when he raises one,
    // as anyone's do: no more with the fullness than without it.
    for (const gap of [0, 4]) for (const pose of poses.slice(3, 5)) { const none = parting(SF.makeBody({ ...SF.FORMS.m, ...pose, gap, pouch: 0 }), pose)[0];
      for (const pouch of [0.3, 1, 3]) { const [w, at] = parting(SF.makeBody({ ...SF.FORMS.m, ...pose, gap, pouch }), pose);
        assert(w <= none + 0.05, `gap ${gap}, fullness ${pouch}, ${JSON.stringify(pose)}: the two sides part by ${w.toFixed(2)} cm in front, ${at.toFixed(1)} from the crotch, more than the ${none.toFixed(2)} without it`); } }
    const F = SF.FORMS.m, c = SF.makeBody(F).y.crotch;
    for (const pose of poses) { const B = SF.makeBody({ ...F, ...pose });
      for (const [x, q] of [[1.5, c - 3], [3, c - 4], [1, c - 6]]) { const z = B.legSurf(x, q, false), P = [x, q, z], L = B.poseLeg(1, P);
        assert(Math.hypot(L[0] - x, L[1] - q, L[2] - z) < 0.5, `${JSON.stringify(pose)}: the fullness moves with the leg at ${x}, ${(q - c).toFixed(0)}`); } }
  });
  SewTests.add('body and garments: the fullness comes in gently from nothing', () => {
    // From none to a fifth of the slider's first step, nothing jumps: not the body, not a garment drafted on it.
    const F = SF.FORMS.m, a = SF.makeBody({ ...F, pouch: 0 }), b = SF.makeBody({ ...F, pouch: 0.02 }), c = a.y.crotch;
    for (let q = c - 10; q < c + a.CAPH; q += 0.25) for (let p = 0; p <= 1; p += 0.005) { const A = a.lower(1, p, q), B = b.lower(1, p, q), d = Math.hypot(A[0] - B[0], A[2] - B[2]);
      assert(d < 0.1, `the body moves ${d.toFixed(2)} cm at p ${p.toFixed(3)}, ${(q - c).toFixed(2)} from the crotch`); }
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const ga = SF.buildGarment(id, a, {}), gb = SF.buildGarment(id, b, {});
      for (let k = 0; k < ga.pieces.length; k++) { const A = ga.pieces[k].pos, B = gb.pieces[k].pos; let d = 0, at = 0;
        for (let j = 0; j < A.length; j += 3) { const e = Math.hypot(A[j] - B[j], A[j + 1] - B[j + 1], A[j + 2] - B[j + 2]); if (e > d) { d = e; at = A[j + 1] - c; } }
        assert(d < 0.1, `${id} ${ga.pieces[k].id}: moves ${d.toFixed(2)} cm, ${at.toFixed(1)} from the crotch`); } }
  }, true);
  SewTests.add('garments: a man’s ribbed cuff stays a smooth ring, his legs together or apart', () => {
    // A short leg's cuff hangs from a hem that goes over the fullness. Round each ring no point is thrown out of it: no
    // step between neighbours is more than six times the usual one (it climbs steeply on to the fullness at the middle).
    for (const pouch of [1, 3]) for (const pose of [{}, { stance: 60 }]) { const g = SF.buildGarment('knitshorts', SF.makeBody({ ...SF.FORMS.m, ...pose, pouch }), {});
      for (const id of ['cuffL', 'cuffR']) { const p = g.byId[id], W = p.nu + 1, A = p.pos;
        for (let j = 0; j <= p.nv; j++) { const st = []; for (let i = 0; i < p.nu; i++) { const a = 3 * (j * W + i), b = a + 3; st.push(Math.hypot(A[b] - A[a], A[b + 1] - A[a + 1], A[b + 2] - A[a + 2])); }
          const usual = [...st].sort((x, y) => x - y)[st.length >> 1]; assert(Math.max(...st) < 6 * usual, `fullness ${pouch} ${JSON.stringify(pose)} ${id}: a step of ${Math.max(...st).toFixed(1)} cm round row ${j} (usually ${usual.toFixed(2)})`); } } }
  });
  SewTests.add('garments: the way under a man’s crotch has no step', () => {
    // the suits' gusset and through-zip run this way: along it, and as the fullness grows, it moves without a jump (as the
    // fullness comes in his thighs come to meet lower, quickly, and the way goes down his front with them: some centimetre
    // for each hundredth of fullness then, on a man of middling height)
    for (const [k, F] of Object.entries(SF.FORMS)) { if (F.sex !== 'Man') continue; let last = null;
      for (let f = 0; f <= 3.0001; f += 0.01) { const B = SF.makeBody({ ...F, pouch: f }), yc = B.y.crotch, a = B.lower(1, 0, yc + 0.5)[2] + 1.5, cz = B.lower(1, 1, yc + 0.5)[2] - 1.5;
        for (const [zA, zC] of [[a, cz], [cz, a]]) { const way = SF.crotchWay(B, zA, zC, yc - 4.2), P = [], st = [];   // a step: much further than the steps either side of it
          for (let t = 0; t <= 1.0001; t += 0.002) P.push(way(t)); for (let j = 1; j < P.length; j++) st.push(Math.hypot(P[j][0] - P[j - 1][0], P[j][1] - P[j - 1][1]));
          for (let j = 1; j + 1 < st.length; j++) assert(st[j] < 2 * Math.max(st[j - 1], st[j + 1]) + 0.05, `${k} at ${f.toFixed(2)}: a step of ${st[j].toFixed(2)} cm at ${(0.002 * (j + 1)).toFixed(3)}`); }
        const now = [0.2, 0.4, 0.6].map(t => SF.crotchWay(B, a, cz, yc - 4.2)(t));
        if (last) for (let j = 0; j < 3; j++) assert(Math.hypot(now[j][0] - last[j][0], now[j][1] - last[j][1]) < F.height / 170, `${k}: the way jumps between fullness ${(f - 0.01).toFixed(2)} and ${f.toFixed(2)}`);
        last = now; } }
  });
  SewTests.add('body: no crease where the thighs run into the hips, and no line round them at the crotch', () => {
    // where the thigh opens out into the hip section the back lies on the hip's own outline (a straight blend between them
    // cut a crease across each cheek), the surface does not turn a corner at the crotch line (a line round the seat), and
    // round the back and side there is no cusp (where the outline turns the corner at the side)
    const raised = { ...SF.FORMS.w, seat: 5, seatHigh: 4, seatHeight: 4 };
    for (const [id, F] of [['w', SF.FORMS.w], ['m', SF.FORMS.m], ['wl', SF.FORMS.wl], ['raised', raised]]) {
      const b = SF.makeBody(F), c = b.y.crotch, A = b.sect(b.y.hip).a;
      const torsoZ = (x, yy) => { let lo = Math.PI / 2, hi = Math.PI; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (b.torso(m, yy, true)[0] > x) lo = m; else hi = m; } return b.torso(lo, yy, true)[2]; };
      const h = 0.01, up = f => (f(c + 2 * h) - f(c + h)) / h, down = f => (f(c - h) - f(c - 2 * h)) / h;   // one-sided slopes right at the crotch line
      for (const fr of [0.1, 0.25, 0.4, 0.55, 0.7]) { const x = fr * A;
        for (let yy = c + 1; yy < c + b.CAPH; yy += 0.5) { const z = b.legSurf(x, yy, true); assert(Math.abs(z - torsoZ(x, yy)) < 0.02, `${id}: x ${x.toFixed(1)}, ${(yy - c).toFixed(1)} above the crotch: ${(z - torsoZ(x, yy)).toFixed(2)} off the hip`); } }
      // depth of the back at x, found more finely than legSurf does (its search is too coarse for slopes over 0.01 cm)
      const back = (x, q) => { let lo = 0.5, hi = 1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (b.lower(1, m, q)[0] > x) lo = m; else hi = m; } return b.lower(1, lo, q)[2]; };
      for (const fr of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 0.95]) { const x = fr * A, f = yy => back(x, yy), d = Math.abs(up(f) - down(f));
        assert(d < 0.03, `${id}: x ${x.toFixed(1)}: the back turns ${d.toFixed(3)} at the crotch line`); }
      const fx = q => b.lower(1, 0.5, q)[0], dx = Math.abs(up(fx) - down(fx));
      assert(dx < 0.03, `${id}: the side turns ${dx.toFixed(3)} at the crotch line`);
      for (let q = c + 0.5; q < c + b.CAPH; q += 0.5) for (let p = 0.505; p <= 0.75; p += 0.0025) {   // from just behind the side point, where front and back meet (a slight turn there of old)
        const e = 1e-4, dd = Math.abs(b.lower(1, p + e, q)[2] - 2 * b.lower(1, p, q)[2] + b.lower(1, p - e, q)[2]);
        assert(dd < 2e-3, `${id}: a cusp round the back at p ${p.toFixed(4)}, ${(q - c).toFixed(1)} above the crotch (${dd.toFixed(4)})`); }
    }
  });
  SewTests.add('body: no cusp round the back of the thigh where it passes the edge of the hip, at any setting of the legs', () => {
    // the seat carried onto the back of the thigh is measured round from centre back on the hip's outline; where the thigh
    // reaches past the hip's edge, that measure turned a corner (a crease down the outer back of a wide thigh)
    let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const figs = [{ ...SF.FORMS.w, seat: 7, seatApart: 65, seatSpread: 150, seatHeight: -4, seatHigh: 14, seatLow: 12, thigh: 150, gap: 24 }];
    for (let i = 0; i < 60; i++) { const M = { ...(i % 2 ? SF.FORMS.m : SF.FORMS.w) }; for (const d of SF.LEGS) M[d.key] = d.min + rand() * (d.max - d.min); figs.push(M); }
    for (const [f, M] of figs.entries()) { const b = SF.makeBody(M), c = b.y.crotch;
      for (let q = c - 12; q < c + b.CAPH; q += 0.4) { const S = b.legSect(Math.min(q, c)), A = b.outSect(q).a, k = (S.cx - A) / S.rx;
        if (Math.abs(k) >= 1) continue;
        const p = 1 - Math.acos(k) / (2 * Math.PI), e = 1e-4, z = t => b.lower(1, t, q)[2];   // where the thigh crosses the hip's edge, round the back
        const dd = Math.abs(z(p + e) - 2 * z(p) + z(p - e));
        assert(dd < 2e-3, `figure ${f}: a cusp at p ${p.toFixed(4)}, ${(q - c).toFixed(1)} from the crotch (${dd.toFixed(4)})`); } }
  });
  SewTests.add('body: no jump in the hips where a slider turns the thigh from widening to narrowing at the crotch', () => {
    // above the crotch line the thigh goes on as it came up, but a narrowing thigh stops narrowing sooner; where the thigh
    // turns from one to the other (or the hip does, under it) the surface must not jump
    const c = M => SF.makeBody(M).y.crotch;
    const slope = (M, f) => { const b = SF.makeBody(M), y = b.y.crotch; return f(b, y) - f(b, y - 0.05); };
    const legS = (b, y) => { const S = b.legSect(y); return S.cx + S.rx; }, hipS = (b, y) => b.outSect(y + 0.05).a;
    const cases = [['w', SF.FORMS.w, 'thigh', 70, 150, legS], ['w gap 24', { ...SF.FORMS.w, gap: 24 }, 'thigh', 70, 150, legS],
      ['m', SF.FORMS.m, 'thigh', 70, 150, legS], ['w narrowing thigh', { ...SF.FORMS.w, thigh: 150, seat: 6 }, 'seatHeight', -4, 4, hipS]];
    let found = 0;
    for (const [id, F, key, lo0, hi0, f] of cases) { let lo = lo0, hi = hi0; const g = v => slope({ ...F, [key]: v }, f);
      if (Math.sign(g(lo)) === Math.sign(g(hi))) continue; found++;
      for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sign(g(m)) === Math.sign(g(lo))) lo = m; else hi = m; }
      const a = SF.makeBody({ ...F, [key]: lo }), b = SF.makeBody({ ...F, [key]: hi }), y = c(F);
      for (const p of [0.1, 0.28, 0.5, 0.72, 0.9]) for (const dy of [0.5, 1.5, 3, 5]) { const P = a.lower(1, p, y + dy), Q = b.lower(1, p, y + dy), d = Math.hypot(P[0] - Q[0], P[2] - Q[2]);
        assert(d < 1e-4, `${id}: ${key} ${lo.toFixed(6)}: the surface jumps ${d.toFixed(4)} cm at p ${p}, ${dy} above the crotch`); } }
    assert(found >= 3, `only ${found} of the cases turn over within the slider's range`);
    // where both turn at once: the thigh's slope (set by the thigh) and the hip's (set by the seat's height) both nought
    const F = { ...SF.FORMS.w, seat: 6, gap: 24 }, root = (g, lo, hi) => { for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.sign(g(m)) === Math.sign(g(lo))) lo = m; else hi = m; } return lo; };
    const sh = root(v => slope({ ...F, seatHeight: v }, hipS), -4, 4), th = root(v => slope({ ...F, seatHeight: sh, thigh: v }, legS), 70, 150), y = c(F), e = 1e-7;
    const corners = [[-e, -e], [e, e], [-e, e], [e, -e]].map(([u, v]) => SF.makeBody({ ...F, seatHeight: sh + u, thigh: th + v }));
    for (const p of [0.1, 0.28, 0.5, 0.72, 0.9]) for (const dy of [0.5, 1.5, 3, 5]) { const P = corners.map(b => b.lower(1, p, y + dy));
      for (const Q of P) { const d = Math.hypot(Q[0] - P[0][0], Q[2] - P[0][2]); assert(d < 1e-4, `thigh ${th.toFixed(4)} and seat height ${sh.toFixed(4)} together: the surface jumps ${d.toFixed(4)} cm at p ${p}, ${dy} above the crotch`); } }
  });
  SewTests.add('aerobics: male leotard closes under the arch without pulling apart in a wide stance', () => {
    for (const M of Object.values(SF.FORMS).filter(m => m.sex === 'Man')) {
      const b = SF.makeBody({ ...M, stance: 60 }), c = b.y.crotch;
      const { front, back } = SF.buildGarment('aerobicsset', b, {}).byId;
      for (let i = 0; i <= 20; i++) {
        const a = front.at(i / 20, 0), z = back.at(1 - i / 20, 0);
        assert(Math.hypot(...SF.vec.sub(a, z)) < 0.05, M.name + ': front and back meet');
        assert(Math.abs(a[0]) < b.gapH, M.name + ': seam fits between the tights');
        assert(a[1] < c - b.frontMeet && a[1] > c - b.frontMeet - 1, M.name + ': seam follows the arch');
      }
    }
  });
  SewTests.add('thong: Seat cut away narrows the back to a thong and leaves the front as it was', () => {
    const d = (a, z) => Math.hypot(...SF.vec.sub(a, z)), ids = Object.keys(SF.GARMENTS).filter(id => SF.GARMENTS[id].fit.some(f => f.key === 'thong'));
    for (const name of ['Swimsuits', 'Monokinis', 'Bikinis', 'Bodysuits']) for (const id of SF.PRODUCTS.find(p => p.name === name).ids) assert(ids.includes(id) || ['wetsuit', 'pythongold', 'bathingdress', 'stripebathing'].includes(id), `${name}: ${id} has the slider`);   /* the wetsuit, the bathing dress's bloomers and the striped bathing suit have legs, the python suit is a thong already */
    for (const id of ['tulleteddy', 'heartset', 'meshbrief', 'lacehalter', 'redfoilbody', 'sequinbody']) assert(ids.includes(id), id + ' has the slider');
    // the back pieces: the zebra leotard's backL and backR are its cycling shorts, the racer backs' seat panels are its back
    const isBack = (id, p) => id === 'leotardshorts' ? p.id === 'back' : /^(back|botB|briefB|seat)/.test(p.id);
    for (const form of ['w', 'm', 'wl']) {
      const b = SF.makeBody(SF.FORMS[form]), c = b.y.crotch;
      for (const id of ids) {
        const lf = SF.GARMENTS[id].fit.find(f => f.key === 'leg'), base = lf ? { leg: lf.max } : {};   /* the leg line at its highest: a boy leg has no room for a thong */
        const full = SF.buildGarment(id, b, base), th = SF.buildGarment(id, b, { ...base, thong: 100 });
        for (const p of full.pieces) if (/^front/.test(p.id)) { const q = th.pieces.find(x => x.id === p.id); for (let i = 0; i <= 8; i++) for (let j = 0; j <= 8; j++) assert(d(p.at(i / 8, j / 8), q.at(i / 8, j / 8)) < 1e-3, `${form} ${id}: ${p.id} is not changed`); }
        // a little above the crotch, over the seat, the thong's back is a strip near the centre back and the full back reaches far out to the side
        const out = g => { let m = 0; for (const p of g.pieces) if (isBack(id, p)) for (let i = 0; i <= 20; i++) for (let j = 0; j <= 60; j++) { const P = p.at(i / 20, j / 60); if (P[1] > c + 1.5 && P[1] < c + 3 && P[2] < 0) m = Math.max(m, Math.abs(P[0])); } return m; };
        const a = out(th), z = out(full);
        assert(a > 0 && a < 3.5, `${form} ${id}: the thong is a strip over the seat (${a.toFixed(1)} cm from the centre)`);
        assert(z > a + 2.5, `${form} ${id}: without it the back covers more of the seat (${z.toFixed(1)} cm)`);
      }
    }
  });
  SewTests.add('aerobics: leotard tapers into a shared seam under the tights in a wide stance', () => {
    for (const [form, stance, leg] of [['w', 60, 12], ['w', 0, 4], ['wl', 75, 16], ['campbell', 60, 12]]) {
      const b = SF.makeBody({ ...SF.FORMS[form], stance }), c = b.y.crotch;
      const { front, back } = SF.buildGarment('aerobicsset', b, { leg }).byId;
      for (let i = 0; i <= 20; i++) {
        const a = front.at(i / 20, 0), z = back.at(1 - i / 20, 0);
        assert(Math.hypot(...SF.vec.sub(a, z)) < 0.05, form + ': front and back meet');
        assert(a[1] > c - 3.4 && a[1] < c - 2, form + ': seam follows the arch');
      }
      for (const p of [front, back]) {
        let half = Math.abs(p.at(0, 0)[0]);
        assert(half < b.gapH + 0.2, form + ': seam fits between the thighs');
        for (let j = 1; j < p.nv; j++) {
          const [x, y] = p.at(0, j / p.nv);
          if (y > c + 4) break;
          assert(Math.abs(x) > half - 0.05, form + ': no outward flare under the leg opening');
          half = Math.abs(x);
        }
      }
    }
  });
  SewTests.add('swimwear: front and back meet under the crotch, with no gap', () => {
    const figs = Object.values(SF.FORMS).concat(Object.values(SF.EXTREMES), [{ ...SF.FORMS.w, inseam: 96 }, { ...SF.FORMS.m, height: 171, inseam: 77.3 }]);   // the last two put the crotch line off the half-centimetre grid
    for (const [f, M] of figs.entries()) for (const [id, fr, bk] of [['redtankswimsuit', 'front', 'back'], ['polkadotbikini', 'botF', 'botB']]) {
      const g = SF.buildGarment(id, SF.makeBody(M), {}), a = g.byId[fr], b = g.byId[bk];
      for (const u of [0, 0.25, 0.5, 0.75, 1]) { const p = a.at(u, 0), q = b.at(1 - u, 0); assert(Math.abs(p[2] - q[2]) < 0.15 && Math.abs(p[0] - q[0]) < 0.15 && Math.abs(p[1] - q[1]) < 0.15, `${id} on ${f}: crotch edges ${(p[2] - q[2]).toFixed(1)} cm apart at u=${u}`); }
    }
  });
  SewTests.add('body: the thighs leave the asked gap and never run into each other; shoulders are as wide as asked', () => {
    const b = SF.makeBody(SF.FORMS.w), S = b.legSect(b.y.crotch);
    assertNear(2 * (S.cx - S.rx), 0.08 * 2 * b.sect(b.y.crotch, true).a, 1e-6, 'gap at the top of the thighs');
    for (const M of [{ ...SF.FORMS.w, gap: 0, thigh: 150, knee: 150, calf: 150 }, { ...SF.FORMS.wl, gap: 0 }, SF.EXTREMES.ag, SF.FORMS.ml]) {
      const c = SF.makeBody(M);
      for (let yy = 0; yy <= c.y.crotch; yy += 1) { const T = c.legSect(yy); assert(T.cx - T.rx >= -1e-9, `legs overlap at ${yy}`); }
    }
    assertNear(b.torso(Math.PI / 2, b.y.shoulder)[0], SF.FORMS.w.shoulder / 2 - 1, 1e-6, 'shoulder point');
  });
  SewTests.add('pchip: passes through keys without overshoot', () => {
    const f = SF.pchip([0, 1, 2, 3], [0, 1, 1, 5]);
    assertNear(f(1), 1, 1e-9); assertNear(f(2), 1, 1e-9);
    for (let x = 1; x <= 2; x += 0.1) assertNear(f(x), 1, 1e-9, 'flat between equal keys');
  });
  // Every garment on every default and extreme figure. Built once and shared by the tests that walk them all:
  // with sixty-odd garments, rebuilding the set for each test took most of the suite's time.
  let _all = null;
  const each = fn => {
    if (!_all) { _all = []; const ids = SewTests.garments(); for (const [fi, [label, M]] of extremes().entries()) { const b = SF.makeBody(M); for (const [gi, id] of ids.entries()) { if (!SewTests.mine(fi * ids.length + gi)) continue; let g = null, err = null; try { g = SF.buildGarment(id, b, {}); } catch (e) { err = e; } _all.push([g, `${id} on ${label}`, err]); } } }
    for (const [g, label, err] of _all) { if (err) throw new Error(`${label}: ${err.message}`); fn(g, label); }
  };
  SewTests.add('garments: pieces are finite with positive area, at default and extreme sizes', () => each((g, label) => {
    assert(g.pieces.length >= 3, label + ' piece count');
    for (const p of g.pieces) {
      for (const v of p.pos) assert(Number.isFinite(v), `${label} ${p.id} worn position`);
      for (const v of p.flat) assert(Number.isFinite(v), `${label} ${p.id} flat position`);
      for (const v of p.nor) assert(Number.isFinite(v), `${label} ${p.id} normal`);
      assert(p.area > 1, `${label} ${p.id} area ${p.area}`);
      assert(p.w < 260 && p.h < 260, `${label} ${p.id} size ${p.w}×${p.h}`);
    }
  }), true);
  SewTests.add('garments: every piece and trim is used by an operation; every operation has a known machine', () => each((g, label) => {
    const used = new Set(g.ops.flatMap(o => o.used));
    for (const p of g.pieces) assert(used.has(p.id), `${label}: piece ${p.id} is never sewn`);
    for (const t of g.trims) assert(used.has(t.id), `${label}: trim ${t.id} is never attached`);
    for (const o of g.ops) { assert(o.machine === null || SF.MACHINES[o.machine], `${label}: ${o.name}`); assert(o.note && o.name, label + ' text'); assert(SF.SEAMS[o.seam], `${label}: seam ${o.seam}`); }
  }), true);
  SewTests.add('garments: seam walk — joined edges have matching flat lengths', () => each((g, label) => {
    for (const o of g.ops) for (const j of o.joins || []) {
      const [a, b] = SF.seamWalk(g, j), tol = j.tol ?? 0.07;
      assert(Math.abs(a - b) <= tol * Math.max(a, b) + 0.6, `${label}: ${o.name}: ${a.toFixed(1)} vs ${b.toFixed(1)} cm`);
    }
  }), true);
  SewTests.add('garments: widths follow the body (jeans waistband ≈ low-waist girth, swimsuit is cut smaller than the body)', () => {
    const b = SF.makeBody(SF.FORMS.w), j = SF.buildGarment('straightlegjeans', b, {}), s = SF.buildGarment('redtankswimsuit', b, {});
    const band = j.byId.band, g = b.girth(b.y.waist - 3);
    assert(band.h > g && band.h < g + 22 && band.w < 6, `band ${band.h} for girth ${g}`);
    const hipW = 2 * s.byId.front.w;   // front is about half the hip girth at its widest
    assert(hipW < SF.FORMS.w.hip, `swimsuit front ${s.byId.front.w} should be under half the hip`);
  });
  SewTests.add('garments: bigger hips make a wider trouser leg piece', () => {
    const a = SF.buildGarment('straightlegjeans', SF.makeBody(SF.FORMS.w), {}), b = SF.buildGarment('straightlegjeans', SF.makeBody({ ...SF.FORMS.w, hip: 115 }), {});
    assert(b.byId.backL.w > a.byId.backL.w + 2, `${a.byId.backL.w} → ${b.byId.backL.w}`);
  });
  SewTests.add('marker: pieces fit the cloth width and efficiency is plausible', () => each((g, label) => {
    const m = SF.makeMarker(g.pieces);
    assert(m.efficiency > 0.04 && m.efficiency < 1, `${label} efficiency ${m.efficiency}`);
    for (const p of g.pieces) if (m.place[p.id]) assert(m.place[p.id].across + p.w / 2 <= m.width + 1e-6, `${label} ${p.id} off the cloth`);
  }), true);
  SewTests.add('fabric: every print tile wraps left-right and top-bottom', () => {
    const S = 128;
    for (const pr of Object.keys(SF.PRINTS)) {
      if (SF.PRINTS[pr].place) continue;   // a placement print is one picture for a whole piece and is never repeated
      const t = SF.fabricTile('satin', pr, '#c04060', S); let edge = 0, mid = 0;
      for (let k = 0; k < S; k++) for (let c = 0; c < 3; c++) {
        edge += Math.abs(t[4 * (k * S) + c] - t[4 * (k * S + S - 1) + c]) + Math.abs(t[4 * k + c] - t[4 * ((S - 1) * S + k) + c]);
        mid += Math.abs(t[4 * (k * S + 40) + c] - t[4 * (k * S + 41) + c]) + Math.abs(t[4 * (40 * S + k) + c] - t[4 * (41 * S + k) + c]);
      }
      assert(edge <= 2.5 * mid + 14 * S * 3, `${pr}: edge ${edge} vs interior ${mid}`);
    }
  });
  // The posed legs' outline at each half centimetre of height, from the figure's own surface; a piece that is kept outside
  // the legs (no chart of its own that follows them) may not have a point more than half a centimetre inside one.
  // fine: also the drawn cloth between grid rows (the midpoint of each edge up the piece), up to where the legs join the
  // torso, and no cell of a piece turned over (a fold through itself) where it was not at rest
  const outsideLegs = (P, what, fine = false) => {
    const b = SF.makeBody({ ...SF.FORMS.w, ...P }), y = b.y, cuts = {}, yTop = fine ? y.crotch + b.CAPH : y.crotch;
    for (const sgn of [1, -1]) for (let q = y.ankle; q < yTop; q += 0.25) for (let k = 0; k < 96; k++) { const P = b.leg(sgn, k / 96, q), key = sgn + ':' + Math.round(P[1] * 2); (cuts[key] = cuts[key] || []).push([P[0], P[2]]); }
    const hull = pts => { pts.sort((a, c) => a[0] - c[0] || a[1] - c[1]); const cr = (o, a, c) => (a[0] - o[0]) * (c[1] - o[1]) - (a[1] - o[1]) * (c[0] - o[0]), lo = [], up = []; for (const p of pts) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } lo.pop(); up.pop(); return lo.concat(up); };
    const H = {}; for (const k in cuts) if (cuts[k].length > 3) H[k] = hull(cuts[k]);
    const depth = (h, p) => { let d = Infinity; for (let i = 0; i < h.length; i++) { const a = h[i], c = h[(i + 1) % h.length], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, s = ((c[0] - a[0]) * (p[1] - a[1]) - (c[1] - a[1]) * (p[0] - a[0])) / l; if (s < d) d = s; } return d; };   // > 0 inside, by that much
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const g = SF.buildGarment(id, b, {}), g0 = fine && SF.buildGarment(id, SF.makeBody(SF.FORMS.w), {});
      for (const p of g.pieces) { const sp = p.spec; if (sp.ribbon || sp.weld || p.id === 'gusset' || (sp.chart && (sp.chart.f0 || sp.chart.flipY))) continue;   /* a gusset lies on the crotch, between the legs */
        const W = p.nu + 1, grid = p.pos.length === 3 * W * (p.nv + 1), pts = Array.from(p.pos);
        if (fine && grid) for (let k = 0; k + 3 * W < p.pos.length; k += 3) pts.push((p.pos[k] + p.pos[k + 3 * W]) / 2, (p.pos[k + 1] + p.pos[k + 3 * W + 1]) / 2, (p.pos[k + 2] + p.pos[k + 3 * W + 2]) / 2);
        // Folded: a row of cloth kinked sharply inwards, against the way it curves round the body at rest (looked at from
        // above), so that it turns over on itself there. Every point is pushed out along its own line from the middle of the
        // legs, so cloth cannot cross itself sideways; but a point pushed out less than its neighbours dents the row. A row
        // that turns sharply outwards, round the shin of a raised leg standing far in front, or gradually round a thigh, is
        // not folded, and nor is a corner the row already turns at rest (a cord's edge), turned further. A stretch too short to
        // have a way is left out.
        if (fine && grid) { const r = g0.byId[p.id], way = (Q, k) => { const dx = Q[k + 3] - Q[k], dz = Q[k + 5] - Q[k + 2], h = Math.hypot(dx, dz); return h > 0.05 ? [dx / h, dz / h] : null; };
          const turn = (Q, k, o) => { const u = way(Q, k), v = way(Q, k + 3); return u && v && (u[0] * v[1] - u[1] * v[0]) * o < 0 ? u[0] * v[0] + u[1] * v[1] : 1; };   // the cosine of an inward turn; 1 for none
          if (r && r.pos.length === p.pos.length) for (let j = 0; j <= p.nv; j++) {
            let o = 0; for (let i = 0; i + 2 <= p.nu; i++) { const u = way(r.pos, 3 * (j * W + i)), v = way(r.pos, 3 * (j * W + i + 1)); if (u && v) o += u[0] * v[1] - u[1] * v[0]; }   // the way the row curves at rest
            if (Math.abs(o) > 1e-3) for (let i = 0; i + 2 <= p.nu; i++) { const k = 3 * (j * W + i), c = turn(p.pos, k, o); assert(c >= 0.15 || turn(r.pos, k, o) < 0.5, `${id} ${p.id}: folded through itself at ${p.pos[k + 1].toFixed(0)} cm, ${what}`); } } }
        let worst = 0, at = 0; for (let k = 0; k < pts.length; k += 3) { if (pts[k + 1] > (sp.push ? yTop : y.crotch)) continue;   /* above the crotch only cloth that goes round the legs: there the hull of a bent leg spans out from the crotch over room the leg does not fill */ for (const sgn of [1, -1]) { const h = H[sgn + ':' + Math.round(pts[k + 1] * 2)]; if (!h) continue; const d = depth(h, [pts[k], pts[k + 2]]); if (d > worst) { worst = d; at = pts[k + 1]; } } }
        assert(worst < 0.5, `${id} ${p.id}: ${worst.toFixed(1)} cm inside a leg, ${at.toFixed(0)} cm from the floor, ${what}`); }
    }
    };
  SewTests.add('pose: with the feet apart, a skirt, dress or coat goes round the legs, not through them', () => outsideLegs({ stance: 60 }, 'with the feet apart'), true);
  SewTests.add('pose: with a knee bent and the thigh forwards, a skirt, dress or coat goes round the legs', () => { outsideLegs({ thighFwd: 25, kneeBend: 45, ankleBend: 20, thighFwdR: 0, kneeBendR: 0, ankleBendR: 0 }, 'with a knee bent', true); outsideLegs({ thighFwd: 60, kneeBend: 70, thighFwdR: 0, kneeBendR: 0 }, 'with a thigh raised', true); }, true);
  SewTests.add('pose: with a knee bent, trouser legs stay outside the leg and their hems do not jump', () => {
    // Each point of a trouser leg is compared with the leg's surface at its own place: the point on the leg's section at
    // its resting height, in its direction from the leg's middle, posed the same way. It may not be more than 0.3 cm
    // behind that surface, along the posed leg's outward normal (the back of a bent knee is squeezed, cloth and leg alike).
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, thighFwd: 30, kneeBend: 90, ankleBend: 10 }), y = a.y;
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const g = SF.buildGarment(id, b, {}), g0 = SF.buildGarment(id, a, {});
      for (const p of g.pieces) { if (!Object.keys(p.spec.segs || {}).some(k => /^inseam/.test(k))) continue;
        const r = g0.byId[p.id]; if (!r || r.pos.length !== p.pos.length) continue;
        let n = 0, bad = 0, worst = 0;
        for (let k = 0; k < p.pos.length; k += 3) { const h = r.pos[k + 1]; if (h > y.crotch - 4 || h < y.ankle - 2) continue;
          const sgn = r.pos[k] >= 0 ? 1 : -1, S = a.legSect(h), dx = sgn * r.pos[k] - S.cx, dz = r.pos[k + 2] - S.cz, e = Math.hypot(dx / S.rx, dz / S.rz) || 1;
          const back = dz < 0 ? a.legSurf(S.cx + dx / e, h, true) : null;   // at the back the leg's real surface: under the seat it is hollowed out from the plain section
          const L = b.poseLeg(sgn, [sgn * (S.cx + dx / e), h, back === null ? S.cz + dz / e : Math.max(back, S.cz + dz / e)]), n0 = [sgn * dx / (S.rx * S.rx), 0, dz / (S.rz * S.rz)], nl = Math.hypot(...n0), R = b.legRot(sgn, h);
          const nn = [0, 1, 2].map(row => (R[row * 3] * n0[0] + R[row * 3 + 2] * n0[2]) / nl), out = (p.pos[k] - L[0]) * nn[0] + (p.pos[k + 1] - L[1]) * nn[1] + (p.pos[k + 2] - L[2]) * nn[2];
          n++; if (out < -0.3) { bad++; worst = Math.max(worst, -out); } }
        assert(bad <= 0.01 * n, `${id} ${p.id}: ${bad} of ${n} points inside the bent leg, up to ${worst.toFixed(1)} cm`);
        const W = p.nu + 1; if (p.pos.length !== 3 * W * (p.nv + 1)) continue;
        for (let jj = 0; jj <= p.nv; jj++) for (let ii = 0; ii < p.nu; ii++) { const k0 = 3 * (jj * W + ii), k1 = k0 + 3, dw = Math.hypot(p.pos[k1] - p.pos[k0], p.pos[k1 + 1] - p.pos[k0 + 1], p.pos[k1 + 2] - p.pos[k0 + 2]), dr = Math.hypot(r.pos[k1] - r.pos[k0], r.pos[k1 + 1] - r.pos[k0 + 1], r.pos[k1 + 2] - r.pos[k0 + 2]); assert(dw <= 2 * dr + 1, `${id} ${p.id}: neighbours ${dw.toFixed(1)} cm apart, ${dr.toFixed(1)} at rest (row ${jj})`); }
      }
    }
  }, true);
  SewTests.add('pose: a garment on a posed figure, cut from the pieces kept at rest, is worn just as one drafted afresh', () => {
    const F = SF.FORMS.w, a = SF.makeBody(F), b = SF.makeBody({ ...F, armOut: 60, armFwd: 25, elbow: 50, stance: 60, armOutR: 30, elbowR: 90, armTwist: 40, forearmTurn: 60, wrist: 30, fingers: 70, armTwistR: -20, thighFwd: 20, kneeBend: 50, ankleBend: 15, kneeBendR: 20 });
    for (const [i, id] of SewTests.garments().entries()) {
      if (!SewTests.mine(i)) continue;
      SF.restKept = false; const fresh = SF.buildGarment(id, b, {}); SF.restKept = true;
      const rest = SF.buildGarment(id, a, {}), kept = SF.buildGarment(id, b, {});
      for (const p of fresh.pieces) { const q = kept.byId[p.id], r = rest.byId[p.id]; assert(q && q.pos.length === p.pos.length, `${id} ${p.id}: not the same grid`);
        let d = 0; for (let k = 0; k < p.pos.length; k++) d = Math.max(d, Math.abs(p.pos[k] - q.pos[k])); assert(d < 1e-3, `${id} ${p.id}: worn ${d.toFixed(4)} cm away from a fresh build`);
        if (r.drafted) for (let k = 0; k < q.flat.length; k++) assert(q.flat[k] === r.flat[k], `${id} ${p.id}: not cut as at rest`); }
    }
  }, true);
  // The page has a slow garment's pieces drafted by background workers, a few pieces each, and only finishes them itself.
  SewTests.add('workers: a garment drafted piece by piece elsewhere is the very garment drafted in one go', () => {
    const F = SF.FORMS.w;
    for (const [id, M] of [['plumwindbreaker', F], ['trenchcoat', { ...F, armOut: 40, elbow: 30, stance: 20, kneeBend: 30, thighFwd: 10 }]]) {
      const b = SF.makeBody(M), whole = SF.buildGarment(id, b, {});
      SF.buildGarment('straightlegjeans', SF.makeBody(SF.FORMS.m), {});   // nothing of that build is kept for the next
      const plan = SF.draftPlan(id, b, {}), ids = plan.pieces.map(p => p[0]), parts = [0, 1, 2].map(k => SF.draftPieces(id, b.M, {}, ids.filter((_, i) => i % 3 === k)));
      SF.premade(plan, parts); assert(SF.premadeKey() === SF.garmentKey(id, b, {}), `${id}: the page would not know the pieces are waiting`); const d0 = SF.draftPiece; let drafted = 0; SF.draftPiece = (...a) => { drafted++; return d0(...a); };
      let g; try { g = SF.buildGarment(id, b, {}); } finally { SF.draftPiece = d0; }
      assert(drafted === 0, `${id}: ${drafted} pieces drafted again instead of taken as drafted`);
      assert(g.pieces.length === whole.pieces.length && g.ops.length === whole.ops.length, `${id}: not the same pieces and steps`);
      for (const [i, p] of whole.pieces.entries()) for (const k of ['pos', 'flat', 'nor']) { const a = p[k], c = g.pieces[i][k]; assert(a.length === c.length && a.every((v, j) => v === c[j]), `${id} ${p.id}: ${k} not the same`); }
      // on a posed figure the pieces drafted at rest are kept for the next pose (which the page then drafts itself), and only for this fit
      const posed = M !== F, len = SF.GARMENTS[id].fit.find(d => d.key === 'length'); assert(!!SF.restFlats(id, b, {}) === posed, `${id}: pieces kept at rest ${posed ? 'not ' : ''}found`);
      if (posed && len) assert(!SF.restFlats(id, b, { length: len.def === len.min ? len.max : len.min }), `${id}: pieces kept at rest found for another fit`);
    }
  });
  // A look of several garments drafts each of them for every pose: what is kept for one must not be lost to the next.
  SewTests.add('build caches hold several garments', () => {
    const b = SF.makeBody({ ...SF.FORMS.w, armOut: 40, armFwd: 30 });
    const first = SF.buildGarment('greytee', b, {}); SF.buildGarment('chinoshorts', b, {});
    assert(SF.restFlats('greytee', b, {}), 'the tee’s pieces at rest were lost to the shorts');
    const again = SF.buildGarment('greytee', b, {});
    for (const [i, p] of first.pieces.entries()) assert(p.pos.every((v, j) => v === again.pieces[i].pos[j]), `greytee ${p.id}: not where it was`);
    // the workers' pieces for two garments, handed over one after the other: each build takes its own
    const F = SF.makeBody(SF.FORMS.w), plans = ['plumwindbreaker', 'trenchcoat'].map(id => [id, SF.draftPlan(id, F, {})]);
    for (const [id, plan] of plans) SF.premade(plan, [SF.draftPieces(id, F.M, {}, plan.pieces.map(p => p[0]))]);
    for (const [id] of plans) assert(SF.premadeKey(SF.garmentKey(id, F, {})), `${id}: its pieces are not waiting`);
    const d0 = SF.draftPiece; let drafted = 0; SF.draftPiece = (...a) => { drafted++; return d0(...a); };
    try { for (const [id] of plans) SF.buildGarment(id, F, {}); } finally { SF.draftPiece = d0; }
    assert(drafted === 0, `${drafted} pieces drafted again instead of taken as drafted`);
  });
  SewTests.add('lab: a look only made ready to draft (as the page asks for it) is the look drafted', () => {
    const b = SF.makeBody(SF.FORMS.w);
    for (const id of ['trenchcoat', 'velvetgown', 'tutu', 'redtankswimsuit', 'straightlegjeans', 'lacebralette']) for (const o of [{ temp: 1, misfit: 1, fabrics: Infinity, changes: Infinity }, { temp: 0.6, misfit: 0.3, fabrics: 3, changes: 6 }]) {
      const rnd = () => { let n = id.length * 31 + 7; return () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648; }, a = SF.labLook(id, b, o, rnd()), c = SF.labLook(id, b, { ...o, plan: true }, rnd());
      if (a) { assert(c && c.plan && c.plan.raw, `${id}: no plan given back`); delete a.plan; delete c.plan; }
      assert(JSON.stringify(a) === JSON.stringify(c), `${id} ${JSON.stringify(o)}: another look`);
    }
    SF.buildGarment('straightlegjeans', b, {});   // the drafted look was held for the next ask: not for another test's
  });
  SewTests.add('legs: a garment with trouser legs below the knee tells the boots about them', () => {
    const b = SF.makeBody({ ...SF.FORMS.w });
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const g = SF.buildGarment(id, b, {}); let lo = 999; for (const p of g.pieces) if (Object.keys(p.spec.segs || {}).some(k => /^inseam/.test(k))) for (let k = 1; k < p.pos.length; k += 3) lo = Math.min(lo, p.pos[k]);
      if (lo < b.y.knee) assert(g.legs && g.legs.sect, `${id}: its legs end ${lo.toFixed(0)} cm from the floor, but it returns no legs, so a boot would not take them in`); }
  }, true);
  SewTests.add('sleeves: the outside of a sleeve and of a cuff is the side away from the arm, where their stitches are drawn', () => {
    const b = SF.makeBody({ ...SF.FORMS.w }), V = SF.vec;
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const p of SF.buildGarment(id, b, {}).pieces) { if (!/^(sleeve|cuff|cap|puff|wrist)[LR]$/.test(p.id) || p.spec.ribbon) continue;
        let out = 0, n = 0;
        for (let u = 0.1; u < 0.95; u += 0.1) for (let v = 0.1; v < 0.6; v += 0.1) { const P = p.at(u, v), sgn = P[0] > 0 ? 1 : -1, A = b.arms[sgn], d = V.sub(P, A.S), t = V.dot(d, A.d); if (Math.abs(P[0]) < b.M.shoulder / 4 || t < 4 || Math.sqrt(V.dot(d, d) - t * t) > 13) continue /* a cuff of a trouser leg, say */; n++; if (V.dot(p.norAt(u, v), [0, 1, 2].map(k => d[k] - A.d[k] * t)) > 0) out++; }
        if (n > 8) assert(out > 0.7 * n, `${id}: ${p.id} faces inwards (${out} of ${n})`); } }
  }, true);
  SewTests.add('lab: no more changes, fabrics or unsuitable cloths than the settings allow, and nothing changes that is not listed', () => {
    const b = SF.makeBody({ ...SF.FORMS.w });
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const G = SF.GARMENTS[id], rnd = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(i + 7), f0 = { cloth: G.cloth, print: G.print, colour: G.colour }, fit0 = SF.defaultFit(id), g0 = SF.buildGarment(id, b, {}), own = SF.fabricsUsed(g0, f0, {}).size;
      for (const o of [{ temp: 1, misfit: 0, fabrics: own, changes: 3 }, { temp: 1, misfit: 0.4, fabrics: own + 1, changes: Infinity }, { temp: 1, misfit: 1, fabrics: Infinity, changes: 0 }, { temp: 0, misfit: 1, fabrics: Infinity, changes: Infinity }]) {
        const L = SF.labLook(id, b, o, rnd), tag = `${id} ${JSON.stringify(o)}`; assert(L, `${tag}: no look`);
        const g = SF.buildGarment(id, b, L.fit), fits = Object.keys(fit0).filter(k => L.fit[k] !== fit0[k]).length, fabs = ['cloth', 'print', 'colour'].filter(k => L.fabric[k] !== f0[k]).length, n = L.changes.length;
        assert(n <= o.changes, `${tag}: ${n} changes`); if (o.temp === 0) assert(n === 0, `${tag}: ${n} changes at 0`);
        const by = k => L.changes.filter(c => c.kind === k).length; assert(by('fit') === fits && by('fabric') === fabs && by('thread') === (L.thread !== G.thread ? 1 : 0) && (by('piece') > 0) === (Object.keys(L.over).length > 0), `${tag}: the list of changes is not what changed`);
        assert(SF.fabricsUsed(g, L.fabric, L.over).size <= o.fabrics, `${tag}: ${SF.fabricsUsed(g, L.fabric, L.over).size} fabrics`);
        assert(SF.misfit(L.fabric.cloth, G) <= o.misfit, `${tag}: ${L.fabric.cloth} does not suit it`);
        for (const [pid, f] of Object.entries(L.over)) { const p = g.byId[pid]; if (p) assert(SF.misfit(f.cloth, G, SF.pieceFab(p, f0, {}).cloth) <= o.misfit, `${tag}: ${pid} in ${f.cloth}`); } } }
    assert(SF.labLook('tutu', b, { temp: 1, misfit: 1, fabrics: 1, changes: 5 }) === null, 'a garment of several fabrics is passed over when only one is allowed');
  }, true);
  SewTests.add('lab: Randomize deals every garment once before any comes again, and never the one already worn', () => {
    const look = SF.labLook, all = Object.keys(SF.GARMENTS), deck = [], seen = []; let n = 3, not = all[5];
    SF.labLook = id => ({ id });   // the deal is what is tested here, not the look
    try { for (let i = 0; i < 3 * all.length; i++) { const L = SF.labPick(not, null, { fabrics: Infinity }, () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648, deck); assert(L && L.id !== not, `pick ${i}: ${L && L.id} again`); seen.push(not = L.id); } }
    finally { SF.labLook = look; }
    for (let r = 0; r < 3; r++) { const round = new Set(seen.slice(r * all.length, (r + 1) * all.length)); assert(round.size === all.length, `round ${r}: ${all.length - round.size} garments came twice`); }
  });
  SewTests.add('deal: each of a list once before any again; one passed over now comes later in the same round', () => {
    const ids = ['a', 'b', 'c', 'd', 'e'], deck = []; let n = 11; const rnd = () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648;
    const got = [SF.deal(deck, ids, id => id !== 'c', rnd)]; while (got.length < 5) got.push(SF.deal(deck, ids, () => true, rnd));
    assert(new Set(got).size === 5, `one round: ${got}`); assert(SF.deal(deck, ids, () => true, rnd) && deck.length === 4, 'a new round when the deck is empty');
    assert(SF.deal([], ids, () => false, rnd) === null, 'nothing that will do: null');
  });
  SewTests.add('categories: every garment is in a product group, every texture in a texture group, and the table of fabrics is right', () => {
    const all = Object.keys(SF.GARMENTS), listed = new Set(SF.PRODUCTS.flatMap(g => g.ids)), cl = new Set(SF.TEXTURES.flatMap(t => t.cloths)), pr = new Set(SF.TEXTURES.flatMap(t => t.prints));
    for (const id of all) assert(listed.has(id), `${id} is in no product group`);
    for (const id of listed) assert(SF.GARMENTS[id], `product group names an unknown garment, ${id}`);
    for (const c of Object.keys(SF.CLOTHS)) assert(cl.has(c), `cloth ${c} is in no texture group`); for (const c of cl) assert(SF.CLOTHS[c], `unknown cloth ${c}`);
    for (const p of Object.keys(SF.PRINTS)) assert(p === 'solid' || pr.has(p), `print ${p} is in no texture group`); for (const p of pr) assert(SF.PRINTS[p], `unknown print ${p}`);
    const b = SF.makeBody({ ...SF.FORMS.w });
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      const G = SF.GARMENTS[id], g = SF.buildGarment(id, b, {}), has = [...new Set(g.pieces.filter(p => p.spec.kind !== 'zip').map(p => { const f = { cloth: G.cloth, print: G.print, ...(p.spec.fab || {}) }; return f.cloth + '/' + f.print; }))].sort().join(' ');
      assert(has === SF.fabricsOf(id).map(f => f.join('/')).sort().join(' '), `${id}: FABRICS in shared-09c-categories.js should say '${has}'`); }
  }, true);
  // Laid flat from the middle of the leg, the pieces took the shaping of the hips in their centre seams too: a stripe ran out
  // from the seam over the hips and back in to the crotch, and the two legs together drew a pointed oval on the front.
  SewTests.add('print: it runs straight down the centre seams of the legs, front and back, and joins up across them', () => {
    const bodies = ['w', 'm', 'wl'].map(f => SF.makeBody({ ...SF.FORMS[f] })); let n = 0;
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const b of i % 8 ? bodies.slice(0, 1) : bodies) { const g = SF.buildGarment(id, b, {}), at = { front: {}, back: {} };
        for (const p of g.pieces) { if (!/^(front|back|leg)[LR]$/.test(p.id) || !(p.spec.chart && p.spec.chart.f0 && p.spec.chart.yq)) continue; n++; const W = p.nu + 1, T = p.print || p.tex || p.flat;
          const st = SF.GARMENTS[id].stretch[0] || 1;
          for (const [col, dir, where] of [[0, 1, 'front'], [p.nu, -1, 'back']]) { if (p.spec.L(0.5)[0] !== 0 && where === 'front' || p.spec.R(0.5)[0] !== 1 && where === 'back') continue; let x0 = null;
            for (let j = p.nv; j >= 0; j--) { const k = j * W + col, y = p.pos[3 * k + 1]; if (!(Math.abs(p.pos[3 * k]) < 0.6 && y > b.y.crotch + 1)) continue;
              const up = `${id} ${p.id}, ${(y - b.y.crotch).toFixed(1)} cm above the crotch`, x = T[2 * k]; if (x0 === null) x0 = x;
              assert(Math.abs(x - x0) < 0.6, `${up}: the print is ${Math.abs(x - x0).toFixed(1)} cm away from where it is at the top of the centre ${where} seam`);
              if (p.spec.chart.centre) assert(Math.abs(p.spec.grain === 0.5 && where === 'back' ? x - 3 * Math.round(x / 3) : x) < 0.3, `${up}: the print does not start at the centre ${where}`);   /* so that the two legs mirror each other; a leg of tights is one tube, whole repeats of 3 cm round to the back */
              (at[where][p.id.slice(-1)] ||= []).push(y - T[2 * k + 1]);
              // and beside the seam it lies as far from it as the cloth does, with no hook or fold in it
              let d = 0; for (let i = 1; i <= p.nu && d < 4; i++) { const m = k + dir * i, o = m - dir; d += Math.hypot(...[0, 1, 2].map(c => p.pos[3 * m + c] - p.pos[3 * o + c])); const t = Math.abs(T[2 * m] - T[2 * k]); assert(t < 1.2 * d + 0.5 && t > 0.6 * st * d - 0.5, `${up}, ${d.toFixed(1)} cm from the centre ${where}: the print is ${t.toFixed(1)} cm from it`); } } } }
        for (const [where, s] of Object.entries(at)) if (s.L && s.R) assert(Math.abs(s.L[0] - s.R[0]) < 0.3, `${id}: the print on the two legs is ${Math.abs(s.L[0] - s.R[0]).toFixed(1)} cm apart in height at the centre ${where}`); } }
    assert(n > 0 || SewTests.only, 'no garment has legs');
  }, true);
  // Under a man the hem of a short leg dips at the inside leg. The suede shorts' front is cut in two, and the seam between the two
  // parts began at that lowest height, 5 cm under the hem where the seam meets it: the corners of both pieces were apart, their rows
  // of points slanted, and a point of cloth hung down from the hem at the seam.
  SewTests.add('legs: the edges of every leg piece meet at its four corners, on a man too', () => {
    const bodies = ['m', 'w'].map(f => SF.makeBody({ ...SF.FORMS[f] })); let n = 0;
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const b of i % 8 ? bodies.slice(0, 1) : bodies) for (const p of SF.buildGarment(id, b, {}).pieces) { const s = p.spec; if (!(s.chart && s.chart.centre && s.B && s.T && s.L && s.R) || s.ribbon || s.fill) continue; n++;
        for (const [nm, A, B] of [['hem, first', s.B(0), s.L(0)], ['hem, last', s.B(1), s.R(0)], ['top, first', s.T(0), s.L(1)], ['top, last', s.T(1), s.R(1)]]) { const d = Math.hypot((A[0] - B[0]) * 60, A[1] - B[1]);
          assert(d < 0.05, `${id} ${p.id} (${b === bodies[0] ? 'man' : 'woman'}): its edges are ${d.toFixed(1)} cm apart at the corner ${nm}`); } } }
    assert(n > 0 || SewTests.only, 'no garment has legs');
  }, true);
  // Under a man the cloth of a loose leg comes in to the centre line in front, a little way round from the inside leg. The cloth
  // between the two went out again, to where his thigh is, and lay on his front under the cloth over it: a pleat that came
  // through in strips on short shorts. And below where his thighs part the two legs' cloth crossed, each half a centimetre over
  // on the other's side.
  SewTests.add('legs: under a man the fork of a loose leg stays at the centre line, and the legs do not cross where his thighs part', () => {
    const b = SF.makeBody({ ...SF.FORMS.m }), yc = b.y.crotch; let n = 0;
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const p of SF.buildGarment(id, b, {}).pieces) { const ch = p.spec.chart; if (!(ch && ch.centre && ch.fork) || p.spec.fill || p.spec.ribbon || p.spec.layer || !/^(front|leg)[LR]$/.test(p.id)) continue; const W = p.nu + 1, par = p.drafted.par, sg = ch.orient;
        for (let k = 0; k < W * (p.nv + 1); k++) { const pp = par[2 * k], q = par[2 * k + 1], x = sg * p.pos[3 * k]; if (!(q < yc && pp < 0.25)) continue; n++;
          if (pp > 0.01 && ch.fork(pp, q)) assert(x < 0.08, `${id} ${p.id}: the fork lies ${x.toFixed(1)} cm out from the centre line, ${(yc - q).toFixed(1)} cm under the crotch`);
          if (q < yc - b.frontMeet - 0.2) assert(x > -0.08, `${id} ${p.id}: the cloth is ${(-x).toFixed(1)} cm over on the other leg's side, ${(yc - q).toFixed(1)} cm under the crotch`); } } }
    assert(n > 0 || SewTests.only, 'no garment has loose legs');
  }, true);
  // The rows of points of a loose leg lie nearly 3 cm apart, and the cloth turns in between the legs within 0.6 cm: from a row just over
  // the crotch to one just under it the cloth was drawn straight across, a dent with a gap in it.
  SewTests.add('crotch: the cloth is closed down to the crotch, and turns in between the legs only there', () => {
    const bodies = ['w', 'm', 'wl'].map(f => SF.makeBody({ ...SF.FORMS[f] }));
    for (const [i, id] of SewTests.garments().entries()) { if (!SewTests.mine(i)) continue;
      for (const b of i % 8 ? bodies.slice(0, 1) : bodies) { const g = SF.buildGarment(id, b, {}), yc = b.y.crotch;
        for (const p of g.pieces) { if (!(p.spec.chart && p.spec.chart.centre)) continue; const W = p.nu + 1;
          for (const [col, e, c, s] of [[0, 'L', 0, 1], [p.nu, 'R', 1, -1]]) { if (p.spec[e](0.5)[0] !== c) continue;
            for (let j = 1; j <= p.nv; j++) { const a = 3 * (j * W + col), o = a - 3 * W, y = p.pos[a + 1] - yc; if (y < 0.9 || y > 12) continue;
              const lean = s * (b.torso(c ? Math.PI : 0, y + yc)[2] - b.torso(c ? Math.PI : 0, Math.max(yc, p.pos[o + 1]))[2]);   // what the body itself leans over between the two rows, under a belly
              const d = s * (p.pos[a + 2] - p.pos[o + 2]) - Math.max(0, lean); assert(d < 1.5, `${id} ${p.id}: the cloth turns in ${d.toFixed(1)} cm from a row ${y.toFixed(1)} cm above the crotch`); }
            // a place on the piece is where it was: the crotch end of its seams is at the crotch
            for (const [nm, sg] of Object.entries(p.segs)) if (sg[0] === e && /^(inseam|inF|inB)$/.test(nm) && sg[2] < 1) { const y = p.at(c, sg[2])[1], q = p.spec[e](sg[2])[1]; assert(Math.abs(y - q) < 0.15, `${id} ${p.id}: the top of the inside leg is drawn ${Math.abs(y - q).toFixed(2)} cm away from where it is`); } } } } }
  }, true);
  SewTests.add('look: every garment has a slot', () => {
    for (const id of Object.keys(SF.GARMENTS)) assert(['whole', 'top', 'bottom', 'over'].includes(SF.slotOf(id)), `${id}: slot ${SF.slotOf(id)}`);
    const want = { whole: 'linensuit shellsuit scrubs camouniform floralsundress redtankswimsuit whitesuittee combinations onesleeve', bottom: 'frenchknickers bloomers fishnets chinoshorts minttrousers tutu crinolinecage tulleteddy', top: 'greytee stripedshirt camisole mohairsweater', over: 'bomber trenchcoat lilacblazer peachblazer' };
    for (const [slot, ids] of Object.entries(want)) for (const id of ids.split(' ')) assert(SF.slotOf(id) === slot, `${id}: ${SF.slotOf(id)}, not ${slot}`);
    assert(SF.SLOTS.join(' ') === 'bottom top over', `SF.SLOTS ${SF.SLOTS}`);
  });
  SewTests.add('look: put, take off and choose', () => {
    const rec = SF.lookRecord, ids = L => SF.lookWorn(L).map(([s, r]) => s + ':' + r.garment).join(' ');
    let L = SF.lookPut(SF.lookOf(rec('greytee')), rec('chinoshorts'));
    assert(ids(L) === 'bottom:chinoshorts top:greytee' && L.chosen === 'bottom', `tee and shorts: ${ids(L)}, chosen ${L.chosen}`);
    L = SF.lookPut(L, rec('bomber'));
    assert(ids(L) === 'bottom:chinoshorts top:greytee over:bomber' && L.chosen === 'over', `and a bomber: ${ids(L)}, chosen ${L.chosen}`);
    const off = SF.lookOff(L, 'over');
    assert(ids(off) === 'bottom:chinoshorts top:greytee' && off.chosen !== 'over' && off.slots[off.chosen], `bomber off: ${ids(off)}, chosen ${off.chosen}`);
    assert(ids(L) === 'bottom:chinoshorts top:greytee over:bomber', 'the look given is not changed');
    assert(SF.lookChoose(L, 'top').chosen === 'top', 'choose the top');
    const again = SF.lookPut(L, rec('oxfordshirt')); assert(ids(again) === 'bottom:chinoshorts top:oxfordshirt over:bomber' && !again.aside.top, `a shirt for the tee: ${ids(again)}`);
  });
  SewTests.add('look: put aside and brought back', () => {
    const rec = SF.lookRecord, ids = L => SF.lookWorn(L).map(([s, r]) => s + ':' + r.garment).join(' ');
    let L = SF.lookPut(SF.lookPut(SF.lookOf(rec('greytee')), rec('chinoshorts')), rec('trenchcoat'));
    L = SF.lookPut(L, rec('floralsundress'));
    assert(ids(L) === 'whole:floralsundress over:trenchcoat' && L.chosen === 'whole', `a dress: ${ids(L)}`);
    assert(L.aside.top.garment === 'greytee' && L.aside.bottom.garment === 'chinoshorts', 'the tee and the shorts put aside');
    const back = SF.lookPut(L, rec('greytee'));
    assert(ids(back) === 'bottom:chinoshorts top:greytee over:trenchcoat' && back.aside.whole.garment === 'floralsundress', `the tee again: ${ids(back)}`);
    const off = SF.lookOff(L, 'whole');
    assert(ids(off) === 'bottom:chinoshorts top:greytee over:trenchcoat', `the dress off: ${ids(off)}`);
  });
  SewTests.add('look: choosing keeps each record', () => {
    const tee = { ...SF.lookRecord('greytee'), fit: { ...SF.defaultFit('greytee'), length: 4 }, fabric: { cloth: 'jersey', print: 'solid', colour: '#123456' } };
    const L = SF.lookPut(SF.lookOf(tee), SF.lookRecord('chinoshorts')), back = SF.lookChoose(SF.lookChoose(L, 'bottom'), 'top');
    assert(back.chosen === 'top' && JSON.stringify(back.slots.top) === JSON.stringify(tee), 'the tee as it was');
  });
  SewTests.add('look: Randomize dresses the whole figure, or changes one slot', () => {
    const look = SF.labLook, ids = Object.keys(SF.GARMENTS), rnd = (n => () => (n = (n * 1103515245 + 12345) % 2147483648) / 2147483648)(5), decks = {}, firsts = new Set(), counts = { over: 0 };
    SF.labLook = id => ({ id });   // the outfit and the deal are what is tested here, not each garment's look
    try {
      for (let i = 0; i < 2 * ids.length; i++) {
        const O = SF.labOutfit(['greytee'], null, { fabrics: Infinity }, rnd, decks), slots = O.map(L => SF.slotOf(L.id)), has = s => slots.includes(s);
        assert(O.length && O[0].id !== 'greytee', `outfit ${i}: ${O.map(L => L.id)}, first is the tee worn`);
        assert(new Set(slots).size === slots.length, `outfit ${i}: a slot twice (${slots})`);
        assert(has('whole') ? !has('top') && !has('bottom') : has('top') && has('bottom'), `outfit ${i}: not dressed (${slots})`);
        firsts.add(O[0].id); if (has('over')) counts.over++;
      }
      assert(firsts.size === ids.length - 1, `every garment but the one worn comes first: ${ids.length - 1 - firsts.size} did not`);
      assert(counts.over > 0.15 * 2 * ids.length && counts.over < 0.8 * 2 * ids.length, `a coat over it now and then: ${counts.over} of ${2 * ids.length}`);
      for (const slot of ['whole', 'top', 'bottom', 'over']) for (let i = 0; i < 30; i++) {
        const L = SF.labPick('x', null, { fabrics: Infinity }, rnd, decks['garment.' + slot] ||= [], slot);
        assert(L && SF.slotOf(L.id) === slot, `a ${slot}: ${L && L.id} is a ${L && SF.slotOf(L.id)}`);
      }
    } finally { SF.labLook = look; }
  });
  SewTests.add('look: the last garment stays', () => {
    const L = SF.lookOf(SF.lookRecord('greytee')), off = SF.lookOff(L, 'top');
    assert(off.slots.top && off.slots.top.garment === 'greytee' && off.chosen === 'top', 'still the tee');
  });
  SewTests.add('look: a damaged look is refused', () => {
    assert(SF.lookValid(null) === null && SF.lookValid('x') === null && SF.lookValid({}) === null, 'not a look');
    const ok = SF.lookPut(SF.lookOf(SF.lookRecord('greytee')), SF.lookRecord('chinoshorts'));
    assert(JSON.stringify(SF.lookValid(JSON.parse(JSON.stringify(ok)))) === JSON.stringify(ok), 'a good look comes back as it was');
    const bad = JSON.parse(JSON.stringify(ok)); bad.slots.bottom.garment = 'nosuchgarment';
    const v = SF.lookValid(bad); assert(v && !v.slots.bottom && v.slots.top && v.chosen === 'top', 'an unknown garment is dropped');
    const odd = JSON.parse(JSON.stringify(ok)); odd.slots.top.fit.length = 1e6; odd.slots.top.fabric.colour = 'red';
    const w = SF.lookValid(odd); assert(w.slots.top.fit.length === SF.defaultFit('greytee').length && w.slots.top.fabric.colour === SF.lookRecord('greytee').fabric.colour, 'a value out of range is the design’s');
    const wrong = JSON.parse(JSON.stringify(ok)); wrong.slots.top = { ...wrong.slots.bottom }; assert(!SF.lookValid(wrong).slots.top, 'a garment in a slot it does not go in is dropped');
  });
  SewTests.add('mannequin: a file gives back what was put in it', () => {
    const outfit = SF.lookPut(SF.lookOf(SF.lookRecord('greytee')), SF.lookRecord('chinoshorts')); outfit.slots.top.fit.length = SF.GARMENTS.greytee.fit.find(d => d.key === 'length').max; outfit.slots.bottom.fabric.colour = '#123456';
    const m = { name: 'Red <b>coat</b>', picture: 'data:image/jpeg;base64,AAAA', data: { form: 'w', outfit } }, back = SF.mannequinRead(SF.mannequinFile([m, m]));
    assert(back.length === 2 && JSON.stringify(back[0]) === JSON.stringify(m), 'the same mannequin');
    assert(JSON.stringify(SF.lookValid(back[0].data.outfit)) === JSON.stringify(outfit), 'the same garments');
  });
  SewTests.add('mannequin: a file that is not one is refused with a message', () => {
    const says = (text, re) => { let e = null; try { SF.mannequinRead(text); } catch (x) { e = x; } assert(e && re.test(e.message), `${String(text).slice(0, 40)}: ${e && e.message}`); };
    says('not json', /not a mannequin file/); says('null', /not a mannequin file/); says('[]', /not a mannequin file/); says('{"format":"other","version":1,"mannequins":[]}', /not a mannequin file/);
    says('{"format":"sew-fantasy-mannequin","version":2,"mannequins":[{"data":{}}]}', /newer/); says('{"format":"sew-fantasy-mannequin","version":1,"mannequins":[null,3]}', /no mannequin/);
  });
  SewTests.add('mannequin: names and pictures from a file are made safe', () => {
    assert(SF.mannequinName('  a\n\tb  ') === 'a b' && SF.mannequinName(5) === '' && [...SF.mannequinName('\u{1F600}'.repeat(200))].length === 80, 'names');
    assert(SF.mannequinPicture('data:image/jpeg;base64,/9j/4AA=') && !SF.mannequinPicture('data:image/svg+xml;base64,AAAA') && !SF.mannequinPicture('https://example.com/a.jpg') && !SF.mannequinPicture('data:image/jpeg;base64,A"onerror=') && !SF.mannequinPicture('data:image/jpeg;base64,' + 'A'.repeat(3e5)), 'pictures');
  });
  SewTests.add('mannequin: renamed garments keep their fit, and missing ones are named', () => {
    const L = JSON.parse(JSON.stringify(SF.lookPut(SF.lookOf(SF.lookRecord('greytee')), SF.lookRecord('chinoshorts')))), max = SF.GARMENTS.greytee.fit.find(d => d.key === 'length').max;
    L.slots.top.garment = 'oldtee'; L.slots.top.fit.length = max; const v = SF.lookValid(L, { merged: { oldtee: 'greytee' } });
    assert(v.slots.top.garment === 'greytee' && v.slots.top.fit.length === max, 'renamed');
    const missing = [], w = SF.lookValid(L, { missing }); assert(!w.slots.top && w.slots.bottom && missing.join() === 'oldtee', 'missing');
    for (const id of ['constructor', '__proto__', 'toString']) { L.slots.top.garment = id; const none = []; assert(!SF.lookValid(L, { missing: none }).slots.top && none[0] === id, id); L.chosen = id; assert(SF.lookValid(L).chosen === 'bottom', `chosen ${id}`); }
  });
  SewTests.add('mannequin: the examples are whole and in range', () => {
    const ids = new Set();
    for (const { id, name, picture, data } of SF.EXAMPLES) {
      assert(id && !ids.has(id) && name === SF.mannequinName(name) && name && picture === SF.mannequinPicture(picture) && picture, `${id}: id, name and picture`); ids.add(id);
      const missing = [], L = SF.lookValid(data.outfit, { missing }); assert(L && !missing.length && JSON.stringify(L) === JSON.stringify(data.outfit), `${id}: garments`);
      assert(Object.hasOwn(SF.FORMS, data.form) && Object.hasOwn(SF.HAIR_STYLES, data.hair.style), `${id}: figure and hair`);
      for (const d of SF.HAIR) assert(data.hair[d.key] >= d.min && data.hair[d.key] <= d.max, `${id}: hair ${d.key}`);
      for (const d of [...SF.MEASURES, ...SF.SHAPE, ...SF.TAPE, ...SF.BUST, ...SF.LEGS, ...SF.HEAD, ...SF.POSE, ...SF.POSE_R]) if (d.key in data.M && data.M[d.key] !== null) assert(data.M[d.key] >= d.min && data.M[d.key] <= d.max, `${id}: ${d.key}`);
    }
  });
  SewTests.add('fabric: every cloth has a weave, and swim tricot is the stretchy one', () => {
    for (const [id, c] of Object.entries(SF.CLOTHS)) { const t = SF.fabricTile(id, 'solid', '#808080', 32); assert(t.length === 32 * 32 * 4 && (t[3] === 255 || c.weave === 'rings' /* the one cloth with holes of its own */), id); assert(c.name && c.note && c.thread, id); }
    assert(SF.CLOTHS.tricot.stretch > 40 && SF.CLOTHS.denim.stretch === 0);
    for (const g of Object.values(SF.GARMENTS)) { assert(SF.CLOTHS[g.cloth] && SF.PRINTS[g.print], g.name); for (const u of g.usual) assert(SF.CLOTHS[u], g.name + ' ' + u); }
  });
  SewTests.add('stitches: every machine forms a continuous repeat with the right number of threads', () => {
    const want = { lock: 2, zigzag: 2, bartack: 2, buttonhole: 2, buttonsew: 1, felled: 4, overlock3: 3, overlock4: 4, safety5: 5, cover: 3 };
    for (const [id, n] of Object.entries(want)) {
      const M = SF.MACHINES[id]; assert(M && M.name && M.stitch && M.blurb && M.phases.length >= 3, id + ' description');
      for (let i = 1; i < M.phases.length; i++) assert(M.phases[i].at > M.phases[i - 1].at, id + ' phases ascend');
      const L = 2.5, th = SF.stitchThreads(id, { stitchLen: L });
      assert(th.length === n, `${id}: ${th.length} threads, expected ${n}`);
      for (const t of th) {
        assert(/^#[0-9a-f]{6}$/i.test(t.teach), id + ' teach colour');
        for (const p of t.points) for (const v of p) assert(Number.isFinite(v), id + ' finite');
        const a = t.points[0], b = t.points[t.points.length - 1];
        assertNear(a[0], 0, 1e-6, `${id} ${t.role} starts at x = 0`); assertNear(b[0], L, 1e-6, `${id} ${t.role} ends at x = L`);
        assertNear(a[1], b[1], 1e-6, `${id} ${t.role} y continuous`); assertNear(a[2], b[2], 1e-6, `${id} ${t.role} z continuous`);
      }
    }
  });
  SewTests.add('audit: every check has a verdict, a collar is drafted to its neckline, seams are trued, and no garment is held', () => {
    const ids = SewTests.garments(), r = SF.auditSweep(undefined, undefined, ids, i => SewTests.mine(i)); let want = 0; for (let i = 0; i < ids.length * Object.keys(SF.FORMS).length; i++) if (SewTests.mine(i)) want++;
    if (r.broken.length) throw new Error(r.broken.slice(0, 3).join('; '));
    if (r.builds !== want) throw new Error('not every garment was audited');
    // 30 of 488 were held when the sweep was first run (2026-11-28); truing the seams brought it to none.
    if (r.held.length) throw new Error(`${r.held.length} garments are on hold: ${r.held.join(', ')}`);
    if (r.counts.fault) throw new Error(`${r.counts.fault} faults`);
    if (r.open.length) throw new Error(`${r.open.length} edges have no construction: ${r.open.slice(0, 6).join(', ')}`);
    const g = SF.buildGarment('uniformbelt', SF.makeBody({ ...SF.FORMS.w }), {}), neck = SF.audit(g, () => SF.CLOTHS.poplin || {}).checks.find(c => c.kind === 'neck');
    if (!neck || neck.fit !== 'pass') throw new Error('the collar does not match the neckline it is sewn to');
    // an unverified check is never a pass: a garment with one cannot be ready
    const j = SF.buildGarment('crossdress', SF.makeBody({ ...SF.FORMS.w }), {}), A = SF.audit(j, () => ({}));
    if (A.counts.unverified && A.status === 'ready') throw new Error('an unverified check was counted as a pass');
  }, true);
  SewTests.add('audit: a part that a step calls for and nobody has drafted is found; one given by size is listed', () => {
    const g = SF.buildGarment('riderpants', SF.makeBody({ ...SF.FORMS.m }), {}), A = SF.audit(g, () => SF.CLOTHS.nappa);
    for (const n of ['Fly facing', 'Pocket bag, folded in two', 'Flap behind the ankle zip']) assert(A.parts.some(q => q.name === n && q.w > 3 && q.h > 3), n + ' is not listed');
    if (A.status !== 'ready') throw new Error('the trousers should be ready, not ' + A.status);
    const z = A.checks.filter(c => c.kind === 'zip'); assert(z.length === 3 && z.every(c => c.verdict === 'pass' && c.zip < 25), 'every zip is checked on its own');
    for (const o of g.ops) delete o.parts; const B = SF.audit(g, () => SF.CLOTHS.nappa); assert(B.status === 'review' && B.checks.some(c => c.kind === 'part' && /pocket bag/.test(c.name)), 'a missing pocket bag is not found');
  });
  SewTests.add('audit: garments broken on purpose are caught (a seam that does not match, a collar too long, a hem nobody sews)', () => {
    const body = SF.makeBody({ ...SF.FORMS.w }), cloth = () => SF.CLOTHS.poplin || {}, fresh = id => SF.buildGarment(id, body, {});
    const ok = SF.audit(fresh('zebraleggings'), cloth); if (ok.status !== 'ready' || ok.coverage.open.length) throw new Error(`the leggings should be ready as drafted, not ${ok.status}`);
    if (!ok.checks.some(c => c.kind === 'waist' && c.a)) throw new Error('the waistband is not checked against the waist it is sewn to');
    // a side seam made a tenth longer on one piece only
    const a = fresh('uniformbelt'); SF.warpEdge(a.byId.back, 'sideL', a.byId.back.edgeLen('sideL') * 1.1); const A = SF.audit(a, cloth);
    if (A.status !== 'hold' || !A.checks.some(c => c.fit === 'fault' && c.a.items.concat(c.b.items).some(x => x.id === 'back' && x.seg === 'sideL'))) throw new Error('a side seam 10 % too long was not reported as a fault');
    // a collar a third longer than its neckline
    const b = fresh('uniformbelt'); SF.warpEdge(b.byId.collar, 'b', b.byId.collar.edgeLen('b') * 1.3); const B = SF.audit(b, cloth);
    if (B.status !== 'hold' || !B.checks.some(c => c.kind === 'neck' && c.fit === 'fault')) throw new Error('a collar 30 % too long was not reported as a fault');
    // the hem step left out: every seam still passes, but the hems are edges nobody sews
    const c = fresh('zebraleggings'); c.ops = c.ops.filter(o => o.seam !== 'hem'); const C = SF.audit(c, cloth);
    if (C.counts.fault || C.status === 'ready' || !C.coverage.open.length) throw new Error('a garment with its hem step removed still came out ready');
    // the waistband step left out: the band and the waist it goes on are both left over
    const d = fresh('zebraleggings'); d.ops = d.ops.filter(o => !/waistband/i.test(o.name)); const D = SF.audit(d, cloth);
    if (D.status === 'ready' || !D.coverage.open.some(e => e.id === 'band')) throw new Error('a garment with its waistband step removed still came out ready');
  });
  SewTests.add('offsetOutline: a square grows by the allowance', () => {
    const o = SF.offsetOutline([[0, 0], [10, 0], [10, 10], [0, 10]], 1);   // square corners stay square
    assertNear(o[0][0], -1, 1e-6); assertNear(o[0][1], -1, 1e-6); assertNear(o[2][0], 11, 1e-6); assertNear(o[2][1], 11, 1e-6);
    const c = SF.offsetOutline([[0, 10], [10, 10], [10, 0], [0, 0]], 1);   // the other way round, the same
    assertNear(c[0][0], -1, 1e-6); assertNear(c[0][1], 11, 1e-6);
  });
  SewTests.add('offsetOutline: a hem takes its own allowance, a sharp point is squared off', () => {
    const o = SF.offsetOutline([[0, 0], [10, 0], [10, 10], [0, 10]], i => i === 0 ? 4 : 1);   // the bottom edge a 4 cm hem
    assertNear(o[0][1], -4, 1e-6); assertNear(o[0][0], -1, 1e-6); assertNear(o[1][0], 11, 1e-6); assertNear(o[1][1], -4, 1e-6); assertNear(o[2][1], 11, 1e-6);
    const t = SF.offsetOutline([[0, 0], [20, 1], [0, 2]], 1);   // a thin point: two points instead of one far out
    if (t.length !== 4) throw new Error(`a sharp point should be squared off into two points, got ${t.length}`);
    for (const q of t) if (q[0] > 22.5) throw new Error(`the cut line runs ${q[0].toFixed(1)} cm out past a sharp point`);
    const seg = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], k = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(q[0] - a[0] - k * dx, q[1] - a[1] - k * dy); };
    const tri = [[0, 0], [20, 1], [0, 2]];
    for (const q of t) { const m = Math.min(...tri.map((a, i) => seg(q, a, tri[(i + 1) % 3]))); if (m < 0.99) throw new Error(`a point of the cut line is ${m.toFixed(2)} cm from the stitching line`); }
  });
  SewTests.add('order: a spec makes the same pattern again, also from the JSON the instructions are saved as', () => {
    const O = SF.order, X = SF.buildOrder({ garment: 'straightlegjeans', form: 'm', measures: { waist: 91.37 }, thread: '#123456' });
    assert(X.spec.measures.waist === 91.37 && X.spec.measures.height === SF.FORMS.m.height && X.spec.fabric.cloth === SF.GARMENTS.straightlegjeans.cloth && X.spec.thread === '#123456', 'what the spec leaves out is the figure\'s and the garment\'s own');
    const D = O.docModel(X), dxf = O.patternDXF(O.patternModel(X, D), { date: '2026-01-01' }), saved = JSON.parse(O.docJSON(D));
    assert(saved.spec.measures.waist === 91.37, 'the spec in the saved JSON is not rounded');
    assert(O.patternDXF(O.patternModel(SF.buildOrder(saved.spec)), { date: '2026-01-01' }) === dxf, 'the spec saved in the JSON makes the same DXF');
    const pdf = O.patternPDF(O.patternModel(X, D), 'a4'); assert(pdf && pdf.sheets > 1 && String.fromCharCode(...pdf.bytes.subarray(0, 5)) === '%PDF-', 'a PDF of several sheets');
    let threw = false; try { SF.buildOrder({ garment: 'nosuch' }); } catch (e) { threw = true; } assert(threw, 'an unknown garment is refused');
  });
})();
