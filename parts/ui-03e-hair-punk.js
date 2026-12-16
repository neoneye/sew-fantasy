// -------- Punk and goth hair. Punk, from 1976, cut it short and gelled it into spikes, shaved the sides and stood the rest
// up in a mohawk or in long stiff spikes all round, and dyed it; the Chelsea cut was cropped but for a fringe and wisps.
// Goth, from about 1980, backcombed it into a big black nest or a wide teased crest (the deathhawk), or wore it long and
// black, straight with a blunt fringe or crimped. In the 1990s came the cybergoths' twin buns and the riot grrrls' bunches.
// Drawn as the cuts of 1850 to 1980 are (ui-03b-hair-old.js and after).

// a spike of hair stiffened with gel, soap or glue: from the hair in the direction d, straight out, L long, R thick at its foot
function hairSpike(X, k, d, L, R) {
  const S0 = X.surf(d), l0 = Math.hypot(...S0.n) || 1, out = S0.n.map(v => v / l0), NP = 24, pts = [], rd = [];
  for (let i = 0; i <= NP; i++) { const t = i / NP; pts.push(S0.p.map((v, j) => v + out[j] * (-R * 0.4 + (L + R * 0.4) * t))); rd.push(R * Math.pow(1 - t, 1.2) + k.c(0.04)); }
  return X.underHat(pts) ? null : shortRope(pts, rd, X.H, k, { twist: 0.2, rough: 0.35 });
}
// a crest from the forehead over the top to the nape, w wide (half its width), the sides shaved: 1 in it, 0 off it
const hairCrest = (P, w, soft = 0.4) => shortSm(w, w * soft, Math.abs(P[0]));
// how far along the crest from the top of the head, as an angle: forwards positive
const hairAlong = P => Math.atan2(P[2], P[1]);

