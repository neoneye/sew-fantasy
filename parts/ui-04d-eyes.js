// -------- eyes, eyebrows, eyeshadow and eyeliner
// The head is a shop mannequin's, with hollow sockets and no eyes. Eyes make the sockets shallower and set an eye in each:
// the front of a shallow ellipsoid, tilted with the face, seen through an almond-shaped opening (its corners pointed and the
// outer one a little higher), and round the opening a skin of lid that rolls over on to the eye, covers it wherever it stands
// out of the face, and meets the face in a crease. All of it is worked out in the head's own coordinates (x across, y up,
// z forward, in half-heights of the head) for whatever the Head sliders leave: the eye sits where its socket is deepest.
// Eyeshadow and eyeliner are one painted layer laid on the lids and the
// face round them, eyebrows another on the brow; both are drawn by a shader from the same coordinates round the eye
// (s outwards from the nose, t up, from the middle of the eye), so their edges stay sharp, or as soft as the look wants.

// Eyes. a, hu, hl: the opening's half-width and how far its top and bottom lie from the middle; iris: the iris colour and
// irisR its radius; lash, lowLash: the lashes' length above and below (dens: how close the upper ones are, strip: on a band
// glued along the lid, as false lashes are); painted: a flat, painted eye with a white catchlight;
// slit: a cat's pupil; metal, black: the whole eye chrome or black glass; closed: the lids shut.
const EYES = {
  none: { name: 'None: empty sockets' },
  natural: { name: 'Natural eyes', hu: 0.046, hl: 0.031, iris: '#6a4426', irisR: 0.052, lash: 0.042, lowLash: 0.014 },
  falselashes: { name: 'Natural eyes, long false lashes', hu: 0.046, hl: 0.031, iris: '#5a3a22', irisR: 0.052, lash: 0.072, lowLash: 0.016, dens: 1.3, strip: true },
  doll: { name: 'Big doll eyes, long lashes', a: 0.12, hu: 0.07, hl: 0.047, iris: '#3c7fbf', irisR: 0.066, lash: 0.07, lowLash: 0.026, pupil: 0.5 },
  painted: { name: 'Painted mannequin eyes', iris: '#41657f', irisR: 0.054, painted: true, lash: 0, lowLash: 0 },
  closed: { name: 'Closed eyes', closed: true, lash: 0.045 },
  cat: { name: 'Yellow cat eyes, slit pupils', a: 0.116, hu: 0.052, hl: 0.036, iris: '#d6ab17', irisR: 0.068, slit: true, lash: 0.04, lowLash: 0.012 },
  chrome: { name: 'Chrome eyes', metal: true, lash: 0, lowLash: 0 },
  blackglass: { name: 'Black glass eyes', black: true, lash: 0.03, lowLash: 0 },
};
// Eyebrows: c the colour; s0, s1 where the inner end and the tail are (s, outwards from the middle of the eye); t0 the inner
// end's height, arch how much higher the peak is and peak where it is (0 to 1 along), drop how far the tail falls below the
// inner end; w0, w1 the width at the inner end and at the tail; hair: how much it is drawn as hairs (0 = painted solid);
// up: the hairs brushed upwards; soft: a soft edge.
const EYEBROWS = {
  none: { name: 'None' },
  natural: { name: 'Natural brown brows', c: '#4a3122', s0: -0.13, s1: 0.27, t0: 0.160, arch: 0.035, peak: 0.62, drop: 0.012, w0: 0.036, w1: 0.008, hair: 1, soft: 0.003 },
  arched: { name: 'Thin arched 1930s brows', c: '#2a1c16', s0: -0.11, s1: 0.29, t0: 0.175, arch: 0.065, peak: 0.5, drop: 0.035, w0: 0.011, w1: 0.004, hair: 0.25, soft: 0.0015 },
  straight: { name: 'Straight thick brows', c: '#3a291e', s0: -0.14, s1: 0.26, t0: 0.160, arch: 0.012, peak: 0.7, drop: 0.004, w0: 0.045, w1: 0.016, hair: 1, soft: 0.003 },
  bushy: { name: 'Bushy brows, brushed up', c: '#3b2a1d', s0: -0.14, s1: 0.27, t0: 0.160, arch: 0.03, peak: 0.6, drop: 0.01, w0: 0.05, w1: 0.016, hair: 1, up: 1, soft: 0.006 },
  graphic: { name: 'Bold black graphic brows', c: '#0c0b0c', s0: -0.13, s1: 0.3, t0: 0.160, arch: 0.06, peak: 0.66, drop: 0.02, w0: 0.032, w1: 0.006, hair: 0, soft: 0.0006 },
  bleached: { name: 'Bleached brows', c: '#e6d9bb', s0: -0.13, s1: 0.27, t0: 0.160, arch: 0.035, peak: 0.62, drop: 0.012, w0: 0.036, w1: 0.009, hair: 1, soft: 0.003 },
};
// Eyeshadow: c (on the lid) and c2 (in the crease and at the outer corner); h: how far above the lid line it reaches at
// its highest (up to the brow at about 0.17); wing: how far it sweeps up and out past the outer corner; under: how much of
// it goes under the lower lashes; soft: how soft its edge is; the finish: rough, metal, and shimmer = a share of glittering
// flakes.
const EYESHADOWS = {
  none: { name: 'None' },
  softbrown: { name: 'Soft brown, matte', c: '#a57a62', c2: '#6c4a38', h: 0.055, wing: 0.3, under: 0.25, soft: 0.012, rough: 0.8 },
  smoky: { name: 'Black smoky eye', c: '#2b2729', c2: '#5d585c', h: 0.06, wing: 0.5, under: 0.8, soft: 0.014, rough: 0.6 },
  gold: { name: 'Gold shimmer', c: '#d9b25c', c2: '#8f6326', h: 0.05, wing: 0.3, under: 0.2, soft: 0.009, rough: 0.35, metal: 0.6, shimmer: 0.45 },
  blue80s: { name: '1980s blue, up to the brow', c: '#2f80e3', c2: '#7b3cd1', h: 0.16, wing: 0.8, under: 0.35, soft: 0.012, rough: 0.55, shimmer: 0.15 },
  cutcrease: { name: 'Pink cut crease', c: '#f2c3d0', c2: '#ae2d68', h: 0.07, cut: true, wing: 0.6, under: 0, soft: 0.004, rough: 0.5, shimmer: 0.2 },
  purple: { name: 'Lilac to plum ombré', c: '#c79be6', c2: '#4b1d6b', h: 0.085, wing: 0.6, under: 0.4, soft: 0.011, rough: 0.5 },
  emerald: { name: 'Emerald glitter', c: '#1a8a5b', c2: '#0b4b33', h: 0.055, wing: 0.4, under: 0.3, soft: 0.006, rough: 0.35, metal: 0.4, shimmer: 0.6 },
  silver: { name: 'Silver metallic', c: '#c9ccd3', c2: '#7d828c', h: 0.06, wing: 0.4, under: 0.3, soft: 0.009, rough: 0.25, metal: 0.9 },
};
// Eyeliner: c the colour; w0, w1 the line's width at the inner and the outer end of the upper lid; wing: the flick's length
// out past the outer corner and rise how high it goes; low: the width under the lower lashes; soft: smudged; float: a
// second line drawn high in the crease (its height); lash: lashes this long go with it; the finish: rough, metal.
const EYELINERS = {
  none: { name: 'None' },
  thin: { name: 'Thin brown line', c: '#3a2418', w0: 0.0025, w1: 0.005, low: 0, soft: 0.0008, rough: 0.6 },
  wing: { name: 'Classic black wing', c: '#0b0a0c', w0: 0.003, w1: 0.01, wing: 0.038, rise: 0.022, low: 0, soft: 0.0004, rough: 0.25 },
  cateye: { name: 'Dramatic cat-eye', c: '#070608', w0: 0.005, w1: 0.017, wing: 0.065, rise: 0.04, low: 0.003, soft: 0.0004, rough: 0.2, lash: 0.09 },
  kohl: { name: 'Smudged black kohl', c: '#161315', w0: 0.007, w1: 0.009, low: 0.007, soft: 0.006, rough: 0.8 },
  blue: { name: 'Electric blue liner', c: '#1f6cff', w0: 0.003, w1: 0.009, wing: 0.032, rise: 0.02, low: 0.002, soft: 0.0005, rough: 0.25 },
  floating: { name: 'White floating crease line', c: '#f6f6f2', w0: 0.0015, w1: 0.003, float: 0.05, low: 0, soft: 0.0004, rough: 0.4 },
  gold: { name: 'Gold metallic liner', c: '#d8b356', w0: 0.003, w1: 0.008, wing: 0.03, rise: 0.016, low: 0.002, soft: 0.0005, rough: 0.25, metal: 1 },
};

