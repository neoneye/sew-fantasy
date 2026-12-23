// -------- UI
// Randomize keeps a deck for each list it picks from (SF.deal), so a shoe, hat, cloth and so on comes again only once all the others have.
const decks = {}, deal = (key, ids, ok) => SF.deal(decks[key] ||= [], ids, ok);
function slider(parent, d, get, set) {
  const l = document.createElement('label'); l.className = 'sl';
  const fmt = v => (d.step < 1 ? (+v).toFixed(1) : String(+v)) + (d.unit ? ' ' + d.unit : ' cm');
  l.innerHTML = `<span>${d.label}</span><span class="val"></span><input type="range" min="${d.min}" max="${d.max}" step="${d.step}">`;
  const inp = l.querySelector('input'), val = l.querySelector('.val'); inp.value = get(); val.textContent = fmt(inp.value);
  inp.addEventListener('input', () => { set(+inp.value); val.textContent = fmt(inp.value); });
  parent.appendChild(l); return inp;
}
function uiMeasures() {
  const f = $('forms'); f.innerHTML = '';
  const cur = SF.FORMS[S.form], sz = $('sizes'); sz.innerHTML = '';
  const pick = (el, key, names) => { for (const name of names) { const b = document.createElement('button'), k = Object.keys(SF.FORMS).find(i => SF.FORMS[i][key] === name && Object.entries({ sex: cur.sex, size: cur.size, [key]: name }).every(([a, v]) => SF.FORMS[i][a] === v)) || Object.keys(SF.FORMS).find(i => SF.FORMS[i][key] === name), F = SF.FORMS[k]; b.textContent = name; b.title = F.std; b.className = cur[key] === name ? 'on' : ''; b.onclick = () => { const pose = Object.fromEntries([...SF.POSE, ...SF.POSE_R].filter(d => S.M[d.key] !== undefined).map(d => [d.key, S.M[d.key]])); S.form = k; S.M = { ...F, ...pose }; needBody = true; uiMeasures(); }; el.appendChild(b); } };
  const ppl = $('people'); ppl.innerHTML = '';
  pick(f, 'sex', ['Woman', 'Man']); pick(sz, 'size', ['Medium', 'Large']); pick(ppl, 'size', Object.values(SF.FORMS).filter(F => F.person && F.sex === cur.sex).map(F => F.size));
  $('peopleNote').textContent = cur.person ? cur.name + ': ' + cur.std + '.' : '';
  const md = $('modes'); md.innerHTML = '';
  for (const [k, name] of [['figure', 'Full figure'], ['stand', 'Dress form on a stand']]) { const b = document.createElement('button'); b.textContent = name; b.className = S.mode === k ? 'on' : ''; b.onclick = () => { S.mode = k; needBody = true; uiMeasures(); }; md.appendChild(b); }
  $('modeNote').textContent = S.mode === 'stand' ? 'A tailor\u2019s dress form: torso only. Trousers and swimwear need the crotch free, so for those the form hangs from a rail instead of standing on its pole. Sleeves and trouser legs hang empty.' : '';
  const m = $('measures'); m.innerHTML = '';
  // Randomize and Reset for one section. Random values are rounded to the slider's step. `around` and `spread` keep a
  // value near a starting point (a share of the slider's range); without them it is drawn from the whole range.
  const F0 = SF.FORMS[S.form], rnd = (d, around, spread) => { const span = d.max - d.min, v = around === undefined ? d.min + Math.random() * span : around + (Math.random() * 2 - 1) * spread * span; return +(Math.round(Math.min(d.max, Math.max(d.min, v)) / d.step) * d.step).toFixed(3); };
  const rr = (el, onRandom, onReset) => { const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '4px'; for (const [name, fn, tip] of [['Randomize', onRandom, 'Random values for the sliders in this section'], ['Reset', onReset, 'Back to the starting values of this section']]) { const b = document.createElement('button'); b.textContent = name; b.title = tip; b.onclick = () => { fn(); needBody = true; saveSettings(); uiMeasures(); }; r.appendChild(b); } el.appendChild(r); };
  // the body measurements stay within about a fifth of their range of the chosen figure, so the result is still a plausible body
  rr(m, () => { for (const d of SF.MEASURES) S.M[d.key] = rnd(d, F0[d.key], 0.2); }, () => { for (const d of SF.MEASURES) S.M[d.key] = F0[d.key]; });
  $('poseCard').style.display = S.mode === 'stand' ? 'none' : ''; $('poseNone').style.display = S.mode === 'stand' ? '' : 'none';
  const pp = $('poseP'), pz = $('poses'); pp.innerHTML = ''; pz.innerHTML = '';
  // Pose buttons: Randomize, Reset and the presets all go through poseTo, which either jumps to the new pose or, with
  // Animated on, moves to it over a second or so.
  { const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '4px';
    const btn = (name, tip, fn) => { const b = document.createElement('button'); b.textContent = name; b.title = tip; b.onclick = fn; r.appendChild(b); return b; };
    // With "Left and right separately" on, the right side has its own four settings (the keys with an R); off, they
    // are cleared and the right side follows the left.
    const asym = poseAsym(), both = f => ({ ...Object.fromEntries(SF.POSE.map(d => [d.key, f(d)])), ...(asym ? Object.fromEntries(SF.POSE.map(d => [d.key + 'R', f(d)])) : {}) });
    // a random pose stands: the thigh, knee and ankle of each leg are drawn together, as a standing figure holds them
    const legsR = () => { const L = SF.standingLegs(Math.random); if (!asym) return L; const R = SF.standingLegs(Math.random); return { ...L, ...Object.fromEntries(Object.entries(R).map(([k, v]) => [k + 'R', v])) }; };
    btn('Randomize', asym ? 'A random pose, each side on its own' : 'A random pose', () => poseTo({ ...both(rnd), ...legsR(), headTurn: rnd({ min: -70, max: 70, step: 1 }), headNod: rnd({ min: -25, max: 25, step: 1 }) }));
    btn('Reset', 'Back to the relaxed pose', () => poseTo({ ...both(d => d.def), headTurn: 0, headNod: 0 }));
    const hb = btn('Handles', 'Show the joints as handles to drag', () => { S.handles = S.handles === false; hb.className = S.handles !== false ? 'on' : ''; saveSettings(); wake(300); }); hb.className = S.handles !== false ? 'on' : '';
    const an = btn('Animated', 'Move to a new pose gradually instead of jumping to it', () => { S.animPose = !S.animPose; an.className = S.animPose ? 'on' : ''; saveSettings(); }); an.className = S.animPose ? 'on' : '';
    const sp = btn('Left and right separately', 'Pose each arm and each leg on its own. Off: the right side mirrors the left.', () => {
      poseAnim = null;
      if (poseAsym()) for (const d of SF.POSE_R) delete S.M[d.key]; else for (const d of SF.POSE) S.M[d.key + 'R'] = S.M[d.key] ?? d.def;
      needBody = true; saveSettings(); uiMeasures();
    }); sp.className = asym ? 'on' : '';
    pp.appendChild(r);
    // A preset sets every pose setting: what it leaves out goes back to rest (Relaxed undoes a twist or a curl). One that
    // gives the right side its own values (Arms folded) poses the sides separately; one that does not, with the sides
    // separate, gives both sides its values.
    for (const [name, P0] of Object.entries(SF.POSES)) { const b = document.createElement('button'); b.textContent = name; b.onclick = () => { const P = { ...Object.fromEntries(SF.POSE.map(d => [d.key, d.def])), ...P0 }, own = SF.POSE_R.some(d => d.key in P0);
      poseTo({ ...P, ...(asym || own ? Object.fromEntries(SF.POSE.map(d => [d.key + 'R', P0[d.key + 'R'] ?? P[d.key]])) : {}), headTurn: S.headTurn, headNod: S.headNod }); }; pz.appendChild(b); }
    // touching a slider stops a transition in progress
    const heads = { armOut: 'Arms', wrist: 'Hands', stance: 'Legs' };   // the sliders in groups
    for (const d of SF.POSE) {
      if (heads[d.key]) { const h = document.createElement('div'); h.className = 'bdHead'; h.textContent = heads[d.key]; pp.appendChild(h); }
      if (!asym) { slider(pp, d, () => S.M[d.key] ?? d.def, v => { poseAnim = null; S.M[d.key] = v; needBody = true; }); continue; }
      slider(pp, { ...d, label: SF.POSE_SIDE[d.key][0] }, () => S.M[d.key] ?? d.def, v => { poseAnim = null; S.M[d.key] = v; needBody = true; });
      slider(pp, { ...d, label: SF.POSE_SIDE[d.key][1] }, () => S.M[d.key + 'R'] ?? S.M[d.key] ?? d.def, v => { poseAnim = null; S.M[d.key + 'R'] = v; needBody = true; });
    }
  }
  slider(pp, { label: 'Head turn', min: -70, max: 70, step: 1, unit: '°' }, () => S.headTurn, v => { poseAnim = null; S.headTurn = v; needBody = true; });
  slider(pp, { label: 'Head nod', min: -25, max: 25, step: 1, unit: '°' }, () => S.headNod, v => { poseAnim = null; S.headNod = v; needBody = true; });
  const lp = $('legsP'); lp.innerHTML = '';
  rr(lp, () => { for (const d of SF.LEGS) if (!d.keep) S.M[d.key] = rnd(d); }, () => { for (const d of SF.LEGS) S.M[d.key] = F0[d.key] ?? d.def; });
  for (const d of SF.LEGS) slider(lp, d, () => S.M[d.key] ?? d.def, v => { S.M[d.key] = v; if (S.M[d.key + 'G']) { delete S.M[d.key + 'G']; paintTape(); } needBody = true; });   // a girth given in cm is let go when its slider is moved
  const sp = $('shapeP'); sp.innerHTML = '';
  rr(sp, () => { for (const d of SF.SHAPE) S.M[d.key] = rnd(d); }, () => { for (const d of SF.SHAPE) S.M[d.key] = F0[d.key] ?? d.def; });
  for (const d of SF.SHAPE) slider(sp, d, () => S.M[d.key] ?? d.def, v => { S.M[d.key] = v; needBody = true; });
  // Your own measurements: every girth and length as a number to type. The ones above are the same as their sliders; the rest
  // are only given by a figure taken from somebody's tape measurements, and by you.
  const paintTape = () => {
    const tp = $('tapeP'); tp.innerHTML = ''; const now = SF.tapeOf(SF.makeBody(SF.orderMeasures(S.M, S.mode)));
    for (const d of [...SF.MEASURES, ...SF.TAPE]) {
      const own = SF.TAPE.includes(d), l = document.createElement('label'), t = document.createElement('span'), i = document.createElement('input'); t.textContent = d.label; if (d.how) l.title = d.how;
      Object.assign(i, { type: 'number', min: d.min, max: d.max, step: d.step, inputMode: 'decimal' }); i.value = S.M[d.key] ?? ''; if (own) i.placeholder = (Math.round(now[d.key] * 2) / 2).toString();
      i.onchange = () => { const v = parseFloat(i.value); if (isFinite(v)) S.M[d.key] = Math.min(d.max, Math.max(d.min, v)); else if (own) delete S.M[d.key]; needBody = true; saveSettings(); uiMeasures(); wake(); };
      l.append(t, i); tp.appendChild(l); }
    rr(tp, () => { const w = 0.12; for (const d of SF.TAPE) S.M[d.key] = rnd(d, now[d.key], w); }, () => { for (const d of SF.MEASURES) S.M[d.key] = F0[d.key]; for (const d of SF.TAPE) if (F0[d.key] === undefined) delete S.M[d.key]; else S.M[d.key] = F0[d.key]; });
  };
  paintTape();
  const bp = $('bustP'); bp.innerHTML = '';
  rr(bp, () => { for (const d of SF.BUST) S.M[d.key] = rnd(d); }, () => { for (const d of SF.BUST) S.M[d.key] = F0[d.key] ?? d.def; });
  for (const d of SF.BUST) slider(bp, d, () => S.M[d.key] ?? d.def, v => { S.M[d.key] = v; needBody = true; });
  for (const d of SF.MEASURES) slider(m, d, () => S.M[d.key], v => { S.M[d.key] = v; needBody = true; });
  // Skin: the finishes, then the colour and the sliders. These act on the one shared material, so nothing is rebuilt.
  { const top = $('skinTop'), st = $('skinStyles'), P = $('skinP'); top.innerHTML = ''; st.innerHTML = ''; P.innerHTML = ''; applySkin();
    rr(top, () => { const base = SKINS[deal('skin', Object.keys(SKINS))]; S.skin.c = base.c; S.skin.metal = Math.random() < 0.35 ? 100 : 0; S.skin.gloss = S.skin.metal ? 55 + Math.round(Math.random() * 42) : Math.round(Math.random() * 80); S.skin.refl = S.skin.metal ? 90 + Math.round(Math.random() * 60) : Math.round(Math.random() * 90); S.skin.lacquer = S.skin.metal || Math.random() < 0.5 ? 0 : Math.round(Math.random() * 100); },
      () => { S.skin = skinOf(S.skin.style); });
    for (const [id, k] of Object.entries(SKINS)) { const bt = document.createElement('button'); bt.textContent = k.name; bt.className = S.skin.style === id ? 'on' : ''; bt.onclick = () => { S.skin = skinOf(id); saveSettings(); uiMeasures(); }; st.appendChild(bt); }
    const row = document.createElement('div'); row.className = 'row'; row.style.marginTop = '8px'; const sp = document.createElement('span'); sp.textContent = 'Colour'; const inp = document.createElement('input'); inp.type = 'color'; inp.value = S.skin.c; inp.oninput = () => { S.skin.c = inp.value; applySkin(); saveSettings(); }; row.append(sp, inp); P.appendChild(row);
    for (const d of SKIN_SLIDERS) slider(P, d, () => S.skin[d.key], v => { S.skin[d.key] = v; applySkin(); saveSettings(); });
  }
  // Hair: a row of styles, then the colours, how the two are used, and the sliders. Hairless shows none of them.
  const hs0 = $('hairStyles'), hrP = $('hairP'); hs0.innerHTML = ''; hrP.innerHTML = ''; $('hairTop').innerHTML = '';
  for (const [id, st] of Object.entries(SF.HAIR_STYLES)) { const bt = document.createElement('button'); bt.textContent = st.name; bt.className = S.hair.style === id ? 'on' : ''; bt.onclick = () => { S.hair = hairOf(id); needBody = true; saveSettings(); uiMeasures(); }; hs0.appendChild(bt); }
  // Randomize draws a style to wear if the figure is hairless, then colours, their use, and the sliders; Reset goes back to the chosen style as it comes.
  const HAIR_COLOURS = ['#17130f', '#2b1d14', '#4b2a17', '#6f4124', '#8a6746', '#b08a55', '#d9bf8a', '#ead6a8', '#a3401f', '#c9c5bf', '#f0668a', '#3f6fb0'];
  rr($('hairTop'), () => {
    if (S.hair.style === 'none') S.hair = hairOf(deal('hair', Object.keys(SF.HAIR_STYLES).filter(id => id !== 'none')));
    S.hair.c1 = deal('hairC1', HAIR_COLOURS); S.hair.c2 = deal('hairC2', HAIR_COLOURS); S.hair.mix = deal('hairMix', Object.keys(SF.HAIR_MIX));
    for (const d of SF.HAIR) S.hair[d.key] = rnd(d);
  }, () => { S.hair = hairOf(S.hair.style); });
  if (S.hair.style !== 'none') {
    const row = document.createElement('div'); row.className = 'row'; row.style.marginTop = '8px';
    for (const [k, label] of [['c1', 'Colour'], ['c2', 'Second colour']]) { const sp = document.createElement('span'); sp.textContent = label; if (k === 'c2') sp.style.marginLeft = '10px'; const inp = document.createElement('input'); inp.type = 'color'; inp.value = S.hair[k]; inp.oninput = () => { S.hair[k] = inp.value; needBody = true; saveSettings(); }; row.append(sp, inp); }
    hrP.appendChild(row);
    /* how the hair is worn */
    { const cw = document.createElement('div'); cw.className = 'seg'; cw.style.marginTop = '8px'; for (const [id, label] of Object.entries(SF.HAIR_CUTS)) { const bt = document.createElement('button'); bt.textContent = label; bt.className = (S.hair.cut || 'loose') === id ? 'on' : ''; bt.onclick = () => { S.hair.cut = id; needBody = true; saveSettings(); uiMeasures(); }; cw.appendChild(bt); } hrP.appendChild(cw); }
    const mx = document.createElement('div'); mx.className = 'seg'; mx.style.marginTop = '8px';
    for (const [id, label] of Object.entries(SF.HAIR_MIX)) { const bt = document.createElement('button'); bt.textContent = label; bt.className = S.hair.mix === id ? 'on' : ''; bt.onclick = () => { S.hair.mix = id; needBody = true; saveSettings(); uiMeasures(); }; mx.appendChild(bt); }
    hrP.appendChild(mx);
    for (const d of SF.HAIR) slider(hrP, d, () => S.hair[d.key], v => { S.hair[d.key] = v; needBody = true; saveSettings(); });
  }
  const hp = $('headP'); hp.innerHTML = '';   // random heads stay near the sculpt: a draw from the whole of every range is a caricature
  rr(hp, () => { for (const d of SF.HEAD) S.M[d.key] = rnd(d, F0[d.key] ?? d.def, 0.22); }, () => { for (const d of SF.HEAD) S.M[d.key] = F0[d.key] ?? d.def; });
  for (const d of SF.HEAD) slider(hp, d, () => S.M[d.key] ?? d.def, v => { S.M[d.key] = v; needBody = true; });
}
// A garment picked from a list: drafted at once, in steps, with the progress box if it takes long (see busy, rebuildAsync).
const PICK_STEPS = { garment: [10, 'Drafting the garment'], tiles: [60, 'Weaving the fabrics'], figure: [70, 'Building the figure'], pieces: [80, 'Cutting the pieces'] };
const pickGarment = id => busy(async step => { setGarment(id); await rebuildAsync(step, PICK_STEPS); await step(92, 'Drawing'); wake(); tick(0); render(); }, true);
function setGarment(id) {
  lookSync(); S.garment = id; const G = SF.GARMENTS[id]; S.fit = SF.defaultFit(id); S.over = {}; S.labLook = null; S.sel = null; S.op = 0; S.opT = 0; S.playing = false;
  S.fabric = { cloth: G.cloth, print: G.print, colour: G.colour }; S.thread = G.thread; needGarment = true; needBody = true;   // the figure too: some garments come with something worn on the head
  S.look = S.look ? SF.lookPut(S.look, liveRecord()) : null; needLook = true;   /* the look: put on in its slot, chosen (the start makes the first look, startLook) */
  paintCats(); paintLab();
}
// The garment's fit and cloths as they were left (by Randomize or on Customize), kept in local storage with the other
// settings, put back after a reload: each value only if it is still a valid one, so an old or damaged entry leaves the
// garment as designed. With it comes the Lab's note of what Randomize changed.
function restoreLook(L) {
  const r = SF.recordValid(L, MERGED); if (!r || r.garment !== S.garment) return;   // each value only if it is still a valid one (shared-09e-look.js)
  S.fit = r.fit; S.fabric = r.fabric; S.over = r.over; S.thread = r.thread;
  if (r.lab) { S.labLook = r.lab; paintLab(); }
}
// Cloth → Categories: the garments by what they are and by what they are made of, all of it text. A group's garments are listed when it
// is first opened. The groups the chosen garment is in are marked.
let catIds = null;   // the garments of the group last picked from, which the arrow keys step through
function paintCats() { for (const d of $('cats').querySelectorAll('details')) { d.classList.toggle('has', d._ids.includes(S.garment)); for (const b of d.querySelectorAll('button')) b.className = b.dataset.g === S.garment ? 'on' : ''; } }
function setCat(on) { S.cat = on; document.body.dataset.cat = on ? '1' : '0'; for (const b of $('subtC').children) if (S.stage === 4 && +b.dataset.s === 4) b.className = !!b.dataset.cat === on ? 'on' : ''; pageTitle(); }
// The tab's title names the page and its subpage, as the buttons that are lit: "Cloth → Lab". A still render keeps its own.
const HOME_TITLE = document.title;   // as index.html has it, for search engines and bookmarks
function pageTitle() {
  if (STILL) return;
  if (S.home) { document.title = HOME_TITLE; return; }
  const name = el => el && el.lastChild.textContent.trim(), step = name($('steps').querySelector('.on')), sub = name([...$('subt').children, ...$('subtC').children].find(b => b.className === 'on'));
  if (step) document.title = `${step}${sub && sub !== step ? ` → ${sub}` : ''}`;
}
// Cloth → Lab: the garment's name and what Randomize changed. With All lit over the view and more than one garment worn: each garment of the look, from the inside out.
function paintLab() {
  const el = $('labNote'); el.innerHTML = ''; if (!SF.GARMENTS[S.garment]) return;
  const worn = S.look ? SF.lookWorn(S.look) : [], all = lookAll() && worn.length > 1;
  for (const [id, L] of all ? worn.map(([s, r]) => s === S.look.chosen ? [S.garment, S.labLook] : [r.garment, r.lab]) : [[S.garment, S.labLook]]) labNote(el, id, L);
}
// One garment's name and, if it came out of Randomize, what is different from its design
function labNote(el, id, L) {
  const h = document.createElement('b'); h.textContent = SF.GARMENTS[id].name; el.append(h); if (!L) return;
  const p = document.createElement('p'), n = L.changes.length; p.textContent = `${n ? n + (n === 1 ? ' change' : ' changes') + ' from its design' : 'As designed'}, ${L.fabrics} ${L.fabrics === 1 ? 'fabric' : 'fabrics'}.`; el.append(p);
  if (n) { const ul = document.createElement('ul'); const lines = new Map(); for (const c of L.changes) { const t = c.kind === 'piece' ? `${c.name}: another fabric` : c.kind === 'fit' ? c.name : c.name[0].toUpperCase() + c.name.slice(1) + (c.to ? ': ' + c.to : ''); lines.set(t, (lines.get(t) || 0) + 1); } for (const [t, k] of lines) { const li = document.createElement('li'); li.textContent = k > 1 ? `${t} (×${k})` : t; ul.append(li); } el.append(ul); }
}
function uiCats() {
  for (const sec of SF.categories()) { const h = document.createElement('h2'); h.textContent = sec.name; $('cats').appendChild(h);
    for (const g of sec.groups) { const d = document.createElement('details'), s = document.createElement('summary'), a = document.createElement('span'), n = document.createElement('span'); a.textContent = g.name; n.textContent = g.ids.length; s.append(a, n); d.append(s); d._ids = g.ids;
      d.ontoggle = () => { if (!d.open || d.children.length > 1) return; const box = document.createElement('div'); box.className = 'seg'; for (const id of g.ids) { const b = document.createElement('button'); b.textContent = SF.GARMENTS[id].name; b.dataset.g = id; b.onclick = () => { catIds = g.ids; pickGarment(id); }; box.appendChild(b); } d.append(box); paintCats(); };
      $('cats').appendChild(d); } }
  paintCats();
}
function uiGarment() {
  paintLook();   // the slot bar (ui-07d-look.js)
  const G = garment.G, fit = $('fit'); fit.innerHTML = ''; $('fitTitle').textContent = 'Fit: ' + G.name;
  // Randomize and Reset for the fit: every slider anywhere in its range, every either-or option at random
  { const r = document.createElement('div'); r.className = 'row'; r.style.marginTop = '4px';
    const btn = (name, tip, fn) => { const b = document.createElement('button'); b.textContent = name; b.title = tip; b.onclick = () => { fn(); S.op = 0; S.opT = 0; needGarment = true; uiGarment(); }; r.appendChild(b); };
    btn('Randomize', 'Random values for this garment\u2019s fit', () => { for (const d of G.fit) S.fit[d.key] = d.choices ? Math.floor(Math.random() * d.choices.length) : +(Math.round((d.min + Math.random() * (d.max - d.min)) / d.step) * d.step).toFixed(3); });
    btn('Reset', 'Back to this garment\u2019s usual fit', () => { S.fit = SF.defaultFit(S.garment); });
    fit.appendChild(r); }
  for (const d of G.fit) {
    if (!d.choices) { slider(fit, d, () => S.fit[d.key] ?? d.def, v => { S.fit[d.key] = v; needGarment = true; }); continue; }
    // an either-or option: a row of buttons instead of a slider
    const row = document.createElement('div'); row.className = 'row'; row.innerHTML = `<span>${d.label}</span>`;
    d.choices.forEach((name, i) => { const b = document.createElement('button'); b.textContent = name; b.className = (S.fit[d.key] ?? d.def) === i ? 'on' : ''; b.onclick = () => { S.fit[d.key] = i; S.op = 0; S.opT = 0; needGarment = true; for (const c of row.querySelectorAll('button')) c.className = c === b ? 'on' : ''; }; row.appendChild(b); });
    fit.appendChild(row);
  }
  $('marker').innerHTML = `Cloth 150 cm wide · marker length <b>${Math.round(marker.length)} cm</b> · ${garment.pieces.filter(p => p.spec.kind !== 'zip').length} pieces · cloth used by the pieces <b>${Math.round(marker.efficiency * 100)} %</b>`;
  const ul = $('pieceList'); ul.innerHTML = '';
  for (const p of garment.pieces) if (p.spec.kind !== 'zip') { const li = document.createElement('li'); li.className = S.sel === p.id ? 'on' : ''; li.innerHTML = `<span>${p.name}</span><span>${Math.round(p.w)} × ${Math.round(p.h)} cm</span>`; li.onclick = () => select(S.sel === p.id ? null : p.id); ul.appendChild(li); }
  const ol = $('ops'); ol.innerHTML = '';
  garment.ops.forEach((op, i) => { const li = document.createElement('li'), M = op.machine && SF.MACHINES[op.machine]; li.innerHTML = `<span class="num">${op.n}</span><span>${op.name}</span><span class="mc"><b>${M ? M.name : op.hand || op.seam === 'button' && (op.bring || []).length && op.bring.every(id => !(garment.trims || []).some(t => t.id === id)) ? 'By hand' : 'Button press'}</b>${M ? ' · ' + M.stitch : ''}</span>`; li.onclick = () => { setOp(i, 0); S.playing = true; uiPlay(); }; ol.appendChild(li); });
  const kinds = [...new Set(garment.ops.map(o => o.machine && SF.MACHINES[o.machine].name).filter(Boolean))];
  const nP = garment.pieces.filter(p => p.spec.kind !== 'zip').length, nO = garment.ops.length, nK = kinds.length;
  $('summary').innerHTML = `<b>${G.name}</b>: ${nP} cut ${nP === 1 ? 'piece' : 'pieces'}, ${nO} ${nO === 1 ? 'operation' : 'operations'} ${nK ? `on ${nK} ${nK === 1 ? 'kind' : 'kinds'} of machine (${kinds.join(', ').toLowerCase()})` : 'worked by hand, on no machine'}.`;
  uiFabric(); uiOps();
}
function uiOps() {
  [...$('ops').children].forEach((li, i) => { li.className = (i === S.op ? 'on ' : '') + (i < S.op || (i === S.op && S.opT >= 1) ? 'done' : ''); });
  const li = $('ops').children[S.op]; if (li && S.stage === 6 && li.scrollIntoView && !STILL) li.scrollIntoView({ block: 'nearest' });
}
function uiPlay() { $('play').textContent = S.playing ? '❚❚ Pause' : '▶ Play'; }
const swatch = {};
function uiFabric() {
  const G = SF.GARMENTS[S.garment], f = S.sel ? fabOf(S.sel) : S.fabric, sel = $('cloth'), gn = G.name.toLowerCase(), agn = /s$/.test(gn) ? gn : 'a ' + gn;
  $('target').innerHTML = S.sel ? `Applies to <b>${garment.byId[S.sel].name}</b> only.` : 'Applies to the whole garment. Click a piece on the table to change only that piece.';
  $('allBtn').disabled = !S.sel && !Object.keys(S.over).length; $('allBtn').textContent = S.sel ? 'Back to whole garment' : 'Clear per-piece fabrics';
  sel.innerHTML = '';
  const grp = (label, ids) => { const g = document.createElement('optgroup'); g.label = label; for (const id of ids) { const o = document.createElement('option'); o.value = id; o.textContent = SF.CLOTHS[id].name; o.selected = id === f.cloth; g.appendChild(o); } sel.appendChild(g); };
  grp(`Usual for ${agn}`, G.usual); grp('Unusual for this garment', Object.keys(SF.CLOTHS).filter(id => !G.usual.includes(id)));
  const C = SF.CLOTHS[f.cloth];
  $('clothNote').textContent = `${C.kind === 'knit' ? 'Knit' : 'Woven'}, about ${C.weight} g/m², ${C.stretch ? 'stretches ' + C.stretch + ' %' : 'no stretch'}. ${C.note}`;
  const pr = $('prints');
  if (!pr.children.length) for (const [id, P] of Object.entries(SF.PRINTS)) { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 72; b.append(c, P.name); b.dataset.p = id; b.onclick = () => setFab({ print: id, ...(P.ground ? { colour: P.ground } : {}) }); pr.appendChild(b); swatch[id] = c; }
  for (const b of pr.children) b.className = b.dataset.p === f.print ? 'on' : '';
  drawSwatches();
  $('colour').value = f.colour; $('thread').value = S.thread;
  // suitability note
  const n = $('note'); let msg = '';
  const all = [S.fabric, ...Object.values(S.over)], swim = G.stretch[0] < 1;
  if (swim) { const bad = all.find(x => SF.CLOTHS[x.cloth].stretch < 40); if (bad) msg = `${SF.CLOTHS[bad.cloth].name} does not stretch enough. ${/s$/.test(gn) ? 'These ' + gn + ' are' : 'This ' + gn + ' is'} cut ${Math.round((1 - G.stretch[0]) * 100)} % narrower than the body and relies on the cloth stretching to fit; a factory would not cut it from this.`; }
  else { const knit = all.find(x => SF.CLOTHS[x.cloth].kind === 'knit'); const odd = all.find(x => !G.usual.includes(x.cloth));
    if (knit) msg = `${SF.CLOTHS[knit.cloth].name} is a stretch knit. Factories sew knits with overlock and coverstitch machines, because the plain lockstitch seams used for ${/s$/.test(gn) ? 'these ' + gn : 'this ' + gn} would snap when the cloth stretches.`;
    else if (odd) msg = `${SF.CLOTHS[odd.cloth].name} is an unusual choice for ${agn}, but it can be sewn with the same machines.`; }
  n.style.display = msg ? 'block' : 'none'; n.textContent = msg;
}
// The print swatches on Customize, each the print in the chosen cloth and colour. Drawing all of them takes most of a second (more
// the first time, when a few prints build what they are made from), so they are drawn only while Customize is shown, a few at a
// time with the page let go between, the chosen print first. A swatch already drawn for this cloth and colour is left as it is.
let swatchJob = 0;
function drawSwatches() {
  const f = S.sel ? fabOf(S.sel) : S.fabric, key = b => f.cloth + '|' + (SF.PRINTS[b.dataset.p].ground || f.colour), job = ++swatchJob;
  const todo = [...$('prints').children].filter(b => b.dataset.k !== key(b)).sort((a, b) => (b.dataset.p === f.print) - (a.dataset.p === f.print));
  const draw = b => { b.dataset.k = key(b); swatch[b.dataset.p].getContext('2d').putImageData(new ImageData(SF.fabricTile(f.cloth, b.dataset.p, SF.PRINTS[b.dataset.p].ground || f.colour, 72), 72, 72), 0, 0); };
  if (STILL) { todo.forEach(draw); return; }   // a picture has them all at once
  const run = () => { if (job !== swatchJob || S.stage !== 5) return; const t = performance.now(); while (todo.length && performance.now() - t < 12) draw(todo.shift()); if (todo.length) setTimeout(run, 0); };
  run();
}
function setFab(patch) {
  if (S.sel) S.over[S.sel] = { ...fabOf(S.sel), ...patch }; else { S.fabric = { ...S.fabric, ...patch }; S.over = {}; }
  retexture();
}
function select(id) {
  S.sel = id;
  for (const o of objs) if (o.mesh.material.emissive) { o.mesh.material.emissive.set(o.p.id === id ? '#5a3c00' : selfGlow(o)); }
  [...$('pieceList').children].forEach(li => (li.className = id && li.firstChild.textContent === garment.byId[id].name ? 'on' : ''));
  uiFabric();
}
// The camera is kept when switching tabs. Tabs fall into three views: the figure (Model, Pose, Accessories, Lab, Finished),
// the cutting table (Customize) and the sewing line (Sew). Within a view the camera is left alone; each view
// remembers where it was left and comes back to it. The preview beside the table is the figure's view, so
// it opens as the figure was left. The table view is forgotten when the garment changes, since its
// pieces are then laid out differently, and the sewing line always turns to face the seam being sewn.
const camMem = {}, viewOf = s => s === 5 ? 'table' : s === 6 ? 'sew' : 'figure';
const previewAsp = () => camMem.figure && camMem.figure.asp || Math.max(0.55, pcam.aspect) / 0.55 * 0.78;   // the preview on Customize shows the figure from as far off as the main view did
function setStage(s, now, home = false) {   /* home: Home, which shows the Studio's scene (s = 9) with its own panel */
  const prev = S.stage;
  if (!now && garment && !tween) camMem[viewOf(prev)] = { pos: camera.position.toArray(), target: controls.target.toArray(), g: S.garment, asp: camera.aspect };   // asp: the shape of the window it was seen in (figureView)
  if (prev === 5 && s !== 5 && !now && garment) camMem.figure = { pos: pcam.position.toArray(), target: pcontrols.target.toArray(), asp: previewAsp() };   // the preview is the figure's view: turned on Customize, it stays turned
  S.stage = s; S.home = home; document.body.dataset.stage = home ? 'home' : s;
  $('homeBtn').className = home ? 'on' : '';
  for (const b of $('steps').children) b.className = !home && +b.dataset.s === s || ((s === 6 || s === 8 || s === 10) && +b.dataset.s === 7) || (s === 5 && +b.dataset.s === 4) ? 'on' : '';   // Sew is a subtab of Finished, Customize of Cloth
  for (const b of [...$('subt').children, ...$('subtC').children]) b.className = +b.dataset.s === s && (s !== 4 || !!b.dataset.cat === !!S.cat) ? 'on' : '';
  pageTitle();
  $('hint').textContent = s === 2 && !home ? 'Drag a handle, an arm, a leg or the head to pose it · drag elsewhere to orbit · scroll to zoom · right-drag to pan · F fullscreen' : 'Drag to orbit · scroll to zoom · right-drag to pan · F fullscreen';
  if (s !== 5 && S.sel) select(null);
  if (s === 5) drawSwatches();   // drawn only while they can be seen
  if (s === 6) { S.playing = !STILL && !Q.has('op'); uiPlay(); }
  tapes.visible = s === 1; tableG.visible = s === 5; cloth.visible = s > 1 || S.dress; figure.visible = blob.visible = s !== 5;
  for (const o of objs) if (o.decor) o.decor.visible = s === 5 || (s === 1 && !S.dress);
  relayLook(); paintLook();
  resize(); targets();
  if (garment) {
    const v = viewOf(s), m = camMem[v];
    if (now || v !== viewOf(prev)) flyTo(v === 'sew' ? camForOp(S.op) : m && (v !== 'table' || m.g === S.garment) ? m : camFor(s), now);
    if (s === 5 && prev !== 5 || s === 5 && now) { const p = camMem.figure || camFor(4, previewAsp()); pcam.position.set(...p.pos); pcontrols.target.set(...p.target); pcontrols.update(); }
    syncMachine(); uiOps();
  }
  if (s !== 7 && s !== 9 && s >= 5) turnG.rotation.y = 0;
  if (s === 8) showDoc();
  if (s === 10) showPicture();
}
function setOp(i, t) { S.op = clamp(i, 0, garment.ops.length - 1); S.opT = t; S.wait = 0; targets(); syncMachine(); uiOps(); if (S.stage === 6) flyTo(camForOp(S.op)); }

