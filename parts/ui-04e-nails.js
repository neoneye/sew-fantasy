// -------- nails
// The mannequin's fingertips are plain. Nails put a nail on each finger and the thumb: a thin shell lying on the back of the
// last bone, from a rounded cuticle to just past the fingertip, then on as a free edge of the chosen length, curving down a
// little as a nail does. Its outline at the free end is the chosen shape. Each nail is worked out in the hand's own frame
// (the one handPlace puts the hand in: wrist at the origin, fingers along +y, the palm towards +x, the thumb towards +z, in
// cm of a hand 19.15 cm long) from the same table of fingers the hand is drawn from, so it sits on the finger however the
// pose curls it. The polish is drawn by a shader from each point's place on the nail: s, cm from the cuticle, and w, cm
// across from the middle.

// Polish. c: the colour (the Colour row changes it), c2 a second colour (the French tip, the ombré's end, the cat-eye's
// streak, the glitter); kind: 1 the nail's own colour (no polish), 2 a French tip, 3 an ombré to c2 at the tip, 4 a
// cat-eye streak; sheer: how much of the nail's own colour shows through; glitter: the share of flakes; rough, metal, coat
// (a clear coat over it), irid (an oil-film shimmer), env (how strongly it mirrors the room).
const NAILS = {
  none: { name: 'None: plain fingertips' },
  bare: { name: 'Bare nails, buffed', kind: 1, rough: 0.38, coat: 0.3 },
  clear: { name: 'Clear gloss', kind: 1, rough: 0.3, coat: 1 },
  red: { name: 'Classic red gloss', c: '#a8101c', rough: 0.3, coat: 1 },
  nude: { name: 'Sheer nude pink', c: '#e6aaa2', sheer: 0.4, rough: 0.3, coat: 1 },
  french: { name: 'French manicure', c: '#efc7c0', c2: '#fbf8f1', kind: 2, sheer: 0.35, rough: 0.3, coat: 1 },
  ombre: { name: 'Nude to white ombré', c: '#e4b9ab', c2: '#fbf8f2', kind: 3, rough: 0.3, coat: 1 },
  black: { name: 'Black matte', c: '#141215', rough: 0.78 },
  chrome: { name: 'Silver chrome', c: '#dfe3ea', metal: 1, rough: 0.17, env: 1.5 },
  glitter: { name: 'Gold glitter', c: '#8a6420', c2: '#ffd978', glitter: 0.55, metal: 0.4, rough: 0.35, coat: 1 },
  holo: { name: 'Holographic silver', c: '#c9ced8', metal: 0.85, rough: 0.24, irid: 1, env: 1.3 },
  cateye: { name: 'Burgundy cat-eye', c: '#45081a', c2: '#ff8fb2', kind: 4, rough: 0.3, coat: 1 },
};
// The shape of the free end. Its outline narrows over a stretch of Z half-widths of the nail (and L of the free edge's own
// length) as (1 - x^p)^q, x from 0 to 1 along that stretch; coffin: narrowing in straight to a flat end half as wide.
const NAIL_SHAPES = {
  round: { name: 'Round', Z: 1, p: 2, q: 0.5 },
  square: { name: 'Square', Z: 0.3, p: 8, q: 0.125 },
  squoval: { name: 'Squoval', Z: 0.75, p: 4, q: 0.25 },
  oval: { name: 'Oval', Z: 1.4, p: 2, q: 0.5, L: 0.3 },
  almond: { name: 'Almond', Z: 1.6, p: 1.7, q: 0.75, L: 0.75 },
  stiletto: { name: 'Stiletto', Z: 1.8, p: 1.1, q: 1, L: 0.95 },
  coffin: { name: 'Coffin', Z: 1.2, coffin: true, L: 0.85 },
};
const NAIL_LEN = { min: 0, max: 30, def: 3 };   // the free edge of the middle finger's nail, in mm (the others in proportion)

