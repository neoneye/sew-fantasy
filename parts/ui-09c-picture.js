// -------- Finished → Picture: a generated picture of somebody in the outfit. Only there when the page is served by the
// Flask server in server/, which marks the page; everything else works without it.
const PIC_VIEWS = [['front', 'Front', 0], ['quarter', 'Turned a little', -0.45], ['side', 'Side', -PI / 2], ['back', 'Back', PI], ['screen', 'As on the screen', null]];
const PIC_SCENES = {
  'Studio photo': 'A fashion photograph in a photo studio with a plain light grey background and soft light. Full figure.',
  'Street': 'A photograph on a city street on a bright overcast day, the background a little out of focus. Full figure.',
  'Runway': 'A photograph of a fashion show: the person walks down the runway towards the camera, the audience in the dark on both sides.',
  'Beach': 'A photograph on a beach late in the afternoon, the low sun from the side and the sea behind. Full figure.',
  'Night': 'A photograph at night under neon signs, wet asphalt reflecting the colours. Full figure.',
  'Oil painting': 'An oil painting in the manner of a formal 19th century portrait, full length, in a dim interior.',
  'Dream': 'A surreal dream: the person floats above an endless chequered plain, and huge spools of thread drift in a pink sky.',
};
// Who the model is asked to show: as the mannequin (Woman or Man in Model), chosen here, or left to the model.
const PIC_PEOPLE = [['auto', 'Auto'], ['woman', 'Woman'], ['man', 'Man'], ['other', 'Other'], ['', 'Leave out']];
const picPerson = () => PIC.person === 'auto' ? (SF.FORMS[S.form].sex === 'Man' ? 'man' : 'woman') : PIC.person;
const PIC = { person: 'auto', views: new Set(['front', 'back']), shots: {}, shotKey: '', made: [], on: -1, busy: 0, timer: 0, status: null };