// Each lights its controls from the state again, after it was changed from outside them (a saved mannequin opened). What
// uiMeasures and uiGarment make anew every time is not in the list.
const repaints = [], repaintUI = () => { for (const f of repaints) f(); uiMeasures(); };
function initUI() {
  // shoes: worn on the full figure at every stage; there is nothing to cut or sew
  const paintShoes = () => { for (const c of $('shoes').querySelectorAll('button')) c.className = c.dataset.shoe === S.shoe ? 'on' : ''; };
  for (const [id, sh] of Object.entries(SHOES)) { const b = document.createElement('button'); b.textContent = sh.name; b.dataset.shoe = id; b.onclick = () => { S.shoe = id; needBody = true; paintShoes(); uiMeasures(); }; $('shoes').appendChild(b); }
  if (!SHOES[S.shoe]) S.shoe = 'none'; paintShoes(); repaints.push(paintShoes);
  // Randomize: another shoe from the list, never the one already worn, and none again until all have been; the shoe itself is not changed
  $('rndShoe').onclick = () => { const b = $('shoes').querySelector(`[data-shoe="${deal('shoe', Object.keys(SHOES), id => id !== S.shoe)}"]`); if (b) b.click(); };   /* not scrolled to: the button stays where it is, to be pressed again */
  // headwear: hats and face covers, worn like the shoes at every stage
  const paintHats = () => { for (const c of $('hats').querySelectorAll('button')) c.className = c.dataset.hat === S.hat ? 'on' : ''; };
  for (const [id, h] of Object.entries(HEADWEAR)) { const b = document.createElement('button'); b.textContent = h.name; b.dataset.hat = id; b.onclick = () => { S.hat = id; needBody = true; paintHats(); uiMeasures(); }; $('hats').appendChild(b); }
  if (!HEADWEAR[S.hat]) S.hat = 'none'; paintHats(); repaints.push(paintHats);
  $('rndHat').onclick = () => { const b = $('hats').querySelector(`[data-hat="${deal('hat', Object.keys(HEADWEAR), id => id !== S.hat)}"]`); if (b) b.click(); };
  // glasses, worn with or without a hat
  const paintGlasses = () => { for (const c of $('glasses').querySelectorAll('button')) c.className = c.dataset.gl === S.glasses ? 'on' : ''; };
  for (const [id, g] of Object.entries(GLASSES)) { const b = document.createElement('button'); b.textContent = g.name; b.dataset.gl = id; b.onclick = () => { S.glasses = id; needBody = true; paintGlasses(); uiMeasures(); }; $('glasses').appendChild(b); }
  if (!GLASSES[S.glasses]) S.glasses = 'none'; paintGlasses(); repaints.push(paintGlasses);
  $('rndGlasses').onclick = () => { const b = $('glasses').querySelector(`[data-gl="${deal('glasses', Object.keys(GLASSES), id => id !== S.glasses)}"]`); if (b) b.click(); };
  // which wrist a bracelet is on: left, right or both
  { const box = $('bracelet-on'), paint = () => { for (const c of box.querySelectorAll('button')) c.className = c.dataset.on === S.braceletOn ? 'on' : ''; };
    if (!BRACELET_ON[S.braceletOn]) S.braceletOn = 'left';
    for (const [k, nm] of Object.entries(BRACELET_ON)) { const bt = document.createElement('button'); bt.textContent = nm; bt.dataset.on = k; bt.onclick = () => { S.braceletOn = k; needBody = true; paint(); saveSettings(); }; box.appendChild(bt); }
    paint(); repaints.push(paint); }
  // The face: eyes, eyebrows, eyeshadow, eyeliner and lipstick. Each is a row of looks with a Randomize button, and a colour
  // that starts as the look's own and is put back when another look is chosen. The colour is only a setting of the look's
  // material, so changing it rebuilds nothing.
  const nailRandom = {};   // the nails' and the toenails' own Randomize, for the shape and the length (below)
  for (const [key, ck, T, apply] of [['eyes', 'eyeC', EYES, eyeApply], ['brows', 'browC', EYEBROWS, browApply], ['shadow', 'shadowC', EYESHADOWS, () => eyeMakeupApply()], ['liner', 'linerC', EYELINERS, () => eyeMakeupApply()], ['lips', 'lipC', LIPSTICKS, () => lipShade(S.lips, S.lipC)], ['nails', 'nailC', NAILS, nailApply], ['toeNails', 'toeNailC', TOENAILS, toeNailApply], ['cheeks', 'cheekC', CHEEKS, faceApply], ['details', 'detailC', FACE_DETAILS, faceApply], ['beard', 'beardC', BEARDS, faceApply], ['earrings', 'earringC', EARRINGS, jewelApply], ['piercings', 'piercingC', PIERCINGS, jewelApply], ['necklace', 'necklaceC', NECKLACES, jewelApply], ['navel', 'navelC', NAVELS, jewelApply], ['gloves', 'gloveC', GLOVES, gloveApply], ['scarf', 'scarfC', SCARVES, scarfApply], ['belt', 'beltC', BELTS, () => { if ((BELTS[S.belt] || {}).multi) needBody = true; else beltApply(); }], ['socks', 'sockC', SOCKS, socksApply], ['bracelet', 'braceletC', BRACELETS, () => { if ((BRACELETS[S.bracelet] || {}).multi) needBody = true; else jewelApply(); }]]) {
    const box = $('lk-' + key), inp = $('lk-' + key + '-c'), own = it => it && (it.c || it.iris);
    const paint = () => { for (const c of box.querySelectorAll('button')) c.className = c.dataset.lk === S[key] ? 'on' : ''; const it = T[S[key]]; $('lk-' + key + '-row').style.display = own(it) ? '' : 'none'; if (own(it)) inp.value = S[ck] || own(it); const more = { nails: 'nail-more', toeNails: 'toenail-more' }[key]; if (more) $(more).style.display = S[key] === 'none' ? 'none' : ''; };
    for (const [id, it] of Object.entries(T)) { const b = document.createElement('button'); b.textContent = it.name; b.dataset.lk = id; b.onclick = () => { S[key] = id; S[ck] = ''; needBody = true; paint(); uiMeasures(); }; box.appendChild(b); }
    if (!T[S[key]]) S[key] = 'none'; paint(); repaints.push(paint);
    inp.oninput = e => { S[ck] = e.target.value; apply(); wake(400); saveSettings(); };
    $('lk-' + key + '-rnd').onclick = () => { const b = box.querySelector(`[data-lk="${deal(key, Object.keys(T), id => id !== S[key] && (!nailRandom[key] || id !== 'none'))}"]`); if (b) b.click(); if (nailRandom[key]) nailRandom[key](); };
  }
  // The nails' shape and length, under their polish, for the fingers and for the toes: changing either rebuilds the nails (the
  // figure, which takes no longer). Randomize picks the shape and the length too: mostly short, sometimes long.
  for (const [key, shK, lenK, LEN, id, label, rnd] of [['nails', 'nailShape', 'nailLen', NAIL_LEN, 'nail', 'Length past the fingertip', () => Math.random() < 0.7 ? 1 + Math.random() * 7 : 8 + Math.random() * 14],
    ['toeNails', 'toeNailShape', 'toeNailLen', TOENAIL_LEN, 'toenail', 'Length past the toe, big toe', () => Math.random() < 0.7 ? Math.random() * 3 : 3 + Math.random() * 6]]) {
    if (!NAIL_SHAPES[S[shK]]) S[shK] = key === 'nails' ? 'oval' : 'square';
    if (!(S[lenK] >= LEN.min && S[lenK] <= LEN.max)) S[lenK] = LEN.def;
    const paintShape = () => { for (const c of $(id + '-shape').querySelectorAll('button')) c.className = c.dataset.ns === S[shK] ? 'on' : ''; };
    for (const [ns, sh] of Object.entries(NAIL_SHAPES)) { const b = document.createElement('button'); b.textContent = sh.name; b.dataset.ns = ns; b.onclick = () => { S[shK] = ns; needBody = true; paintShape(); saveSettings(); }; $(id + '-shape').appendChild(b); }
    paintShape();
    const lenIn = slider($(id + '-len'), { label, ...LEN, step: 1, unit: 'mm' }, () => S[lenK], v => { S[lenK] = v; needBody = true; saveSettings(); });
    repaints.push(() => { paintShape(); lenIn.value = S[lenK]; lenIn.parentNode.querySelector('.val').textContent = lenIn.value + ' mm'; });
    nailRandom[key] = () => { S[shK] = deal(shK, Object.keys(NAIL_SHAPES), ns => ns !== S[shK]); S[lenK] = Math.round(rnd()); lenIn.value = S[lenK]; lenIn.dispatchEvent(new Event('input')); paintShape(); saveSettings(); };
  }
  // On the Accessories tab the left and right arrow keys step through the shoes, wrapping round at the ends.
  window.addEventListener('keydown', e => {
    if (S.stage !== 3 || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    const ids = Object.keys(SHOES), i = ids.indexOf(S.shoe), b = $('shoes').querySelector(`[data-shoe="${ids[(i + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length]}"]`);
    e.preventDefault(); if (b) { b.click(); b.scrollIntoView({ block: 'nearest' }); }
  });
  uiCats(); if (Q.get('tab') === 'categories') setCat(true);
  for (const b of [...$('steps').children, ...$('subt').children, ...$('subtC').children]) b.onclick = () => { if (b.parentNode === $('subtC') && +b.dataset.s === 4) setCat(!!b.dataset.cat); setStage(+b.dataset.s); };
  $('homeBtn').onclick = () => setStage(9, false, true); $('homeStart').onclick = () => setStage(9);
  $('exHtml').onclick = () => saveText(`sew-fantasy-${S.garment}.html`, docFile(false), 'text/html');
  $('exMd').onclick = () => saveText(`sew-fantasy-${S.garment}.md`, docMD(docModel()), 'text/markdown');
  $('patPdf').onclick = savePatternPDF;
  $('patDxf').onclick = savePatternDXF;
  $('exJson').onclick = () => saveText(`sew-fantasy-${S.garment}.json`, docJSON(docModel()), 'application/json');
  $('exPrint').onclick = () => { const w = window.open(URL.createObjectURL(new Blob([docFile(true)], { type: 'text/html' })), '_blank'); if (!w) saveText(`sew-fantasy-${S.garment}.html`, docFile(false), 'text/html'); };
  // On Cloth → Categories the left and right arrow keys step through the group the garment was picked from, wrapping round at the ends.
  window.addEventListener('keydown', e => {
    if (S.stage !== 4 || !S.cat || !catIds || !catIds.includes(S.garment) || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    const i = catIds.indexOf(S.garment), id = catIds[(i + (e.key === 'ArrowRight' ? 1 : -1) + catIds.length) % catIds.length];
    e.preventDefault(); pickGarment(id);
    const b = $('cats').querySelector(`details[open] [data-g="${id}"]`); if (b) b.scrollIntoView({ block: 'nearest' });
  });
  // On Cloth → Lab the space bar is Randomize, whatever has the focus (a slider just moved, or the tab just clicked, which it would
  // otherwise press again: a button is pressed as the key comes up).
  const labSpace = e => S.stage === 4 && !S.cat && e.key === ' ' && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey;
  window.addEventListener('keydown', e => { if (labSpace(e)) { e.preventDefault(); if (!e.repeat) $('rndType').click(); } });
  window.addEventListener('keyup', e => { if (labSpace(e)) e.preventDefault(); });
  // F fills the screen with the view alone: no header, no panel. Esc (or F again) brings them back. The browser's own
  // fullscreen is asked for as well; where it is refused, the view still takes the whole window.
  const wasBare = document.body.classList.contains('bare'); let full = false;
  const setFull = on => { if (on === full) return; full = on; document.body.classList.toggle('bare', on || wasBare);
    try { if (on && !document.fullscreenElement) { const p = document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => {}); } else if (!on && document.fullscreenElement) document.exitFullscreen(); } catch (e) { /* the window is filled all the same */ }
    resize(); requestAnimationFrame(resize); };
  window.addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); setFull(!full); } else if (e.key === 'Escape' && full) { e.preventDefault(); setFull(false); }
  });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && full) setFull(false); else resize(); });   /* Esc in the browser's fullscreen never reaches the page as a key */
  // The number keys 1 to 6 go to the steps of the header, as numbered there. The key's place is what counts, so they work where the
  // digits need Shift (AZERTY), and on the number pad. Not while typing in a field; a slider just moved does not mind digits.
  window.addEventListener('keydown', e => {
    const n = /^(Digit|Numpad)([1-6])$/.exec(e.code || ''), t = e.target, typing = t.isContentEditable || /^(SELECT|TEXTAREA)$/.test(t.tagName || '') || t.tagName === 'INPUT' && !/^(range|checkbox|radio|button|color)$/.test(t.type);
    if (!n || e.altKey || e.ctrlKey || e.metaKey || e.repeat || typing) return;
    const b = $('steps').children[+n[2] - 1]; if (b) { e.preventDefault(); b.click(); }
  });
  // Customize: a random cloth, print and colour, the cloth and print dealt from their decks. About half the time the print is plain, so the cloth itself shows.
  const anyFab = not => { const print = Math.random() < 0.45 ? 'solid' : deal('print', Object.keys(SF.PRINTS).filter(p => p !== 'solid' && !SF.PRINTS[p].place)), c = new THREE.Color().setHSL(Math.random(), 0.35 + 0.5 * Math.random(), 0.3 + 0.4 * Math.random(), THREE.SRGBColorSpace);
    return { cloth: deal('cloth', Object.keys(SF.CLOTHS), id => id !== not), print, colour: SF.PRINTS[print].ground || '#' + c.getHexString(THREE.SRGBColorSpace) }; };
  // A fabric for every piece (zips keep their own look). alike: the left and the right piece of a pair share one.
  const eachPiece = (g, alike, fab) => { S.over = {}; const of = {}; for (const p of g.pieces) if (p.spec.kind !== 'zip') { const k = alike ? p.id.replace(/[LR](?=\d*$)/, '') : p.id; S.over[p.id] = of[k] = of[k] || fab(p); } };
  // Lab: another garment, never the one already chosen (SF.labLook). It starts as designed. The temperature T sets how far each change
  // goes: at 0 there are none; at 1 every fit slider lands anywhere in its range and every piece may get its own random fabric. In
  // between, each slider moves a share T of the way to a random value, each either-or option and each part of the fabric (cloth,
  // print, thread) is re-drawn with probability T, and the colour is mixed T of the way to a random one. The other three settings
  // are limits. The far right of the two counts is no limit.
  const LAB = [
    { key: 'temp', label: 'Temperature', min: 0, max: 1, step: 0.05, tip: 'How far each change goes, and how likely it is. 0: the garment as designed. 1: as different as it can be.', fmt: v => v.toFixed(2) },
    { key: 'changes', label: 'Mutations, at most', min: 0, max: LAB_MAX.changes, step: 1, tip: 'How many things may differ from the garment as designed: a fit setting, its cloth, print, colour or thread, or the fabric of one piece', fmt: v => v >= LAB_MAX.changes ? 'no limit' : String(v) },
    { key: 'fabrics', label: 'Fabrics, at most', min: 1, max: LAB_MAX.fabrics, step: 1, tip: 'How many different fabrics the garment may be made of. A garment that needs more by design is passed over.', fmt: v => v >= LAB_MAX.fabrics ? 'no limit' : String(v) },
    { key: 'misfit', label: 'Incompatible fabrics', min: 0, max: 1, step: 0.05, tip: 'How badly a cloth may suit the garment. 0: only its usual cloths. Further right come cloths of another weight or transparency, then ones that stretch too little or are the wrong kind for its seams. 1: any cloth.', fmt: v => v <= 0 ? 'none' : v >= 1 ? 'any cloth' : v.toFixed(2) },
  ];
  for (const d of LAB) { const l = document.createElement('label'); l.className = 'sl'; l.title = d.tip; l.innerHTML = `<span>${d.label}</span><span class="val"></span><input type="range" id="lab-${d.key}" min="${d.min}" max="${d.max}" step="${d.step}">`;
    const inp = l.querySelector('input'), val = l.querySelector('.val'); inp.value = S.lab[d.key]; val.textContent = d.fmt(S.lab[d.key]); inp.oninput = () => { S.lab[d.key] = +inp.value; val.textContent = d.fmt(S.lab[d.key]); saveSettings(); }; $('labP').append(l); }
  // Some garments take seconds to draft, and a look of several new fabrics needs a texture for each, so it is done in steps with
  // the progress box if it takes long (see busy).
  const RND_STEPS = { garment: [10, 'Drafting the garment'], tiles: [40, 'Weaving the fabrics'], figure: [50, 'Building the figure'], pieces: [60, 'Cutting the pieces'] };
  $('rndType').onclick = () => busy(async step => {
    const all = lookAll(), slot = S.look && S.look.chosen; await step(2, all ? 'Picking an outfit' : 'Picking a garment');
    const lim = k => S.lab[k] >= LAB_MAX[k] ? Infinity : S.lab[k], o = { temp: S.lab.temp, misfit: S.lab.misfit, fabrics: lim('fabrics'), changes: lim('changes'), plan: true };
    let plan;
    if (all) {   // a new outfit: every garment worn is changed for another (SF.labOutfit), the first one dealt chosen
      lookSync(); const O = SF.labOutfit([S.garment, ...SF.lookWorn(S.look).map(([, r]) => r.garment).filter(id => id !== S.garment)], body, o, Math.random, decks); if (!O.length) return;
      const rec = L => ({ garment: L.id, fit: L.fit, fabric: L.fabric, over: L.over, thread: L.thread, lab: { fabrics: L.fabrics, changes: L.changes } });
      let look = SF.lookOf(rec(O[0])); for (const L of O.slice(1)) look = SF.lookPut(look, rec(L));
      S.look = SF.lookChoose(look, SF.slotOf(O[0].id)); loadChosen(); plan = O[0].plan;
    } else {   // the garment of the lit slot, for another worn there
      const L = SF.labPick(S.garment, body, o, Math.random, slot ? decks['garment.' + slot] ||= [] : decks.garment ||= [], slot); if (!L) return;
      setGarment(L.id); S.fit = L.fit; S.fabric = L.fabric; S.over = L.over; S.thread = L.thread; S.labLook = { fabrics: L.fabrics, changes: L.changes }; paintLab(); plan = L.plan;
    }
    paintLook(); await rebuildAsync(step, RND_STEPS, plan);
    await step(92, 'Drawing'); wake(); tick(0); render();
  }, $('rndType'));
  // one fabric for the whole garment
  $('rndFab').onclick = () => { if (S.sel) select(null); setFab(anyFab(S.fabric.cloth)); };
  // a different fabric for every piece (zips keep their own look)
  for (const [id, alike] of [['rndEach', false], ['rndPair', true]]) $(id).onclick = () => busy(async step => { if (S.sel) select(null); eachPiece(garment, alike, anyFab); await step(10, 'Weaving the fabrics'); await makeTiles(fabricsOf(garment)); retexture(); }, $(id));
  $('cloth').onchange = e => setFab({ cloth: e.target.value });
  $('colour').oninput = e => setFab({ colour: e.target.value });
  const th = e => { S.thread = e.target.value; retexture(); }; $('thread').oninput = th;
  $('dress').checked = S.dress; $('dress').onchange = e => { S.dress = e.target.checked; needBody = true; if (S.stage === 1) setStage(1); };
  $('allBtn').onclick = () => { if (S.sel) select(null); else { S.over = {}; retexture(); } };
  $('play').onclick = () => { if (!S.playing && S.op === garment.ops.length - 1 && S.opT >= 1) setOp(0, 0); S.playing = !S.playing; uiPlay(); };
  $('prev').onclick = () => { S.playing = false; uiPlay(); setOp(S.opT > 0.05 ? S.op : S.op - 1, 0); };
  $('next').onclick = () => { S.playing = false; uiPlay(); if (S.opT < 1) { S.opT = 1; uiOps(); } else setOp(S.op + 1, 0); };
  $('restart').onclick = () => { setOp(0, 0); S.playing = true; uiPlay(); };
  $('lineSpeed').oninput = e => { S.lineSpeed = +e.target.value; $('lineSpeedV').textContent = S.lineSpeed.toFixed(2) + '×'; }; $('lineSpeedV').textContent = '1.00×';
  for (const id of ['mspeed', 'cutaway', 'see', 'below']) $(id).oninput = machineOpts;
  $('teach').oninput = () => { machineOpts(); syncMachine(); };
  $('phPrev').onclick = () => mv && mv.stepPhase(-1); $('phNext').onclick = () => mv && mv.stepPhase(1); $('phRun').onclick = () => mv && mv.setOptions({ paused: false });
  const paintXk = () => { $('xkBones').className = S.xrayKind === 'bones' ? 'on' : ''; $('xkRobot').className = S.xrayKind === 'robot' ? 'on' : ''; };
  for (const [id, kind] of [['xkBones', 'bones'], ['xkRobot', 'robot']]) $(id).onclick = () => { S.xrayKind = kind; S.xray = true; $('xray').checked = true; needBody = true; paintXk(); };
  paintXk();
  $('xray').checked = S.xray; $('xray').oninput = e => { S.xray = e.target.checked; };
  $('turn').oninput = e => (S.turn = e.target.checked);
  $('save').onclick = saveImage;
  $('saveT').onclick = saveCutout;
  // Studio backdrop: a row of backdrops, then its colours and its sliders in groups (paint, cloth, print, light, vignette),
  // and a button for another pattern of the same kind. The print's own colours and repeat show only when there is a print.
  const uiBackdrop = () => {
    const st = $('bdStyles'), P = $('bdP'); st.innerHTML = ''; P.innerHTML = ''; applyBackdrop();
    for (const [id, b] of Object.entries(BACKDROPS)) { const bt = document.createElement('button'); bt.textContent = b.name; bt.className = S.backdrop.style === id ? 'on' : ''; bt.onclick = () => { S.backdrop = backdropOf(id); saveSettings(); uiBackdrop(); }; st.appendChild(bt); }
    if (S.backdrop.style === 'none') return;
    const B = S.backdrop, set = () => { applyBackdrop(); saveSettings(); };
    const colours = (keys) => {   // each name stays with its swatch when the row wraps
      const row = document.createElement('div'); row.className = 'row bdCols';
      for (const [k, label] of keys) { const pair = document.createElement('label'); pair.textContent = label; const inp = document.createElement('input'); inp.type = 'color'; inp.value = B[k]; inp.oninput = () => { B[k] = inp.value; set(); }; pair.appendChild(inp); row.appendChild(pair); }
      P.appendChild(row);
    };
    colours([['a', 'Cloth'], ['b', 'Mottle'], ['g', 'Light']]);
    for (const grp of ['Paint', 'Cloth', 'Print', 'Light', 'Smoke', 'Vignette']) {
      const h = document.createElement('div'); h.className = 'bdHead'; h.textContent = grp; P.appendChild(h);
      if (grp === 'Print') {
        const seg = document.createElement('div'); seg.className = 'seg';
        for (const [id, name] of Object.entries(BD_PRINTS)) { const bt = document.createElement('button'); bt.textContent = name; bt.className = B.print === id ? 'on' : ''; bt.onclick = () => { B.print = id; set(); uiBackdrop(); }; seg.appendChild(bt); }
        P.appendChild(seg);
        if (B.print === 'none') continue;
        colours([['p', 'Print'], ['q', B.print === 'stripes' ? 'Stripe' : 'Flowers']]);
      }
      if (grp === 'Smoke') colours([['s', 'Smoke']]);
      for (const d of BD_SLIDERS) if (d.group === grp) slider(P, d, () => B[d.key], v => { B[d.key] = v; set(); });
    }
    const r2 = document.createElement('div'); r2.className = 'row'; r2.style.marginTop = '10px'; const nb = document.createElement('button'); nb.textContent = 'New pattern'; nb.title = 'Another mottling of the same kind'; nb.onclick = () => { S.backdrop.seed = 1 + Math.floor(Math.random() * 9999); applyBackdrop(); saveSettings(); }; r2.appendChild(nb); P.appendChild(r2);
  };
  uiBackdrop(); repaints.push(uiBackdrop);
  // Randomize: one of the list (dealt, so each comes before any comes again), then made its own: every colour turned round
  // the colour wheel by the same amount and made lighter or darker together, so they still go together; a grey one is
  // sometimes tinted; each slider moved up to a quarter of its range; sometimes a print or folds added; a new mottling.
  $('rndBd').onclick = () => {
    const ids = Object.keys(BACKDROPS).filter(id => id !== 'none'), B = backdropOf(deal('backdrop', ids, id => id !== S.backdrop.style)), r = Math.random;
    const dh = r(), dl = 0.75 + 0.55 * r(), tint = r() < 0.5 ? 0.08 + 0.25 * r() : 0, hsl = {};
    const turn = (hex, h0 = dh) => { const c = new THREE.Color(hex); c.getHSL(hsl, THREE.SRGBColorSpace); c.setHSL((hsl.h + h0) % 1, Math.max(hsl.s, tint), Math.min(0.94, Math.max(0.04, hsl.l * dl)), THREE.SRGBColorSpace); return '#' + c.getHexString(THREE.SRGBColorSpace); };
    for (const k of BD_COLOURS) B[k] = turn(B[k]);
    for (const d of BD_SLIDERS) B[d.key] = Math.min(d.max, Math.max(d.min, Math.round((B[d.key] + (2 * r() - 1) * 0.25 * (d.max - d.min)) / d.step) * d.step));
    if (B.print === 'none' && r() < 0.25) { const ps = Object.keys(BD_PRINTS).slice(1); B.print = ps[Math.floor(r() * ps.length)]; B.p = turn(B.a, 0); B.q = turn(B.a, 0.45); const c = new THREE.Color(B.p); c.multiplyScalar(0.55); B.p = '#' + c.getHexString(THREE.SRGBColorSpace); }
    if (!B.folds && r() < 0.2) B.folds = 40 + Math.round(60 * r());
    if (!BACKDROPS[B.style].smoke) B.smoke = r() < 0.12 ? 30 + Math.round(50 * r()) : 0;   // smoke only now and then on a backdrop that has none of its own
    B.seed = 1 + Math.floor(r() * 9999); S.backdrop = B; saveSettings(); uiBackdrop();
  };
  // On the Studio page the left and right arrow keys step through the backdrops, wrapping round at the ends.
  window.addEventListener('keydown', e => {
    if (S.stage !== 9 || S.home || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || '')) return;
    const ids = Object.keys(BACKDROPS), b = $('bdStyles').children[(ids.indexOf(S.backdrop.style) + (e.key === 'ArrowRight' ? 1 : -1) + ids.length) % ids.length];
    e.preventDefault(); if (b) { b.click(); b.scrollIntoView({ block: 'nearest' }); }
  });
  // click a piece on the table
  let down = null;
  canvas.addEventListener('pointerdown', e => (down = [e.clientX, e.clientY]));
  canvas.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5 || S.stage !== 5) return;
    const r = labels.getBoundingClientRect(), ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camera);
    const hit = ray.intersectObjects(objs.filter(o => o.p.spec.kind !== 'zip').map(o => o.mesh), false)[0];
    select(hit ? (S.sel === hit.object.userData.piece ? null : hit.object.userData.piece) : null);
  });
  uiMeasures();
}

