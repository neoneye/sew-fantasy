// -------- saved mannequins: the one on the page saved under a name, opened again, exported and imported; and the examples
// The page has one mannequin, a copy: opening a saved one or an example puts its values on the page, and nothing done to it
// reaches the saved one until Save is pressed. S.from says where it came from. The saved ones are a list in local storage of
// { id, name, saved, picture, data }, data being what mannequinNow gives, with the view. The file is in shared-09f-mannequins.js.
const MQ_KEY = 'sew-fantasy:mannequins:v1';
const LOOK_TABLES = { eyes: EYES, brows: EYEBROWS, shadow: EYESHADOWS, liner: EYELINERS, lips: LIPSTICKS, nails: NAILS, toeNails: TOENAILS, cheeks: CHEEKS, details: FACE_DETAILS, beard: BEARDS, earrings: EARRINGS, piercings: PIERCINGS, necklace: NECKLACES, navel: NAVELS, bracelet: BRACELETS, gloves: GLOVES, belt: BELTS, socks: SOCKS, scarf: SCARVES };
// A mannequin as it was kept or as a file has it, every value checked: { data, missing }, missing being the garments that do
// not exist here. data.outfit is null if no garment is left.
function cleanMannequin(raw) {
  const o = raw && typeof raw === 'object' ? raw : {}, fig = savedFigure(o) || savedFigure({ form: 'w' }), missing = [], one = (T, id, def = 'none') => listed(T, id) ? id : def;
  const outfit = SF.lookValid(o.outfit, { merged: MERGED, missing }); if (outfit) for (const part of [outfit.slots, outfit.aside]) for (const r of Object.values(part)) r.lab = null;   /* the Lab's note is the visitor's, not the mannequin's */
  const looks = Object.fromEntries(LOOK_KEYS.flatMap(([k, c]) => { const id = one(LOOK_TABLES[k], o[k]); return [[k, id], [c, id === o[k] && isHex(o[c]) ? o[c] : '']]; }));
  return { missing, data: { form: fig.form, mode: o.mode === 'stand' ? 'stand' : 'figure', M: measuresKept(fig.form, fig.M), headTurn: fig.headTurn || 0, headNod: fig.headNod || 0,
    shoe: one(SHOES, o.shoe), hat: one(HEADWEAR, o.hat), glasses: one(GLASSES, o.glasses), ...looks,
    nailShape: one(NAIL_SHAPES, o.nailShape, 'oval'), nailLen: inRange(o.nailLen, NAIL_LEN.min, NAIL_LEN.max) ? o.nailLen : NAIL_LEN.def, braceletOn: one(BRACELET_ON, o.braceletOn, 'left'), toeNailShape: one(NAIL_SHAPES, o.toeNailShape, 'square'), toeNailLen: inRange(o.toeNailLen, TOENAIL_LEN.min, TOENAIL_LEN.max) ? o.toeNailLen : TOENAIL_LEN.def,
    skin: savedSkin(o.skin) || skinOf('ivory'), hair: (({ name, ...h }) => h)(savedHair(o.hair) || hairOf('none')), backdrop: savedBackdrop(o.backdrop) || backdropOf('none'), outfit, view: savedView(o.view) } };
}
// What two mannequins are compared by: the same text for the same mannequin. A slider never touched counts as one at its usual
// place; the view, the lit garment, one put aside and the Lab's notes do not count.
function mannequinText(d) {
  const M = { ...d.M }, F = SF.FORMS[d.form]; for (const k of [...SF.MEASURES, ...SF.SHAPE, ...SF.BUST, ...SF.LEGS, ...SF.HEAD, ...SF.POSE]) if (M[k.key] === undefined) M[k.key] = F[k.key] ?? k.def;
  const worn = d.outfit && Object.fromEntries(Object.entries(d.outfit.slots).map(([s, r]) => [s, { garment: r.garment, fit: { ...SF.defaultFit(r.garment), ...r.fit }, fabric: r.fabric, over: r.over, thread: r.thread }]));
  const { view, outfit, ...rest } = d, sorted = v => v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => [k, sorted(v[k])])) : typeof v === 'string' ? v.toLowerCase() : v;
  return JSON.stringify(sorted({ ...rest, M, worn }));
}
const heldText = new WeakMap();   // S.from → the text of what it held, worked out here and not kept, so that a slider added to the page or a garment renamed since makes no difference
let firstText = null;   // the mannequin of a first visit
function unsaved() {
  const f = S.from, text = o => mannequinText(cleanMannequin(o).data); if (f && !heldText.has(f)) heldText.set(f, text(f.held));
  return text(mannequinNow()) !== (f ? heldText.get(f) : firstText ||= text({ outfit: SF.lookOf(SF.lookRecord('straightlegjeans')) }));
}
const heldNow = () => structuredClone(mannequinNow());
// The one on the page was deleted from the list, in this tab or another: it is not saved any more.
function dropFrom() { const l = S.from && S.from.kind === 'own' && mannequins(); if (l && !l.some(m => isMannequin(m) && m.id === S.from.id)) { S.from = null; saveSettings(); } }
// The link's settings taken out of the address once the page's mannequin has been opened or saved: a reload would bring them back over it.
function clearLink() {
  try { const u = new URL(location.href); for (const k of [...u.searchParams.keys()]) if (linkHolds(k) || ['az', 'el', 'ty', 'zoom', 'rot'].includes(k)) u.searchParams.delete(k); if (u.href !== location.href) history.replaceState(null, '', u.href); } catch (e) { /* opened from disk: some browsers refuse */ }
}

