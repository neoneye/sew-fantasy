// -------- the other garments of the look (ui-07d-look.js): drawn as worn, beside the chosen garment
// Each is drawn by the very code that draws the chosen garment (buildPieces: its cloth, trims, fur, the liners at the
// shoulder, its stitching), run with the page's garment swapped for it (asGarment), into a group of its own. It is
// only ever worn: once drawn, its pieces are put on the figure and stay there, so nothing of it moves from frame to
// frame. It is drawn again only when what it depends on changes: the figure, the pose, or its own record.
// sideGarments: { slot, key, garment, marker, objs, trimObjs, opLines, group, ms } for each garment worn but the chosen one.
let sideGarments = [], lookHidden = 0;   // lookHidden: while the document's pictures are taken (bare)
// The page's garment, and everything drawn of it that buildPieces and the code it calls read or write, swapped for the
// side garment's while fn runs; the stage as the Finished page, where a garment is all sewn and worn.
function asGarment(side, rec, fn) {
  const keep = { garment, marker, objs, trimObjs, opLines, cloth, lineMats: lineMats.slice(), g: S.garment, fit: S.fit, fabric: S.fabric, over: S.over, thread: S.thread, stage: S.stage, op: S.op, opT: S.opT, sel: S.sel };
  garment = side.garment; marker = side.marker; objs = side.objs; trimObjs = side.trimObjs; opLines = side.opLines; cloth = side.group; lineMats.length = 0;
  S.garment = rec.garment; S.fit = rec.fit; S.fabric = rec.fabric; S.over = rec.over; S.thread = rec.thread; S.stage = 7; S.op = 0; S.opT = 0; S.sel = null;
  try { return fn(); } finally {
    side.objs = objs; side.trimObjs = trimObjs; side.opLines = opLines;
    ({ garment, marker, objs, trimObjs, opLines, cloth } = keep); lineMats.length = 0; lineMats.push(...keep.lineMats);
    S.garment = keep.g; S.fit = keep.fit; S.fabric = keep.fabric; S.over = keep.over; S.thread = keep.thread; S.stage = keep.stage; S.op = keep.op; S.opT = keep.opT; S.sel = keep.sel;
  }
}
// Shown where the figure is shown dressed: not on Customize, Sew or Export, where only the chosen garment is, nor in the
// document's pictures; on Studio only if the figure is shown dressed there.
const lookShown = () => !lookHidden && ![5, 6, 8].includes(S.stage) && (S.stage > 1 || S.dress);
function showLook() { for (const s of sideGarments) s.group.visible = lookShown() && !s.held; }
const sideKey = rec => SF.garmentKey(rec.garment, body, rec.fit) + '|' + JSON.stringify([rec.fabric, rec.over, rec.thread]);
// Draw again those whose key has changed; take away those no longer worn. While an arm, a leg or the head is being dragged,
// one that takes long to draft is left off and drawn again when it is let go, as the chosen garment is.
function buildLook() {
  if (!S.look) return;
  lookSync(); const want = SF.lookWorn(S.look).filter(([slot]) => slot !== S.look.chosen);
  for (const s of sideGarments) if (!want.some(([slot, r]) => slot === s.slot && r.garment === s.garment.id)) dropSide(s);
  sideGarments = sideGarments.filter(s => !s.dropped);
  let pending = false;
  for (const [slot, rec] of want) {
    let s = sideGarments.find(x => x.slot === slot);
    const key = sideKey(rec); if (s && s.key === key) { s.held = false; continue; }
    if (grab.on && s && s.ms > 150) { s.held = true; pending = true; continue; }
    if (!s) { s = { slot, key: null, garment: null, marker: null, objs: [], trimObjs: [], opLines: [], group: new THREE.Group(), ms: 0 }; turnG.add(s.group); sideGarments.push(s); }
    const t0 = performance.now(), g = SF.buildGarment(rec.garment, body, rec.fit);
    s.garment = g; s.marker = SF.makeMarker(g.pieces); s.key = key; s.held = false;
    asGarment(s, rec, () => {
      tuckIn(); headUp(); buildPieces();
      for (const o of objs) { if (o.decor) { tableG.remove(o.decor); retire(o.decor); o.decor = null; } o.f = o.w = o.tf = o.tw = 1; o.dirty = true; }   // never on the table
      for (const o of trimObjs) { o.f = o.w = o.tf = o.tw = 1; o.dirty = true; }
      movePieces(0); showStitches();
    });
    s.ms = performance.now() - t0;
  }
  needLook = pending; showLook();
}
function dropSide(s) { for (const o of s.objs) if (o.worn) pendingDispose.push(o.worn); retire(s.group); turnG.remove(s.group); s.dropped = true; }
