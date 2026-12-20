import http from "node:http";
import path from "node:path";
import fs from "node:fs";
import express from "express";
import { WebSocketServer, WebSocket } from "ws";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import type { GameManager } from "../core/GameManager.js";
import type { Autopilot } from "../core/Autopilot.js";
import type { CreateGameInput, WebGameLink } from "../types.js";
import { fetchOverlay, fetchSchedule } from "../web/WebClient.js";
import { getActiveProduction, productionKeyOf } from "../web/settings.js";
import { auth, CALLBACK_PATH } from "../web/auth.js";
import { handleSceneUpgrade, mountScenes } from "../scenes/routes.js";
import { mountStudio } from "../scenes/studioRoutes.js";

/**
 * Lokální web server Fáze 1A:
 *  - serví dashboard (public/),
 *  - REST pro akce operátora,
 *  - WebSocket pro živé aktualizace stavu (1×/s+ při LIVE).
 */
export function startServer(manager: GameManager, autopilot: Autopilot): void {
  const app = express();
  app.use(express.json({ limit: "1mb" }));
  app.use(express.static(config.paths.public));

  // Overlaye (Vue buildy) servírované z jednoho serveru pod různými cestami.
  // OBS browser source pak míří na http://localhost:<port>/overlay/ingame.
  // Nahrazuje samostatné Vite dev servery (viz docs/ROADMAP.md, Fáze 0).
  mountOverlay(app, "ingame");

  // OBS scény produkce skládané lokálně (SceneHub): /scenes/<twitch|kick>/<scéna>.
  mountScenes(app);
  mountStudio(app);

  app.get("/api/state", (_req, res) => res.json(manager.getState()));

  // Data zápasu pro ingame overlay (týmy, hráči, fáze, obrázky L-Framu).
  // Overlay je na stejném serveru, takže se ptá sem a ne přímo databáze —
  // přihlášení zůstává v agentovi a OBS nemá žádný klíč. Odpověď je z paměti;
  // data se načtou při propojení hry s webem, po zápisu / návratu výsledku
  // a ručně (POST /api/overlay/refresh), ne na časovač.
  app.get("/api/overlay", async (_req, res) => {
    res.json(await overlayContext(manager));
  });
  app.post("/api/overlay/refresh", async (_req, res) => {
    res.json(await overlayContext(manager, true));
  });
  manager.on("update", () => void overlayContext(manager, false, true));
  manager.on("resultSynced", () => void overlayContext(manager, true));
  manager.on("gameReopened", () => void overlayContext(manager, true));
  auth.on("change", () => void overlayContext(manager, false, true));

  // Zkušební pruhy do overlaye (tlačítka v pohledu Overlaye): dashboard sem
  // pošle milník, overlay — náhled i OBS — si ho do sekundy vyzvedne.
  app.post("/api/overlay/test", (req, res) => {
    const banner = req.body as Partial<TestBanner>;
    if (!banner.title || !banner.label) return res.status(400).json({ error: "Chybí text pruhu." });
    testBanners.push({
      seq: ++testSeq,
      at: Date.now(),
      row: typeof banner.row === "string" ? banner.row : "",
      tone: banner.tone === "record" ? "record" : "milestone",
      label: String(banner.label),
      title: String(banner.title),
    });
    while (testBanners.length > 20) testBanners.shift();
    res.json({ ok: true });
  });
  app.get("/api/overlay/test", (req, res) => {
    // Bez `after` (první dotaz po načtení overlaye) jen řekne, kde fronta je,
    // ať refresh v OBS nepřehraje staré zkoušky.
    const after = typeof req.query.after === "string" ? Number(req.query.after) : NaN;
    if (!Number.isFinite(after)) return res.json({ seq: testSeq, banners: [] });
    const fresh = testBanners.filter((b) => b.seq > after && Date.now() - b.at < TEST_BANNER_TTL_MS);
    res.json({ seq: testSeq, banners: fresh });
  });

  // Meta o aplikaci (verze pro roh dashboardu, mock flag).
  app.get("/api/meta", (_req, res) => res.json({ version: config.version, mock: config.mock }));

  // Seznam her ze složky games/ (pro Dashboard: dohrané/čekající).
  app.get("/api/games", (_req, res) => res.json(listGames()));

  app.post("/api/game", (req, res) => {
    try {
      const b = req.body as Partial<CreateGameInput>;
      if (!b.team1 || !b.team2 || !b.gameNumber) {
        return res.status(400).json({ error: "Vyplň team1, team2 a game number." });
      }
      const meta = manager.createGame({
        team1: b.team1,
        team2: b.team2,
        gameNumber: Number(b.gameNumber),
        seriesFormat: b.seriesFormat || "BO5",
        production: b.production,
        team1Side: b.team1Side === "RED" ? "RED" : "BLUE",
        web: parseWebLink(b.web, getActiveProduction()),
      });
      res.json({ ok: true, meta });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });

  app.post("/api/game/winner", (req, res) => {
    try {
      const winner = (req.body?.winner ?? null) as string | null;
      manager.setWinner(winner || null, whichGame(req.body?.which));
      res.json({ ok: true });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  // Přihlášení produkce přes Discord (Supabase Auth, OAuth PKCE).
  app.get("/api/auth", (_req, res) => res.json(auth.getStatus()));
  app.post("/api/auth/login", async (_req, res) => {
    try {
      await auth.startLogin();
      res.json({ ok: true });
    } catch (err) {
      res.status(500).json({ error: (err as Error).message });
    }
  });
  app.post("/api/auth/logout", async (_req, res) => {
    await auth.logout();
    res.json({ ok: true });
  });
  // Návrat z Discordu (loopback redirect): výměna kódu za session.
  app.get(CALLBACK_PATH, async (req, res) => {
    const code = typeof req.query.code === "string" ? req.query.code : "";
    const problem = typeof req.query.error_description === "string" ? req.query.error_description : null;
    if (!code) {
      auth.failLogin(problem ? `Přihlášení se nepovedlo: ${problem}` : "Přihlášení bylo zrušeno.");
      return res.status(400).type("html").send(callbackPage("Přihlášení se nepovedlo", problem ?? "Zkus to v Agentovi znovu.", false));
    }
    try {
      await auth.completeLogin(code);
      res.type("html").send(callbackPage("Přihlášeno", "Přihlášeno, můžeš okno zavřít.", true));
    } catch (err) {
      res.status(400).type("html").send(callbackPage("Přihlášení se nepovedlo", (err as Error).message, false));
    }
  });

  // Produkce vybraná v dashboardu: podle ní autopilot načítá program.
  app.post("/api/production", (req, res) => {
    autopilot.setProduction(productionKeyOf(req.body?.production));
    res.json({ ok: true });
  });

  app.post("/api/autopilot", (req, res) => {
    autopilot.setEnabled(Boolean(req.body?.enabled));
    res.json({ ok: true });
  });

  // Program produkce z webu (New Game — ruční výběr hry z programu).
  app.get("/api/web/schedule", async (req, res) => {
    try {
      const date = typeof req.query.date === "string" ? req.query.date : undefined;
      const production = productionKeyOf(req.query.production) ?? getActiveProduction();
      if (!production) return res.status(400).json({ error: "Vyber produkci." });
      res.json(await fetchSchedule(date, production));
    } catch (err) {
      res.status(502).json({ error: (err as Error).message });
    }
  });

  // Návrat ke hře z programu (Agent ji předčasně ukončil, hra dál běží).
  app.post("/api/game/return", async (req, res) => {
    try {
      const gameId = typeof req.body?.gameId === "string" ? req.body.gameId : "";
      if (!gameId) return res.status(400).json({ error: "Chybí hra." });
      await autopilot.returnToGame(gameId);
      res.json({ ok: true });
    } catch (err) {
      res.status(409).json({ error: (err as Error).message });
    }
  });

  app.post("/api/game/sync", (req, res) => {
    manager.resendResult(whichGame(req.body?.which));
    res.json({ ok: true });
  });

  app.post("/api/game/end", (_req, res) => {
    manager.forceEndGame();
    res.json({ ok: true });
  });

  app.post("/api/export/txt", async (_req, res) => {
    try {
      const result = await manager.exportTxt();
      res.json({ ok: true, ...result });
    } catch (err) {
      res.status(400).json({ error: (err as Error).message });
    }
  });

  const server = http.createServer(app);
  // WebSockety: `/ws` dashboard, `/scenes/ws/…` data OBS scén (scenes/routes.ts).
  const wss = new WebSocketServer({ noServer: true });
  server.on("upgrade", (req, socket, head) => {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname;
    if (pathname === "/ws") wss.handleUpgrade(req, socket, head, (ws) => wss.emit("connection", ws, req));
    else if (!handleSceneUpgrade(req, socket, head)) socket.destroy();
  });

  wss.on("connection", (ws: WebSocket) => {
    ws.send(JSON.stringify({ type: "state", data: manager.getState() }));
  });

  manager.on("update", (state) => {
    const msg = JSON.stringify({ type: "state", data: state });
    for (const ws of wss.clients) {
      if (ws.readyState === WebSocket.OPEN) ws.send(msg);
    }
  });

  server.listen(config.port, "127.0.0.1", () => {
    log.info(`Dashboard běží na  http://localhost:${config.port}`);
    if (config.mock) log.info("MOCK režim aktivní – simuluji hru Ixtal vs Freljord.");
  });
}

function parseWebLink(value: unknown, production: WebGameLink["production"] | null): WebGameLink | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Partial<WebGameLink>;
  if (typeof v.gameId !== "string" || typeof v.matchId !== "string") return null;
  return {
    gameId: v.gameId,
    matchId: v.matchId,
    label: typeof v.label === "string" ? v.label : "",
    ...(production ? { production } : {}),
  };
}

/** Akce vítěze míří na aktuální hru, nebo na předchozí, kterou už autopilot nahradil. */
function whichGame(value: unknown): "current" | "previous" {
  return value === "previous" ? "previous" : "current";
}

/**
 * Načte hry ze složky games/ pro Dashboard. Preferuje confirmed.json (spolehlivé
 * názvy týmů + winner); jinak parsuje název složky a hlídá live_final/export.
 */
interface GameListItem {
  folder: string;
  date: string;
  title: string;
  gameNumber: number | null;
  winner: string | null;
  exported: boolean;
  ended: boolean;
}

function listGames(): GameListItem[] {
  const dir = config.paths.games;
  if (!fs.existsSync(dir)) return [];
  const out: GameListItem[] = [];
  for (const name of fs.readdirSync(dir)) {
    const folder = path.join(dir, name);
    try {
      if (!fs.statSync(folder).isDirectory()) continue;
    } catch {
      continue;
    }
    const date = /^\d{4}-\d{2}-\d{2}/.test(name) ? name.slice(0, 10) : "";
    const exported = fs.existsSync(path.join(folder, "export.txt"));
    const ended = exported || fs.existsSync(path.join(folder, "live_final.json"));
    let title = name;
    let gameNumber: number | null = null;
    let winner: string | null = null;
    try {
      const c = JSON.parse(fs.readFileSync(path.join(folder, "confirmed.json"), "utf8"));
      title = `${c.game.team1} vs ${c.game.team2}`;
      gameNumber = c.game.gameNumber ?? null;
      winner = c.game.winner ?? null;
    } catch {
      // fallback: název složky "YYYY-MM-DD_Team1_Team2_G<n>"
      const m = name.match(/^\d{4}-\d{2}-\d{2}_(.+)_G(\d+)(?:_ILT-.+)?$/);
      if (m) {
        title = m[1].replace(/_/g, " ");
        gameNumber = Number(m[2]);
      }
    }
    out.push({ folder: name, date, title, gameNumber, winner, exported, ended });
  }
  // nejnovější první (podle názvu složky = datum + pořadí)
  out.sort((a, b) => b.folder.localeCompare(a.folder));
  return out;
}

/** Zkušební pruh přes řádek hráče; `row` je `blue-0` … `red-4`, prázdný = náhodný řádek. */
interface TestBanner {
  seq: number;
  at: number;
  row: string;
  tone: "milestone" | "record";
  label: string;
  title: string;
}
const TEST_BANNER_TTL_MS = 10_000;
const testBanners: TestBanner[] = [];
let testSeq = 0;

/**
 * Data pro overlay aktuální hry, držená v paměti.
 *
 * Overlay se místního serveru ptá často, ale databáze se oslovuje jen při
 * události: hra se propojí s webem (nový `gameId`), přihlášení se obnoví,
 * výsledek se zapíše nebo hra znovu otevře, nebo ručně. Když načtení selže,
 * vrátí se poslední známá data té hry — overlay uprostřed hry nemá přijít
 * o názvy týmů kvůli výpadku sítě. Bez hry napojené na web je odpověď
 * `{ context: null }` a overlay jede jen z LeagueBroadcastu jako dřív.
 *
 * Nenačtená data (výpadek) se zkusí znovu nejdřív za `RETRY_MS`, a to jen
 * když si o ně overlay zrovna řekne — žádný časovač.
 */
const RETRY_MS = 10_000;
let overlayCache: { gameId: string; context: unknown } | null = null;
let overlayLastAttempt: { gameId: string; at: number; failed: boolean } | null = null;
let overlayLoading: Promise<void> | null = null;

/**
 * @param force načíst znovu i když je hra v paměti
 * @param quiet nic nevracet (jen případně načíst na pozadí) — volá se při změně stavu
 */
async function overlayContext(
  manager: GameManager,
  force = false,
  quiet = false,
): Promise<{ context: unknown; stale?: boolean }> {
  const web = manager.currentSession()?.meta.web;
  if (!web) return { context: null };
  const production = web.production ?? getActiveProduction();
  if (!production) return { context: overlayCache?.gameId === web.gameId ? overlayCache.context : null };

  const cached = overlayCache?.gameId === web.gameId;
  const last = overlayLastAttempt?.gameId === web.gameId ? overlayLastAttempt : null;
  const retryDue = !last || (last.failed && Date.now() - last.at >= RETRY_MS);
  // Nová hra nebo ruční / událostní obnovení; po neúspěchu jen v odstupu.
  const need = force || (!cached && retryDue) || (cached && !last);

  if (need && auth.isReady() && !overlayLoading) {
    overlayLoading = (async () => {
      try {
        const context = await fetchOverlay(web.gameId, production);
        overlayCache = { gameId: web.gameId, context };
        overlayLastAttempt = { gameId: web.gameId, at: Date.now(), failed: false };
      } catch (error) {
        overlayLastAttempt = { gameId: web.gameId, at: Date.now(), failed: true };
        log.warn(`Data pro overlay se nepodařilo načíst: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        overlayLoading = null;
      }
    })();
  }
  if (quiet) return { context: null };
  if (overlayLoading && !cached) await overlayLoading;
  else if (overlayLoading && force) await overlayLoading;

  const fresh = overlayCache?.gameId === web.gameId ? overlayCache : null;
  const failedNow = overlayLastAttempt?.gameId === web.gameId && overlayLastAttempt.failed;
  if (fresh) return failedNow ? { context: fresh.context, stale: true } : { context: fresh.context };
  return { context: null };
}

/** Malá stránka po návratu z Discordu (otevře se v prohlížeči). */
function callbackPage(title: string, text: string, ok: boolean): string {
  const esc = (value: string) => value.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c] as string);
  return `<!doctype html><html lang="cs"><meta charset="utf-8"><title>${esc(title)}</title>
<body style="margin:0;display:grid;place-items:center;min-height:100vh;background:#0f0f14;color:#eee;font-family:system-ui,sans-serif">
<div style="text-align:center;padding:2rem"><h1 style="color:${ok ? "#4ade80" : "#f87171"};margin:0 0 .5rem">${esc(title)}</h1>
<p style="margin:0;opacity:.8">${esc(text)}</p></div></body></html>`;
}

/**
 * Připojí jeden zbuilděný overlay na `/overlay/<name>`.
 * Overlay musí být postavený s relativním `base` ('./'), aby cesty k assetům
 * fungovaly pod podcestou. Pokud build chybí, cesta vrací 404 s nápovědou
 * (místo tichého selhání), viz docs/ROADMAP.md, Fáze 0.
 */
function mountOverlay(app: express.Express, name: string): void {
  const dir = path.join(config.paths.overlays, name);
  const mount = `/overlay/${name}`;
  if (fs.existsSync(path.join(dir, "index.html"))) {
    app.use(mount, express.static(dir));
    log.info(`Overlay '${name}' na  http://localhost:${config.port}${mount}`);
  } else {
    app.get(mount, (_req, res) =>
      res.status(404).type("text").send(
        `Overlay '${name}' není zbuilděný.\nSpusť:  npm run build:overlays\n(hledám index.html v ${dir})`,
      ),
    );
    log.warn(`Overlay '${name}' chybí (${dir}) – spusť 'npm run build:overlays'.`);
  }
}
