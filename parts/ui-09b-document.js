const POSE_KEYS = [...SF.POSE, ...SF.POSE_R].map(d => d.key);
let galCache = { key: '', urls: [] }, galRun = 0;
const galKey = () => JSON.stringify([S.garment, S.fit, S.M, S.fabric, S.over, S.form, S.mode, S.xray, S.xrayKind, S.thread]);
// one picture: put the figure in the pose, take it, and put everything back as it was; the figure itself is built again
// as it was by the page's loop, not here: for a coat that is seconds of drafting, which the workers do off the page's thread
// The document's pictures show the garment on the bare figure: what is sewn, on a mannequin, without the hair, shoes,
// headwear, glasses, makeup, jewellery and the accessories worn with it on the page. They are taken off for the picture
// (and the figure built again without them) and put back after; the page's loop builds the figure as it was again.
const BARE_KEYS = ['shoe', 'hat', 'glasses', ...LOOK_KEYS.map(k => k[0])];
function bare(take) {
  const keep = Object.fromEntries(BARE_KEYS.map(k => [k, S[k]])), hair = S.hair;
  try { for (const k of BARE_KEYS) S[k] = 'none'; S.hair = hairOf('none'); lookHidden++; showLook(); needBody = true; return take(); }
  finally { Object.assign(S, keep); S.hair = hair; lookHidden--; showLook(); needBody = true; wake(); }
}
const bareShot = (...a) => bare(() => { settle(); return exportURL(...a); });
function poseShot(i) {
  const keep = {}, head = [S.headTurn, S.headNod], anim = poseAnim; for (const k of POSE_KEYS) keep[k] = S.M[k];
  try {
    poseAnim = null; for (const k of POSE_KEYS) delete S.M[k]; Object.assign(S.M, SF.POSES[GALLERY[i][1]]); S.headTurn = 0; S.headNod = 0;
    return bareShot(420, 560, 'image/jpeg', GALLERY[i][2]);
  } finally { for (const k of POSE_KEYS) { if (keep[k] === undefined) delete S.M[k]; else S.M[k] = keep[k]; } S.headTurn = head[0]; S.headNod = head[1]; poseAnim = anim; needBody = true; }
}
function galleryNow() {   // all of them at once, for a saved or printed file
  const key = galKey(); if (galCache.key !== key) galCache = { key, urls: [] };
  try { for (let i = 0; i < GALLERY.length; i++) if (!galCache.urls[i]) galCache.urls[i] = poseShot(i); } catch (e) { /* the gallery is optional */ }
  wake(); return galCache.urls;   // the figure as it was is built again by the page's own loop (a slow garment by the workers)
}
function gallerySoon() {   // one at a time, so the page stays responsive while they appear
  const key = galKey(), run = ++galRun; if (galCache.key !== key) galCache = { key, urls: [] };
  const step = i => { if (run !== galRun || S.stage !== 8 || i >= GALLERY.length) { if (run === galRun) wake(); return; }
    try { if (!galCache.urls[i]) galCache.urls[i] = poseShot(i); const im = $('docG' + i); if (im) im.src = galCache.urls[i]; } catch (e) { return; }
    setTimeout(() => step(i + 1), 30); };
  // The first pose may need the garment drafted afresh, which takes seconds for a coat: the workers draft it first, off the
  // page's thread, and the picture then only finishes it (the other poses reuse its pieces as drafted at rest).
  const go = () => { if (run === galRun) setTimeout(() => step(0), 60); }, M = { ...S.M }; for (const k of POSE_KEYS) delete M[k]; Object.assign(M, SF.POSES[GALLERY[0][1]]);
  if (galCache.urls[0]) go(); else draftAhead(S.garment, SF.makeBody(SF.orderMeasures(M, S.mode)), S.fit).then(go, go);
}
function showDoc() {
  if (!garment) return;
  if (!$('docCss')) { const st = document.createElement('style'); st.id = 'docCss'; st.textContent = DOC_CSS; document.head.appendChild(st); }
  $('doc').innerHTML = docHTML(docModel(), ''); $('doc').scrollTop = 0;
  const snap = () => { const im = $('docImg'); if (im && S.stage === 8) try { im.src = bareShot(560, 720, 'image/jpeg'); im.alt = 'The finished garment on the figure'; } catch (e) { /* the picture is optional */ } };
  snap(); clearTimeout(docTimer); docTimer = setTimeout(() => { snap(); gallerySoon(); }, 700);   // and once more, in case the page was still starting up; then the gallery
}
// the picture shows the garment worn: if the pieces are still on their way to the figure, run the clock on until they have arrived
let docTimer = 0;
// Before a picture is taken: the figure and the garment built for what is set now, and the pieces in place. A garment
// that is slow to draft is drafted here and now (draftHere), as a picture of the figure without it is no use.
function settle() { draftHere++; try { tick(0); for (let i = 0; i < 40 && [...objs, ...trimObjs].some(o => o.f !== o.tf || o.w !== o.tw); i++) tick(0.25); } catch (e) { /* not ready yet: the next snapshot will be */ } finally { draftHere--; } }
function docFile(print) {
  const D = docModel(); let img = ''; try { img = bareShot(560, 720, 'image/jpeg'); } catch (e) { img = ''; }
  return docPage(D, img, galleryNow(), print);
}
function saveText(name, text, type) { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type })); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
// Save image: the view exactly as it is on screen, from where the camera stands now and with the figure turned as it
// is, drawn again at a larger size on the bare canvas (no panel, labels or hint are part of it).
function viewURL(type = 'image/png', max = 2400, clear = false) {
  const pr = renderer.getPixelRatio(), size = renderer.getSize(new THREE.Vector2()), k = Math.min(4, Math.max(1, max / Math.max(size.x, size.y)));
  // clear: no studio, only what is worn and what holds it up (the figure or the dress form, a hanging rail); the floor
  // goes with its shadows and the dark disc under the figure, and the background and the fog with it
  const plates = figure.children.filter(o => o.userData.floor), hide = clear ? [backdrop, floor, blob, tableG, ...plates].filter(o => o.visible) : [], bg = scene.background, fog = scene.fog;
  for (const o of hide) o.visible = false; if (clear) { scene.background = null; scene.fog = null; }
  renderer.setPixelRatio(1); renderer.setSize(Math.round(size.x * k), Math.round(size.y * k), false);
  controls.update(); applyXray(); turnG.updateMatrixWorld(); castShadows(turnG); renderer.render(scene, camera);
  const url = clear ? croppedURL(canvas, 0.04) : canvas.toDataURL(type, 0.9);
  for (const o of hide) o.visible = true; scene.background = bg; scene.fog = fog;
  renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false);
  return url;
}
// A PNG of the canvas cut to what is drawn on it (whatever is not fully transparent) with a margin of that fraction of
// its larger side all round, so the subject is in the middle of it. Read at once, before the browser clears the canvas.
// What is drawn on a canvas (whatever is not fully transparent): its box, or null if nothing is; and the canvas copied.
function alphaBox(cv, ya = 0, yb = cv.height - 1) {   // ya, yb: only these rows
  const W = cv.width, H = cv.height, c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0);
  const d = g.getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1;
  for (let y = Math.max(0, ya); y <= Math.min(H - 1, yb); y++) for (let x = 0, i = y * W * 4 + 3; x < W; x++, i += 4) if (d[i] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { c, box: x1 < 0 ? null : { x0, y0, x1, y1 } };
}
function croppedURL(cv, margin) {
  const { c, box } = alphaBox(cv); if (!box) return c.toDataURL('image/png');   // nothing drawn
  const { x0, y0, x1, y1 } = box;
  const m = Math.round(margin * Math.max(x1 - x0, y1 - y0)), o = document.createElement('canvas'); o.width = x1 - x0 + 1 + 2 * m; o.height = y1 - y0 + 1 + 2 * m;
  o.getContext('2d').drawImage(c, x0, y0, x1 - x0 + 1, y1 - y0 + 1, m, m, x1 - x0 + 1, y1 - y0 + 1);
  return o.toDataURL('image/png');
}
function saveImage() { const a = document.createElement('a'); a.href = viewURL(); a.download = `sew-fantasy-${S.garment}.png`; a.click(); }
function saveCutout() { const a = document.createElement('a'); a.href = viewURL('image/png', 2400, true); a.download = `sew-fantasy-${S.garment}-transparent.png`; a.click(); }

