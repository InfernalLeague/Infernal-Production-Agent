import fs from "node:fs";
import path from "node:path";
import type express from "express";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import { auth } from "../web/auth.js";
import { sceneBuildInfo, scenesBuilt, scenesDir } from "./sceneBundle.js";
import { sceneHub } from "./SceneHub.js";
import { isPlatform, PLATFORM_PRODUCTION } from "./signals.js";

/**
 * Produkční studio v Agentovi (dřív `/production/<platforma>` na webu).
 *
 *  - `/studio`                    → studio Twitche
 *  - `/studio/<twitch|kick>`      stránka studia (`?demo=1` zkušební data)
 *  - `/api/studio/<platforma>`    data studia (jako producent přihlášený v Agentovi)
 *  - `/podcast`                   podcast studio (dřív `/podcast` na webu)
 *  - `/api/podcast`               data podcast studia
 *  - `POST /api/studio/action`    server akce webu (most z komponent obou studií)
 *
 * Studio čte a zapisuje přímo do databáze jako přihlášený producent, tytéž
 * RPC jako dřív web. Web se při ovládání vůbec nevolá — s jedinou výjimkou:
 * název streamu z podcast studia (Twitch API s tokenem kanálu má jen web).
 *
 * Do studií smí kdokoli přihlášený v Agentovi, i bez role produkce
 * (podcaster); kdo co smí, hlídá databáze jako na webu.
 */
export function mountStudio(app: express.Express): void {
  if (!scenesBuilt()) {
    app.use(["/studio", "/api/studio", "/podcast", "/api/podcast"], (_req, res) =>
      res.status(404).type("text").send("Studio není zbuilděné — spusť 'npm run build:scenes'."),
    );
    return;
  }

  const stamp = encodeURIComponent(sceneBuildInfo().builtAt ?? String(Date.now()));
  const page = (file: string) =>
    fs
      .readFileSync(path.join(scenesDir(), file), "utf8")
      .replace(/(\/scenes\/assets\/[\w./-]+\.(?:js|css))"/g, `$1?v=${stamp}"`);
  const shell = page("studio.html");
  const podcastShell = page("podcast.html");

  app.get("/studio", (_req, res) => res.redirect("/studio/twitch"));

  app.get("/studio/:platform", (req, res) => {
    const { platform } = req.params;
    if (!isPlatform(platform)) return res.status(404).type("text").send("Neznámá platforma (twitch | kick).");
    const boot = JSON.stringify({ platform, demo: req.query.demo === "1" }).replace(/</g, "\\u003c");
    res
      .type("html")
      .set("Cache-Control", "no-store")
      .send(shell.replace("<!--STUDIO_BOOT-->", `<script>window.__STUDIO__=${boot}</script>`));
  });

  app.get("/api/studio/:platform", async (req, res) => {
    const { platform } = req.params;
    if (!isPlatform(platform)) return res.status(404).json({ error: "Neznámá platforma." });
    try {
      const bundle = await sceneHub.studioBundle();
      if (!auth.sessionClient()) bundle.forgetCurrentUser();
      res.set("Cache-Control", "no-store").json(
        await bundle.loadStudio(PLATFORM_PRODUCTION[platform], { demo: req.query.demo === "1" }),
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log.warn(`Studio (${platform}): ${message}`);
      res.status(500).json({ error: message });
    }
  });

  // Jen z vlastní stránky studia: hlavička, kterou cizí web bez CORS
  // nepošle, a adresa Agenta (proti DNS rebindingu).
  const localHosts = new Set([`127.0.0.1:${config.port}`, `localhost:${config.port}`]);

  app.post("/api/studio/action", async (req, res) => {
    if (req.get("X-Infernal-Studio") !== "1" || !localHosts.has(req.get("host") ?? "")) {
      return res.status(403).json({ error: "Akce studia jdou jen ze studia v Agentovi." });
    }
    const { module, name, args } = (req.body ?? {}) as { module?: unknown; name?: unknown; args?: unknown };
    if (typeof module !== "string" || typeof name !== "string" || !Array.isArray(args)) {
      return res.status(400).json({ error: "Chybná akce." });
    }
    try {
      const bundle = await sceneHub.studioBundle();
      const actions = Object.hasOwn(bundle.STUDIO_ACTIONS, module) ? bundle.STUDIO_ACTIONS[module] : undefined;
      const action = actions && Object.hasOwn(actions, name) ? actions[name] : undefined;
      if (typeof action !== "function") return res.status(404).json({ error: `Akce ${module}#${name} ve studiu není.` });
      if (!auth.sessionClient()) return res.status(401).json({ error: "Nejsi v Agentovi přihlášený." });

      const result: unknown = await (action as (...input: unknown[]) => Promise<unknown>)(...args);
      if (!/^(search|heartbeat)/.test(name)) log.info(`Studio: ${name}`);
      res.json({ result: result ?? null });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log.warn(`Studio: akce ${name} selhala: ${message}`);
      res.status(500).json({ error: message });
    }
  });

  app.get("/podcast", (_req, res) => {
    res.type("html").set("Cache-Control", "no-store").send(podcastShell);
  });

  app.get("/api/podcast", async (_req, res) => {
    try {
      const bundle = await sceneHub.studioBundle();
      if (!auth.sessionClient()) bundle.forgetCurrentUser();
      res.set("Cache-Control", "no-store").json(await bundle.loadPodcastStudio());
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log.warn(`Podcast studio: ${message}`);
      res.status(500).json({ error: message });
    }
  });

  log.info(`Studio produkce na  http://127.0.0.1:${config.port}/studio, podcast na /podcast`);
}