const NAIL_GLSL = `
uniform vec3 nlC, nlC2, nlSkin;
uniform vec4 nlK;   // kind, sheer, glitter share, -
varying vec4 vNl;   // s (cm from the cuticle), w (cm across), where the free edge starts, where the nail ends
float nlH(float n) { n = fract(n * 0.1031); n *= n + 33.33; n *= n + n; return fract(n); }
float nlH2(vec2 c) { vec3 p = fract(vec3(c.xyx) * 0.1031); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float nlFl = 0.0, nlFr = 0.0;
`;
const NAIL_COLOUR = `
  {
    float s = vNl.x, w = vNl.y, sB = vNl.z, S = vNl.w, kind = nlK.x;
    // the nail's own colour: a little pinker and paler than the skin, a pale half-moon at the base, the free edge whiter
    vec3 own = mix(nlSkin, vec3(0.8, 0.52, 0.5), 0.18);
    own = mix(own, vec3(0.93, 0.9, 0.88), 0.3 * (1.0 - smoothstep(0.17, 0.25, s + 0.9 * w * w)));
    own = mix(own, vec3(0.95, 0.94, 0.9), 0.9 * smoothstep(-0.03, 0.03, s - sB + 0.08 - 0.45 * w * w));
    vec3 col = nlC;
    if (kind > 0.5 && kind < 1.5) col = own;
    if (kind > 1.5 && kind < 2.5) col = mix(nlC, nlC2, smoothstep(-0.012, 0.012, s - (sB - 0.14 + 0.7 * w * w)));   // the white tip, its line curving up at the sides
    if (kind > 2.5 && kind < 3.5) col = mix(nlC, nlC2, smoothstep(0.3 * S, 0.95 * S, s));
    if (kind > 3.5) { float d = s - 0.5 * S - 0.45 * w; col = mix(nlC, nlC2, 0.7 * exp(-d * d / 0.012)); col *= 0.85 + 0.3 * nlH2(floor(vec2(s, w) / 0.012)); }   // a soft bright band slanting across, finely speckled
    col = mix(col, own, nlK.y * (kind > 1.5 && kind < 2.5 ? 1.0 - smoothstep(-0.012, 0.012, s - (sB - 0.14 + 0.7 * w * w)) : 1.0));
    if (nlK.z > 0.0) {   // glitter: round flakes, each at its own place in its cell, some brighter than others
      vec2 g = vec2(s, w) / 0.045, c = floor(g), o = vec2(nlH2(c + 7.0), nlH2(c + 31.0)) * 0.5 + 0.25;
      float r = length(g - c - o), h = nlH2(c);
      if (h < nlK.z && r < 0.32) { nlFl = 1.0; nlFr = nlH2(c + 13.0); col = nlC2 * (0.55 + 0.9 * nlFr); }
    }
    diffuseColor.rgb = col;
  }
`;
const _nailMats = {};
function nailMat(id, grp = '') {   // grp: '' for the fingers, 'toe' for the toes, each with its own colour
  if (_nailMats[grp + id]) return _nailMats[grp + id];
  const it = NAILS[id], col = v => new THREE.Color(v || '#000000');
  const u = { nlC: { value: col(it.c) }, nlC2: { value: col(it.c2) }, nlSkin: { value: skin.color }, nlK: { value: new THREE.Vector4(it.kind || 0, it.sheer || 0, it.glitter || 0, 0) } };
  const m = new THREE.MeshPhysicalMaterial({ roughness: it.rough ?? 0.3, metalness: it.metal || 0, clearcoat: it.coat || 0, clearcoatRoughness: 0.14, envMap: metalEnv(), envMapIntensity: it.env ?? 0.7, side: THREE.DoubleSide,
    iridescence: it.irid || 0, iridescenceIOR: 1.7, iridescenceThicknessMinimum: 250, iridescenceThicknessMaximum: 900 });
  m.userData.shared = true; m.userData.u = u;
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, u);
    sh.vertexShader = 'attribute vec4 nl; varying vec4 vNl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vNl = nl;');
    sh.fragmentShader = NAIL_GLSL + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + NAIL_COLOUR)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n  if (nlFl > 0.0) roughnessFactor = 0.15;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n  if (nlFl > 0.0) metalnessFactor = 1.0;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  if (nlFl > 0.0) normal = normalize(normal + (vec3(nlH(nlFr * 1301.0), nlH(nlFr * 2903.0), nlH(nlFr * 577.0)) - 0.5) * 1.2);');   // each flake at its own angle
  };
  m.customProgramCacheKey = () => 'nail';
  return (_nailMats[grp + id] = m);
}
// the polish's colour, or another for it
function nailApply() { const it = NAILS[S.nails]; if (it && it.c) nailMat(S.nails).userData.u.nlC.value.set(S.nailC || it.c); }
function toeNailApply() { const it = NAILS[S.toeNails]; if (it && it.c) nailMat(S.toeNails, 'toe').userData.u.nlC.value.set(S.toeNailC || it.c); }

