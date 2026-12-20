import fs from "node:fs";
import path from "node:path";
import express from "express";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import { ImageCache } from "./imageCache.js";
import { allowedImageHosts, isCacheableImage } from "./rewriteImages.js";
import { sceneHub } from "./SceneHub.js";
import { loadSceneBundle, sceneBuildInfo, scenesBuilt, scenesDir } from "./sceneBundle.js";
import { isPlatform, PLATFORM_PRODUCTION, type Platform } from "./signals.js";

/**
 * Lokální OBS scény na `http://127.0.0.1:<port>/scenes/<twitch|kick>/<scéna>`.
 *
 *  - `/scenes`                        přehled adres pro OBS
 *  - `/scenes/<platforma>/<scéna>`    stránka scény (browser source)
 *  - `/scenes/events/…`               SSE s daty scény (posílá SceneHub)
 *  - `/scenes/api/…`                  aktuální data scény (ladění)
 *  - `/scenes/assets/…`               zbalený renderer webu (app.js, app.css, fonty)
 *  - `/scenes/img?u=…`, `/img/…`      obrázky z diskové keše
 *
 * Query jako na webu: `?preview=1` náhled s upozorněními, `?demo=1`
 * zkušební split (jen s přihlášeným producentem).
 */
const SLUG = /^[a-z][a-z-]{1,40}$/;

export function mountScenes(app: express.Express): void {
  const dir = scenesDir();
  const images = new ImageCache(path.join(config.paths.data, "scene-cache", "img"));
  const allowed = allowedImageHosts({ webUrl: config.webUrl, supabaseUrl: config.supabase.url });

  if (!scenesBuilt()) {
    log.warn(`OBS scény nejsou zbuilděné (${dir}) – spusť 'npm run build:scenes'.`);
    app.use("/scenes", (_req, res) =>
      res.status(404).type("text").send(
        `OBS scény nejsou zbuilděné.\nSpusť:  npm run build:scenes  (potřebuje web Infernal League vedle Agenta)\n(hledám ${dir})`,
      ),
    );
    return;
  }

  const build = sceneBuildInfo();
  // Verze buildu v adresách assetů: OBS si je drží v keši, po aktualizaci
  // Agenta ale musí vzít nový renderer (k novému data.mjs).
  const stamp = encodeURIComponent(build.builtAt ?? String(Date.now()));
  const shell = fs
    .readFileSync(path.join(dir, "index.html"), "utf8")
    .replace(/(\/scenes\/assets\/[\w./-]+\.(?:js|css))"/g, `$1?v=${stamp}"`);
  log.info(`OBS scény na  http://127.0.0.1:${config.port}/scenes  (web ${build.webCommit ?? "?"})`);

  // Renderer: soubory buildu, ne data.mjs (ten běží v Agentovi, ne v OBS).
  app.use(
    "/scenes/assets",
    (req, res, next) => (req.path.endsWith(".mjs") || req.path === "/index.html" ? res.status(404).end() : next()),
    express.static(dir, { maxAge: "1h" }),
  );

  // Obrázky scén z diskové keše.
  const serveImage = async (url: string, res: express.Response) => {
    if (!isCacheableImage(url, allowed)) return res.status(400).type("text").send("Tenhle obrázek scény nekešují.");
    try {
      const image = await images.get(url);
      res.set("Cache-Control", "public, max-age=86400").type(image.type).sendFile(image.file);
    } catch (error) {
      const stale = images.stale(url);
      if (stale) return res.type(stale.type).sendFile(stale.file);
      log.warn(`Obrázek scény se nepodařilo stáhnout (${url}): ${(error as Error).message}`);
      res.status(502).end();
    }
  };
  app.get("/scenes/img", (req, res) => {
    const url = typeof req.query.u === "string" ? req.query.u : "";
    void serveImage(url, res);
  });
  // Komponenty webu mají některé obrázky napevno (`/img/roles/top.png`).
  app.get(/^\/img\/.+\.(png|jpe?g|webp|gif|svg)$/i, (req, res) => {
    void serveImage(`${config.webUrl}${req.path}`, res);
  });

  const target = (req: express.Request) => {
    const platform = String(req.params.platform);
    const slug = String(req.params.slug);
    if (!isPlatform(platform) || !SLUG.test(slug)) return null;
    return { platform, slug, production: PLATFORM_PRODUCTION[platform as Platform], demo: req.query.demo === "1" };
  };

  // Data přes SSE: hned aktuální stav, pak každá změna.
  app.get("/scenes/events/:platform/:slug", async (req, res) => {
    const t = target(req);
    const scene = t ? await sceneHub.sceneOf(t.slug) : null;
    if (!t || !scene) return res.status(404).end();
    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    });
    res.write("retry: 2000\n\n");
    await sceneHub.attach(t.production, scene, t.demo, res);
  });

  app.get("/scenes/api/:platform/:slug", async (req, res) => {
    const t = target(req);
    const scene = t ? await sceneHub.sceneOf(t.slug) : null;
    if (!t || !scene) return res.status(404).json({ error: "Neznámá scéna." });
    res.json({ scene, ...(await sceneHub.snapshot(t.production, scene, t.demo)) });
  });

  app.get("/scenes/:platform/:slug", async (req, res, next) => {
    const t = target(req);
    if (!t) return next();
    const scene = await sceneHub.sceneOf(t.slug);
    if (!scene) return res.status(404).type("text").send(`Neznámá scéna '${t.slug}'.`);
    const boot = { platform: t.platform, slug: t.slug, scene, preview: req.query.preview === "1", demo: t.demo };
    // `<` escapovaný, ať data nemůžou ukončit <script>.
    const script = `<script>window.__SCENE__=${JSON.stringify(boot).replace(/</g, "\\u003c")}</script>`;
    res.set("Cache-Control", "no-store").type("html").send(shell.replace("<!--SCENE_BOOT-->", script));
  });

  app.get("/scenes", async (_req, res) => {
    const { SCENE_SLUGS } = await loadSceneBundle();
    res.type("html").send(indexPage(SCENE_SLUGS, build.webCommit, build.builtAt));
  });
}

