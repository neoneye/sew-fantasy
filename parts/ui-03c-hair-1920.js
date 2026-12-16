// -------- Hair from 1920 to 1950. Women cut it short in the 1920s, a crop or a bob, then grew it to the collar in set
// waves and pin curls in the 1930s, and to the shoulders in the 1940s, rolled: victory rolls on top, the ends turned under.
// Men's was short at the back and sides and parted, oiled flat in the 1920s, waved on top in the 1930s, cropped by the
// war, and combed into a quiff and a ducktail by its end. Drawn as the cuts of 1850 to 1920 are (ui-03b-hair-old.js).

// waves set across the hair, running front to back, deeper with Curl: the thickness times this, round the face and over the
// ears, smooth behind
const midWaves = (P, k, amp, f = 11) => { const al = oldPartFlow(P, k.xp)[1]; return 1 + amp * Math.sin(al * f + P[2] * 2.5) * shortSm(0.2, 0.45, al) * shortSm(-0.55, -0.1, P[2]); };
// combed down from the parting in front and on top, back and down behind
const midFlow = (P, xp) => { const a = oldPartFlow(P, xp), b = shortBackFlow(P); return [a[0], a[1], b[0], b[1], 1 - shortSm(0.3, 0.55, P[1]) * shortSm(-0.45, -0.15, P[2])]; };
// short back and sides: thickness from the sides (ts) to the top (tt), tapered into the nape
const midShort = (P, k, ts, tt) => lerp(lerp(ts, tt, shortSm(0.3, 0.7, P[1])), k.c(0.12), shortSm(-0.05, -0.45, P[1]) * shortSm(0.1, -0.5, P[2]));

