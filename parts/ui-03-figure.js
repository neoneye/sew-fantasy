// -------- geometry helpers
function gridGeo(nu, nv, fn, closeU) {
  const W = nu + 1, pos = new Float32Array(W * (nv + 1) * 3), idx = [];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = fn(i / nu, j / nv), k = 3 * (j * W + i); pos[k] = p[0]; pos[k + 1] = p[1]; pos[k + 2] = p[2]; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const uv = new Float32Array(W * (nv + 1) * 2); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { uv[2 * (j * W + i)] = i / nu; uv[2 * (j * W + i) + 1] = j / nv; }   // for the few surfaces that carry a print (shoes)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (closeU) { const n = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * W, b = a + nu, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } }
  return g;
}
// Several grid meshes as one mesh (the links of a chain), so they cost one draw.
function mergeGrid(gs) {
  let nV = 0, nI = 0; for (const g of gs) { nV += g.attributes.position.count; nI += g.index.count; }
  const pos = new Float32Array(nV * 3), nor = new Float32Array(nV * 3), uv = new Float32Array(nV * 2), idx = new Uint32Array(nI); let v = 0, i = 0;
  for (const g of gs) { pos.set(g.attributes.position.array, v * 3); nor.set(g.attributes.normal.array, v * 3); uv.set(g.attributes.uv.array, v * 2); const a = g.index.array; for (let k = 0; k < a.length; k++) idx[i + k] = a[k] + v; v += g.attributes.position.count; i += a.length; g.dispose(); }
  const m = new THREE.BufferGeometry(); m.setAttribute('position', new THREE.BufferAttribute(pos, 3)); m.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); m.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); m.setIndex(new THREE.BufferAttribute(idx, 1));
  return m;
}
const skin = new THREE.MeshPhysicalMaterial({ color: '#d8d0c3', roughness: 0.82, metalness: 0 }); skin.userData.shared = true;
// The mannequin's finish, as shop mannequins come: matt ivory, flesh tones, plain white, grey or black, lacquered, or
// plated metal. A finish is a starting point: its colour and sliders can be changed. Nothing here is meant as real skin.
const SKINS = {
  ivory: { name: 'Matt ivory', c: '#d8d0c3', gloss: 19, metal: 0, refl: 0, lacquer: 0 },
  fair: { name: 'Fair', c: '#eccdb8', gloss: 30, metal: 0, refl: 20, lacquer: 0 },
  tan: { name: 'Tan', c: '#c99a76', gloss: 30, metal: 0, refl: 20, lacquer: 0 },
  brown: { name: 'Brown', c: '#8d5a3c', gloss: 32, metal: 0, refl: 20, lacquer: 0 },
  deep: { name: 'Deep brown', c: '#4f2f20', gloss: 36, metal: 0, refl: 25, lacquer: 0 },
  white: { name: 'White', c: '#f5f3ef', gloss: 40, metal: 0, refl: 30, lacquer: 15 },
  grey: { name: 'Grey', c: '#8b8b8b', gloss: 28, metal: 0, refl: 20, lacquer: 0 },
  black: { name: 'Gloss black', c: '#141414', gloss: 70, metal: 0, refl: 90, lacquer: 80 },
  chrome: { name: 'Chrome', c: '#e9ecef', gloss: 96, metal: 100, refl: 120, lacquer: 0 },
  gold: { name: 'Gold', c: '#e3b65a', gloss: 90, metal: 100, refl: 115, lacquer: 0 },
  rose: { name: 'Rose gold', c: '#dc9f8c', gloss: 90, metal: 100, refl: 115, lacquer: 0 },
  bronze: { name: 'Brushed bronze', c: '#9a683c', gloss: 62, metal: 100, refl: 110, lacquer: 0 },
  gunmetal: { name: 'Gunmetal', c: '#565a60', gloss: 84, metal: 100, refl: 120, lacquer: 0 },
};
const SKIN_SLIDERS = [
  { key: 'gloss', label: 'Gloss', min: 0, max: 100, step: 1, unit: '%' }, { key: 'metal', label: 'Metal', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'refl', label: 'Reflections of the studio', min: 0, max: 200, step: 1, unit: '%' }, { key: 'lacquer', label: 'Clear lacquer', min: 0, max: 100, step: 1, unit: '%' },
];
const skinOf = id => ({ style: id, ...SKINS[id], name: undefined });
S.skin = skinOf(SKINS[Q.get('skin')] ? Q.get('skin') : 'ivory');
function savedSkin(k) {
  if (!k || !listed(SKINS, k.style)) return null;
  const h = skinOf(k.style); for (const d of SKIN_SLIDERS) if (inRange(k[d.key], d.min, d.max)) h[d.key] = k[d.key]; if (isHex(k.c)) h.c = k.c;
  return h;
}
if (!STILL && !Q.has('skin')) try { S.skin = savedSkin((JSON.parse(localStorage.getItem(LS_KEY) || 'null') || {}).skin) || S.skin; } catch (e) { /* no storage */ }
// What a polished mannequin mirrors: a studio of a few broad soft lights and a bright ceiling. (The trims' own
// surroundings have narrow strip lights for hard glints; round a limb those repeat as pinstripes.)
let _skinEnv = null;
function skinEnv() {
  if (_skinEnv) return _skinEnv;
  const W = 128, H = 64, d = new Uint8Array(W * H * 4);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const v = j / (H - 1), u = i / W, box = Math.pow(Math.max(0, Math.cos(TAU * (u * 2 + 0.08))), 3) * Math.exp(-Math.pow((v - 0.6) / 0.2, 2)), side = Math.pow(Math.max(0, Math.cos(TAU * (u + 0.3))), 8) * Math.exp(-Math.pow((v - 0.5) / 0.28, 2));
    const L = Math.min(255, 44 + 120 * Math.pow(v, 1.3) + 200 * box + 140 * side), k = 4 * (j * W + i);
    d[k] = L; d[k + 1] = L; d[k + 2] = Math.min(255, L * 1.03); d[k + 3] = 255;
  }
  const t = new THREE.DataTexture(d, W, H); t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(renderer); _skinEnv = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose();
  return _skinEnv;
}
function applySkin() {
  const K = S.skin, env = K.refl > 0 ? skinEnv() : null;
  skin.color.set(K.c); skin.roughness = 1 - 0.95 * K.gloss / 100; skin.metalness = K.metal / 100; skin.clearcoat = K.lacquer / 100; skin.clearcoatRoughness = 0.12; skin.envMapIntensity = K.refl / 100;
  if (skin.envMap !== env) { skin.envMap = env; skin.needsUpdate = true; }   // with no reflections the finish is lit by the lamps alone, as the plain mannequin always was
}
const dark = new THREE.MeshStandardMaterial({ color: '#2b2d33', roughness: 0.6, metalness: 0.3 }); dark.userData.shared = true;
const SPHERE = new THREE.SphereGeometry(1, 28, 18);
// The head, sculpted as one smooth surface like a shop mannequin's: hollow eye sockets with no eyes in them, a brow, a
// nose with a rounded ridge and tip, closed lips, a chin and a jaw that narrows from the skull, and two plain ears. It is shaped once
// for a head of half-height 1 and scaled to the figure, so the sliders do not rebuild it.
let HEAD_GEO = null, EAR_GEO = null, EAR_FIT = null, HEAD_KEY = '', HEAD_QKEY = '', HEAD_BASE = null;
// How far inside a nostril the point (x, y) of the sculpt is: 1 in the middle, 0 outside. A teardrop under the nose on each
// side of the middle, its narrow end forward towards the tip, its wide end out and back towards the cheek.
function nostril(x, y, tip, w) {
  const sx = x < 0 ? -1 : 1, px = (Math.abs(x) - 0.052 * w) / w, py = y - (tip - 0.078), a = 0.62, u = px * Math.sin(a) - py * Math.cos(a), v = px * Math.cos(a) + py * Math.sin(a);   // u along the nostril, outwards and back; v across it
  const e = Math.hypot(u / 0.042, v / (0.025 * (1 + 0.3 * Math.tanh(u / 0.02))));
  return 1 - clamp((e - 0.55) / 0.45, 0, 1) ** 2 * (3 - 2 * clamp((e - 0.55) / 0.45, 0, 1));
}
function headMesh(hr, hy, neck, q) {
  const g = (v, c, w) => Math.exp(-Math.pow((v - c) / w, 2)), sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // Under the skull and jaw the surface is drawn down along the neck, the more the nearer it lies to the neck, so the
  // head runs into the neck through a hollow curve and not a crease. The neck stands still while the head nods, so the
  // neck's line is taken as the head sees it: neck = { r: its radius, p: a point on its axis, nod } in half-heights.
  // q: the Head sliders as shares of the sculpt (1 = as drawn). A change there redoes the sculpt itself.
  const qKey = SF.HEAD.map(d => q[d.key]).join();
  if (qKey !== HEAD_QKEY) { HEAD_QKEY = qKey; HEAD_BASE = null; if (HEAD_GEO) { pendingDispose.push(HEAD_GEO); HEAD_GEO = null; } }
  const key = [neck.r.toFixed(3), neck.p.map(v => v.toFixed(3)), neck.nod.toFixed(1)].join();
  if (HEAD_GEO && key !== HEAD_KEY) { pendingDispose.push(HEAD_GEO); HEAD_GEO = null; }
  HEAD_KEY = key;
  const na = [0, Math.cos(neck.nod * PI / 180), Math.sin(neck.nod * PI / 180)];
  const pulled = [];   // for each point in turn: how far it was drawn down (0 to 1) and which way the neck's surface faces there
  const skirt = P => {
    const k = sm(-0.2, -0.55, P[1]); if (!k) { pulled.push(null); return P; }
    const qx = P[0] - neck.p[0], qy = P[1] - neck.p[1], qz = P[2] - neck.p[2], h = qy * na[1] + qz * na[2], rho = Math.hypot(qx, qy - h * na[1], qz - h * na[2]);
    const w = k * Math.pow(1 - clamp((rho - neck.r) / 0.4, 0, 1), 2.2), d = 0.34 * q.hNeck * w, rx = qx, ry = qy - h * na[1], rz = qz - h * na[2];
    const zc = -ry * na[2] + rz * na[1], bb = zc > 0 ? 0.95 : 1.05, nz = zc / (bb * bb), nl = Math.hypot(rx, nz) || 1;   // the neck is a little deeper behind than in front, and faces accordingly
    pulled.push(rho > 1e-4 ? [w * Math.min(1, q.hNeck), rx / nl, -na[2] * nz / nl, na[1] * nz / nl] : null);
    return [P[0], P[1] - d * na[1], P[2] - d * na[2]];
  };
  // The sculpted points are kept, so a nod only has to redo the cheap part: drawing the underside down the neck.
  let n = 0; const kept = HEAD_BASE, base = kept || [];
  if (!HEAD_GEO) HEAD_GEO = gridGeo(200, 240, (u, v) => {
    if (kept) return skirt(kept[n++]);
    const th = -TAU * u, ph = PI * v, dx = Math.sin(ph) * Math.sin(th), dy = Math.cos(ph), dz = Math.sin(ph) * Math.cos(th);
    const ce = 2 + 0.6 * q.hCrown, sq = dy > 0 ? Math.pow(1 - Math.pow(dy, ce), 1 / ce) / Math.max(1e-6, Math.sin(ph)) : 1;   // a fuller, squarer cranium than an egg
    let x = 0.76 * q.hW * dx * sq, y = 1.04 * dy, z = 0.9 * q.hD * dz * sq;
    x *= 1 - 0.17 * q.hJaw * sm(0.25, -1, y);                                  // the face narrows from the skull to the chin
    if (dz < 0) z *= 1 - 0.2 * sm(0.1, -0.9, y) * sm(0, -0.6, dz);       // the back of the skull curves in to the nape
    z += 0.15 * q.hChinF * sm(-0.15, -0.9, y);                                     // the jaw sits forward of the skull's own curve
    y += 0.28 * q.hNape * sm(0.2, -0.9, dz) * sm(-0.2, -1.04, y);                // and the skull ends well above the chin at the back, where the neck goes in
    const F = sm(-0.15, 0.45, dz), ax = Math.abs(x), ae = ax / q.hEyeD;   // ae: the same, as the eyes are set
    const brow = 0.2 - 0.45 * Math.pow(ae - 0.24, 2);                    // the brow line, arched
    let d = -0.13 * q.hSock * sm(0.03, 0.2, ae) * (1 - sm(0.26, 0.7, ae)) * Math.pow(Math.sin(PI * Math.pow(clamp((brow - y) / 0.66, 0, 1), 0.62)), 2);   // eye sockets: a sharp brow above, easing out into the cheek below
    d += 0.03 * q.hBrow * g(y, 0.24, 0.1) * g(ae, 0.26, 0.32);                    // brow
    d += 0.02 * q.hCheek * g(ax, 0.5, 0.15) * g(y, -0.12, 0.15);                   // cheekbones
    const nl = 0.5 * q.hNoseL, tip = 0.2 - nl, t = clamp((0.2 - y) / nl, 0, 1.3), nh = q.hNoseP * (y > 0.2 ? 0.025 * g(y, 0.2, 0.12) : (0.025 + 0.185 * Math.pow(t, 1.2)) * sm(tip - 0.17, tip + 0.06, y));   // the ridge grows to the tip and is then eased away under it, so the tip is round, not a point
    d += nh * Math.exp(-Math.pow(ax / ((0.078 + 0.052 * t) * q.hNoseW + Math.max(0, y - 0.2) * 0.8), 2.25)) + 0.042 * Math.min(1.3, q.hNoseP) * g(ax, 0.115 * q.hNoseW, 0.07 * q.hNoseW) * g(y, tip + 0.01, 0.075);   // the nose: a broad, round-topped ridge that grows to the tip and is cut under, and the wings beside it
    d -= 0.016 * Math.min(1.3, q.hNoseP) * nostril(x, y, tip, q.hNoseW);   // the nostrils: two hollows under the nose (their dark openings are painted on, see buildNostrils)
    const lip = g(x, 0, 0.13 * q.hMouthW), ml = -0.545 * q.hMouthY - 0.25 * x * x;                 // the line of the mouth, its corners a touch lower
    d += 0.04 * g(y, ml - 0.015, 0.2) * g(x, 0, 0.28) + q.hLips * (0.03 * g(y, ml + 0.052, 0.045) * lip * (1 - 0.25 * g(x, 0, 0.035)) + 0.036 * g(y, ml - 0.066, 0.056) * lip) - 0.02 * g(y, ml, 0.024) * Math.exp(-Math.pow(x / (0.15 * q.hMouthW), 2));   // the mouth: two lips and the line between them
    d += 0.05 * q.hChin * g(y, -0.88, 0.12) * g(x, 0, 0.2) - 0.02 * g(y, -0.71, 0.05) * g(x, 0, 0.15);   // chin, and the hollow under the lower lip
    const P = [x, y, z + F * d]; base.push(P); return skirt(P);
  }, true);
  if (!kept && base.length) HEAD_BASE = base;
  // Where the head has been drawn down onto the neck it is shaded as the neck is, facing straight out from the neck's
  // line, and the more so the further down it was drawn. The two surfaces still meet at an angle, but the light no
  // longer breaks there, which is what shows as a hard line on a polished finish.
  if (pulled.length) { const N = HEAD_GEO.attributes.normal; for (let k = 0; k < pulled.length && k < N.count; k++) { const u = pulled[k]; if (!u) continue; const t = sm(0.1, 0.5, u[0]), x = lerp(N.getX(k), u[1], t), y = lerp(N.getY(k), u[2], t), z = lerp(N.getZ(k), u[3], t), l = Math.hypot(x, y, z) || 1; N.setXYZ(k, x / l, y / l, z / l); } N.needsUpdate = true; }
  if (!EAR_GEO) EAR_GEO = gridGeo(48, 24, (u, v) => {
    const th = -TAU * u, ph = PI * v, dx = Math.sin(ph) * Math.sin(th), dy = Math.cos(ph), dz = Math.sin(ph) * Math.cos(th);
    const rx = Math.sin(ph) * Math.sign(dx) * Math.pow(Math.abs(Math.sin(th)), 0.55);   // across the ear it is a rounded slab, not a lens, so its edges are rolled and not sharp
    const x = 0.032 * rx * (dx > 0 ? 1 - 0.75 * g(dy, 0.1, 0.55) * g(dz, 0, 0.5) : 1);   // the outer face is dished, which leaves a rim round it
    const r = Math.pow(1 - Math.pow(Math.abs(dy), 2.8), 1 / 2.8) / Math.max(1e-6, Math.sin(ph));                 // a rounded top, not a point
    return [x * 1.2 * r, 0.22 * dy, 0.125 * dz * r * (0.72 + 0.28 * sm(-1, 0.1, dy))];                      // narrower at the lobe
  }, true);
  const m = new THREE.Mesh(HEAD_GEO, skin); m.userData.keepGeo = true; m.scale.setScalar(hr); m.position.set(0, hy, 0.5);
  // each ear leans back at the top and stands off the head at its rear edge, so its dished face looks forward and out; the far one is the same shape turned half round, so its tilt is turned too
  const place = (e, sx) => { e.scale.setScalar(q.hEar); e.position.set(sx * (0.75 * q.hW - 0.03 * (1 - q.hEar)), -0.06, -0.08 * q.hD); e.rotation.set(sx * -0.2, (sx > 0 ? 0 : PI) - sx * q.hEarA * PI / 180, -0.06, 'YXZ'); return e; };
  // Where an ear goes into the head its faces would meet the skin at an angle, a crease that a polished finish shows as a
  // hard line. So near the skin each ear is eased out on to it: its height above the skin is replaced by a smooth maximum
  // of that height and none, which leaves it untouched a little above the skin and below it, and in between rises out of
  // the head as a fillet that meets it flat. Where it meets it, it is shaded as the head is. Both ears are redone when a
  // Head slider changes the sculpt.
  if (!EAR_FIT || EAR_FIT.key !== HEAD_QKEY) {
    if (EAR_FIT) pendingDispose.push(...EAR_FIT.geos);
    const HN = HEAD_GEO.attributes.normal, src = EAR_GEO.attributes.position, K = 0.08;
    EAR_FIT = { key: HEAD_QKEY, geos: [1, -1].map(sx => {
      const o = place(new THREE.Object3D(), sx); o.updateMatrix(); const inv = o.matrix.clone().invert(), qi = o.quaternion.clone().invert(), c = o.position;
      const near = []; for (let k = 0; k < HEAD_BASE.length; k++) { const P = HEAD_BASE[k]; if (Math.abs(P[0] - c.x) < 0.3 && Math.abs(P[1] - c.y) < 0.45 && Math.abs(P[2] - c.z) < 0.45) near.push(k); }
      const V = new THREE.Vector3(), Nv = new THREE.Vector3(), out = [], nor = [];
      for (let i = 0; i < src.count; i++) {
        V.fromBufferAttribute(src, i).applyMatrix4(o.matrix);
        let kb = -1, bd = 1e9; for (const k of near) { const P = HEAD_BASE[k], d = (P[0] - V.x) ** 2 + (P[1] - V.y) ** 2 + (P[2] - V.z) ** 2; if (d < bd) { bd = d; kb = k; } }
        let w = 0;
        if (kb >= 0) { const P = HEAD_BASE[kb]; Nv.fromBufferAttribute(HN, kb); const h = (V.x - P[0]) * Nv.x + (V.y - P[1]) * Nv.y + (V.z - P[2]) * Nv.z;
          if (Math.abs(h) < K) { const t = (K - Math.abs(h)) / K, hp = Math.max(h, 0) + K * t * t / 4; V.addScaledVector(Nv, hp - h); w = 1 - sm(0, 0.5 * K, hp); } }
        V.applyMatrix4(inv); out.push([V.x, V.y, V.z]); nor.push(w ? [Nv.clone().applyQuaternion(qi), w] : null);
      }
      let n = 0; const g = gridGeo(48, 24, () => out[n++], true), N = g.attributes.normal;
      for (let i = 0; i < nor.length; i++) { const u = nor[i]; if (!u) continue; const [hn, t] = u, x = lerp(N.getX(i), hn.x, t), y = lerp(N.getY(i), hn.y, t), z = lerp(N.getZ(i), hn.z, t), l = Math.hypot(x, y, z) || 1; N.setXYZ(i, x / l, y / l, z / l); }
      return g;
    }) };
  }
  for (const sx of [1, -1]) { const e = place(new THREE.Mesh(EAR_FIT.geos[sx > 0 ? 0 : 1], skin), sx); e.userData.keepGeo = true; m.add(e); }
  return m;
}
// Hair. Each lock is a ribbon that starts on the scalp, is combed away from a centre parting and then hangs: at every
// step it turns a little further down, and where it would enter the head, the neck or the body it is laid on the
// surface instead. Curl bends the hanging lock into waves and, further up the slider, ringlets, which also take up
// length and stand the hair off the head. Under the locks a cap in the hair's colour covers the scalp.
let HAIR_MAT = null;
function hairMat() {
  if (HAIR_MAT) return HAIR_MAT;
  const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d'); let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let x = 0; x < 128; x++) { const v = Math.round(255 * (0.62 + 0.38 * rnd())), end = 256 * (0.74 + 0.26 * rnd()); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, end); }   // strands of uneven shade that end at uneven lengths
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = THREE.RepeatWrapping;
  HAIR_MAT = new THREE.MeshStandardMaterial({ map: t, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.62, metalness: 0 }); HAIR_MAT.userData.shared = true;
  HAIR_MAT.customProgramCacheKey = () => 'hairKK'; HAIR_MAT.onBeforeCompile = hairShine;
  return HAIR_MAT;
}
// Hair shines across its strands, not in a spot: a hair is a thin glossy cylinder, so a light makes a band of highlight
// round the head, at right angles to the strands, wherever the strand's direction is at the right angle between the light
// and the eye (Kajiya and Kay). Two bands, as on real hair (Marschner; Scheuermann's way of drawing them): light bounced
// off the outside of the hair, white, narrow and shifted a little towards the root because the scales on a hair point to
// the tip; and light that went into the hair and came out again, in the hair's own colour, wider and shifted towards the
// tip. Each lock carries its direction (hairT, root to tip) and its way out from the head (hairN), which the bands are
// shifted along and lit by, so that neighbouring locks, which face this way and that, shine alike; the bands are added for every light, beside the ordinary
// shading. Where a mesh has no hairT (the empty lock meshes of short and slicked hair) nothing is added.
const HAIR_SHINE = { shift1: -0.12, shift2: 0.14, exp1: 220, exp2: 20, k1: 0.09, k2: 0.35 };
function hairShine(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 hairT, hairN;\nvarying vec3 vHairT, vHairN;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHairT = mat3(modelViewMatrix) * hairT; vHairN = normalMatrix * hairN;');
  const f = v => v.toFixed(3), S = HAIR_SHINE;
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>
varying vec3 vHairT, vHairN;
float hairBand(vec3 T, vec3 H, float e) { float th = dot(T, H); return smoothstep(-1.0, 0.0, th) * pow(sqrt(max(0.0, 1.0 - th * th)), e); }
void RE_Direct_Hair(const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
  RE_Direct_Physical(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);
  float lt = length(vHairT); if (lt < 1e-4) return;
  vec3 T = vHairT / lt, N = normalize(vHairN), L = directLight.direction, H = normalize(L + geometryViewDir);   /* N: out from the head, the same on both sides of a lock */
  float lit = saturate(0.75 * dot(N, L) + 0.25);   /* wrapped: a strand is lit a little past its edge */
  float b1 = hairBand(normalize(T + ${f(S.shift1)} * N), H, ${f(S.exp1)}), b2 = hairBand(normalize(T + ${f(S.shift2)} * N), H, ${f(S.exp2)});
  reflectedLight.directSpecular += directLight.color * lit * (${f(S.k1)} * b1 + ${f(S.k2)} * b2 * material.diffuseColor);
}
#undef RE_Direct
#define RE_Direct RE_Direct_Hair`);
}
// Hair combed flat back and knotted low on the back of the head. It is the scalp's own surface, a little proud of it
// and shaded strand by strand; the strands run from the middle of the forehead over and round the head to the knot,
// which leaves a parting up the middle in front. The knot is a rope of hair wound on itself.
let SLICK_MAT = null;
function slickHair(H, o) {
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const { hr, hy } = o, NU = 200, NV = 240, W = NU + 1, base = HEAD_BASE, vol = H.vol / 100, sc = 1.022 + 0.05 * vol;
  const c1 = new THREE.Color(H.c1), c2 = new THREE.Color(H.c2), tmp = new THREE.Color(), hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const above = P => { const a = Math.atan2(Math.abs(P[0]), P[2]); return P[1] - lerp(lerp(0.6, -0.02, sm(0.75, 1.45, a)), -0.42, sm(1.5, 2.5, a)); };
  // where the knot sits: the point of the head furthest back and a little down
  let kb = 0, bd = -1e9; for (let k = 0; k < base.length; k++) { const P = base[k], d = -0.34 * P[1] - 0.94 * P[2] - 0.3 * Math.abs(P[0]); if (d > bd) { bd = d; kb = k; } }
  const Bp = base[kb], al = Math.hypot(Bp[0], Bp[1], Bp[2]) || 1, ax = [0, Bp[1] / al, Bp[2] / al];
  // two directions across that axis; the strands are counted round it, starting from straight down the face, where there is no hair
  const f = [0, -0.5, 1], fd = f[1] * ax[1] + f[2] * ax[2], e1 = [0, -(f[1] - fd * ax[1]), -(f[2] - fd * ax[2])], l1 = Math.hypot(e1[1], e1[2]) || 1; e1[1] /= l1; e1[2] /= l1;
  const e2 = [ax[1] * e1[2] - ax[2] * e1[1], 0, 0];
  const n = base.length, cp = new Float32Array(n * 3), cc = new Float32Array(n * 4), cu = new Float32Array(n * 2), ci = [], inR = new Uint8Array(n);
  for (let k = 0; k < n; k++) { const P = base[k], ab = above(P), l = Math.hypot(P[0], P[1], P[2]) || 1;
    const phi = Math.atan2(P[0] * e2[0], P[1] * e1[1] + P[2] * e1[2]), ang = Math.acos(clamp((P[1] * ax[1] + P[2] * ax[2]) / l, -1, 1));
    cp[3 * k] = P[0] * sc; cp[3 * k + 1] = P[1] * sc; cp[3 * k + 2] = P[2] * sc; inR[k] = ab > -0.06 ? 1 : 0;
    cu[2 * k] = phi / TAU * 9; cu[2 * k + 1] = 0.08 + 0.5 * ang / PI;
    const lock = Math.floor((phi / TAU + 0.5) * 150), st = H.mix === 'streaks' ? 0.6 * sm(0.62, 0.9, hash(lock)) : H.mix === 'split' && P[0] > 0 ? 1 : 0;   /* streaks are fine lighter strands among the rest, not bands */
    tmp.copy(c1).lerp(c2, st); if (H.mix === 'tips') tmp.lerp(c2, sm(1.0, 0.25, ang));
    tmp.multiplyScalar(0.93 + 0.1 * hash(lock + 91) + 0.04 * Math.sin(phi * 9));
    // the parting: a narrow line of scalp from the hairline to the crown
    const part = (1 - sm(0.008, 0.03, Math.abs(P[0]))) * sm(-0.25, 0.1, P[2]) * sm(0.5, 0.62, P[1]); if (part > 0) tmp.lerp(new THREE.Color('#ecdcc6'), 0.7 * part);
    cc[4 * k] = tmp.r; cc[4 * k + 1] = tmp.g; cc[4 * k + 2] = tmp.b; cc[4 * k + 3] = clamp(0.5 + ab * 14, 0, 1); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (inR[a] && inR[b] && inR[c] && inR[d]) ci.push(a, b, d, a, d, c); }
  const cap = new THREE.BufferGeometry(); cap.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cap.setAttribute('color', new THREE.BufferAttribute(cc, 4)); cap.setAttribute('uv', new THREE.BufferAttribute(cu, 2)); cap.setIndex(ci); cap.computeVertexNormals();
  if (!SLICK_MAT) { SLICK_MAT = new THREE.MeshStandardMaterial({ map: hairMat().map, vertexColors: true, alphaTest: 0.5, roughness: 0.34, metalness: 0, envMap: skinEnv(), envMapIntensity: 0.35 }); SLICK_MAT.userData.shared = true; }
  const G = new THREE.Group(); G.scale.setScalar(hr); G.position.set(0, hy, 0.5); G.add(new THREE.Mesh(cap, SLICK_MAT));
  // the knot: too short a cut cannot be tied, and under a hood it is tucked away
  if (H.len >= 9 && !o.hooded) { const sB = lerp(0.62, 1.3, sm(9, 70, H.len)), R = 0.14 * sB, tube = 0.1 * sB;
    const kn = new THREE.TorusKnotGeometry(R, tube, 140, 12, 2, 3), P = kn.attributes.position, U = kn.attributes.uv, col = new Float32Array(P.count * 3);
    for (let k = 0; k < P.count; k++) { const along = U.getX(k), round = U.getY(k), lock = Math.floor(round * 12), st = H.mix === 'streaks' ? 0.6 * sm(0.62, 0.9, hash(lock + 7)) : H.mix === 'tips' ? 1 : 0;
      tmp.copy(c1).lerp(c2, st).multiplyScalar(0.84 + 0.14 * hash(lock + 33)); col[3 * k] = tmp.r; col[3 * k + 1] = tmp.g; col[3 * k + 2] = tmp.b; U.setXY(k, round * 3 + along * 5, 0.3); }
    kn.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const knot = new THREE.Mesh(kn, SLICK_MAT); knot.scale.set(1, 1, 0.75);
    knot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(ax[0], ax[1], ax[2])); knot.position.set(Bp[0] * sc + ax[0] * tube * 0.35, Bp[1] * sc + ax[1] * tube * 0.35, Bp[2] * sc + ax[2] * tube * 0.35); G.add(knot);
    const core = new THREE.SphereGeometry(R * 0.9, 20, 14), cc2 = new Float32Array(core.attributes.position.count * 3); tmp.copy(c1).multiplyScalar(0.7); for (let k = 0; k < cc2.length; k += 3) { cc2[k] = tmp.r; cc2[k + 1] = tmp.g; cc2[k + 2] = tmp.b; }
    core.setAttribute('color', new THREE.BufferAttribute(cc2, 3)); const cm = new THREE.Mesh(core, SLICK_MAT); cm.scale.set(1, 1, 0.5); cm.quaternion.copy(knot.quaternion); cm.position.copy(knot.position); G.add(cm); }
  return { cap: G, locks: new THREE.Mesh(new THREE.BufferGeometry(), hairMat()) };
}
// Men's short cuts of the 1960s to the 1980s. Hair a few centimetres long does not hang in locks: it lies on the head as one
// mass. So it is drawn as the scalp's own surface pushed out by the hair's thickness, which each cut sets point by point
// (clipped close at the sides and the nape, longer on top, combed over, rounded, standing up flat). Where a cut is longer
// behind than the head is deep (a mop-top's collar, a mullet's tail), the surface leaves the head where the skull turns in
// below the crown and hangs, kept off the neck and the shoulders. A shader of its own draws the strands on it, running the
// way the hair is combed, and ends them unevenly at the edges a strand at a time, so a hairline is soft and long ends ragged.
let SHORT_MAT = null, SHORT_NOR = null;
const shortSm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, shortG = (v, c, w) => Math.exp(-Math.pow((v - c) / w, 2));
// a smooth random value between 0 and 1 at a point, for lumps, spikes, clumps and streaks
function shortNoise(x, y, z) {
  const h = (i, j, k) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return s - Math.floor(s); }, e = t => t * t * (3 - 2 * t);
  const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), u = e(x - i), v = e(y - j), w = e(z - k);
  return lerp(lerp(lerp(h(i, j, k), h(i + 1, j, k), u), lerp(h(i, j + 1, k), h(i + 1, j + 1, k), u), v), lerp(lerp(h(i, j, k + 1), h(i + 1, j, k + 1), u), lerp(h(i, j + 1, k + 1), h(i + 1, j + 1, k + 1), u), v), w);
}
// how far a point is from the nearest of a scatter of points about one apart (for spikes: each a cone round one of them)
function shortCells(x, y, z) {
  const h = (i, j, k, m) => { const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7 + m * 19.3) * 43758.5453; return s - Math.floor(s); };
  const i0 = Math.floor(x), j0 = Math.floor(y), k0 = Math.floor(z); let d = 9;
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (let k = k0 - 1; k <= k0 + 1; k++) d = Math.min(d, Math.hypot(i + h(i, j, k, 1) - x, j + h(i, j, k, 2) - y, k + h(i, j, k, 3) - z));
  return d;
}
// The strands are not a picture: the shader makes them from two ways of counting across the hair (two combings, so the
// hair can change direction, as it does at a parting), with finer strands left out where they would be finer than a pixel.
// Tight curls and cut ends are made the same way without a direction. Per point it is told how much of the second
// combing to use, how much curl, how glossy the hair is, and how unevenly the strands end there. At a cut end (a fringe, a
// hem) the ends follow the strands; at a hairline, where the hair grows out of the skin, that amount comes negative, and the
// edge is broken up finely and evenly instead, so it is soft, without the long teeth that strand ends would make there.
function shortMat() {
  if (SHORT_MAT) return SHORT_MAT;
  const m = SHORT_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.6, metalness: 0, envMap: skinEnv(), envMapIntensity: 0.45 });
  m.userData.shared = true; m.customProgramCacheKey = () => 'shortHair';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aFlow;\nattribute vec4 aLook;\nvarying vec4 vFlow;\nvarying vec4 vLook;\nvarying vec3 vObj;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlow = aFlow; vLook = aLook; vObj = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vFlow; varying vec4 vLook; varying vec3 vObj;
