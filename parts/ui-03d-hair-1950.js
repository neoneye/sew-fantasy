// -------- Hair from 1950 to 1980. Women's hair of the 1950s was short and curled all over, or pulled up into a ponytail;
// in the early 1960s it was teased high, into a beehive or a bouffant with its ends flipped up, until it was cut short
// again in a pixie crop. In the 1970s it was grown long and straight and parted in the middle, or cut in a short round
// wedge. Men's went from the greased pompadour and the short Caesar cut of the 1950s to hair over the ears and the collar
// in the 1970s. Drawn as the cuts of 1850 to 1950 are (ui-03b-hair-old.js, ui-03c-hair-1920.js). Punk and goth are in
// ui-03e-hair-punk.js.

// A ponytail: the hair drawn up to a tie at d (a direction from the middle of the head), and from there a tail L long and
// R thick, out from the head and down, kept off the head, the neck and the back, its end turned up by up to Rc.
function hairTail(X, k, d, L, R, Rc) {
  const S0 = X.surf(d), l0 = Math.hypot(...S0.n) || 1, out = S0.n.map(v => v / l0), a = k.c(1.2) + 0.03 * L, NP = 80, pts = [], rd = [];
  for (let i = 0; i <= NP; i++) {
    const t = i / NP, s = t * L, h = a * (1 - Math.exp(-s / a)), e = shortSm(0.7, 1, t);
    let C = S0.p.map((v, j) => v + out[j] * (R * 0.4 + h + Rc * e * e) + X.down[j] * (s - h - 1.6 * Rc * e * e * e));   // out from the tie, then falling; the end turned up and out
    C = X.keepOff(C, R * (0.8 - 0.4 * t)); pts.push(C);
    rd.push(R * (0.55 + 0.45 * shortSm(0, 0.12, t)) * (1 - 0.65 * shortSm(0.6, 1, t)));   // pinched at the tie, thinning to the end
  }
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i < NP; i++) pts[i] = pts[i].map((v, j) => (pts[i - 1][j] + 2 * v + pts[i + 1][j]) / 4);
  return X.underHat(pts) ? null : shortRope(pts, rd, X.H, k, { twist: 0.08, rough: 0.3 });
}
// a fringe over the forehead: 1 there, falling to 0 over the top of the head and at the temples
const hairFringe = (P, w = 0.55) => { const l = Math.hypot(...P) || 1; return shortSm(0.76, 0.56, P[1]) * shortSm(0.25, 0.55, P[2] / l) * shortSm(w, w - 0.25, Math.abs(P[0])); };

