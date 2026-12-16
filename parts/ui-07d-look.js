// -------- the look on the page: the garments worn at once (shared-09e-look.js), one of them chosen
// The chosen garment is the page's garment as before (S.garment, S.fit, S.fabric, S.over, S.thread, S.labLook, and
// `garment` as drafted); S.look keeps a record of every garment worn, and the chosen one's record is brought up to date
// from the page (lookSync) before anything reads it. The others are drawn by ui-06b-look.js.
S.look = null;
const liveRecord = () => ({ garment: S.garment, fit: { ...S.fit }, fabric: { ...S.fabric }, over: { ...S.over }, thread: S.thread, lab: S.labLook || null });
function lookSync() { if (S.look && S.garment) S.look.slots[S.look.chosen] = liveRecord(); }
// Make the garment in that slot the chosen one: its record becomes the page's garment, as a pick from the list would make
// it, but with its own fit and cloths.
function chooseSlot(slot) {
  lookSync(); S.look = SF.lookChoose(S.look, slot); const r = S.look.slots[S.look.chosen];
  S.garment = r.garment; S.fit = { ...r.fit }; S.fabric = { ...r.fabric }; S.over = { ...r.over }; S.thread = r.thread; S.labLook = r.lab;
  S.sel = null; S.op = 0; S.opT = 0; S.playing = false; needGarment = true; needBody = true; needLook = true;
  paintCats(); paintLab(S.labLook || undefined); saveSettings();
}
function takeOff(slot) {
  lookSync(); const was = S.look.chosen; S.look = SF.lookOff(S.look, slot);
  if (S.look.chosen !== was) chooseSlot(S.look.chosen); else { needLook = true; needBody = true; saveSettings(); }
}
// At the start, once the garment named by the link or kept in storage is set up: the rest of the look. A link's
// &with=id,id names the others (each as designed), put on before the link's own garment, which wins any slot they share;
// without it, the look kept in storage, if it was worn with this very garment.
function startLook(saved) {
  const own = liveRecord(), with_ = (Q.get('with') || '').split(',').filter(id => SF.GARMENTS[MERGED[id] || id]).map(id => MERGED[id] || id);
  if (with_.length) { let L = SF.lookOf(SF.lookRecord(with_[0])); for (const id of with_.slice(1)) L = SF.lookPut(L, SF.lookRecord(id)); S.look = SF.lookPut(L, own); return; }
  const L = !STILL && SF.lookValid(saved);
  if (L && L.slots[L.chosen].garment === S.garment) { L.slots[L.chosen] = own; S.look = L; } else S.look = SF.lookOf(own);
}
