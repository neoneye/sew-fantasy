// -------- the pattern at full size
// The pieces of the chosen garment as a cutter needs them: each with its cut line (the seam allowance, more at a hem), its
// stitching line, grain line and notches, the right way round to lay printed side up on the right side of the cloth, and
// a strip that is folded double opened out to its whole width. One model, in cm, for the PDF to print and the DXF.
const PATTERN_GAP = 1.5;   // cm between the cut lines of two pieces laid out side by side
function patternModel() {
  const D = docModel(), out = [];
  const hems = new Map();   // piece id -> [{ pts, add }]: the edges that are hemmed and how much more they take
  for (const h of D.hemAdds) for (const x of h.at || []) { const p = garment.byId[x.id]; if (!p) continue; try { (hems.get(x.id) || hems.set(x.id, []).get(x.id)).push({ pts: p.edgeFlat(x.seg), add: h.add }); } catch (e) { /* an edge that cannot be laid flat keeps the plain allowance */ } }
  const segD = (q, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy || 1, k = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / L)); return Math.hypot(q[0] - a[0] - k * dx, q[1] - a[1] - k * dy); };
  const near = (q, pts, eps = 0.05) => { for (let i = 1; i < pts.length; i++) if (segD(q, pts[i - 1], pts[i]) < eps) return true; return false; };
  for (const pc of D.pieces) {
    const p = garment.byId[pc.id]; if (!p || !pc.out || pc.out.length < 3) continue;
    let st = pc.out.map(c => [c[0], c[1]]), notches = pc.notches.map(c => [c[0], c[1]]), hem = (hems.get(pc.id) || []).map(h => ({ add: h.add, pts: h.pts.map(c => [c[0], c[1]]) }));
    // a strip folded lengthwise along one of its edges is cut open: the outline and its mirror image across the fold
    let unfolded = false, fold = null;
    const foldEdge = (pc.edges || []).find(e => e.becomes === 'fold' && e.seg);
    // a strap, tie or band with no fold of its own is a strip folded lengthwise: along its long side
    const foldPts = (() => { if (foldEdge) try { return p.edgeFlat(foldEdge.seg); } catch (e) { return null; }
      if (!pc.ribbon && !pc.folded) return null; const xs = st.map(q => q[0]), ys = st.map(q => q[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      return y1 - y0 >= x1 - x0 ? [[x1, y0], [x1, y1]] : [[x0, y1], [x1, y1]]; })();
    if (foldPts && foldPts.length > 1) {
      const A = foldPts[0], B = foldPts[foldPts.length - 1], dx = B[0] - A[0], dy = B[1] - A[1], L = dx * dx + dy * dy;
      const refl = q => { const k = ((q[0] - A[0]) * dx + (q[1] - A[1]) * dy) / L, fx = A[0] + k * dx, fy = A[1] + k * dy; return [2 * fx - q[0], 2 * fy - q[1]]; };
      const on = st.map(q => near(q, foldPts, 0.08)), n = st.length;
      let s0 = -1; for (let i = 0; i < n; i++) if (on[i] && !on[(i + 1) % n]) { s0 = i; break; }   // the last point of the fold before the free part
      if (s0 >= 0) { const free = [st[s0]]; for (let k = 1; k < n; k++) { const i = (s0 + k) % n; free.push(st[i]); if (on[i]) break; }
        st = free.concat(free.slice(1, -1).reverse().map(refl)); notches = notches.concat(notches.map(refl)); hem = hem.concat(hem.map(h => ({ add: h.add, pts: h.pts.map(refl) }))); unfolded = true; fold = [A, B]; }
    }
    // the right way round: as seen from the outside of the garment, so the piece is laid printed side up on the right side
    let mirrored = false; try { const f = p.frame, c = [f.ex[1] * f.ey[2] - f.ex[2] * f.ey[1], f.ex[2] * f.ey[0] - f.ex[0] * f.ey[2], f.ex[0] * f.ey[1] - f.ex[1] * f.ey[0]]; mirrored = c[0] * f.n[0] + c[1] * f.n[1] + c[2] * f.n[2] < 0; } catch (e) { /* no frame: as drafted */ }
    if (mirrored) { const m = q => [-q[0], q[1]]; st = st.map(m).reverse(); notches = notches.map(m); if (fold) fold = fold.map(m); hem = hem.map(h => ({ add: h.add, pts: h.pts.map(m) })); }
    const allow = (i, a, b) => { let d = 1; for (const h of hem) if (near(a, h.pts) && near(b, h.pts)) d = Math.max(d, 1 + h.add); return d; };
    const cut = SF.offsetOutline(st, allow), hemAdd = hem.reduce((m, h) => Math.max(m, h.add), 0);
    // notches: a short cut into the allowance, square to the stitching line
    let A2 = 0; for (let i = 0; i < st.length; i++) { const a = st[i], b = st[(i + 1) % st.length]; A2 += a[0] * b[1] - b[0] * a[1]; }
    const sg = A2 > 0 ? 1 : -1, ticks = notches.map(q => { let best = Infinity, t = [1, 0]; for (let i = 0; i < st.length; i++) { const a = st[i], b = st[(i + 1) % st.length], dd = segD(q, a, b); if (dd < best) { best = dd; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; } } const nn = [sg * t[1], -sg * t[0]]; return [[q[0] + nn[0], q[1] + nn[1]], [q[0] + 0.4 * nn[0], q[1] + 0.4 * nn[1]]]; });
    const xs = cut.map(c => c[0]), ys = cut.map(c => c[1]), box = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
    const sx = st.map(c => c[0]), sy = st.map(c => c[1]), cx = (Math.min(...sx) + Math.max(...sx)) / 2, cy = (Math.min(...sy) + Math.max(...sy)) / 2, hgt = Math.max(...sy) - Math.min(...sy);
    const gl = Math.min(hgt * 0.5, 30), grain = hgt > 6 ? [[cx, cy - gl / 2], [cx, cy + gl / 2]] : null;
    out.push({ n: pc.n, id: pc.id, name: pc.name, cloth: pc.cloth, st, cut, notches: ticks, grain, box, mirrored, unfolded, fold, hemAdd, ribbon: pc.ribbon, c: [cx, cy] });
  }
  return { title: D.title, garment: D.id, figure: D.figure, measures: D.measures, fit: D.fit.filter(f => f.changed), cloths: D.cloths, hemAdds: D.hemAdds, pieces: out };
}
// Lays the pieces out upright (grain up the page) in rows, in a strip wide enough for `cols` sheets: tallest first, a
// 10 cm test square in the first row. Positions are of each piece's cut box, in cm, y down from the top of the strip.
function patternLayout(PM, width) {
  const items = [{ test: true, w: 10, h: 10 }, ...PM.pieces.map(p => ({ p, w: p.box.x1 - p.box.x0, h: p.box.y1 - p.box.y0 }))];
  items.sort((a, b) => a.test ? -1 : b.test ? 1 : b.h - a.h);
  let x = 0, y = 0, rowH = 0; const at = [];
  for (const it of items) { if (x > 0 && x + it.w > width) { y += rowH + PATTERN_GAP; x = 0; rowH = 0; } at.push({ ...it, x, y }); x += it.w + PATTERN_GAP; rowH = Math.max(rowH, it.h); }
  return { at, w: Math.max(...at.map(a => a.x + a.w)), h: y + rowH };
}
const PAPERS = { a4: { name: 'A4', w: 21, h: 29.7 }, letter: { name: 'US Letter', w: 21.59, h: 27.94 }, a0: { name: 'A0', w: 84.1, h: 118.9 } };
// The layout cut into sheets: the narrowest strip that needs the fewest sheets with something on them.
function patternSheets(PM, paperKey) {
  const P = PAPERS[paperKey] || PAPERS.a4, m = 1, tw = P.w - 2 * m, th = P.h - 2 * m, widest = Math.max(10, ...PM.pieces.map(p => p.box.x1 - p.box.x0));
  let best = null;
  for (let cols = Math.max(1, Math.ceil(widest / tw)); cols <= Math.max(1, Math.ceil(widest / tw)) + 6; cols++) {
    const L = patternLayout(PM, cols * tw), rows = Math.max(1, Math.ceil(L.h / th)), used = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const X0 = c * tw, X1 = X0 + tw, Y0 = r * th, Y1 = Y0 + th; if (L.at.some(a => a.x < X1 && a.x + a.w > X0 && a.y < Y1 && a.y + a.h > Y0)) used.push([r, c]); }
    const score = used.length + 0.01 * Math.abs(cols * tw - rows * th) / th;
    if (!best || score < best.score) best = { score, cols, rows, used, L };
  }
  return { paper: P, m, tw, th, ...best };
}

