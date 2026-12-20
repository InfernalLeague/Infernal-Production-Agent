// Zkopíruje snímek scén a studia (scenes-dist/, v gitu) do overlays/scenes,
// odkud ho Agent servíruje a odkud ho electron-builder bere do installeru.
// Web Infernal League k tomu potřeba není — proto to jde i v CI.
// Nový snímek z webu vyrobí `npm run build:scenes`.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AGENT_ROOT = path.resolve(__dirname, "..");
const SRC = path.join(AGENT_ROOT, "scenes-dist");
const DEST = path.join(AGENT_ROOT, "overlays", "scenes");

const required = ["index.html", "studio.html", "podcast.html", "app.js", "studio.js", "podcast.js", "data.mjs", "build.json"];
const missing = required.filter((file) => !fs.existsSync(path.join(SRC, file)));
if (missing.length > 0) {
  console.error(`[install-scenes] Ve scenes-dist chybí ${missing.join(", ")} — spusť 'npm run build:scenes' (potřebuje web vedle Agenta).`);
  process.exit(1);
}

fs.rmSync(DEST, { recursive: true, force: true });
fs.mkdirSync(path.dirname(DEST), { recursive: true });
fs.cpSync(SRC, DEST, { recursive: true });

const build = JSON.parse(fs.readFileSync(path.join(SRC, "build.json"), "utf8"));
console.log(`[install-scenes] scény a studio → ${DEST} (web ${build.webCommit ?? "?"}, ${build.builtAt})`);
