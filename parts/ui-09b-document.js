const POSE_KEYS = [...SF.POSE, ...SF.POSE_R].map(d => d.key);
let galCache = { key: '', urls: [] }, galRun = 0;
const galKey = () => JSON.stringify([S.garment, S.fit, S.M, S.fabric, S.over, S.form, S.shoe, S.mode, S.xray, S.xrayKind, S.thread]);
// one picture: put the figure in the pose, take it, and put everything back as it was
function poseShot(i) {
  const keep = {}, head = [S.headTurn, S.headNod], anim = poseAnim; for (const k of POSE_KEYS) keep[k] = S.M[k];
  try {
    poseAnim = null; for (const k of POSE_KEYS) delete S.M[k]; Object.assign(S.M, SF.POSES[GALLERY[i][1]]); S.headTurn = 0; S.headNod = 0; needBody = true; settle();
    return exportURL(420, 560, 'image/jpeg', GALLERY[i][2]);
  } finally { for (const k of POSE_KEYS) { if (keep[k] === undefined) delete S.M[k]; else S.M[k] = keep[k]; } S.headTurn = head[0]; S.headNod = head[1]; poseAnim = anim; needBody = true; }
}
function galleryNow() {   // all of them at once, for a saved or printed file
  const key = galKey(); if (galCache.key !== key) galCache = { key, urls: [] };
  try { for (let i = 0; i < GALLERY.length; i++) if (!galCache.urls[i]) galCache.urls[i] = poseShot(i); } catch (e) { /* the gallery is optional */ }
  settle(); return galCache.urls;
}
function gallerySoon() {   // one at a time, so the page stays responsive while they appear
  const key = galKey(), run = ++galRun; if (galCache.key !== key) galCache = { key, urls: [] };
  const step = i => { if (run !== galRun || S.stage !== 8 || i >= GALLERY.length) { if (run === galRun) settle(); return; }
    try { if (!galCache.urls[i]) { galCache.urls[i] = poseShot(i); settle(); } const im = $('docG' + i); if (im) im.src = galCache.urls[i]; } catch (e) { return; }
    setTimeout(() => step(i + 1), 30); };
  setTimeout(() => step(0), 60);
}
function showDoc() {
  if (!garment) return;
  if (!$('docCss')) { const st = document.createElement('style'); st.id = 'docCss'; st.textContent = DOC_CSS; document.head.appendChild(st); }
  $('doc').innerHTML = docHTML(docModel(), ''); $('doc').scrollTop = 0;
  const snap = () => { const im = $('docImg'); if (im && S.stage === 8) try { settle(); im.src = exportURL(560, 720, 'image/jpeg'); im.alt = 'The finished garment on the figure'; } catch (e) { /* the picture is optional */ } };
  snap(); clearTimeout(docTimer); docTimer = setTimeout(() => { snap(); gallerySoon(); }, 700);   // and once more, in case the page was still starting up; then the gallery
}
// the picture shows the garment worn: if the pieces are still on their way to the figure, run the clock on until they have arrived
let docTimer = 0;
function settle() { try { tick(0); for (let i = 0; i < 40 && [...objs, ...trimObjs].some(o => o.f !== o.tf || o.w !== o.tw); i++) tick(0.25); } catch (e) { /* not ready yet: the next snapshot will be */ } }
function docFile(print) {
  const D = docModel(); let img = ''; try { settle(); img = exportURL(560, 720, 'image/jpeg'); } catch (e) { img = ''; }
  return docPage(D, img, galleryNow(), print);
}
function saveText(name, text, type) { const a = document.createElement('a'), url = URL.createObjectURL(new Blob([text], { type })); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); }
// Save image: the view exactly as it is on screen, from where the camera stands now and with the figure turned as it
// is, drawn again at a larger size on the bare canvas (no panel, labels or hint are part of it).
function viewURL(type = 'image/png', max = 2400) {
  const pr = renderer.getPixelRatio(), size = renderer.getSize(new THREE.Vector2()), k = Math.min(4, Math.max(1, max / Math.max(size.x, size.y)));
  renderer.setPixelRatio(1); renderer.setSize(Math.round(size.x * k), Math.round(size.y * k), false);
  controls.update(); applyXray(); turnG.updateMatrixWorld(); renderer.render(scene, camera);
  const url = canvas.toDataURL(type, 0.9);
  renderer.setPixelRatio(pr); renderer.setSize(size.x, size.y, false);
  return url;
}
function saveImage() { const a = document.createElement('a'); a.href = viewURL(); a.download = `sew-fantasy-${S.garment}.png`; a.click(); }