// -------- PDF: written by hand, so the page needs no library. The layout is one form drawn once, in cm; each sheet shows
// its window of it, clipped, with its frame, its name and those of its neighbours. A first page holds the test square,
// a map of the sheets and the legend.
const PT = 72 / 2.54;   // points in a cm
function pdfText(s) {
  const W = { 8211: 150, 8212: 151, 8216: 145, 8217: 146, 8220: 147, 8221: 148, 8226: 149, 8230: 133, 8364: 128 };
  let o = ''; for (const ch of String(s)) { let c = ch.codePointAt(0); if (W[c]) c = W[c]; else if (c > 255 || (c > 126 && c < 160)) c = 63; const t = String.fromCharCode(c); o += t === '(' || t === ')' || t === '\\' ? '\\' + t : t; }
  return '(' + o + ')';
}
// a rough width of Helvetica text, in em: enough to centre a line or keep it inside a piece
function helvW(s, bold) { let w = 0; for (const ch of String(s)) w += ' iljtf.,:;\'|!()[]'.includes(ch) ? 0.28 : /[A-Z]/.test(ch) ? (ch === 'M' || ch === 'W' ? 0.85 : ch === 'I' ? 0.28 : 0.68) : /[mw]/.test(ch) ? 0.8 : /[0-9]/.test(ch) ? 0.556 : 0.53; return w * (bold ? 1.06 : 1); }
const pf = v => (Math.abs(v) < 5e-4 ? 0 : v).toFixed(3).replace(/\.?0+$/, '') || '0';
// The layout form: every piece at its place, in cm, y up from the foot of the strip (PDF's way round).
function patternForm(PM, S2) {
  const L = S2.L, H = S2.rows * S2.th, C = [];
  const path = (pts, close) => pts.map((q, i) => `${pf(q[0])} ${pf(q[1])} ${i ? 'l' : 'm'}`).join('\n') + (close ? ' h' : '');
  const text = (s, x, y, size, bold, rot) => C.push(`BT /${bold ? 'F2' : 'F1'} ${pf(size)} Tf ${rot ? `0 1 -1 0 ${pf(x)} ${pf(y)}` : `1 0 0 1 ${pf(x)} ${pf(y)}`} Tm ${pdfText(s)} Tj ET`);
  C.push('1 J 1 j 0 G 0 g');
  for (const a of L.at) {
    const ox = a.x, oy = H - a.y - a.h;   // the cut box's lower left corner in the form
    if (a.test) { C.push('0.03 w', `${pf(ox)} ${pf(oy)} 10 10 re S`); text('10 cm test square', ox + 0.6, oy + 5.3, 0.5, true); text('Print at 100 %. Measure it.', ox + 0.6, oy + 4.5, 0.38); continue; }
    const p = a.p, tx = ox - p.box.x0, ty = oy - p.box.y0, T = q => [q[0] + tx, q[1] + ty];
    C.push('0.035 w [] 0 d', path(p.cut.map(T), true) + ' S');
    if (!p.ribbon || p.unfolded) C.push('0.015 w [0.35 0.2] 0 d', path(p.st.map(T), true) + ' S', '[] 0 d');
    C.push('0.03 w'); for (const t of p.notches) C.push(path(t.map(T), false) + ' S');
    if (p.fold) C.push('0.02 w [0.8 0.2 0.1 0.2] 0 d', path(p.fold.map(T), false) + ' S', '[] 0 d');
    if (p.grain) { const [g0, g1] = p.grain.map(T), h = 0.5; C.push('0.025 w', path([g0, g1], false) + ' S', path([[g1[0] - h * 0.6, g1[1] - h], g1, [g1[0] + h * 0.6, g1[1] - h]], false) + ' S', path([[g0[0] - h * 0.6, g0[1] + h], g0, [g0[0] + h * 0.6, g0[1] + h]], false) + ' S'); }
    // the label beside the grain line: name, number and cloth, how to lay it; upright on a narrow piece
    const lines = [[p.name, true], [`Piece ${p.n} of ${PM.pieces.length} · cloth ${p.cloth + 1}`], ['Cut 1, printed side up'], ['on the right side of the cloth']];
    if (p.unfolded) lines.push(['Opened out: fold on the dash-dot line']); if (p.hemAdd > 0.05) lines.push([`Hem allowance ${cm(1 + p.hemAdd)} included`]);
    const w = p.box.x1 - p.box.x0, hh = p.box.y1 - p.box.y0, rot = w < 9 && hh > w * 1.5, room = rot ? hh : w;
    const fs = Math.max(0.28, Math.min(0.6, room / 16, ...lines.map(l => (room * 0.45) / Math.max(1, helvW(l[0], l[1]))))), lh = fs * 1.3;
    const [cx, cy] = T(p.c);
    if (rot) lines.forEach((l, i) => text(l[0], cx - 0.5 - (lines.length - 1 - i) * lh, cy - Math.min(hh * 0.4, 12), fs, l[1], true));
    else lines.forEach((l, i) => text(l[0], cx + 0.7, cy + (lines.length / 2 - i - 0.8) * lh, fs, l[1]));
  }
  return { body: C.join('\n'), w: S2.cols * S2.tw, h: H };
}
function patternPDF(paperKey) {
  const PM = patternModel(); if (!PM.pieces.length) return null;
  const S2 = patternSheets(PM, paperKey), P = S2.paper, F = patternForm(PM, S2), objs = [];
  const add = s => { objs.push(s); return objs.length; };
  const stream = (dict, body) => `<< ${dict} /Length ${body.length} >>\nstream\n${body}\nendstream`;
  const fontR = '/Font << /F1 3 0 R /F2 4 0 R >>';
  add('<< /Type /Catalog /Pages 2 0 R >>'); add('PAGES');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const form = add(stream(`/Type /XObject /Subtype /Form /BBox [0 0 ${pf(F.w)} ${pf(F.h)}] /Resources << ${fontR} >>`, F.body));
  const pages = [], pageOf = (w, h, body) => { const c = add(stream('', body)); pages.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pf(w * PT)} ${pf(h * PT)}] /Resources << ${fontR} /XObject << /L ${form} 0 R >> >> /Contents ${c} 0 R >>`)); };
  const T = (s, x, y, size, bold) => `BT /${bold ? 'F2' : 'F1'} ${pf(size)} Tf 1 0 0 1 ${pf(x)} ${pf(y)} Tm ${pdfText(s)} Tj ET`;
  const name = (r, c) => `${String.fromCharCode(65 + r)}${c + 1}`, used = new Set(S2.used.map(([r, c]) => r + ',' + c));
  // the first page: on the same paper, except for A0, whose sheets go to a copy shop: then on A4
  const CP = paperKey === 'a0' ? PAPERS.a4 : P, cw = CP.w * PT, ch = CP.h * PT, mg = 1.5 * PT, B = [];
  const ttl = `${PM.title}: the pattern at full size`, tfs = Math.min(15, (cw - 2 * mg) / helvW(ttl, true));
  let y = ch - mg - 14; B.push(T(ttl, mg, y, tfs, true)); y -= 16;
  B.push(T(`For ${PM.figure}. ${S2.used.length} sheet${S2.used.length === 1 ? '' : 's'} of ${P.name}, ${PM.pieces.length} piece${PM.pieces.length === 1 ? '' : 's'}.`, mg, y, 9.5)); y -= 22;
  // the test square, top right, and what to do with it
  const sq = 10 * PT, sx = cw - mg - sq, sy = y + 10 - sq; B.push('0.8 w 0 G', `${pf(sx)} ${pf(sy)} ${pf(sq)} ${pf(sq)} re S`, T('10 cm', sx + sq / 2 - 14, sy + sq / 2 - 4, 12, true));
  const say = (s, size = 9, bold) => { B.push(T(s, mg, y, size, bold)); y -= size * 1.35; };
  say('Before printing the sheets', 10.5, true);
  for (const s of ['Print at 100 % ("Actual size"), not "Fit to page".', 'The square on the right must measure 10 cm', 'each way; the same square is on the sheets.', 'Then print the sheets and trim each one along', 'its frame on two sides, the right and the foot.', 'Lay them in the order of the map, the letters', 'down and the numbers across, and tape them', 'edge to edge. The name of each neighbour is', 'printed at the middle of each side.']) say(s);
  y = Math.min(y, sy) - 14; say('The marks', 10.5, true);
  const leg = (draw, s) => { B.push(draw(mg, y + 3)); B.push(T(s, mg + 40, y, 9)); y -= 14; };
  leg((x, yy) => `1 w [] 0 d ${pf(x)} ${pf(yy)} m ${pf(x + 30)} ${pf(yy)} l S`, 'Solid line: cut here. Seam allowance 1 cm, more at hems.');
  leg((x, yy) => `0.45 w [3 2] 0 d ${pf(x)} ${pf(yy)} m ${pf(x + 30)} ${pf(yy)} l S [] 0 d`, 'Dashed line: sew here.');
  leg((x, yy) => `0.7 w ${pf(x)} ${pf(yy)} m ${pf(x + 30)} ${pf(yy)} l S ${pf(x + 25)} ${pf(yy - 3)} m ${pf(x + 30)} ${pf(yy)} l ${pf(x + 25)} ${pf(yy + 3)} l S`, 'Arrow: grain. Lay it along the length of the cloth.');
  leg((x, yy) => `0.5 w [6 1.5 1 1.5] 0 d ${pf(x)} ${pf(yy)} m ${pf(x + 30)} ${pf(yy)} l S [] 0 d`, 'Dash-dot line: fold. The piece is printed opened out.');
  leg((x, yy) => `0.8 w ${pf(x + 15)} ${pf(yy - 4)} m ${pf(x + 15)} ${pf(yy + 4)} l S`, 'Short line across the allowance: a notch, matched to its partner.');
  say('Every piece is cut once, printed side up on the right side of the cloth.');
  for (const h of PM.hemAdds) say(`Hem allowance included: ${cm(1 + h.add)} at ${h.edges.join('; ')}.`.slice(0, 110));
  // the map of the sheets, with the pieces in it
  y -= 6; say('The sheets', 10.5, true);
  const mapW = cw - 2 * mg, mapH = Math.max(60, y - mg - 10), k = Math.min(mapW / F.w, mapH / F.h), mx = mg, my = y - F.h * k;
  B.push(`q ${pf(k)} 0 0 ${pf(k)} ${pf(mx)} ${pf(my)} cm ${pf(0.6 / k)} w`);
  for (const a of S2.L.at) { if (a.test) continue; const p = a.p, ox = a.x - p.box.x0, oy = F.h - a.y - a.h - p.box.y0; B.push('0.5 G ' + p.cut.map((q, i) => `${pf(q[0] + ox)} ${pf(q[1] + oy)} ${i ? 'l' : 'm'}`).join(' ') + ' h S'); }
  B.push('0 G');
  for (let r = 0; r < S2.rows; r++) for (let c = 0; c < S2.cols; c++) { const x0 = c * S2.tw, y0 = F.h - (r + 1) * S2.th, on = used.has(r + ',' + c); B.push(on ? '[] 0 d' : `[${pf(2 / k)} ${pf(2 / k)}] 0 d`, `${pf(x0)} ${pf(y0)} ${pf(S2.tw)} ${pf(S2.th)} re S`); }
  B.push('[] 0 d Q');
  for (let r = 0; r < S2.rows; r++) for (let c = 0; c < S2.cols; c++) { const on = used.has(r + ',' + c), x0 = mx + (c * S2.tw + S2.tw / 2) * k, y0 = my + (F.h - r * S2.th - S2.th / 2) * k; B.push(on ? '0 g' : '0.6 g', T(on ? name(r, c) : 'blank', x0 - (on ? 7 : 9), y0 - 4, on ? 11 : 8, on)); }
  B.push('0 g');
  pageOf(CP.w, CP.h, B.join('\n'));
  // the sheets
  const m = S2.m * PT, tw = S2.tw * PT, th = S2.th * PT, Wp = P.w * PT, Hp = P.h * PT;
  for (const [r, c] of S2.used) {
    const C = [`q ${pf(m)} ${pf(m)} ${pf(tw)} ${pf(th)} re W n`, `${pf(PT)} 0 0 ${pf(PT)} ${pf(m - c * tw)} ${pf(m + th - (F.h - r * S2.th) * PT)} cm /L Do Q`];
    C.push('0.3 w 0.55 G', `${pf(m)} ${pf(m)} ${pf(tw)} ${pf(th)} re S`, '0 G 0 g');
    C.push(T(`${name(r, c)}  ·  ${PM.title}  ·  ${P.name} at 100 %`, m, m * 0.38, 8, false));
    // the neighbours, at the middle of each side, with a little triangle pointing to them
    const nb = [[r - 1, c, 'up'], [r + 1, c, 'down'], [r, c - 1, 'left'], [r, c + 1, 'right']];
    for (const [rr, cc, sd] of nb) { if (rr < 0 || cc < 0 || rr >= S2.rows || cc >= S2.cols || !used.has(rr + ',' + cc)) continue; const s = name(rr, cc), t = 5;
      if (sd === 'up') C.push(`${pf(Wp / 2 - t)} ${pf(Hp - m + 2)} m ${pf(Wp / 2 + t)} ${pf(Hp - m + 2)} l ${pf(Wp / 2)} ${pf(Hp - m + 2 + t)} l f`, T(s, Wp / 2 + t + 3, Hp - m + 3, 8, true));
      if (sd === 'down') C.push(`${pf(Wp / 2 - t)} ${pf(m - 2)} m ${pf(Wp / 2 + t)} ${pf(m - 2)} l ${pf(Wp / 2)} ${pf(m - 2 - t)} l f`, T(s, Wp / 2 + t + 3, m - 9, 8, true));
      if (sd === 'left') C.push(`${pf(m - 2)} ${pf(Hp / 2 - t)} m ${pf(m - 2)} ${pf(Hp / 2 + t)} l ${pf(m - 2 - t)} ${pf(Hp / 2)} l f`, T(s, Math.max(1, m - 4 - t - helvW(s, true) * 8), Hp / 2 + t + 3, 8, true));
      if (sd === 'right') C.push(`${pf(Wp - m + 2)} ${pf(Hp / 2 - t)} m ${pf(Wp - m + 2)} ${pf(Hp / 2 + t)} l ${pf(Wp - m + 2 + t)} ${pf(Hp / 2)} l f`, T(s, Wp - m + 2, Hp / 2 + t + 3, 8, true)); }
    pageOf(P.w, P.h, C.join('\n'));
  }
  objs[1] = `<< /Type /Pages /Kids [${pages.map(i => i + ' 0 R').join(' ')}] /Count ${pages.length} >>`;
  const info = add(`<< /Title ${pdfText(`${PM.title}: pattern at full size`)} /Producer (Sew Fantasy) >>`);
  let pdf = '%PDF-1.4\n%âãÏÓ\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(pdf.length); pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const xref = pdf.length; pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('');
  pdf += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  const bytes = new Uint8Array(pdf.length); for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 255;
  return { bytes, sheets: S2.used.length, paper: P.name };
}
function savePatternPDF() {
  const paper = $('patPaper').value, r = patternPDF(paper); if (!r) return;
  const a = document.createElement('a'), url = URL.createObjectURL(new Blob([r.bytes], { type: 'application/pdf' })); a.href = url; a.download = `sew-fantasy-${S.garment}-pattern-${paper}.pdf`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