// The view of the figure, kept so that it looks the same in a window of another shape: camFor moves the camera back where the
// window is narrow, so the distance is kept as it would be in a wide one.
const viewFar = asp => Math.max(1, 0.78 / (asp || 1)), mainAsp = () => { const m = $('main'); return viewOf(S.stage) === 'figure' ? camera.aspect : m.clientWidth / m.clientHeight; };
function figureView() {
  if (S.viewDue) return S.viewDue;
  const fig = viewOf(S.stage) === 'figure', at = fig && tween ? [tween.p1, tween.t1] : fig ? [camera.position, controls.target] : S.stage === 5 ? [pcam.position, pcontrols.target] : camMem.figure && [new THREE.Vector3(...camMem.figure.pos), new THREE.Vector3(...camMem.figure.target)];
  if (!at || !body) return null;
  const d = at[0].clone().sub(at[1]), r = d.length(), n = v => +v.toFixed(3); if (!(r > 0)) return null;
  const asp = fig ? camera.aspect : S.stage === 5 ? previewAsp() : camMem.figure.asp;
  return savedView({ az: +Math.atan2(d.x, d.z).toFixed(4), el: +Math.asin(d.y / r).toFixed(4), dist: n(r / viewFar(asp)), x: n(at[1].x), y: n(at[1].y), z: n(at[1].z), rot: +(turnG.rotation.y % TAU).toFixed(4) });
}
function viewPlace(v) {
  const asp = mainAsp(), r = v.dist * viewFar(asp), c = Math.cos(v.el); return { asp, pos: [v.x + r * Math.sin(v.az) * c, v.y + r * Math.sin(v.el), v.z + r * Math.cos(v.az) * c], target: [v.x, v.y, v.z] };
}
function showView(v) {
  const at = v ? viewPlace(v) : camFor(7); camMem.figure = at; if (viewOf(S.stage) === 'figure') { flyTo(at, true); turnG.rotation.y = v ? v.rot : 0; }
}

// Put a mannequin on the page, in steps with the progress box if it takes long. data: as cleanMannequin gives it.
const openMannequin = (data, from) => busy(async step => {
  await step(2, 'Opening the mannequin'); poseAnim = null; const d = structuredClone(data);
  S.form = d.form; S.mode = d.mode; S.M = savedFigure(d).M; S.headTurn = d.headTurn; S.headNod = d.headNod;
  for (const k of ['shoe', 'hat', 'glasses', 'nailShape', 'nailLen', 'braceletOn', 'toeNailShape', 'toeNailLen', 'skin', 'hair', 'backdrop', ...LOOK_KEYS.flatMap(([k, c]) => [k, c])]) S[k] = d[k];
  S.hair = savedHair(d.hair); S.from = null; S.look = d.outfit; S.lookAll = true; loadChosen(); repaintUI(); paintLook();
  await rebuildAsync(step, PICK_STEPS); await step(92, 'Drawing');
  showView(d.view); S.from = { ...from, held: heldNow() }; clearLink();
  saveSettings(); paintHome(); wake(); tick(0); render();
}, true);

