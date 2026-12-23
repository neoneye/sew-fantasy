  // -------- shell: the body's torso pushed out by ease, optionally hanging from the widest point above and flared.
  // Returns fn(θ, y) → [x, y, z], valid from the floor to just above the neck base.
  SF.makeShell = function (body, o = {}) {
    const ease = o.ease ?? 1, loose = o.loose ?? 0, hangTop = o.hangTop ?? body.y.armpit, flare = o.flare ?? 0, flareTop = o.flareTop ?? body.y.waist, full = !!o.full, soft = !!o.soft;   // soft: on the figure's own rounded shoulders (sleeveless garments, whose straps must lie on them)
    const close = full && loose > 0 && loose < 0.6;
    const NT = 96, DY = 0.5, y1 = body.y.neck + 3, NY = Math.ceil(y1 / DY) + 2, yLow = body.y.crotch - body.CAP;
    const off = yLow - Math.floor(yLow / DY) * DY;   // the rows are aligned to the crotch line, so the keel is a row of its own whatever the inside leg
    const px = new Float32Array(NT * NY), pz = new Float32Array(NT * NY), ang = new Float32Array(NT * NY), hung = new Uint8Array(NT * NY);
    for (let i = 0; i < NT; i++) {
      const th = -PI + TAU * i / NT;
      let run = 0, last = 0, dx = Math.sin(th), dz = Math.cos(th);
      for (let j = NY - 1; j >= 0; j--) {
        const yy = off + j * DY;
        let base = 0;
        if (yy >= yLow - 1e-9) {
          const p = body.torso(th, Math.min(yy, body.y.neck), full, soft);
          if (body.pouchOn && Math.cos(th) > 0 && yy < body.y.crotch + body.CAPH) p[2] += body.frontPouch(p[0], yy, Math.cos(th), p[2]);   // over the front of a man's crotch, as the body is (torso returns a fresh point)
          const e = Math.hypot(p[0], p[2]);
          // a hanging shell keeps the direction of the widest section above it
          if (e > 0.4 && !(loose > 0 && yy <= hangTop && e + ease < run)) { dx = p[0] / e; dz = p[2] / e; }
          base = e + ease * Math.min(1, e / 1.5);   // where the body closes to nothing (the keel under the crotch) the ease does too, or it would hold front and back apart
        }
        let g = base;
        // Below the torso a hanging shell just keeps falling. A close one (loose < 1) lets go of the body little by little from
        // the hips down and falls on from what it has at the crotch; going over to the hips' full width there made a ledge.
        if (yy <= hangTop) { run = Math.max(run, base); if (yy >= yLow - 1e-9) last = g = lerp(base, run, close ? lerp(loose, 0.6, smooth(body.y.hip, yLow, yy)) : loose); else g = close ? last : loose > 0 ? run : 0; }
        // Below the torso a man's fullness goes on down between his thighs: a shell that falls on there goes over it, and on
        // down from it (as far out as it had to come there)
        if (yy < yLow && g > 0 && dz > 0.2 && body.pouchOn) { const need = (body.pouchZ(dx * g, yy) + ease) / dz; if (need > g) { g = need; run = Math.max(run, g); last = Math.max(last, g); } }
        g += flare * Math.max(0, flareTop - yy);
        px[j * NT + i] = dx * g; pz[j * NT + i] = dz * g; ang[j * NT + i] = Math.atan2(dx, dz); hung[j * NT + i] = loose > 0 && yy <= hangTop ? 1 : 0;
      }
    }
    // Where the body comes out again below a hanging part (the hips), a column takes the body's direction again all at once, by a
    // few degrees in one row and in a different row for each column, which showed as short horizontal creases. So down the hanging
    // part each column's direction is smoothed over a couple of centimetres; how far out it lies is kept.
    if (loose > 0) for (let i = 0; i < NT; i++) for (let j = 0; j < NY; j++) {
      const c = j * NT + i; if (!hung[c]) continue;
      let s = 0, w = 0; for (let k = -4; k <= 4; k++) { const jj = j + k; if (jj < 0 || jj >= NY || !hung[jj * NT + i]) continue; let d = ang[jj * NT + i] - ang[c]; d -= TAU * Math.round(d / TAU); const g = 5 - Math.abs(k); s += g * d; w += g; }
      const a = ang[c] + s / w, g = Math.hypot(px[c], pz[c]); px[c] = Math.sin(a) * g; pz[c] = Math.cos(a) * g;
    }
    return (th, yy) => {
      let ft = ((th + PI) / TAU) % 1; if (ft < 0) ft += 1;
      ft *= NT; const i0 = Math.floor(ft) % NT, i1 = (i0 + 1) % NT, a = ft - Math.floor(ft);
      const fy = clamp((yy - off) / DY, 0, NY - 1.001), j0 = Math.floor(fy), b = fy - j0, r0 = j0 * NT, r1 = r0 + NT;
      return [
        lerp(lerp(px[r0 + i0], px[r0 + i1], a), lerp(px[r1 + i0], px[r1 + i1], a), b), yy,
        lerp(lerp(pz[r0 + i0], pz[r0 + i1], a), lerp(pz[r1 + i0], pz[r1 + i1], a), b),
      ];
    };
  };

  // -------- the way under the crotch along the centre line, from depth zA at the front (or back) end, yc + 0.5, down
  // to yDip in the middle and up to depth zC at the other end: t 0…1 → [y, z]. A woman's (and a man's without fullness)
  // is the plain arc it always was. Over a man's fullness, straight across went through him: on that side the way first
  // runs down his front, off as far from it as it starts, to under where his thighs part in front (the body's frontMeet),
  // and only then turns under, never higher than the plain arc there. It comes in with the fullness.
  SF.crotchWay = (body, zA, zC, yDip) => {
    const yc = body.y.crotch, y0 = yc + 0.5, arc = t => [lerp(y0, yDip, Math.sin(PI * t)), lerp(zA, zC, t)];
    const wM = body.pouchOn ? smooth(0, 0.5, body.pouchK) : 0;
    if (wM <= 0) return arc;
    const fromFront = zA > zC, zS = fromFront ? zA : zC, zE = fromFront ? zC : zA, meet = Math.max(0.6, body.frontMeet), yB = yc - meet - lerp(2.2, 0.6, smooth(3, 6, meet)), tF = 0.4;   // further under while his sides meet only a little way down: a little out from the middle the body reaches lower then
    const front = yy => { let z = null; for (const x of [0.05, 0.35]) { const s = body.legSurf(x, yy, false); if (s !== null && (z === null || s > z)) z = s; } return z === null ? body.lower(1, 0, yy)[2] : z; };
    const off = zS - front(y0), zLow = front(yc - meet + 0.3), zF = Math.max(front(yB + 0.6), zLow) + off;   // the gap kept off his front, as at the start
    const arcY = z => lerp(y0, yDip, Math.sin(PI * clamp((z - zS) / (zE - zS), 0, 1)));   // the plain arc's height at that depth
    const way = t => { if (t <= tF) { const u = t / tF, yy = lerp(y0, yB, u * u * (3 - 2 * u)); return [yy, Math.max(front(Math.max(yy, yB + 0.6)), zLow) + off * (1 - 0.3 * u)]; }
      const u = (t - tF) / (1 - tF), z = lerp(zF - off * 0.3, zE, u); return [Math.min(lerp(yB, y0, u * u), arcY(z)), z]; };
    const his = fromFront ? way : t => way(1 - t);
    return wM >= 1 ? his : t => { const A = arc(t), B = his(t); return [lerp(A[0], B[0], wM), lerp(A[1], B[1], wM)]; };
  };

  // -------- charts: f(p, q) → 3D. orient = +1 when ∂p × ∂q points out of the body.
  const torsoChart = shell => ({ f: shell, orient: 1, yq: true });
  // One side of the lower body. p: 0 = centre front / inside leg, 0.5 = side seam, 1 = centre back / inside leg.
  function lowerChart(body, shell, legG, sgn) {
    const yc = body.y.crotch, BZ = body.CAPH;   // the crotch curve rounds in over the same height as the pelvis under it, so it always clears it
    // Over a man's fullness the cloth has at least this much ease, though the leg has less (a gathered leg has none at the crotch):
    // cloth gathered on to him there does not lie skin-tight, and with less the flat faces between its points, which are far
    // apart round the curve there, cut in under the cloth on a tall man.
    const POUCH_EASE = 0.6;
    // worn = true: the cloth as it lies on the body. false: the same cloth as drafted, where the strip under the
    // crotch keeps its length up the rise, so the flat pattern gets the usual smooth crotch curve and fork.
    // How far past the centre line the worn cloth reaches (ringX's floor): half a centimetre, so the two legs' cloth overlaps where it
    // meets. Under a man it meets lower in front than his thighs do, and from where they part the two legs' cloth, each half a
    // centimetre over on the other's side, crossed in the open between them: seen from in front and from below, strips of cloth
    // through one another under the hem of short shorts, and the rows of stitching on them. From there down it reaches the centre
    // line and no further, so the two lie against each other. The drafted cloth is left as it was, and so is a close-fitting leg.
    const yPart = yc - body.frontMeet, wM = body.pouchOn ? smooth(0, 0.5, body.pouchK) : 0 /* it comes in with his fullness, so from nothing nothing jumps */, past = q => -0.5 * lerp(1, smooth(yPart, yPart + 1.5, q), wM);
    const xRing = (S, q, c, n, lo) => body.ringX(S, c, Math.min(q, yc) + (body.pouchOn && n > 0 ? 3 * smooth(0, 0.4, n) * body.pouchK : 0), lo, n);   /* how far from the centre line the cloth lies, at the cosine and sine of the angle round the leg */
    // fork(p, q): under a man, the cloth at (p, q) of a loose leg is between the inside leg and the place where the cloth comes in to
    // the centre line in front (see surf): folded away behind the cloth that shows. A row of stitching is not drawn on it.
    const fork = (p, q) => { if (wM < 0.5 || q >= yc || p <= 0 || p >= 0.25) return false; const S = legG(q), lo = past(q);
      for (let a = p + 0.004; a < 0.254; a += 0.01) { const b = Math.min(a, 0.25); if (xRing(S, q, Math.cos(TAU * b), Math.sin(TAU * b), lo) <= lo + 0.02) return true; } return false; };
    const surf = worn => (p, q) => {
        const S = legG(Math.min(q, yc));
        // the cloth follows the thigh in to the centre line under the crotch, as the body does
        const pe = worn ? body.pEff(p, q) : p, cs = Math.cos(TAU * pe), sn = Math.sin(TAU * pe), xAt = (c, n) => xRing(S, q, c, n, worn ? past(q) : -0.5);
        let lx = xAt(cs, sn);
        // Under a man the cloth comes in to the centre line in front, a little way round from the inside leg. The cloth between
        // the two (the fork) went out again on its way to the inside leg, to where his thigh is, and was laid on his front with
        // the rest: a pleat a centimetre wide lying flat under the cloth over it, and coming through it in strips where the rows
        // of points are far apart (loose short shorts). The fork stays at the centre line instead, as far in as the cloth gets
        // further round; the inside leg itself is where it was, so the seam there still meets the back's.
        if (worn && body.pouchOn && pe > 0 && pe < 0.25 && q < yc + 0.3) { let m = lx; for (let a = pe + 0.01; a < 0.26 && m > -0.5; a += 0.01) { const b = Math.min(a, 0.25), x = xAt(Math.cos(TAU * b), Math.sin(TAU * b)); if (x < m) m = x; }
          lx = lerp(lx, m, wM * smooth(0, 0.008, pe) * (1 - smooth(yc, yc + 0.3, q))); }   // sn: on a man the cloth meets lower in front, over his fullness, as the body does, and a little lower still (its leg is wider, and parted above where his do). The lowering starts right at the inside seam: started further round, the cloth's corner there lay a little inside his, where his legs part under the fullness
        const L = [sgn * lx, q, body.hipBack(lx, S.cz + S.rz * sn - body.legBack(p, q), sn, q, S.ease + 0.3, S.sharp || 9, S.cx + S.rx)];   // the cheek runs down on to the back of the thigh, and the cloth with it
        if (q <= yc) { L[2] += body.frontPouch(lx, q, Math.max(Math.min(1, 2 * sn), clamp((L[2] - S.cz) / 3, 0, 1)), L[2], Math.max(S.ease, POUCH_EASE) + 0.3); if (worn) onFront(L, q, sn, Math.max(S.ease, POUCH_EASE) + 0.3); return L; }   // over the front of a man's crotch, as the body is: all of it a little further round on to the inside than the body takes it (the cloth reaches past the centre line there), and wherever the cloth lies well in front of the leg's middle
        const T = shell(sgn * body.thOf(p, q), q), s = (q - yc) / BZ;
        if (s >= 1) return T;
        const B = lerp3(L, T, body.blendB(p, s)), half = lerp(S.cx + S.rx, shell(PI / 2, q)[0], body.blendB(0.5, s));
        // still outside the cheek at the place the blend has moved it to. That hold lets go by the top of the blend, where the
        // cloth is the shell's: had it held to the end, the cloth stepped in there all at once, a ledge right round the hips.
        const k = 1 - smooth(0.45, 1, s);
        if (sn < 0) B[2] = lerp(B[2], Math.min(B[2], body.backOutline(B[0], q, half, S.ease + 0.3)), Math.min(1, -sn * 9) * k);
        else { B[2] = lerp(B[2], Math.max(B[2], body.frontOutline(B[0], q, half, S.ease + 0.3)), Math.min(1, sn * 9) * k); B[2] += body.frontPouch(B[0], q, sn, B[2], Math.max(S.ease, POUCH_EASE) + 0.3); }
        return B;
    };
    // f0 is the drafted surface at rest, which the flat pattern is unrolled from; f is the worn surface in the figure's pose
    // Close-cut stretch garments are worn skin-tight: the body's own surface pushed out along its normal by the
    // ease, so the cloth goes into the cleft and tucks under each buttock instead of spanning across them.
    const tight = legG(yc).close, e0 = (legG(yc).ease || 0) + 0.15, { sub, cross, len } = SF.vec;
    const hugF = (p, q) => {
      const P = body.lower(sgn, p, q), S = body.legSect(Math.min(q, yc)), r = [P[0] - sgn * S.cx * (1 - smooth(yc, yc + BZ, q)), 0, P[2] - S.cz];
      let n = cross(sub(body.lower(sgn, Math.min(1, p + 0.004), q), body.lower(sgn, Math.max(0, p - 0.004), q)), sub(body.lower(sgn, p, q + 0.15), body.lower(sgn, p, q - 0.15)));
      let l = len(n); if (l < 1e-7) { n = r; l = len(r) || 1; }
      if (n[0] * r[0] + n[2] * r[2] < 0) l = -l;
      const bw = legG(Math.min(q, yc)).bell || 0, rl = Math.hypot(r[0], r[2]) || 1, x = P[0] + n[0] / l * e0 + r[0] / rl * bw;   // a flared leg stands off the calf, evenly all round
      const out = [sgn * Math.max(-0.3, sgn * x), P[1] + n[1] / l * e0 * 0.5, P[2] + n[2] / l * e0 + r[2] / rl * bw];
      // Under a man's crotch his ring runs on in behind his fullness (it is folded there), and cloth that hugged it went in
      // there too: cloth that lies inside him goes over his frontmost surface instead. (Cloth between his legs, behind him
      // but outside him, stays.)
      if (body.pouchOn && q <= yc && q > yc - 14 && Math.sin(TAU * p) > 0 && Math.abs(out[0]) < 5.5) {
        const k = Math.round(out[1] * 5), R = frontRow(k); if (inRing(R.ring, out[0], out[2])) out[2] = Math.max(out[2], frontAt(out[0], out[1]) + e0); }
      return out;
    };
    // the body's ring on this side at a height (k / 5), and its frontmost surface by distance from the centre line
    const fronts = new Map(), frontRow = k => { let R = fronts.get(k); if (R) return R; R = new Float32Array(120).fill(-1e9); const ring = new Float32Array(1800);
      for (let i = 0; i < 900; i++) { const Q = body.lower(sgn, i / 900, k / 5); ring[2 * i] = Q[0]; ring[2 * i + 1] = Q[2]; }
      // the front, from more points than the ring keeps: round the side of a man's fullness the ring sweeps across a millimetre
      // between two of its points, and a bin with none took its neighbour's, which could be a point far back on the ring
      for (let i = 0; i < 4000; i++) { const Q = body.lower(sgn, i / 4000, k / 5), j = Math.round(Math.abs(Q[0]) * 10); if (j < 120 && Q[2] > R[j]) R[j] = Q[2]; }
      for (let j = 0; j < 120; j++) if (R[j] < -1e8) { let a = j - 1, b = j + 1; while (a >= 0 && R[a] < -1e8) a--; while (b < 120 && R[b] < -1e8) b++; R[j] = a >= 0 && b < 120 ? lerp(R[a], R[b], (j - a) / (b - a)) : a >= 0 ? R[a] : b < 120 ? R[b] : -1e9; }   /* a gap: in a straight line across it */
      R.ring = ring; fronts.set(k, R); return R; };
    const frontAt = (x, yy) => { const kf = yy * 5, k0 = Math.floor(kf), at = k => { const R = frontRow(k), f = Math.min(118.999, Math.abs(x) * 10), j = Math.floor(f); return lerp(R[j], R[j + 1], f - j); };
      return lerp(at(k0), at(k0 + 1), kf - k0); };
    const inRing = (ring, x, z) => { let c = 0; for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) { const xi = ring[i], zi = ring[i + 1], xj = ring[j], zj = ring[j + 1];
      if ((xi > x) !== (xj > x) && z < zi + (zj - zi) * (x - xi) / (xj - xi)) c++; } return c % 2 === 1; };
    // Where his fullness runs into the thigh the body is fuller than either, and cloth laid over the two dipped in under it there:
    // on the front, under the crotch, cloth that lies under the body's frontmost surface (or not far behind it, inside him) goes
    // out over it, as far out as most of his fullness (5.6 cm on Man M, 8.3 on Robert Wadlow). Cloth well behind it, between the
    // legs, is left, and so is the cloth below his fullness. It comes in with the fullness, so from nothing nothing jumps. The
    // drafted cloth is left as it was.
    function onFront(L, q, sn, e) { if (!body.pouchOn || q <= yc - 14 || sn <= 0 || Math.abs(L[0]) >= 0.8 * body.pouchRx) return; const f = frontAt(L[0], q), d = f - L[2], w = body.pouchK * smooth(body.pouchLow - 2, body.pouchLow, q) * (1 - smooth(1.5, 3, d)); if (d > -e && w > 0) L[2] = lerp(L[2], f + e, w); }
    const wornF = tight ? hugF : surf(true), rest = surf(true);
    // Where a leg piece lies across the cloth: centre(pc, q) is the distance round from the centre line (front or back,
    // whichever is on the side of the grain line pc) to the grain line at height q. Added to the distances from the grain
    // line, it makes the pieces run straight down the centre seams from the waist to the crotch, and the side seam takes the
    // shaping of the hips, as a cutter lays them. Without it that shaping was shared with the centre seams, and just over the
    // crotch, where the ring of the leg opens into the hip, the grain line swings out 4 cm in 5: a stripe ran out from the
    // centre seam and in again, a pointed oval on the front and another on the seat. Down the leg the grain line is straight.
    const DC = 0.25, qC = yc + 1, reach = new Map(), arc = (pc, q) => { const e = pc < 0.5 ? 0 : 1; let L = 0, A = rest(e, q); for (let i = 1; i <= 48; i++) { const B = rest(lerp(e, pc, i / 48), q); L += dist(A, B); A = B; } return L; };
    const centre = (pc, q, st) => { if (pc === 0.5) return tube(st).H; const f = Math.max(0, q - qC) / DC, i = Math.floor(f), at = n => { const k = pc + '|' + n; let v = reach.get(k); if (v === undefined) reach.set(k, v = arc(pc, qC + n * DC)); return v; };
      return (pc < 0.5 ? 1 : -1) * (f > i ? lerp(at(i), at(i + 1), f - i) : at(i)); };
    // Where the print lies on the figure at (p, q), across, where the flat piece has it at x. The pointed fork of the flat piece is
    // folded away under the crotch when it is worn, and where the cloth went in there, a few centimetres over the crotch, its
    // print was squeezed up beside the centre seam in small broken loops. There the print is laid by the distances on the
    // worn cloth instead: from the centre seam above the crotch, from the middle of the leg below it. It goes
    // over to this from 4 cm under the crotch, and back to the flat piece's by 8 cm over it, where the two are the same.
    const PQ = 0.25, PN = 48, q0P = yc - 4, NP = Math.round(12 / PQ), ats = [null, null];
    const atTable = h => { const e = h, T = new Float32Array((NP + 1) * (PN + 1)), run = (F, q) => { const S = [0]; let A = F(h / 2, q); for (let i = 1; i <= PN; i++) { const B = F((h + i / PN) / 2, q); S.push(S[i - 1] + dist(A, B)); A = B; } return S; };   /* h: 0 = the front half, 1 = the back */
      const pc = h ? 0.75 : 0.25, m = PN / 2, end = e ? PN : 0, atC = run(wornF, qC), C = centre(pc, qC), Cw = atC[m] - atC[end];
      for (let j = 0; j <= NP; j++) { const q = q0P + j * PQ, w = run(wornF, q), up = q >= qC, in0 = q >= yc ? (h ? v => Math.min(0, v) : v => Math.max(0, v)) : v => v;   /* in0: from the crotch up, cloth folded in past the centre line takes the print at the line, or a stripe from under the crotch hooked up into the seam */
        for (let i = 0; i <= PN; i++) T[j * (PN + 1) + i] = in0(up ? w[i] - w[end] : w[i] - w[m] + Cw); }
      return T; };
    const printAt = (p, q, x) => { const fj = (q - q0P) / PQ; if (fj <= 0 || fj >= NP) return x; const fade = smooth(q0P, yc - 1, q) * (1 - smooth(yc + 6, yc + 8, q)); const h = p <= 0.5 ? 0 : 1, T = ats[h] ||= atTable(h), fi = clamp(2 * p - h, 0, 1) * PN, i = Math.min(PN - 1, Math.floor(fi)), j = Math.floor(fj), W = PN + 1, a = fi - i, b = fj - j;
      return lerp(x, lerp(lerp(T[j * W + i], T[j * W + i + 1], a), lerp(T[(j + 1) * W + i], T[(j + 1) * W + i + 1], a), b), fade); };
    // Tights: each leg is one tube with no side seam, so there is nowhere for the shaping of the hips to go but the two centre
    // seams. It is knitted, not cut, and stretches over the hips, and so does its print: from the crotch up, the front and the
    // back of it are each as wide, counted in the print, as they are at the crotch. (The whole round is a multiple of 3 cm, so
    // that stripes and checks meet at the centre back too.) printTube: as printAt, for such a leg, all the way up.
    const tubes = new Map(), tube = (st = 1) => { if (tubes.has(st)) return tubes.get(st); const DQ = 0.5, qT = body.y.waist + 10, n = Math.ceil((qT - q0P) / DQ), run = (F, q) => { const S = [0]; let A = F(0, q); for (let i = 1; i <= 2 * PN; i++) { const B = F(i / (2 * PN), q); S.push(S[i - 1] + dist(A, B)); A = B; } return S; };
      const c = run(wornF, qC), k = Math.max(1, Math.round(c[2 * PN] * st / 3)) * 3 / (c[2 * PN] * st), Hf = c[PN] * k, Hb = (c[2 * PN] - c[PN]) * k, T = new Float32Array((n + 1) * (2 * PN + 1));
      for (let j = 0; j <= n; j++) { const q = q0P + j * DQ, w = run(wornF, q), up = q >= qC;
        for (let i = 0; i <= 2 * PN; i++) { const b = i > PN, d = w[i] - w[PN], t = up ? (b ? Hb * d / (w[2 * PN] - w[PN]) : Hf * d / w[PN]) : q >= yc ? clamp(d * k, -Hf, Hb) : d * k; T[j * (2 * PN + 1) + i] = t + Hf; } }
      const r = { H: Hf, T, n, DQ }; tubes.set(st, r); return r; };   /* st: how much narrower it is cut than it is worn */
    const printTube = (p, q, x, st) => { const { T, n, DQ } = tube(st), fj = clamp((q - q0P) / DQ, 0, n - 1e-6), fi = clamp(p, 0, 1) * 2 * PN, i = Math.min(2 * PN - 1, Math.floor(fi)), j = Math.floor(fj), W = 2 * PN + 1, a = fi - i, b = fj - j;
      return lerp(x, lerp(lerp(T[j * W + i], T[j * W + i + 1], a), lerp(T[(j + 1) * W + i], T[(j + 1) * W + i + 1], a), b), smooth(q0P, yc - 1, q)); };
    return { orient: sgn, yq: true, f0: surf(false), f: (p, q) => body.poseLeg(sgn, wornF(p, q)), centre, printAt, printTube, yc, rest, fork: tight ? null : fork };   /* rest: the worn cloth on the figure at rest */
  }
  // Keeps a skirt outside the legs. A skirt, dress or coat is drawn on the torso's hanging surface, which does not
  // know about the stance: with the feet apart the thighs swung straight out through the cloth. At each height the
  // cloth has to go round both legs, so it is pushed out (from the middle of the figure) to the band stretched round
  // the two posed legs: over the thighs, and straight across between them. Nothing moves when the feet are together.
  const legPush = (body, m = 0.7) => {
    if (!body.legPosed(1) && !body.legPosed(-1)) return null;
    const y = body.y, NB = 72, NA = 120, top = y.crotch + body.CAPH, rings = new Map(), levels = new Map();
    // The resting leg's outline at one height, as a radius for each direction from the middle of the thigh. Taken
    // from the body's own surface, so the seat and the top of the thigh (which are fuller than a plain ring) count.
    const ring = (sgn, j) => {
      const key = sgn * (j + 1000); let T = rings.get(key); if (T) return T;
      const q = j * 0.5, S = body.legSect(Math.min(q, y.crotch)); T = new Float32Array(NB);
      for (let i = 0; i < 4 * NB; i++) {
        const L = body.lower(sgn, i / (4 * NB), q), dx = sgn * L[0] - S.cx, dz = L[2] - S.cz, r = Math.hypot(dx, dz);
        const f = (Math.atan2(dz, dx) / TAU + 1) % 1 * NB, i0 = Math.floor(f) % NB, i1 = (i0 + 1) % NB;
        if (r > T[i0]) T[i0] = r; if (r > T[i1]) T[i1] = r;
      }
      rings.set(key, T); return T;
    };
    // The posed leg's outline where it crosses the level Y. A leaning leg is cut at a slant, so each line down the
    // leg crosses the level at its own height (and near the hip, where the swing fades, it can cross more than once).
    // Each leg is laid out once as a grid of posed points, and a level picks its crossings out of that.
    const grids = {}, grid = sgn => {
      if (grids[sgn]) return grids[sgn];
      const j0 = Math.floor((y.ankle - 2) * 2), j1 = Math.ceil(top * 2), G = [];
      for (let i = 0; i < NB; i++) {
        const an = i / NB * TAU, cs = Math.cos(an), sn = Math.sin(an), row = [];
        for (let j = j0; j <= j1; j++) {
          const q = Math.min(j * 0.5, top), S = body.legSect(Math.min(q, y.crotch)), r = ring(sgn, j)[i] + m * (1 - smooth(y.crotch, top, q));   /* the margin dies out towards the hip, where the legs do not swing */
          row.push(body.poseLeg(sgn, [sgn * (S.cx + r * cs), q, S.cz + r * sn]));
        }
        G.push(row);
      }
      // A bent leg carries its foot along, behind the figure on a knee bent back or in front on a raised thigh: the foot
      // is laid out as lines along it and round it, so the band takes it in at whatever slant it is held.
      if (body.footFrame(sgn)) {
        const S = body.legSect(y.ankle), L = body.M.footLen || 0.152 * body.M.height, NF = 12, NT = 9;
        const at = (t, k) => { const a = k / NF * TAU, h = 0.5 * y.ankle * (1 - 0.6 * t); return body.poseLow(sgn, [sgn * (S.cx + (0.17 * L + m) * Math.cos(a)), h + (h + m) * Math.sin(a), S.cz + (-0.25 + 0.97 * t) * L]); };
        for (let k = 0; k < NF; k++) { const row = []; for (let i = 0; i <= NT; i++) row.push(at(i / NT, k)); G.push(row); }
        for (let i = 0; i <= NT; i++) { const row = []; for (let k = 0; k <= NF; k++) row.push(at(i / NT, k % NF)); G.push(row); }
      }
      return grids[sgn] = G;
    };
    const cut = (sgn, Y, out) => {
      for (const row of grid(sgn)) for (let k = 0; k + 1 < row.length; k++) {
        const A = row[k], B = row[k + 1]; if ((A[1] - Y) * (B[1] - Y) > 0 || A[1] === B[1]) continue;
        const t = (Y - A[1]) / (B[1] - A[1]); out.push([lerp(A[0], B[0], t), lerp(A[2], B[2], t)]);
      }
    };
    const bent = !!(body.footFrame(1) || body.footFrame(-1)), SPAN = bent ? [-2, -1, 0, 1, 2] : [0];
    const level = j => {
      if (levels.has(j)) return levels.get(j);
      const pts = []; cut(1, j * 0.5, pts); cut(-1, j * 0.5, pts); let L = null;
      if (pts.length) {
        pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), H = [];
        for (const p of pts) { while (H.length >= 2 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); }
        const n0 = H.length + 1;
        for (let i = pts.length - 2; i >= 0; i--) { const p = pts[i]; while (H.length >= n0 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); }
        H.pop();
        let cz = 0; for (const p of H) cz += p[1]; cz /= H.length;
        if (bent) cz = body.legSect(Math.min(j * 0.5, y.crotch)).cz;   // see below: out from the middle of the resting legs
        const R = new Float32Array(NA);
        for (let k = 0; k < NA; k++) {   // how far out the band lies in each direction from the middle
          const an = k / NA * TAU, ux = Math.cos(an), uz = Math.sin(an);
          for (let i = 0; i < H.length; i++) {
            const A = H[i], B = H[(i + 1) % H.length], ex = B[0] - A[0], ez = B[1] - A[1], den = ux * ez - uz * ex; if (Math.abs(den) < 1e-9) continue;
            const t = (A[0] * ez - (A[1] - cz) * ex) / den, w = (A[0] * uz - (A[1] - cz) * ux) / den;
            if (t > 0 && w >= -1e-6 && w <= 1 + 1e-6 && t > R[k]) R[k] = t;
          }
        }
        L = { cz, R };
      }
      levels.set(j, L); return L;
    };
    const rad = (L, f) => { const i0 = Math.floor(f) % NA, i1 = (i0 + 1) % NA, u = f - Math.floor(f); return lerp(L.R[i0], L.R[i1], u); };
    // A bent leg (a thigh forwards, a knee) is not upright. Its cut can lie far in front of the figure, so the middle of
    // the band at that height would be out there too, and "out from the middle" would push the front of a skirt backwards
    // into the figure: with a bent leg the cloth is pushed out from the middle of the resting legs instead.
    // And the band can change quickly from one height to the next,
    // over a raised thigh or at a knee pushed forwards: cloth whose rows lie a couple of centimetres apart would then fold
    // or pass through the leg between them. With a bent leg each point is kept outside the band a little above and below
    // it as well, as cloth spans over a ledge. A leg only swung out keeps the band at its own height, as before.
    const needAt = (Y, f) => { const j = Math.floor(Y * 2), t = Y * 2 - j, A = level(j), B = level(j + 1); if (!A && !B) return 0; const La = A || B, Lb = B || A; return lerp(rad(La, f), rad(Lb, f), t) * (A && B ? 1 : (A ? 1 - t : t)); };
    // how high the posed legs reach: a raised thigh lifts its top above the hip, and the cloth over it has to go round it too
    let reach = top + 4; if (bent) for (const sgn of [1, -1]) for (const row of grid(sgn)) for (const Q of row) if (Q[1] + 4 > reach) reach = Q[1] + 4;
    const push = P => {
      if (P[1] > reach) return P;
      const j = Math.floor(P[1] * 2), t = P[1] * 2 - j, A = level(j), B = level(j + 1); if (!A && !B && !bent) return P;
      const La = A || B, Lb = B || A, cz = bent ? body.legSect(Math.min(P[1], y.crotch)).cz : lerp(La.cz, Lb.cz, t), dx = P[0], dz = P[2] - cz, d = Math.hypot(dx, dz); if (d < 1e-6) return P;
      const f = (Math.atan2(dz, dx) / TAU + 1) % 1 * NA; let need = 0; for (const o of SPAN) need = Math.max(need, needAt(P[1] + o, f));
      if (d >= need) return P;
      const k = need / d; return [dx * k, P[1], cz + dz * k];
    };
    // Cloth spans across: pushed one point at a time onto the band, a row of cloth beside a knee pushed forwards dips in
    // between the knee and the cloth further round that was not pushed, and turns over there. Where the push has made a
    // row bend inwards at a point that bent outwards at rest, the point goes out onto the line between its neighbours.
    // Only with a bent leg: the band of legs swung out is smooth enough, and stays as it was.
    if (bent) push.span = (pos, before, W) => {
      const rows = pos.length / 3 / W;
      // how far inside the line from a to b the point c lies, along the ray from the middle of the legs' band (O) through c
      const dent = (Q, a, b, c, ox, oz) => {
        const ux = Q[c] - ox, uz = Q[c + 2] - oz, r = Math.hypot(ux, uz); if (r < 1e-6) return null;
        const ex = Q[b] - Q[a], ez = Q[b + 2] - Q[a + 2], den = ux / r * ez - uz / r * ex; if (Math.abs(den) < 1e-9) return null;
        const t = ((Q[a] - ox) * ez - (Q[a + 2] - oz) * ex) / den, w = ((Q[a] - ox) * uz / r - (Q[a + 2] - oz) * ux / r) / den;
        return w >= 0 && w <= 1 && t > 0 ? { d: t - r, t, ux: ux / r, uz: uz / r } : null;
      };
      for (let pass = 0; pass < 4; pass++) for (let j = 0; j < rows; j++) for (let i = 1; i + 1 < W; i++) {
        const c = 3 * (j * W + i), a = c - 3, b = c + 3, Y = pos[c + 1], L = Y > reach ? null : { cz: body.legSect(Math.min(Y, y.crotch)).cz };
        if (!L) continue;   // only where the legs push: a piece pushed by something else too (a bodice cleared off the bust) keeps the rest as that push left it
        if (pos[c] === before[c] && pos[c + 2] === before[c + 2] && pos[a] === before[a] && pos[a + 2] === before[a + 2] && pos[b] === before[b] && pos[b + 2] === before[b + 2]) continue;
        const now = dent(pos, a, b, c, 0, L.cz); if (!now) continue;
        const was = dent(before, a, b, c, 0, L.cz), keep = Math.max(0, was ? was.d : 0); if (now.d <= keep + 1e-3) continue;
        pos[c] = now.ux * (now.t - keep); pos[c + 2] = L.cz + now.uz * (now.t - keep);
      }
    };
    return push;
  };
  // A flat patch (a kangaroo pocket) on a block that already goes round a bent leg: the block steps out over a raised thigh within
  // a couple of centimetres, and the patch would crease sharply into that step. It is stretched across it instead, from edge to
  // edge (half(q): half its width): each row lies on the outline that a string pulled tight round it from in front would have.
  const spanStep = (body, pt, half) => { const push = legPush(body), rows = new Map(); if (!push || !push.span) return pt;
    const row = q => { let H = rows.get(q); if (H) return H; H = []; const w = half(q);
      for (let i = 0; i <= 60; i++) { const P = pt(w * (i / 30 - 1), q), c = [P[0], P[2]]; if (H.length && c[0] <= H[H.length - 1][0] + 1e-6) continue;
        while (H.length > 1) { const a = H[H.length - 2], b = H[H.length - 1]; if ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) >= 0) H.pop(); else break; } H.push(c); }
      rows.set(q, H); return H; };
    return (x, q) => { const P = pt(x, q), H = row(q); let k = 0; while (k < H.length - 2 && H[k + 1][0] < P[0]) k++;
      const a = H[k], b = H[k + 1]; if (!b || P[0] <= a[0] || P[0] >= b[0]) return P; return [P[0], P[1], Math.max(P[2], lerp(a[1], b[1], (P[0] - a[0]) / (b[0] - a[0])))]; }; };
  const armChart = (body, rg, sgn) => ({ orient: sgn, face: -sgn /* along the arm the grid runs up from the wrist, so its own normal points in */, flipY: true, yq: true, f: (p, q) => body.armPoint(sgn, p, q, rg(q)) });

  // -------- boundary helpers. A boundary is fn(s ∈ [0,1]) → [p, q].
  const lin = (a, b) => s => [lerp(a[0], b[0], s), lerp(a[1], b[1], s)];
  const fnq = (pf, q0, q1) => s => { const q = lerp(q0, q1, s); return [pf(q), q]; };
  const fnp = (p0, p1, qf) => s => { const p = lerp(p0, p1, s); return [p, qf(p)]; };
  const mir = (f, c = 0) => s => { const r = f(s); return [2 * c - r[0], r[1]]; };
  const frac = (q, q0, q1) => clamp((q - q0) / (q1 - q0), 0, 1);

  // -------- build one piece: grid over the Coons patch, worn positions, unrolled flat pattern
  // done: this very piece as already drafted at rest (piece.drafted of another build of it; see SF.buildGarment): where on
  // the body each point of its grid lies (par) and its flat pattern. Only the worn shape is worked out then, from the same
  // grid: finding the grid and laying the piece flat are nearly all the work.
  // made: the piece as already drafted elsewhere (SF.draftPiece, in a background worker of the page): only finished here.
  SF.buildPiece = function (spec, stretch = [1, 1], done = null, made = null) {
    if (spec.ribbon) return buildRibbon(spec);
    const d = made || SF.draftPiece(spec, stretch, done), ch = spec.chart;
    return Object.assign(finishPiece(spec, spec.nu || 14, spec.nv || 22, d.pos, d.flat, ch.face ?? ch.orient), { drafted: d.drafted, print: d.drafted.print || null });   // print: where the print of the worn piece lies, if not as on the flat one; face: which way the outside is, where that is not the way the pattern is laid
  };
  // A piece of a leg with a grain line of its own (not one down the side seam, as a cuff or a tube has), laid flat from the centre seam
  // (a leg of tights, one tube from the centre front round to the centre back, is laid as before, but its print starts at the centre front)
  const isTube = spec => spec.grain === 0.5 && spec.L(0)[0] === 0 && spec.R(0)[0] === 1 && spec.T(0)[1] > spec.chart.yc + 3;
  const fromCentre = spec => !!(spec.chart && spec.chart.centre) && spec.grain > 0 && spec.grain < 1 && !spec.rot && (spec.grain !== 0.5 || isTube(spec));
  // A leg's rows of points near the crotch. Over the last 0.6 cm down to the crotch the cloth turns in from the centre line to between the
  // legs (see body.pEff), and where the rows are further apart than that, the one they turn in across was drawn as a dent, with a gap
  // in it. So beside the centre line one row is moved to just over the turn and the next to the crotch, or half a cm under it at most;
  // the three rows above and the eight below share out the rest (shared by fewer, those below would lie so far apart that the body comes
  // through: a close-fitting leg's, or a man's front), and it lets go towards the side seam, whose points stay as they were. Only the points move: a place (u, v) on
  // the piece, which its seams are given by, is where it was. at(u, s): the v of the points at step s of the grid in column u;
  // step(u, v): the other way; over(u): the row just over the turn and how far it is moved there (0 to 1). null for a piece this is
  // nothing to.
  const rowsOf = new WeakMap();
  const crotchRows = spec => { if (!rowsOf.has(spec)) rowsOf.set(spec, findRows(spec)); return rowsOf.get(spec); };
  const findRows = spec => { const ch = spec.chart, nv = spec.nv || 22;
    if (!(ch && ch.centre) || spec.fill || spec.ribbon) return null;
    const side = (S, c) => { if (S(0.5)[0] !== c || S(0)[1] > ch.yc - 1 || S(1)[1] < ch.yc + 3) return null;
      const find = q => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (S(m)[1] < q) lo = m; else hi = m; } return (lo + hi) / 2; }, v1 = find(ch.yc), v2 = find(ch.yc + 0.65);
      if ((v2 - v1) * nv > 1.2) return null;   // its rows are close enough as they are
      const j = clamp(Math.round((v1 + v2) / 2 * nv - 0.5), 1, nv - 2), a = Math.max(0, j - 8) / nv, b = Math.min(nv, j + 4) / nv;
      return { j: j + 1, s: [0, a, j / nv, (j + 1) / nv, b, 1], v: [0, a, clamp(j / nv, find(ch.yc - 0.5), v1), v2, b, 1] }; };
    const L = side(spec.L, 0), R = side(spec.R, 1); if (!L && !R) return null;
    const span = Math.abs(spec.R(0.5)[0] - spec.L(0.5)[0]) * 2 || 1, end = Math.min(0.62 / span, L && R ? 0.5 : 1);   /* a leg of tights reaches the centre line at both its sides */
    const of = u => L && (!R || u <= 0.5) ? L : R, share = u => 1 - smooth(0.45 * end, end, of(u) === L ? u : 1 - u), knots = u => { const K = of(u), w = share(u); return [K.s, K.s.map((x, i) => lerp(x, K.v[i], w))]; };
    const map = (A, B, x) => { let i = 0; while (i < A.length - 2 && x > A[i + 1]) i++; const d = A[i + 1] - A[i]; return d > 1e-9 ? lerp(B[i], B[i + 1], clamp((x - A[i]) / d, 0, 1)) : B[i]; };
    return { at: (u, x) => { const [a, b] = knots(u); return map(a, b, x); }, step: (u, v) => { const [a, b] = knots(u); return map(b, a, v); }, over: u => [of(u).j, share(u)] }; };
  // The heavy part of building a piece: its worn positions (pos), flat pattern (flat), and what is kept of it for a pose (drafted).
  SF.draftPiece = function (spec, stretch = [1, 1], done = null) {
    const nu = spec.nu || 14, nv = spec.nv || 22, W = nu + 1, N = W * (nv + 1), ch = spec.chart, given = !!done && done.par.length === N * 2 && done.flat.length === N * 2;
    const P00 = spec.B(0), P10 = spec.B(1), P01 = spec.T(0), P11 = spec.T(1);
    // spec.rise: the piece climbs from a level bottom edge (a crotch strip) between side edges that flare out sharply into the leg
    // openings, up to this height. In the plain patch each point takes its share of the sides where they are at the same step v,
    // but a top edge that dips (a scooped back or a deep U) draws the inner rows down below that: near the flare a point then
    // took the sides' width from higher up than itself, a column ran across its neighbour and the cloth folded back on itself at
    // the crotch. Up to that height each point takes the sides' width at its own height instead. (Where both sides run straight
    // up, as a side seam does, that is no change; so it lets go only below the lowest point of the top edge.)
    let rise = null;
    if (spec.rise != null && !given) {
      const table = S => { const n = 256, t = []; for (let i = 0; i <= n; i++) t.push(S(i / n)); return q => { if (q <= t[0][1]) return t[0][0]; if (q >= t[n][1]) return t[n][0]; let lo = 0, hi = n; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t[m][1] < q) lo = m; else hi = m; } return lerp(t[lo][0], t[hi][0], (q - t[lo][1]) / ((t[hi][1] - t[lo][1]) || 1)); }; };
      let qT = Infinity, dip = 0, slope = Infinity; for (let i = 0; i <= 32; i++) { const t = spec.T(i / 32); qT = Math.min(qT, t[1]); dip = Math.max(dip, Math.abs(t[1] - lerp(P01[1], P11[1], i / 32))); }
      for (const S of [spec.L, spec.R]) for (let i = 0; i < 64; i++) slope = Math.min(slope, (S((i + 1) / 64)[1] - S(i / 64)[1]) * 64);
      // The rows are also drawn down by the dip of the top edge less and less towards the bottom (as v^e, not v), or near the
      // crotch they sloped more steeply than the sides flare, and one cell lay across the next. Never so much that a row
      // overtakes the one above it where the dip is deepest.
      rise = { L: table(spec.Ls || spec.L), R: table(spec.Rs || spec.R), q: Math.min(spec.rise, qT), e: dip > 1e-6 ? clamp(0.7 * slope / dip, 1, 2) : 1 };
    }
    // The side edges are the same all along a row and the top and bottom edges all down a column, so each is worked out once
    // for its row or column, not again at every point of the grid (some edges are found by a search, and this was a third of
    // the time a coat took to draft).
    const once = f => { const m = new Map(); return x => { let r = m.get(x); if (r === undefined) m.set(x, r = f(x)); return r; }; };
    const eL = once(spec.L), eR = once(spec.R), eLs = spec.Ls ? once(spec.Ls) : eL, eRs = spec.Rs ? once(spec.Rs) : eR, eB = once(spec.B), eT = once(spec.T);
    const pq = spec.fill || ((u, v) => {   // spec.fill: a piece whose outline is too bent for the patch below gives its own (u, v) → [p, q]
      // spec.Ls, Rs: softened side edges that the inside of the piece follows, so a sharp turn of the edge does not run on as a crease right across it
      const l0 = eL(v), r0 = eR(v), l = eLs(v), r = eRs(v), b = eB(u), t = eT(u), o = [];
      for (let k = 0; k < 2; k++) o[k] = (1 - u) * l[k] + u * r[k] + (1 - v) * b[k] + v * t[k]
        - ((1 - u) * (1 - v) * P00[k] + u * (1 - v) * P10[k] + (1 - u) * v * P01[k] + u * v * P11[k]) + (1 - u) ** 10 * (l0[k] - l[k]) + u ** 10 * (r0[k] - r[k]);
      if (rise) {
        o[1] += (v ** rise.e - v) * (t[1] - lerp(P01[1], P11[1], u));
        const w = 1 - smooth(rise.q - 3, rise.q, o[1]); if (w > 0) o[0] += w * ((1 - u) * (rise.L(o[1]) - rise.L(l[1])) + u * (rise.R(o[1]) - rise.R(r[1])));
      }
      return o;
    });
    const pos = new Float32Array(N * 3), flat = new Float32Array(N * 2), par = new Float32Array(N * 2);
    // length along the grain line, tabulated over the piece's q range
    let qa = Infinity, qb = -Infinity; const rows = given ? null : crotchRows(spec);
    if (given) par.set(done.par);
    else for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const c = pq(i / nu, rows ? rows.at(i / nu, j / nv) : j / nv), k = j * W + i; par[2 * k] = c[0]; par[2 * k + 1] = c[1];
      qa = Math.min(qa, c[1]); qb = Math.max(qb, c[1]);
    }
    if (given) { for (let k = 0; k < N; k++) { const P = ch.f(par[2 * k], par[2 * k + 1]); pos[3 * k] = P[0]; pos[3 * k + 1] = P[1]; pos[3 * k + 2] = P[2]; } flat.set(done.flat); }
    else {
    const pc = spec.grain, NQ = 64, ytab = [0], fF = ch.flat || ch.f0 || ch.f;   // unroll the surface at rest
    for (let k = 1; k <= NQ; k++) ytab.push(ytab[k - 1] + dist(fF(pc, lerp(qa, qb, (k - 1) / NQ)), fF(pc, lerp(qa, qb, k / NQ))));
    const Yof = q => { if (ch.yq) return q; const f = frac(q, qa, qb) * NQ, k = Math.min(NQ - 1, Math.floor(f)); return lerp(ytab[k], ytab[k + 1], f - k); };
    const hand = ch.orient * (ch.flipY ? -1 : 1), mid = fromCentre(spec) ? q => ch.centre(pc, q, stretch[0]) : () => 0;   // mid: measured from the centre seam (see lowerChart)
    for (let k = 0; k < N; k++) {
      const p = par[2 * k], q = par[2 * k + 1], P = ch.f(p, q);
      pos[3 * k] = P[0]; pos[3 * k + 1] = P[1]; pos[3 * k + 2] = P[2];
      let X = 0, prev = fF(pc, q); const NS = 10;
      for (let s = 1; s <= NS; s++) { const c = fF(lerp(pc, p, s / NS), q); X += dist(prev, c); prev = c; }
      X = (X * Math.sign(p - pc) + mid(q)) * hand * stretch[0];
      let Y = Yof(q) * (ch.flipY ? -1 : 1) * stretch[1];
      if (spec.rot) { const t = X; X = Y; Y = -t; }
      flat[2 * k] = X; flat[2 * k + 1] = Y;
    }
    if (spec.flatPart) for (let k = 0; k < N; k++) { const c = spec.flatPart(par[2 * k], par[2 * k + 1]); flat[2 * k] = c[0] * stretch[0]; flat[2 * k + 1] = c[1] * stretch[1]; }   // a piece that is gathered on both sides is drawn flat by its own rule
    if (spec.unrollFrom) {   // from this row up the piece is laid flat by the lengths it really has, along the grid and across its squares: unrolled along level lines, a strap that lies across the top of the shoulder comes out hooked
      const j0 = Math.round(spec.unrollFrom * nv), R = []; for (let k = 0; k < N; k++) R.push(k >= j0 * W ? (ch.f0 || ch.f)(par[2 * k], par[2 * k + 1]) : null);   /* only the rows it lays flat, and the one under them */
      const con = []; for (let j = j0 + 1; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * W + i; for (const [di, dj] of [[1, 0], [0, -1], [1, -1], [-1, -1]]) if (i + di <= nu && i + di >= 0) con.push([k, k + dj * W + di, dist(R[k], R[k + dj * W + di])]); }
      for (let k = 0; k < N; k++) { flat[2 * k] /= stretch[0]; flat[2 * k + 1] /= stretch[1]; }
      const sx = Math.sign((flat[2 * (j0 * W + nu)] - flat[2 * j0 * W]) * (R[j0 * W + nu][0] - R[j0 * W][0])) || 1;   // a first try: sideways as seen from the front, and up by the length that goes up and over
      for (let j = j0 + 1; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * W + i, A = R[k - W], B = R[k]; flat[2 * k] = flat[2 * (k - W)] + sx * (B[0] - A[0]); flat[2 * k + 1] = flat[2 * (k - W) + 1] + Math.hypot(B[1] - A[1], B[2] - A[2]) * (B[1] < A[1] ? -1 : 1); }
      const nc = con.length, A = Int32Array.from(con, c => 2 * c[0]), B = Int32Array.from(con, c => 2 * c[1]), L = Float64Array.from(con, c => c[2]), below = 2 * (j0 + 1) * W, F = Float64Array.from(flat);
      for (let it = 0; it < 240; it++) for (let n = 0; n < nc; n++) { const c = it & 1 ? nc - 1 - n : n, a = A[c], b = B[c], dx = F[b] - F[a], dy = F[b + 1] - F[a + 1], d = Math.sqrt(dx * dx + dy * dy) || 1e-9, held = b < below, f = (d - L[c]) / d * (held ? 1 : 0.5); F[a] += f * dx; F[a + 1] += f * dy; if (!held) { F[b] -= f * dx; F[b + 1] -= f * dy; } }
      flat.set(F);
      for (let k = 0; k < N; k++) { flat[2 * k] *= stretch[0]; flat[2 * k + 1] *= stretch[1]; }
    }
    if (spec.straightU) {   // the same for a band whose length runs across the piece
      const m = spec.straightAt !== undefined ? Math.round(spec.straightAt * nv) : nv >> 1, P = i => (ch.f0 || ch.f)(par[2 * (m * W + i)], par[2 * (m * W + i) + 1]); let X = 0; for (let i = 0; i <= nu; i++) { if (i) X += dist(P(i - 1), P(i)) * stretch[0]; for (let j = 0; j <= nv; j++) { flat[2 * (j * W + i)] = X; flat[2 * (j * W + i) + 1] = j / nv * spec.straightU; } }
    }
    if (spec.straight) {   // a ribbon or tape laid on in a curve: it is cut straight, as wide as it is and as long as the line it follows
      let Y = 0; for (let j = 0; j <= nv; j++) { const m = n => { const o = (j - n) * W + (spec.straightAt !== undefined ? Math.round(spec.straightAt * nu) : nu >> 1); /* straightAt: measured along that edge of it, the one it is sewn to */ return (ch.f0 || ch.f)(par[2 * o], par[2 * o + 1]); }; if (j) Y += dist(m(0), m(1)) * stretch[1]; for (let i = 0; i <= nu; i++) { flat[2 * (j * W + i)] = (i / nu - 0.5) * spec.straight; flat[2 * (j * W + i) + 1] = Y; } }
    }
    }
    const drafted = given ? done : { par, flat: Float32Array.from(flat) };
    if (!given && fromCentre(spec)) { const t = drafted.print = Float32Array.from(flat); const at = isTube(spec) ? ch.printTube : ch.printAt, side = ch.orient * (ch.flipY ? -1 : 1) * stretch[0]; for (let k = 0; k < N; k++) t[2 * k] = at(par[2 * k], par[2 * k + 1], t[2 * k] / side, stretch[0]) * side; }   // where its print lies on the figure (see lowerChart)
    if (spec.weld) {
      const dep = spec.weld.depth || 0.45;
      for (let i = 0; i <= nu; i++) {
        const k1 = nv * W + i, tg = spec.weld.fn(i / nu), d = [tg[0] - pos[3 * k1], tg[1] - pos[3 * k1 + 1], tg[2] - pos[3 * k1 + 2]];
        for (let j = 0; j <= nv; j++) {
          const w = smooth(1 - dep, 1, j / nv); if (w <= 0) continue;
          const k = j * W + i; pos[3 * k] += d[0] * w; pos[3 * k + 1] += d[1] * w; pos[3 * k + 2] += d[2] * w;
        }
      }
      if (spec.weld.over) for (let k = 0; k < W * nv; k++) { const Q = spec.weld.over([pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]]); pos[3 * k] = Q[0]; pos[3 * k + 1] = Q[1]; pos[3 * k + 2] = Q[2]; }   // all but the seam itself
    }
    if (spec.push) { const before = spec.push.span ? pos.slice() : null; for (let k = 0; k < pos.length; k += 3) { const Q = spec.push([pos[k], pos[k + 1], pos[k + 2]]); pos[k] = Q[0]; pos[k + 1] = Q[1]; pos[k + 2] = Q[2]; } if (before) spec.push.span(pos, before, W); }   // worn shape only: the flat pattern is already drawn
    if (spec.floor != null) for (let k = 1; k < pos.length; k += 3) if (pos[k] < spec.floor) pos[k] = spec.floor;   // cloth brought down with the figure (a crouch) lies on the floor
    return { pos, flat, drafted };
  };

  function buildRibbon(spec) {
    const nv = spec.nv || 16, nu = 2, W = 3, N = W * (nv + 1), pos = new Float32Array(N * 3), flat = new Float32Array(N * 2);
    const pts = spec.path, cum = [0];
    for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + dist(pts[i - 1], pts[i]));
    const L = cum[cum.length - 1], at = d => { let i = 1; while (i < pts.length - 1 && cum[i] < d) i++; return lerp3(pts[i - 1], pts[i], clamp((d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1), 0, 1)); };
    for (let j = 0; j <= nv; j++) {
      const d = L * j / nv, P = at(d), T = norm(sub(at(Math.min(L, d + 0.5)), at(Math.max(0, d - 0.5))));
      let O = spec.out ? spec.out(P) : [P[0], 0, P[2]]; if (len(O) < 1e-3) O = [0, 0, 1]; O = norm(O);
      let Wd = cross(T, O); if (len(Wd) < 1e-3) Wd = [1, 0, 0]; Wd = norm(Wd);
      for (let i = 0; i <= 2; i++) {
        const k = j * W + i, a = (i - 1) * (spec.widthAt ? spec.widthAt(j / nv) : spec.width) / 2;   /* widthAt: a ribbon that tapers */
        pos[3 * k] = P[0] + Wd[0] * a; pos[3 * k + 1] = P[1] + Wd[1] * a; pos[3 * k + 2] = P[2] + Wd[2] * a;
        const Y = spec.cut ? spec.cut * j / nv : d;   /* cut: how long it is at rest, where the pose changes the way it runs */ if (spec.rot) { flat[2 * k] = Y; flat[2 * k + 1] = -a; } else { flat[2 * k] = a; flat[2 * k + 1] = Y; }
      }
    }
    if (spec.push) for (let k = 0; k < pos.length; k += 3) { const Q = spec.push([pos[k], pos[k + 1], pos[k + 2]]); pos[k] = Q[0]; pos[k + 1] = Q[1]; pos[k + 2] = Q[2]; }   // worn shape only: its cut length is already measured
    if (spec.floor != null) for (let k = 1; k < pos.length; k += 3) if (pos[k] < spec.floor) pos[k] = spec.floor;
    return finishPiece(spec, nu, nv, pos, flat, 1, true);
  }

  function finishPiece(spec, nu, nv, pos, flat, orient, ribbon) {
    const W = nu + 1, N = W * (nv + 1), nor = new Float32Array(N * 3), rows = ribbon ? null : crotchRows(spec);
    const P = k => [pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const over = rows ? rows.over(i / nu) : null, up = over && over[0] === j && over[1] > 0.5;   // just over the crotch: by the cloth above it, not by that turned in under it
      const k = j * W + i, a = P(j * W + Math.min(nu, i + 1)), b = P(j * W + Math.max(0, i - 1)), c = P(Math.min(nv, j + 1) * W + i), d = P(up ? k : Math.max(0, j - 1) * W + i);
      let n = cross(sub(a, b), sub(c, d));
      if (len(n) < 1e-6) n = [nor[3 * k - 3] || 0, nor[3 * k - 2] || 0, nor[3 * k - 1] || 1];
      n = norm(n);
      if (ribbon) { const o = spec.out ? spec.out(P(k)) : [pos[3 * k], 0, pos[3 * k + 2]]; if (dot(n, o) < 0) n = [-n[0], -n[1], -n[2]]; }
      else if (orient < 0) n = [-n[0], -n[1], -n[2]];
      nor[3 * k] = n[0]; nor[3 * k + 1] = n[1]; nor[3 * k + 2] = n[2];
    }
    // layer: how far the piece stands out over the ones under it. layerAt(u, v): the share of that at each place, so a piece
    // that laps over another can lie flush with the panel it is sewn to at its other edge (no step at that seam to see through)
    const off = (spec.layer || 0) * 0.28;
    if (off) for (let k = 0; k < N; k++) { const f = spec.layerAt ? spec.layerAt((k % W) / nu, Math.floor(k / W) / nv) : 1; for (let c = 0; c < 3; c++) pos[3 * k + c] += nor[3 * k + c] * off * f; }
    if (spec.turned) for (let j = 0; j <= nv; j++) if (j / nv > spec.turned) for (let i = 0; i < 3 * W; i++) nor[3 * j * W + i] *= -1;   // turned: from this far up it is folded over (the fall of a collar), and its outside is the other face
    if (spec.turnedAt) for (let k = 0; k < N; k++) if (spec.turnedAt((k % W) / nu, Math.floor(k / W) / nv)) for (let c = 0; c < 3; c++) nor[3 * k + c] *= -1;   // the same for a part that is not a whole run of rows (a lapel)
    // flat: centre on the bounding box, measure the area
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (let k = 0; k < N; k++) { x0 = Math.min(x0, flat[2 * k]); x1 = Math.max(x1, flat[2 * k]); y0 = Math.min(y0, flat[2 * k + 1]); y1 = Math.max(y1, flat[2 * k + 1]); }
    // texGrain: the cloth's pattern is laid from the grain line (x = 0 there) and the height, not from the middle of the piece, so a
    // pre-quilted cloth has its rows of stitching in the same places on every piece, and on both sides of the middle
    // The same for the pieces of a leg, laid from the centre seam: the print joins up across it, and is level at the side seams.
    const tex = (spec.texGrain || fromCentre(spec)) && !ribbon ? Float32Array.from(flat) : null;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    for (let k = 0; k < N; k++) { flat[2 * k] -= cx; flat[2 * k + 1] -= cy; }
    let area = 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const q = [j * W + i, j * W + i + 1, (j + 1) * W + i + 1, (j + 1) * W + i]; let s = 0;
      for (let e = 0; e < 4; e++) { const a = q[e], b = q[(e + 1) % 4]; s += flat[2 * a] * flat[2 * b + 1] - flat[2 * b] * flat[2 * a + 1]; }
      area += Math.abs(s) / 2;
    }
    const bil = (arr, n, u, v) => {
      const fu = clamp(u, 0, 1) * nu, fv = (rows ? rows.step(clamp(u, 0, 1), clamp(v, 0, 1)) : clamp(v, 0, 1)) * nv, i = Math.min(nu - 1, Math.floor(fu)), j = Math.min(nv - 1, Math.floor(fv)), a = fu - i, b = fv - j, o = [];
      for (let c = 0; c < n; c++) o.push(lerp(lerp(arr[n * (j * W + i) + c], arr[n * (j * W + i + 1) + c], a), lerp(arr[n * ((j + 1) * W + i) + c], arr[n * ((j + 1) * W + i + 1) + c], a), b));
      return o;
    };
    const piece = {
      spec, id: spec.id, name: spec.name, nu, nv, pos, nor, flat, tex, area, over: rows && rows.over, w: x1 - x0, h: y1 - y0,
      at: (u, v) => bil(pos, 3, u, v), norAt: (u, v) => norm(bil(nor, 3, u, v)), flatAt: (u, v) => bil(flat, 2, u, v),
      gridAt: (arr, n, u, v) => bil(arr, n, u, v),   /* any other value kept at the piece's points, n numbers to a point, at a place (u, v) */
    };
    const segs = { l: ['L', 0, 1], r: ['R', 0, 1], b: ['B', 0, 1], t: ['T', 0, 1], ...(spec.segs || {}) };
    piece.segs = segs;
    // uv along a named edge segment, moved in from the edge by `inset` cm
    piece.edgeUV = (name, inset = 0, n = 0) => {
      const sg = segs[name]; if (!sg) throw new Error(`${spec.id}: no edge "${name}"`);
      const [side, s0, s1] = sg, across = side === 'L' || side === 'R';
      const steps = n || Math.max(4, Math.round((across ? nv : nu) * Math.abs(s1 - s0)) * 2);
      const d = inset ? clamp(inset / Math.max(1, across !== !!spec.rot ? (piece.worn || piece).w : (piece.worn || piece).h), 0, 0.45) : 0, out = [];
      for (let k = 0; k <= steps; k++) {
        const s = lerp(s0, s1, k / steps);
        if (inset && spec.trueInset === 'square') {   // straight away from the edge, over the worn piece: for a piece whose rows run off from the edge at a slant
          const e = t => { const c = clamp(t, Math.min(s0, s1), Math.max(s0, s1)); return side === 'L' ? [0, c] : side === 'R' ? [1, c] : side === 'B' ? [c, 0] : [c, 1]; }, h = 0.5 / (across ? nv : nu), P = piece.at(...e(s)), T = norm(sub(piece.at(...e(s + 2 * h)), piece.at(...e(s - 2 * h)))), k2 = 1 / (across ? nu : nv);
          const I = piece.at(...(side === 'L' ? [k2, s] : side === 'R' ? [1 - k2, s] : side === 'B' ? [s, k2] : [s, 1 - k2])), D = sub(I, P), t = dot(D, T), n = norm([D[0] - t * T[0], D[1] - t * T[1], D[2] - t * T[2]]), G = [P[0] + n[0] * inset, P[1] + n[1] * inset, P[2] + n[2] * inset];
          let c = e(s); for (let it = 0; it < 14; it++) {   // where on the piece that point is
            const u0 = Math.max(0, c[0] - 0.4 / nu), u1 = Math.min(1, c[0] + 0.4 / nu), v0 = Math.max(0, c[1] - 0.4 / nv), v1 = Math.min(1, c[1] + 0.4 / nv), A = sub(piece.at(u1, c[1]), piece.at(u0, c[1])), B = sub(piece.at(c[0], v1), piece.at(c[0], v0)), R = sub(G, piece.at(...c));
            const aa = dot(A, A), bb = dot(B, B), ab = dot(A, B), ar = dot(A, R), br = dot(B, R), det = aa * bb - ab * ab; if (det < 1e-12) break;
            c = [clamp(c[0] + 0.8 * (ar * bb - br * ab) / det * (u1 - u0), 0, 1), clamp(c[1] + 0.8 * (br * aa - ar * ab) / det * (v1 - v0), 0, 1)];
          }
          out.push(c); continue;
        }
        if (inset && spec.trueInset) {   // measured on the worn piece, for a piece whose rows lie much further apart in one place than in another
          const at = x => side === 'L' ? [x, s] : side === 'R' ? [1 - x, s] : side === 'B' ? [s, x] : [s, 1 - x]; let x = 0, L = 0, P = piece.at(...at(0)); const st = 0.5 / (across ? nu : nv);
          while (x < 0.45) { const Q = piece.at(...at(x + st)), l = dist(P, Q); if (L + l >= inset) { x += st * (inset - L) / l; break; } L += l; x += st; P = Q; }
          out.push(at(x)); continue;
        }
        out.push(side === 'L' ? [d, s] : side === 'R' ? [1 - d, s] : side === 'B' ? [s, d] : [s, 1 - d]);
      }
      return out;
    };
    piece.edgeFlat = name => piece.edgeUV(name).map(c => piece.flatAt(c[0], c[1]));
    piece.edgeLen = name => { const e = piece.edgeFlat(name); let L = 0; for (let i = 1; i < e.length; i++) L += dist(e[i - 1], e[i]); return L; };
    // outline of the flat piece (anticlockwise or clockwise as drafted)
    piece.outline = () => {
      const o = [];
      for (let i = 0; i <= nu; i++) o.push([flat[2 * i], flat[2 * i + 1]]);
      for (let j = 1; j <= nv; j++) { const k = j * W + nu; o.push([flat[2 * k], flat[2 * k + 1]]); }
      for (let i = nu - 1; i >= 0; i--) { const k = nv * W + i; o.push([flat[2 * k], flat[2 * k + 1]]); }
      for (let j = nv - 1; j >= 1; j--) { const k = j * W; o.push([flat[2 * k], flat[2 * k + 1]]); }
      return o;
    };
    // frame for the exploded view: flat axes ex, ey expressed in the world, and the worn centre
    const frame = () => { const c = piece.at(0.5, 0.5), h = 0.15;
    const d1 = sub(piece.flatAt(0.5 + h, 0.5).concat(0), piece.flatAt(0.5 - h, 0.5).concat(0)), w1 = sub(piece.at(0.5 + h, 0.5), piece.at(0.5 - h, 0.5));
    const d2 = sub(piece.flatAt(0.5, 0.5 + h).concat(0), piece.flatAt(0.5, 0.5 - h).concat(0)), w2 = sub(piece.at(0.5, 0.5 + h), piece.at(0.5, 0.5 - h));
    const det = (d1[0] * d2[1] - d1[1] * d2[0]) || 1;
    return {
      c, n: piece.norAt(0.5, 0.5),
      ex: norm([0, 1, 2].map(k => (d2[1] * w1[k] - d1[1] * w2[k]) / det)),
      ey: norm([0, 1, 2].map(k => (-d2[0] * w1[k] + d1[0] * w2[k]) / det)),
    }; };
    piece.frame = frame(); piece.reframe = () => { piece.frame = frame(); };
    return piece;
  }

  // Seam allowance: push a closed outline outwards by d, the cut line round a piece. d is one allowance for every edge, or
  // a function of the edge (its index i and its two ends) for one that differs, a hem. Each edge's line is moved out by its
  // own allowance and the corner is where two of them meet, so a right-angled corner gets a square one (a point moved out
  // along its bisector alone ends up short of both lines). Where they would meet far out, at a sharp point, the corner is
  // squared off instead: each line runs on past the point by the other's allowance and a straight cut joins them, as a
  // pattern maker does. A sharp inward corner keeps both of its points.
  SF.offsetOutline = function (o, d) {
    const P = [];
    for (const q of o) { const l = P[P.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) > 1e-6) P.push(q); }
    while (P.length > 3 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < 1e-6) P.pop();
    const n = P.length, dd = typeof d === 'function' ? i => d(i, P[i], P[(i + 1) % n]) : () => d;
    if (n < 3) return P.map(q => q.slice());
    let A = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
    const sg = A > 0 ? 1 : -1, out = [], lim = 2;   // lim: the furthest a corner may stand out, in allowances
    const dir = i => { const a = P[i], b = P[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    for (let i = 0; i < n; i++) {
      const ip = (i + n - 1) % n, u = dir(ip), v = dir(i), b = P[i], d1 = dd(ip), d2 = dd(i);
      const n1 = [sg * u[1], -sg * u[0]], n2 = [sg * v[1], -sg * v[0]], cr = u[0] * v[1] - u[1] * v[0], convex = sg * cr > 0;
      const p1 = [b[0] + d1 * n1[0], b[1] + d1 * n1[1]], p2 = [b[0] + d2 * n2[0], b[1] + d2 * n2[1]];
      if (Math.abs(cr) < 1e-9) { out.push(p1); if (Math.abs(d1 - d2) > 1e-9) out.push(p2); continue; }
      // where the two moved lines meet: p1 + s u = p2 + t v
      const s = ((p2[0] - p1[0]) * v[1] - (p2[1] - p1[1]) * v[0]) / cr, m = [p1[0] + s * u[0], p1[1] + s * u[1]];
      const far = Math.hypot(m[0] - b[0], m[1] - b[1]) > lim * Math.max(d1, d2);
      if (!far) out.push(m);
      else if (convex) out.push([p1[0] + d2 * u[0], p1[1] + d2 * u[1]], [p2[0] - d1 * v[0], p2[1] - d1 * v[1]]);
      else out.push(p1, p2);
    }
    return out;
  };

