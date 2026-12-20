// Zbalí OBS scény, produkční a podcast studio z webu Infernal League do <agent>/scenes-dist
// a nainstaluje je do overlays/scenes (scripts/install-scenes.mjs), odkud je
// Agent servíruje (/scenes/<twitch|kick>/<scéna>, /studio/<twitch|kick>).
//
// Nic se nepíše podruhé: renderer scén (SceneRenderer + CSS moduly), datová
// vrstva (loadSceneData) i komponenty studia (LiveContext, Commentators…)
// se berou přímo ze zdrojáků webu v sousedním repu.
//
// scenes-dist/ je v gitu: je to snímek webu, ze kterého staví release v CI
// (web je soukromé repo a CI se k němu nedostane). Po změně scén nebo studia
// na webu: `npm run build:scenes`, commit scenes-dist a release Agenta.
// Commit webu, ze kterého snímek vznikl, leží v scenes-dist/build.json.
//
//   app.js, app.css        klient scén pro OBS browser source
//   studio.js, studio.css  klient produkčního studia
//   podcast.js, podcast.css klient podcast studia
//   data.mjs               data scén a studia + server akce (Node, v Agentovi)
//   index.html, studio.html, podcast.html, fonts/
//
// Cesta k webu: INFERNAL_WEB_DIR, jinak ../Infernal-League vedle Agenta.

import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as esbuild from "esbuild";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AGENT_ROOT = path.resolve(__dirname, "..");
const SRC = path.join(AGENT_ROOT, "scenes-src");
const OUT = path.join(AGENT_ROOT, "scenes-dist");
const WEB = path.resolve(process.env.INFERNAL_WEB_DIR ?? path.join(AGENT_ROOT, "..", "Infernal-League"));
const WEB_SRC = path.join(WEB, "src");
const WEB_MODULES = path.join(WEB, "node_modules");

function fail(message) {
  console.error(`[build-scenes] ${message}`);
  process.exit(1);
}

if (!fs.existsSync(path.join(WEB_SRC, "components", "broadcast", "SceneRenderer.tsx"))) {
  fail(`Web Infernal League nenalezen v ${WEB} (nastav INFERNAL_WEB_DIR).`);
}
if (!fs.existsSync(path.join(WEB_MODULES, "react"))) {
  fail(`Ve webu chybí node_modules (${WEB_MODULES}) — spusť tam 'npm install'.`);
}