// With eyes in them the sockets are sculpted this much shallower (the Eye socket depth slider still scales them): the
// mannequin's own sockets are deep hollows reaching down to the cheeks, an eye in one looked like a ball in a bowl.
const EYE_SOCKET = 0.38;
const eySm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const eySmax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k / 4; };
// How far forward the head's surface is at each point (x, y) of the face, read off the drawn triangles themselves on a fine
// grid, so a painted layer laid on it neither sinks into the skin nor floats off it. Redone when a Head slider changes the sculpt.
let EYE_FACE = null;
function eyeFace() {
  if (EYE_FACE && EYE_FACE.key === HEAD_QKEY) return EYE_FACE.fn;
  const X0 = -0.75, Y0 = -0.8, S = 0.004, NX = 376, NY = 340, tab = new Float32Array(NX * NY).fill(-9), P = HEAD_GEO.attributes.position, I = HEAD_GEO.index.array;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t], b = I[t + 1], c = I[t + 2], az = P.getZ(a), bz = P.getZ(b), cz = P.getZ(c); if (az < 0.1 || bz < 0.1 || cz < 0.1) continue;
    const ax = P.getX(a), ay = P.getY(a), bx = P.getX(b), by = P.getY(b), cx = P.getX(c), cy = P.getY(c);
    const i0 = Math.max(0, Math.ceil((Math.min(ax, bx, cx) - X0) / S - 0.5)), i1 = Math.min(NX - 1, Math.floor((Math.max(ax, bx, cx) - X0) / S - 0.5));
    const j0 = Math.max(0, Math.ceil((Math.min(ay, by, cy) - Y0) / S - 0.5)), j1 = Math.min(NY - 1, Math.floor((Math.max(ay, by, cy) - Y0) / S - 0.5));
    if (i0 > i1 || j0 > j1) continue; const det = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(det) < 1e-12) continue;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const px = X0 + (i + 0.5) * S, py = Y0 + (j + 0.5) * S, l1 = ((by - cy) * (px - cx) + (cx - bx) * (py - cy)) / det, l2 = ((cy - ay) * (px - cx) + (ax - cx) * (py - cy)) / det, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue; const z = l1 * az + l2 * bz + l3 * cz, k = j * NX + i; if (z > tab[k]) tab[k] = z;
    }
  }
  for (let pass = 0; pass < 4; pass++) { const nt = tab.slice(); for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) if (tab[j * NX + i] === -9) { let m = -9; for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const ii = i + di, jj = j + dj; if (ii >= 0 && jj >= 0 && ii < NX && jj < NY) m = Math.max(m, tab[jj * NX + ii]); } nt[j * NX + i] = m; } tab.set(nt); }
  const at = (i, j) => tab[clamp(j, 0, NY - 1) * NX + clamp(i, 0, NX - 1)];
  const fn = (x, y) => { const fi = (x - X0) / S - 0.5, fj = (y - Y0) / S - 0.5, i = Math.floor(fi), j = Math.floor(fj), a = fi - i, b = fj - j; return lerp(lerp(at(i, j), at(i + 1, j), a), lerp(at(i, j + 1), at(i + 1, j + 1), a), b); };
  EYE_FACE = { key: HEAD_QKEY, fn }; return fn;
}
// Where the eye sits, how wide it opens, and the eyeball's size and depth, for the Head sliders q and an eye style.
function eyeRig(q, it) {
  // the socket as the head sculpts it (the same formula), deepest where the eye goes
  const W = (x, y) => { const ae = Math.abs(x) / q.hEyeD, brow = 0.2 - 0.45 * Math.pow(ae - 0.24, 2); return eySm(0.03, 0.2, ae) * (1 - eySm(0.26, 0.7, ae)) * Math.pow(Math.sin(PI * Math.pow(clamp((brow - y) / 0.66, 0, 1), 0.62)), 2); };
  let ex = 0.25, ey = 0, best = -1; for (let x = 0.12; x <= 0.45; x += 0.005) for (let y = -0.2; y <= 0.2; y += 0.005) { const w = W(x, y); if (w > best + 1e-9) { best = w; ex = x; ey = y; } }
  const face = eyeFace(), open = !it.closed;
  const r = { ex, ey, face, a: it.a || 0.112, hu: open ? it.hu || 0.048 : 0.002, hl: open ? it.hl || 0.032 : 0.002, Tl: 0.011, eyes: it !== EYES.none };
  // The eye: the front of an ellipsoid, wider than it is tall, shallow from front to back and falling away faster below than
  // above, so it shows round in the opening but does not stand out of the cheek under it. It looks straight ahead.
  // Its front is a little proud of the (shallower, see EYE_SOCKET) socket; where the socket rises more steeply than the eye
  // falls away (by the nose) the face may cover the eye's corner, not the middle of it.
  // It is sheared to the face's slope across the opening (a plane fitted to the face round it: z = z0 + gs s + gt t).
  let n = 0, Ss = 0, St = 0, Sz = 0, Sss = 0, Stt = 0, Sst = 0, Ssz = 0, Stz = 0;
  for (let i = 0; i < 64; i++) { const [s, t] = eyB(r, TAU * i / 64), z = face(ex + s, ey + t); n++; Ss += s; St += t; Sz += z; Sss += s * s; Stt += t * t; Sst += s * t; Ssz += s * z; Stz += t * z; }
  { const ms = Ss / n, mt = St / n, mz = Sz / n, a = Sss / n - ms * ms, b = Sst / n - ms * mt, c = Stt / n - mt * mt, d = Ssz / n - ms * mz, e = Stz / n - mt * mz, det = a * c - b * b || 1e-9;
    r.gs = (d * c - e * b) / det; r.gt = (a * e - b * d) / det; }
  Object.assign(r, EYE_SHAPE); r.zc = face(ex, ey) + 0.008 - eyZ(Object.assign(r, { zc: 0 }), 0, 0);
  for (let i = 0; i < 64; i++) for (const k of [0, 0.4, 0.8]) { const [s, t] = eyB(r, TAU * i / 64), ps = s * k * 0.8, pt = t * k; r.zc = Math.max(r.zc, face(ex + ps, ey + pt) + 0.004 - (eyZ(r, ps, pt) - r.zc)); }
  return r;
}
// the opening: a point of its outline at angle th (0 the outer corner, PI the inner one, the upper lid between), as (s, t)
function eyB(r, th) {
  const cs = Math.cos(th), sn = Math.sin(th), a = cs > 0 ? r.a * 1.05 : r.a, tc = lerp(-0.004, 0.006, (cs + 1) / 2);
  return [a * cs, sn >= 0 ? tc + r.hu * Math.pow(sn, 1.5) * (1 - 0.18 * cs) : tc - r.hl * Math.pow(-sn, 1.5) * (1 + 0.15 * cs)];
}
// how far the lids and the painted layer reach out from the opening: to the brow above, the cheek below
const eyO = th => { const cs = Math.cos(th), sn = Math.sin(th), p = v => Math.sign(v) * Math.pow(Math.abs(v), 0.4); return [p(cs) * (cs > 0 ? 0.32 : 0.17), p(sn) * (sn > 0 ? 0.23 : 0.14)]; };   // a rounded box, so a shadow up to the brow is not cut off at its corners
const EYE_SHAPE = { Rx: 0.13, RyU: 0.105, RyL: 0.082, Rz: 0.068, ct: 0.004 };
// the eye's height at (s, t) above its back (zc): 0 at its outline, then falling steeply away
function eyH(r, s, t) {
  const v = t - r.ct, p = Math.hypot(s / r.Rx, v / (v > 0 ? r.RyU : r.RyL));
  return p < 1 ? r.Rz * Math.sqrt(1 - p * p) : -(p - 1) * r.Rz * 3;
}
// the eye's surface (z) at (s, t)
const eyZ = (r, s, t) => r.zc + r.gs * s + r.gt * t + eyH(r, s, t);
// The lids' surface at (s, t), dr from the opening: on the eye at the opening, rolled over to a lid's thickness above it
// (the lower lid thinner, and lying closer to the eye as it goes out), and past that never under the eye, so wherever the
// eye stands out of the face the lid covers it and meets the face in a crease; elsewhere it passes under the face.
function eyLidZ(r, sx, s, t, dr, v) {
  const lower = t < lerp(-0.004, 0.006, clamp(s / (2 * r.a) + 0.5, 0, 1)) - 0.004, k = Math.min(dr / 0.007, 1);
  const T = (r.Tl + 0.002) * Math.sqrt(1 - (1 - k) * (1 - k)) - 0.002 - (lower ? 0.5 : 0.08) * Math.max(0, dr - 0.004), e = eyZ(r, s, t);
  const z = dr < 0.004 ? e + T : e + eySmax(T, 0.0022, 0.003);
  return Math.max(z, r.face(sx * (r.ex + s), r.ey + t) - 0.003 - 0.004 * v);
}
// The eye's own surface: a grid over the ellipse, in head space; eyeP is where each point would be on a unit ball looking
// straight ahead, measured flat across the face, so the iris drawn on it stays round.
function eyeGeo(r, sx) {
  const NU = 96, NV = 28, W = NU + 1, pos = new Float32Array(W * (NV + 1) * 3), ep = new Float32Array(W * (NV + 1) * 3), idx = [];
  for (let j = 0; j <= NV; j++) { const p = 1.02 * Math.sin(PI / 2 * j / NV);
    for (let i = 0; i <= NU; i++) { const th = TAU * (i % NU) / NU, c = Math.cos(th), sn = Math.sin(th), s = r.Rx * p * c, t = r.ct + (sn > 0 ? r.RyU : r.RyL) * p * sn, k = j * W + i;
      pos[3 * k] = sx * (r.ex + s); pos[3 * k + 1] = r.ey + t; pos[3 * k + 2] = eyZ(r, s, t);
      const qx = s / 0.118, qy = (t - r.ct) / 0.118; ep[3 * k] = qx; ep[3 * k + 1] = qy; ep[3 * k + 2] = Math.sqrt(Math.max(0, 1 - qx * qx - qy * qy)); } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('eyeP', new THREE.BufferAttribute(ep, 3)); g.setIndex(idx); g.computeVertexNormals();
  return eyFace(g);
}
// A grid round one eye (sx = 1 or -1 for the side) from the opening outwards: fn(s, t, dr, v) gives z; returns the geometry,
// with the (s, t) of each point as an attribute for the shaders.
function eyeGrid(r, sx, fn, NU = 128, NV = 44, inner) {
  const W = NU + 1, pos = new Float32Array(W * (NV + 1) * 3), st = new Float32Array(W * (NV + 1) * 2), idx = [];
  for (let j = 0; j <= NV; j++) { const v = j / NV, w = Math.pow(v, 1.6);
    for (let i = 0; i <= NU; i++) { const th = TAU * (i % NU) / NU, B = inner ? inner(th) : eyB(r, th), O = eyO(th), s = lerp(B[0], O[0], w), t = lerp(B[1], O[1], w), k = j * W + i;
      pos[3 * k] = sx * (r.ex + s); pos[3 * k + 1] = r.ey + t; pos[3 * k + 2] = fn(s, t, Math.hypot(s - B[0], t - B[1]), v); st[2 * k] = s; st[2 * k + 1] = t; } }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('eyp', new THREE.BufferAttribute(st, 2)); g.setIndex(idx); g.computeVertexNormals();
  return eyFace(g);
}
// a grid's triangles are turned to face forward, whichever side of the face it is on
function eyFace(g) { const N = g.attributes.normal; let z = 0; for (let k = 0; k < N.count; k++) z += N.getZ(k); if (z < 0) { const I = g.index.array; for (let k = 0; k < I.length; k += 3) { const t = I[k + 1]; I[k + 1] = I[k + 2]; I[k + 2] = t; } g.index.needsUpdate = true; g.computeVertexNormals(); } return g; }
// -------- the eyeball
const EYE_GLSL = `
uniform vec3 eyIris; uniform vec4 eyK;   // iris radius (as the sine of its angle), pupil share, kind (0 natural, 1 painted, 2 slit, 3 chrome, 4 black), -
varying vec3 vEyeP;
float eyHash(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
`;
const EYE_COLOUR = `
  {
    vec3 n = normalize(vEyeP); float rI = length(n.xy) / eyK.x, ph = atan(n.y, n.x), aa = fwidth(rI) + 1e-4;
    vec3 sclera = mix(vec3(0.93, 0.9, 0.87), vec3(0.78, 0.68, 0.64), smoothstep(0.45, 0.95, length(n.xy)));   // white, a little pink and shaded towards the corners
    vec3 col = sclera;
    if (eyK.z < 2.5 && n.z > 0.0) {
      float fib = 0.78 + 0.22 * sin(ph * 37.0 + 5.0 * sin(ph * 7.0)) * sin(rI * 9.0 + ph * 3.0), coll = exp(-pow((rI - 0.42) / 0.12, 2.0));
      vec3 iris = eyIris * (eyK.z > 0.5 && eyK.z < 1.5 ? 1.0 : fib * (1.0 + 0.35 * coll)) * mix(1.0, 0.35, smoothstep(0.8, 1.0, rI));   // fibres, a paler ring near the pupil, a dark rim
      col = mix(iris, col, smoothstep(1.0 - aa, 1.0 + aa, rI));
      float pu = eyK.z > 1.5 ? max(abs(n.x) / (eyK.x * 0.11 * (1.0 - pow(n.y / eyK.x, 2.0)) + 1e-4), abs(n.y) / (eyK.x * 0.92)) : rI / eyK.y;   // a round pupil, or a cat's slit
      col = mix(vec3(0.015), col, smoothstep(1.0 - 2.0 * aa, 1.0 + 2.0 * aa, pu));
      if (eyK.z > 0.5 && eyK.z < 1.5) { float hl = length(n.xy - vec2(-0.3, 0.38) * eyK.x) / (0.16 * eyK.x); col = mix(vec3(1.0), col, smoothstep(0.85, 1.05, hl)); }   // the painted catchlight
    }
    if (eyK.z > 2.5) col = eyK.z > 3.5 ? vec3(0.01) : vec3(0.85, 0.87, 0.9);
    diffuseColor.rgb = col;
  }
`;
const _eyeMats = {};
function eyeMat(id) {
  if (_eyeMats[id]) return _eyeMats[id];
  const it = EYES[id], kind = it.painted ? 1 : it.slit ? 2 : it.metal ? 3 : it.black ? 4 : 0;
  const u = { eyIris: { value: new THREE.Color(it.iris || '#000000') }, eyK: { value: new THREE.Vector4((it.irisR || 0.052) / 0.118, it.pupil || 0.36, kind, 0) } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: kind === 1 ? 0.75 : kind === 3 ? 0.08 : 0.3, metalness: kind === 3 ? 1 : 0, clearcoat: kind === 1 ? 0 : 1, clearcoatRoughness: 0.03, envMap: metalEnv(), envMapIntensity: kind === 3 ? 1.6 : kind === 1 ? 0.2 : 0.8 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec3 eyeP; varying vec3 vEyeP;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEyeP = eyeP;');
    sh.fragmentShader = EYE_GLSL + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + EYE_COLOUR); };
  m.customProgramCacheKey = () => 'eyeball';
  return (_eyeMats[id] = m);
}
// -------- lashes: a fringe of strands along the lid's edge, each strand its own length, curling up (or down, below)
const LASH_GLSL = `varying vec2 vLash; float lsH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }\n`;
let LASH_MAT = null;
function lashMat() {
  if (LASH_MAT) return LASH_MAT;
  const m = new THREE.MeshStandardMaterial({ color: '#120e10', roughness: 0.45, side: THREE.DoubleSide, alphaTest: 0.45 }); m.userData.shared = true;
  m.onBeforeCompile = sh => {
    sh.vertexShader = 'attribute vec2 lash;\nvarying vec2 vLash;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vLash = lash;');
    sh.fragmentShader = LASH_GLSL + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  { float n = vLash.x * 120.0, c = floor(n), f = fract(n) - 0.5 - 0.5 * (lsH(c + 1.0) - 0.5), len = 0.45 + 0.55 * lsH(c * 3.7 + 2.0), w = vLash.y / len;
    float wd = 0.13 * (1.0 - 0.8 * w), a = (1.0 - smoothstep(wd - 0.05, wd + 0.05, abs(f))) * step(w, 1.0);
    diffuseColor.a *= a; }`); };
  m.customProgramCacheKey = () => 'lash';
  return (LASH_MAT = m);
}
function lashGeo(r, sx, upper, L, dens = 1) {
  const NU = 56, NW = 8, W = NU + 1, pos = new Float32Array(W * (NW + 1) * 3), uv = new Float32Array(W * (NW + 1) * 2), idx = [];
  for (let i = 0; i <= NU; i++) {
    const u = i / NU, th = upper ? lerp(0.04, PI - 0.3, u) : lerp(-0.08, -PI + 0.5, u), B = eyB(r, th), rl = Math.hypot(B[0], B[1]) || 1, rad = [B[0] / rl, B[1] / rl];
    const s0 = B[0] + rad[0] * 0.003, t0 = B[1] + rad[1] * 0.003, z0 = eyLidZ(r, sx, s0, t0, 0.003, 0.02);
    const lk = L * (upper ? (0.45 + 0.55 * eySm(1, 0.15, u)) * (1 - 0.45 * eySm(0.6, 1, u)) * (0.45 + 0.55 * eySm(0, 0.14, u)) : 0.5 + 0.5 * eySm(1, 0.3, u) * eySm(0, 0.2, u));   // longest towards the outer corner
    const dir = upper ? [rad[0] * 0.55, rad[1] * 0.3 + 0.2, 0.78] : [rad[0] * 0.4, rad[1] * 0.4 - 0.25, 0.75], curl = upper ? [rad[0] * 0.25, 0.95, -0.45] : [rad[0] * 0.2, -0.35, 0.1];
    for (let k = 0; k <= NW; k++) { const w = k / NW, q = 3 * (k * W + i);
      pos[q] = sx * (r.ex + s0 + lk * (w * dir[0] + w * w * curl[0])); pos[q + 1] = r.ey + t0 + lk * (w * dir[1] + w * w * curl[1]); pos[q + 2] = z0 + lk * (w * dir[2] + w * w * curl[2]);
      uv[2 * (k * W + i)] = u * (L / 0.06) * (upper ? dens : 0.7); uv[2 * (k * W + i) + 1] = w; }
  }
  for (let k = 0; k < NW; k++) for (let i = 0; i < NU; i++) { const a = k * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('lash', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// -------- eyeshadow and eyeliner: one painted layer
const EM_GLSL = `
uniform vec4 emAp;                     // the opening: half-width, top, bottom
uniform vec3 esC1, esC2; uniform vec4 esA, esB;   // shadow: height, wing, under, soft | on, shimmer, metal, roughness
uniform vec3 elC; uniform vec4 elA, elB, elF;      // liner: inner width, outer width, wing length, wing rise | lower width, soft, crease line height, on | roughness, metal, cut crease
varying vec2 vEyp;
float emH2(vec2 c) { vec3 p = fract(vec3(c.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float emH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float emTc(float cs) { return mix(-0.004, 0.006, 0.5 * (cs + 1.0)); }
float emUp(float s) { float a = s > 0.0 ? emAp.x * 1.05 : emAp.x, cs = clamp(s / a, -1.0, 1.0), sn = sqrt(1.0 - cs * cs); return emTc(cs) + emAp.y * pow(sn, 1.5) * (1.0 - 0.18 * cs); }
float emLo(float s) { float a = s > 0.0 ? emAp.x * 1.05 : emAp.x, cs = clamp(s / a, -1.0, 1.0), sn = sqrt(1.0 - cs * cs); return emTc(cs) - emAp.z * pow(sn, 1.5) * (1.0 + 0.15 * cs); }
float emTri(vec2 p, vec2 p0, vec2 p1, vec2 p2) {
  vec2 e0 = p1 - p0, e1 = p2 - p1, e2 = p0 - p2, v0 = p - p0, v1 = p - p1, v2 = p - p2;
  vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0), q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0), q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
  float s = sign(e0.x * e2.y - e0.y * e2.x);
  vec2 d = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
  return -sqrt(d.x) * sign(d.y);
}
`;
const EM_COLOUR = `
  float emFl = 0.0, emL = 0.0, emS = 0.0;
  {
    float s = vEyp.x, t = vEyp.y, aa = max(fwidth(t), 1e-5), aI = emAp.x, aO = emAp.x * 1.05, tcO = emTc(1.0);
    float up = emUp(s), lo = emLo(s), du = t - up - (s > aO ? (s - aO) * 0.4 : 0.0), dl = lo - t, spanU = (s + aI * 1.15) / (aO * 1.15 + aI * 1.15 + esA.y * 0.09), span = clamp(spanU, 0.0, 1.0);
    vec3 col = esC1;
    if (esB.x > 0.5) {
      // one shape: from the inner corner it rises to its height over the outer third of the lid, then sweeps up and out
      // to a point (the wing); beyond the outer corner its lower edge rises too, to meet the top at the point
      float sIn = -aI * 1.1, sPk = aO * 0.5, sTip = aO + 0.025 + esA.y * 0.09, wl = (s - sPk) / (sTip - sPk);
      float hcap = s < sPk ? esA.x * pow(sin(1.5708 * clamp((s - sIn) / (sPk - sIn), 0.0, 1.0)), 0.7) : esA.x * (1.0 - pow(clamp(wl, 0.0, 1.0), 1.6)) + esA.y * 0.06 * clamp(wl, 0.0, 1.0);
      float floorT = s > aO ? (s - aO) * 0.6 : 0.0;
      float top = smoothstep(hcap + esA.w * 0.5 + aa, hcap - esA.w - aa, du + floorT * 0.0);
      float sh = smoothstep(floorT - 0.007, floorT - 0.002, du + (s > aO ? (s - aO) * 0.4 : 0.0)) * top * smoothstep(sIn, sIn + 0.025, s) * (1.0 - smoothstep(sTip - 0.01, sTip, s));
      float shU = esA.z * smoothstep(-0.006, -0.002, dl) * (1.0 - smoothstep(0.005, 0.014 + 0.6 * esA.w, dl)) * smoothstep(-0.5 * aI, 0.5 * aO, s) * (1.0 - smoothstep(aO, aO + 0.03, s));
      emS = max(sh, shU);
      float k = max(smoothstep(0.25, 1.0, du / max(hcap, 1e-3)), smoothstep(0.62, 0.95, span));   // the second colour in the crease and the outer corner
      if (elF.z > 0.5) k = smoothstep(0.62 - aa / max(hcap, 1e-3), 0.62 + aa / max(hcap, 1e-3), du / max(hcap, 1e-3));   // a cut crease: a sharp line between the two
      col = mix(esC1, esC2, k);
      vec2 g = vec2(s, t) / 0.0024, c = floor(g); float r = emH2(c + 77.0), d = length(fract(g) - 0.5 - 0.4 * (vec2(emH(r * 371.0), emH(r * 563.0)) - 0.5));
      emFl = r < esB.y ? 1.0 - smoothstep(0.24, 0.3, d) : 0.0; col = mix(col, mix(col, vec3(1.0), 0.55) * (0.7 + 0.5 * emH(r * 917.0)), emFl);
    }
    if (elB.w > 0.5) {
      float w = mix(elA.x, elA.y, smoothstep(-aI, aO, s)), sf = elB.y;
      float band = smoothstep(-0.0045, -0.0025, du) * (1.0 - smoothstep(w - sf - aa, w + sf + aa, du)) * smoothstep(-aI - 0.002, -aI + 0.012, s) * (1.0 - smoothstep(aO - 0.004 + sf, aO + 0.003 + sf, s));
      float wing = 0.0; if (elA.z > 0.0) { vec2 A = vec2(aO * 0.45, emUp(aO * 0.45) + mix(elA.x, elA.y, 0.7)), T = vec2(aO + elA.z, tcO + elA.w), C = vec2(aO, tcO - 0.003); wing = 1.0 - smoothstep(-aa - sf, aa + sf, emTri(vec2(s, t), A, T, C)); }
      float low = elB.x > 0.0 ? smoothstep(-0.0045, -0.0025, dl) * (1.0 - smoothstep(elB.x * mix(0.3, 1.0, smoothstep(-aI, aO, s)) - sf - aa, elB.x * mix(0.3, 1.0, smoothstep(-aI, aO, s)) + sf + aa, dl)) * smoothstep(-aI, -aI + 0.02, s) * (1.0 - smoothstep(aO - 0.003, aO + 0.004 + sf, s)) : 0.0;
      float fl = 0.0; if (elB.z > 0.0) { float sp = clamp((s + aI) / (aI + aO), 0.0, 1.0), lineT = up + elB.z * sqrt(clamp(1.0 - pow(2.0 * sp - 1.0, 2.0), 0.0, 1.0)); fl = (1.0 - smoothstep(0.0016, 0.0016 + aa, abs(t - lineT))) * smoothstep(0.04, 0.14, sp) * (1.0 - smoothstep(0.86, 0.97, sp)); }
      emL = max(max(band, wing), max(low, fl));
    }
    diffuseColor.rgb = mix(col, elC, emL); diffuseColor.a *= max(emL, emS);
  }
`;
let EM_MAT = null;
function emMat() {
  if (EM_MAT) return EM_MAT;
  const V = () => new THREE.Vector4(), C = () => new THREE.Color();
  const u = { emAp: { value: V() }, esC1: { value: C() }, esC2: { value: C() }, esA: { value: V() }, esB: { value: V() }, elC: { value: C() }, elA: { value: V() }, elB: { value: V() }, elF: { value: V() } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.6, envMap: metalEnv(), envMapIntensity: 0.8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec2 eyp;\nvarying vec2 vEyp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEyp = eyp;');
    sh.fragmentShader = EM_GLSL + sh.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + EM_COLOUR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  roughnessFactor = emFl > 0.5 ? 0.15 : mix(esB.w, elF.x, emL);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  metalnessFactor = emFl > 0.5 ? 0.85 : mix(esB.z, elF.y, emL);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
  if (emFl > 0.5) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(vEyp), s1 = dFdy(vEyp); vec3 q1p = cross(q1, normal), q0p = cross(normal, q0), T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y; float det = max(dot(T, T), dot(B, B)), sc = det == 0.0 ? 0.0 : inversesqrt(det);
    vec2 cc = floor(vEyp / 0.0024); float r = emH2(cc + 77.0); normal = normalize(T * sc * (emH(r * 1301.0) - 0.5) * 1.6 + B * sc * (emH(r * 2903.0) - 0.5) * 1.6 + normal); }`);
  };
  m.customProgramCacheKey = () => 'eyemakeup';
  return (EM_MAT = m);
}
// the painted layer's settings from the chosen eyeshadow and eyeliner and their colours (nothing is rebuilt)
function eyeMakeupApply(r) {
  const u = emMat().userData.u, sh = EYESHADOWS[S.shadow] || EYESHADOWS.none, ln = EYELINERS[S.liner] || EYELINERS.none;
  if (r) u.emAp.value.set(r.a, r.hu, r.hl, 0);
  u.esC1.value.set(S.shadowC || sh.c || '#000000'); u.esC2.value.set(sh.c2 || '#000000');
  u.esA.value.set(sh.h || 0, sh.wing || 0, sh.under || 0, sh.soft || 0.008); u.esB.value.set(sh.c ? 1 : 0, sh.shimmer || 0, sh.metal || 0, sh.rough ?? 0.6);
  u.elC.value.set(S.linerC || ln.c || '#000000'); u.elA.value.set(ln.w0 || 0, ln.w1 || 0, ln.wing || 0, ln.rise || 0); u.elB.value.set(ln.low || 0, ln.soft || 0, ln.float || 0, ln.c ? 1 : 0); u.elF.value.set(ln.rough ?? 0.4, ln.metal || 0, sh.cut ? 1 : 0, 0);
}
// -------- eyebrows: painted on the brow as strokes of hair, or solid
const EB_GLSL = `
uniform vec3 ebC; uniform vec4 ebA, ebB, ebD;   // inner end, tail, inner height, arch | inner width, tail width, hairiness, soft | peak, drop, brushed up, -
varying vec2 vEyp;
float ebH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float ebT(float s) { float u = (s - ebA.x) / (ebA.y - ebA.x), p = ebD.x, x = clamp((u - p) / (1.0 - p), 0.0, 1.0);
  return ebA.z + ebA.w * (u < p ? sin(1.5708 * clamp(u / p, 0.0, 1.0)) : 1.0 - pow(x, 1.5)) - ebD.y * pow(x, 1.5); }
`;
const EB_COLOUR = `
  {
    float s = vEyp.x, t = vEyp.y, aa = max(fwidth(t), 1e-5), u = (s - ebA.x) / (ebA.y - ebA.x);
    float tb = ebT(s), sl = (ebT(s + 0.003) - ebT(s - 0.003)) / 0.006, wd = mix(ebB.x, ebB.y, smoothstep(0.1, 1.0, u)) * (0.6 + 0.4 * smoothstep(-0.04, 0.08, u));
    float dv = (t - tb) / sqrt(1.0 + sl * sl), sf = ebB.w;
    float m = (1.0 - smoothstep(wd * 0.5 - sf - aa, wd * 0.5 + sf + aa, abs(dv))) * smoothstep(-0.03, 0.04, u) * (1.0 - smoothstep(0.94, 1.01, u));
    // the hairs: from the inner end they stand up, then lie along the brow towards the tail
    float ang = mix(1.25, atan(sl) + 0.28 + 0.5 * ebD.z, smoothstep(0.0, 0.28, u)) + ebD.z * 0.5 * smoothstep(0.2, 0.9, u);
    vec2 dir = vec2(cos(ang), sin(ang)); float al = dot(vec2(s, t), dir), ac = dot(vec2(s, t), vec2(-dir.y, dir.x)), sp = 0.0032;
    float row = floor(ac / sp), f = fract(ac / sp) - 0.5 - 0.35 * (ebH(row + 5.0) - 0.5), g = fract(al / 0.03 + ebH(row * 7.1));
    float hair = exp(-pow(f / 0.2, 2.0)) * smoothstep(0.0, 0.1, g) * (1.0 - smoothstep(0.5 + 0.35 * ebH(row * 3.3), 0.92, g));
    hair = mix(hair, 0.42, smoothstep(0.3, 0.9, fwidth(ac) / sp));   // too fine to draw at this distance: an even tone instead
    float edge = smoothstep(0.0, 0.6, m);
    float a = m * mix(1.0, 0.18 + 0.95 * hair * (0.6 + 0.4 * edge), ebB.z);
    diffuseColor.rgb = ebC * mix(1.0, 0.8 + 0.4 * hair, ebB.z); diffuseColor.a *= clamp(a, 0.0, 1.0);
  }
`;
let EB_MAT = null;
function ebMat() {
  if (EB_MAT) return EB_MAT;
  const u = { ebC: { value: new THREE.Color() }, ebA: { value: new THREE.Vector4() }, ebB: { value: new THREE.Vector4() }, ebD: { value: new THREE.Vector4() } };
  const m = new THREE.MeshStandardMaterial({ roughness: 0.75, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec2 eyp;\nvarying vec2 vEyp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vEyp = eyp;');
    sh.fragmentShader = EB_GLSL + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + EB_COLOUR); };
  m.customProgramCacheKey = () => 'eyebrows';
  return (EB_MAT = m);
}
function browApply() {
  const it = EYEBROWS[S.brows]; if (!it || !it.c) return; const u = ebMat().userData.u;
  u.ebC.value.set(S.browC || it.c); u.ebA.value.set(it.s0, it.s1, it.t0, it.arch); u.ebB.value.set(it.w0, it.w1, it.hair, it.soft); u.ebD.value.set(it.peak, it.drop, it.up || 0, 0);
}
function eyeApply() { const it = EYES[S.eyes]; if (it && it.iris) eyeMat(S.eyes).userData.u.eyIris.value.set(S.eyeC || it.iris); }
// Everything round the eyes, for the head as the Head sliders leave it: o = { hr, hy, hq }. Placed and scaled as the head is.
function buildEyes(o) {
  if (!HEAD_BASE || !HEAD_GEO) return null;
  const it = EYES[S.eyes] || EYES.none, br = EYEBROWS[S.brows] || EYEBROWS.none, sh = EYESHADOWS[S.shadow] || EYESHADOWS.none, ln = EYELINERS[S.liner] || EYELINERS.none;
  if (it === EYES.none && !br.c && !sh.c && !ln.c) return null;
  const r = eyeRig(o.hq, it), G = new THREE.Group(); G.position.set(0, o.hy, 0.5); G.scale.setScalar(o.hr);
  const lashL = r.eyes ? Math.max(it.lash || 0, ln.lash && it.lash !== 0 && !it.metal ? ln.lash : 0) : 0;
  for (const sx of [1, -1]) {
    const f = (s, t) => r.face(sx * (r.ex + s), r.ey + t);
    if (r.eyes) {
      // the eyeball, then the lids round it; shut eyes show no eyeball, only the line where the lids meet
      if (!it.closed) G.add(new THREE.Mesh(eyeGeo(r, sx), eyeMat(S.eyes)));
      G.add(new THREE.Mesh(eyeGrid(r, sx, (s, t, dr, v) => eyLidZ(r, sx, s, t, dr, v)), skin));
      if (lashL > 0) G.add(new THREE.Mesh(lashGeo(r, sx, true, lashL * (it.closed ? 0.8 : 1), it.dens || 1), lashMat()));
      if (it.strip) { const pts = []; for (let i = 0; i <= 40; i++) { const th = lerp(0.1, PI - 0.36, i / 40), B = eyB(r, th), rl = Math.hypot(B[0], B[1]) || 1, s0 = B[0] * (1 + 0.003 / rl), t0 = B[1] * (1 + 0.003 / rl); pts.push([sx * (r.ex + s0), r.ey + t0, eyLidZ(r, sx, s0, t0, 0.003, 0.02) + 0.002]); } G.add(new THREE.Mesh(hwCord(pts, 0.0045), new THREE.MeshStandardMaterial({ color: '#120e10', roughness: 0.5 }))); }   // the false lashes' band, along the lid
      if (it.lowLash && !it.closed) G.add(new THREE.Mesh(lashGeo(r, sx, false, it.lowLash), lashMat()));
    }
    if (sh.c || ln.c) { const m = new THREE.Mesh(eyeGrid(r, sx, (s, t, dr, v) => (r.eyes ? Math.max(f(s, t), eyLidZ(r, sx, s, t, dr, v)) : f(s, t)) + 0.0018), emMat()); m.renderOrder = 1; G.add(m); }
    if (br.c) {   // the brows: a grid over the brow, on the face
      const NX = 90, NY = 40, Wd = NX + 1, pos = new Float32Array(Wd * (NY + 1) * 3), st = new Float32Array(Wd * (NY + 1) * 2), idx = [];
      for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const s = lerp(br.s0 - 0.04, br.s1 + 0.03, i / NX), t = lerp(br.t0 - 0.07, br.t0 + br.arch + 0.08, j / NY), k = j * Wd + i;
        pos[3 * k] = sx * (r.ex + s); pos[3 * k + 1] = r.ey + t; pos[3 * k + 2] = f(s, t) + 0.0022; st[2 * k] = s; st[2 * k + 1] = t; }
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * Wd + i, b = a + 1, c = a + Wd, d = c + 1; idx.push(a, b, d, a, d, c); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('eyp', new THREE.BufferAttribute(st, 2)); g.setIndex(idx); g.computeVertexNormals(); eyFace(g);
      const m = new THREE.Mesh(g, ebMat()); m.renderOrder = 2; G.add(m);
    }
  }
  eyeApply(); browApply(); eyeMakeupApply(r);
  return G;
}