Object.assign(SHORT_CUTS, {
  // The mohawk of 1980s punk: the sides shaved to stubble, a strip down the middle from the forehead to the nape standing
  // straight up in a tall fin, lower at the back, its top edge cut into spikes. Length: how tall it stands. Volume: how
  // wide the strip is. Curl: how deep the spikes are cut.
  mohawk: { line: { front: 0.6, rec: 0.08, sb: 0.1, nape: -0.44, ear: 0.6 }, rough: 0.35, tip: [0.25, 0.8], napeTip: [0.8, 1], center: [0, -0.1, 0],
    T(P, N, D, k) { const { c, lt, vt, ct } = k, s = hairCrest(P, c(1.1 + 2 * vt)), al = hairAlong(P), ph = (al + 2.4) / 0.48, tri = Math.abs(ph - Math.floor(ph) - 0.5) * 2;
      const H = c(4 + 22 * lt) * lerp(0.45, 1, shortSm(-0.4, 0.4, P[1])) * (1 - 0.7 * ct * shortSm(0.1, 1, tri));   // lower behind; the spikes, cut in between
      return shortRise(lerp(c(0.08), H, s), D, lerp(lerp(1.2, 0.3, shortNape(P)), 5, s)); },   // the strip stands straight up from its hairline
    coil(Q, t, k) { return t < k.c(0.4) ? 0.6 : 0; },   // the shaved sides a stubble
    tipsW(Q, t, k) { return shortSm(k.c(0.5), k.c(4), t); },
    flow(P, Q) { return [hairAlong(P) * 1.5, Math.hypot(...Q), 0, 0, 0]; } },   // the strands stand straight out of the head
  // Liberty spikes, 1980s punk: the hair grown long and stiffened with glue into long cones standing out all round the
  // head, short and flat between them. Length: how long the spikes are. Volume: how thick. Curl: how uneven their lengths.
  liberty: { line: { front: 0.6, rec: 0.05, sb: 0, nape: -0.44, ear: 0.5 }, rough: 0.4, tip: [0.25, 0.7], napeTip: [0.8, 1], center: [0, 0.1, 0],
    T(P, N, D, k) { return shortRise(k.c(0.4 + 0.4 * k.vt), D, lerp(1.2, 0.3, shortNape(P))); },
    extra(k, X) { const out = [], N = 34;
      for (let i = 0; i < N; i++) { const y = 1 - (i + 0.5) / N * 1.2, r = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.39996, d = [r * Math.sin(th), y, r * Math.cos(th)];
        if (y < 0.15 || (d[2] > 0.45 && y < 0.6)) continue;   // none over the face
        out.push(hairSpike(X, k, d, k.c(6 + 18 * k.lt) * (1 - 0.4 * k.ct * shortNoise(i * 1.7, 0.3, 0.8)), k.c(1.0 + 1.2 * k.vt))); }
      return out.filter(Boolean); } },
  // The spiky crop of 1977: cut short and ragged and gelled up into small spikes all over. Length: how long the spikes are.
  // Volume: how thick the hair between them is. Curl: how sharp they are.
  spiky: { line: { front: 0.58, rec: 0.06, sb: 0.02, nape: -0.44, ear: 0.5 }, rough: 0.5, tip: [0.25, 0.6], napeTip: [0.8, 1], center: [0, 0.2, 0],
    T(P, N, D, k) { const { c, lt, vt, ct } = k, cs = c(1.7), sp = Math.max(0, 1 - shortCells(P[0] / cs, P[1] / cs, P[2] / cs) / 0.65);
      const t = c(0.7 + 0.9 * vt) + c(0.8 + 3.5 * lt) * Math.pow(sp, 0.8 + 1.5 * ct) * shortSm(-0.2, 0.4, P[1]);
      return shortRise(lerp(t, c(0.3), shortNape(P)), D, 1.6); } },
  // The Chelsea cut of the late 1970s: cropped close all over the crown, but for a fringe on the forehead, long wisps in
  // front of the ears and at the nape. Length: how long the fringe and the wisps are. Volume: how long the crop is.
  chelsea: { line: { front: 0.46, rec: 0.02, sb: -0.3, sbA: [0.9, 1.35], nape: -0.6, ear: 0.4 }, rough: 0.4, tip: [0.35, 0.9], napeTip: [0.6, 1],
    pre(k) { k.wisp = P => { const a = Math.atan2(Math.abs(P[0]), P[2]); return Math.max(hairFringe(P, 0.55), shortG(a, 1.15, 0.2) * shortSm(0.35, 0, P[1]), shortSm(1.9, 2.5, a) * shortSm(-0.2, -0.45, P[1])); }; },
    T(P, N, D, k) { const { c, lt, vt } = k, w = k.wisp(P); return shortRise(lerp(c(0.15 + 0.2 * vt), c(0.6 + 1.6 * lt), w), D, lerp(1.6, 0.4, w)); },   // the wisps thin out onto the skin
    flow(P, Q, k) { const b = shortBackFlow(P); return [P[0] * 2, -P[1], b[0], b[1], 1 - k.wisp(P)]; } },   // the fringe and wisps hang straight down
  // The deathhawk of 1980s goth: the sides shaved, a wide strip down the middle backcombed into a big, matt, ragged crest.
  // Length: how high it stands. Volume: how wide the strip is. Curl: how ragged.
  deathhawk: { line: { front: 0.6, rec: 0.06, sb: 0.1, nape: -0.44, ear: 0.6 }, rough: 0.8, tip: [0.4, 1.2], napeTip: [0.8, 1], center: [0, -0.1, 0], clumps: 0.3, fuzz: 0.35,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, s = hairCrest(P, c(3 + 3 * vt), 0.3), cs = c(3), sp = Math.max(0, 1 - shortCells(P[0] / cs + 5, P[1] / cs, P[2] / cs) / 0.7);
      const H = c(4 + 11 * lt) * lerp(0.55, 1, shortSm(-0.4, 0.4, P[1])) * (1 + (0.15 + 0.4 * ct) * (sp - 0.35)) * (1 + 0.3 * (shortNoise(P[0] * 5, P[1] * 5, P[2] * 5) - 0.5));
      return shortRise(lerp(c(0.08), H, s), D, lerp(lerp(1.2, 0.3, shortNape(P)), 3, s)); },
    coil(Q, t, k) { return t < k.c(0.4) ? 0.6 : 0.3; } },
  // The backcombed bird's nest of 1980s goth: black hair teased all over into a big, matt, ragged mass standing out round
  // the head and over the ears, tufts sticking out of it. Length: how far the tufts stick out. Volume: how big. Curl: how ragged.
  birdsnest: { line: { front: 0.58, rec: 0, sb: -0.15, sbA: [0.85, 1.4], nape: -0.48, ear: 0.2 }, rough: 0.8, tip: [0.5, 1.2], napeTip: [0.6, 1], center: [0, 0.2, 0], clumps: 0.3, fuzz: 0.4,
    T(P, N, D, k) { const { c, lt, vt, ct } = k, cs = c(3), sp = Math.max(0, 1 - shortCells(P[0] / cs + 7, P[1] / cs, P[2] / cs) / 0.7);
      const t = c(2 + 5 * vt) * lerp(0.6, 1, shortSm(-0.2, 0.5, P[1])) * (1 + (0.25 + 0.6 * lt) * (sp - 0.35)) * (1 + (0.2 + 0.4 * ct) * (shortNoise(P[0] * 5, P[1] * 5, P[2] * 5) - 0.5));
      return shortRise(Math.max(t, oldEars(P, k, 2)), D, 2.2); } },
  // Goth: long, straight and black, a heavy blunt fringe cut straight across at the brows. Length: how far down it comes.
  // Volume: how full.
  gothfringe: { line: { front: 0.6, rec: 0, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.15, tip: [0.3, 0.5], hemTip: [0.25, 0.4], hang: { k: 0.25, tuck: 4, off: 0.8, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.3, -1.3 - 2.2 * lt, shortSm(0.75, 1.0, a)), -1.4 - 2.4 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt } = k, a = Math.atan2(Math.abs(P[0]), P[2]), Tm = c(0.8 + 1.6 * vt);
      return Math.max(lerp(lerp(c(0.4), Tm, shortSm(0, 0.45, dh)), Tm * lerp(0.8, 1, shortSm(0, 0.3, dh)), shortSm(0.7, 1.3, a)), oldEars(P, k, 1.8)); } },   // the fringe lies on the forehead
  // Goth: long hair crimped into fine tight zigzag waves from the roots down, so it stands out full, parted in the middle.
  // Length: how far down it comes. Volume: how full. Curl: how deep the crimp is.
  crimped: { line: { front: 0.6, rec: 0.02, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.6, tip: [0.3, 0.5], hemTip: [1, 0.9], hang: { k: 0.15, tuck: 4, off: 1, wave: true, waveL: 1.2, waveA: 0.28, ears: true },
    hem(a, k) { const lt = k.lt; return lerp(lerp(0.6, -1.2 - 2 * lt, shortSm(0.6, 1.15, a)), -1.3 - 2.2 * lt, shortSm(1.9, 2.6, a)); },
    T(P, N, D, k, dh) { const { c, vt, ct } = k, al = oldPartFlow(P, 0)[1];
      return shortRise(Math.max(c(1.2 + 2.2 * vt) * lerp(0.8, 1, shortSm(0, 0.3, dh)) * (1 + (0.05 + 0.15 * ct) * Math.sin(al * 45)), oldEars(P, k, 2)) * oldParting(P, k, 0), D, 1.5); },   // crimped from the roots
    scalp: (P, k) => oldPartLine(P, k, 0), flow: P => { const a = oldPartFlow(P, 0); return [a[0], a[1], 0, 0, 0]; } },
  // Cybergoth of the 1990s: parted in the middle and twisted up into two round buns high on the head. Length: how big
  // the buns are. Volume: how high they stand.
  spacebuns: { line: { front: 0.6, rec: 0.02, sb: -0.1, nape: -0.44, ear: 0.3 }, rough: 0.35, tip: [0.3, 0.6], napeTip: [0.6, 1],
    pre(k) { k.bL = oldDir(0.55, 0.78, -0.1); k.bR = oldDir(-0.55, 0.78, -0.1); },
    T(P, N, D, k) { return shortRise(k.c(0.5 + 0.3 * k.vt) * oldParting(P, k, 0), D, 1.2); },
    scalp: (P, k) => oldPartLine(P, k, 0),
    flow: (P, Q, k) => { const b = oldBunFlow(P, P[0] > 0 ? k.bL : k.bR); return [b[0], b[1], 0, 0, 0]; },
    extra(k, X) { return [k.bL, k.bR].map(d => X.bun(d, k.c(2.5 + 3 * k.lt), { turns: 3, dome: 0.6 + 0.6 * k.vt, twist: 0.8 })).filter(Boolean); } },
  // Riot grrrl, the early 1990s: parted in the middle and tied in two bunches low behind the ears, a short fringe.
  // Length: how long the bunches are. Volume: how thick. Curl: how far their ends turn up.
  bunches: { line: { front: 0.47, rec: 0.02, sb: -0.1, nape: -0.44, ear: 0.3 }, rough: 0.35, tip: [0.3, 0.7], napeTip: [0.6, 1],
    pre(k) { k.tL = oldDir(0.8, 0.05, -0.6); k.tR = oldDir(-0.8, 0.05, -0.6); },
    T(P, N, D, k) { const { c, vt } = k, f = hairFringe(P); return shortRise(lerp(c(0.5 + 0.3 * vt) * oldParting(P, k, 0), c(0.8 + 0.6 * vt), f), D, lerp(1.2, 0.5, f)); },
    scalp: (P, k) => oldPartLine(P, k, 0) * (1 - hairFringe(P)),
    flow: (P, Q, k) => { const b = oldBunFlow(P, P[0] > 0 ? k.tL : k.tR); return [P[0] * 2, -P[1], b[0], b[1], 1 - hairFringe(P)]; },
    extra(k, X) { const out = []; for (const d of [k.tL, k.tR]) out.push(hairTail(X, k, d, k.c(10 + 30 * k.lt), k.c(1.2 + 1.4 * k.vt), k.c(0.5 + 3 * k.ct)), X.bun(d, k.c(1), { turns: 1.5, dome: 0.3, twist: 1.2 }));
      return out.filter(Boolean); } },
});