// The choices on this page are kept in the browser: the views, the person, the scene, the model and the shape.
const PIC_KEY = 'sew-fantasy:picture:v1';
function picStored() { try { const o = JSON.parse(localStorage.getItem(PIC_KEY) || 'null'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
function picKeep() {
  const o = picStored(); o.views = [...PIC.views]; o.person = PIC.person; o.scene = $('picScene').value;
  if ($('picModel').value) o.model = $('picModel').value; if ($('picAspect').value) o.aspect = $('picAspect').value;   // not while the server has yet to list them
  try { localStorage.setItem(PIC_KEY, JSON.stringify(o)); } catch (e) { /* no storage */ }
}

// What the figure wears, in words, for what a picture leaves open: which cloth it is, and the shoes.
function outfitText() {
  const groups = new Map(); for (const p of garment.pieces) if (p.spec.kind !== 'zip') { const f = fabOf(p.id), k = fabKey(f); if (!groups.has(k)) groups.set(k, { f, n: [] }); groups.get(k).n.push(p.name); }
  const all = [...groups.values()].sort((a, b) => b.n.length - a.n.length);
  const cloth = ({ f, n }) => { const C = SF.CLOTHS[f.cloth], P = SF.PRINTS[f.print], names = [...new Set(n.map(x => x.replace(/,? (left|right)$/, '').replace(/, /g, ' ').toLowerCase()))]; return `${(C ? C.name : f.cloth).toLowerCase()}, ${P ? P.name.toLowerCase() : f.print}, colour ${f.colour}${all.length > 1 ? ` (${names.slice(0, 5).join(', ')}${names.length > 5 ? ' and more' : ''})` : ''}`; };
  const hair = SF.HAIR_STYLES[S.hair.style], shoe = SHOES[S.shoe], hat = HEADWEAR[S.hat], gl = GLASSES[S.glasses], lp = LIPSTICKS[S.lips], hidesMouth = hat && S.hat !== 'none' && hat.cover;   /* the face covers all hide the mouth */
  return `${SF.GARMENTS[S.garment].name}. Cloth: ${all.slice(0, 8).map(cloth).join('; ')}. Shoes: ${shoe && S.shoe !== 'none' ? shoe.name.toLowerCase() : 'none, barefoot'}.${hat && S.hat !== 'none' ? ` On the head: ${hat.name.toLowerCase()}.` : ''}${gl && S.glasses !== 'none' && !(hat && hat.noGlasses) ? ` Glasses: ${gl.name.toLowerCase()}.` : ''}${lp && lp.c && !hidesMouth ? ` Lipstick: ${lp.name.replace(/ lipstick/i, '').toLowerCase()}${S.lipC && S.lipC.toLowerCase() !== lp.c ? `, shade ${S.lipC}` : ''}.` : ''}${[[EYES, 'eyes', 'eyeC', 'Eyes', 'iris'], [EYEBROWS, 'brows', 'browC', 'Eyebrows', 'colour'], [EYESHADOWS, 'shadow', 'shadowC', 'Eyeshadow', 'colour'], [EYELINERS, 'liner', 'linerC', 'Eyeliner', 'colour'], [CHEEKS, 'cheeks', 'cheekC', 'Blush and contour', 'colour'], [FACE_DETAILS, 'details', 'detailC', 'On the face', 'colour'], [BEARDS, 'beard', 'beardC', 'Facial hair (painted)', 'colour'], [EARRINGS, 'earrings', 'earringC', 'Earrings', 'colour'], [PIERCINGS, 'piercings', 'piercingC', 'Piercings', 'colour'], [NECKLACES, 'necklace', 'necklaceC', 'Necklace', 'colour'], [NAVELS, 'navel', 'navelC', 'In the navel', 'colour']].map(([T, k, c, label, cl]) => T[S[k]] && S[k] !== 'none' && !(hat && S.hat === 'helmet') ? ` ${label}: ${T[S[k]].name.toLowerCase()}${S[c] ? `, ${cl} ${S[c]}` : ''}.` : '').join('')}${NAILS[S.nails] && S.nails !== 'none' ? ` Nails: ${NAILS[S.nails].name.toLowerCase()}${S.nailC ? `, colour ${S.nailC}` : ''}, ${(NAIL_SHAPES[S.nailShape] || NAIL_SHAPES.oval).name.toLowerCase()}, ${S.nailLen} mm past the fingertip.` : ''}${TOENAILS[S.toeNails] && S.toeNails !== 'none' && !(SHOES[S.shoe] && SHOES[S.shoe].kind === 'boot') ? ` Toenails: ${TOENAILS[S.toeNails].name.toLowerCase()}${S.toeNailC ? `, colour ${S.toeNailC}` : ''}, ${(NAIL_SHAPES[S.toeNailShape] || NAIL_SHAPES.square).name.toLowerCase()}, ${S.toeNailLen} mm past the toe.` : ''} Hair: ${hair && S.hair.style !== 'none' ? hair.name.toLowerCase() : 'none shown; choose hair that suits the outfit'}.`;
}

// The figure's body in numbers and words, so that the picture keeps its size and build: image models tend to slim a full
// figure into a fashion model's (and to trim or add muscle), and the views alone do not stop them. The build follows the
// waist as a share of the height; the shape compares bust, waist and hips.
function figureText() {
  const M = body.M, man = SF.FORMS[S.form].sex === 'Man', h = M.height, r = M.waist / h, cm = v => `${Math.round(v)} cm`;
  const muscled = M.chest - M.waist >= (man ? 32 : 40) || M.upperArmG >= (man ? 42 : 36);
  const build = muscled && r < 0.52 ? "a bodybuilder's build, broad and very muscular" : (r >= 0.59 ? 'plus-size, with a full, heavy figure' : r >= 0.52 ? 'full-figured, heavier than average' : r >= 0.44 ? 'of average build' : r >= 0.38 ? 'slim' : 'very slim') + (muscled ? ', and very muscular' : '');
  const tall = h >= 200 ? 'very tall' : h >= (man ? 188 : 178) ? 'tall' : h <= (man ? 166 : 157) ? 'petite' : '';
  const hourglass = Math.abs(M.chest - M.hip) <= 6 && Math.min(M.chest, M.hip) - M.waist >= 24;
  const shape = hourglass ? 'an hourglass shape: a narrow waist, with bust and hips of about the same girth' : M.hip - M.chest >= 8 ? 'fuller at the hips than at the bust' : M.waist >= Math.min(M.chest, M.hip) - 6 ? 'carrying weight round the middle, with little or no waist' : M.chest - M.hip >= 8 ? 'broader at the chest than at the hips' : '';
  const girths = [[man ? 'chest' : 'bust', M.chest], ['waist', M.waist], ['hips', M.hip], ['thigh', body.legGirth(body.yMidThigh)], ['upper arm', M.upperArmG], ['neck', M.neckG || 2 * PI * body.neckR]].filter(g => g[1] > 0);
  return `${cm(h)} tall${tall ? ` (${tall} for a ${man ? 'man' : 'woman'})` : ''}; ${build}${shape ? '; ' + shape : ''}. Girths: ${girths.map(([k, v]) => `${k} ${cm(v)}`).join(', ')}. Shoulders ${cm(M.shoulder)} across, inside leg ${cm(M.inseam)}.`;
}

// The views that are sent: the whole figure, never the dress form on its stand or the x-ray. They are lit softly, as with a
// reflector in front and a light floor: the screen's light from above leaves the underside of the nose and the hollow
// under the lower lip dark, which an image model takes for a moustache and a beard.
function picShot(id, W = 768, H = 1024) {
  const keep = [S.mode, S.xray], swap = S.mode === 'stand' || S.xray, ground = hemi.groundColor.clone(), h = body.M.height;
  const lamp = PIC.lamp;
  if (id === 'screen') lamp.position.copy(camera.position).y -= 0.15 * h; else lamp.position.set(0, 0.5 * h, 2.4 * h);   // the views turn the figure in front of a camera that stays put
  lamp.target.position.set(0, 0.62 * h, 0); lamp.target.updateMatrixWorld();
  try {
    hemi.groundColor.set('#a8a096'); lamp.intensity = 0.9;
    if (swap) { S.mode = 'figure'; S.xray = false; needBody = true; }
    settle(); if (swap) render();
    if (id === 'screen') setGround(camera, true);   /* as the Finished view shows it, in the studio: the Picture tab itself draws the scene with no backdrop, and what was drawn last decided which one came out */
    return id === 'screen' ? viewURL('image/jpeg', 1600) : exportURL(W, H, 'image/jpeg', PIC_VIEWS.find(v => v[0] === id)[2]);
  } finally { hemi.groundColor.copy(ground); lamp.intensity = 0; if (swap) { [S.mode, S.xray] = keep; needBody = true; settle(); } }
}
function picShots() {
  const key = galKey() + JSON.stringify([S.hair, S.headTurn, S.headNod, S.skin, S.backdrop, camera.position.toArray(), controls.target.toArray()]);
  if (PIC.shotKey !== key) PIC.shots = {}; PIC.shotKey = key;
  for (const [id] of PIC_VIEWS) if (PIC.views.has(id) && !PIC.shots[id]) PIC.shots[id] = picShot(id);
}

function initPicture() {
  if (!SERVER) return;
  $('picTab').hidden = false;
  const o = picStored();
  if (Array.isArray(o.views)) PIC.views = new Set(o.views.filter(v => PIC_VIEWS.some(w => w[0] === v)));
  if (PIC_PEOPLE.some(p => p[0] === o.person)) PIC.person = o.person;
  PIC.lamp = new THREE.DirectionalLight('#fff4e2', 0); scene.add(PIC.lamp, PIC.lamp.target);   // always there, dark but for the views, so no shader is rebuilt for them
  for (const [id, name] of PIC_VIEWS) { const l = document.createElement('label'), c = document.createElement('input'); l.className = 'ck'; c.type = 'checkbox'; c.checked = PIC.views.has(id); c.onchange = () => { if (c.checked) PIC.views.add(id); else PIC.views.delete(id); showPicture(); }; l.append(c, name); $('picViews').append(l); }
  for (const [name, text] of Object.entries(PIC_SCENES)) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { $('picScene').value = text; picPaint(); }; $('picScenes').append(b); }
  for (const [id, name] of PIC_PEOPLE) { const b = document.createElement('button'); b.textContent = name; b.dataset.p = id; b.onclick = () => { PIC.person = id; picPaint(); }; $('picPeople').append(b); }
  $('picScene').value = typeof o.scene === 'string' && o.scene.length <= 4000 ? o.scene : PIC_SCENES['Studio photo']; $('picScene').oninput = picPaint;
  $('picGo').onclick = picGo;
  $('picSave').onclick = () => { const m = PIC.made[PIC.on]; if (!m) return; const a = document.createElement('a'); a.href = 'pictures/' + m.file; a.download = `sew-fantasy-${m.file}`; document.body.appendChild(a); a.click(); a.remove(); };
  picLoad();
}
const picModel = () => PIC.status && PIC.status.models.find(m => m.id === $('picModel').value);
async function picLoad() {
  try {
    const st = await (await fetch('api/status')).json(); PIC.status = st;
    const fill = (el, list) => { el.innerHTML = ''; for (const [v, t] of list) { const o = document.createElement('option'); o.value = v; o.textContent = t; el.append(o); } };
    const M = $('picModel'); M.innerHTML = '';
    for (const [kind, label] of [['images', 'Fixed price for each picture'], ['chat', 'Paid by the token']]) { const g = document.createElement('optgroup'); g.label = label; for (const m of st.models.filter(q => q.kind === kind)) { const o = document.createElement('option'); o.value = m.id; o.textContent = m.name; g.append(o); } if (g.children.length) M.append(g); }
    const o = picStored(); M.value = st.models.some(m => m.id === o.model) ? o.model : st.models.length ? st.models[0].id : '';
    $('picAspect').onchange = picKeep;
    M.onchange = () => { const a = $('picAspect').value || o.aspect, m = picModel(); fill($('picAspect'), m ? m.aspects.map(x => [x, x]) : []); if (m && m.aspects.includes(a)) $('picAspect').value = a; picPaint(); };
    M.onchange();
    PIC.made = await (await fetch('api/pictures')).json(); if (PIC.on < 0 && PIC.made.length) PIC.on = 0;
  } catch (e) { PIC.status = null; picSay('The server does not answer. Is server/app.py still running?', true); }
  picPaint();
}
function picSay(text, bad) { $('picSay').textContent = text; $('picSay').className = bad ? 'bad' : ''; }
function showPicture() {
  if (!garment || !SERVER) return;
  try { picShots(); } catch (e) { picSay('The views of the figure could not be drawn.', true); }
  $('picOutfit').textContent = outfitText(); $('picFigure').textContent = figureText();
  picPaint();
  if (!PIC.warm) { PIC.warm = true; setTimeout(() => { PIC.shotKey = ''; if (S.stage === 10) showPicture(); }, 900); }   // once more, in case the page was still starting up
}
function picPaint() {
  const ids = PIC_VIEWS.filter(v => PIC.views.has(v[0])); picKeep();
  $('picSent').innerHTML = ''; for (const [id, name] of ids) if (PIC.shots[id]) { const f = document.createElement('figure'), im = new Image(), c = document.createElement('figcaption'); im.src = PIC.shots[id]; im.alt = name; c.textContent = name; f.append(im, c); $('picSent').append(f); }
  for (const b of $('picPeople').children) b.className = b.dataset.p === PIC.person ? 'on' : '';
  const who = picPerson(); $('picPersonNote').textContent = PIC.person === 'auto' ? `As the mannequin: the picture shows a ${who}.` : who === 'other' ? 'The picture shows a person who is neither a man nor a woman.' : who ? `The picture shows a ${who}.` : 'The model is not told, and decides by itself.';
  for (const b of $('picScenes').children) b.className = PIC_SCENES[b.textContent] === $('picScene').value ? 'on' : '';
  const ready = PIC.status && PIC.status.key && ids.length && !PIC.busy; $('picGo').disabled = !ready;
  $('picGo').textContent = PIC.busy ? 'Waiting for the picture…' : 'Generate picture';
  const pm = picModel(), cents = pm && pm.price ? 100 * (pm.price.out + pm.price.view * ids.length) : 0;
  $('picCost').textContent = !pm ? '' : pm.price ? `About ${cents < 10 ? cents.toFixed(1) : Math.round(cents)} US cents for the picture${pm.price.view ? `, of which ${(100 * pm.price.view).toFixed(0)} for each view sent` : ''}.` : pm.kind === 'chat' ? 'The price depends on the answer: about 4 to 13 US cents, sometimes more.' : 'See openrouter.ai for this model\u2019s price.';
  if (PIC.status && !PIC.status.key) picSay('There is no OpenRouter key yet. Copy .env.example to .env, put your key in it and start the server again.', true);
  else if (PIC.status && !ids.length) picSay('Choose at least one view.', true);
  else if (/^Choose at least/.test($('picSay').textContent)) picSay('');
  const m = PIC.made[PIC.on]; $('picSave').hidden = !m; $('picNone').hidden = !!m; $('picBig').hidden = !m;
  if (m) { const src = 'pictures/' + m.file; if ($('picBig').getAttribute('src') !== src) $('picBig').src = src; }
  $('picBig').alt = m ? `Generated picture: ${m.title}` : '';
  $('picCap').textContent = m ? [m.title, m.model, m.made, `${m.seconds} s`, typeof m.cost === 'number' ? `$${m.cost.toFixed(3)}` : ''].filter(Boolean).join(' · ') : '';
  $('picPrompt').textContent = m ? m.prompt : ''; $('picPromptBox').hidden = !m;
  const strip = $('picStrip'); strip.innerHTML = '';
  if (PIC.made.length > 1) PIC.made.forEach((q, i) => { const b = document.createElement('button'), im = new Image(); im.src = 'pictures/' + q.file; im.loading = 'lazy'; im.alt = q.title; b.title = `${q.title}, ${q.made}`; b.className = i === PIC.on ? 'on' : ''; b.onclick = () => { PIC.on = i; picPaint(); $('pic').scrollTop = 0; }; b.append(im); strip.append(b); });
}
async function picGo() {
  if (PIC.busy) return;
  picShots(); const ids = PIC_VIEWS.filter(v => PIC.views.has(v[0])).map(v => v[0]), t0 = performance.now();
  const ask = { views: ids.map(view => ({ view, image: PIC.shots[view] })), title: SF.GARMENTS[S.garment].name, outfit: outfitText(), figure: figureText(), scene: $('picScene').value, person: picPerson(), model: $('picModel').value, aspect: $('picAspect').value };
  PIC.busy = 1; picPaint(); const tell = () => picSay(`The model is at work: ${Math.round((performance.now() - t0) / 1000)} s`); tell(); PIC.timer = setInterval(tell, 1000);
  try {
    const r = await fetch('api/pictures', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(ask) }), d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || `The server answered with an error (${r.status}).`);
    PIC.made.unshift(d); PIC.on = 0; picSay('');
  } catch (e) { picSay(e instanceof TypeError ? 'The server does not answer. Is server/app.py still running?' : e.message, true); }
  finally { clearInterval(PIC.timer); PIC.busy = 0; picPaint(); }
}