// One nail, for a row of the table of fingers (SF.HAND_FINGERS as the pose has curled it); Lf: the free edge in cm; roll:
// how far round its finger the nail is turned (the thumb's nail faces out to the side, not back as the fingers' do).
// Returns the geometry: the top of the nail, its underside, and the strip round its edge, with nl = (s, w, sB, S).
function nailGeo(spec, shape, Lf, roll) {
  const [base, yaw0, lean0, lens, rs, bends0] = spec, yaw = yaw0 * HAND_D, cy = Math.cos(yaw), sy = Math.sin(yaw);
  const ends = lens.map((L, i) => lens.slice(0, i + 1).reduce((s, v) => s + v, 0)), T = ends[lens.length - 1];
  const rad = SF.pchip([0, 1.8, ...ends], [rs[0] * 0.6, rs[0] * 0.93, ...rs.slice(1)]), dir = SF.fingerDir(lean0 * HAND_D, lens, deg(bends0));   // the finger's radius and bend, as smoothHandBase draws it
  const rT = rad(T), bed = 0.58 * lens[lens.length - 1], t0 = T - bed, tB = T + 0.3 * rT, sB = tB - t0, S = sB + Lf, rB = rT;
  // along the nail: the centre line's point and angle at t, from the bend followed in fine steps (smoothHandBase takes 22
  // straight ones, which differ from this by a hair but would show as kinks in a glossy nail), on past the fingertip, the
  // free edge curving down a little
  const step = 0.01, k0 = Math.floor(t0 / step), path = []; { let p = base, a = lean0 * HAND_D;
    for (let k = 0; k * step <= t0 + S + 2 * step; k++) { const t = k * step;
      a = t <= T ? dir(t + step / 2) : a + (t > tB ? 0.07 * step : 0);
      if (k >= k0) path.push([p, a]);
      p = [p[0] + Math.sin(a) * step, p[1] + Math.cos(a) * cy * step, p[2] + Math.cos(a) * sy * step]; } }
  const at = s => { const f = clamp((t0 + s) / step - k0, 0, path.length - 1.001), i = Math.floor(f), k = f - i, [p, a] = path[i], [q, b] = path[i + 1]; return [p.map((c, j) => lerp(c, q[j], k)), lerp(a, b, k)]; };
  // the nail's own distance from the centre line: easing from the finger's at the cuticle to the fingertip's, and then straight
  // on (lifting off the rounded fingertip), so the nail is smooth however the finger tapers; never under the finger's surface
  const r0 = rad(t0), tE = T + 0.3, ease = t => rT + (r0 - rT) * (1 - clamp((t - t0) / (tE - t0), 0, 1)) ** 2;
  let lift = 0; for (let t = t0; t <= T; t += 0.02) lift = Math.max(lift, rad(t) - ease(t));
  const rho = t => ease(t) + lift;
  const phi = 0.95;
  return nailShell(shape, Lf, S, sB, rB * Math.sin(phi), s => {
    const [p, a] = at(s), d = [Math.sin(a), Math.cos(a) * cy, Math.cos(a) * sy], n = [-Math.cos(a), Math.sin(a) * cy, Math.sin(a) * sy];
    return { p, n, b: [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]], r: rho(t0 + s), rB, under: smooth(T - t0 - 0.05, sB, s), th: v => roll + v * phi, flat: 1 };
  });
}
// The shell of a nail, from the cuticle (s = 0) to the end of the free edge (S), the free edge starting at sB; hw: the nail's
// half-width. F(s) gives the frame there: the centre line's point p, n and b across it (n towards the middle of the nail), r
// the nail's distance from the centre line, rB its distance at the free edge, under how far past the bed it is (0 to 1), th(v)
// the angle round the centre line of a point v (-1 to 1) of the way across, and flat, how much flatter than round the toe or
// finger is from side to side (the nail follows it). Returns the geometry: the top, the underside and the strip round the
// edge, with nl = (s, w, sB, S); mirror: the points have been mirrored since (a left foot), so the faces are turned round.
function nailShell(shape, Lf, S, sB, hw, F, place = null, mirror = false) {
  const sh = NAIL_SHAPES[shape] || NAIL_SHAPES.oval;
  // the outline: its half-width (0 to 1) at s; round at the cuticle, the chosen shape at the free end
  const zone = Math.min(S * 0.85, sh.Z * hw + (sh.L || 0) * Lf), zc = 0.5 * hw;
  const Wd = s => { const x = clamp((s - (S - zone)) / zone, 0, 1), tip = sh.coffin ? 1 - 0.5 * Math.pow(x, 1.25) : Math.pow(Math.max(0, 1 - Math.pow(x, sh.p)), sh.q), c = s < zc ? Math.sqrt(Math.max(0, 1 - (1 - s / zc) ** 2)) : 1; return tip * c; };
  const NU = 56, NV = 28, top = [], bot = [], nl = [];
  for (let i = 0; i <= NU; i++) { const s = S * i / NU, W = Wd(s), { p, n, b, r, rB, under, th: thA, flat } = F(s);
    const up = 0.008 + 0.034 * smooth(0, 0.35, s), lo = lerp(r - 0.05, rB + up - 0.045, under);   // the underside: inside the finger on the bed, a nail's thickness under the top past it
    for (let j = 0; j <= NV; j++) { const v = j / NV * 2 - 1, th = thA(v * W), c = Math.cos(th), sn = Math.sin(th), at = R => p.map((q, k) => q + n[k] * c * (flat * r + R - r) + b[k] * sn * R);   // the point at distance R, out from the (flattened) surface by R - r
      top.push(at(r + up)); bot.push(at(lo)); nl.push([s, v * W * hw, sB, S]); } }
  if (place) for (const P of [top, bot]) for (let k = 0; k < P.length; k++) P[k] = place(P[k]);
  const pos = [], att = [], idx = [], W1 = NV + 1, tri = (a, b2, c) => idx.push(...(mirror ? [a, c, b2] : [a, b2, c]));
  const part = (P, flip) => { const o = pos.length; for (let k = 0; k < P.length; k++) { pos.push(P[k]); att.push(nl[k]); }
    for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = o + i * W1 + j, b2 = a + 1, c = a + W1, d2 = c + 1; if (flip) { tri(a, d2, b2); tri(a, c, d2); } else { tri(a, b2, d2); tri(a, d2, c); } } };
  part(top, false); part(bot, true);
  // the edge: the two sides and the free end, from the top down to the underside
  const rim = ks => { const o = pos.length; for (const k of ks) { pos.push(top[k], bot[k]); att.push(nl[k], nl[k]); } for (let q = 0; q < ks.length - 1; q++) { const a = o + 2 * q; tri(a, a + 2, a + 3); tri(a, a + 3, a + 1); } };
  rim(Array.from({ length: NU + 1 }, (_, i) => i * W1)); rim(Array.from({ length: NU + 1 }, (_, i) => i * W1 + NV)); rim(Array.from({ length: W1 }, (_, j) => NU * W1 + j));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); g.setAttribute('nl', new THREE.Float32BufferAttribute(att.flat(), 4)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Toenails: a separate polish, colour, shape and length (S.toeNails, S.toeNailC, S.toeNailShape, S.toeNailLen).
const TOENAIL_LEN = { min: 0, max: 15, def: 1 };   // the big toe's free edge in mm (the others in proportion)
const TOENAILS = { ...NAILS, none: { name: 'None: plain toes' } };   // the same polishes
// One toenail, for a toe as footParts draws it: in the foot's frame (x towards the toes, y up, z across), its centre line
// from x0 for len cm at height 0.8 R plus a slight hump (kk: the foot's scale), at zc across, round with radius R but 0.8
// as high as wide, the last R of it rounding off to the tip. big: the big toe, whose nail is longer and wider. place: from
// the foot's frame to the figure's; mirror: place mirrors it (a left foot).
function toeNailGeo(x0, len, R, zc, kk, big, place, mirror) {
  const L = clamp(S.toeNailLen ?? TOENAIL_LEN.def, TOENAIL_LEN.min, TOENAIL_LEN.max) / 10 * R / 1.3;
  const eB = 0.35, xT = x0 + len - R, xc = xT - (big ? 0.95 : 0.7) * R, xB = xT + eB * R, sB = xB - xc, Sn = sB + L, phi = big ? 0.72 : 0.78;
  const hump = x => 0.2 * kk * Math.sin(PI * (x - x0) / len), slope = x => 0.2 * kk * PI / len * Math.cos(PI * (x - x0) / len);
  // On the toe the nail follows it, over the start of its rounded tip as far as the bed goes (r: the toe's radius there);
  // the free edge then goes straight on at the angle the top of the toe had there, curving down a little more.
  const rr = x => { const e = clamp((x - xT) / R, 0, eB); return R * Math.sqrt(1 - e * e); }, rB = rr(xB), tip = 0.8 * -eB / Math.sqrt(1 - eB * eB);
  const yc = x => x <= xB ? 0.8 * R + hump(Math.min(x, xT)) + (x > xT ? slope(xT) * (x - xT) : 0) : yc(xB) + (slope(xT) + tip) * (x - xB) - 0.06 * (x - xB) ** 2;
  const dTop = x => x <= xT ? slope(x) : x <= xB ? slope(xT) - 0.8 * ((x - xT) / R) / Math.sqrt(1 - ((x - xT) / R) ** 2) : slope(xT) + tip - 0.12 * (x - xB);   // the slope of the top of the nail
  return nailShell(S.toeNailShape, L, Sn, sB, R * Math.sin(phi), s => {
    const x = xc + s, g = dTop(x), l = Math.hypot(1, g);
    return { p: [x, yc(x), zc], n: [-g / l, 1 / l, 0], b: [0, 0, 1], r: rr(x), rB, under: smooth(xT - xc - 0.05, sB, s), th: v => v * phi, flat: 0.8 };
  }, place, mirror);
}
// The toenails' material, for the toes footParts draws (null: none)
function toeNailMat() { const it = TOENAILS[S.toeNails]; if (!it || S.toeNails === 'none') return null; toeNailApply(); return nailMat(S.toeNails, 'toe'); }

// The nails of one hand, in the hand's frame, for the pose's curl and ring (rounded as the hand's surface is); null for none.
// The x-ray hides them (userData.nails).
function buildNails(curl, ring) {
  const it = NAILS[S.nails]; if (!it || S.nails === 'none') return null;
  const specs = SF.handFingers(Math.round(curl / 10) * 10, Math.round(ring / 10) * 10), mid = SF.HAND_FINGERS[1][4][3], G = new THREE.Group(), m = nailMat(S.nails);
  const L = clamp(S.nailLen ?? NAIL_LEN.def, NAIL_LEN.min, NAIL_LEN.max) / 10;
  specs.forEach((spec, n) => G.add(new THREE.Mesh(nailGeo(spec, S.nailShape, L * spec[4][3] / mid, n === 4 ? 1.0 : 0), m)));
  nailApply(); G.userData.nails = true;
  return G;
}
