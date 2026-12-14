// -------- Finished → Export: the instructions and the pattern files of the garment on the page
// They are made from the page's order (orderSpec) and the garment and figure already built from it; the code that
// makes them is shared (shared-13*), so tools/pattern.mjs makes the same files from the same spec in Node.
function orderSpec() { return SF.orderSpec(JSON.parse(JSON.stringify({ garment: S.garment, form: S.form, mode: S.mode, measures: S.M, fit: S.fit, fabric: S.fabric, over: S.over, thread: S.thread }))); }
function docModel() { return docModelOf({ spec: orderSpec(), garment, body }); }
function patternModel() { return patternModelOf({ spec: orderSpec(), garment, body }); }
function savePatternPDF() {
  const paper = $('patPaper').value, r = patternPDF(patternModel(), paper); if (!r) return;
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([r.bytes], { type: 'application/pdf' })); a.href = url; a.download = `sew-fantasy-${S.garment}-pattern-${paper}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function savePatternDXF() { const t = patternDXF(patternModel()); if (t) saveText(`sew-fantasy-${S.garment}-pattern.dxf`, t, 'application/dxf'); }
