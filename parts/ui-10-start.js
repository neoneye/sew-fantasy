// -------- start
// The start takes a few seconds, most of them drafting the garment and building the figure, the pieces and the machine. Between
// those steps the browser is let draw the loading box over the view (#loading): what is being done and how far it has got. Until
// it is done, clicks and keys are held back from the page, which is not ready for them. A still (?still, for pictures) and a page
// nobody can see go straight through.
let starting = true;
for (const ev of ['keydown', 'keyup', 'pointerdown', 'click', 'dblclick', 'wheel', 'input', 'change']) addEventListener(ev, e => { if (starting) e.stopImmediatePropagation(); }, { capture: true, passive: true });
const loaded = (pct, text) => { $('loadingPct').textContent = pct + '%'; $('loadingBar').style.width = pct + '%'; $('loadingStep').textContent = text; $('loading').setAttribute('aria-valuenow', pct); };
const breathe = () => STILL || document.hidden ? null : new Promise(r => { requestAnimationFrame(() => setTimeout(r, 0)); setTimeout(r, 250); });   // after the next paint; the timer is for a page hidden meanwhile
// How far it has got after each step, from what the steps took on average (they differ from garment to garment)
const LOAD_STEPS = { figure: [28, 'Building the figure'], pieces: [47, 'Cutting the pieces'], machine: [63, 'Setting up the machine'] };
const startDone = () => { starting = false; $('loading').remove(); };   // at once: it stands where the figure is
(async () => { try {
  const step = async (pct, text) => { loaded(pct, text); const p = breathe(); if (p) await p; };
  await step(2, 'Drafting the garment');
  initUI(); initPicture();
  setGarment(S.garment); S.op = +(Q.get('op') || 0); S.opT = +(Q.get('t') || 0);
  if (Q.get('cloth') || Q.get('print') || Q.get('colour')) S.fabric = { cloth: Q.get('cloth') || S.fabric.cloth, print: Q.get('print') || S.fabric.print, colour: Q.get('colour') ? '#' + Q.get('colour') : S.fabric.colour };
  for (const d of SF.GARMENTS[S.garment].fit) if (Q.has(d.key)) S.fit[d.key] = +Q.get(d.key);
  for (const d of [...SF.MEASURES, ...SF.BUST, ...SF.LEGS, ...SF.HEAD, ...SF.POSE, ...SF.POSE_R]) if (Q.has(d.key)) { S.M[d.key] = +Q.get(d.key); needBody = true; }
  for (const d of SF.HAIR) if (Q.has('hair' + d.key)) { S.hair[d.key] = +Q.get('hair' + d.key); needBody = true; }
  if (SF.HAIR_MIX[Q.get('hairmix')]) S.hair.mix = Q.get('hairmix');
  if (SF.HAIR_CUTS[Q.get('haircut')]) { S.hair.cut = Q.get('haircut'); needBody = true; }
  if (needBody) uiMeasures();
  if (STILL) $('mview').dataset.preserve = '1';
  try { mv = createMachineView($('mview')); } catch (e) { showErr(e); }
  resize(); await step(4, 'Drafting the garment');
  for (const next of rebuildSteps()) await step(...LOAD_STEPS[next]);
  await step(94, 'Drawing');
  setStage(S.stage, true, S.home); machineOpts();
  if (Q.has('sel')) select(Q.get('sel'));
  if (Q.has('rot')) turnG.rotation.y = +Q.get('rot');
  window.__sf = { get drawn() { return drawn; }, get headGeo() { return HEAD_GEO; }, wake, S, setStage, setOp, tick, render, rebuild, select, setFab, setGarment, saveImage, exportURL, viewURL, docModel, docMD, docJSON, docFile, swatchURL, garmentFabrics, fabOf, get mv() { return mv; }, get garment() { return garment; }, camera, controls, turnG, resize };
  if (STILL) {
    for (let i = 0; i < 80; i++) tick(0.05);
    if (Q.has('cyc') && mv) mv.setCycle(+Q.get('cyc'));
    if (Q.has('ty')) controls.target.y = +Q.get('ty');
    if (Q.has('az')) { const a = +Q.get('az') * PI / 180, t = controls.target, d = camera.position.distanceTo(t) * (+(Q.get('zoom') || 1)), el = +(Q.get('el') || 12) * PI / 180; camera.position.set(t.x + d * Math.sin(a) * Math.cos(el), t.y + d * Math.sin(el), t.z + d * Math.cos(a) * Math.cos(el)); controls.update(); }
    resize(); render(); document.title = 'ready';
    if (Q.has('export')) { const im = new Image(); im.src = exportURL(); im.style.cssText = 'position:fixed;inset:0;height:100vh;z-index:99;background:#000'; document.body.appendChild(im); }
  } else { wake(); frame(); }
  startDone();
} catch (e) { startDone(); showErr(e); } })();