Object.assign(SHORT_CUTS, {
  // The poodle cut of the early 1950s: cut short and permed into tight curls all over, a little higher on top, close at the
  // nape. Length: how high it stands on top. Volume: how full the sides are. Curl: how round each curl stands.
  poodle: { line: { front: 0.58, rec: 0, sb: -0.05, sbA: [0.85, 1.4], nape: -0.42, ear: 0.4 }, rough: 0.85, coil: 1, tip: [0.3, 0.8], napeTip: [0.6, 1], center: [0, 0.25, 0], clumps: 0.35, fuzz: 0.25,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, cell = shortCells(P[0] / c(2.4), P[1] / c(2.4), P[2] / c(2.4));
      let t = lerp(c(1.0 + 1.4 * vt), c(1.6 + 3 * lt), shortSm(0.2, 0.75, P[1]));
      t = lerp(t, c(0.6), shortNape(P)) * (1 + (0.15 + 0.35 * ct) * (0.5 - Math.min(1, cell / 0.7)));   // each curl a round knob
      return shortRise(t, D, 1.6); } },
  // The ponytail of the 1950s: the hair brushed smooth up and back to a tie high on the back of the head, a short curled
  // fringe in front, the tail swinging out from the tie and its end turned up. Length: how long the tail is. Volume: how
  // thick it is. Curl: how far its end turns up.
  ponytail: { line: { front: 0.47, rec: 0.03, sb: -0.05, nape: -0.44, ear: 0.5 }, rough: 0.3, tip: [0.3, 0.7], napeTip: [0.6, 1],
    pre(k) { k.bun = oldDir(0, 0.6, -0.8); },
    T(P, N, D, k) { const { c, vt, ct } = k, f = hairFringe(P); return shortRise(lerp(c(0.5 + 0.3 * vt), c(0.8 + 0.8 * vt) * (1 + 0.2 * ct * Math.sin(P[0] * 20)), f), D, lerp(1.2, 0.5, f)); },   // the fringe thins out onto the forehead
    flow: (P, Q, k) => { const b = oldBunFlow(P, k.bun); return [P[0] * 2, -P[1], b[0], b[1], 1 - hairFringe(P)]; },   // the fringe combed straight down, the rest up to the tie
    extra(k, X) { return [hairTail(X, k, k.bun, k.c(12 + 38 * k.lt), k.c(1.4 + 1.8 * k.vt), k.c(0.5 + 3.5 * k.ct)), X.bun(k.bun, k.c(1.1), { turns: 1.5, dome: 0.3, twist: 1.2 })].filter(Boolean); } },
  // The beehive of the early 1960s: the hair teased and smoothed over into a tall rounded cone on top of the head, swept up
  // from the face, the sides smooth over the tops of the ears, round on top. Length: how tall it stands. Volume: how wide. Curl: soft waves in it.
  beehive: { line: { front: 0.6, rec: 0.03, sb: -0.05, nape: -0.44, ear: 0.2 }, rough: 0.4, tip: [0.3, 0.6], napeTip: [0.6, 1], center: [0, 0.3, -0.05],
    pre(k) { k.bun = oldDir(0, 0.85, -0.52); },
    T(P, N, D, k) {
      const { c, lt, vt, ct, hq } = k, Ht = c(2 + 10 * lt), S = c(0.8 + 3.5 * vt), cy = 0.45, cz = -0.1, rx = 0.74 * hq.hW + S, ru = 0.6 + Ht, rl = 0.6, rf = 0.86 * hq.hD + 0.4 * S, rb = 0.9 * hq.hD + 0.9 * S;
      const t = shortExit(P, N, (x, y, z) => { const yy = y - cy, zz = z - cz, w = yy > 0 ? 1 - 0.12 * shortSm(0, ru, yy) : 1; return (x / (rx * w)) ** 2 + (yy > 0 ? Math.pow(yy / ru, 2.6) : (yy / rl) ** 2) + (zz / ((zz > 0 ? rf : rb) * w)) ** 2 < 1; }, 0, 2.4);   // narrowing a little as it rises, round on top
      return shortRise(Math.max(c(0.5), t) * (1 + 0.1 * ct * Math.sin(Math.atan2(P[0], P[2]) * 8 + P[1] * 5)), D, lerp(1.2, 3, shortSm(0.2, 0.6, P[2]))); },
    flow: (P, Q, k) => { const b = oldBunFlow(P, k.bun); return [b[0], b[1], 0, 0, 0]; } },
  // The bouffant of the early 1960s: teased full at the crown, parted at the side, to the jaw or the shoulders, and the ends
  // all round flipped up and out in a roll. Length: how far down it comes. Volume: how high the crown stands. Curl: how big the flip is.
  flip: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.3, tip: [0.3, 0.5], hemTip: [0.4, 0.6], part: 0.3, hang: { k: 0.6, tuck: 6, off: 0.8, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.6, -0.7 - 0.9 * lt, shortSm(0.75, 1.4, a)), -0.8 - 0.95 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k, crown = c(0.4 + 2.2 * vt) * shortSm(0.4, 0.85, P[1]) * shortSm(0.55, 0.1, P[2]);   // the crown teased up, rising from the hairline in front
      return shortRise(Math.max(c(0.9 + 1.0 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)) * lerp(1, oldParting(P, k, k.xp), shortSm(0.3, 0.6, P[2])) + crown, oldEars(P, k, 2)), D, 1.5); },   // the parting only in front, the crown teased over it
    scalp: (P, k) => oldPartLine(P, k, k.xp) * shortSm(0.3, 0.6, P[2]), flow: (P, Q, k) => { const a = oldPartFlow(P, k.xp); return [a[0], a[1], 0, 0, 0]; },
    extra(k, X) { return [X.hemRoll(k.c(0.7 + 1.1 * k.ct), 0.95, { out: true })].filter(Boolean); } },
  // The pixie crop of the mid-1960s: cut very short, close over the ears and into the nape, a little longer on top, and a
  // wispy fringe swept across the forehead from a side parting. Length: how long it is on top. Volume: how full the sides
  // are. Curl: how wispy and piecey it is.
  pixie: { line: { front: 0.48, rec: 0.06, sb: 0.02, nape: -0.44, ear: 0.6 }, rough: 0.45, tip: [0.35, 0.9], napeTip: [0.8, 1], part: 0.35,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, f = hairFringe(P, 0.6), cell = shortCells(P[0] / c(1.6), P[1] / c(1.6), P[2] / c(1.6));
      let t = lerp(midShort(P, k, c(0.25 + 0.35 * vt), c(0.6 + 1.4 * lt)), c(0.7), f);
      t *= 1 + (0.05 + 0.3 * ct) * (0.5 - Math.min(1, cell / 0.7)) * shortSm(0.2, 0.5, P[1]);   // in wisps
      return shortRise(t * oldParting(P, k, k.xp), D, lerp(lerp(1.1, 0.2, shortNape(P)), 0.4, f)); },   // the fringe thins out onto the forehead
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => midFlow(P, k.xp) },
  // The early 1970s: grown long, straight and sleek, parted in the middle, hanging past the shoulders with nothing done to
  // it. Length: how far down it comes. Volume: how full.
  straight70s: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.2, tip: [0.3, 0.5], hemTip: [0.8, 0.8], hang: { k: 0.25, tuck: 4, off: 0.8, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.6, -1.3 - 2.2 * lt, shortSm(0.6, 1.15, a)), -1.4 - 2.4 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k; return shortRise(Math.max(c(0.8 + 1.6 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)), oldEars(P, k, 1.8)) * oldParting(P, k, 0), D, 1.5); },
    scalp: (P, k) => oldPartLine(P, k, 0), flow: P => { const a = oldPartFlow(P, 0); return [a[0], a[1], 0, 0, 0]; } },
  // The wedge of the mid-1970s: short, full and rounded, the ears half covered, the back cut in close at the nape and
  // swelling out above it in a wedge, a fringe swept across. Length: how long it is on top and in front. Volume: how full.
  // Curl: how much it bounces.
  wedge: { line: { front: 0.52, rec: 0.02, sb: -0.05, nape: -0.44, ear: 0.3 }, rough: 0.4, tip: [0.35, 0.7], napeTip: [0.5, 1], part: 0.25,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, a = Math.atan2(Math.abs(P[0]), P[2]);
      let t = lerp(c(0.9 + 1.6 * vt), c(1.2 + 1.8 * lt), shortSm(0.3, 0.8, P[1]));
      t += c(0.3 + 0.8 * vt) * shortG(P[1], 0.18, 0.35) * shortSm(1.8, 2.6, a);   // swelling out a little behind
      t = lerp(t, c(0.2), shortSm(0.05, -0.42, P[1]) * shortSm(1.7, 2.4, a));   // and cut in close at the nape
      t *= 1 + 0.12 * ct * Math.sin(P[1] * 14 + P[2] * 4);
      return shortRise(t * oldParting(P, k, k.xp), D, lerp(lerp(1.2, 0.3, shortNape(P)), 0.6, hairFringe(P, 0.6))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => midFlow(P, k.xp) },
  // Men of the 1950s: the pompadour, the front combed up and back into a high quiff, the sides shorter and greased back,
  // tapered at the nape. Length: how long the sides are. Volume: how high the quiff is. Curl: a wave through the quiff.
  pompadour: { line: { front: 0.6, rec: 0.08, sb: 0, nape: -0.46, ear: 0.5 }, rough: 0.22, tip: [0.3, 0.6], napeTip: [1, 1],
    T(P, N, D, k) { const { c, lt, vt } = k, sm = shortSm;
      let t = lerp(c(0.35 + 0.5 * lt), c(0.8 + 1.4 * lt), sm(0.3, 0.7, P[1])) + c(2 + 4.5 * vt) * shortG(P[2], 0.55, 0.28) * sm(0.4, 0.75, P[1]) * shortG(P[0], 0, 0.5) * (1 + 0.2 * k.ct * Math.sin(P[2] * 14 + P[0] * 5));   // the quiff, a wave through it
      t = lerp(t, c(0.12), sm(-0.05, -0.45, P[1]) * sm(0.1, -0.5, P[2]));
      return shortRise(t, D, lerp(lerp(1.1, 0.12, shortNape(P)), 3, sm(0.2, 0.5, P[2]))); },
    flow(P) { const b = shortBackFlow(P); return [b[0], b[1], 0, 0, 0]; } },
  // Men of the 1950s: the Caesar cut, short and one length all over, combed forward from the crown into a short straight
  // fringe on the forehead. Length: how long it is. Volume: how full the sides are.
  caesar: { line: { front: 0.5, rec: 0.05, sb: 0, nape: -0.46, ear: 0.5 }, rough: 0.35, tip: [0.3, 0.7], napeTip: [1, 1],
    pre(k) { k.crown = oldDir(0, 0.8, -0.6); },
    T(P, N, D, k) { const { c, lt, vt } = k; return shortRise(midShort(P, k, c(0.3 + 0.4 * vt), c(0.5 + 1.0 * shortSm(0, 0.6, lt))), D, lerp(lerp(1.1, 0.12, shortNape(P)), 0.6, hairFringe(P, 0.7))); },   // the fringe lies flat on the forehead
    flow: (P, Q, k) => { const b = oldBunFlow(P, k.crown); return [b[0], b[1], 0, 0, 0]; } },
  // Men of the 1970s: grown over the ears and down to the collar, parted in the middle and full at the sides.
  // Length: how far down it comes. Volume: how full. Curl: waves in it.
  collar70s: { line: { front: 0.6, rec: 0.06, sb: -0.1, nape: -0.5, ear: 0.3 }, rough: 0.35, tip: [0.3, 0.5], hemTip: [0.6, 0.8], hang: { k: 0.3, tuck: 4, off: 0.8, wave: true, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.6, -0.35 - 0.6 * lt, shortSm(0.7, 1.3, a)), -0.7 - 0.8 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k; return shortRise(Math.max(c(0.9 + 1.8 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)), oldEars(P, k, 2)) * oldParting(P, k, 0), D, 1.4); },
    scalp: (P, k) => oldPartLine(P, k, 0), flow: P => { const a = oldPartFlow(P, 0); return [a[0], a[1], 0, 0, 0]; } },
});
