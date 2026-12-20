// Jednorázově stáhne fonty scén (Barlow, Barlow Condensed — SIL OFL) z Google
// Fonts do scenes-src/fonts a vygeneruje k nim fonts.css. Web je bere přes
// next/font (stejné řezy a podmnožiny, viz src/app/layout.tsx webu); Agent je
// má v repu, aby build scén i OBS jely bez internetu.
//
// Spouští se jen při změně řezů:  node scripts/fetch-scene-fonts.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.resolve(__dirname, "..", "scenes-src", "fonts");

// Stejné řezy jako next/font v layoutu webu.
const FAMILIES = [
  "family=Barlow:wght@300;400;500;600;700",
  "family=Barlow+Condensed:ital,wght@0,700;0,900;1,700;1,900",
];
const SUBSETS = new Set(["latin", "latin-ext"]);
// Moderní prohlížeč → Google vrátí woff2 rozdělené podle podmnožin.
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";

const url = `https://fonts.googleapis.com/css2?${FAMILIES.join("&")}&display=swap`;
const css = await (await fetch(url, { headers: { "User-Agent": UA } })).text();

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// Bloky ve tvaru  /* latin-ext */ @font-face { … }
const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]*})/g)];
let out = "/* Vygenerováno scripts/fetch-scene-fonts.mjs — neupravovat ručně. */\n";
let count = 0;
for (const [, subset, block] of blocks) {
  if (!SUBSETS.has(subset)) continue;
  const family = block.match(/font-family:\s*'([^']+)'/)[1];
  const style = block.match(/font-style:\s*(\w+)/)[1];
  const weight = block.match(/font-weight:\s*(\d+)/)[1];
  const src = block.match(/url\((https:[^)]+\.woff2)\)/)[1];
  const file = `${family.replace(/\s+/g, "")}-${weight}${style === "italic" ? "i" : ""}-${subset}.woff2`;
  const bytes = Buffer.from(await (await fetch(src)).arrayBuffer());
  fs.writeFileSync(path.join(OUT, file), bytes);
  out += `${block.replace(/url\([^)]+\)/, `url(./${file})`)}\n`;
  count++;
}
fs.writeFileSync(path.join(OUT, "fonts.css"), out);
console.log(`[fonts] ${count} souborů → ${OUT}`);