Object.assign(SHORT_CUTS, {
  // The Eton crop of the mid-1920s: cut as short as a man's, parted at the side and brilliantined flat to the head, a kiss
  // curl lying flat on each cheek. Length: the length on top. Volume: how full the sides are. Curl: the size of the kiss curls.
  eton: { line: { front: 0.6, rec: 0.08, sb: 0, nape: -0.46, ear: 0.5 }, rough: 0.18, tip: [0.25, 0.6], napeTip: [1, 1], part: 0.3,
    T(P, N, D, k) { const { c, lt, vt } = k; return shortRise(midShort(P, k, c(0.25 + 0.3 * vt), c(0.5 + 0.8 * shortSm(0, 0.6, lt))) * oldParting(P, k, k.xp), D, lerp(1.1, 0.12, shortNape(P))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: P => SHORT_CUTS.ivy.flow(P),
    extra(k, X) { return [1, -1].map(s => X.bun(oldDir(s * 0.72, -0.18, 0.69), k.c(0.9 + 0.9 * k.ct), { turns: 2.2, dome: 0, twist: 0.3 })).filter(Boolean); } },
  // The 1920s Dutch bob: one sleek, shining length, a blunt fringe straight across at the brows, cut level with the jaw at
  // the sides and shorter behind. Length: how far down it comes. Volume: how full.
  dutch: { line: { front: 0.6, rec: 0, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.18, tip: [0.3, 0.5], hemTip: [0.25, 0.4], hang: { k: 0.3, tuck: 4, off: 0.6, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.3, -0.45 - 0.35 * lt, shortSm(0.5, 1.0, a)), -0.35 - 0.2 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k, a = Math.atan2(Math.abs(P[0]), P[2]), Tm = c(1.0 + 2 * vt);
      return Math.max(lerp(lerp(c(0.4), Tm, shortSm(0, 0.45, dh)), Tm * lerp(0.75, 1, shortSm(0, 0.3, dh)), shortSm(0.7, 1.3, a)), oldEars(P, k, 2)); } },
  // The early 1930s set: short, to the top of the collar, parted at the side and set in deep waves close to the head, with
  // rows of flat pin curls at the nape. Length: the size of the curls. Volume: how full. Curl: how deep the waves.
  set30s: { line: { front: 0.58, rec: 0.02, sb: -0.1, sbA: [0.9, 1.35], nape: -0.44, ear: -1 }, rough: 0.35, tip: [0.3, 0.6], napeTip: [0.6, 1], part: 0.3,
    T(P, N, D, k) { const { c, vt, ct } = k; return shortRise(Math.max(c(0.9 + 1.2 * vt) * midWaves(P, k, 0.15 + 0.4 * ct, 12), oldEars(P, k, 1.6)) * oldParting(P, k, k.xp), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => midFlow(P, k.xp),
    extra(k, X) { const out = [], R = k.c(1.3 + 0.9 * k.lt);
      for (const [y, n, w] of [[-0.36, 7, 0.36], [-0.2, 6, 0.38]]) for (let i = 0; i < n; i++) { const a = PI + (i - (n - 1) / 2) * w; out.push(X.bun(oldDir(Math.sin(a), y, Math.cos(a)), R, { turns: 1.8, dome: 0.4, twist: 0.4 })); }
      return out.filter(Boolean); } },
  // The 1930s screen siren: grown to the shoulders, parted deep at the side, no fringe, in soft waves all the way down.
  // Length: how far down it comes. Volume: how full. Curl: how deep the waves.
  siren: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.32, tip: [0.3, 0.5], hemTip: [0.6, 0.8], part: 0.35, hang: { k: 0.25, tuck: 4, off: 0.8, wave: true, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.45, -1.1 - 1.2 * lt, shortSm(0.8, 1.15, a)), -1.2 - 1.3 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt, ct } = k; return shortRise(Math.max(c(1.1 + 2.2 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)) * midWaves(P, k, 0.1 + 0.3 * ct, 9), oldEars(P, k, 2)) * oldParting(P, k, k.xp), D, 1.5); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => { const a = oldPartFlow(P, k.xp); return [a[0], a[1], 0, 0, 0]; } },
  // Victory rolls of the 1940s: the hair on top rolled back into a big roll on each side of a parting, the rest hanging to
  // the collar and the ends turned under in a roll. Length: how far down it comes. Volume: how big the rolls on top are.
  // Curl: how big the roll at the ends is.
  victory: { line: { front: 0.6, rec: 0.03, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.35, tip: [0.3, 0.5], hemTip: [0.4, 0.6], hang: { k: 0.55, tuck: 6, off: 0.8, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.45, -0.75 - 0.8 * lt, shortSm(1.0, 1.4, a)), -0.85 - 0.9 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k; return shortRise(Math.max(c(0.9 + 1.2 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)), oldEars(P, k, 2)) * oldParting(P, k, 0), D, 1.5); },
    scalp: (P, k) => oldPartLine(P, k, 0), flow: P => midFlow(P, 0),
    extra(k, X) { const R = k.c(1.3 + 1.4 * k.vt), out = [1, -1].map(s => X.roll([[s * 0.3, 0.68, 0.64], [s * 0.4, 0.84, 0.36], [s * 0.4, 0.9, 0.02], [s * 0.3, 0.84, -0.3]], R));
      out.push(X.hemRoll(k.c(1.4 + 1.2 * k.ct), 1.0)); return out.filter(Boolean); } },
  // The 1940s pageboy: smooth and sleek from a side parting, to the shoulders, and the ends all round turned under in one
  // smooth roll. Length: how far down it comes. Volume: how full. Curl: how big the roll is.
  pageboy: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.28, tip: [0.3, 0.5], hemTip: [0.4, 0.6], part: 0.3, hang: { k: 0.55, tuck: 6, off: 0.8, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.45, -0.9 - 0.9 * lt, shortSm(1.0, 1.4, a)), -0.95 - 0.95 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k; return shortRise(Math.max(c(1.0 + 2 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)), oldEars(P, k, 2)) * oldParting(P, k, k.xp), D, 1.5); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: (P, Q, k) => { const a = oldPartFlow(P, k.xp); return [a[0], a[1], 0, 0, 0]; },
    extra(k, X) { return [X.hemRoll(k.c(1.6 + 1.6 * k.ct), 0.95)].filter(Boolean); } },
  // Men of the 1920s: the patent-leather look, parted at the side and plastered flat with brilliantine so it shines like a
  // shoe, short back and sides. Length: the length on top. Volume: how full the sides are.
  patent: { line: { front: 0.6, rec: 0.1, sb: 0.05, nape: -0.46, ear: 0.5 }, rough: 0.12, tip: [0.25, 0.6], napeTip: [1, 1], part: 0.3,
    T(P, N, D, k) { const { c, lt, vt } = k; return shortRise(midShort(P, k, c(0.25 + 0.3 * vt), c(0.4 + 0.6 * shortSm(0, 0.6, lt))) * oldParting(P, k, k.xp), D, lerp(1.1, 0.12, shortNape(P))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: P => { const b = shortBackFlow(P); return [b[0], b[1], 0, 0, 0]; } },
  // Men of the 1930s: parted at the side, short back and sides, the top longer and set in a wave rising from the parting.
  // Length: the length on top. Volume: how full the sides are. Curl: how high the wave stands.
  wave30s: { line: { front: 0.58, rec: 0.05, sb: -0.04, nape: -0.46, ear: 0.5 }, rough: 0.3, tip: [0.3, 0.6], napeTip: [1.2, 1], part: 0.3,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, dx = k.xp - P[0];
      const t = midShort(P, k, c(0.35 + 0.5 * vt), c(0.9 + 1.8 * shortSm(0, 0.6, lt))) + c(0.5 + 1.6 * ct) * shortG(P[2], 0.35, 0.22) * shortSm(0.45, 0.7, P[1]) * shortSm(-k.c(0.5), k.c(2), dx);
      return shortRise(t * oldParting(P, k, k.xp), D, lerp(lerp(1.1, 0.12, shortNape(P)), 1.8, shortSm(0.2, 0.5, P[2]))); },
    scalp: (P, k) => oldPartLine(P, k, k.xp), flow: P => SHORT_CUTS.ivy.flow(P) },
  // The 1940s crew cut: the top cropped short so it stands up, a little longer at the front, the sides and back clipped close.
  // Length: how long the top is. Volume: how full the sides are.
  crew: { line: { front: 0.6, rec: 0.08, sb: 0.12, nape: -0.44, ear: 0.6 }, rough: 0.6, tip: [0.2, 0.6], napeTip: [0.8, 1], center: [0, 0.3, 0],
    T(P, N, D, k) { const { c, lt, vt } = k;
      return shortRise(lerp(c(0.12 + 0.2 * vt), c(0.5 + 1.6 * shortSm(0, 0.5, lt)) * lerp(0.7, 1, shortSm(-0.3, 0.4, P[2])), shortSm(0.35, 0.62, P[1])), D, lerp(lerp(1.6, 0.12, shortNape(P)), 3, shortSm(0.2, 0.5, P[2]))); },
    coil(Q, t, k) { return t > k.c(0.4) ? 0.7 : 0.5; } },   // only the cut ends show
  // The ducktail of the late 1940s: a high quiff in front, the sides combed back long to meet in a line down the back of the
  // head, like a duck's tail, all of it greased. Length: the length of the sides. Volume: how high the quiff is. Curl: how
  // sharp the line behind.
  ducktail: { line: { front: 0.6, rec: 0.06, sb: -0.08, nape: -0.5, ear: 0.4 }, rough: 0.2, tip: [0.3, 0.6], napeTip: [0.6, 1],
    T(P, N, D, k) { const { c, lt, vt, ct } = k, g = shortG, sm = shortSm;
      let t = lerp(c(0.8 + 0.8 * lt), c(1.0 + 1.2 * lt), sm(0.3, 0.7, P[1])) + c(1.5 + 3.5 * vt) * g(P[2], 0.55, 0.25) * sm(0.45, 0.75, P[1]) * g(P[0], 0, 0.45);   // the quiff
      t += c(0.4 + 0.8 * ct) * g(P[0], 0, 0.08) * sm(-0.2, -0.6, P[2]) * sm(-0.45, 0.3, P[1]);   // the line behind, where the sides meet
      return shortRise(t, D, lerp(lerp(1.1, 0.3, shortNape(P)), 2.2, sm(0.2, 0.5, P[2]))); },
    flow(P) { const b = shortBackFlow(P); return [P[1], Math.atan2(Math.abs(P[0]), P[2]), b[0], b[1], shortSm(0.5, 0.75, P[1])]; } },   // the sides combed straight back, the top from the front
});
