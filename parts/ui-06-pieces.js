// -------- fabric textures
const texCache = new Map();
// The demonstration cloth of The Dress: where the lamp falls on it, it takes the colours the overexposed 2015 photo
// gave (blue turns blue-white, black turns golden brown); in shade it keeps its own. Every cloth material carries the
// same small addition to its shader, switched by one number, so changing cloth never needs a new program.
const SUN_DIR = sun.position.clone().normalize();
function photoCloth(mat, cl) {
  mat.userData.uPhoto = { value: cl.photo ? 1 : 0 };
  mat.userData.uDuo = { value: new THREE.Color(cl.duo || '#000') }; mat.userData.uDuoK = { value: cl.duo ? 1 : 0 };   // duo: the colour the cloth turns where it is seen at a slant
  mat.userData.uLus = { value: cl.lustre ? 1 : 0 };   // lustre: what the cloth throws back has its own colour, never white, and turned away it goes darker and deeper, as dyed bright filament does
  mat.userData.uPile = { value: cl.pile || 0 };   // pile: how much the cloth is like velvet, dark face on and bright along its edges
  mat.userData.uSlant = { value: cl.slant || 0 };   // slant: a fine net or chiffon hides more where it is seen at a slant, so that its folds show
  mat.userData.uIn = { value: new THREE.Color('#000') }; mat.userData.uInK = { value: 0 };   // a piece's inside of another colour (a quilted cloth's lining): 1 when its back faces are the inside, -1 when its front faces are
  mat.onBeforeCompile = sh => {
    sh.uniforms.uSlant = mat.userData.uSlant; sh.uniforms.uPile = mat.userData.uPile; sh.uniforms.uLus = mat.userData.uLus; sh.uniforms.uDuo = mat.userData.uDuo; sh.uniforms.uDuoK = mat.userData.uDuoK;
    sh.uniforms.uPhoto = mat.userData.uPhoto; sh.uniforms.uSun = { value: SUN_DIR }; sh.uniforms.uIn = mat.userData.uIn; sh.uniforms.uInK = mat.userData.uInK;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPhoto;\nuniform vec3 uIn;\nuniform float uInK;\nuniform vec3 uSun;\nuniform vec3 uDuo;\nuniform float uDuoK;\nuniform float uLus;\nuniform float uPile;\nuniform float uSlant;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if (uPile > 0.0) { float pf = 1.0 - clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0); vec3 pc = mix(diffuseColor.rgb * 1.5, vec3(dot(diffuseColor.rgb, vec3(0.33)) + 0.05), 0.4); reflectedLight.directDiffuse *= mix(1.0, 0.5 + 0.7 * pf, uPile); reflectedLight.indirectDiffuse *= mix(1.0, 0.6 + 0.5 * pf, uPile); reflectedLight.indirectDiffuse += uPile * pc * pow(pf, 1.5) * 1.25; }`)
      
      .replace('#include <lights_physical_fragment>', `if (uSlant > 0.0 && diffuseColor.a < 0.98) diffuseColor.a = 1.0 - pow(1.0 - diffuseColor.a, 1.0 / max(0.25, mix(1.0, abs(dot(normal, normalize(vViewPosition))), uSlant)));
if (uDuoK > 0.5) { float dk = abs(dot(normal, normalize(vViewPosition))); diffuseColor.rgb = mix(uDuo, diffuseColor.rgb, smoothstep(0.62, 0.985, dk)); }
if (uLus > 0.5) { float lk = smoothstep(0.15, 0.95, abs(dot(normal, normalize(vViewPosition)))); diffuseColor.rgb = mix(pow(diffuseColor.rgb, vec3(1.5)) * 0.8, diffuseColor.rgb, lk); }
#include <lights_physical_fragment>
if (uLus > 0.5) { float lm = 1.0 - smoothstep(0.015, 0.1, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))); material.specularColor = mix(diffuseColor.rgb, vec3(0.07), 0.05 + 0.75 * lm); material.specularF90 = 0.06 + 0.2 * lm; }   /* black has no colour to give it, and shines grey */`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uInK != 0.0 && gl_FrontFacing == (uInK < 0.0)) diffuseColor.rgb = uIn;')
      .replace('#include <map_fragment>', `#include <map_fragment>
      if (uPhoto > 0.5) {
        vec3 pn = normalize(vNormal) * (gl_FrontFacing ? 1.0 : -1.0);
        float pk = smoothstep(0.0, 0.34, dot(pn, normalize((viewMatrix * vec4(uSun, 0.0)).xyz)));
        float pd = smoothstep(0.03, 0.16, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b)));
        float pl = clamp(dot(diffuseColor.rgb, vec3(0.3, 0.5, 0.2)) * 4.0, 0.0, 1.0);
        vec3 gold = mix(vec3(0.16, 0.10, 0.025), vec3(0.42, 0.29, 0.09), pl * 6.0 > 1.0 ? 1.0 : pl * 6.0);
        vec3 pale = mix(vec3(0.50, 0.55, 0.78), vec3(0.86, 0.88, 1.0), pl);
        diffuseColor.rgb = mix(diffuseColor.rgb, mix(gold, pale, pd), pk);
      }`);
  };
}
// Fur: the piece is drawn over and over, each time a little further out from the cloth and with less of it left, so that what remains are
// the hairs. All the layers are one instanced draw of the piece's own geometry and move with it.
const FUR_N = 26;
function furry(o) {
  const f = fabOf(o.p.id), cl = SF.CLOTHS[f.cloth] || {}, F = o.p.spec.kind !== 'zip' && cl.fur;
  if (!F) { if (o.fur) o.fur.visible = false; return; }
  if (!o.fur) {
    const g = o.mesh.geometry, p = o.p, N = (p.nu + 1) * (p.nv + 1), side = new Float32Array(N), W = p.nu + 1;
    for (let k = 0; k < N; k++) { const i = Math.min(p.nu - 1, k % W), j = Math.min(p.nv - 1, Math.floor(k / W)), a = j * W + i, P = n => [p.pos[3 * n], p.pos[3 * n + 1], p.pos[3 * n + 2]], A = P(a), B = P(a + 1), C = P(a + W), n = SF.vec.norm(SF.vec.cross(SF.vec.sub(B, A), SF.vec.sub(C, A))), d = n[0] * p.nor[3 * k] + n[1] * p.nor[3 * k + 1] + n[2] * p.nor[3 * k + 2]; side[k] = Math.sign(d) * Math.min(1, Math.max(0.02, 2.5 * Math.abs(d) - 0.6)); }   // which face of the geometry is the outside of the cloth; where that is in doubt, in a fold, the hairs are short
    g.setAttribute('aOut', new THREE.BufferAttribute(side, 1));
    const m = new THREE.MeshStandardMaterial({ roughness: 1, side: THREE.DoubleSide }), u = { uLen: { value: 1 }, uDen: { value: 180 }, uComb: { value: 0.4 }, uShade: { value: new THREE.Vector4() }, uFrost: { value: 0 }, uGlint: { value: 0 } };
    m.userData.u = u; m.customProgramCacheKey = () => 'fur';
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aOut;\nuniform float uLen, uComb;\nvarying float vT;\nvarying float vOut;\nvarying vec2 vF;')
        .replace('#include <begin_vertex>', `vT = (float(gl_InstanceID) + 1.0) / ${FUR_N}.0; vF = uv; vOut = aOut;
vec3 fn = normalize(normal) * sign(aOut), dn = vec3(0.0, -1.0, 0.0); dn -= fn * dot(fn, dn);
vec2 w = vec2(sin(uv.x * 19.0 + 2.0 * sin(uv.y * 11.0)), cos(uv.y * 17.0 + 1.7 * sin(uv.x * 13.0)));
vec3 sd = cross(fn, vec3(0.0, 1.0, 0.0));
vec3 transformed = position + uLen * abs(aOut) * (fn * vT * (1.0 - 0.25 * uComb * vT) + dn * uComb * vT * vT * (1.0 + 0.35 * w.y) + sd * 0.28 * w.x * vT * vT);`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(normalize(vNormal) * sign(vOut) + 0.6 * normalize(vViewPosition));   /* a hair is lit the same from both sides, and light gets in between the hairs */')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += 0.1 * diffuseColor.rgb;')
        .replace('#include <common>', `#include <common>
