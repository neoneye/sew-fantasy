// -------- the look on the page: the garments worn at once (shared-09e-look.js), one of them chosen
// The chosen garment is the page's garment as before (S.garment, S.fit, S.fabric, S.over, S.thread, S.labLook, and
// `garment` as drafted); S.look keeps a record of every garment worn, and the chosen one's record is brought up to date
// from the page (lookSync) before anything reads it. The others are drawn by ui-06b-look.js.
S.look = null;
S.lookAll = true;   // All lit over the view: Randomize makes a new outfit (and the Lab notes every garment), rather than changing the garment of the lit slot
const liveRecord = () => ({ garment: S.garment, fit: { ...S.fit }, fabric: { ...S.fabric }, over: { ...S.over }, thread: S.thread, lab: S.labLook || null });
function lookSync() { if (S.look && S.garment) S.look.slots[S.look.chosen] = liveRecord(); }
// Make the garment in that slot the chosen one: its record becomes the page's garment, as a pick from the list would make
// it, but with its own fit and cloths.
function chooseSlot(slot) { lookSync(); S.look = SF.lookChoose(S.look, slot); loadChosen(); }
// The look's chosen record made the page's garment. Not after lookSync once the chosen slot has moved (takeOff): that
// would write the garment just taken off over the one now chosen.
function loadChosen() {
  const r = S.look.slots[S.look.chosen];
  S.garment = r.garment; S.fit = { ...r.fit }; S.fabric = { ...r.fabric }; S.over = { ...r.over }; S.thread = r.thread; S.labLook = r.lab;
  S.sel = null; S.op = 0; S.opT = 0; S.playing = false; needGarment = true; needBody = true; needLook = true;
  paintCats(); paintLab(); saveSettings();
}
function takeOff(slot) {
  lookSync(); const was = S.look.chosen; S.look = SF.lookOff(S.look, slot);
  if (S.look.chosen !== was) loadChosen(); else { needLook = true; needBody = true; saveSettings(); }
}
// At the start, once the garment named by the link or kept in storage is set up: the rest of the look. A link's
// &with=id,id names the others (each as designed), put on before the link's own garment, which wins any slot they share;
// without it, the look kept in storage, if it was worn with this very garment.
function startLook(saved) {
  const own = liveRecord(), with_ = (Q.get('with') || '').split(',').filter(id => SF.GARMENTS[MERGED[id] || id]).map(id => MERGED[id] || id);
  if (with_.length) { let L = SF.lookOf(SF.lookRecord(with_[0])); for (const id of with_.slice(1)) L = SF.lookPut(L, SF.lookRecord(id)); S.look = SF.lookPut(L, own); return; }
  const L = !STILL && SF.lookValid(saved, { merged: MERGED });
  if (L && L.slots[L.chosen].garment === S.garment) { L.slots[L.chosen] = own; S.look = L; } else S.look = SF.lookOf(own);
}
// The slot bar over the view: a button for each garment worn, from the inside out, the chosen one lit; a click makes it
// the chosen one (what is sewn on Sew and written up on Export), and its × takes it off (not the last one).
const SLOT_LABELS = { whole: 'All-in-one', bottom: 'Bottom', top: 'Top', over: 'Over' };
// All, first in the bar, where the whole look is shown (not on Customize, Sew or Export, which take one garment): lit, it
// stands for every garment worn, and the chosen one is not lit.
const allShown = () => ![5, 6, 8].includes(S.stage), lookAll = () => !!(S.look && S.lookAll && allShown());
let lookDocDue = false;   // on Export: the document to be made again once the newly chosen garment is drafted
function paintLook() {
  const bar = $('lookBar'); if (!bar) return;
  const worn = S.look ? SF.lookWorn(S.look) : []; bar.innerHTML = ''; bar.hidden = !worn.length || STILL;   /* not in a still picture of the page */
  const all = lookAll(), pressed = (b, on) => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); };
  if (allShown() && worn.length) { const item = document.createElement('span'), b = document.createElement('button'); item.className = 'lk'; b.className = 'lkPick lkAll'; b.textContent = 'All';
    b.title = 'Every garment worn: Randomize on Cloth \u2192 Lab makes a new outfit'; pressed(b, all);
    b.onclick = () => { if (S.lookAll) return; S.lookAll = true; paintLook(); }; item.appendChild(b); bar.appendChild(item); }
  const rt = $('rndType'); if (rt) rt.title = all || !S.look ? 'A new outfit at random, each garment changed (space bar)' : `Another ${SLOT_LABELS[S.look.chosen].toLowerCase()} garment at random, changed (space bar)`;
  for (const [slot, rec] of worn) {
    const G = SF.GARMENTS[rec.garment], name = `${SLOT_LABELS[slot]} · ${G ? G.name : rec.garment}`, item = document.createElement('span'); item.className = 'lk';
    const b = document.createElement('button'); b.className = 'lkPick'; b.textContent = name; b.title = name; pressed(b, !all && slot === S.look.chosen);
    b.onclick = () => { const lit = !all && slot === S.look.chosen; S.lookAll = false; if (lit) return; if (slot !== S.look.chosen) { lookDocDue = S.stage === 8; chooseSlot(slot); } paintLook(); wake(); };
    item.appendChild(b);
    if (worn.length > 1) { const x = document.createElement('button'); x.className = 'lkOff'; x.textContent = '×'; x.title = x.ariaLabel = `Take off ${G ? G.name : rec.garment}`; x.setAttribute('aria-label', x.title);
      x.onclick = () => { lookDocDue = S.stage === 8 && slot === S.look.chosen; takeOff(slot); paintLook(); wake(); }; item.appendChild(x); }
    bar.appendChild(item);
  }
  document.body.classList.toggle('looks', worn.length > 0); paintLab();   /* Cloth → Lab's note: every garment under All */
  if (lookDocDue && garment && garment.id === S.garment && !needGarment) { lookDocDue = false; setTimeout(() => { if (S.stage === 8) showDoc(); }, 0); }
}