float shH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float shN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(shH(i), shH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(shH(i + vec3(0.0, 1.0, 0.0)), shH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(shH(i + vec3(0.0, 0.0, 1.0)), shH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(shH(i + vec3(0.0, 1.0, 1.0)), shH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
float shLod(float w, float F) { return 1.0 - smoothstep(0.3 / F, 0.7 / F, w); }
float shStrands(vec2 f) { float w = fwidth(f.x);
  return 0.5 + 0.6 * (shN(vec3(f.x * 38.0, f.y * 2.5, 0.0)) - 0.5) * shLod(w, 38.0) + 0.5 * (shN(vec3(f.x * 120.0, f.y * 6.0, 7.0)) - 0.5) * shLod(w, 120.0) + 0.4 * (shN(vec3(f.x * 330.0, f.y * 15.0, 13.0)) - 0.5) * shLod(w, 330.0); }
float shCoils(vec3 p) { float w = length(fwidth(p)), s = 0.5, a = 0.7, F = 34.0;
  for (int k = 0; k < 3; k++) { s += a * (0.5 - abs(2.0 * shN(p * F + float(k) * 17.0) - 1.0)) * shLod(w, F); F *= 2.6; a *= 0.7; }
  return s; }
float shTip(vec2 f) { float w = fwidth(f.x); return 0.5 + 0.7 * (shN(vec3(f.x * 150.0, f.y * 4.0, 5.0)) - 0.5) * shLod(w, 150.0) + 0.5 * (shN(vec3(f.x * 420.0, f.y * 9.0, 11.0)) - 0.5) * shLod(w, 420.0); }
float shTipI(vec3 p) { float w = length(fwidth(p)); return 0.5 + 0.6 * (shN(p * 160.0) - 0.5) * shLod(w, 160.0) + 0.5 * (shN(p * 400.0 + 9.0) - 0.5) * shLod(w, 400.0); }
vec3 shBump(vec3 sp, vec3 sn, vec2 dh, float fd) { vec3 sx = normalize(dFdx(sp)), sy = normalize(dFdy(sp)), r1 = cross(sy, sn), r2 = cross(sn, sx); float det = dot(sx, r1) * fd; vec3 gr = sign(det) * (dh.x * r1 + dh.y * r2); return normalize(abs(det) * sn - gr); }
float shS;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
shS = mix(mix(shStrands(vFlow.xy), shStrands(vFlow.zw + 3.7), vLook.x), shCoils(vObj), vLook.y);
diffuseColor.rgb *= (0.5 + 0.75 * shS) * (gl_FrontFacing ? 1.0 : 0.6);
float shT = mix(vLook.w < 0.0 ? shTipI(vObj) : mix(shTip(vFlow.xy), shTip(vFlow.zw + 3.7), vLook.x), shCoils(vObj * 1.7), vLook.y);
diffuseColor.a = clamp(diffuseColor.a + (shT - 0.5) * 1.8 * abs(vLook.w), 0.0, 1.0);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(vLook.z * (1.2 - 0.4 * shS), 0.05, 1.0);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = shBump(-vViewPosition, normal, vec2(dFdx(shS), dFdy(shS)) * mix(0.5, 1.1, vLook.y), faceDirection);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular *= clamp(1.6 - 1.6 * vLook.z, 0.05, 1.0);');   /* matt hair does not mirror the studio */
  };
  return SHORT_MAT;
}
// Tightly curled hair has no smooth outline: over its surface a few more layers are drawn, each a little further out and
// with fewer of its tiny tufts left, as the fur cloths are, so its edge against the background is fuzzy.
let SHORT_FUZZ = null; const SHORT_FZ_N = 7;
function shortFuzzMat() {
  if (SHORT_FUZZ) return SHORT_FUZZ;
  const m = SHORT_FUZZ = new THREE.MeshStandardMaterial({ vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.95, metalness: 0 });
  m.userData.shared = true; m.customProgramCacheKey = () => 'shortFuzz';
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFuzz;\nvarying vec3 vObj;\nvarying float vL;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
vL = (float(gl_InstanceID) + 1.0) / ${SHORT_FZ_N}.0; transformed += normalize(normal) * aFuzz * vL; vObj = position;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vObj; varying float vL;
float shH(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float shN(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(shH(i), shH(i + vec3(1.0, 0.0, 0.0)), f.x), mix(shH(i + vec3(0.0, 1.0, 0.0)), shH(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(shH(i + vec3(0.0, 0.0, 1.0)), shH(i + vec3(1.0, 0.0, 1.0)), f.x), mix(shH(i + vec3(0.0, 1.0, 1.0)), shH(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float fz = 0.65 * shN(vObj * 150.0) + 0.35 * shN(vObj * 55.0 + 3.0);
if (fz < 0.42 + 0.4 * vL) discard;
diffuseColor.rgb *= 0.7 + 0.5 * vL;`);
  };
  return SHORT_FUZZ;
}
// Which way the scalp faces at each point of the head's grid, worked out once for each shape of head.
function shortNormals() {
  if (SHORT_NOR && SHORT_NOR.base === HEAD_BASE) return SHORT_NOR.nor;
  let c = 0; const g = gridGeo(200, 240, () => HEAD_BASE[c++], true), N = Float32Array.from(g.attributes.normal.array); g.dispose();
  for (const j of [0, 240]) { let x = 0, y = 0, z = 0; for (let i = 0; i < 200; i++) { const k = 3 * (j * 201 + i); x += N[k]; y += N[k + 1]; z += N[k + 2]; } const l = Math.hypot(x, y, z) || 1; for (let i = 0; i <= 200; i++) { const k = 3 * (j * 201 + i); N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l; } }   // at the top and the bottom every column has a point of its own: they share one direction
  const t = 3 * 60 * 201, P = HEAD_BASE[60 * 201]; if (N[t] * P[0] + N[t + 1] * P[1] + N[t + 2] * P[2] < 0) for (let k = 0; k < N.length; k++) N[k] = -N[k];   // outwards
  SHORT_NOR = { base: HEAD_BASE, nor: N }; return N;
}
// how far out from P along N a solid reaches (inside(x, y, z) says whether a point is in it), between t0 and tmax
function shortExit(P, N, inside, t0, tmax) {
  const at = t => inside(P[0] + N[0] * t, P[1] + N[1] * t, P[2] + N[2] * t);
  if (!at(t0)) return t0; let lo = t0, hi = t0 + 0.05; while (hi < tmax && at(hi)) { lo = hi; hi += 0.05; } if (hi >= tmax) return tmax;
  for (let s = 0; s < 12; s++) { const m = (lo + hi) / 2; if (at(m)) lo = m; else hi = m; } return lo;
}
// Hair rising from its hairline: at first as steeply as slope (thickness per distance in from the line), then easing over to
// its full thickness t, so a short cut starts at its hairline without a step and longer hair rounds over there.
const shortRise = (t, D, slope) => { if (D <= 0 || t <= 0) return 0; const x = D * slope / t; return x < PI / 2 ? t * Math.sin(x) : t; };
// how much a point lies at the nape, where clipped cuts are tapered and faded out over a few centimetres
const shortNape = P => shortSm(0.2, -0.5, P[2]) * shortSm(0.1, -0.3, P[1]);
// Hair combed back from the forehead runs round an axis from the middle of the hairline in front to the nape behind; it is
// counted round that axis from straight up, so the count starts over below the face, where there is no hair.
const shortBackFlow = P => { const l = Math.hypot(P[0], P[1], P[2]) || 1; return [Math.atan2(-P[0], 0.84 * P[1] - 0.543 * P[2]) * 0.8, Math.acos(clamp((0.543 * P[1] + 0.84 * P[2]) / l, -1, 1))]; };
// The cuts. Each gives its hairline (line: its height across the forehead, how far the temples are cut back, where the
// sideburns end, the nape, and the gap left round the ear in cm), the thickness of the hair at each point of the scalp
// T(P, N, D, k, dh) (P the point, N the way it faces, D how far inside the hairline it lies, dh how far above the hem), and
// how it is combed: flow gives the two ways of counting across the strands and how much of the second to use. A cut that
// hangs gives its hem, the height its ends reach at each bearing (0 in front, PI behind). All lengths are in the head's own
// size (its half-height is 1; k.c turns centimetres into that). k: the sliders as shares (lt Length, vt Volume, ct Curl).
const SHORT_CUTS = {
  // The early 1960s side parting: the back and sides taken short with clippers and tapered into the neck, the top long enough
  // to comb over from a clean parting on the left, lifted a little at the front, and dressed so it shines a little.
  // Length: the length on top. Volume: how full the sides are and how far the front is lifted. Curl: a wave on top.
  ivy: { line: { front: 0.58, rec: 0.05, sb: -0.04, nape: -0.46, ear: 0.5 }, rough: 0.42, tip: [0.3, 0.6], napeTip: [1.2, 1], part: 0.3,
    T(P, N, D, k) {
      const { c, lt, vt, ct } = k, sm = shortSm, g = shortG, dx = P[0] - k.xp;
      let t = lerp(c(0.3 + 0.4 * vt), c(0.6 + 1.8 * sm(0, 0.55, lt)), sm(0.3, 0.75, P[1] + 0.2 * Math.max(0, P[2])));   // the sides, then the top, which comes a little lower in front
      t = lerp(t, c(0.12), sm(-0.05, -0.45, P[1]) * sm(0.1, -0.5, P[2]));   // tapered down to the nape
      const pz = sm(-0.4, -0.1, P[2]) * sm(0.3, 0.45, P[1]);   // the parting runs from the hairline back to the crown
      if (pz > 0) t *= lerp(1, dx < 0 ? sm(0, c(0.3), -dx) * (1 + 0.3 * g(-dx, c(1.2), c(1))) : 0.3 + 0.7 * sm(0, c(1.5), dx), pz);   // the long side rises steeply from it, the short side lies down from it
      t += c(0.3 + 1.4 * vt) * g(P[2], 0.62, 0.2) * sm(0.35, 0.6, P[1]) * sm(-c(0.5), c(1.5), -dx) * g(P[0], k.xp - 0.3, 0.4);   // the front, lifted a little
      t *= 1 + 0.3 * ct * Math.sin(P[2] * 22 + P[0] * 6) * sm(0.4, 0.7, P[1]);   // a wave across the top
      return shortRise(t, D, lerp(1.1, 0.12, shortNape(P)));   // rising from the hairline: briskly at the front and sides, over a few centimetres at the nape
    },
    // on top it is combed across from the parting, round a line from front to back; at the sides and behind, back and down
    flow(P) { const b = shortBackFlow(P); return [P[2], Math.atan2(-P[0], P[1]) * 0.85, b[0], b[1], 1 - shortSm(0.3, 0.55, P[1]) * shortSm(-0.45, -0.15, P[2])]; } },
  // The mid-1960s mop-top: one even, rounded length all over, combed down from the crown into a heavy straight fringe to
  // the eyebrows, over the tops of the ears and down to the collar behind, the ends turned in tidily.
  // Length: how far down the sides and back it comes. Volume: how full and round it is. Curl: a little unevenness.
  moptop: { line: { front: 0.6, rec: 0, sb: 0, nape: -0.44, ear: 0.4 }, rough: 0.55, tip: [0.4, 0.5], hemTip: [0.35, 0.5], hang: { k: 0.3, tuck: 4, off: 0.6 },
    hem(a, k) { const sm = shortSm, lt = k.lt; let h = 0.27 + 0.18 * (1 - sm(0, 0.2, lt)); h = lerp(h, 0.2, sm(0.35, 0.95, a)); h = lerp(h, 0.08 - 0.5 * Math.pow(lt, 1.3), sm(0.95, 1.5, a)); return lerp(h, -0.45 - 0.45 * lt, sm(1.7, 2.45, a)); },   // and behind the ear comes down gently, in an even curve, to the nape: a round helmet, with no point behind
    T(P, N, D, k, dh) {
      const { c, vt, ct } = k, a = Math.atan2(Math.abs(P[0]), P[2]), Tm = c(1.4 + 2.4 * vt);
      let t = lerp(lerp(c(0.45), Tm, shortSm(0, 0.45, dh)), Tm * lerp(0.75, 1, shortSm(0, 0.3, dh)), shortSm(0.7, 1.3, a));   // the fringe comes in to lie on the forehead; at the sides it stays full to its ends
      t = Math.max(t, c(2.2) * shortSm(2.4, 1.0, k.earD(P)));   // and clears the ears
      return t * (1 + 0.15 * ct * (shortNoise(P[0] * 7, P[1] * 7, P[2] * 7) - 0.5)); } },
  // The 1970s afro: tight curls grown out into a dense, evenly rounded shape well off the head, with a clean rounded edge
  // where it starts at the hairline. Volume: how far it stands off the head. Length: how far down it comes at the back
  // and sides. Curl: how lumpy its outline is.
  afro: { line: { front: 0.57, rec: -0.03, sb: -0.1, sbA: [0.75, 1.45], nape: -0.44, ear: 0.35 }, rough: 0.92, coil: 1, tip: [0.3, 0.8], center: [0, 0.25, 0.1], clumps: 0.3, fuzz: 0.5,
    T(P, N, D, k) {
      // a ball centred over the top of the head, framing the face: as far out over the forehead and the temples as behind,
      // widest at the temples, coming in below to meet the head about the sideburns and the nape
      const { c, lt, vt, ct, hq } = k, S = c(2.2 + 7 * vt), cy = 0.25, cz = 0.1, rx = 0.77 * hq.hW + 0.95 * S, ru = 0.79 + S, rl = cy + 0.15 + 0.4 * lt + 0.15 * S, rf = 0.9 * hq.hD + 0.8 * S, rb = 0.92 * hq.hD + 0.1 + 0.6 * S;
      const t = shortExit(P, N, (x, y, z) => { const zz = z - cz, yy = y - cy, rlz = rl + 0.3 * shortSm(0, 0.7, -zz); return (x / rx) ** 2 + (yy / (yy > 0 ? ru : rlz)) ** 2 + (zz / (zz > 0 ? rf : rb)) ** 2 < 1; }, 0, 1.6) * (1 + (0.06 + 0.08 * ct) * (shortNoise(P[0] * 6 + 3, P[1] * 6, P[2] * 6) - 0.5) * 2);
      return shortRise(t, D, lerp(1.2, 2, shortSm(0.2, 0.6, P[2])));   // rising from the hairline and rounding over; over the forehead and the temples it stands up and out at once, framing the face
    } },
  // The 1980s flat-top: the sides and back clipped so short the scalp nearly shows, the top standing straight up and cut
  // level and square at the corners. Length: how high the top stands. Volume: how far out its sides come.
  flattop: { line: { front: 0.58, rec: 0.07, sb: 0.14, nape: -0.44, ear: 0.6 }, rough: 0.62, tip: [0.25, 0.6], napeTip: [0.8, 1], center: [0, 0.35, -0.05],
    // Cut as a barber cuts it: the hair left long, then cut level on top, and at the front and sides straight up from the head's
    // own outline above the temples, squared off at the corners. Behind, it is graduated: short at the nape, longer up to the
    // crown, where it reaches the level top, so the top's back edge rounds down into the back of the head.
    pre(k) {
      const { c, lt, vt } = k, ylo = 0.4, top = 1.04 + c(0.8 + 3.2 * shortSm(0, 0.55, lt)), rc = c(0.8), Ts = c(0.16), e = c(0.6 * vt), NB = 128, NY = 40, y0 = ylo - 0.04, dy = (1.08 - y0) / NY, rh = new Float32Array((NY + 1) * NB);
      let zf = 0;
      for (const P of HEAD_BASE) {
        const jy = Math.round((P[1] - y0) / dy); if (jy >= 0 && jy <= NY && Math.abs(P[1] - y0 - jy * dy) < 0.012) { const b = Math.floor((Math.atan2(P[0], P[2]) + PI) / TAU * NB) % NB, r = Math.hypot(P[0], P[2]), q = jy * NB + b; if (r > rh[q]) rh[q] = r; }
        if (Math.abs(P[1] - 0.62) < 0.02 && Math.abs(P[0]) < 0.1) zf = Math.max(zf, P[2]);
      }
      for (let jy = 0; jy <= NY; jy++) for (let pass = 0; pass < 6; pass++) for (let b = 0; b < NB; b++) { const q = jy * NB + b; if (!rh[q]) rh[q] = Math.max(rh[jy * NB + (b + 1) % NB], rh[jy * NB + (b + NB - 1) % NB]); }
      const head = (th, y) => { const f = clamp((y - y0) / dy, 0, NY), j0 = Math.min(NY - 1, Math.floor(f)), g = ((th + PI) / TAU * NB - 0.5 + NB) % NB, b0 = Math.floor(g) % NB, b1 = (b0 + 1) % NB, a = g - Math.floor(g), A = lerp(rh[j0 * NB + b0], rh[j0 * NB + b1], a), B = lerp(rh[(j0 + 1) * NB + b0], rh[(j0 + 1) * NB + b1], a); return lerp(A, B, f - j0); };
      const at = th => head(th, ylo) + Ts, X = (at(PI / 2) + at(-PI / 2)) / 2 + e, Zf = Math.min(at(0), zf + c(0.6)) + 0.3 * e, Zb = at(PI) + 0.4 * e;
      const r0 = new Float32Array(NB), sq = new Float32Array(NB);
      for (let b = 0; b < NB; b++) { const th = -PI + TAU * (b + 0.5) / NB, s = Math.abs(Math.sin(th)), co = Math.cos(th); r0[b] = Math.min(at(th), Math.hypot(Math.sin(th) * X, co * (co > 0 ? Zf : Zb))); sq[b] = Math.pow(Math.pow(s / X, 3.4) + Math.pow(Math.abs(co) / (co > 0 ? Zf : Zb), 3.4), -1 / 3.4); }
      k.box = { top, len: P => { const bw = shortSm(-0.1, 0.5, -P[2] / (Math.hypot(P[0], P[2]) || 1)); return lerp(1.5, Ts + (top - 0.9 + c(0.6)) * shortSm(ylo - 0.2, 0.95, P[1]), bw); }, inside(x, y, z) {
        if (y < ylo || y > top) return false;
        const th = Math.atan2(x, z), f = (th + PI) / TAU * NB - 0.5, b0 = (Math.floor(f) + NB) % NB, b1 = (b0 + 1) % NB, a = f - Math.floor(f), w = shortSm(ylo, ylo + 0.45, y);
        let R = lerp(lerp(r0[b0], r0[b1], a), lerp(sq[b0], sq[b1], a), w);
        if (y > top - rc) R -= rc - Math.sqrt(Math.max(0, rc * rc - (y - top + rc) ** 2));   // the corners of the top rounded a little
        return x * x + z * z < R * R; } };
    },
    T(P, N, D, k) { return shortRise(Math.max(k.c(0.16), Math.min(k.box.len(P), shortExit(P, N, k.box.inside, 0, 1.4))), D, lerp(lerp(1.2, 0.3, shortNape(P)), 4, shortSm(0.1, 0.45, P[2]))); },   // in front it stands straight up from the hairline, filling the corners above the temples
    coil(Q, t, k) { return Q[1] > k.box.top - k.c(0.3) ? 1 : t < k.c(0.4) ? 0.6 : 0; },   // on the top only the cut ends show; the clipped sides are a stubble
    tipsW(Q, t, k) { return shortSm(k.box.top - k.c(1.5), k.box.top - k.c(0.2), Q[1]); },
    flow(P, Q, k, u) { return [u, Q[1], 0, 0, 0]; } },
  // The 1980s mullet: short and spiky on top, short at the sides with the ears clear, and long behind, down past the collar.
  // Length: how long it is behind. Volume: how high and spiky the top is. Curl: waves in the long hair behind.
  mullet: { line: { front: 0.6, rec: 0.08, sb: 0.1, nape: -0.44, ear: 0.5 }, rough: 0.5, tip: [0.25, 0.4], hemTip: [3.5, 1], both: true, hang: { k: 0.3, tuck: 4, off: 0.8, wave: true, from: 1.95 },
    hem(a, k) { return lerp(k.lineY(a) + 0.06 + 3 * shortSm(1.95, 1.7, a), -1.2 - 1.9 * k.lt, shortSm(1.95, 2.6, a)); },   /* only behind the ears does it reach below the hairline */
    T(P, N, D, k) {
      const { c, vt } = k, a = Math.atan2(Math.abs(P[0]), P[2]), bk = shortSm(0, 0.15, k.lineY(a) - this.hem(a, k));   // bk: where the long hair behind starts
      let t = lerp(c(0.55), c(1.5 + 2.4 * vt), shortSm(0.3, 0.72, P[1]));
      t = lerp(t, Math.max(t, c(1.4)), bk * shortSm(0.6, 0.3, P[1]));
      const sp = Math.max(0, 1 - shortCells(P[0] / c(2.6), P[1] / c(2.6), P[2] / c(2.6)) / 0.7);   // spiky on top: the hair gelled into tufts
      t *= 1 + (0.12 + 0.3 * vt) * shortSm(0.35, 0.75, P[1]) * (sp - 0.3);
      return lerp(shortRise(t, D, 1.4), t, bk);
    },
    flow(P, Q, k, u) { const b = shortBackFlow(P), a = Math.atan2(Math.abs(P[0]), P[2]); return [u, Math.acos(clamp(P[1] / (Math.hypot(P[0], P[1], P[2]) || 1), -1, 1)), b[0], b[1], shortSm(0.45, 0.25, P[1]) * (1 - shortSm(1.9, 2.3, a))]; } },
  // The 1980s slicked-back cut: all of it combed straight back from the forehead with gel, no parting, the front standing up a
  // little in a roll, the comb's furrows showing, short at the nape. Length: how long it is on top. Volume: the roll in front.
  // Curl: how deep the furrows are.
  slickback: { line: { front: 0.6, rec: 0.12, sb: 0.12, nape: -0.44, ear: 0.5 }, rough: 0.2, tip: [0.3, 0.5], napeTip: [1, 1],
    T(P, N, D, k) {
      const { c, lt, vt, ct } = k, sm = shortSm, g = shortG, f = shortBackFlow(P);
      let t = lerp(c(0.4), c(0.7 + 1.1 * sm(0, 0.6, lt)), sm(0.25, 0.7, P[1]));
      t += c(0.5 + 1.8 * vt) * g(P[2], 0.5, 0.25) * sm(0.45, 0.7, P[1]) * g(P[0], 0, 0.45);   // the roll in front
      t = lerp(t, c(0.12), sm(-0.05, -0.45, P[1]) * sm(0.1, -0.5, P[2]));
      t += c(0.05 + 0.2 * ct) * (0.5 + 0.5 * Math.sin(f[0] * 80 + 3 * shortNoise(f[0] * 6, f[1] * 3, 0.5))) * sm(0.2, 0.6, P[1]);   // the furrows of the comb, not quite even
      return shortRise(t, D, lerp(lerp(1.6, 0.12, shortNape(P)), 2.2, sm(0.2, 0.5, P[2])));   // in front it rises from the hairline as a roll
    },
    flow(P) { const b = shortBackFlow(P); return [b[0], b[1], 0, 0, 0]; } },
};
function shortHair(H, o) {
  const C = SHORT_CUTS[H.cut], sm = shortSm, { hr, hs, hq } = o, base = HEAD_BASE, NU = 200, NV = 240, W = NU + 1, n = base.length, NOR = shortNormals();
  const c = cm => cm / hr, k = { c, lt: clamp((H.len - 3) / 72, 0, 1), vt: clamp(H.vol / 100, 0, 1), ct: clamp(H.curl / 100, 0, 1), hq, xp: (C.part || 0) * hq.hW };
  // the ear's root on the head, as headMesh places the ear (its top leans back): 1 on its rim
  const E = { y: -0.06, z: -0.08 * hq.hD, ry: 0.22 * hq.hEar, rz: 0.125 * hq.hEar }, cs = Math.cos(0.2), sn = Math.sin(0.2);
  k.earD = P => { const dy = P[1] - E.y, dz = P[2] - E.z; return Math.hypot((dy * cs - dz * sn) / E.ry, (dy * sn + dz * cs) / E.rz, (Math.abs(P[0]) - 0.75 * hq.hW) / 0.3); };
  // the hairline: straight across the forehead, the temples cut back a little, straight down the front of the sideburn,
  // round the ear and down to the nape
  const L = C.line; k.lineY = a => { let y = L.front + L.rec * shortG(a, 0.8, 0.2); y = lerp(y, L.sb, sm(...(L.sbA || [0.95, 1.3]), a)); return lerp(y, L.nape, sm(1.75, 2.7, a)); };
  if (C.pre) C.pre(k);
  const hang = !!C.hang && !o.hooded;
  // How far inside the hairline each point of the scalp lies, measured over the scalp. Next to the line it is the height
  // above it divided by how steeply that height changes there; further off, the shortest way over the grid to those points.
  const f = new Float32Array(n), D = new Float32Array(n).fill(9);
  for (let q = 0; q < n; q++) { const P = base[q]; f[q] = Math.min(P[1] - k.lineY(Math.atan2(Math.abs(P[0]), P[2])), (k.earD(P) - 1) * 0.12 - c(L.ear)); }
  const dist = (a, b) => Math.hypot(base[a][0] - base[b][0], base[a][1] - base[b][1], base[a][2] - base[b][2]), at = (i, j) => j * W + ((i % NU) + NU) % NU;
  for (let j = 0; j <= NV; j++) for (let i = 0; i < NU; i++) {
    const q = j * W + i, il = at(i - 1, j), ir = at(i + 1, j), jd = j ? q - W : q, ju = j < NV ? q + W : q;
    if (Math.sign(f[il]) === Math.sign(f[q]) && Math.sign(f[ir]) === Math.sign(f[q]) && Math.sign(f[jd]) === Math.sign(f[q]) && Math.sign(f[ju]) === Math.sign(f[q])) continue;   // only beside the line
    const du = dist(il, ir), dv = dist(jd, ju); D[q] = Math.abs(f[q]) / Math.max(0.2, Math.hypot(du > 1e-6 ? (f[ir] - f[il]) / du : 0, dv > 1e-6 ? (f[ju] - f[jd]) / dv : 0));
  }
  const EL = new Float32Array(4 * n);   // the lengths of the four edges from each point: right, up-right, up, up-left
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const q = j * W + i; EL[4 * q] = dist(q, at(i + 1, j)); EL[4 * q + 1] = dist(q, at(i + 1, j + 1)); EL[4 * q + 2] = dist(q, q + W); EL[4 * q + 3] = dist(q, at(i - 1, j + 1)); }
  const relax = (q, r, e) => { if (D[r] + e < D[q]) D[q] = D[r] + e; };
  for (let pass = 0; pass < 3; pass++) {   // sweeps forwards and back over the grid, each point taking the nearer of its own and its neighbours' distances
    for (let j = 0; j <= NV; j++) for (let s = 0; s < 2; s++) for (let i = 0; i < NU; i++) { const q = j * W + i;
      if (s === 0) { relax(q, at(i - 1, j), EL[4 * at(i - 1, j)]); if (j) { relax(q, at(i, j - 1), EL[4 * at(i, j - 1) + 2]); relax(q, at(i - 1, j - 1), EL[4 * at(i - 1, j - 1) + 1]); relax(q, at(i + 1, j - 1), EL[4 * at(i + 1, j - 1) + 3]); } }
      else { const ii = NU - 1 - i, qq = j * W + ii; relax(qq, at(ii + 1, j), EL[4 * qq]); } }
    for (let j = NV; j >= 0; j--) for (let s = 0; s < 2; s++) for (let i = 0; i < NU; i++) { const ii = s ? i : NU - 1 - i, q = j * W + ii;
      if (s === 0) { relax(q, at(ii + 1, j), EL[4 * q]); if (j < NV) { relax(q, at(ii, j + 1), EL[4 * q + 2]); relax(q, at(ii + 1, j + 1), EL[4 * q + 1]); relax(q, at(ii - 1, j + 1), EL[4 * q + 3]); } }
      else relax(q, at(ii - 1, j), EL[4 * at(ii - 1, j)]); }
  }
  for (let j = 0; j <= NV; j++) { D[j * W + NU] = D[j * W]; for (let i = 0; i <= NU; i++) { const q = j * W + i; if (f[q] < 0) D[q] = -D[q]; } }
  // how thick the hair is: the cut's own, pressed flat under a hat above its band, and only a thin layer under a hood
  const T = new Float32Array(n), hat = o.hat, Nq = [0, 0, 0], DIR = C.center ? new Float32Array(3 * n) : NOR;
  for (let q = 0; q < n; q++) {
    const P = base[q]; if (!hang && D[q] < -0.3) continue;
    if (C.center) { const o3 = C.center, x = P[0] - o3[0], y = P[1] - o3[1], z = P[2] - o3[2], l = Math.hypot(x, y, z) || 1; Nq[0] = x / l; Nq[1] = y / l; Nq[2] = z / l; DIR[3 * q] = Nq[0]; DIR[3 * q + 1] = Nq[1]; DIR[3 * q + 2] = Nq[2]; }   // thick hair goes straight out from a point inside the head, so it cannot fold over itself where the scalp curves in
    else { Nq[0] = NOR[3 * q]; Nq[1] = NOR[3 * q + 1]; Nq[2] = NOR[3 * q + 2]; }
    let t = C.T(P, Nq, D[q], k, hang ? P[1] - C.hem(Math.atan2(Math.abs(P[0]), P[2]), k) : 9); if (!(t >= 0)) t = 0;
    if (hat) t = Math.min(t, c(0.25) + 0.7 * Math.max(0, hat.band(P[0], P[2]) - 0.02 - P[1]));   // flat under the hat, and below its edge coming out again only gradually, as hair squashed under a hat does
    if (o.hooded) t = Math.min(t, c(0.18)) * sm(0, c(0.3), D[q]);
    T[q] = t;
  }
  // where the hair lies: off the scalp by its thickness; and for a cut that hangs, from where the head turns in below the
  // crown, straight down, drawn in a little to the neck, kept off the head, the neck and the shoulders
  const pos = new Float32Array(3 * n), hd = new Float32Array(n).fill(-1), colA = new Float32Array(W);
  for (let q = 0; q < n; q++) for (let a = 0; a < 3; a++) pos[3 * q + a] = base[q][a] + DIR[3 * q + a] * T[q];
  if (hang) {
    const HG = C.hang, qi = o.quat.clone().invert(), Uv = new THREE.Vector3(0, 1, 0).applyQuaternion(qi), U = [Uv.x, Uv.y, Uv.z], rad = hwRad(), V = new THREE.Vector3();
    const toFig = X => V.set(X[0] * hr, X[1] * hr + o.hy, X[2] * hr + 0.5).multiplyScalar(hs).applyQuaternion(o.quat).add(o.pos);
    const toHead = p => { V.copy(p).sub(o.pos).divideScalar(hs).applyQuaternion(qi); return [V.x / hr, (V.y - o.hy) / hr, (V.z - 0.5) / hr]; };
    const up = X => X[0] * U[0] + X[1] * U[1] + X[2] * U[2], across = (X, h) => [X[0] - U[0] * h, X[1] - U[1] * h, X[2] - U[2] * h];
    const step = 0.03, tuck = c(HG.tuck), offH = c(0.5), offB = 0.7 + HG.off;
    for (let i = 0; i <= NU; i++) {
      let hanging = false, h0 = 0, rho = 0, d = 0, dir = null, prev = null;
      for (let j = 0; j <= NV; j++) {
        const q = j * W + i; let X = [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]];
        if (!hanging && prev && base[q][1] < 0.3) {
          const hx = up(X), hp = up(prev), rx = Math.hypot(...across(X, hx)), rp = Math.hypot(...across(prev, hp));
          if ((hx > hp || rx < rp - HG.k * (hp - hx)) && Math.atan2(Math.abs(prev[0]), prev[2]) > (HG.from || 0)) { hanging = true; h0 = hp; rho = rp; const a = across(prev, hp); dir = a.map(v => v / (rp || 1)); colA[i] = Math.atan2(Math.abs(prev[0]), prev[2]); }
        }
        if (hanging) {
          d += step; rho = Math.max(0, rho - HG.k * (1 - sm(0, tuck, d)) * step); let h = h0 - d;
          X = [U[0] * h + dir[0] * rho, U[1] * h + dir[1] * rho, U[2] * h + dir[2] * rho];
          for (let it = 0; it < 2; it++) { const r = Math.hypot(...X), R = rad(Math.atan2(X[0], X[2]), Math.acos(clamp(X[1] / (r || 1), -1, 1))) + offH; if (r < R) { rho = Math.sqrt(Math.max(rho * rho, R * R - h * h)); X = [U[0] * h + dir[0] * rho, U[1] * h + dir[1] * rho, U[2] * h + dir[2] * rho]; } }   // off the head
          if (HG.ears) { const xe = 0.75 * hq.hW, w = sm(2.4, 1.0, k.earD([Math.sign(X[0]) * xe, X[1], X[2]])), xm = xe + c(2.2) * w; if (w > 0 && Math.abs(X[0]) < xm) { X[0] = Math.sign(X[0] || 1) * xm; h = up(X); rho = Math.hypot(...across(X, h)); } }   // and off the ears
          const p = toFig(X); if (p.y < o.yTop) { const rr = Math.hypot(p.x, p.z), R = o.bodyAt(Math.atan2(p.x, p.z), p.y) + offB; if (rr < R) { const s = R / Math.max(rr, 1e-3); p.x *= s; p.z *= s; X = toHead(p); h = up(X); rho = Math.hypot(...across(X, h)); } }   // off the neck, the shoulders and the back
          if (HG.wave) { const w = c(0.2 + 1.1 * k.ct) * (HG.waveA ?? 1) * sm(0, c(4), d) * (0.5 + 0.5 * Math.sin(d / c(HG.waveL || 4.5) * TAU + i * 0.21)) + c(0.7) * sm(0, c(6), d) * shortNoise(i * 0.09, 0.5, 2.5); X = [X[0] + dir[0] * w, X[1] + dir[1] * w, X[2] + dir[2] * w]; }   // waves, and the hair falling apart into clumps
          hd[q] = d; pos[3 * q] = X[0]; pos[3 * q + 1] = X[1]; pos[3 * q + 2] = X[2];
        }
        prev = X;
      }
    }
    // each column hangs on its own: smoothed across, so the hanging hair is one even surface
    for (let pass = 0; pass < 3; pass++) for (let j = 1; j <= NV; j++) { const row = pos.slice(3 * j * W, 3 * (j + 1) * W); for (let i = 0; i <= NU; i++) { const q = j * W + i, l = i ? i - 1 : NU - 1, r = i < NU ? i + 1 : 1; if (hd[q] < 0 || hd[j * W + l] < 0 || hd[j * W + r] < 0) continue; for (let a = 0; a < 3; a++) pos[3 * q + a] = (row[3 * l + a] + 2 * row[3 * i + a] + row[3 * r + a]) / 4; } }
  }
  // colour, combing, and how far each point lies inside the hair's edge: its hairline, or for a cut that hangs, its hem
  const col = new Float32Array(4 * n), flow = new Float32Array(4 * n), look = new Float32Array(4 * n), inR = new Uint8Array(n), fuzz = C.fuzz && !o.hooded ? new Float32Array(n) : null;
  const c1 = new THREE.Color(H.c1), c2 = new THREE.Color(H.c2), skinC = new THREE.Color(S.skin.c), tmp = new THREE.Color();
  for (let i = 0; i <= NU; i++) {
    let last = null;
    for (let j = 0; j <= NV; j++) {
      const q = j * W + i, P = base[q], Q = [pos[3 * q], pos[3 * q + 1], pos[3 * q + 2]], hrow = hd[q] >= 0, a = hrow ? colA[i] : Math.atan2(Math.abs(P[0]), P[2]), t = hrow ? c(1.5) : T[q];
      let dA = D[q], tw = C.tip; if (hang) { const dh = Q[1] - C.hem(a, k); if (!(C.both && !hrow && D[q] > dh)) { dA = dh; tw = C.hemTip; } }
      if (tw === C.tip && C.napeTip && !hrow) { const nw = shortNape(P); tw = [lerp(tw[0], C.napeTip[0], nw), lerp(tw[1], C.napeTip[1], nw)]; }   // a clipped nape fades out
      const w = c(tw[0]); inR[q] = dA > -2 * w ? 1 : 0;
      let fl; if (!hrow) { const u = i / NU * TAU * 0.8; fl = C.flow ? C.flow(P, Q, k, u) : [u, Math.acos(clamp(P[1] / (Math.hypot(P[0], P[1], P[2]) || 1), -1, 1)), 0, 0, 0]; if (k.ct) fl[0] += 0.02 * k.ct * Math.sin(fl[1] * 40); last = fl; } else fl = [last[0], last[1] + hd[q], last[2], last[3] + hd[q], last[4]];
      flow[4 * q] = fl[0]; flow[4 * q + 1] = fl[1]; flow[4 * q + 2] = fl[2]; flow[4 * q + 3] = fl[3];
      look[4 * q] = fl[4]; look[4 * q + 1] = typeof C.coil === 'function' ? C.coil(Q, t, k) : C.coil || 0; look[4 * q + 2] = C.rough; look[4 * q + 3] = tw === C.hemTip ? tw[1] : -tw[1];
      tmp.copy(H.mix === 'split' && Q[0] > k.xp ? c2 : c1);
      if (H.mix === 'streaks') tmp.lerp(c2, 0.7 * sm(0.62, 0.8, shortNoise(fl[0] * 26, fl[1] * 0.6, 0.3)));   // fine streaks along the strands
      if (H.mix === 'tips') tmp.lerp(c2, hrow ? sm(0, c(14), hd[q]) : C.tipsW ? C.tipsW(Q, t, k) : sm(c(0.4), c(3.5), t));   // the ends lighter: the longer the hair, the more
      tmp.multiplyScalar(0.9 + 0.14 * shortNoise(Q[0] * 6, Q[1] * 6, Q[2] * 6) + (C.clumps || 0) * (shortNoise(Q[0] * 22, Q[1] * 22, Q[2] * 22) - 0.5));   // (curls bunch together into clumps, lighter and darker)
      if (C.scalp && !hrow) tmp.lerp(skinC, 0.75 * C.scalp(P, k));   // a parting: a fine line of scalp
      const clip = hrow ? 0 : sm(c(0.45), c(0.08), t) * sm(0.6, 0.2, P[2] / (Math.hypot(P[0], P[1], P[2]) || 1));   // where it is clipped close at the sides and behind
      if (clip) { tmp.multiplyScalar(1 - 0.15 * clip).lerp(skinC, 0.05 * clip); look[4 * q + 2] = lerp(C.rough, 0.9, clip); }   // it is a dense, dark, matt stubble of the hair's own colour, the scalp only just showing
      col[4 * q] = tmp.r; col[4 * q + 1] = tmp.g; col[4 * q + 2] = tmp.b; col[4 * q + 3] = clamp(0.5 + 0.5 * dA / w, -1, 1.5);
      if (fuzz) fuzz[q] = c(C.fuzz * (0.7 + 0.6 * k.ct)) * sm(c(0.3), c(2), t);
    }
  }
  const idx = []; for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, cc = a + W, d = cc + 1; if (inR[a] && inR[b] && inR[cc] && inR[d]) idx.push(a, b, d, a, d, cc); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setAttribute('aFlow', new THREE.BufferAttribute(flow, 4)); g.setAttribute('aLook', new THREE.BufferAttribute(look, 4)); g.setIndex(idx); g.computeVertexNormals();
  { const Nn = g.attributes.normal; for (let j = 0; j <= NV; j++) { const a = j * W, b = a + NU, x = Nn.getX(a) + Nn.getX(b), y = Nn.getY(a) + Nn.getY(b), z = Nn.getZ(a) + Nn.getZ(b), l = Math.hypot(x, y, z) || 1; Nn.setXYZ(a, x / l, y / l, z / l); Nn.setXYZ(b, x / l, y / l, z / l); } }   // the first and last columns are the same line on the head: one shading there
  const G = new THREE.Group(); G.scale.setScalar(hr); G.position.set(0, o.hy, 0.5); G.add(new THREE.Mesh(g, shortMat()));
  if (fuzz) { g.setAttribute('aFuzz', new THREE.BufferAttribute(fuzz, 1)); const fm = new THREE.InstancedMesh(g, shortFuzzMat(), SHORT_FZ_N), I = new THREE.Matrix4(); for (let i = 0; i < SHORT_FZ_N; i++) fm.setMatrixAt(i, I); G.add(fm); }
  if (C.extra && !o.hooded) for (const geo of C.extra(k, shortCtx(H, o, k, pos, DIR, C))) G.add(new THREE.Mesh(geo, shortMat()));   // what is pinned up or hangs apart from the rest: buns, coils, ringlets (ui-03b-hair-old.js)
  return { cap: G, locks: new THREE.Mesh(new THREE.BufferGeometry(), hairMat()) };
}
function buildHair(H, o) {   // H: the hair settings; o: { hr, hy, hs, pos, quat, hq, bodyAt(th, y), yTop, yLow, hooded, hat }
  if (H.cut === 'slick') return slickHair(H, o);
  if (SHORT_CUTS[H.cut]) return shortHair(H, o);
  const sm = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let sd = 20261128; const rnd = () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const { hr, hy, hs, hq } = o, NU = 200, NV = 240, W = NU + 1, base = HEAD_BASE, curl = H.curl / 100, vol = H.vol / 100;
  const c1 = new THREE.Color(H.c1), c2 = new THREE.Color(H.c2), tmp = new THREE.Color();
  // where hair grows: above a hairline that runs from the forehead down in front of the ear and round to the nape
  const above = P => { const a = Math.atan2(Math.abs(P[0]), P[2]); return P[1] - lerp(lerp(0.6, -0.02, sm(0.75, 1.45, a)), -0.42, sm(1.5, 2.5, a)); }, grows = P => above(P) > 0;
  // Feathered layers (the shag of the early 1980s): the crown is cut shorter and stands off the head, the hair at the temples is
  // swept back off the face, a short wispy fringe falls forward over the forehead to the brows, and only the hair at the back
  // keeps the whole length, with ragged ends. Where the fringe parts from the crown the scalp would show between them, so the
  // cap under the locks is drawn as hair lying flat, combed out from the crown.
  const shag = H.cut === 'shag';
  // the scalp cap
  const cap = new THREE.BufferGeometry(), cp = new Float32Array(base.length * 3), cc = new Float32Array(base.length * 4), cu = new Float32Array(base.length * 2), ci = [], inR = new Uint8Array(base.length);
  for (let k = 0; k < base.length; k++) { const P = base[k]; const ab = above(P); cp[3 * k] = P[0] * 1.02; cp[3 * k + 1] = P[1] * 1.02; cp[3 * k + 2] = P[2] * 1.02; inR[k] = ab > -0.06 ? 1 : 0; tmp.copy(H.mix === 'split' && P[0] > 0 ? c2 : c1).multiplyScalar(shag ? 0.9 : 0.8);
    cu[2 * k] = Math.atan2(P[0], P[2]) / TAU * 14; cu[2 * k + 1] = 0.1 + 0.5 * Math.acos(clamp(P[1] / (Math.hypot(P[0], P[1], P[2]) || 1), -1, 1)) / PI; cc[4 * k] = tmp.r; cc[4 * k + 1] = tmp.g; cc[4 * k + 2] = tmp.b; cc[4 * k + 3] = clamp(0.5 + ab * 14, 0, 1); }   // the fourth value fades the cap out at the hairline, so its edge is a smooth line and not the steps of the mesh
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (inR[a] && inR[b] && inR[c] && inR[d]) ci.push(a, b, d, a, d, c); }
  cap.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cap.setAttribute('color', new THREE.BufferAttribute(cc, 4)); if (shag) cap.setAttribute('uv', new THREE.BufferAttribute(cu, 2)); cap.setIndex(ci); cap.computeVertexNormals();
  const capMesh = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, alphaTest: 0.5, ...(shag ? { map: hairMat().map } : {}) })); capMesh.scale.setScalar(hr); capMesh.position.set(0, hy, 0.5);
  // head space <-> the figure's space
  const qi = o.quat.clone().invert(), V = new THREE.Vector3(), ctr = new THREE.Vector3(0, hy, 0.5);
  const out = P => V.set(P[0] * hr, P[1] * hr + hy, P[2] * hr + 0.5).multiplyScalar(hs).applyQuaternion(o.quat).add(o.pos);
  const A = 0.76 * hq.hW + 0.05, B = 1.04, C = 0.9 * hq.hD;
  const pos = [], col = [], uv = [], idx = [], dir = [], up = [];
  const amp = 3.2 * curl * (1 - 0.7 * curl), lam = lerp(17, 2.4, Math.pow(curl, 0.7)), ramp = lerp(10, 1.2, curl), shrink = 1 / Math.sqrt(1 + Math.pow(TAU * amp * 0.7 / lam, 2));
  const kg = 0.5 - 0.24 * vol, ds = Math.max(H.len / 110, Math.min(Math.max(1, H.len / 46), lam / 7)), wide = 1.5 + 0.5 * vol;
  const N = shag ? 2100 : 1700, t = new THREE.Vector3(), n = new THREE.Vector3(), bn = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3(), prev = new THREE.Vector3(), q = new THREE.Vector3(), w = new THREE.Vector3(), hc = out([0, 0, 0]).clone();
  for (let k = 0; k < N; k++) {
    const dy = 1 - 2 * (k + 0.5) / N, rr = Math.sqrt(1 - dy * dy), al = k * 2.399963, dx = rr * Math.cos(al), dz = rr * Math.sin(al);
    const j = Math.round(Math.acos(dy) / PI * NV), i = Math.round((((-Math.atan2(dx, dz) / TAU) % 1) + 1) % 1 * NU), P = base[j * W + i];
    const r1 = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd(), r5 = rnd();
    if (!P || !grows(P)) continue;
    const side = Math.abs(P[0]) < 0.05 ? (r1 < 0.5 ? -1 : 1) : Math.sign(P[0]);
    // shag: what part of the head the lock grows from. fringe: the front of the top, between the temples, combed forward and down
    // over the forehead; wing: the temples, swept back off the face; crown: the top. Each is cut to its own length.
    const fringe = shag && Math.abs(P[0]) < 0.4 && P[2] > 0.25 && P[1] < 0.9, wing = shag && !fringe && P[2] > 0.05 && P[1] < 0.75, crown = shag && !fringe ? sm(0.6, 0.95, P[1]) : 0;
    // under a hat (o.hat: the band it rests on, and the head's reach in each direction) the hair is pressed flat to the
    // scalp above the band, and stands off the head again only a little way below it
    const hat = o.hat, flat = hat ? hwSm(0.02, 0.4, hat.band(P[0], P[2]) - P[1]) : 1;
    const off = 0.3 + ((fringe ? 0.3 + 0.6 * r2 : 0.3 + (3.2 * vol + 1.2 * curl) * Math.pow(r2, 1.4) * (1 + 0.4 * crown)) - 0.3) * flat;
    const two = H.mix === 'split' ? side > 0 : H.mix === 'streaks' ? r3 < 0.28 : false, shade = 0.94 + 0.12 * r4;
    p.copy(out(P)); n.set(P[0] / (A * A), P[1] / (B * B), P[2] / (C * C)).normalize().applyQuaternion(o.quat);
    const fr = sm(-0.45, 0.15, P[2]); v.set(side * (0.15 + 0.75 * fr), -0.35, -0.25 - 0.8 * (1 - fr));
    if (fringe) v.set(side * 0.25 * Math.abs(P[0]) / 0.4 + 0.3 * (r3 - 0.5), -0.5, 0.7);   // forward and down, over the hairline
    else if (wing) v.set(side * 0.75, 0, -0.75);   // back off the face
    else if (shag) v.x += 0.5 * (r3 - 0.5) * crown;   // tousled: no sharp parting
    v.applyQuaternion(o.quat); v.addScaledVector(n, -v.dot(n)).normalize(); p.addScaledVector(n, 0.15);   // combed sideways from the parting in front, straight back and down behind the crown, along the scalp, from a root a little off it
    const cutTo = !shag ? 1 : fringe ? 0.5 : (lerp(wing ? 0.78 : 1, 0.62, crown) * (0.72 + 0.34 * r5) / (0.82 + 0.18 * r5)), browY = 0.24 + 0.14 * r5;   // layered: the shorter the higher it grows; ragged ends
    const L = H.len * cutTo * (0.82 + 0.18 * r5) * shrink, steps = Math.max(2, Math.ceil(L / ds)), path = [p.clone()], free = [flat];
    for (let m = 0; m < steps; m++) {
      prev.copy(p); v.y -= kg * ds; v.normalize(); p.addScaledVector(v, ds);
      q.copy(p).sub(o.pos).divideScalar(hs).applyQuaternion(qi).sub(ctr).divideScalar(hr);   // against the head, a little off it
      if (fringe && q.y < browY && path.length > 2) break;   // the fringe is cut at the brows
      if (!fringe || q.y < browY + 0.05) { const keep = 0.66 * A * sm(0, 0.3, q.z) * sm(0.7, 0.45, q.y); if (Math.abs(q.x) < keep) q.x = side * keep; }   // the face stays clear: hair that would fall across it is held to the side, as a curtain beside the cheek
      const a2 = A + off / hr, b2 = B + off / hr, c2e = C + off / hr, e = Math.sqrt(q.x * q.x / (a2 * a2) + q.y * q.y / (b2 * b2) + q.z * q.z / (c2e * c2e));
      const held = fringe && e > 1 && q.y > browY;   // the fringe lies on the forehead, or it stood out from it like the peak of a cap
      const moved = e < 1 || q.z > 0 || held; if (e < 1 || held) q.multiplyScalar(1 / e); if (moved) { p.copy(q).multiplyScalar(hr).add(ctr).applyQuaternion(o.quat).multiplyScalar(hs).add(o.pos); }
      let fr2 = 1; if (hat) { const yb = hat.band(q.x, q.z); fr2 = hwSm(-0.04, -0.3, q.y - yb); if (q.y > yb - 0.04) { const l = q.length() || 1; q.multiplyScalar((hat.rad(Math.atan2(q.x, q.z), Math.acos(clamp(q.y / l, -1, 1))) + 0.3 / hr) / l); p.copy(q).multiplyScalar(hr).add(ctr).applyQuaternion(o.quat).multiplyScalar(hs).add(o.pos); } }
      if (p.y < o.yTop) { const r = Math.hypot(p.x, p.z), R = o.bodyAt(Math.atan2(p.x, p.z), p.y) + 0.7 + off; if (r < R) { if (r < 1e-3) p.z = -R; else { p.x *= R / r; p.z *= R / r; } } }   // against the neck, shoulders and body
      v.copy(p).sub(prev); const l = v.length(); if (l < 1e-4) v.set(0, -1, 0); else v.multiplyScalar(1 / l);
      path.push(p.clone()); free.push(fr2);
    }
    const ph = TAU * (r1 * curl * curl + 0.15 * r3), i0 = pos.length / 3, u0 = Math.floor(r4 * 4) / 4, mid = [], midN = [];
    for (let m = 0; m < path.length; m++) {
      const a = path[Math.max(0, m - 1)], b = path[Math.min(path.length - 1, m + 1)], c = path[m], sLen = m * ds, f = m / (path.length - 1);
      t.copy(b).sub(a).normalize(); n.set(c.x, c.y - Math.min(c.y, hc.y), c.z - hc.z * sm(hc.y - 2 * hr, hc.y - hr, c.y)).normalize(); bn.crossVectors(t, n).normalize(); n.crossVectors(bn, t).normalize();
      const psi = TAU * sLen / lam + ph, am = amp * sm(0, ramp, sLen) * free[m], tw = 0;
      q.copy(c).addScaledVector(bn, am * 0.9 * Math.cos(psi)).addScaledVector(n, am * lerp(0.2, 0.6, sm(0.4, 0.8, curl)) * (1 + Math.sin(psi)));   // waves swing mostly sideways; ringlets also come out and in
      w.copy(bn).multiplyScalar(Math.cos(tw)).addScaledVector(n, Math.sin(tw)).multiplyScalar(0.5 * wide * (1 - 0.6 * sm(0.8, 1, f)));
      pos.push(q.x - w.x, q.y - w.y, q.z - w.z, q.x + w.x, q.y + w.y, q.z + w.z); mid.push(q.clone()); midN.push(n.clone());
      tmp.copy(two ? c2 : c1); if (H.mix === 'tips') tmp.lerp(c2, sm(0.35, 0.8, f)); tmp.multiplyScalar(shade);
      col.push(tmp.r, tmp.g, tmp.b, tmp.r, tmp.g, tmp.b); uv.push(u0, f, u0 + 0.25, f);
      if (m) { const e0 = i0 + 2 * (m - 1); idx.push(e0, e0 + 1, e0 + 3, e0, e0 + 3, e0 + 2); }
    }
    for (let m = 0; m < mid.length; m++) { t.copy(mid[Math.min(mid.length - 1, m + 1)]).sub(mid[Math.max(0, m - 1)]).normalize(); dir.push(t.x, t.y, t.z, t.x, t.y, t.z); const o = midN[m]; up.push(o.x, o.y, o.z, o.x, o.y, o.z); }   // the lock's direction as drawn, waves and all, and its way out from the head, for the shine across it (hairShine)
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('hairT', new THREE.Float32BufferAttribute(dir, 3)); g.setAttribute('hairN', new THREE.Float32BufferAttribute(up, 3)); g.setIndex(idx); g.computeVertexNormals();
  return { cap: capMesh, locks: new THREE.Mesh(g, hairMat()) };
}
const HAND_D = PI / 180, deg = a => a.map(v => v * HAND_D);   // the fingers themselves are SF.HAND_FINGERS (shared-01c-hand.js)
// Where a hand sits: its wrist, its axes and its scale (a hand is drawn 19.15 cm from the wrist to the tip of the middle
// finger, held flat). The arm's side axis points away from the body on both arms, so the palm is turned to face it; the right
// hand is the left one mirrored.
// The hand is placed in the forearm's own frame, and bent at the wrist in its own: bend(geometry) turns the points past the
// wrist (the forearm's cuff, which is part of the drawn hand, stays), bend(group) turns a group of bones as a whole. The
// turn, in the hand's frame (palm +x, fingers +y, thumb +z on both hands), is the body's: wrist towards the palm, then
// wristSide towards the thumb. specs: the fingers for this hand's curl and ring.
function handPlace(b, sgn) {
  const f = b.handFrame(sgn, false), kh = b.handLen / 19.15, xA = new THREE.Vector3(...f.x), yA = new THREE.Vector3(...f.y), zA = new THREE.Vector3().crossVectors(xA, yA);
  const om = b.pose('wrist', sgn) * HAND_D, si = b.pose('wristSide', sgn) * HAND_D, specs = SF.handFingers(b.pose('fingers', sgn), b.pose('fingerRing', sgn));
  // a point of the hand, turned: towards the thumb about the palm's normal (y into z), then the whole towards the palm (y into x)
  const turn = (v, k) => { const a = om * k, c = si * k, y = v[1] * Math.cos(c) - v[2] * Math.sin(c), z = v[1] * Math.sin(c) + v[2] * Math.cos(c);
    return [v[0] * Math.cos(a) + y * Math.sin(a), -v[0] * Math.sin(a) + y * Math.cos(a), z]; };
  const bend = o => {
    if (!om && !si) return o;
    if (o.isGroup) { const ex = turn([1, 0, 0], 1), ey = turn([0, 1, 0], 1), ez = turn([0, 0, 1], 1); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...ex), new THREE.Vector3(...ey), new THREE.Vector3(...ez))); return o; }
    const P = o.geometry.attributes.position, N = o.geometry.attributes.normal;
    for (let i = 0; i < P.count; i++) { const y = P.getY(i); if (y < -1.5) continue; const k = smooth(-1.5, 1, y), p = turn([P.getX(i), y, P.getZ(i)], k), n = turn([N.getX(i), N.getY(i), N.getZ(i)], k); P.setXYZ(i, ...p); N.setXYZ(i, ...n); }
    P.needsUpdate = N.needsUpdate = true; return o;
  };
  return { kh, specs, bend, put: o => { o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, yA, zA)); o.position.set(...f.c); o.scale.set(kh, kh, kh * sgn); return o; } };
}
// What the x-ray shows inside a hand: wrist bones, the five bones of the palm, and the finger bones between their joints.
// robot: thick shells with a ball at each joint and a solid palm, in place of bones.
function handBones(mat, robot, specs = SF.HAND_FINGERS) {
  const G = new THREE.Group(), add = (geo, p, s) => { const m = new THREE.Mesh(geo, mat); m.userData.keepGeo = true; m.position.set(...p); m.scale.set(...s); G.add(m); return m; }, knob = (p, r) => add(SPHERE, p, [r, r, r]);
  const bone = (a, c, ra, rc, gap) => {   // a shaft between two joints, thickened at both ends
    const A = new THREE.Vector3(...a), C = new THREE.Vector3(...c), d = C.clone().sub(A), L = d.length(); d.normalize(); const P = A.clone().addScaledVector(d, gap), len = L - 2 * gap, m = add(HAND_SEG, P.toArray(), [(ra + rc) / 2, len, (ra + rc) / 2]); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d);
    if (!robot) { knob(P.toArray(), ra * 1.25); knob(P.clone().addScaledVector(d, len).toArray(), rc * 1.2); }
  };
  if (!HAND_SEG) HAND_SEG = new THREE.CylinderGeometry(0.9, 1, 1, 16, 1).translate(0, 0.5, 0);
  if (robot) add(SPHERE, [0.1, 5.2, 0.05], [0.8, 4.1, 2.9]);
  else for (const [yy, zs] of [[0.35, [-1.25, -0.42, 0.42, 1.25]], [1.45, [-1.2, -0.4, 0.4, 1.2]]]) for (const z of zs) add(SPHERE, [0, yy, z], [0.52, 0.58, 0.5]);
  for (let n = 0; n < 5; n++) {
    const J = SF.fingerJoints(specs[n]), spec = specs[n], thin = i => Math.min(spec[4][i], 1);
    const last = J.length - 1, tip = J[last - 1].map((c, i) => lerp(c, J[last][i], robot ? 0.86 : 0.82)); J[last] = tip;   // the flesh goes on past the last bone
    if (n < 4 && !robot) bone([0, 2.0, [0.95, 0.35, -0.35, -0.95][n]], J[0].map((c, i) => c + (i === 1 ? -0.1 : 0)), 0.36, 0.42, 0.12);
    for (let i = 0; i < last; i++) { const r = robot ? thin(i) * 0.72 : Math.min(0.4, thin(i + 1) * 0.5); bone(J[i], J[i + 1], r, r * 0.88, robot ? thin(i) * 0.5 : 0.1); if (robot) knob(J[i], thin(i) * 0.78); }
    if (robot) knob(J[last], thin(last) * 0.6);
  }
  return G;
}
let HAND_SEG = null;
// The hand: one continuous surface, not bones pushed together, a little curled as a resting hand is. The bones are round cones in
// the frame of handPlace, 19.15 cm long; they are melted into each other (a smooth minimum of their distances) and the surface is read off a grid
// (surface nets), once. The forearm's last HAND_CUFF cm are part of it, so there is no seam at the wrist either.
const HAND_SMOOTH = new Map(); const HAND_CUFF = 16, HAND_R0 = 3;   // HAND_R0: the forearm's radius at the top of the kept copy
const handArmA = y => lerp(HAND_R0, 2.1, smooth(-16, 0.3, y)), handArmB = y => lerp(HAND_R0, 2.7, smooth(-16, 0.3, y));   // its half thickness and half width on down to the wrist
function smoothHandBase(specs) {
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  // distance to a round cone from a to b, radii ra to rb (the radius is taken at the nearest point of the bone)
  const cone = (a, b, ra, rb) => { const [ax, ay, az] = a, dx = b[0] - ax, dy = b[1] - ay, dz = b[2] - az, dd = dx * dx + dy * dy + dz * dz; return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let t = (px * dx + py * dy + pz * dz) / dd; t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = px - dx * t, ey = py - dy * t, ez = pz - dz * t; return Math.sqrt(ex * ex + ey * ey + ez * ez) - (ra + (rb - ra) * t); }; };
  // a finger is one bent line of short cones: the curl of each joint is spread over some of the length on both sides, so nothing swells or creases at a joint
  const finger = (base, yaw, lean, lens, rs, bends) => {
    const ends = lens.map((L, i) => lens.slice(0, i + 1).reduce((s, v) => s + v, 0)), T = ends[lens.length - 1], N = 22, rad = SF.pchip([0, 1.8, ...ends], [rs[0] * 0.6, rs[0] * 0.93, ...rs.slice(1)]) /* thinner where it starts inside the palm, or the knuckles swell */, dir = SF.fingerDir(lean, lens, bends), out = [], mid = [0, 0, 0]; let p = base;
    for (let i = 0; i < N; i++) { const a = dir(T * (i + 0.5) / N), L = T / N, q = [p[0] + Math.sin(a) * L, p[1] + Math.cos(a) * Math.cos(yaw) * L, p[2] + Math.cos(a) * Math.sin(yaw) * L]; out.push(cone(p, q, rad(L * i), rad(L * (i + 1)))); p = q; if (i === N >> 1) for (let k = 0; k < 3; k++) mid[k] = q[k]; }
    const far = T / 2 + T / N + rs[0];   // no point of the finger is further than this from its middle, so most of the hand can be passed over
    return (x, y, z) => { const gap = Math.sqrt((x - mid[0]) ** 2 + (y - mid[1]) ** 2 + (z - mid[2]) ** 2) - far; if (gap > 2) return gap; let d = 1e9; for (const c of out) { const e = c(x, y, z); if (e < d) d = e; } return d; };
  };
  const F = specs.map(([base, yaw, lean, lens, rs, bends]) => finger(base, yaw * HAND_D, lean * HAND_D, lens, rs, deg(bends)));
  const palm = [cone([0, 1.6, 0.95], [0, 8.6, 2.8], 1.2, 0.95), cone([0, 1.6, 0.35], [0, 9.0, 0.95], 1.2, 0.97), cone([0, 1.6, -0.35], [0, 8.7, -0.95], 1.2, 0.93), cone([0.05, 1.6, -0.95], [0.1, 8.0, -2.65], 1.2, 0.84),
    cone([0.35, 2.4, 1.5], [0.6, 4.6, 2.6], 1.1, 1.05) /* ball of the thumb */, cone([0.35, 2.8, -1.5], [0.25, 5.2, -2.1], 0.95, 0.8) /* heel of the hand */];
  // the forearm and wrist: round at the top, narrowing and flattening to the wrist's oval over the whole of the lower forearm, as an arm does
  const wrist = (x, y, z) => { const u = smooth(-2, 3, y), in_ = smooth(-0.5, 7.5, y), a = lerp(lerp(handArmA(y), 1.45, u), 0.2, in_), b = lerp(lerp(handArmB(y), 2.45, u), 0.3, in_); return Math.max((Math.sqrt(x * x / (a * a) + z * z / (b * b)) - 1) * Math.min(a, b), y - 7); };   // and thinning out inside the palm, so it has no end to show
  const f = (x, y, z) => {
    if (y < -3) return wrist(x, y, z);   // nothing of the hand reaches this far up
    let d = palm[0](x, y, z); for (let i = 1; i < palm.length; i++) d = smin(d, palm[i](x, y, z), 1.0);
    d = smin(d, wrist(x, y, z), 1.6);
    let g = 1e9; for (let i = 0; i < 4; i++) g = Math.min(g, F[i](x, y, z));
    return smin(smin(d, g, 0.9), F[4](x, y, z), 1.4);
  };
  // the grid, in blocks: a block whose middle is further from the surface than its own half diagonal is left out
  const h = 0.2, B = 5, lo = [-4, -HAND_CUFF - 1, -5.2], n = [13, 39, 17].map(v => v * B), [nx, ny, nz] = n, at = (i, j, k) => i + (nx + 1) * (j + (ny + 1) * k);
  const V = new Float32Array((nx + 1) * (ny + 1) * (nz + 1)).fill(9), done = new Uint8Array(V.length), vid = new Int32Array(V.length).fill(-1), idx = [], cells = []; let pos = [], nor = [];
  for (let K = 0; K < nz; K += B) for (let J = 0; J < ny; J += B) for (let I = 0; I < nx; I += B) {
    const c = f(lo[0] + (I + B / 2) * h, lo[1] + (J + B / 2) * h, lo[2] + (K + B / 2) * h); if (Math.abs(c) > B * h * 0.87 + 0.5) { if (c < 0) for (let k = K; k <= K + B; k++) for (let j = J; j <= J + B; j++) for (let i = I; i <= I + B; i++) if (!done[at(i, j, k)]) V[at(i, j, k)] = -9; continue; }
    for (let k = K; k <= K + B; k++) for (let j = J; j <= J + B; j++) for (let i = I; i <= I + B; i++) { const o = at(i, j, k); if (!done[o]) { done[o] = 1; V[o] = f(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); } }
    cells.push([I, J, K]);
  }
  const C8 = [0, 1, 2, 3, 4, 5, 6, 7].map(q => [q & 1, (q >> 1) & 1, q >> 2]), E12 = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const each = fn => { for (const [I, J, K] of cells) for (let k = K; k < K + B; k++) for (let j = J; j < J + B; j++) for (let i = I; i < I + B; i++) fn(i, j, k); };
  each((i, j, k) => {
    const v = C8.map(c => V[at(i + c[0], j + c[1], k + c[2])]); let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m++;
    if (m === 0 || m === 8) return;
    let s = [0, 0, 0], cnt = 0; for (const [a, b] of E12) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); for (let q = 0; q < 3; q++) s[q] += lerp(C8[a][q], C8[b][q], t); cnt++; }
    let p = [lo[0] + (i + s[0] / cnt) * h, lo[1] + (j + s[1] / cnt) * h, lo[2] + (k + s[2] / cnt) * h];
    { const e = 0.02, d = f(...p), G = [f(p[0] + e, p[1], p[2]) - d, f(p[0], p[1] + e, p[2]) - d, f(p[0], p[1], p[2] + e) - d], l = Math.hypot(...G) || 1; p = p.map((x, q) => x - G[q] / l * clamp(d, -h / 2, h / 2)); }   // onto the surface itself
    { const e = 0.05, G = [f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)], l = Math.hypot(...G) || 1; nor.push(...G.map(v => v / l)); }   // shaded by the form itself, not by the triangles
    vid[at(i, j, k)] = pos.length / 3; pos.push(...p);
  });
  each((i, j, k) => {
    const a = V[at(i, j, k)] < 0;
    for (let ax = 0; ax < 3; ax++) {
      const d = [0, 0, 0]; d[ax] = 1; if (a === (V[at(i + d[0], j + d[1], k + d[2])] < 0)) continue;
      const u = [0, 0, 0], w = [0, 0, 0]; u[(ax + 1) % 3] = 1; w[(ax + 2) % 3] = 1; if (i < u[0] + w[0] || j < u[1] + w[1] || k < u[2] + w[2]) continue;
      const q = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([r, t]) => vid[at(i - u[0] * r - w[0] * t, j - u[1] * r - w[1] * t, k - u[2] * r - w[2] * t)]); if (q.some(x => x < 0)) continue;
      idx.push(...(a ? [q[0], q[1], q[2], q[0], q[2], q[3]] : [q[0], q[2], q[1], q[0], q[3], q[2]]));
    }
  });
  // the last unevenness is ironed out: each point moves to the middle of its neighbours, then a little more than back again so nothing
  // shrinks; the shading is averaged the same way
  const nb = Array.from({ length: pos.length / 3 }, () => new Set()); for (let o = 0; o < idx.length; o += 3) for (let q = 0; q < 3; q++) { nb[idx[o + q]].add(idx[o + (q + 1) % 3]); nb[idx[o + (q + 1) % 3]].add(idx[o + q]); }
  nb.forEach((set, v) => { nb[v] = [...set]; });
  const iron = (A, w) => { const B2 = A.slice(); nb.forEach((set, v) => { if (!set.length) return; for (let q = 0; q < 3; q++) { let m = 0; for (const u of set) m += A[3 * u + q]; B2[3 * v + q] = lerp(A[3 * v + q], m / set.length, w); } }); return B2; };
  for (let it = 0; it < 6; it++) pos = iron(iron(pos, 0.6), -0.63);
  for (let it = 0; it < 6; it++) nor = iron(nor, 0.6);
  for (let o = 0; o < pos.length; o += 3) {   // the forearm part: exactly round, and cut off level at the top
    const y = pos[o + 1], w = 1 - smooth(-15.9, -15.2, y), r = Math.hypot(pos[o], pos[o + 2]) || 1, s = lerp(1, HAND_R0 / r, w), R = [pos[o] / r, 0, pos[o + 2] / r]; pos[o] *= s; pos[o + 2] *= s; for (let q = 0; q < 3; q++) nor[o + q] = lerp(nor[o + q], R[q], w);
  }
  const keep = []; for (let o = 0; o < idx.length; o += 3) { if (idx.slice(o, o + 3).some(v => pos[3 * v + 1] > -HAND_CUFF)) keep.push(idx[o], idx[o + 1], idx[o + 2]); }
  for (let o = 1; o < pos.length; o += 3) if (pos[o] < -HAND_CUFF) pos[o] = -HAND_CUFF;
  return { pos, nor, idx: keep };
}
// the kept copy fitted to a figure's forearm: secOf(y) is the arm's half thickness and half width at y in the hand's frame (y < 0 is
// up the arm). ky shortens the forearm part where the arm is too short for it.
// The surface is kept for each curl and ring (to 10 %) a hand has had lately, at most eight; a new one takes about 0.3 s.
function smoothHand(secOf, ky, curl = 20, ring = 0) {
  const c = Math.round(curl / 10) * 10, r = Math.round(ring / 10) * 10, key = c + '|' + r; let base = HAND_SMOOTH.get(key);
  if (base) HAND_SMOOTH.delete(key); else base = smoothHandBase(SF.handFingers(c, r));
  HAND_SMOOTH.set(key, base); if (HAND_SMOOTH.size > 8) HAND_SMOOTH.delete(HAND_SMOOTH.keys().next().value);
  const { pos, nor, idx } = base, p = Float32Array.from(pos), q = Float32Array.from(nor), g = new THREE.BufferGeometry();
  const fit = y => { const v = Math.min(y, 0), S2 = secOf(v * ky), k = smooth(-1, 5, y); return [lerp(S2[0] / handArmA(v), 1, k), lerp(S2[1] / handArmB(v), 1, k)]; };
  for (let o = 0; o < p.length; o += 3) {   // the normals follow the stretch
    const x = p[o], y = p[o + 1], z = p[o + 2], s = fit(y), hi = fit(y + 0.05), lo = fit(y - 0.05), k1 = y < 0 ? ky : 1; p[o] = x * s[0]; p[o + 1] = y * k1; p[o + 2] = z * s[1];
    const nx = nor[o] / s[0], nz = nor[o + 2] / s[1], n = [nx, (nor[o + 1] - (hi[0] - lo[0]) / 0.1 * x * nx - (hi[1] - lo[1]) / 0.1 * z * nz) / k1, nz], l = Math.hypot(...n) || 1; for (let k = 0; k < 3; k++) q[o + k] = n[k] / l;
  }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setIndex(idx);
  return new THREE.Mesh(g, skin);
}
function ball(mat, sx, sy, sz, x, y, z) { const m = new THREE.Mesh(SPHERE, mat); m.scale.set(sx, sy, sz); m.position.set(x, y, z); m.userData.keepGeo = true; return m; }

