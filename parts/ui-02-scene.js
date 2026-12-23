// -------- state
const MERGED = { coatgoth: 'coatvinyl', jeans: 'straightlegjeans', shirt: 'stripedshirt', dress: 'floralsundress', shorts: 'chinoshorts', bikini: 'polkadotbikini', leggings: 'heatherleggings', swimsuit: 'redtankswimsuit', hotshorts: 'jerseyhotshorts', bluedress: 'bluevinyldress', golddress: 'dragonqipao', longdress: 'colourblockmaxi', jeanshorts: 'cuffeddenimshorts', goldshorts: 'goldfoilshorts', metalshorts: 'silverfoilshorts', bikeshorts: 'leopardbikeshorts', rainbowshorts: 'tiedyeshorts', puffercoat: 'redpuffercoat', pufferjacket: 'greypufferjacket', catsuitred: 'redvinylcatsuit', catsuitbeige: 'beigevinylcatsuit', flarepants: 'paisleyflares', zipbody: 'redvinylbodysuit', tennisskirt: 'pleatedtennisskirt', leatherjacket: 'blackleatherjacket', halterbody: 'plungehalterbody', sequinsuit: 'emeraldsequinsuit', tailoredsuit: 'cameljumpsuit', cutoutsuit: 'whitecutoutsuit', croptop: 'pinkracercroptop' };   // garments that are now a setting of another one, or were renamed (2026-12-03: names too broad to search for), so old links and saved settings still find them
const SERVER = !!document.querySelector('meta[name="sew-server"]');   // served by server/app.py, which puts that mark in; on a static site there is none, and nothing is asked of a server
const S = {
  stage: (p => p === 'finished' ? (Q.get('tab') === 'sew' ? 6 : Q.get('tab') === 'export' ? 8 : Q.get('tab') === 'picture' && SERVER ? 10 : 7) : p === 'cloth' ? (Q.get('tab') === 'customize' ? 5 : 4) : ({ model: 1, pose: 2, accessories: 3 })[p] || 9)(Q.get('stage')), /* The link's &stage= names the page: studio, model, pose, accessories, cloth or finished; without one, or with any other, the page opens on Home. Inside, the stages keep their own numbers: Studio 9, Model 1, Pose 2, Accessories 3; Cloth has Type (4) and Customize (5); Finished has the finished view (7), Sew (6) and Export (8). Home is the Studio's scene with its own panel (S.home). */
  home: !['studio', 'model', 'pose', 'accessories', 'cloth', 'finished'].includes(Q.get('stage')), form: ({ w3: 'wl', m3: 'ml', ag: 'w', ab: 'm' })[Q.get('form')] || (SF.FORMS[Q.get('form')] ? Q.get('form') : 'w'), mode: Q.get('mode') === 'stand' ? 'stand' : 'figure', xray: Q.has('xray'), xrayKind: Q.get('xray') === 'robot' ? 'robot' : 'bones', shoe: Q.get('shoe') || 'none', hat: Q.get('hat') || 'none', glasses: Q.get('glasses') || 'none', headTurn: +(Q.get('headTurn') || 0), headNod: +(Q.get('headNod') || 0), M: null, garment: SF.GARMENTS[MERGED[Q.get('g')] || Q.get('g')] ? MERGED[Q.get('g')] || Q.get('g') : 'straightlegjeans', fit: {}, fabric: null, over: {}, thread: '#c98a2b',
  dress: Q.get('dress') !== '0', animPose: false, handles: true, lab: { temp: 0.5, changes: 20, fabrics: 9, misfit: 1 }, sel: null, op: +(Q.get('op') || 0), opT: +(Q.get('t') || 0), playing: false, lineSpeed: 1, turn: false, wait: 0,
};
S.M = { ...SF.FORMS[S.form] };
// The face: eyes, eyebrows and makeup. Each is a look picked from a list and a colour, empty for the look's own; in a link
// as &eyes=doll&eyec=3c7fbf (six hex digits, no #).
const LOOK_KEYS = [['lips', 'lipC', 'lipc'], ['eyes', 'eyeC', 'eyec'], ['brows', 'browC', 'browc'], ['shadow', 'shadowC', 'shadowc'], ['liner', 'linerC', 'linerc'], ['nails', 'nailC', 'nailc'], ['toeNails', 'toeNailC', 'toenailc', 'toenails'], ['cheeks', 'cheekC', 'cheekc'], ['details', 'detailC', 'detailc'], ['beard', 'beardC', 'beardc'], ['earrings', 'earringC', 'earringc'], ['piercings', 'piercingC', 'piercingc'], ['necklace', 'necklaceC', 'necklacec'], ['navel', 'navelC', 'navelc'], ['bracelet', 'braceletC', 'braceletc'], ['gloves', 'gloveC', 'glovec'], ['belt', 'beltC', 'beltc'], ['socks', 'sockC', 'sockc'], ['scarf', 'scarfC', 'scarfc']];   // setting, its colour, the colour's name in a link, the setting's name in a link (without it, the setting's)
for (const [k, c, q, ql] of LOOK_KEYS) { S[k] = Q.get(ql || k) || 'none'; S[c] = /^[0-9a-f]{6}$/i.test(Q.get(q) || '') ? '#' + Q.get(q) : ''; }
// the nails' shape and the length of their free edge in mm (&nailshape=almond&naillen=8), checked against the tables where the Nails card is made
S.nailShape = Q.get('nailshape') || 'oval'; S.nailLen = Q.has('naillen') ? +Q.get('naillen') : 3;
if (!Q.has('gloves') && SF.GLOVES[Q.get('g')]) S.gloves = Q.get('g');   // a link from when the gloves were garments (&g=operagloves): the gloves, worn with the usual garment
S.braceletOn = Q.get('braceleton') || 'left';   // which wrist a bracelet is on (&braceleton=both), checked against BRACELET_ON where the card is made
S.toeNailShape = Q.get('toenailshape') || 'square'; S.toeNailLen = Q.has('toenaillen') ? +Q.get('toenaillen') : 1;
const hairOf = id => ({ style: id, cut: 'loose', len: 38, curl: 0, vol: 30, c1: '#4b2a17', c2: '#ead6a8', mix: 'one', ...SF.HAIR_STYLES[id] });
S.hair = hairOf(SF.HAIR_STYLES[Q.get('hair')] ? Q.get('hair') : 'none');
const STILL = Q.has('still');
// The Model and Pose sliders, the figure choice, the shoes and the garment are kept in local storage, so a reload
// comes back to the same figure in the same clothes. A link that names a figure, shoe or garment uses that instead
// for that item, and a review still ignores storage altogether. Storage can be missing
// or blocked (private windows, some file:// setups); then nothing is saved and nothing breaks.
// The page used to be called Sewing Factory and lived on the same site, so what was saved under that name is taken over once.
const LAB_MAX = { changes: 20, fabrics: 9 };   // the far ends of two of the Lab's sliders, which mean no limit
const LS_KEY = 'sew-fantasy:measure:v1', M_DEFS = () => [...SF.MEASURES, ...SF.SHAPE, ...SF.TAPE, ...SF.BUST, ...SF.LEGS, ...SF.HEAD, ...SF.POSE, ...SF.POSE_R];
if (!STILL) try { const old = localStorage.getItem('sewing-factory:measure:v1'); if (old !== null && localStorage.getItem(LS_KEY) === null) localStorage.setItem(LS_KEY, old); } catch (e) { /* storage blocked */ }
// What a mannequin holds, as it is on the page: kept here across a reload, and saved and exported as a whole (ui-07e-mannequins.js).
// Not in it: how the visitor works (the Lab's sliders, the handles, the turntable, X-ray, the page they are on).
// A tape measurement that the chosen figure comes with and the visitor cleared is written as null, since one that is simply not
// there (an older entry) is the figure's own.
const measuresKept = (form, M) => Object.fromEntries(M_DEFS().filter(d => d.key in M || SF.TAPE.includes(d) && d.key in SF.FORMS[form]).map(d => [d.key, M[d.key] ?? null]));
const mannequinNow = () => ({ form: S.form, mode: S.mode, M: measuresKept(S.form, S.M), headTurn: S.headTurn, headNod: S.headNod, shoe: S.shoe, hat: S.hat, glasses: S.glasses, ...Object.fromEntries(LOOK_KEYS.flatMap(([k, c]) => [[k, S[k]], [c, S[c]]])), nailShape: S.nailShape, nailLen: S.nailLen, braceletOn: S.braceletOn, toeNailShape: S.toeNailShape, toeNailLen: S.toeNailLen, skin: S.skin, hair: (({ name, ...h }) => h)(S.hair), backdrop: S.backdrop, outfit: S.look && (lookSync(), S.look) });
function saveSettings() {
  if (STILL) return;
  try { localStorage.setItem(LS_KEY, JSON.stringify({ ...mannequinNow(), garment: S.garment, look: S.fit && { garment: S.garment, fit: S.fit, fabric: S.fabric, over: S.over, thread: S.thread, lab: S.labLook || null }, animPose: S.animPose, handles: S.handles, lab: S.lab, from: S.from, view: S.from ? figureView() : undefined })); } catch (e) { /* no storage */ }
  paintMannequin();
}
// Which saved mannequin or example the page's one was opened from, or saved as: { kind: 'own' or 'example', id, name, saved, held },
// held being what it held then, to tell whether it has been changed since. null: from neither.
S.from = null;
S.viewDue = null;   // the view it is to be seen from, until the start has got as far as the camera
// Does this parameter of a link set something a mannequin holds? (A page, a tab or the camera is not.) If so, what the link shows
// is no longer the mannequin it was opened from, and Save must not write it over that one.
const LINK_KEYS = ['g', 'with', 'form', 'mode', 'shoe', 'hat', 'glasses', 'headTurn', 'headNod', 'hair', 'hairmix', 'haircut', 'backdrop', 'skin', 'cloth', 'print', 'colour', 'nailshape', 'naillen', 'braceleton', 'toenailshape', 'toenaillen'];
const linkHolds = key => LINK_KEYS.includes(key) || LOOK_KEYS.some(([k, , q, ql]) => key === q || key === (ql || k)) || M_DEFS().some(d => d.key === key) || SF.HAIR.some(d => 'hair' + d.key === key) || Object.values(SF.GARMENTS).some(G => (G.fit || []).some(d => d.key === key));   // a fit slider of any garment: the link's own may not be the one worn now
// Readers of what was kept, for the start, for opening a saved mannequin and for a file: each value only if it is still a valid
// one, else its usual one. null if there is nothing to go by.
const isHex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), inRange = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi, listed = (T, id) => typeof id === 'string' && Object.hasOwn(T, id);
function savedHair(o) {
  if (!o || !listed(SF.HAIR_STYLES, o.style)) return null;
  const h = hairOf(o.style); for (const d of SF.HAIR) if (inRange(o[d.key], d.min, d.max)) h[d.key] = o[d.key];
  if (isHex(o.c1)) h.c1 = o.c1; if (isHex(o.c2)) h.c2 = o.c2; if (listed(SF.HAIR_MIX, o.mix)) h.mix = o.mix; if (listed(SF.HAIR_CUTS, o.cut)) h.cut = o.cut;
  return h;
}
function savedFigure(o) {
  if (!o || !listed(SF.FORMS, o.form)) return null;
  const M = { ...SF.FORMS[o.form] }; for (const d of M_DEFS()) if (o.M && inRange(o.M[d.key], d.min, d.max)) M[d.key] = o.M[d.key];
  if (o.M) for (const d of SF.TAPE) if (o.M[d.key] === null) delete M[d.key];   // cleared (measuresKept)
  return { form: o.form, M, headTurn: inRange(o.headTurn, -70, 70) ? o.headTurn : null, headNod: inRange(o.headNod, -25, 25) ? o.headNod : null };
}
function savedView(v) {
  return v && typeof v === 'object' && inRange(v.az, -7, 7) && inRange(v.el, -1.58, 1.58) && inRange(v.dist, 1, 5000) && [v.x, v.y, v.z].every(k => inRange(k, -2000, 2000)) && inRange(v.rot, -1e6, 1e6) ? { az: v.az, el: v.el, dist: v.dist, x: v.x, y: v.y, z: v.z, rot: v.rot } : null;
}
function savedFrom(f) {
  return f && typeof f === 'object' && (f.kind === 'own' || f.kind === 'example') && typeof f.id === 'string' && f.held && typeof f.held === 'object' ? { kind: f.kind, id: f.id, name: SF.mannequinName(f.name), saved: +f.saved || 0, held: f.held } : null;
}
let SAVED_LOOK = null;   // the garment's fit and cloths as they were left, put back once it is drafted (restoreLook)
let SAVED_OUTFIT = null;   // the look it was worn in (S.look, ui-07d-look.js), put back with it (startLook)
if (!STILL) try {
  const o = JSON.parse(localStorage.getItem(LS_KEY) || 'null'), ok = (v, lo, hi) => typeof v === 'number' && isFinite(v) && v >= lo && v <= hi;
  // the shoe, the headwear, the glasses and the garment: each unless the link names its own (the shoe is checked against the shoe table further down)
  if (o && !Q.has('shoe') && typeof o.shoe === 'string') S.shoe = o.shoe;
  if (o && !Q.has('hat') && typeof o.hat === 'string') S.hat = o.hat;
  if (o && !Q.has('glasses') && typeof o.glasses === 'string') S.glasses = o.glasses;
  if (o) for (const [k, c, , ql] of LOOK_KEYS) if (!Q.has(ql || k) && typeof o[k] === 'string') { S[k] = o[k]; if (typeof o[c] === 'string' && /^#[0-9a-f]{6}$/i.test(o[c])) S[c] = o[c]; }
  if (o && !Q.has('nailshape') && typeof o.nailShape === 'string') S.nailShape = o.nailShape;
  if (o && !Q.has('braceleton') && typeof o.braceletOn === 'string') S.braceletOn = o.braceletOn;
  if (o && !Q.has('gloves') && !Q.has('g') && SF.GLOVES[o.garment] && S.gloves === 'none') S.gloves = o.garment;   // gloves left as the garment, when they were one
  if (o && !Q.has('naillen') && ok(o.nailLen, 0, 30)) S.nailLen = o.nailLen;
  if (o && !Q.has('toenailshape') && typeof o.toeNailShape === 'string') S.toeNailShape = o.toeNailShape;
  if (o && !Q.has('toenaillen') && ok(o.toeNailLen, 0, 15)) S.toeNailLen = o.toeNailLen;
  if (o && o.animPose === true) S.animPose = true;
  if (o && o.handles === false) S.handles = false;
  if (o && !Q.has('hair')) S.hair = savedHair(o.hair) || S.hair;
  if (o && !Q.has('mode') && o.mode === 'stand') S.mode = 'stand';
  if (o && ok(o.temp, 0, 1)) S.lab.temp = o.temp;   // as it was kept before the Lab had more than one setting
  if (o && o.lab) for (const [k, lo, hi] of [['temp', 0, 1], ['misfit', 0, 1], ['changes', 0, LAB_MAX.changes], ['fabrics', 1, LAB_MAX.fabrics]]) if (ok(o.lab[k], lo, hi)) S.lab[k] = o.lab[k];
  if (o && !Q.has('g') && SF.GARMENTS[MERGED[o.garment] || o.garment]) { S.garment = MERGED[o.garment] || o.garment; if (o.look && o.look.garment === o.garment) SAVED_LOOK = o.look; if (o.outfit) SAVED_OUTFIT = o.outfit; }
  const fig = !Q.has('form') && savedFigure(o);
  if (fig) { S.form = fig.form; S.M = fig.M; if (!Q.has('headTurn') && fig.headTurn !== null) S.headTurn = fig.headTurn; if (!Q.has('headNod') && fig.headNod !== null) S.headNod = fig.headNod; }
  if (o && ![...Q.keys()].some(linkHolds)) { S.from = savedFrom(o.from); if (S.from && !['az', 'el', 'ty', 'zoom', 'rot'].some(k => Q.has(k))) S.viewDue = savedView(o.view); }
} catch (e) { /* no storage, or an unreadable entry: start from the defaults */ }
addEventListener('pagehide', saveSettings);   // and once more on the way out, in case the last change was not drawn yet
if (Q.has('bare')) document.body.classList.add('bare');
let body, garment, marker, objs = [], trimObjs = [], opLines = [], mv = null;

// -------- renderer and scene
const canvas = $('view');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: STILL });   // alpha: for Save image with a transparent background; on screen the scene's background fills it
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// A program is let go when the last material using it is, so each new outfit compiled the same shaders again: 0.1 to 0.7 s with the
// page standing still. keepPrograms counts itself as one more user of each, so what is compiled once stays. There are a few
// dozen kinds at most. Reading back the compiler's log makes the page wait for the graphics card, so it is only done with &debug.
renderer.debug.checkShaderErrors = Q.has('debug');
const keptPrograms = new WeakSet();
const keepPrograms = () => { for (const p of renderer.info.programs) if (!keptPrograms.has(p)) { keptPrograms.add(p); p.usedTimes++; } };
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const BG = new THREE.Color('#262a32'); scene.background = BG; scene.fog = new THREE.Fog(BG, 900, 2200);
const camera = new THREE.PerspectiveCamera(32, 1, 5, 4000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.09; controls.minDistance = 40; controls.maxDistance = 1400;
// Customize shows the figure beside the table: the same scene through a camera of its own, steered from its own part of the canvas.
const pcam = new THREE.PerspectiveCamera(32, 1, 5, 4000), pcontrols = new OrbitControls(pcam, $('preview'));
pcontrols.enableDamping = true; pcontrols.dampingFactor = 0.09; pcontrols.minDistance = 40; pcontrols.maxDistance = 1400;
// The light: a warm key lamp high on one side, which casts the shadows and brings out the shape of the body and the folds of the
// cloth; a weak one from the other side, so the shaded side is not dead; a cool one behind, which draws a bright edge down the figure;
// and a little from all round.
const hemi = new THREE.HemisphereLight('#f2f1ee', '#5a5046', 0.78); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1de', 2.35); sun.position.set(270, 390, 250); scene.add(sun);
const front = new THREE.DirectionalLight('#e6ecff', 0.42); front.position.set(-240, 130, 300); scene.add(front);
const fill = new THREE.DirectionalLight('#cfe0ff', 1.15); fill.position.set(-250, 230, -260); scene.add(fill);
// Whether a point is in shadow is asked a little way out from the surface, along its normal. The normals of a mirrored piece of cloth (the
// right leg of trousers, say) point into the body, and it was asked from inside, where all is dark. So it is always asked on the lamp's side.
THREE.ShaderChunk.shadowmap_vertex = THREE.ShaderChunk.shadowmap_vertex.replace('shadowWorldNormal * directionalLightShadows[ i ]', 'shadowWorldNormal * ( dot( shadowWorldNormal, vec3( directionalShadowMatrix[ i ][ 0 ][ 2 ], directionalShadowMatrix[ i ][ 1 ][ 2 ], directionalShadowMatrix[ i ][ 2 ][ 2 ] ) ) > 0.0 ? - 1.0 : 1.0 ) * directionalLightShadows[ i ]');
// The shadows are worked out only when the page draws, which is only while something changes.
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
sun.castShadow = true; sun.target.position.set(0, 95, 0); scene.add(sun.target);
sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 6; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 1.1; sun.shadow.intensity = 0.8;
Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 165, bottom: -165, near: 120, far: 900 }); sun.shadow.camera.updateProjectionMatrix();
// Every solid thing on the figure casts and takes shadows; see-through ones (a sheer cloth, the X-ray's body, glass) cast none.
const castShadows = root => root.traverse(o => { if (!o.isMesh) return; const m = Array.isArray(o.material) ? o.material[0] : o.material, solid = !!m && !m.transparent && !m.isMeshBasicMaterial && !o.isInstancedMesh; o.castShadow = solid && !o.userData.noShadow; o.receiveShadow = !!m && !m.isMeshBasicMaterial; });
const floor = new THREE.Mesh(new THREE.CircleGeometry(1500, 64), new THREE.MeshStandardMaterial({ color: '#3a3e47', roughness: 0.95 }));
floor.rotation.x = -PI / 2; scene.add(floor);
// Under the feet: the dark where little light gets in, soft at its edge, and the shadow the figure throws over whichever floor it stands on.
const blob = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [t, a] of [[0, 0.5], [0.35, 0.36], [0.7, 0.1], [1, 0]]) g.addColorStop(t, `rgba(0,0,0,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  return new THREE.Mesh(new THREE.CircleGeometry(46, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); })();
blob.rotation.x = -PI / 2; blob.position.y = 0.2; scene.add(blob);
{ const sh = new THREE.Mesh(new THREE.CircleGeometry(420, 48), new THREE.ShadowMaterial({ opacity: 0.42, depthWrite: false })); sh.receiveShadow = true; sh.position.z = -0.08; blob.add(sh); }
// The studio backdrop, chosen on the Studio page: a painted muslin sweep, wall curving into floor, drawn by a shader so
// every slider acts at once. The cloth is a ring all round the figure and only its far side is drawn, so there is
// a backdrop behind the figure from every direction. The mottling is fixed in the room; the pool of light on the
// wall stays behind the figure as the camera goes round, and the darkened corners belong to the picture.
const BACKDROPS = {
  none: { name: 'Plain studio' },
  charcoal: { name: 'Mottled charcoal', a: '#2c2c2b', b: '#474745', g: '#55534f', mottle: 45, size: 150, glow: 20, gsize: 240, gy: 150, vig: 55, crease: 0, floor: 0 },
  greybrown: { name: 'Grey-brown', a: '#5f5753', b: '#776d67', g: '#857a73', mottle: 28, size: 170, glow: 30, gsize: 280, gy: 140, vig: 40, crease: 0, floor: 12 },
  cloud: { name: 'Grey cloud', a: '#6a6a6a', b: '#aeaeae', g: '#c4c4c4', mottle: 70, size: 150, glow: 25, gsize: 230, gy: 170, vig: 35, crease: 10, floor: 0 },
  slate: { name: 'Slate blue-grey', a: '#5f6d79', b: '#8b98a2', g: '#9aa7b0', mottle: 70, size: 130, glow: 30, gsize: 240, gy: 190, vig: 40, crease: 55, floor: 5 },
  teal: { name: 'Old-master teal', a: '#3d5a52', b: '#2f7f86', g: '#7f9cc8', mottle: 85, size: 100, glow: 60, gsize: 190, gy: 190, vig: 45, crease: 60, floor: -5 },
  midnight: { name: 'Midnight blue', a: '#101d33', b: '#27405f', g: '#5f9fdc', mottle: 70, size: 120, glow: 65, gsize: 120, gy: 130, vig: 60, crease: 0, floor: -10 },
  blush: { name: 'Blush on blue', a: '#3f69a8', b: '#7a7fc0', g: '#f4a9a6', mottle: 60, size: 140, glow: 95, gsize: 210, gy: 160, vig: 30, crease: 0, floor: 0 },
  canvas: { name: 'Tan canvas', a: '#8f7656', b: '#c2aa82', g: '#d9c7a2', mottle: 75, size: 70, edge: 25, speck: 15, glow: 35, gsize: 260, gy: 150, vig: 45, vsize: 40, crease: 15, floor: 0 },
  oxblood: { name: 'Oxblood paint', a: '#2e1c1b', b: '#6a4b42', g: '#8c6c5e', mottle: 80, size: 110, edge: 35, glow: 30, gsize: 220, gy: 170, vig: 50, crease: 35, floor: -10 },
  rose: { name: 'Dusty rose paper', a: '#9c6f69', b: '#b0837b', g: '#d3aba0', mottle: 10, size: 200, glow: 55, gsize: 320, gy: 150, vig: 55, vsize: 45, vsoft: 85, vround: 60, crease: 0, floor: 0 },
  seventies: { name: 'Seventies brown', a: '#2a1c1f', b: '#4a3134', g: '#c3825f', mottle: 25, size: 180, glow: 75, gsize: 230, gy: 140, vig: 75, vsize: 60, vsoft: 80, vround: 80, crease: 0, floor: -15 },
  portrait: { name: 'School portrait', a: '#262b33', b: '#3e4650', g: '#8d959e', mottle: 45, size: 210, speck: 16, glow: 60, gsize: 150, gy: 175, vig: 65, vsize: 55, vsoft: 70, vround: 100, crease: 0, floor: 0 },
  tiedye: { name: 'Eighties tie-dye', a: '#1d3550', b: '#a6c8d8', g: '#d4e6ee', mottle: 100, size: 75, edge: 85, glow: 25, gsize: 260, gy: 160, vig: 40, crease: 45, floor: 0 },
  velvet: { name: 'Plum velvet drape', a: '#41364c', b: '#5c4f68', g: '#9b8fae', mottle: 25, size: 160, folds: 85, fw: 50, glow: 30, gsize: 300, gy: 170, vig: 45, crease: 55, floor: 5 },
  medallion: { name: 'Medallion wallpaper', a: '#cdb5ab', b: '#d9c4ba', g: '#ead9cf', mottle: 20, size: 140, print: 'medallions', p: '#7b5b4b', q: '#7b5b4b', ps: 75, glow: 25, gsize: 300, gy: 170, vig: 40, crease: 0, floor: -20 },
  bouquet: { name: 'Bouquet wallpaper', a: '#a5a993', b: '#b3b7a2', g: '#d2d5c3', mottle: 15, size: 140, print: 'bouquets', p: '#3f6b52', q: '#e08a96', ps: 70, glow: 30, gsize: 300, gy: 170, vig: 40, crease: 0, floor: -20 },
  regency: { name: 'Striped wallpaper', a: '#c9ae7d', b: '#d8c193', g: '#eadcbc', mottle: 35, size: 120, print: 'sprigs', p: '#7fae96', q: '#c4473d', ps: 70, speck: 8, glow: 25, gsize: 300, gy: 170, vig: 45, crease: 0, floor: -20 },
  stage: { name: 'Smoke on a dark stage', a: '#07090d', b: '#151b26', g: '#3c4a60', s: '#c4d2ea', mottle: 40, size: 200, glow: 15, gsize: 260, gy: 150, vig: 55, crease: 0, floor: 8, smoke: 75, beam: 75, beamx: -75 },
  haze: { name: 'Blue haze, light from above', a: '#0a0d14', b: '#1b2433', g: '#4d6180', s: '#b9cbea', mottle: 50, size: 180, glow: 30, gsize: 220, gy: 200, vig: 50, crease: 0, floor: 10, smoke: 90, beam: 60, beamx: 0 },
};
// The prints a backdrop can carry on its wall, by number for the shader; 'none' is the plain painted cloth.
const BD_PRINTS = { none: 'No print', stripes: 'Stripes', sprigs: 'Striped sprigs', medallions: 'Medallions', bouquets: 'Bouquets' };
const BD_SLIDERS = [
  { key: 'mottle', group: 'Paint', label: 'Mottling', min: 0, max: 100, step: 1, unit: '%' }, { key: 'size', group: 'Paint', label: 'Blotch size', min: 40, max: 320, step: 5 },
  { key: 'edge', group: 'Paint', label: 'Blotch edges, soft to sharp', min: 0, max: 100, step: 1, unit: '%' }, { key: 'speck', group: 'Paint', label: 'Speckles', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'folds', group: 'Cloth', label: 'Hanging folds', min: 0, max: 100, step: 1, unit: '%' }, { key: 'fw', group: 'Cloth', label: 'Fold width', min: 20, max: 120, step: 1 },
  { key: 'crease', group: 'Cloth', label: 'Creases', min: 0, max: 100, step: 1, unit: '%' }, { key: 'floor', group: 'Cloth', label: 'Floor, darker to lighter', min: -40, max: 40, step: 1, unit: '%' },
  { key: 'ps', group: 'Print', label: 'Print repeat', min: 30, max: 160, step: 1 },
  { key: 'glow', group: 'Light', label: 'Light pool', min: 0, max: 100, step: 1, unit: '%' }, { key: 'gsize', group: 'Light', label: 'Light pool size', min: 60, max: 450, step: 5 }, { key: 'gy', group: 'Light', label: 'Light pool height', min: 0, max: 320, step: 5 },
  { key: 'smoke', group: 'Smoke', label: 'Smoke behind the figure', min: 0, max: 100, step: 1, unit: '%' }, { key: 'beam', group: 'Smoke', label: 'Shaft of light', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'beamx', group: 'Smoke', label: 'Light from the left or the right', min: -100, max: 100, step: 5, unit: '%' }, { key: 'drift', group: 'Smoke', label: 'Drift', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'vig', group: 'Vignette', label: 'Vignette', min: 0, max: 100, step: 1, unit: '%' }, { key: 'vsize', group: 'Vignette', label: 'Vignette reach', min: 0, max: 100, step: 1, unit: '%' },
  { key: 'vsoft', group: 'Vignette', label: 'Vignette softness', min: 0, max: 100, step: 1, unit: '%' }, { key: 'vround', group: 'Vignette', label: 'Vignette, oval to round', min: 0, max: 100, step: 1, unit: '%' },
];
const BD_COLOURS = ['a', 'b', 'g', 'p', 'q', 's'];
const backdropOf = id => ({ style: id, a: '#5c5c5c', b: '#c2c2c2', g: '#d0d0d0', mottle: 50, size: 130, edge: 0, speck: 0, folds: 0, fw: 45, print: 'none', p: '#6b4f3f', q: '#c9706a', ps: 70, glow: 30, gsize: 230, gy: 160, vig: 40, vsize: 50, vsoft: 50, vround: 0, crease: 0, floor: 0, smoke: 0, beam: 60, beamx: -70, drift: 30, s: '#c9d6ea', seed: 1, ...BACKDROPS[id], name: undefined });
S.backdrop = backdropOf(BACKDROPS[Q.get('backdrop')] ? Q.get('backdrop') : 'none');
function savedBackdrop(bd) {
  if (!bd || !listed(BACKDROPS, bd.style)) return null;
  const h = backdropOf(bd.style); for (const d of BD_SLIDERS) if (inRange(bd[d.key], d.min, d.max)) h[d.key] = bd[d.key];
  for (const k of BD_COLOURS) if (isHex(bd[k])) h[k] = bd[k]; if (listed(BD_PRINTS, bd.print)) h.print = bd.print; if (inRange(bd.seed, 0, 1e6)) h.seed = bd.seed;
  return h;
}
if (!STILL && !Q.has('backdrop')) try { S.backdrop = savedBackdrop((JSON.parse(localStorage.getItem(LS_KEY) || 'null') || {}).backdrop) || S.backdrop; } catch (e) { /* no storage */ }
// The mottling is the costly part (some two hundred noise samples a point), so it is painted once into a picture of the
// unrolled cloth whenever a setting changes, and the view only looks that picture up. The pool of light and the dark
// corners depend on where the camera is, and are cheap, so they are added on screen.
const BD_R = 460, BD_CR = 120, BD_H = 1000, BD_LEN = BD_R - BD_CR + BD_CR * PI / 2 + BD_H - BD_CR;   // the cloth's length from the middle of the floor to the top of the wall
const BD_POS = `
  vec3 clothAt(vec2 uv) {   // where on the cloth a point of the unrolled picture lies: floor, then the curve, then the wall
    float s = uv.y * ${BD_LEN.toFixed(3)}, a = uv.x * 6.283185307, f = ${(BD_R - BD_CR).toFixed(1)}, cr = ${BD_CR.toFixed(1)}, r, y;
    if (s < f) { r = s; y = 0.0; } else if (s < f + cr * 1.570796327) { float t = (s - f) / cr; r = f + cr * sin(t); y = cr - cr * cos(t); } else { r = f + cr; y = cr + s - f - cr * 1.570796327; }
    return vec3(r * sin(a), y, r * cos(a));
  }`;
const bdBake = (() => {
  const rt = new THREE.WebGLRenderTarget(2048, 1024, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.ClampToEdgeWrapping });
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { uA: { value: new THREE.Color() }, uB: { value: new THREE.Color() }, uMot: { value: 0.5 }, uScale: { value: 130 }, uCrease: { value: 0 }, uSeed: { value: 1 }, uEdge: { value: 0.2 }, uFold: { value: 0 }, uFn: { value: 64 } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
      varying vec2 vUv; uniform vec3 uA, uB; uniform float uMot, uScale, uCrease, uSeed, uEdge, uFold, uFn;
      ${BD_POS}
      float hash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float noise(vec3 x) { vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
        return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
                   mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float fbm(vec3 p) { float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; } return s / 0.96875; }
      void main() {
        vec3 c = clothAt(vUv), p = c / uScale + uSeed * 13.37;
        vec3 w = vec3(fbm(p + 3.1), fbm(p + 7.7), fbm(p + 1.3)) - 0.5;          // the blotches are pulled about, like paint sponged on
        float n = fbm(p + 2.2 * w), m = smoothstep(0.5 - uEdge, 0.5 + uEdge, n);   // uEdge: half the width of a blotch's edge, from soft to cut sharp, as dye
        vec3 col = mix(uA, uB, m * uMot);
        col *= 1.0 + 0.5 * uMot * (fbm(p * 2.7 + 9.0 + w) - 0.5);                // finer light and dark in the paint
        float ln = noise(p * 2.6 + 5.0 * w), ridge = pow(1.0 - abs(2.0 * ln - 1.0), 26.0);   // creases: thin wandering lines where the cloth was folded
        col *= 1.0 - 0.3 * uCrease * ridge * (0.4 + 0.6 * noise(p * 1.3 + 40.0));
        // hanging folds: uFn of them round the wall, wandering a little, their crests catching the light as velvet does; they
        // hang down the wall and spread out a little way over the floor
        float ph = vUv.x * uFn * 6.283185307 + 6.0 * (fbm(c / 300.0 + 4.0 + uSeed) - 0.5), fs = sin(ph) + 0.35 * sin(2.0 * ph + 4.0 * fbm(c / 90.0 + 9.0));
        float on = smoothstep(${(BD_R - BD_CR - 200).toFixed(1)}, ${(BD_R - BD_CR + BD_CR * PI / 2).toFixed(1)}, vUv.y * ${BD_LEN.toFixed(3)});
        col *= 1.0 + uFold * on * (0.36 * fs + 0.45 * pow(max(fs, 0.0), 5.0) - 0.08);
        gl_FragColor = vec4(col, 0.55 + 0.45 * smoothstep(0.2, 0.8, fbm(p * 0.9 + 21.0 + w)));   // the fourth value: how unevenly the pool of light takes
      }`,
  });
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
  return { rt, mat, dirty: true, run() { const old = renderer.getRenderTarget(); renderer.setRenderTarget(rt); renderer.render(sc, cam); renderer.setRenderTarget(old); this.dirty = false; } };
})();
const backdrop = (() => {
  const f = BD_R - BD_CR, pts = [0, 3, 8, 16, 30, 50, 80, 120, 170, 230, 290, f].map(r => new THREE.Vector2(r, 0));   // rings close together near the middle: the picture is wound round that point, and wide triangles there show as facets
  for (let i = 1; i <= 16; i++) { const a = PI / 2 * i / 16; pts.push(new THREE.Vector2(f + BD_CR * Math.sin(a), BD_CR - BD_CR * Math.cos(a))); }
  for (const y of [300, 520, 760, BD_H]) pts.push(new THREE.Vector2(BD_R, y));
  const geo = new THREE.LatheGeometry(pts, 96), P = geo.attributes.position, U = geo.attributes.uv;
  for (let k = 0; k < P.count; k++) { const r = Math.hypot(P.getX(k), P.getZ(k)), y = P.getY(k), sLen = y <= 0 ? r : y < BD_CR - 1e-6 ? f + BD_CR * Math.atan2(r - f, BD_CR - y) : f + BD_CR * PI / 2 + y - BD_CR; U.setY(k, sLen / BD_LEN); }   // the picture runs along the cloth by length, as it was painted
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, toneMapped: false,
    uniforms: { uTex: { value: bdBake.rt.texture }, uG: { value: new THREE.Color() }, uGlow: { value: 0.3 }, uGsize: { value: 230 }, uGy: { value: 160 }, uVig: { value: 0.4 }, uVsize: { value: 0.5 }, uVsoft: { value: 0.5 }, uVround: { value: 0 }, uFloor: { value: 0 }, uSpeck: { value: 0 }, uPrint: { value: 0 }, uP: { value: new THREE.Color() }, uQ: { value: new THREE.Color() }, uPn: { value: 41 }, uBase: { value: 0.5 }, uOrg: { value: new THREE.Vector2() }, uC: { value: new THREE.Vector3() }, uRes: { value: new THREE.Vector2(1, 1) } },
    vertexShader: 'varying vec3 vP; varying vec2 vUv; void main() { vP = position; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `
      varying vec3 vP; varying vec2 vUv; uniform sampler2D uTex; uniform vec3 uG, uC, uP, uQ; uniform float uGlow, uGsize, uGy, uVig, uVsize, uVsoft, uVround, uFloor, uSpeck, uPrint, uPn, uBase; uniform vec2 uRes, uOrg;
      // The print on the wall is drawn here, at the screen's own sharpness, from shapes measured in cm: A is the size of a
      // pixel there, so every edge is smoothed over one pixel however near or far the camera is.
      float A;
      float fill(float d) { return 1.0 - smoothstep(-A, A, d); }
      float fill2(float d, float a) { return 1.0 - smoothstep(-a, a, d); }
      mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
      float leaf(vec2 p, float L, float W) { float t = clamp(p.y / L, -1.0, 1.0); return max(abs(p.x) - W * (1.0 - t * t), abs(p.y) - L); }   // pointed at both ends, along y
      float petals(vec2 p, float r, float n) { float a = atan(p.y, p.x); return length(p) - r * (0.62 + 0.38 * abs(cos(a * n * 0.5))); }
      float oval(vec2 p, vec2 r) { return (length(p / r) - 1.0) * min(r.x, r.y); }
      vec3 flower(vec3 col, vec2 p, float r, vec3 c) {   // a rose seen from above: petals, a ring of shadow, a pale heart
        col = mix(col, c, fill(petals(p, r, 5.0)));
        col = mix(col, c * 0.72, fill(abs(length(p) - r * 0.5) - r * 0.07));
        return mix(col, mix(c, vec3(1.0, 0.93, 0.7), 0.55), fill(length(p) - r * 0.2));
      }
      vec3 leaves(vec3 col, vec2 p, float r, float n, float a0, vec3 c) {   // n leaves round a point, as a sprig's or a bouquet's
        for (int i = 0; i < 7; i++) { if (float(i) >= n) break; float a = a0 + 6.283185 * float(i) / n; vec2 q = rot(-a) * p - vec2(0.0, r * 1.55); col = mix(col, c, fill(leaf(q, r * 0.75, r * 0.28))); }
        return col;
      }
      vec3 paper(vec2 X, vec3 g, vec3 P, vec3 Q, float W) {   // X: round and up the wall, in cm; g: the ground; W: one repeat across
        vec3 col = g;
        if (uPrint < 2.5) {   // stripes; with sprigs, small roses down the broad stripe of ground
          float x = mod(X.x, W), y = X.y, b = abs(x - 0.3 * W);
          col = mix(col, uPrint < 1.5 ? Q : mix(g, P, 0.6), fill(b - 0.075 * W));
          col = mix(col, P, fill(abs(b - 0.068 * W) - 0.005 * W));
          col = mix(col, g, fill(length(vec2(b, mod(y, 0.07 * W) - 0.035 * W)) - 0.014 * W));   // a chain of dots down its middle
          col = mix(col, P, fill(abs(abs(x - 0.3 * W) - 0.17 * W) - 0.004 * W));
          col = mix(col, P, fill(length(vec2(abs(x - 0.6 * W), mod(y, 0.03 * W) - 0.015 * W)) - 0.006 * W));   // a dotted line
          if (uPrint > 1.5) {
            vec2 p = vec2(x - 0.8 * W, mod(y, 0.45 * W) - 0.225 * W);
            col = leaves(col, p, 0.05 * W, 3.0, 0.5, P * 0.75);
            col = flower(col, p, 0.065 * W, Q);
          }
        } else {   // medallions and roses in turn, or bouquets on a pale trail; each column half a repeat lower than the last
          float H = uPrint < 3.5 ? 1.3 * W : W, col0 = floor(X.x / W), y = X.y + (mod(col0, 2.0) > 0.5 ? 0.5 * H : 0.0), row = floor(y / H);
          vec2 p = vec2(mod(X.x, W) - 0.5 * W, mod(y, H) - 0.5 * H), m = vec2(abs(p.x), p.y);
          if (uPrint < 3.5) {
            float e = 0.5 * W - m.x, u = p.x, t = 0.022 * W;   // a lattice band down each column's edge
            float lat = min(abs(fract((u + y) / t) - 0.5), abs(fract((u - y) / t) - 0.5)) * t - 0.0025 * W;
            col = mix(col, P, fill(max(lat, e - 0.06 * W))); col = mix(col, P, fill(abs(e - 0.06 * W) - 0.004 * W));
            if (mod(col0 + row, 2.0) < 0.5) {
              vec2 r = vec2(0.15 * W, 0.2 * W);
              col = mix(col, P, fill(abs(oval(p, r)) - 0.008 * W));
              vec2 k = p / (r * 0.8); float a = atan(k.y, k.x), ka = (floor(a / 0.349066) + 0.5) * 0.349066;   // eighteen dots inside the ring
              col = mix(col, P, fill(length(p - vec2(cos(ka), sin(ka)) * r * 0.8) - 0.007 * W));
              col = flower(col, p, 0.06 * W, Q);
              for (int i = 0; i < 2; i++) { float s = i == 0 ? 1.0 : -1.0;   // scrolls above and below, mirrored left and right
                col = mix(col, P, fill(leaf(rot(-0.8 * s) * (m - vec2(0.13 * W, s * 0.22 * W)), 0.07 * W, 0.022 * W)));
                col = mix(col, P, fill(abs(length(m - vec2(0.2 * W, s * 0.3 * W)) - 0.03 * W) - 0.006 * W)); }
              col = mix(col, P, fill(leaf(m - vec2(0.0, 0.28 * W), 0.05 * W, 0.02 * W)));
            } else {
              col = leaves(col, p, 0.06 * W, 6.0, 0.3, P);
              col = flower(col, p - vec2(-0.05 * W, 0.05 * W), 0.05 * W, Q); col = flower(col, p - vec2(0.06 * W, 0.03 * W), 0.045 * W, Q);
              col = flower(col, p - vec2(0.0, -0.05 * W), 0.055 * W, Q);
            }
          } else {
            vec3 pale = mix(g, vec3(1.0, 0.98, 0.92), 0.4);
            float tx = 0.2 * W * sin(6.283185 * mod(y, H) / H), d = abs(p.x - tx) - 0.018 * W;   // the trail behind
            col = mix(col, pale, fill(d));
            for (int i = 0; i < 4; i++) { float yy = (float(i) + 0.5) / 4.0 * H - 0.5 * H; vec2 q = p - vec2(0.2 * W * sin(6.283185 * (yy + 0.5 * H) / H), yy);
              col = mix(col, pale, fill(petals(q, 0.055 * W, 6.0))); col = mix(col, pale, fill(leaf(rot(1.2) * (q - vec2(0.07 * W, 0.0)), 0.055 * W, 0.02 * W))); }
            col = leaves(col, p, 0.115 * W, 7.0, 0.2, P);
            col = flower(col, p - vec2(-0.1 * W, 0.045 * W), 0.115 * W, Q);
            col = flower(col, p - vec2(0.115 * W, 0.07 * W), 0.095 * W, mix(Q, vec3(1.0, 0.85, 0.4), 0.45));
            col = flower(col, p - vec2(0.015 * W, -0.1 * W), 0.105 * W, mix(Q, vec3(0.6, 0.85, 0.85), 0.35));
            col = flower(col, p - vec2(0.0, 0.14 * W), 0.06 * W, mix(Q, vec3(1.0), 0.3));
          }
        }
        return col;
      }
      float hash3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      void main() {
        vec4 t = texture2D(uTex, vUv); vec3 col = t.rgb;
        if (uPrint > 0.5) {   // the print is on the wall and the curve, and ends before the floor; the paint's blotches show through it
          float s = vUv.y * ${BD_LEN.toFixed(3)}, a = atan(vP.x, vP.z), W = 6.283185 * ${BD_R.toFixed(1)} / uPn;
          vec2 X = vec2((a + 3.141593) * ${BD_R.toFixed(1)}, s);
          A = length(fwidth(vP)) * 0.6;   // from the position, not from X: X jumps where the angle comes round, behind the figure
          float sh = clamp(dot(col, vec3(0.3, 0.59, 0.11)) / uBase, 0.6, 1.4), on = smoothstep(${(BD_R - BD_CR + 20).toFixed(1)}, ${(BD_R - BD_CR + 90).toFixed(1)}, s);
          col = mix(col, paper(X, col, uP * sh, uQ * sh, W), on);
        }
        if (uSpeck > 0.0) {   // speckles: paint flicked on, mostly pale, some dark, a few mm across
          vec3 c = vP / 2.4, i = floor(c), f = fract(c);
          float r = hash3(i + 5.3), d = length(f - 0.3 - 0.4 * vec3(hash3(i), hash3(i + 17.1), hash3(i + 31.7))) * 2.4 - 0.2 - 0.5 * r;
          float k = fill2(d, length(fwidth(vP))) * step(hash3(i + 3.7), uSpeck * 0.5);
          col = mix(col, hash3(i + 9.1) < 0.8 ? mix(col, vec3(1.0), 0.3) : col * 0.55, k);
        }
        float gd = length(vP - uC) / uGsize, g = exp(-gd * gd) * t.a;   // the pool of light, broken up by the mottling
        col = mix(col, uG, clamp(g * uGlow, 0.0, 1.0));
        col *= 1.0 + uFloor * (1.0 - smoothstep(0.0, 110.0, vP.y));
        vec2 sc = (gl_FragCoord.xy - uOrg) / uRes - 0.5; sc.x *= mix(1.0, uRes.x / uRes.y, uVround);   // round: a circle on the screen; oval: the frame's shape
        float vc = 0.8 - 0.6 * uVsize, vw = 0.04 + 1.04 * uVsoft;
        col *= 1.0 - uVig * 0.85 * smoothstep(vc - 0.5 * vw, vc + 0.5 * vw, length(sc));
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.visible = false; m.frustumCulled = false;
  const vp = new THREE.Vector4();
  m.onBeforeRender = (r, sc, cam) => { const u = mat.uniforms; r.getCurrentViewport(vp); u.uOrg.value.set(vp.x, vp.y); u.uRes.value.set(vp.z, vp.w); const az = Math.atan2(cam.position.x, cam.position.z) + PI; u.uC.value.set(BD_R * Math.sin(az), u.uGy.value, BD_R * Math.cos(az)); };   // the light pool sits on the wall straight behind the figure
  scene.add(m); return m;
})();
// Smoke, and a shaft of light through it, behind the figure and never in front of it: three upright sheets that stand 70, 130 and
// 200 cm beyond the figure as the camera sees it and turn to face the camera as it goes round. They are drawn with the backdrop
// and only with it. The smoke is thicker low down; the light falls from above, from the left, the middle or the right.
const bdSmoke = (() => {
  const N = 4, pos = [], idx = []; for (let l = 0; l < N; l++) {   /* the fourth lies on the floor behind the figure */ for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) pos.push(x, y, l); idx.push(4 * l, 4 * l + 1, 4 * l + 2, 4 * l, 4 * l + 2, 4 * l + 3); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { uT: { value: 0 }, uAmt: { value: 0 }, uBeam: { value: 0.6 }, uBx: { value: -0.7 }, uCol: { value: new THREE.Color() }, uSeed: { value: 1 } },
    vertexShader: `varying vec2 vQ; varying float vL, vFar;
      void main() { vL = position.z; vec2 d = -cameraPosition.xz; float n = max(length(d), 1.0); d /= n;   // away from the camera, along the floor
        float W = 560.0, H = 470.0, fl = step(2.5, vL), far = mix(70.0 + 65.0 * vL, mix(20.0, 345.0, position.y), fl); vQ = vec2(position.x * W, mix(position.y * H, far, fl));
        vec3 P = vec3(d.x * far - d.y * vQ.x, mix(vQ.y, 1.5, fl), d.y * far + d.x * vQ.x);
        vFar = far; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.0); }`,
    fragmentShader: `varying vec2 vQ; varying float vL, vFar; uniform float uT, uAmt, uBeam, uBx, uSeed; uniform vec3 uCol;
      float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y); }
      float fbm(vec2 p) { float a = 0.5, s = 0.0; for (int k = 0; k < 5; k++) { s += a * noise(p); p = p * 2.03 + 17.7; a *= 0.5; } return s; }
      void main() {
        vec2 p = vQ / 120.0 + vec2(vL * 7.3 + uSeed * 0.37, vL * 3.1), dr = vec2(uT * 0.035, uT * 0.012) * (1.0 + 0.4 * vL);
        vec2 w = vec2(fbm(p * 1.3 + dr), fbm(p * 1.3 + 5.2 - dr.yx));
        float d = smoothstep(0.3, 0.95, fbm(p + 1.7 * w + dr));
        d += 0.3 * (0.2 + d) * pow(1.0 - abs(2.0 * fbm(p * 2.0 + 2.2 * w - dr) - 1.0), 3.0);   // curling wisps in the body of it
        if (vL > 2.5) {   // the haze on the floor: from just behind the figure to the wall, lit where the shaft comes down
          float f = vQ.y, pool = exp(-(pow(vQ.x - uBx * -40.0, 2.0) + pow(f - 140.0, 2.0)) / 26000.0), lt = 0.4 + 1.5 * uBeam * pool;
          gl_FragColor = vec4(uCol * min(1.5, 0.5 + 0.6 * lt), clamp(uAmt * 0.75 * (0.35 + 0.65 * d) * smoothstep(20.0, 170.0, f) * smoothstep(330.0, 170.0, length(vQ))   /* gone before the cloth begins to curve up into the wall */ * (0.45 + 0.55 * min(1.0, lt)), 0.0, 0.9));
          #include <colorspace_fragment>
          return; }
        float h = vQ.y, rr = length(vec2(vQ.x, vFar)), cv = max(0.0, min(rr, ${BD_R.toFixed(1)}) - ${(BD_R - BD_CR).toFixed(1)}), yc = ${BD_CR.toFixed(1)} - sqrt(max(0.0, ${(BD_CR * BD_CR).toFixed(1)} - cv * cv));   // yc: how high the backdrop's curve stands here
        float edge = smoothstep(yc, yc + 150.0, h) * smoothstep(470.0, 300.0, h) * smoothstep(${(BD_R - 15).toFixed(1)}, ${(BD_R - 170).toFixed(1)}, rr);   // it thins out well before the floor, the wall and the top, so no sheet shows an edge
        d *= mix(1.0, 0.5, smoothstep(120.0, 330.0, h));   // it lies thicker low down
        vec2 o = vec2(uBx * 300.0, 480.0), a = normalize(vec2(uBx * -40.0, 60.0) - o), r = vQ - o; float t = dot(r, a), sd = abs(r.x * a.y - r.y * a.x), wd = 20.0 + 0.34 * max(t, 0.0);
        float ray = 0.82 + 0.18 * sin(atan(r.x, -r.y) * 70.0 + 3.0 * sin(atan(r.x, -r.y) * 23.0));   // the shaft is in streaks
        float beam = exp(-sd * sd / (wd * wd)) * smoothstep(-30.0, 60.0, t) * (0.35 + 0.65 * exp(-max(t, 0.0) / 300.0)) * ray;
        float light = 0.3 + 3.2 * uBeam * beam, lw = 1.0 - 0.22 * vL;
        float al = uAmt * edge * lw * (0.8 * d * (0.3 + 0.7 * min(1.0, light)) + 0.9 * uBeam * beam * (0.45 + 0.55 * d));
        gl_FragColor = vec4(uCol * min(2.0, 0.5 + 0.55 * light), clamp(al, 0.0, 0.96));
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = -5; m.visible = false; m.raycast = () => {};
  const t0 = performance.now(); m.onBeforeRender = () => { mat.uniforms.uT.value = STILL ? 0 : (performance.now() - t0) / 1000 * mat.userData.drift; };
  mat.userData.drift = 0.3; backdrop.add(m); return m;
})();
function applyBackdrop() {
  const B = S.backdrop, u = backdrop.material.uniforms, k = bdBake.mat.uniforms;
  k.uA.value.set(B.a); k.uB.value.set(B.b); k.uMot.value = B.mottle / 100; k.uScale.value = B.size; k.uCrease.value = B.crease / 100; k.uSeed.value = B.seed; bdBake.dirty = true;
  k.uEdge.value = 0.2 - 0.192 * B.edge / 100; k.uFold.value = B.folds / 100; k.uFn.value = Math.max(3, Math.round(2 * PI * BD_R / B.fw));
  u.uG.value.set(B.g); u.uGlow.value = B.glow / 100; u.uGsize.value = B.gsize; u.uGy.value = B.gy; u.uFloor.value = B.floor / 100; u.uSpeck.value = B.speck / 100;
  { const q = bdSmoke.material.uniforms; bdSmoke.visible = B.smoke > 0; q.uAmt.value = B.smoke / 100 * 1.25; q.uBeam.value = B.beam / 100; q.uBx.value = B.beamx / 100; q.uCol.value.set(B.s); q.uSeed.value = B.seed % 97; bdSmoke.material.userData.drift = B.drift / 30; }
  u.uVig.value = B.vig / 100; u.uVsize.value = B.vsize / 100; u.uVsoft.value = B.vsoft / 100; u.uVround.value = B.vround / 100;
  u.uPrint.value = Object.keys(BD_PRINTS).indexOf(B.print); u.uP.value.set(B.p); u.uQ.value.set(B.q); u.uPn.value = Math.max(4, Math.round(2 * PI * BD_R / B.ps));   // a whole number of repeats round the wall
  const ca = new THREE.Color(B.a), cb = new THREE.Color(B.b), lum = c => 0.3 * c.r + 0.59 * c.g + 0.11 * c.b; u.uBase.value = Math.max(0.02, lum(ca.lerp(cb, 0.5 * B.mottle / 100)));
}
const MAX_ANISO = renderer.capabilities.getMaxAnisotropy();
const figure = new THREE.Group(), tableG = new THREE.Group(), tapes = new THREE.Group(), turnG = new THREE.Group();
let cloth = new THREE.Group();   // the chosen garment's meshes; for a moment another's, while that is drawn (asGarment, ui-06b-look.js)
turnG.add(figure, cloth, tapes); scene.add(turnG, tableG);
const pendingDispose = [];
function retire(group) { group.traverse(o => { if (o.geometry) pendingDispose.push(o.geometry); if (o.material && !o.material.userData.shared) pendingDispose.push(o.material); }); group.clear(); }
function flushDispose() { for (const o of pendingDispose) o.dispose(); pendingDispose.length = 0; }