// The small picture of the whole figure as it is dressed, whatever page is open: taken as on Finished, with nothing of the page's own in it.
function mannequinShot() {
  const was = S.stage, play = S.playing, turn = S.turn, rot = turnG.rotation.y, xray = S.xray, tape = tapes.visible, cv = document.createElement('canvas'); cv.width = 240; cv.height = 320;
  try {
    S.stage = 7; S.playing = S.turn = false; S.xray = false; tapes.visible = false; targets(); relayLook(); settle();
    asWorn(() => exportURL(720, 960, 'image/jpeg', -0.35, { draw: c => { const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, 240, 320); } }));
    return SF.mannequinPicture(cv.toDataURL('image/jpeg', 0.82));
  } catch (e) { return ''; } finally { S.stage = was; S.xray = xray; tapes.visible = tape; targets(); relayLook(); settle(); S.playing = play; S.turn = turn; turnG.rotation.y = rot; wake(); }
}

// -------- the list in local storage. Read again before each change, since another tab may have changed it. null: the browser
// keeps nothing for the page, or what is there cannot be read, and then it is not written over.
function mannequins() {
  if (STILL) return [];
  try { const t = localStorage.getItem(MQ_KEY); if (t === null) return []; const l = JSON.parse(t); return Array.isArray(l) ? l : null; } catch (e) { return null; }
}
function keepMannequins(list) { try { localStorage.setItem(MQ_KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }
const isMannequin = m => !!m && typeof m === 'object' && typeof m.id === 'string' && !!m.data, newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const mannequinName = m => SF.mannequinName(m.name) || 'Mannequin';

// A question over the page: { title, text, name (a text field starting with it), buttons: [[answer, label]] }, the first being
// what Enter does. Gives { answer, name }, or null if it is put away with Esc or Cancel.
let asking = null;
function ask({ title, text = '', name, buttons }) {
  const box = $('ask'), inp = $('askName'), row = $('askBtns'); if (asking) return Promise.resolve(null);
  $('askTitle').textContent = title; $('askText').textContent = text; inp.hidden = name === undefined; inp.value = name || ''; row.innerHTML = '';
  for (const [i, [answer, label]] of buttons.entries()) { const b = document.createElement('button'); b.type = i ? 'button' : 'submit'; b.value = answer; b.textContent = label; if (!i) b.className = 'on'; else b.onclick = () => asking(answer); row.appendChild(b); }
  return new Promise(ok => {
    /* answered at once, not at the box's close event, which a browser may send late: the next question would be lost */
    asking = answer => { asking = null; box.close(); ok(answer ? { answer, name: SF.mannequinName(inp.value) } : null); };
    $('askForm').onsubmit = e => { e.preventDefault(); if (asking) asking(buttons[0][0]); }; box.oncancel = e => { e.preventDefault(); if (asking) asking(''); }; box.onclose = () => { if (asking && !box.open) asking(''); };
    box.showModal(); if (name !== undefined) { inp.focus(); inp.select(); }
  });
}
const tell = (title, text) => ask({ title, text, buttons: [['ok', 'OK']] });
function say(text) { $('mqMsg').textContent = text; $('mqMsg').hidden = !text; }
const fileName = name => `sew-fantasy-${name.replace(/[\\/:*?"<>|.\u0000-\u001f]+/g, ' ').trim().replace(/\s+/g, '-').toLowerCase() || 'mannequin'}.json`;
const exportMannequins = (list, name) => saveText(fileName(name), SF.mannequinFile(list.map(m => ({ name: mannequinName(m), picture: SF.mannequinPicture(m.picture), data: m.data }))), 'application/json');
// The browser would not keep the list: said so, with the file as the way out.
async function notKept(list, name) {
  const r = await ask({ title: 'Not saved', text: 'The browser did not keep it: its storage for this page is full, switched off or damaged. What was saved before is as it was. Export it to a file instead?', buttons: [['export', 'Export'], ['', 'Cancel']] });
  if (r) exportMannequins(list, name);
}

// Save: over the saved one it came from, or as a new one under a name. Gives whether it was saved.
async function saveMannequin(asNew = false) {
  if (STILL) return false;
  const own = S.from && S.from.kind === 'own'; let name = own ? S.from.name : '';
  if (own && !asNew) {
    const list = mannequins(), e = list && list.find(m => isMannequin(m) && m.id === S.from.id);
    if (list && (!e || e.saved !== S.from.saved)) {
      if (!await ask({ title: e ? `\u201c${name}\u201d was changed in another tab` : `\u201c${name}\u201d is no longer in the list`, text: e ? 'Saving here would replace what was saved there. Save this one as a new mannequin instead?' : 'It was deleted. Save this one as a new mannequin?', buttons: [['new', 'Save as new'], ['', 'Cancel']] })) return false;
      asNew = true;
    } else if (e) name = mannequinName(e);   // it may have been renamed
  }
  const fresh = asNew || !own;
  if (fresh) {
    const r = await ask({ title: 'Save as a new mannequin', text: 'It is kept in this browser only. Export it to keep a copy.', name: own ? SF.mannequinName(name + ' (2)') : S.from ? S.from.name : SF.GARMENTS[S.garment].name, buttons: [['save', 'Save'], ['', 'Cancel']] });
    if (!r) return false; name = r.name || 'Mannequin';
  }
  if (poseAnim) { setPose(poseAnim.to); poseAnim = null; }   // on its way to a pose: saved in it
  const picture = mannequinShot(), { data } = cleanMannequin(structuredClone({ ...mannequinNow(), view: figureView() })), m = { id: fresh ? newId() : S.from.id, name, saved: Date.now(), picture, data };
  const list = mannequins(); if (!list || !keepMannequins(fresh ? [m, ...list] : list.map(x => isMannequin(x) && x.id === m.id ? m : x))) { await notKept([m], name); return false; }
  S.from = { kind: 'own', id: m.id, name, saved: m.saved, held: heldNow() }; clearLink();
  saveSettings(); paintHome(); say(''); return true;
}
// Open one from Home. With changes that were not saved, asks first.
async function pickMannequin(kind, m) {
  dropFrom();
  if (unsaved()) {
    const r = await ask({ title: 'Save the changes first?', text: `The mannequin on the page${S.from ? `, \u201c${S.from.name}\u201d,` : ''} has changes that are not saved. Opening \u201c${mannequinName(m)}\u201d replaces it.`, buttons: [['save', 'Save'], ['drop', 'Don\u2019t save'], ['', 'Cancel']] });
    if (!r || r.answer === 'save' && !await saveMannequin()) return;
    if (kind === 'own') m = (mannequins() || []).find(x => isMannequin(x) && x.id === m.id) || m;   // it may be the very one just saved
  }
  const { data, missing } = cleanMannequin(m.data), name = mannequinName(m);
  if (!data.outfit) { await tell(`\u201c${name}\u201d cannot be opened`, 'None of its garments are in Sew Fantasy any more.'); return; }
  say(''); await openMannequin(data, { kind, id: m.id, name, saved: +m.saved || 0 });
  if (missing.length) await tell('Some garments were left out', `Not in Sew Fantasy: ${missing.join(', ')}.`);
}
// A change to the list itself. change(list) gives the new list; false if the browser refused.
async function changeList(change) {
  const list = mannequins(), next = list && change(list); if (next && keepMannequins(next)) { paintHome(); paintMannequin(); return true; }
  await tell('The list was not changed', 'The browser did not keep it: its storage for this page is full, switched off or damaged.'); return false;
}
const mannequinActs = {
  Rename: async m => { const r = await ask({ title: 'Rename', name: mannequinName(m), buttons: [['ok', 'Rename'], ['', 'Cancel']] }); if (!r || !r.name) return;
    if (await changeList(l => l.map(x => isMannequin(x) && x.id === m.id ? { ...x, name: r.name } : x)) && S.from && S.from.id === m.id) { S.from.name = r.name; saveSettings(); } },
  Duplicate: m => changeList(l => { const i = l.findIndex(x => isMannequin(x) && x.id === m.id), of = l[i] || m; return [...l.slice(0, Math.max(0, i)), { ...of, id: newId(), name: SF.mannequinName(mannequinName(of) + ' (2)'), saved: Date.now() }, ...l.slice(Math.max(0, i))]; }),
  Export: m => exportMannequins([m], mannequinName(m)),
  Delete: async m => { if (!await ask({ title: `Delete \u201c${mannequinName(m)}\u201d?`, text: 'This cannot be undone.', buttons: [['delete', 'Delete'], ['', 'Cancel']] })) return;
    if (await changeList(l => l.filter(x => !(isMannequin(x) && x.id === m.id))) && S.from && S.from.kind === 'own' && S.from.id === m.id) { S.from = null; saveSettings(); paintHome(); } },
};
async function importMannequins(file) {
  let read; say('');
  try { if (file.size > 3e7) throw new Error('This file is too large to be a mannequin file.'); read = SF.mannequinRead(await file.text()); } catch (e) { await tell('Nothing was imported', e.message || 'The file could not be read.'); return; }
  const notes = [], add = [], now = Date.now();
  read.forEach((m, i) => { const { data, missing } = cleanMannequin(m.data); if (missing.length) notes.push(`\u201c${m.name}\u201d: ${missing.join(', ')}${data.outfit ? '' : ' (nothing left to wear, so it was not imported)'}.`); else if (!data.outfit) notes.push(`\u201c${m.name}\u201d wears nothing, so it was not imported.`);
    if (data.outfit) add.push({ id: newId(), name: m.name, saved: now - i, picture: m.picture, data }); });
  if (add.length && !await changeList(l => [...add, ...l])) return;
  if (add.length) say(add.length === 1 ? `Imported \u201c${add[0].name}\u201d.` : `Imported ${add.length} mannequins.`);
  if (notes.length) await tell(add.length ? 'Some garments were left out' : 'Nothing was imported', `Not in Sew Fantasy: ${notes.slice(0, 8).join(' ')}${notes.length > 8 ? ` And ${notes.length - 8} more.` : ''}`);
}

// -------- what is seen of it: the name and Save in the header, and the two lists on Home
function paintMannequin() {
  if (!$('mqName') || STILL) return;
  const own = !!S.from && S.from.kind === 'own', set = (el, k, v) => { if (el[k] !== v) el[k] = v; }, name = S.from ? S.from.name : 'Not saved yet';
  set($('mqName'), 'textContent', name); set($('mqName'), 'title', S.from ? own ? name : `From the example \u201c${name}\u201d` : 'The mannequin on the page is not in your list');
  set($('mqMark'), 'hidden', !S.from || !unsaved()); set($('mqSave'), 'hidden', !own);
}
let openActs = null;   // whose row of actions is open
function paintHome() {
  if (STILL) return;
  const entry = (kind, m) => {
    const item = document.createElement('div'), b = document.createElement('button'), pic = SF.mannequinPicture(m.picture), im = document.createElement(pic ? 'img' : 'i'), t = document.createElement('span'), name = mannequinName(m), here = !!S.from && S.from.kind === kind && S.from.id === m.id;
    item.className = 'mqItem'; b.className = 'mqOpen' + (here ? ' on' : ''); if (here) b.setAttribute('aria-current', 'true'); if (pic) { im.src = pic; im.alt = ''; } t.textContent = name; b.append(im, t); b.title = `Put \u201c${name}\u201d on the page`; b.onclick = () => pickMannequin(kind, m); item.append(b);
    if (kind === 'own') {
      const more = document.createElement('button'), acts = document.createElement('div'), show = on => { acts.hidden = !on; more.setAttribute('aria-expanded', String(on)); };
      more.className = 'mqMore'; more.textContent = '\u22ef'; more.title = 'Rename, duplicate, export or delete'; more.setAttribute('aria-label', `More for ${name}`); acts.className = 'mqActs'; show(openActs === m.id);
      more.onclick = () => { const on = acts.hidden; for (const x of $('mqList').children) if (x !== item) { x.querySelector('.mqActs').hidden = true; x.querySelector('.mqMore').setAttribute('aria-expanded', 'false'); } show(on); openActs = on ? m.id : null; };
      for (const [label, fn] of Object.entries(mannequinActs)) { const a = document.createElement('button'); a.textContent = label; a.onclick = () => { say(''); fn(m); }; acts.append(a); }
      item.append(more, acts);
    } else item.style.gridTemplateColumns = 'minmax(0, 1fr)';
    return item;
  };
  const list = mannequins(), own = (list || []).filter(isMannequin);
  $('mqList').replaceChildren(...own.map(m => entry('own', m))); $('mqNone').hidden = own.length > 0; $('mqExportAll').disabled = !own.length;
  $('exList').replaceChildren(...SF.EXAMPLES.map(m => entry('example', m))); $('exCard').hidden = !SF.EXAMPLES.length;
}
function initMannequins() {
  if (STILL) { $('mq').hidden = true; return; }
  $('mqSave').onclick = () => saveMannequin(); $('mqSaveAs').onclick = () => saveMannequin(true);
  $('mqImport').onclick = () => $('mqFile').click(); $('mqFile').onchange = async e => { const f = e.target.files[0]; if (f) await importMannequins(f); e.target.value = ''; };
  $('mqExportAll').onclick = () => { const l = (mannequins() || []).filter(isMannequin); if (l.length) exportMannequins(l, 'mannequins'); };
  for (const ev of ['keydown', 'keyup']) $('ask').addEventListener(ev, e => e.stopPropagation());   // typed there, a space is not Randomize and a digit is not a page
  addEventListener('storage', e => { if (e.key === MQ_KEY || e.key === null) { dropFrom(); paintHome(); } });
  for (const ev of ['keydown', 'keyup']) addEventListener(ev, e => { if (asking && !$('ask').contains(e.target)) e.stopImmediatePropagation(); }, true);   // nor with the focus nowhere
  paintHome();
}