function esc(value: string): string {
  return value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
}

/** Přehled adres pro OBS — zkopírovat do Browser Source. */
function indexPage(slugs: readonly string[], commit: string | null, builtAt: string | null): string {
  const base = `http://127.0.0.1:${config.port}`;
  const rows = (platform: Platform) =>
    slugs
      .map((slug) => {
        const url = `${base}/scenes/${platform}/${slug}`;
        return `<tr><td>${esc(slug)}</td><td><code>${esc(url)}</code></td><td><a href="${esc(url)}?preview=1" target="_blank">náhled</a></td></tr>`;
      })
      .join("");
  return `<!doctype html><html lang="cs"><meta charset="utf-8"><title>OBS scény · Infernal Production Agent</title>
<body style="margin:0;padding:32px;background:#0f0f14;color:#eee;font:15px/1.5 system-ui,sans-serif">
<h1 style="margin:0 0 4px">OBS scény</h1>
<p style="margin:0 0 24px;opacity:.7">Browser Source 1920 × 1080. Scény skládá Agent z dat ligy; web ani Supabase OBS nezatěžuje.
Build z webu ${esc(commit ?? "?")}${builtAt ? `, ${esc(builtAt.slice(0, 16).replace("T", " "))}` : ""}.</p>
${(["twitch", "kick"] as Platform[])
  .map(
    (platform) => `<h2>${platform === "twitch" ? "Twitch (produkce 1)" : "Kick (produkce 2)"}</h2>
<table style="border-collapse:collapse">${rows(platform)}</table>`,
  )
  .join("")}
<style>td{padding:4px 16px 4px 0}code{user-select:all}a{color:#f59e0b}</style></body></html>`;
}
