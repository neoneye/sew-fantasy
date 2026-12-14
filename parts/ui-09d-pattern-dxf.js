// -------- the pattern as DXF, for pattern-making and cutting programs
// In the garment industry's flavour of DXF (AAMA, ASTM D6673): one block per piece, its parts on numbered layers, 1 the
// cut line and the piece's own text, 4 notches, 6 a fold, 7 the grain line, 14 the stitching line; the style's text
// once for the file. Written as DXF R12 (AC1009), the version such programs read most widely, in millimetres. Each
// block is inserted where patternLayout puts it on a strip 150 cm wide, the width of a common cloth, so the file also
// opens in any CAD program as the pieces laid out.
function patternDXF() {
  const PM = patternModel(); if (!PM.pieces.length) return null;
  const L = patternLayout(PM, 150), mm = v => (Math.abs(v) < 5e-5 ? 0 : v * 10).toFixed(2), o = [];
  const g = (code, v) => o.push(String(code), String(v));
  const ascii = s => String(s).replace(/[·–—]/g, '-').replace(/[×]/g, 'x').replace(/[^\x20-\x7e]/g, '?');
  const poly = (layer, pts) => { g(0, 'POLYLINE'); g(8, layer); g(66, 1); g(10, 0); g(20, 0); g(30, 0); g(70, 1); for (const q of pts) { g(0, 'VERTEX'); g(8, layer); g(10, mm(q[0])); g(20, mm(q[1])); g(30, 0); } g(0, 'SEQEND'); g(8, layer); };
  const line = (layer, a, b) => { g(0, 'LINE'); g(8, layer); g(10, mm(a[0])); g(20, mm(a[1])); g(30, 0); g(11, mm(b[0])); g(21, mm(b[1])); g(31, 0); };
  const text = (layer, s, at, h) => { g(0, 'TEXT'); g(8, layer); g(10, mm(at[0])); g(20, mm(at[1])); g(30, 0); g(40, mm(h)); g(1, ascii(s)); };
  const blockName = p => `P${p.n}_${ascii(p.id).replace(/[^A-Za-z0-9_-]/g, '_')}`;
  g(0, 'SECTION'); g(2, 'HEADER'); g(9, '$ACADVER'); g(1, 'AC1009'); g(9, '$INSUNITS'); g(70, 4); g(9, '$MEASUREMENT'); g(70, 1); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'TABLES'); g(0, 'TABLE'); g(2, 'LAYER'); const layers = [0, 1, 4, 6, 7, 14, 15]; g(70, layers.length);
  for (const n of layers) { g(0, 'LAYER'); g(2, n); g(70, 0); g(62, 7); g(6, 'CONTINUOUS'); }
  g(0, 'ENDTAB'); g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'BLOCKS');
  for (const p of PM.pieces) {
    const nm = blockName(p); g(0, 'BLOCK'); g(8, 0); g(2, nm); g(70, 0); g(10, 0); g(20, 0); g(30, 0); g(3, nm);
    poly(1, p.cut);
    if (!p.ribbon || p.unfolded) poly(14, p.st);
    for (const t of p.notches) line(4, t[0], t[1]);
    if (p.fold) line(6, p.fold[0], p.fold[1]);
    if (p.grain) line(7, p.grain[0], p.grain[1]);
    const [cx, cy] = p.c, h = 0.5, x = p.grain ? cx + 0.7 : cx - 3;
    [`Piece Name: ${p.name}`, `Piece Number: ${p.n}`, 'Quantity: 1', `Size: ${PM.figure}`, `Category: cloth ${p.cloth + 1}`, `Annotation: cut printed side up on the right side of the cloth${p.unfolded ? '; opened out, fold on layer 6' : ''}${p.hemAdd > 0.05 ? `; hem allowance ${(1 + p.hemAdd).toFixed(1)} cm included` : ''}`]
      .forEach((s, i) => text(1, s, [x, cy + 1.5 - i * h * 1.6], h));
    g(0, 'ENDBLK'); g(8, 0);
  }
  g(0, 'ENDSEC');
  g(0, 'SECTION'); g(2, 'ENTITIES');
  [`Style Name: ${PM.title}`, `Sample Size: ${PM.figure}`, 'Units: METRIC', `Creation Date: ${new Date().toISOString().slice(0, 10)}`, 'Author: Sew Fantasy', 'Seam allowance: 1 cm, more at hems; cut line on layer 1, stitching line on layer 14']
    .forEach((s, i) => text(15, s, [0, L.h + 6 - i * 1.2], 0.6));
  for (const a of L.at) { if (a.test) continue; const p = a.p; g(0, 'INSERT'); g(8, 0); g(2, blockName(p)); g(10, mm(a.x - p.box.x0)); g(20, mm(L.h - a.y - a.h - p.box.y0)); g(30, 0); }
  g(0, 'ENDSEC'); g(0, 'EOF');
  return o.join('\r\n') + '\r\n';
}
function savePatternDXF() { const t = patternDXF(); if (t) saveText(`sew-fantasy-${S.garment}-pattern.dxf`, t, 'application/dxf'); }