/** `@/…` → zdrojáky webu (jako paths v tsconfigu webu). */
const webAlias = {
  name: "web-alias",
  setup(build) {
    build.onResolve({ filter: /^@\// }, (args) =>
      build.resolve(`./${args.path.slice(2)}`, { resolveDir: WEB_SRC, kind: args.kind }),
    );
  },
};

/** Náhrada modulů podle mapy `id → soubor v scenes-src/shims`. */
function shims(name, map) {
  const filter = new RegExp(`^(${Object.keys(map).map((key) => key.replace(/[/.]/g, "\\$&")).join("|")})$`);
  return {
    name,
    setup(build) {
      build.onResolve({ filter }, (args) => ({ path: path.join(SRC, "shims", map[args.path]) }));
    },
  };
}

/** Náhrady Next.js a serverových klientů webu pro běh v Agentovi (Node). */
const serverShims = shims("server-shims", {
  "server-only": "server-only.ts",
  "next/cache": "next-cache.ts",
  "next/headers": "next-headers.ts",
  "next/constants": "next-constants.ts",
  "next/navigation": "next-navigation-server.ts",
  "@/lib/supabase/server": "supabase-server.ts",
  "@/lib/auth": "auth.ts",
});

/** Náhrady Next.js pro komponenty studia v prohlížeči. */
const clientShims = shims("client-shims", {
  "next/navigation": "next-navigation-client.ts",
  "next/link": "next-link.tsx",
});

const USE_SERVER = /^\s*(\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*["']use server["']/;

/**
 * Server Actions (`"use server"`) v klientu.
 *
 * Next.js z nich pro prohlížeč dělá jen odkazy na volání serveru. Tady
 * stejně: `bridge` = volání jde přes lokální server Agenta (studio), bez
 * mostu funkce jen hlásí, že tu server akce nejsou (scény v OBS nic nevolají).
 */
function serverActions(bridge) {
  return {
    name: "server-actions",
    setup(build) {
      build.onLoad({ filter: /\.(ts|tsx)$/ }, async (args) => {
        if (!args.path.startsWith(WEB_SRC)) return undefined;
        const source = await fs.promises.readFile(args.path, "utf8");
        if (!USE_SERVER.test(source)) return undefined;
        const module = path.relative(WEB_SRC, args.path).replace(/\\/g, "/").replace(/\.(ts|tsx)$/, "");
        const names = [
          ...source.matchAll(/^export\s+(?:async\s+)?(?:function\*?|const|let)\s+([A-Za-z_$][\w$]*)/gm),
        ].map((match) => match[1]);
        const head = bridge
          ? `import { callStudioAction } from ${JSON.stringify(path.join(SRC, "studio-bridge.ts"))};\n`
          : "";
        const body = names
          .map((name) =>
            bridge
              ? `export async function ${name}(...args) { return callStudioAction(${JSON.stringify(module)}, ${JSON.stringify(name)}, args); }`
              : `export async function ${name}() { throw new Error("Server akce '${name}' v OBS scéně není."); }`,
          )
          .join("\n");
        return { contents: head + (body || "export {};"), loader: "ts", resolveDir: SRC };
      });
    },
  };
}

/** Klient nesmí táhnout nic dalšího z Next.js — skládá se bez něj. */
const noNextInClient = {
  name: "no-next-in-client",
  setup(build) {
    build.onResolve({ filter: /^(next\/|next$|server-only$)/ }, (args) => ({
      errors: [{ text: `Klient importuje '${args.path}' (${args.importer}). Musí jít vykreslit bez Next.js.` }],
    }));
  },
};

const common = {
  bundle: true,
  logLevel: "warning",
  nodePaths: [WEB_MODULES],
  absWorkingDir: AGENT_ROOT,
  legalComments: "none",
};

const browser = {
  ...common,
  outdir: OUT,
  platform: "browser",
  format: "iife",
  target: ["chrome118"],
  jsx: "automatic",
  // Bez přejmenování identifikátorů: třídy CSS modulů zůstanou čitelné
  // (`overlay_brandName`) a nemůžou se srazit s globálními třídami webu.
  minifyWhitespace: true,
  minifySyntax: true,
  sourcemap: false,
  loader: { ".module.css": "local-css", ".css": "css", ".svg": "file", ".png": "file", ".woff2": "file" },
  define: { "process.env.NODE_ENV": '"production"' },
};

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

console.log(`[build-scenes] web: ${WEB}`);

// 1) Scény pro OBS (prohlížeč, React z webu, CSS moduly).
await esbuild.build({
  ...browser,
  entryPoints: { app: path.join(SRC, "client.tsx") },
  plugins: [noNextInClient, serverActions(false), webAlias],
});

// 2) Produkční a podcast studio (prohlížeč; server akce přes most do Agenta).
await esbuild.build({
  ...browser,
  entryPoints: { studio: path.join(SRC, "studio-client.tsx"), podcast: path.join(SRC, "podcast-client.tsx") },
  plugins: [clientShims, noNextInClient, serverActions(true), webAlias],
});

// 3) Data scén a studia + server akce pro Node (běží v procesu Agenta).
await esbuild.build({
  ...common,
  entryPoints: [path.join(SRC, "server.ts")],
  outfile: path.join(OUT, "data.mjs"),
  platform: "node",
  format: "esm",
  target: ["node20"],
  sourcemap: false,
  // supabase-js se nebalí: klienty dodává Agent, bundle volá jen jejich metody.
  external: ["@supabase/supabase-js", "@supabase/ssr"],
  plugins: [serverShims, webAlias],
});

// Bundle nesmí za běhu nic importovat z node_modules — v zabalené aplikaci
// leží v resources/overlays, odkud by importy nenašly.
const data = fs.readFileSync(path.join(OUT, "data.mjs"), "utf8");
const bareImports = [...data.matchAll(/^import\s.*?from\s+["']([^"'.][^"']*)["']/gm)]
  .map((match) => match[1])
  .filter((name) => !name.startsWith("node:"));
if (bareImports.length > 0) fail(`data.mjs importuje balíčky za běhu: ${[...new Set(bareImports)].join(", ")}`);

// 4) Stránky a fonty.
fs.copyFileSync(path.join(SRC, "index.html"), path.join(OUT, "index.html"));
fs.copyFileSync(path.join(SRC, "studio.html"), path.join(OUT, "studio.html"));
fs.copyFileSync(path.join(SRC, "podcast.html"), path.join(OUT, "podcast.html"));
fs.cpSync(path.join(SRC, "fonts"), path.join(OUT, "fonts"), { recursive: true });

let commit = null;
try {
  commit = execSync("git rev-parse --short HEAD", { cwd: WEB, encoding: "utf8" }).trim();
  if (execSync("git status --porcelain -- src", { cwd: WEB, encoding: "utf8" }).trim()) commit += "+změny";
} catch {
  // web bez gitu — build.json bez commitu
}
fs.writeFileSync(
  path.join(OUT, "build.json"),
  `${JSON.stringify({ builtAt: new Date().toISOString(), webCommit: commit }, null, 2)}\n`,
);

console.log(`[build-scenes] Hotovo → ${OUT} (web ${commit ?? "bez gitu"})`);

// Rovnou nainstalovat do overlays/scenes, ať jde Agent hned spustit.
await import("./install-scenes.mjs");
