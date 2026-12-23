  // -------- the look: the garments the figure wears at once
  // A look is a garment in each of some slots (SF.slotOf): a top, a bottom and something over them, or a whole garment
  // (a dress, a jumpsuit, a suit) in the top's and the bottom's place, with or without something over it. One of them is
  // the chosen one, which the page drafts, customizes, sews and exports; the others are only worn. Each is kept as a
  // record: { garment, fit, fabric, over, thread, lab }, the garment's id with its fit, its cloth, the cloths of single
  // pieces, its thread and the Lab's note of what Randomize changed: what the page keeps of the garment it shows.
  // A look: { slots: { whole, top, bottom, over }, aside: { whole, top, bottom }, chosen }, each slot a record or absent.
  // aside: a garment that a pick pushed out of the look (the top and bottom when a dress is put on, the dress when a top
  // is), brought back when what pushed it out goes again, so that stepping through a group of garments with the arrow
  // keys does not lose the trousers as soon as a dress comes up. These functions never change the look they are given.
  const LOOK_ORDER = ['whole', 'top', 'bottom', 'over'];   // which is chosen when the chosen one is taken off
  SF.lookRecord = id => { const G = SF.GARMENTS[id]; return { garment: id, fit: SF.defaultFit(id), fabric: { cloth: G.cloth, print: G.print, colour: G.colour }, over: {}, thread: G.thread, lab: null }; };
  SF.lookOf = rec => ({ slots: { [SF.slotOf(rec.garment)]: rec }, aside: {}, chosen: SF.slotOf(rec.garment) });
  const lookCopy = L => ({ slots: { ...L.slots }, aside: { ...L.aside }, chosen: L.chosen });
  SF.lookPut = (look, rec) => {
    const L = lookCopy(look), slot = SF.slotOf(rec.garment);
    if (slot === 'whole') { for (const s of ['top', 'bottom']) if (L.slots[s]) { L.aside[s] = L.slots[s]; delete L.slots[s]; } }
    else if (slot !== 'over' && L.slots.whole) {
      L.aside.whole = L.slots.whole; delete L.slots.whole;
      const other = slot === 'top' ? 'bottom' : 'top'; if (L.aside[other]) { L.slots[other] = L.aside[other]; delete L.aside[other]; }
    }
    if (slot !== 'over') delete L.aside[slot];
    L.slots[slot] = rec; L.chosen = slot; return L;
  };
  SF.lookOff = (look, slot) => {
    const L = lookCopy(look); if (!L.slots[slot] || Object.keys(L.slots).length < 2) return look;
    delete L.slots[slot];
    if (slot === 'whole') for (const s of ['top', 'bottom']) if (L.aside[s]) { L.slots[s] = L.aside[s]; delete L.aside[s]; }
    if (L.chosen === slot) L.chosen = LOOK_ORDER.find(s => L.slots[s]);
    return L;
  };
  SF.lookChoose = (look, slot) => look.slots[slot] ? { ...lookCopy(look), chosen: slot } : look;
  // The garments worn, from the inside out: [slot, record], a whole garment where the bottom is.
  SF.lookWorn = look => ['whole', ...SF.SLOTS].filter(s => look.slots[s]).map(s => [s, look.slots[s]]);
  // A record as it was kept (local storage, a link): each value only if it is still a valid one, else the garment's own,
  // so an old or damaged entry gives the garment as designed. null for a garment that does not exist.
  // merged: the ids of garments that were renamed, with what they are called now; such a garment keeps its fit and cloths.
  SF.recordValid = (r, merged = {}) => {
    if (!r || typeof r !== 'object' || typeof r.garment !== 'string') return null;
    const id = Object.hasOwn(merged, r.garment) ? merged[r.garment] : r.garment; if (!Object.hasOwn(SF.GARMENTS, id)) return null;
    const G = SF.GARMENTS[id], out = SF.lookRecord(id), hex = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
    const fab = f => !!f && typeof f === 'object' && Object.hasOwn(SF.CLOTHS, f.cloth) && Object.hasOwn(SF.PRINTS, f.print) && hex(f.colour);
    if (r.fit && typeof r.fit === 'object') for (const d of G.fit || []) { const v = r.fit[d.key]; if (typeof v === 'number' && isFinite(v) && v >= d.min && v <= d.max) out.fit[d.key] = v; }
    if (fab(r.fabric)) out.fabric = { cloth: r.fabric.cloth, print: r.fabric.print, colour: r.fabric.colour };
    if (r.over && typeof r.over === 'object') for (const [id, f] of Object.entries(r.over)) if (fab(f) && id !== '__proto__') out.over[id] = { cloth: f.cloth, print: f.print, colour: f.colour };
    if (hex(r.thread)) out.thread = r.thread;
    const lab = r.lab, changes = lab && Array.isArray(lab.changes) ? lab.changes.filter(c => c && typeof c.name === 'string' && c.name) : null;
    if (changes && Number.isInteger(lab.fabrics) && lab.fabrics > 0) out.lab = { fabrics: lab.fabrics, changes };
    return out;
  };
  // A look as it was kept: its valid records, each in the slot it goes in; a whole garment with a top or bottom keeps the
  // whole one. null if no garment of it is left. missing: a list that the ids of garments that do not exist are added to.
  SF.lookValid = (raw, { merged = {}, missing = [] } = {}) => {
    if (!raw || typeof raw !== 'object' || !raw.slots || typeof raw.slots !== 'object') return null;
    const L = { slots: {}, aside: {}, chosen: null }, take = (from, to, slots) => { if (!from || typeof from !== 'object') return; for (const s of slots) { const r = SF.recordValid(from[s], merged); if (!r && from === raw.slots && from[s] && typeof from[s].garment === 'string') missing.push(from[s].garment.slice(0, 60)); if (r && SF.slotOf(r.garment) === s) to[s] = r; } };
    take(raw.slots, L.slots, LOOK_ORDER); take(raw.aside, L.aside, ['whole', 'top', 'bottom']);
    if (L.slots.whole) { delete L.slots.top; delete L.slots.bottom; }
    for (const s of Object.keys(L.aside)) if (L.slots[s]) delete L.aside[s];
    L.chosen = typeof raw.chosen === 'string' && Object.hasOwn(L.slots, raw.chosen) ? raw.chosen : LOOK_ORDER.find(s => L.slots[s]) || null;
    return L.chosen ? L : null;
  };
