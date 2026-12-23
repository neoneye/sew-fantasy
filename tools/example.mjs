// Puts exported mannequins among the examples on Home: each one in the file is added to parts/shared-09g-examples.js, or
// takes the place of the example with the same name.
//
//   node tools/example.mjs mannequin.json          add or replace
//   node tools/example.mjs --remove "Its name"     take one out
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { assemble } from "../assemble.mjs";

const part = fileURLToPath(new URL("../parts/shared-09g-examples.js", import.meta.url));
const SF = new Function(`${assemble().match(/<script id="shared-code">([\s\S]*?)<\/script>/)[1]}; return SF;`)();
const idOf = name => name.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "example";
const [arg, name] = process.argv.slice(2);
if (!arg || (arg === "--remove" && !name)) { console.error("usage: node tools/example.mjs mannequin.json | --remove \"Its name\""); process.exit(1); }

let list = SF.EXAMPLES;
if (arg === "--remove") {
  if (!list.some(e => e.id === idOf(name))) { console.error(`no example called ${name}`); process.exit(1); }
  list = list.filter(e => e.id !== idOf(name)); console.log(`removed ${name}`);
} else for (const m of SF.mannequinRead(readFileSync(arg, "utf8"))) {
  if (!m.picture) { console.error(`${m.name}: no picture; open it on the page, save it and export it again`); process.exit(1); }
  const e = { id: idOf(m.name), ...m }, at = list.findIndex(x => x.id === e.id);
  list = at < 0 ? [...list, e] : list.map((x, i) => i === at ? e : x); console.log(`${at < 0 ? "added" : "replaced"} ${m.name}`);
}
// written so that neither the page's HTML nor Jekyll sees anything of its own in it
const line = e => JSON.stringify(e).replace(/</g, "\\u003c").replace(/\{(?=[{%])/g, "\\u007b");
const src = readFileSync(part, "utf8"), head = src.slice(0, src.indexOf("  SF.EXAMPLES = ["));
writeFileSync(part, `${head}  SF.EXAMPLES = [\n${list.map(e => `    ${line(e)},\n`).join("")}  ];\n`);