varying float vT; varying float vOut; varying vec2 vF; uniform float uDen, uFrost, uGlint; uniform vec4 uShade;
float fh(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`)
        .replace('#include <map_fragment>', `#include <map_fragment>
vec2 gp = vF * uDen, cg = gp / 5.5 + 0.35 * vec2(sin(gp.y * 0.11), cos(gp.x * 0.1)), ci = floor(cg), cc = ci + 0.5 + 0.6 * (vec2(fh(ci), fh(ci + 7.3)) - 0.5);
gp += (cc - cg) * 5.5 * uShade.z * vT;   // the tips of neighbouring hairs lie together in locks
vec2 ip = floor(gp), fp = fract(gp) - 0.5 - 0.3 * (vec2(fh(ip + 1.7), fh(ip + 5.1)) - 0.5);
float lk = fh(ci + 3.3), hr = mix(0.62, 1.0, fh(ip)) * mix(0.82, 1.0, mix(lk, 0.6, uShade.w)), rr = 0.62 * sqrt(max(0.0, 1.0 - vT / hr));
if (vT > 0.07 && (vT > hr || dot(fp, fp) > rr * rr)) discard;
float tp = vT / hr;
diffuseColor.rgb *= mix(uShade.x, uShade.y, smoothstep(0.0, 0.9, vT)) * mix(0.9 + 0.16 * lk, 1.0, uShade.w) * (0.94 + 0.12 * fh(ip + 9.2));
diffuseColor.rgb *= mix(1.0, 0.3 + 1.5 * step(0.55, fh(ip + 2.4)) + 1.2 * step(0.93, fh(ip + 6.6 + floor(vT * 6.0))), uGlint);   // glint: strands of foil, some dark, some bright, a few flashing along their length
diffuseColor.rgb = mix(diffuseColor.rgb, vec3(dot(diffuseColor.rgb, vec3(0.5)) + 0.1) * vec3(1.0, 0.86, 0.92), uFrost * smoothstep(0.45, 1.0, tp) * (0.35 + 0.65 * lk) * (0.45 + 0.9 * smoothstep(-0.5, 0.6, sin(vF.x * 8.0 + 2.2 * sin(vF.y * 4.0)) * sin(vF.y * 5.0 + 1.6 * sin(vF.x * 3.0)))));`);
    };
    const im = new THREE.InstancedMesh(g, m, FUR_N), I = new THREE.Matrix4(); for (let k = 0; k < FUR_N; k++) im.setMatrixAt(k, I);
    im.frustumCulled = false; im.raycast = () => {}; o.mesh.add(im); o.fur = im;
  }
  const u = o.fur.material.userData.u; o.fur.visible = true; o.fur.material.map = fabTex(f); o.fur.material.needsUpdate = true;
  u.uLen.value = F.len; u.uDen.value = F.den; u.uComb.value = F.comb; u.uShade.value.set(F.root, F.tip, F.clump, F.even || 0); u.uFrost.value = F.frost || 0; u.uGlint.value = F.glint || 0;
}
let sockMat = null;
let stirrupMats = null;   // the strap under the foot of stirrup pants
function sockOpen() { const open = !!(sockMat.map && sockMat.map.userData.open); if (sockMat.transparent !== open) { sockMat.transparent = open; sockMat.depthWrite = !open; sockMat.alphaTest = open ? 0.04 : 0; sockMat.polygonOffset = open; sockMat.polygonOffsetFactor = -2; sockMat.polygonOffsetUnits = -2; sockMat.needsUpdate = true; } }
function fabTex(f) {
  const k = fabKey(f); if (texCache.has(k)) return texCache.get(k);
  const span = (SF.PRINTS[f.print] || {}).span || 1, N = 512 * span, c = document.createElement('canvas'); c.width = c.height = N;   // a print with a long repeat: a bigger texture, drawn smaller on the cloth
  const d = tilesReady.get(k) || SF.fabricTile(f.cloth, f.print, f.colour, 512, span); tilesReady.delete(k);
  c.getContext('2d').putImageData(new ImageData(d, N, N), 0, 0);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO; t.repeat.set(1 / span, 1 / span);
  { let open = false; for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) { open = true; break; } t.userData.open = open; }   // a net, lace or punched cloth: its holes are really holes
  texCache.set(k, t); if (texCache.size > 40) { const first = texCache.keys().next().value; texCache.get(first).dispose(); texCache.delete(first); }
  return t;
}
// Background workers, each running the shared code, for the slow work done before a garment is shown: drafting its pieces
// (draftAhead) and drawing its fabrics (makeTiles). Jobs wait in workQueue, and each worker takes the next as it is done.
// What they make is the same to the bit as what the page would make itself, and where workers cannot be had, or one fails,
// the page does the work itself as before.
const workQueue = []; let workPool;
function workers() {
  if (workPool !== undefined) return workPool;
  workPool = null;
  try {
    const src = $('shared-code').textContent + `
onmessage = e => { const m = e.data;
  if (m.draft) { let r = null; try { r = SF.draftPieces(m.draft.id, m.draft.M, m.draft.fit, m.draft.ids); } catch (err) { r = null; } postMessage(r); return; }
  const d = SF.fabricTile(m.f.cloth, m.f.print, m.f.colour, 512, m.span, m.j0, m.j1); postMessage(d, [d.buffer]); };`;
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), n = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 2) - 2));
    const next = w => { w.job = workQueue.shift() || null; if (w.job) w.postMessage(w.job.msg); };
    const fail = e => { if (e && e.preventDefault) e.preventDefault(); const pool = workPool || []; workPool = null; for (const w of pool) { w.terminate(); if (w.job) w.job.done(null); } for (const j of workQueue.splice(0)) j.done(null); };
    workPool = [...Array(n)].map(() => { const w = new Worker(url); w.job = null; w.next = () => next(w);
      w.onmessage = e => { const j = w.job; next(w); j.done(e.data); }; w.onerror = fail; w.onmessageerror = fail; return w; });
  } catch (e) { workPool = null; }
  return workPool;
}
const work = jobs => { const pool = workers(); if (!pool) { for (const j of jobs) j.done(null); return; } workQueue.push(...jobs); for (const w of pool) if (!w.job) w.next(); };
// Drawing a fabric's tile takes from 10 ms to over a second (a large flowered print), so a garment with a different fabric on
// every piece took seconds when they were drawn one after another. makeTiles has a garment's new tiles drawn by the workers,
// in bands of 128 rows, so that the bands of one slow tile are drawn at the same time too; fabTex then takes them from tilesReady.
const tilesReady = new Map(), BAND = 128;
function makeTiles(fabs) {
  tilesReady.clear();   // left over from the last time: not needed after all
  const want = new Map(); for (const f of fabs) { const k = fabKey(f); if (!texCache.has(k)) want.set(k, f); }
  if (!want.size || !workers()) return Promise.resolve();
  const tiles = [...want].map(([k, f]) => { const span = (SF.PRINTS[f.print] || {}).span || 1, N = 512 * span; return { k, f, span, N, d: new Uint8ClampedArray(N * N * 4), left: N / BAND, ok: true }; });
  const all = [], jobs = [];
  for (const t of tiles) all.push(new Promise(fin => { for (let j0 = 0; j0 < t.N; j0 += BAND) jobs.push({ span: t.span, msg: { f: t.f, span: t.span, j0, j1: j0 + BAND },
    done: d => { if (d) t.d.set(d, j0 * t.N * 4); else t.ok = false; if (--t.left === 0) { if (t.ok) tilesReady.set(t.k, t.d); fin(); } } }); }));
  work(jobs.sort((a, b) => b.span - a.span));   // the big tiles first
  return Promise.all(all);
}
// A coat or jacket takes one to two seconds to draft, nearly all of it in a few large pieces. draftAhead has the workers draft
// its pieces, the largest first, and hands them to the page's next build of that garment (SF.premade), which only finishes them:
// three times as quick with six workers. A garment of few points is quicker drafted here. plan: one already made (the Lab's).
// Gives how long the workers took, or 0 if they did not draft it.
async function draftAhead(id, b, fit, plan = null) {
  if (!workers()) return 0;
  const t0 = performance.now();
  try { if (!plan) plan = SF.draftPlan(id, b, fit); } catch (e) { return 0; }   // the page's own build says what is wrong
  if (plan.pieces.reduce((a, p) => a + p[1], 0) < 10000) return 0;
  const parts = await Promise.all(plan.pieces.slice().sort((a, c) => c[1] - a[1]).map(([pid]) => new Promise(done => work([{ msg: { draft: { id, M: b.M, fit, ids: [pid] } }, done }]))));
  if (!parts.every(Boolean)) return 0;
  SF.premade(plan, parts); return performance.now() - t0;
}
// A garment that takes long to draft (a coat), changed by a slider, a pose or the figure's measurements, is drafted by the
// workers while the page goes on: with the last garment still shown where only its fit changed, or the new figure without
// its cloth. When they are done it is built; whatever was changed meanwhile is drafted next. later() says whether to wait so.
// A new pose of a garment whose pieces are kept from its build at rest is drafted here: only how it is worn is worked out
// then, a fifth of the work, and the workers would take longer to make the garment's specs than that takes.
let drafting = false, triedKey = null, clothHeld = false;
let draftHere = 0;   // while a picture is taken (settle): the garment is drafted at once, never left to the workers with the cloth hidden
function later() {
  if (STILL || draftHere || !garment || garment.id !== S.garment || draftMs <= 150 || !workers()) return false;   // draftMs is for the garment shown
  const key = SF.garmentKey(S.garment, body, S.fit);
  if (SF.premadeKey(key) || triedKey === key || SF.restFlats(S.garment, body, S.fit)) return false;   // drafted by the workers: finish it; or they could not: draft it here
  if (!drafting) { drafting = true; draftAhead(S.garment, body, S.fit).then(ms => { drafting = false; if (ms) garmentMs = draftMs = ms; else triedKey = key; needGarment = true; wake(); }); }
  return true;
}
// The fabrics of the garment as it is to be made up, for makeTiles
const fabricsOf = g => [...SF.fabricsUsed(g, S.fabric, S.over).values()];
const zipTexs = {}, ZIPS = { metal: ['#22252b', '#b9b3a2'], black: ['#0d0d0f', '#3a3a40'], gold: ['#cfb48c', '#e8c35a'], wine: ['#4a0f1c', '#8d8a86'], white: ['#e4e7ec', '#b9bec6'], teal: ['#5b55c4', '#8fb6d8'], rose: ['#cf9384', '#e6c493'], silver: ['#141417', '#d9dce1'], redsilver: ['#b3201d', '#dcdfe4'], blackgold: ['#121215', '#e2b64e'], plum: ['#2a1823', '#46303f'], red: ['#b51f2b', '#c9343d'], grey: ['#4d4f57', '#7b7e88'] };   // the tape and the teeth: black is a black zip with plastic teeth, gold brass teeth on beige tape, blackgold brass teeth on black tape, plum and red a coil zip dyed to match its cloth, grey a coil zip in dark grey
function zipTexture(style) {
  const k = ZIPS[style] ? style : 'metal'; if (zipTexs[k]) return zipTexs[k];
  const c = document.createElement('canvas'); c.width = 64; c.height = 32; const g = c.getContext('2d'), black = k === 'black';
  g.fillStyle = ZIPS[k][0]; g.fillRect(0, 0, 64, 32); g.fillStyle = ZIPS[k][1];
  for (let i = 0; i < 4; i++) { const wide = black || /silver|blackgold/.test(k); g.fillRect(wide ? 18 : 24, i * 8 + 1, wide ? 16 : 10, 3); g.fillRect(30, i * 8 + 5, wide ? 16 : 10, 3); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = MAX_ANISO; return zipTexs[k] = t;
}
const masks = {};
function maskTex(flip) {
  if (masks[flip]) return masks[flip];
  const M = SF.scrollMotif(), d = new Uint8Array(M.S * M.S * 4); for (let j = 0; j < M.S; j++) for (let i = 0; i < M.S; i++) { const k = 4 * (j * M.S + i); d[k] = d[k + 1] = d[k + 2] = 255 * M.cov[(M.S - 1 - j) * M.S + (flip ? M.S - 1 - i : i)]; d[k + 3] = 255; }   // the picture's first row is at the top
  const t = new THREE.DataTexture(d, M.S, M.S); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = MAX_ANISO; t.needsUpdate = true; return masks[flip] = t;
}
const fabOf = id => S.over[id] || (garment && garment.byId[id] && garment.byId[id].spec.fab ? { ...S.fabric, ...garment.byId[id].spec.fab } : S.fabric);   // a piece may come with its own print (the mesh panels)

// The material of a piece's cloth: its texture, shine, relief and the extras of its shader. The swatch loops use it too.
function clothMat(f, p) {
  const cl = SF.CLOTHS[f.cloth];
  const mat = new THREE.MeshPhysicalMaterial({ iridescence: cl.irid || 0, iridescenceIOR: cl.metal ? 1.6 : 2.3, iridescenceThicknessMinimum: cl.metal ? 240 : 250, iridescenceThicknessMaximum: cl.metal ? 520 : 620, iridescenceThicknessMap: cl.irid && (!cl.metal || cl.flat) ? iridMap() : null, map: fabTex(f), roughness: cl.rough, metalness: cl.metal || 0, envMap: clothEnv(cl), envMapIntensity: 1.3, normalMap: clothRelief(cl, p), normalScale: FOIL_N, side: THREE.DoubleSide });
  photoCloth(mat, cl); clothGlow(mat, cl);
  if (p && p.spec.inside) { const ch = p.spec.chart || {}; mat.userData.uIn.value.set(p.spec.inside); mat.userData.uInK.value = (ch.face ?? ch.orient ?? 1) < 0 ? -1 : 1; }   // spec.inside: the colour of its inside face
  return mat;
}
// -------- pieces as meshes with three placements: table, floating, worn
function tableXZ(p, i) {
  const pl = marker.place[p.id];
  if (pl) return [TX0 + 12 + pl.along, -marker.width / 2 + pl.across];
  const Y = tray();
  return [TX0 + 12 + marker.length + 16 + p.h / 2 + Math.floor(i / Y.zipRows) * (Y.zipLen + 6), -marker.width / 2 + 12 + (i % Y.zipRows) * 9];   // trims tray
}
// The tray beside the cloth: zips in columns, and after them the buttons and other small parts in columns.
function tray() {
  const z = garment.pieces.filter(p => p.spec.kind === 'zip'), zipLen = Math.max(0, ...z.map(p => p.h)), zipRows = Math.max(1, Math.floor((marker.width - 24) / 9) + 1), zipW = z.length ? Math.ceil(z.length / zipRows) * (zipLen + 6) : 0, rows = Math.floor((marker.width - 24) / 5) + 1;
  return { zipLen, zipRows, zipW, rows, w: zipW + Math.ceil(garment.trims.length / rows) * 5 };
}
const shoulderSurf = {};   // per side: the skin surface from the shoulder on to the arm, set when the figure is built
function buildPieces() {
  for (const o of objs) if (o.worn) pendingDispose.push(o.worn);
  retire(cloth); objs = []; trimObjs = []; opLines = [];
  const firstOp = id => { const i = garment.ops.findIndex(o => o.used.includes(id)); return i < 0 ? 0 : i; };
  let nZip = 0;
  garment.pieces.forEach((p, n) => {
    const W = p.nu + 1, N = W * (p.nv + 1), zip = p.spec.kind === 'zip';
    const T = new Float32Array(N * 3), F = new Float32Array(N * 3), uv = new Float32Array(N * 2), uvW = p.print && !p.spec.place ? new Float32Array(N * 2) : null;   /* uvW: the print as it lies on the figure, where that is not as on the table */
    const [tx, tz] = tableXZ(p, zip ? nZip++ : 0);
    // each piece starts a whole number of tiles further along the cloth: no change to an ordinary print, but one with a long repeat (tie-dye) is not the same on the front, the back and both sleeves
    // (the left and right pieces of a leg start at the same place, so such a print runs on across the centre seam too)
    const ph = [...(p.print ? p.id.replace(/[LR]$/, '') : p.id)].reduce((h, ch) => Math.imul(h ^ ch.charCodeAt(0), 16777619), 2166136261) >>> 0, du = ph % 5, dv = (ph >>> 8) % 7;
    // exploded frame: keep the piece upright and facing away from the body
    const fr = p.frame; let nh = [fr.n[0], 0, fr.n[2]]; if (Math.hypot(nh[0], nh[2]) < 0.2) nh = [fr.c[0], 0, fr.c[2] || 1]; nh = SF.vec.norm(nh);
    let ax, ay;
    if (Math.abs(fr.ey[1]) >= Math.abs(fr.ex[1])) { ay = [0, Math.sign(fr.ey[1]) || 1, 0]; ax = SF.vec.cross(ay, nh); }
    else { ax = [0, Math.sign(fr.ex[1]) || 1, 0]; ay = SF.vec.cross(nh, ax); }
    const D = 30 + 9 * Math.max(0, p.spec.layer || 0) + (p.spec.ribbon ? 8 : 0), half = Math.max(Math.abs(ax[1]) * p.w, Math.abs(ay[1]) * p.h) / 2;
    const c = [fr.c[0] + nh[0] * D, Math.max(fr.c[1], half + 4), fr.c[2] + nh[2] * D];
    for (let k = 0; k < N; k++) {
      const X = p.flat[2 * k], Y = p.flat[2 * k + 1], uX = p.tex ? p.tex[2 * k] : p.worn ? p.worn.flat[2 * k] : X, uY = p.tex ? p.tex[2 * k + 1] : p.worn ? p.worn.flat[2 * k + 1] : Y;   /* a piece cut wider than it is worn keeps the scale of its cloth on the figure */
      T[3 * k] = tx + Y; T[3 * k + 1] = TY + 0.5 + 0.01 * n - turnG.position.y; T[3 * k + 2] = tz + X;   // the figure's group moves up and down with heels and stance; the table does not
      for (let a = 0; a < 3; a++) F[3 * k + a] = c[a] + ax[a] * X + ay[a] * Y;
      uv[2 * k] = zip || p.spec.place ? (X / p.w + 0.5) : uX / SF.TILE_CM + du; uv[2 * k + 1] = zip ? Y / 1.6 : p.spec.place ? Y / p.h + 0.5 : uY / SF.TILE_CM + dv;   /* place: a placement print, one picture across the whole piece */
      if (uvW) { uvW[2 * k] = p.print[2 * k] / SF.TILE_CM + du; uvW[2 * k + 1] = p.print[2 * k + 1] / SF.TILE_CM + dv; }
      if (p.spec.place === 'grid') { uv[2 * k] = (k % W) / p.nu; uv[2 * k + 1] = Math.floor(k / W) / p.nv; }   /* a strip that curves when flat (a ring of tape): the picture runs along the piece's own u and across its v */
    }
    const idx = [];
    for (let j = 0; j < p.nv; j++) for (let i = 0; i < p.nu; i++) { const a = j * W + i, b = a + 1, cc = a + W, d = cc + 1; idx.push(a, b, d, a, d, cc); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const f = fabOf(p.id), cl = SF.CLOTHS[f.cloth];
    const mat = zip ? new THREE.MeshStandardMaterial({ ...(p.spec.hidden ? { color: p.spec.zipColour || '#121215' } : { map: zipTexture(p.spec.zipStyle || (p.spec.black ? 'black' : 'metal')) }), roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide })
      : clothMat(f, p);
    if (p.spec.mask) mat.alphaMap = maskTex(p.spec.flip);   // a motif that is cut out along its own outline
    const mesh = new THREE.Mesh(g, mat); mesh.userData.piece = p.id; cloth.add(mesh);
    const o = { p, mesh, T, F, W: p.pos, uv: uvW && Float32Array.from(uv), uvW, f: 0, w: 0, tf: 0, tw: 0, first: firstOp(p.id), dirty: true, decor: null };
    if (!zip) { o.decor = buildDecor(p, tx, tz, n); furry(o); }
    // The hidden top of a set-in sleeve. The pattern piece ends at the armhole seam, which at rest lies round the
    // root of the arm; above it the arm is buried in the shoulder. Swing the arm forward or up and that buried part
    // comes out ahead of the seam, bare. On a real garment the sleeve head and the stretched bodice cover it, so a
    // close tube in the sleeve's own cloth is kept on the top of the arm, with a ball over the shoulder joint. It is
    // inside the sleeve at rest and only shows where the arm has moved out from under the seam.
    if (p.spec.weld && /^sleeve[LR]$/.test(p.id)) {
      const sgn = p.id.endsWith('L') ? 1 : -1, b = body, tEnd = p.spec.B(0)[1], tUa = p.spec.T(0)[1], tW = tUa + (p.spec.weld.depth || 0.45) * (tEnd - tUa),
        // It reaches a little past the part of the sleeve that is eased across to the armhole (up to 40 % of a jacket's
        // sleeve): with the arm swung and bent, that part can cut inside the arm as far down as the elbow.
        t1 = Math.min(Math.max(0.36 * b.armLen, tW + 4), tEnd - 1.5) /* never past the end of a short sleeve */, liner = new THREE.Group(), off = p.spec.weld.over ? 0.18 /* under a close sleeve, which lies 0.4 cm off the arm */ : 0.33;
      // Wherever the sleeve covers the arm, all of it is kept inside the sleeve: a sleeve narrowed to fit its armhole can lie
      // as close as 0.3 cm to the arm, and a liner standing further out came through it in steps of the other cloth's pattern.
      // At a given height the sleeve covers the angles its head has come down past.
      const head = Array.from({ length: 33 }, (_, i) => p.spec.T(i / 32)), under = new Map(), inside = t => { if (!under.has(t)) { let m = 1e9; for (const [a, tc] of head) if (t >= tc) m = Math.min(m, SF.vec.dist(p.spec.chart.f(a, t), b.armPoint(sgn, a, t, 0))); under.set(t, m - 0.12); } return under.get(t); };
      // over the shoulder: the skin's own surface there (it swells past the arm's plain radius over the deltoid), a little proud of it
      if (shoulderSurf[sgn]) liner.add(new THREE.Mesh(gridGeo(28, 22, (u, v) => { const P = shoulderSurf[sgn](sgn > 0 ? TAU * u : -TAU * u, v), t = lerp(-3.5, 13, v), c = b.armFrame(sgn, t).c, d = [P[0] - c[0], P[1] - c[1], P[2] - c[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, k = Math.max(0.08, Math.min(off, inside(t) - l)); return [P[0] + d[0] / l * k, P[1] + d[1] / l * k, P[2] + d[2] / l * k]; }, true), mat));
      // and on down the upper arm
      if (t1 > 12.5) liner.add(new THREE.Mesh(gridGeo(24, 16, (u, v) => { const t = lerp(12.5, t1, v), r = b.armR(Math.min(b.armLen, Math.max(0, t))); return b.armPoint(sgn, (sgn > 0 ? u : 1 - u) * TAU, t, Math.max(r + 0.08, Math.min(r + off, inside(t)))); }, true), mat));
      const ball = new THREE.Mesh(new THREE.SphereGeometry((b.armR(0) + 0.2) * (p.spec.weld.ball || 1), 24, 16), mat); ball.position.set(...b.armFrame(sgn, 0).c); liner.add(ball);
      // and the armhole itself is closed with a patch of the same cloth, lying just under the bodice's own surface.
      // Without it the shoulder showed as a sliver between the bodice edge and the sleeve when the arm moved.
      // It steps in along the surface's own normal: on top of the shoulder that points up, and a step in towards the
      // middle of the body would leave the patch level with a yoke lying there, showing through it. At the top of the
      // armhole, where the sleeve head stays sewn on whatever the arm does, it lies deeper still.
      const qLo = p.spec.weld.fill ? p.spec.weld.fill(0, 0)[1] : 0, qHi = p.spec.weld.fill ? p.spec.weld.fill(0.5, 0)[1] : 1;
      if (p.spec.weld.fill) liner.add(new THREE.Mesh(gridGeo(48, 6, (u, v) => { const F = p.spec.weld.fill, kk = lerp(1.08, 0, v), P = F(u, kk), dep = 0.12 + 1.2 * Math.pow(clamp((P[1] - qLo) / ((qHi - qLo) || 1), 0, 1), 4);
        if (p.spec.weld.over) { const l = Math.hypot(P[0], P[2]) || 1, k = 1 - 0.3 / l; return [P[0] * k, P[1] - 0.3, P[2] * k]; }
        const A = F(u + 0.004, kk), C = F(u - 0.004, kk), D = F(u, kk + 0.05), E = F(u, kk - 0.05); let n = SF.vec.norm(SF.vec.cross(SF.vec.sub(A, C), SF.vec.sub(D, E)));
        if (!isFinite(n[0]) || n[0] * P[0] + n[2] * P[2] + 0.5 * n[1] * Math.abs(P[0]) < 0) n = n.map(x => -x);   // away from the body: out at the sides, up on the shoulder
        if (!isFinite(n[0])) { const l = Math.hypot(P[0], P[2]) || 1, k = 1 - 0.12 / l; return [P[0] * k, P[1], P[2] * k]; }
        return [P[0] - n[0] * dep, P[1] - n[1] * dep, P[2] - n[2] * dep]; }, true), mat));
      liner.visible = false; cloth.add(liner); o.liner = liner;
    }
    if (p.spec.liner) { const l = new THREE.Group(); for (const [fn, a, b, round] of p.spec.liner) l.add(new THREE.Mesh(gridGeo(a, b, fn, round), mat)); l.visible = false; cloth.add(l); o.liner = l; }   // the same for a sleeve that brings its own
    objs.push(o);
  });
  // 'heart': a flat heart of glass stones, lying on the cloth
  const heartGeo = r => { const h = new THREE.Shape(); h.moveTo(0, r); h.bezierCurveTo(-r * 1.55, r * 0.05, -r * 0.85, -r * 1.05, 0, -r * 0.4); h.bezierCurveTo(r * 0.85, -r * 1.05, r * 1.55, r * 0.05, 0, r); return new THREE.ExtrudeGeometry(h, { depth: 0.1, bevelEnabled: false }).rotateX(-Math.PI / 2); };
  // an open heart of round wire
  const heartRingGeo = r => { const pts = []; for (let i = 0; i < 48; i++) { const a = TAU * i / 48, x = 16 * Math.pow(Math.sin(a), 3), yy = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); pts.push(new THREE.Vector3(x / 16 * r, 0, -(yy + 2.5) / 16 * r)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 96, r * 0.13, 8, true); };
  garment.trims.forEach((t, i) => {
    const heartRing = t.style === 'heartring', ring = t.style === 'ring', wings = t.style === 'wings', heart = t.style === 'heart', tack = t.style === 'pull' || t.style === 'pin' || t.style === 'snap' || t.style === 'spike' || t.style === 'buckle' || ring || wings || heart || heartRing || t.style === 'tack' || t.style === 'toggle' || t.style === 'endcap', m = new THREE.Mesh(heart ? heartGeo(t.r) : heartRing ? heartRingGeo(t.r) : ring ? new THREE.TorusGeometry(t.r * 0.86, t.r * 0.14, 10, 40).rotateX(Math.PI / 2) : wings ? new THREE.BoxGeometry(t.r * 0.5, 0.16, t.r * 0.32) : new THREE.CylinderGeometry(t.r, t.r * 1.06, 0.26, 24), new THREE.MeshStandardMaterial({ color: t.colour ? t.colour : ring ? '#d9b25c' : wings || heart ? '#e6eaf0' : tack ? '#b87a4a' : t.style === 'dark' ? '#1a1a1c' : t.style === 'red' ? '#7a2226' : t.style === 'steel' ? '#d5d8dd' : '#f1eee6', roughness: heart ? 0.22 : tack ? 0.35 : t.style === 'steel' ? 0.3 : 0.5, metalness: wings ? 0.25 : heart ? 0.1 : tack ? 0.9 : t.style === 'steel' ? 0.35 : 0 }));
    if (ring || t.style === 'tack') { m.material.envMap = metalEnv(); m.material.envMapIntensity = ring ? 1.5 : 1.1; if (ring) m.material.roughness = 0.24; }   // polished metal has to have something to reflect
    if (wings) for (const sg of [1, -1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(t.r * 0.95, 0.12, t.r * 0.2), m.material); w.position.set(sg * t.r * 0.62, 0, -t.r * 0.1); w.rotation.y = sg * 0.22; m.add(w); }   /* 'wings': a small bar with a swept wing each side; 'dark': a black sewn button */   /* 'ring': an open metal ring, not a solid disc */
    // 'toggle': the plastic barrel of a cord stopper, lying along dir with the cord running through its middle, a groove round
    // it near the top where its spring button sits. 'endcap': the small rounded plastic cap on the end of a cord, along dir.
    if (t.style === 'toggle') { const h = 1.1 * t.r, R = 0.6 * t.r; m.geometry.dispose(); m.geometry = new THREE.LatheGeometry([[0, -h], [R * 0.72, -h], [R * 0.93, -h + 0.07], [R, -h * 0.6], [R * 1.05, 0], [R, h * 0.6], [R * 0.93, h - 0.07], [R * 0.72, h], [0, h]].map(q => new THREE.Vector2(...q)), 24).rotateX(PI / 2); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#ece9e0', roughness: 0.45, metalness: 0 });
      const groove = new THREE.Mesh(new THREE.TorusGeometry(R * 1.0, 0.045, 6, 32), new THREE.MeshStandardMaterial({ color: '#9a978f', roughness: 0.6 })); groove.position.z = -h * 0.45; m.add(groove); }
    if (t.style === 'endcap') { m.geometry.dispose(); m.geometry = new THREE.CapsuleGeometry(t.r, t.r * 1.6, 6, 14).rotateX(PI / 2); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#ece9e0', roughness: 0.5, metalness: 0 }); }
    if (t.style === 'ball') { m.geometry.dispose(); m.geometry = new THREE.SphereGeometry(t.r, 24, 16); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#a9abb2', roughness: 0.22, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.2 }); }   /* 'ball': a polished metal ball */
    if (t.style === 'bead') { m.geometry.dispose(); m.geometry = new THREE.SphereGeometry(t.r, 20, 14).scale(1, 1.25, 1); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#a8662f', roughness: 0.55, metalness: 0 }); }   /* 'bead': a turned wooden bead on the end of a cord */
    if (t.style === 'pull') { m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(t.r, 0.34, t.r * 1.5); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#cfc7b2', roughness: 0.35, metalness: 0.6, envMap: metalEnv(), envMapIntensity: 1.1 }); const tab = new THREE.Mesh(new THREE.BoxGeometry(t.r * 0.95, 0.12, t.r * 2.4), m.material); const hang = !t.dir && t.n[2] < -0.5 ? -1 : 1; /* on the back the trim is turned the other way up */ tab.position.set(0, 0.2, hang * t.r * 1.9); tab.rotation.x = hang * 0.06; m.add(tab); }   /* 'pull': a zip slider with its tab hanging down */
    if (t.style === 'snap') { m.geometry.dispose(); m.geometry = new THREE.SphereGeometry(t.r, 24, 12, 0, TAU, 0, PI / 2).scale(1, 0.45, 1); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#cfd2d8', roughness: 0.28, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.2 }); }   /* 'snap': the polished cap of a press stud */
    if (t.style === 'spike') { const r = t.r, L = t.len; m.geometry.dispose(); m.geometry = new THREE.LatheGeometry([[0, -0.1], [r * 1.25, -0.1], [r * 1.25, 0.06], [r * 1.02, 0.16], [r * 0.78, 0.18], [r * 0.82, 0.3], [r * 0.78, 0.4], [r * 0.34, 0.4 + (L - 0.4) * 0.6], [0.02, L], [0, L + 0.02]].map(q => new THREE.Vector2(...q)), 14); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#c6c8cc', roughness: 0.2, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.25 }); }   /* 'spike': a cone on a flange, as long as t.len */
    if (t.style === 'pin') {   /* 'pin': a safety pin lying on the cloth along dir, as long as 2 t.r: two wires, a coil at one end and a clasp at the other */
      const L = t.r, w = 0.24, wire = 0.075, bar = (x, y, l) => new THREE.CylinderGeometry(wire, wire, l, 8).rotateX(PI / 2).translate(x, y, 0); m.geometry.dispose(); m.geometry = bar(w, 0.12, 2 * L - 0.5);
      m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#d8b048', roughness: 0.25, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.3 });
      const pinW = new THREE.Mesh(bar(-w, 0.2, 2 * L - 0.35), m.material); pinW.position.z = 0.05; m.add(pinW);
      const coil = new THREE.Mesh(new THREE.TorusGeometry(w * 1.15, wire, 8, 24).rotateY(PI / 2).rotateZ(PI / 2), m.material); coil.position.set(0, 0.16, -L + 0.12); m.add(coil);
      const head = new THREE.Mesh(new THREE.BoxGeometry(2 * w + 0.22, 0.2, 0.55), m.material); head.position.set(0, 0.16, L - 0.2); m.add(head);
    }
    if (t.style === 'buckle') { m.geometry.dispose(); m.geometry = new THREE.BoxGeometry(t.r * 2, 0.3, 0.45).translate(0, 0, -t.r * 0.78); m.material = new THREE.MeshStandardMaterial({ color: t.colour || '#c9ccd2', roughness: 0.3, metalness: 0.95, envMap: metalEnv(), envMapIntensity: 1.2 }); for (const [w, d, x, z] of [[2 * t.r, 0.45, 0, 0.78 * t.r], [0.45, 1.56 * t.r, t.r * 0.95, 0], [0.45, 1.56 * t.r, -t.r * 0.95, 0], [0.3, 1.7 * t.r, 0, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.3, d), m.material); b.position.set(x, w === 0.3 ? 0.25 : 0, z); m.add(b); } }   /* 'buckle': a square frame with a prong */
    if (ring) {   // each lace ends in a loop round the ring's rim, so it can be seen to hold on to it
      m.userData.knots = [];
      for (const sg of [1, -1]) { const id = 'bridge' + (sg > 0 ? 'L' : 'R'); if (!garment.byId[id]) continue;
        const k = new THREE.Mesh(new THREE.TorusGeometry(t.r * 0.14 + 0.09, 0.1, 8, 20), new THREE.MeshStandardMaterial({ color: fabOf(id).colour, roughness: 0.6 })); k.scale.z = 3; k.position.set(sg * t.r * 0.86, 0, 0); m.add(k); m.userData.knots.push([k, id]); }
    }
    if (!tack) for (const [dx, dz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(t.r * 0.13, t.r * 0.13, 0.3, 8), dark); h.position.set(dx * t.r * 0.28, 0, dz * t.r * 0.28); m.add(h); }
    cloth.add(m);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...t.n).normalize());
    if (t.dir) { const Y = new THREE.Vector3(...t.n).normalize(), Z = new THREE.Vector3(...t.dir); Z.addScaledVector(Y, -Z.dot(Y)); if (Z.length() > 1e-3) { Z.normalize(); q.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z)); } }   // dir: which way along the cloth it points (the tab of a slider)
    const Y = tray(), [tx, tz] = [TX0 + 12 + marker.length + 18 + Y.zipW + Math.floor(i / Y.rows) * 5, -marker.width / 2 + 14 + (i % Y.rows) * 5];
    trimObjs.push({ t, mesh: m, q, T: [tx, TY + 0.6 - turnG.position.y, tz], W: t.pos, F: [t.pos[0] + t.n[0] * 34, t.pos[1] + t.n[1] * 34, t.pos[2] + t.n[2] * 34], f: 0, w: 0, tf: 0, tw: 0, first: firstOp(t.id), dirty: true });
  });
  buildStitches();
}
const lineMat = (color, dashed) => dashed ? new THREE.LineDashedMaterial({ color, dashSize: 0.9, gapSize: 0.6 }) : new THREE.LineBasicMaterial({ color });
function buildDecor(p, tx, tz, n) {
  const G = new THREE.Group(), y = TY + 0.62 + 0.01 * n, V = c => new THREE.Vector3(tx + c[1], y, tz + c[0]);
  const out = p.outline(), cut = SF.offsetOutline(out, 1);
  const a = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(cut.map(V)), lineMat('#11141a')); G.add(a);
  if (!p.spec.ribbon) { const s = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(out.map(V)), lineMat('#ffffff', true)); s.computeLineDistances(); G.add(s); }
  if (p.h > 8 && p.w > 3) {   // grain arrow, along the cloth length
    const L = Math.min(p.h * 0.5, 30), c0 = p.flatAt(0.5, 0.5), h = Math.min(2, p.w * 0.2);
    const pts = [[c0[0], c0[1] - L / 2], [c0[0], c0[1] + L / 2], [c0[0] - h, c0[1] + L / 2 - h * 1.4], [c0[0], c0[1] + L / 2], [c0[0] + h, c0[1] + L / 2 - h * 1.4], [c0[0], c0[1] - L / 2], [c0[0] - h, c0[1] - L / 2 + h * 1.4], [c0[0], c0[1] - L / 2], [c0[0] + h, c0[1] - L / 2 + h * 1.4]];
    const seg = []; for (let i = 0; i + 1 < pts.length; i += (i === 0 ? 1 : 2)) seg.push(V(pts[i]), V(pts[i + 1]));
    G.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), lineMat('#ffffff')));
  }
  const c = p.flatAt(0.5, 0.5); G.userData.label = new THREE.Vector3(tx + c[1], y, tz + c[0]);
  tableG.add(G); return G;
}

// -------- stitching drawn on the garment
const lineMats = [];
function buildStitches() {
  lineMats.length = 0;
  const V = SF.vec;
  garment.ops.forEach(op => {
    const seg = [], add = (a, b) => seg.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    const lift = (pid, u, v, h = garment.byId[pid].spec.layer < 0 ? -0.1 : 0.12 /* a lining's own rows stay under the cloth over it */) => { const p = garment.byId[pid], P = p.at(u, v), n = p.norAt(u, v); return [P[0] + n[0] * h, P[1] + n[1] * h, P[2] + n[2] * h]; };
    for (const ln of op.lines) {
      const pts = ln.uv.map(c => lift(ln.piece, c[0], c[1], ln.lift));
      // walk the polyline laying stitches of 0.34 cm with a small gap
      const SL = ln.zig ? 0.3 : 0.34, GAP = ln.zig ? 0 : 0.11; let i = 0, t = 0, cur = pts[0], k = 0, side = 1;
      const adv = d => { while (i < pts.length - 1) { const l = V.dist(pts[i], pts[i + 1]); if (t + d <= l) { t += d; return V.lerp3(pts[i], pts[i + 1], t / l); } d -= l - t; i++; t = 0; } return null; };
      const p0 = garment.byId[ln.piece];
      // under a man the fork of a loose leg is folded away behind the cloth that shows (the chart's fork): no stitches are drawn on it
      const fork = p0.spec.chart && p0.spec.chart.fork, par = p0.drafted && p0.drafted.par, hid = fork && par ? ln.uv.map(c => fork(...p0.gridAt(par, 2, c[0], c[1]))) : null;
      for (;;) {
        let nx = adv(SL); if (!nx) break;
        if (ln.zig) { const c = ln.uv[Math.min(i, ln.uv.length - 1)], n = p0.norAt(c[0], c[1]), tg = V.norm(V.sub(pts[Math.min(i + 1, pts.length - 1)], pts[i])), w = V.cross(n, tg); side = -side; nx = [nx[0] + w[0] * 0.22 * side, nx[1] + w[1] * 0.22 * side, nx[2] + w[2] * 0.22 * side]; }
        if (!(hid && (hid[i] || hid[Math.min(i + 1, hid.length - 1)]))) add(cur, nx); k++;
        const g = GAP ? adv(GAP) : nx; if (!g) break; cur = ln.zig ? nx : g;
      }
    }
    const slits = [];
    for (const m of op.marks) {
      const p = garment.byId[m.piece], P = lift(m.piece, m.u, m.v, m.len ? 0.5 : 0.3), du = V.norm(V.sub(p.at(Math.min(1, m.u + 0.05), m.v), p.at(Math.max(0, m.u - 0.05), m.v))), dv = V.norm(V.sub(p.at(m.u, Math.min(1, m.v + 0.05)), p.at(m.u, Math.max(0, m.v - 0.05))));
      const mk = (a, b, d) => [P[0] + du[0] * a + dv[0] * b, P[1] + du[1] * a + dv[1] * b + (d || 0), P[2] + du[2] * a + dv[2] * b];
      if (m.type === 'tack') { for (let j = 0; j < 9; j++) { const x = -0.5 + j / 8; add(mk(x, j % 2 ? 0.1 : -0.1), mk(x + 0.125, j % 2 ? -0.1 : 0.1)); } }
      else { const L = m.len || 0.9, W = L / 0.9;
        /* a hole cut across lies level, whatever the slant of the piece's own lines */
        if (!m.vertical) { const h = Math.hypot(du[0], du[2]) || 1; du[0] /= h; du[1] = 0; du[2] /= h; }
        const along = m.vertical ? (s, o) => mk(o, s) : (s, o) => mk(s, o); for (let j = 0; j < 12; j++) { const s = -L + 2 * L * j / 12; for (const o of [-0.13 * W, 0.13 * W]) add(along(s, o - 0.06), along(s + L / 6, o + 0.06)); } add(along(-L, -0.2 * W), along(-L, 0.2 * W)); add(along(L, -0.2 * W), along(L, 0.2 * W));
        /* a long hole also shows its cut: a dark slot between the two beads */
        if (m.len) { const a = along(-L + 0.08, 0), b = along(L - 0.08, 0); slits.push(a[0], a[1], a[2], b[0], b[1], b[2]); } }
    }
    const geo = new LineSegmentsGeometry(); geo.setPositions(seg.length ? seg : [0, 0, 0, 0, 0, 0]);
    const mat = new LineMaterial({ color: op.thread || S.thread, linewidth: op.threadWidth || 0.17 /* cm; a finer row where a thick one would show past a thin edge seen side on */, worldUnits: true }); mat.userData.own = op.thread; lineMats.push(mat);   /* op.thread: a seam sewn in a thread of its own, whatever the garment's */
    const mesh = new LineSegments2(geo, mat); mesh.frustumCulled = false; cloth.add(mesh);
    if (slits.length) { const sg = new LineSegmentsGeometry(); sg.setPositions(slits); const sm = new LineSegments2(sg, new LineMaterial({ color: '#0d0606', linewidth: 0.2, worldUnits: true })); sm.frustumCulled = false; sm.renderOrder = 1; mesh.add(sm); }
    opLines.push({ mesh, geo, n: seg.length / 6, seg, shown: -1 });
  });
}
const head = new THREE.Mesh(new THREE.SphereGeometry(0.9, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffe08a' })); head.userData.keepGeo = true; head.visible = false; turnG.add(head);

// -------- table
function buildTable() {
  for (const o of [...tableG.children]) { tableG.remove(o); o.traverse(c => { if (c.geometry) pendingDispose.push(c.geometry); if (c.material) pendingDispose.push(c.material); }); }
  const tw = tray().w, L = marker.length + 36 + (tw ? tw + 14 : 0), W = marker.width + 24, cx = TX0 + L / 2;
  const top = new THREE.Mesh(new THREE.BoxGeometry(L, 4, W), new THREE.MeshStandardMaterial({ color: '#7d6a52', roughness: 0.7 })); top.position.set(cx, TY - 2.2, 0); tableG.add(top);
  const lay = new THREE.Mesh(new THREE.PlaneGeometry(marker.length + 24, marker.width), new THREE.MeshStandardMaterial({ color: '#cfc8b8', roughness: 1 })); lay.rotation.x = -PI / 2; lay.position.set(TX0 + 12 + marker.length / 2, TY + 0.1, 0); tableG.add(lay);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(5, TY - 4, 5), dark); leg.position.set(cx + sx * (L / 2 - 8), (TY - 4) / 2, sz * (W / 2 - 8)); tableG.add(leg); }
}

// -------- placements over time
function targets() {
  const set = (o) => {
    if (S.stage === 5 || (S.stage === 1 && !S.dress)) { o.tf = 0; o.tw = 0; }
    else if (S.stage >= 7 || S.stage < 5 || o.first <= S.op) { o.tf = 1; o.tw = 1; }   // on the Model, Pose, Accessories and Cloth pages the garment is worn, as on the Finished page
    else { o.tf = 1; o.tw = 0; }
  };
  objs.forEach(set); trimObjs.forEach(set);
}
const selfGlow = o => o.p.spec.kind !== 'zip' && (SF.CLOTHS[fabOf(o.p.id).cloth] || {}).glow ? 0xffffff : 0;   // a cloth that shines by itself
// The garment as worn, for the preview beside the cutting table: every piece, button and row of stitching is put on the
// figure, draw() is called, and all of it goes back to the table. The cloth is the pieces' own, so the preview wears
// whatever the table shows; only the tint of a chosen piece is left out, so that its colour is seen as it is.
function asWorn(draw) {
  const back = [], show = (o, v) => { const was = o.visible; back.push(() => { o.visible = was; }); o.visible = v; };
  for (const o of objs) {
    if (!o.worn) {
      const own = o.mesh.geometry, g = o.worn = new THREE.BufferGeometry(); g.setIndex(own.index); g.setAttribute('uv', o.uvW ? new THREE.BufferAttribute(o.uvW, 2) : own.attributes.uv);
      g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(o.W), 3)); clothNormals(g, o.p); g.computeBoundingSphere();
    }
    const own = o.mesh.geometry; back.push(() => { o.mesh.geometry = own; }); o.mesh.geometry = o.worn; if (o.fur && o.fur.visible) { o.worn.setAttribute('aOut', own.attributes.aOut); o.fur.geometry = o.worn; back.push(() => { o.fur.geometry = own; }); }
    const em = o.p.id === S.sel && o.mesh.material.emissive; if (em) { const was = em.getHex(); back.push(() => em.setHex(was)); em.setHex(selfGlow(o)); }
    if (o.liner) show(o.liner, true);
    if (o.decor) show(o.decor, false);
  }
  for (const o of trimObjs) { const at = o.mesh.position.clone(), q = o.mesh.quaternion.clone(); back.push(() => { o.mesh.position.copy(at); o.mesh.quaternion.copy(q); }); o.mesh.position.set(...o.W); o.mesh.quaternion.copy(o.q); }
  opLines.forEach((L, i) => { const n = garment.ops[i].foldedBy ? 0 : L.n, was = L.geo.instanceCount; back.push(() => { L.geo.instanceCount = was; }); L.geo.instanceCount = n; show(L.mesh, n > 0); });
  show(tableG, false); show(figure, true); show(cloth, true); show(head, false);
  draw();
  for (const f of back) f();
}
const ease = t => t * t * (3 - 2 * t);
// How a piece catches the light. Just over the crotch a leg's cloth lies flat on the front or the back, and right under that it turns
// in between the legs: lit by the mean of the two, as elsewhere, the last row over the turn looked folded in, a bright V. Those
// points are lit by the cloth above them alone (piece.over, see crotchRows).
function clothNormals(g, p) {
  g.computeVertexNormals(); if (!p.over) return;
  const a = g.attributes.position.array, n = g.attributes.normal.array, W = p.nu + 1, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), S0 = new THREE.Vector3();
  for (let i = 0; i <= p.nu; i++) { const [j, w] = p.over(i / p.nu); if (w <= 0) continue; const k = j * W + i; S0.set(0, 0, 0);
    const tri = (x, y, z) => { A.fromArray(a, 3 * x); B.fromArray(a, 3 * y).sub(A); C.fromArray(a, 3 * z).sub(A); S0.add(B.cross(C)); };
    if (i < p.nu) { tri(k, k + 1, k + W + 1); tri(k, k + W + 1, k + W); } if (i > 0) tri(k - 1, k, k + W);
    if (S0.lengthSq() < 1e-12) continue; S0.normalize(); A.fromArray(n, 3 * k).lerp(S0, w).normalize().toArray(n, 3 * k); }
}
function movePieces(dt) {
  const step = (o, k) => {
    const f0 = o.f, w0 = o.w;
    if (o.tw < o.w) o.w = Math.max(o.tw, o.w - dt * k); else if (o.tf < o.f && o.w <= 0) o.f = Math.max(o.tf, o.f - dt * k);
    if (o.tf > o.f) o.f = Math.min(o.tf, o.f + dt * k); else if (o.tw > o.w && o.f >= 1) o.w = Math.min(o.tw, o.w + dt * k);
    return o.dirty || f0 !== o.f || w0 !== o.w;
  };
  for (const o of objs) {
    const moved = step(o, 1.1); if (o.liner) o.liner.visible = o.w >= 1 && o.f >= 1;   /* only once the sleeve is on the arm */
    if (!moved) continue; o.dirty = false;
    const a = o.mesh.geometry.attributes.position.array, f = ease(o.f), w = ease(o.w), T = o.T, F = o.F, W = o.W, lift = Math.sin(PI * o.f) * 26;
    for (let k = 0; k < a.length; k++) a[k] = lerp(lerp(T[k], F[k], f), W[k], w) + (k % 3 === 1 ? lift : 0);
    if (o.uvW) { const t = o.mesh.geometry.attributes.uv; for (let k = 0; k < t.array.length; k++) t.array[k] = lerp(o.uv[k], o.uvW[k], w); t.needsUpdate = true; }   // the print goes over from how it lies on the flat piece to how it lies on the figure
    o.mesh.geometry.attributes.position.needsUpdate = true; clothNormals(o.mesh.geometry, o.p); o.mesh.geometry.computeBoundingSphere();
  }
  // pieces still waiting for their operation are ghosted, so they do not hide the work
  for (const o of objs) {
    const sheer = o.p.spec.kind === 'zip' ? 1 : (SF.CLOTHS[fabOf(o.p.id).cloth] || {}).sheer || 1, op = (S.stage === 6 ? lerp(0.34, 1, ease(o.w)) : 1) * sheer, m = o.mesh.material, open = !!(m.map && m.map.userData.open) || !!m.alphaMap;   /* a sheer cloth is drawn half see-through; a cloth with holes shows whatever is behind them */
    { const t = op < 1 || open; if (m.transparent !== t) { m.transparent = t; m.depthWrite = !t || !!(SF.CLOTHS[fabOf(o.p.id).cloth] || {}).layered; /* layered: fine cloth in many folds, which has to hide its own far side */ m.needsUpdate = true; } if (m.opacity !== op) m.opacity = op; if (m.alphaTest !== (open ? 0.04 : 0)) { m.alphaTest = open ? 0.04 : 0; m.needsUpdate = true; } o.mesh.renderOrder = t ? 2 : 0; }
  }
  for (const o of trimObjs) {
    if (!step(o, 1.1)) continue; o.dirty = false;
    const f = ease(o.f), w = ease(o.w);
    o.mesh.position.set(lerp(lerp(o.T[0], o.F[0], f), o.W[0], w), lerp(lerp(o.T[1], o.F[1], f), o.W[1], w) + Math.sin(PI * o.f) * 26, lerp(lerp(o.T[2], o.F[2], f), o.W[2], w));
    o.mesh.quaternion.slerpQuaternions(new THREE.Quaternion(), o.q, f);
  }
}
function showStitches() {
  head.visible = false;
  opLines.forEach((L, i) => {
    let r = 0;
    if (S.stage >= 7 || (S.stage > 1 && S.stage < 5) || (S.stage === 1 && S.dress)) r = 1;
    else if (S.stage === 6) r = i < S.op ? 1 : i === S.op ? clamp((S.opT - 0.3) / 0.7, 0, 1) : 0;
    const fold = garment.ops[i].foldedBy; if (fold && (S.stage !== 6 || S.op >= fold)) r = 0;   // a row that a later turn of the edge has hidden
    const n = Math.round(L.n * r);
    if (n !== L.shown) { L.geo.instanceCount = n; L.shown = n; }
    L.mesh.visible = n > 0;
    if (S.stage === 6 && i === S.op && r > 0 && r < 1 && n > 0) { const k = (n - 1) * 6; head.position.set(L.seg[k + 3], L.seg[k + 4], L.seg[k + 5]); head.visible = true; }
  });
}

// -------- cameras
let tween = null;
function camFor(stage, asp = camera.aspect) {
  const H = body.M.height, far = Math.max(1, 0.78 / asp) * Math.max(1, H / 190);   /* a very tall figure is looked at from further off, so it still fits */
  if (stage === 5) { const len = marker.length + 34, cx = TX0 + 12 + len / 2 - 4, cz = -marker.width / 2 + marker.used / 2, d = Math.max(len / asp, marker.used + 26) * 1.78 + 40; return { pos: [cx - 0.001, TY + d, cz + d * 0.2], target: [cx, TY, cz] }; }
  if (stage === 6) return { pos: [150 * far, H * 0.66, 330 * far], target: [0, H * 0.5, 0] };
  return { pos: [70 * far, H * 0.6, 390 * far], target: [0, H * 0.5, 0] };
}
// Face the seam being sewn: look at the middle of the operation's stitching from a three-quarter angle.
function camForOp(i) {
  const L = opLines[i], H = body.M.height, far = Math.max(1, 0.78 / camera.aspect);
  if (!L || L.n < 1) return camFor(6);
  let cx = 0, cy = 0, cz = 0; for (let k = 0; k < L.seg.length; k += 3) { cx += L.seg[k]; cy += L.seg[k + 1]; cz += L.seg[k + 2]; }
  const n = L.seg.length / 3; cx /= n; cy /= n; cz /= n;
  const cur = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
  let az = Math.hypot(cx, cz) > 3 ? Math.atan2(cx, cz) + 0.35 : cur;
  const ty = lerp(H * 0.5, cy, 0.45), d = 1.95 * H * far, el = 0.2;
  return { pos: [d * Math.sin(az) * Math.cos(el), ty + d * Math.sin(el), d * Math.cos(az) * Math.cos(el)], target: [0, ty, 0] };
}
function flyTo(dst, now) {
  if (now) { camera.position.set(...dst.pos); controls.target.set(...dst.target); controls.update(); tween = null; return; }
  tween = { t: 0, p0: camera.position.clone(), t0: controls.target.clone(), p1: new THREE.Vector3(...dst.pos), t1: new THREE.Vector3(...dst.target) };
}

// -------- labels (HTML over the canvas)
const labels = $('labels'), v3 = new THREE.Vector3();
function putLabel(i, text, world, cls) {
  let d = labels.children[i]; if (!d) { d = document.createElement('div'); labels.appendChild(d); }
  v3.copy(world).project(camera);
  const vis = v3.z < 1 && Math.abs(v3.x) < 0.98 && Math.abs(v3.y) < 0.96;
  const x = (v3.x + 1) / 2 * labels.clientWidth, y = (1 - v3.y) / 2 * labels.clientHeight, hw = text.length * 3.1 + 8;
  const clash = vis && placed.some(b => Math.abs(b[0] - x) < b[2] + hw && Math.abs(b[1] - y) < 19);
  d.style.display = vis && !clash ? '' : 'none'; if (!vis || clash) return;
  placed.push([x, y, hw]);
  if (d.textContent !== text) d.textContent = text; d.className = cls || '';
  d.style.left = x.toFixed(1) + 'px'; d.style.top = y.toFixed(1) + 'px';
}
const placed = [];
function drawLabels() {
  placed.length = 0; let n = 0; const w = new THREE.Vector3();
  if (S.stage === 1) {
    const b = body, M = b.M, side = (yy, t) => { const p = b.torso(-PI / 2, yy); w.set(p[0] - 9, yy, p[2]).applyMatrix4(turnG.matrixWorld); putLabel(n++, t, w, 'tape'); };
    side(b.y.bust, `${M.bust ? 'Bust' : 'Chest'} ${M.chest} cm`); side(b.y.waist, `Waist ${M.waist} cm`); side(b.y.hip, `Hip ${M.hip} cm`);
    if (S.mode !== 'stand') {
    w.set(0, M.height + 6, 0); putLabel(n++, `Height ${M.height} cm`, w);
    w.set(0, b.y.crotch / 2, 0).applyMatrix4(turnG.matrixWorld); putLabel(n++, `Inside leg ${Math.round(b.y.crotch)} cm`, w);
    const hp = b.armPoint(1, 0, b.armLen / 2, b.armR(b.armLen / 2) + 7); w.set(...hp).applyMatrix4(turnG.matrixWorld); putLabel(n++, `Arm ${M.arm} cm`, w);
    const ua = b.armPoint(-1, 0, 0.27 * b.armLen, b.armR(0.27 * b.armLen) + 9); w.set(...ua).applyMatrix4(turnG.matrixWorld); putLabel(n++, `Upper arm ${M.upperArm} cm`, w);   // on the other arm, at the biceps
    }
    w.set(-M.shoulder / 2 - 16, b.y.shoulder + 5, 0).applyMatrix4(turnG.matrixWorld); putLabel(n++, `Shoulders ${M.shoulder} cm`, w);
  } else if (S.stage === 5) {
    for (const o of objs) if (o.decor && !o.p.spec.small && o.p.w * o.p.h > 60) putLabel(n++, o.p.name, o.decor.userData.label);
  }
  while (labels.children.length > n) labels.lastChild.remove();
}

// -------- machine view
function fabForMachine(op) {
  const ids = op.used.filter(id => garment.byId[id] && garment.byId[id].spec.kind !== 'zip');
  return [fabTex(fabOf(ids[0] || garment.pieces[0].id)), fabTex(fabOf(ids[1] || ids[0] || garment.pieces[0].id))];
}
const ROLE = { needle: 'needle thread', needle2: 'second needle thread', bobbin: 'bobbin thread', looper: 'looper thread', looper2: 'second looper thread', upperLooper: 'upper looper thread', lowerLooper: 'lower looper thread', chainNeedle: 'chainstitch needle thread', chainLooper: 'chainstitch looper thread' };
function syncMachine() {
  if (S.stage !== 6 || !garment) return;
  const op = garment.ops[S.op], M = op.machine && SF.MACHINES[op.machine];
  $('nomachine').style.display = M ? 'none' : 'flex'; $('mcap').style.display = M ? '' : 'none';
  $('opnote').textContent = `Step ${op.n} of ${garment.ops.length}. ${op.note}`;
  if (!M) { $('mtitle').textContent = 'No sewing machine'; $('msub').textContent = ''; $('nomachine').textContent = op.note; return; }
  $('mtitle').textContent = `${M.name} · stitch class ${M.stitch}`; $('msub').textContent = `${M.blurb} Seam: ${(SF.SEAMS[op.seam].name || op.seam).toLowerCase()}.`;
  const lg = $('legend'); lg.innerHTML = '';
  if ($('teach').checked) for (const t of SF.stitchThreads(op.machine, {})) { const s = document.createElement('span'); s.innerHTML = `<i style="background:${t.teach}"></i>${ROLE[t.role] || t.role}`; lg.appendChild(s); }
  if (mv) { const [a, b] = fabForMachine(op); mv.setOperation({ machine: op.machine, seam: op.seam, texTop: a, texBottom: b, threadColor: S.thread, stitchLen: 2.5 }); }
}
function machineOpts() { if (mv) mv.setOptions({ speed: +$('mspeed').value, cutaway: $('cutaway').checked, seeThrough: $('see').checked, below: $('below').checked, teachColours: $('teach').checked }); $('mspeedV').textContent = (+$('mspeed').value).toFixed(1); }

// -------- rebuilds
// garmentMs: how long the garment last took to draft; draftMs: from scratch (a new pose can be quicker, see later); needLook:
// the other garments of the look to be drawn again (ui-06b-look.js)
let needBody = true, needGarment = true, needLook = true, garmentMs = 0, draftMs = 0;
// Trousers that go into the boots: only how they are worn changes, the flat pieces stay as drafted.
function tuckIn() {
  if (!bootTuck[1] && !bootTuck[-1]) return;
  for (const p of garment.pieces) { if (!(p.spec.chart && p.spec.chart.f0)) continue;
    const fn = bootTuck[p.pos[0] < 0 ? -1 : 1], yMax = Math.max(body.y.knee + 14, body.y.knee * 1.3, (fn && fn.top || 0) + 2); if (!fn) continue;
    for (let k = 0; k < p.pos.length; k += 3) if (p.pos[k + 1] < yMax) { const Q = fn([p.pos[k], p.pos[k + 1], p.pos[k + 2]]); p.pos[k] = Q[0]; p.pos[k + 1] = Q[1]; p.pos[k + 2] = Q[2]; } }
  for (const t of garment.trims) { const fn = bootTuck[t.pos[0] < 0 ? -1 : 1]; if (fn && t.pos[1] < body.y.knee) t.pos = fn(t.pos); }
}
// A hood worn up turns and nods with the head. Like the boots above, only how it is worn changes: it is drafted round
// the head held straight, and here it is turned about the head's own pivot (where the head meets the neck) by the head's
// turn and nod: not at all along the seam to the neckline, more and more up its first stretch, and in full from there up.
// A hood that is not up (lying on the back) does not reach the head and is left alone.
function headUp() {
  const turn = (S.headTurn || 0) * PI / 180, nod = -(S.headNod || 0) * PI / 180; if (!turn && !nod) return;
  const py = body.y.chin - 1.5, pz = 0.3;
  const rot = (x, y, z, w) => { const a = turn * w, b = nod * w;
    /* as the head's own rotation (Euler YXZ): about x by the nod, then about y by the turn */
    const dy = y - py, dz = z - pz, y2 = dy * Math.cos(b) - dz * Math.sin(b), z2 = dy * Math.sin(b) + dz * Math.cos(b);
    return [x * Math.cos(a) + z2 * Math.sin(a), py + y2, pz - x * Math.sin(a) + z2 * Math.cos(a)]; };
  for (const p of garment.pieces) { if (!/^(hood|cowl|faceH)/.test(p.id) && !/^hood\b/i.test(p.spec.name || '')) continue;   /* faceH: the facing inside a hood's face edge */
    let top = -1e9; for (let k = 1; k < p.pos.length; k += 3) top = Math.max(top, p.pos[k]); if (top < py + 4) continue;
    const W = p.nu + 1;
    for (let k = 0; k < p.pos.length / 3; k++) { const t = Math.min(1, Math.floor(k / W) / p.nv / 0.35), w = t * t * (3 - 2 * t); if (!w) continue;
      const Q = rot(p.pos[3 * k], p.pos[3 * k + 1], p.pos[3 * k + 2], w); p.pos[3 * k] = Q[0]; p.pos[3 * k + 1] = Q[1]; p.pos[3 * k + 2] = Q[2]; } }
}
// The chosen garment's meshes made again from its pieces as they are, each piece where it was (on the table, floating
// or worn): after a rebuild, or when it is laid clear of the rest of the look or no longer (lookLayer).
function drawPieces() {
  const keep = objs.map(o => [o.p.id, o.f, o.w]), keepT = trimObjs.map(o => [o.t.id, o.f, o.w]);
  buildPieces();
  S.op = clamp(S.op, 0, garment.ops.length - 1);
  targets();
  for (const o of objs) { const k = keep.find(e => e[0] === o.p.id); if (k) { o.f = k[1]; o.w = k[2]; } else { o.f = o.tf; o.w = o.tw; } }
  for (const o of trimObjs) { const k = keepT.find(e => e[0] === o.t.id); if (k) { o.f = k[1]; o.w = k[2]; } else { o.f = o.tf; o.w = o.tw; } }
}
// rebuild does its work in steps, so that the start (ui-10-start.js) can show how far it has got between them; every other
// caller runs them all at once. Each step yields the share of the work done once it is finished.
function rebuild() { for (const _ of rebuildSteps()); }
// rebuild for long work done in steps (see busy): the workers draft the garment's pieces and then draw its fabrics, while the
// progress box says so. steps: what to say after each step (rebuildSteps' names), and the share of the work done.
async function rebuildAsync(step, steps, plan = null) {
  for (const next of rebuildSteps(true)) {
    if (next === 'garment') {   // every garment of the look at the same time, each piece by whichever worker is free
      await step(...steps.garment); const others = S.look && lookShown() ? SF.lookWorn(S.look).filter(([slot]) => slot !== S.look.chosen).map(([, r]) => r) : [];
      const [ms] = await Promise.all([draftAhead(S.garment, body, S.fit, plan), ...others.map(r => draftAhead(r.garment, body, r.fit))]);
      if (ms) garmentMs = draftMs = ms; continue; }   // how long drafting it takes, for later()
    if (next === 'figure') {   // the fabrics of them all, once the others are built from what the workers drafted
      await step(...steps.tiles); lookReady();
      await makeTiles([...fabricsOf(garment), ...sideGarments.filter(s => s.garment && !s.held).flatMap(s => [...SF.fabricsUsed(s.garment, s.rec.fabric, s.rec.over).values()])]); }
    await step(...steps[next]);
  }
  // The new cloths' shaders are compiled side by side by the browser meanwhile, instead of one after another while the page stands still.
  turnG.updateMatrixWorld(); castShadows(turnG); await renderer.compileAsync(scene, camera); keepPrograms();
}
function* rebuildSteps(waited = false) {   // waited: the caller has had the workers draft it already (rebuildAsync)
  const fresh = needBody;
  if (needBody) { saveSettings(); body = SF.makeBody(SF.orderMeasures(S.M, S.mode));
    needBody = false; needGarment = true; }   // the figure is built after the garment: its boots depend on the trouser legs
  if (fresh && $('legsOut')) $('legsOut').textContent = `Girths now: thigh ${Math.round(body.legGirth(body.yMidThigh))} cm, knee ${Math.round(body.legGirth(body.y.knee))} cm, calf ${Math.round(body.legGirth(body.y.calf))} cm, ankle ${Math.round(body.legGirth(body.y.ankle))} cm.`;
  // While an arm, a leg or the head is being dragged on the Pose page, a garment that takes long to draft is not drafted
  // for every step (the drag would move in jerks): the figure alone follows, and the garment is drafted again when it is let go.
  if (needGarment && grab.on && garmentMs > 150) grab.on.light = true;   // known to be slow: left off from the first step of a drag
  if (needGarment && grab.on && grab.on.light) { needGarment = false; const g0 = garment; garment = null; buildFigure(); garment = g0; cloth.visible = false; holdLook(); return; }
  if (needGarment) {
    yield 'garment';   // before the garment is drafted: a caller that can wait has its pieces drafted by the workers (rebuildAsync)
    needGarment = false;
    if (!waited && later()) { if (fresh) { const g0 = garment; garment = null; buildFigure(); garment = g0; cloth.visible = false; clothHeld = true; holdLook(); } return; }
    const ready = SF.premadeKey(SF.garmentKey(S.garment, body, S.fit)), kept = !!SF.restFlats(S.garment, body, S.fit), t0 = performance.now(); garment = SF.buildGarment(S.garment, body, S.fit); if (!ready) { garmentMs = performance.now() - t0; if (!kept) draftMs = garmentMs; } if (grab.on && garmentMs > 150) grab.on.light = true;
    if (clothHeld) { clothHeld = false; cloth.visible = S.stage > 1 || S.dress; }   /* too slow to follow a drag: left off until the figure is let go */ marker = SF.makeMarker(garment.pieces); yield 'figure';
    lookHeld = false; lookReady(); buildFigure();   // after the garments of the look: stand or hanging rail, and how much of a boot shows, depend on them
    lookLayer(); rewear(); yield 'pieces';   // into the boots, the hood up, and clear of the other garments of the look (ui-06b-look.js)
    buildTable(); drawPieces();
    if (S.sel && !garment.byId[S.sel]) S.sel = null;
    uiGarment(); syncMachine(); saveSettings();   // so is a new garment or fit
    needLook = true;   // the figure may have changed under the other garments of the look
  }
  if (needLook && !needGarment) buildLook();
}
function retexture() {
  const LW = lookLegsOf(); if (sockMat && LW && LW.g.byId.legL) { const was = !!(sockMat.map && sockMat.map.userData.open); sockMat.map = fabTex(LW.fab('legL')); sockOpen(); if (was !== sockMat.map.userData.open) needBody = true; }   // a change between solid and open cloth changes how the foot is built
  for (const o of objs) if (o.p.spec.kind !== 'zip') { const f = fabOf(o.p.id); o.mesh.material.map = fabTex(f); o.mesh.material.roughness = SF.CLOTHS[f.cloth].rough; if (o.mesh.material.userData.uPhoto) { o.mesh.material.userData.uPhoto.value = SF.CLOTHS[f.cloth].photo ? 1 : 0; o.mesh.material.userData.uDuo.value.set(SF.CLOTHS[f.cloth].duo || '#000'); o.mesh.material.userData.uDuoK.value = SF.CLOTHS[f.cloth].duo ? 1 : 0; o.mesh.material.userData.uLus.value = SF.CLOTHS[f.cloth].lustre ? 1 : 0; o.mesh.material.userData.uPile.value = SF.CLOTHS[f.cloth].pile || 0; o.mesh.material.userData.uSlant.value = SF.CLOTHS[f.cloth].slant || 0; } furry(o); o.mesh.material.metalness = SF.CLOTHS[f.cloth].metal || 0; o.mesh.material.iridescence = SF.CLOTHS[f.cloth].irid || 0; o.mesh.material.iridescenceThicknessMap = SF.CLOTHS[f.cloth].irid && (!SF.CLOTHS[f.cloth].metal || SF.CLOTHS[f.cloth].flat) ? iridMap() : null; o.mesh.material.iridescenceIOR = SF.CLOTHS[f.cloth].metal ? 1.6 : 2.3; o.mesh.material.envMap = clothEnv(SF.CLOTHS[f.cloth]); o.mesh.material.normalMap = clothRelief(SF.CLOTHS[f.cloth], o.p); clothGlow(o.mesh.material, SF.CLOTHS[f.cloth]); o.mesh.material.needsUpdate = true; }
  for (const m of lineMats) m.color.set(m.userData.own || S.thread);
  for (const o of trimObjs) for (const [k, id] of o.mesh.userData.knots || []) k.material.color.set(fabOf(id).colour);
  syncMachine(); uiFabric(); saveSettings();   // a new cloth, print, colour or thread is kept at once
}

