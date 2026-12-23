// -------- start
// Long work, done in steps with the progress box over the view (#loading) between them: what is being done and how far it has
// got. The start is such work, and so is the Lab's Randomize, whose garment may need a slow draft and several new fabrics.
// Between the steps the browser is let draw the box; until the work is done, clicks and keys are held back from the page and the
// view is not drawn (frame), since the page is half way between one garment and the next. A still (?still, for pictures) and a
// page nobody can see go straight through.
let holding = true;
for (const ev of ['keydown', 'keyup', 'pointerdown', 'click', 'dblclick', 'wheel', 'input', 'change']) addEventListener(ev, e => { if (holding) e.stopImmediatePropagation(); }, { capture: true, passive: true });
const loaded = (pct, text) => { $('loadingPct').textContent = pct + '%'; $('loadingBar').style.width = pct + '%'; $('loadingStep').textContent = text; $('loading').setAttribute('aria-valuenow', pct); };
const breathe = () => STILL || document.hidden ? null : new Promise(r => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 250); });   // after the next paint; the timer is for a page hidden meanwhile
// run(step) does the work, calling `await step(pct, text)` between its parts. With a button (the one pressed): it says it is
// working, and the pointer is the busy one, drawn before the work starts, so a press is answered at once; the box is shown only
// at the first step after a quarter of a second, so quick work does not flash it over the figure. button true: the same for a
// press whose button keeps its text (a garment in a list, or an arrow key).
async function busy(run, button = null) {
  const el = button instanceof Element ? button : null;
  holding = true; const t0 = performance.now(), box = $('loading'), was = el && el.textContent; let first = true;
  box.hidden = !!button; document.body.classList.add('busy'); if (el) { el.textContent = 'Working\u2026'; el.classList.add('working'); }
  const step = async (pct, text) => { loaded(pct, text); if (button && !first) { if (performance.now() - t0 < 250) return; box.hidden = false; } first = false; const p = breathe(); if (p) await p; };
  try { await run(step); } finally { holding = false; box.hidden = true; document.body.classList.remove('busy'); if (el) { el.textContent = was; el.classList.remove('working'); } }   // at once: it stands where the figure is
}
// How far it has got after each step, from what the steps took on average (they differ from garment to garment)
const LOAD_STEPS = { garment: [6, 'Drafting the garment'], tiles: [30, 'Weaving the fabrics'], figure: [38, 'Building the figure'], pieces: [66, 'Cutting the pieces'] };
busy(async step => { try {
  await step(2, 'Drafting the garment');
  initUI(); initPicture(); initMannequins();
  setGarment(S.garment); restoreLook(SAVED_LOOK); S.op = +(Q.get('op') || 0); S.opT = +(Q.get('t') || 0);
  if (Q.get('cloth') || Q.get('print') || Q.get('colour')) S.fabric = { cloth: Q.get('cloth') || S.fabric.cloth, print: Q.get('print') || S.fabric.print, colour: Q.get('colour') ? '#' + Q.get('colour') : S.fabric.colour };
  for (const d of SF.GARMENTS[S.garment].fit) if (Q.has(d.key)) S.fit[d.key] = +Q.get(d.key);
  startLook(SAVED_OUTFIT);
  for (const d of [...SF.MEASURES, ...SF.SHAPE, ...SF.TAPE, ...SF.BUST, ...SF.LEGS, ...SF.HEAD, ...SF.POSE, ...SF.POSE_R]) if (Q.has(d.key)) { S.M[d.key] = +Q.get(d.key); needBody = true; }
  for (const d of SF.HAIR) if (Q.has('hair' + d.key)) { S.hair[d.key] = +Q.get('hair' + d.key); needBody = true; }
  if (SF.HAIR_MIX[Q.get('hairmix')]) S.hair.mix = Q.get('hairmix');
  if (SF.HAIR_CUTS[Q.get('haircut')]) { S.hair.cut = Q.get('haircut'); needBody = true; }
  if (needBody) uiMeasures();
  if (STILL) $('mview').dataset.preserve = '1';
  try { mv = createMachineView($('mview')); } catch (e) { showErr(e); }
  resize(); await step(4, 'Drafting the garment');
  await rebuildAsync(step, LOAD_STEPS);
  await step(92, 'Drawing');
  if (S.viewDue) camMem.figure = viewPlace(S.viewDue);   // the mannequin was opened from a list: seen as it was left
  setStage(S.stage, true, S.home); machineOpts();
  if (S.viewDue) { if (viewOf(S.stage) === 'figure') turnG.rotation.y = S.viewDue.rot; S.viewDue = null; }
  if (Q.has('sel')) select(Q.get('sel'));
  if (Q.has('rot')) turnG.rotation.y = +Q.get('rot');
  window.__sf = { get drawn() { return drawn; }, get headGeo() { return HEAD_GEO; }, wake, S, mannequinNow, cleanMannequin, openMannequin, unsaved, setStage, setOp, chooseSlot, takeOff, tick, render, rebuild, select, setFab, setGarment, saveImage, exportURL, viewURL, docModel, docMD, docJSON, docFile, patternModel, orderSpec, swatchURL, garmentFabrics, fabOf, get mv() { return mv; }, get garment() { return garment; }, get sides() { return sideGarments; }, outfitText, get body() { return body; }, camera, controls, turnG, resize };
  if (STILL) {
    for (let i = 0; i < 80; i++) tick(0.05);
    if (Q.has('cyc') && mv) mv.setCycle(+Q.get('cyc'));
    if (Q.has('ty')) controls.target.y = +Q.get('ty');
    if (Q.has('az')) { const a = +Q.get('az') * PI / 180, t = controls.target, d = camera.position.distanceTo(t) * (+(Q.get('zoom') || 1)), el = +(Q.get('el') || 12) * PI / 180; camera.position.set(t.x + d * Math.sin(a) * Math.cos(el), t.y + d * Math.sin(el), t.z + d * Math.cos(a) * Math.cos(el)); controls.update(); }
    resize(); render(); document.title = 'ready';
    if (Q.has('export')) { const im = new Image(); im.src = exportURL(); im.style.cssText = 'position:fixed;inset:0;height:100vh;z-index:99;background:#000'; document.body.appendChild(im); }
  } else { wake(); holding = false; frame(); }
} catch (e) { showErr(e); } });
