// Makes a garment's pattern and sewing instructions in Node, from an order spec, with the page's own shared code
// (parts/shared-*.js): the same spec gives the same pieces and the same files as Finished → Export in the browser.
// For a server, or for making files without a browser.
//
//   node tools/pattern.mjs floralsundress              the garment as designed, on the standard figure (Woman M)
//   node tools/pattern.mjs order.json                  a spec (see parts/shared-13e-order.js), or the JSON saved
//                                                      from Finished → Export, which carries its spec
//   options:
//     --form=m                    a figure from SF.FORMS, for a garment named by its id
//     --formats=pdf,dxf,md,json,html   which files (default pdf,dxf)
//     --paper=a4,letter,a0        the PDF's paper, one file each (default a4)
//     --date=2026-12-14           the date written in the DXF (default today), to make a file again byte for byte
//     --out=dir                   where to write them (default the current folder)
//
// From another Node program: import { orderFiles } from './tools/pattern.mjs' gives [{ name, bytes }].
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { assemble } from "../assemble.mjs";

let SF = null;
export function sharedCode() {
  if (SF) return SF;
  const m = assemble().match(/<script id="shared-code">([\s\S]*?)<\/script>/);
  if (!m) throw new Error("shared-code block not found");
  return SF = new Function(`${m[1]}; return SF;`)();
}

const FORMATS = ["pdf", "dxf", "md", "json", "html"];
export function orderFiles(spec, { formats = ["pdf", "dxf"], papers = ["a4"], date } = {}) {
  const SF = sharedCode(), O = SF.order, X = SF.buildOrder(spec), id = X.spec.garment, D = O.docModel(X), files = [];
  const text = (name, s) => files.push({ name, bytes: Buffer.from(s, "utf8") });
  for (const f of formats) {
    if (!FORMATS.includes(f)) throw new Error(`no such format: ${f} (one of ${FORMATS.join(", ")})`);
    if (f === "pdf") for (const paper of papers) {
      if (!O.PAPERS[paper]) throw new Error(`no such paper: ${paper} (one of ${Object.keys(O.PAPERS).join(", ")})`);
      const r = O.patternPDF(O.patternModel(X, D), paper); if (r) files.push({ name: `sew-fantasy-${id}-pattern-${paper}.pdf`, bytes: Buffer.from(r.bytes) });
    }
    if (f === "dxf") { const t = O.patternDXF(O.patternModel(X, D), { date }); if (t) text(`sew-fantasy-${id}-pattern.dxf`, t); }
    if (f === "md") text(`sew-fantasy-${id}.md`, O.docMD(D));
    if (f === "json") text(`sew-fantasy-${id}.json`, O.docJSON(D));
    if (f === "html") text(`sew-fantasy-${id}.html`, O.docPage(D));
  }
  return files;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), opt = k => { const a = args.find(x => x.startsWith(`--${k}=`)); return a && a.slice(k.length + 3); };
  const what = args.find(a => !a.startsWith("--"));
  if (!what) { console.error("usage: node tools/pattern.mjs <garment id | spec.json> [--form=w] [--formats=pdf,dxf] [--paper=a4] [--date=YYYY-MM-DD] [--out=dir]"); process.exit(1); }
  let spec;
  if (existsSync(what)) { const j = JSON.parse(readFileSync(what, "utf8")); spec = j.spec || j; }
  else spec = { garment: what, form: opt("form") };
  const out = opt("out") || ".", list = k => opt(k) && opt(k).split(",").filter(Boolean);
  try {
    const files = orderFiles(spec, { formats: list("formats") || undefined, papers: list("paper") || undefined, date: opt("date") });
    mkdirSync(out, { recursive: true });
    for (const f of files) { writeFileSync(join(out, f.name), f.bytes); console.log(`wrote ${join(out, f.name)} (${f.bytes.length} bytes)`); }
  } catch (e) { console.error(e.message); process.exit(1); }
}
