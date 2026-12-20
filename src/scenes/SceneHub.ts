import { createClient, type RealtimeChannel, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import { auth } from "../web/auth.js";
import { rewriteImages } from "./rewriteImages.js";
import { loadSceneBundle, type ProgramState, type SceneBundle, type SceneData } from "./sceneBundle.js";
import { signalTouchesScene } from "./signals.js";

/**
 * SceneHub — OBS scény produkce skládané lokálně v Agentovi.
 *
 * Na webu si každý browser source v OBS skládá scénu sám: po každém signálu
 * z databáze (a pojistně jednou za minutu) server webu znovu načte všechna
 * data scény ze Supabase. Tady to dělá Agent jednou za všechny zdroje téže
 * scény a OBS dostane hotová data přes WebSocket (`/scenes/ws/…`). Web ani
 * Supabase tím OBS nezatěžuje; posílá se jen to, co se opravdu změnilo.
 *
 * Signál je tentýž realtime broadcast `overlay:<produkce>`, na který čeká
 * `OverlayLive` webu, se stejným filtrem scén (signals.ts) a stejným
 * rozestupem překreslení. `refresh_token` (Force refresh ze studia)
 * znovu načte stránku scény v OBS.
 *
 * Data se čtou anonymním klientem — stejně jako browser source na webu,
 * takže na obraz nemůže projít nic, co RLS nepustí anonymovi, a scény jedou
 * i bez přihlášení. Přihlášený producent zastoupí service roli webu tam, kde
 * ji web používá (hovery draftu, soupiska šampiona) a ve zkušebním režimu.
 */

/** Nejkratší rozestup dvou překreslení jedné scény (jako `OverlayLive`). */
const REFRESH_GAP_MS = 1500;
/** Pojistné načtení bez signálu — data bez triggeru (casteři, podporovatelé). */
const FALLBACK_REFRESH_MS = 5 * 60_000;
const FALLBACK_SPREAD_MS = 30_000;
/** Ping WebSocketu, ať spojení s OBS nic po cestě nezavře. */
const HEARTBEAT_MS = 25_000;
/** Za jak dlouho po odchodu posledního zdroje se scéna zapomene. */
const IDLE_DROP_MS = 10 * 60_000;
/** Okno, ve kterém se souběžná stejná čtení sloučí do jednoho dotazu. */
const SHARED_READ_WINDOW_MS = 300;

/** 1 = Twitch, 2 = Kick, 0 = podcast (kanál `podcast`, bez programu produkce). */
type Production = 0 | 1 | 2;
export const PODCAST = 0 as const;

type Message =
  | { type: "data"; version: number; data: SceneData }
  | { type: "reload" }
  | { type: "error"; message: string };

interface Entry {
  key: string;
  production: Production;
  scene: string;
  demo: boolean;
  json: string | null;
  data: SceneData | null;
  version: number;
  clients: Set<SceneClient>;
  loading: Promise<void> | null;
  /** Další načtení je potřeba hned po tom, které právě běží. */
  dirty: boolean;
  lastRefresh: number;
  pending: ReturnType<typeof setTimeout> | null;
  fallback: ReturnType<typeof setTimeout> | null;
  lastError: string | null;
  idleSince: number | null;
}

/**
 * Sloučení souběžných stejných GETů anonymního klienta (port
 * `sharedReadFetch` z webu): Waiting a Standings po stejném signálu chtějí
 * tutéž tabulku — do databáze jde jen jeden dotaz. Nic se neukládá.
 */
function sharedReadFetch(): typeof fetch {
  const reads = new Map<string, { at: number; response: Promise<{ status: number; statusText: string; headers: [string, string][]; body: ArrayBuffer }> }>();
  return async (input, init) => {
    const request = input instanceof Request ? input : null;
    const method = (init?.method ?? request?.method ?? "GET").toUpperCase();
    if (method !== "GET" || init?.signal) return fetch(input, init);
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const key = `${url}\n${[...new Headers(init?.headers ?? request?.headers)].sort().join("\n")}`;
    const now = Date.now();
    let shared = reads.get(key);
    if (!shared || now - shared.at > SHARED_READ_WINDOW_MS) {
      const entry = {
        at: now,
        response: fetch(input, init).then(async (res) => ({
          status: res.status,
          statusText: res.statusText,
          headers: [...res.headers],
          body: await res.arrayBuffer(),
        })),
      };
      reads.set(key, entry);
      entry.response.finally(() => reads.get(key) === entry && reads.delete(key)).catch(() => undefined);
      shared = entry;
    }
    const res = await shared.response;
    const body = [101, 204, 205, 304].includes(res.status) ? null : res.body.slice(0);
    return new Response(body, { status: res.status, statusText: res.statusText, headers: res.headers });
  };
}

/**
 * Připojená stránka scény (OBS browser source nebo náhled ve studiu).
 * Spojení je WebSocket: na rozdíl od SSE se nepočítá do limitu šesti
 * spojení prohlížeče na jednu adresu, takže deset scén v OBS ani deset
 * náhledů ve studiu nezablokuje ostatní požadavky na Agenta.
 */
export interface SceneClient {
  send(json: string): void;
  ping(): void;
}

export class SceneHub {
  private entries = new Map<string, Entry>();
  private channels = new Map<string, RealtimeChannel>();
  private tokens = new Map<Production, number>();
  private programs = new Map<string, { at: number; promise: Promise<ProgramState> }>();
  private anon: SupabaseClient | null = null;
  private bundle: Promise<SceneBundle> | null = null;
  private heartbeat: ReturnType<typeof setInterval> | null = null;

  /** Datový bundle scén, nastavený na klienty Agenta. */
  private ready(): Promise<SceneBundle> {
    this.bundle ??= loadSceneBundle().then((bundle) => {
      bundle.configure({ supabaseUrl: config.supabase.url, webUrl: config.webUrl });
      bundle.setSceneClients({
        publicClient: this.anonClient(),
        // Kdokoli přihlášený; role (produkce, podcaster) hlídá databáze.
        producerClient: () => auth.sessionClient(),
      });
      return bundle;
    });
    return this.bundle;
  }

  /** Bundle pro studio — sdílí nastavení (klienty) se scénami. */
  studioBundle(): Promise<SceneBundle> {
    return this.ready().catch((error: unknown) => {
      this.bundle = null; // zkusit znovu při dalším požadavku
      throw error;
    });
  }

  private anonClient(): SupabaseClient {
    this.anon ??= createClient(config.supabase.url, config.supabase.anonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { fetch: sharedReadFetch() },
    });
    return this.anon;
  }

  /** Scéna podle slugu z adresy (`match-intro` → `match_intro`, podcast `webky` → `webcams`). */
  async sceneOf(slug: string, podcast = false): Promise<string | null> {
    try {
      const bundle = await this.ready();
      return podcast ? bundle.podcastSceneFromSlug(slug) : bundle.sceneFromSlug(slug);
    } catch (error) {
      log.warn(`Bundle OBS scén se nepodařilo načíst: ${(error as Error).message}`);
      this.bundle = null; // zkusit znovu při dalším požadavku
      return null;
    }
  }

  /** Připojí stránku scény; hned pošle aktuální data. Vrací odpojení. */
  attach(production: Production, scene: string, demo: boolean, client: SceneClient): () => void {
    const entry = this.entry(production, scene, demo);
    entry.clients.add(client);
    entry.idleSince = null;
    this.subscribe(production, demo);
    this.startHeartbeat();
    this.scheduleFallback(entry);

    if (entry.json) client.send(entry.json);
    else if (entry.lastError && !entry.loading) client.send(JSON.stringify({ type: "error", message: entry.lastError }));
    // Data starší než rozestup se po připojení dotáhnou — zdroj mohl být
    // dlouho zavřený a mezitím se signály neposlouchaly.
    if (!entry.json || Date.now() - entry.lastRefresh > REFRESH_GAP_MS) this.refreshSoon(entry);

    return () => {
      if (!entry.clients.delete(client)) return;
      if (entry.clients.size === 0) {
        entry.idleSince = Date.now();
        if (entry.fallback) clearTimeout(entry.fallback);
        entry.fallback = null;
      }
    };
  }

  /** Aktuální data scény (pro ladění a `/scenes/api`). */
  async snapshot(production: Production, scene: string, demo: boolean): Promise<{ version: number; data: SceneData | null; error: string | null }> {
    const entry = this.entry(production, scene, demo);
    if (!entry.json) await this.refresh(entry);
    return { version: entry.version, data: entry.data, error: entry.lastError };
  }

  /** Přehled pro index scén. */
  status(): Array<{ production: number; scene: string; demo: boolean; clients: number; version: number; error: string | null }> {
    return [...this.entries.values()].map((entry) => ({
      production: entry.production,
      scene: entry.scene,
      demo: entry.demo,
      clients: entry.clients.size,
      version: entry.version,
      error: entry.lastError,
    }));
  }

  private entry(production: Production, scene: string, demo: boolean): Entry {
    const key = `${production}:${scene}:${demo ? "demo" : "live"}`;
    let entry = this.entries.get(key);
    if (!entry) {
      entry = {
        key,
        production,
        scene,
        demo,
        json: null,
        data: null,
        version: 0,
        clients: new Set(),
        loading: null,
        dirty: false,
        lastRefresh: 0,
        pending: null,
        fallback: null,
        lastError: null,
        idleSince: Date.now(),
      };
      this.entries.set(key, entry);
    }
    return entry;
  }

  /* ---------------- realtime signály ---------------- */

  private subscribe(production: Production, demo: boolean): void {
    const name = production === PODCAST ? "podcast" : `${demo ? "overlay-demo" : "overlay"}:${production}`;
    if (this.channels.has(name)) return;

    let connectedOnce = false;
    const channel = this.anonClient()
      .channel(name)
      .on("broadcast", { event: "state" }, ({ payload }) => this.handleSignal(production, demo, payload))
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          if (!connectedOnce) log.info(`Scény: poslouchám signály ${name}.`);
          // Po výpadku spojení mohly signály propadnout — dotáhnout vše.
          if (connectedOnce) this.forEachEntry(production, demo, (entry) => this.refreshSoon(entry));
          connectedOnce = true;
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          log.warn(`Scény: realtime kanál ${name} — ${status}, zkouším znovu.`);
        }
      });
    this.channels.set(name, channel);
  }

  /** Signál `state` z kanálu `overlay:<produkce>` (nebo zkušebního `overlay-demo:`). */
  handleSignal(production: Production, demo: boolean, payload: unknown): void {
    const { refresh_token: next, source } = (payload ?? {}) as { refresh_token?: number | null; source?: string };
    if (production === PODCAST) {
      // Podcast: každá změna ve studiu překreslí všechny scény (jako `PodcastLive`).
      this.forEachEntry(PODCAST, false, (entry) => this.refreshSoon(entry));
      return;
    }
    if (demo) {
      // Zkušební Take má vlastní kanál; překreslí jen zkušební zdroje.
      this.forEachEntry(production, true, (entry) => this.refreshSoon(entry));
      return;
    }
    const known = this.tokens.get(production);
    if (typeof next === "number" && known !== undefined && next !== known) {
      this.forceReload(production, next);
      return;
    }
    if (typeof next === "number") this.tokens.set(production, next);
    this.forEachEntry(production, false, (entry) => {
      if (signalTouchesScene(source, entry.scene)) this.refreshSoon(entry);
    });
  }

  private forEachEntry(production: Production, demo: boolean, fn: (entry: Entry) => void): void {
    for (const entry of this.entries.values()) {
      if (entry.production === production && entry.demo === demo && entry.clients.size > 0) fn(entry);
    }
  }

  /** Force refresh ze studia: stránky scén v OBS se načtou znovu. */
  private forceReload(production: Production, token: number): void {
    const known = this.tokens.get(production);
    this.tokens.set(production, token);
    if (known === undefined) return;
    log.info(`Scény: Force refresh produkce ${production}.`);
    const message = JSON.stringify({ type: "reload" } satisfies Message);
    for (const entry of this.entries.values()) {
      if (entry.production !== production) continue;
      // Znovu načtená stránka dostane hned poslední data a vzápětí čerstvá
      // (připojení po reloadu spustí načtení), takže v OBS nebliká prázdno.
      entry.lastRefresh = 0;
      for (const client of entry.clients) client.send(message);
    }
  }

  /* ---------------- načítání ---------------- */

  /**
   * Překreslení nejvýš jednou za REFRESH_GAP_MS: první signál hned (Take
   * nesmí čekat), další v okně se sloučí do jednoho na jeho konci.
   */
  private refreshSoon(entry: Entry): void {
    if (entry.pending) return;
    const wait = REFRESH_GAP_MS - (Date.now() - entry.lastRefresh);
    if (wait <= 0) {
      void this.refresh(entry);
      return;
    }
    entry.pending = setTimeout(() => {
      entry.pending = null;
      void this.refresh(entry);
    }, wait);
  }

  private refresh(entry: Entry): Promise<void> {
    if (entry.loading) {
      entry.dirty = true;
      return entry.loading;
    }
    entry.lastRefresh = Date.now();
    entry.loading = this.load(entry).finally(() => {
      entry.loading = null;
      if (entry.dirty) {
        entry.dirty = false;
        this.refreshSoon(entry);
      }
    });
    return entry.loading;
  }

  /** Stav programu produkce; scény obnovené jedním signálem ho sdílí. */
  private program(bundle: SceneBundle, production: 1 | 2, demo: boolean): Promise<ProgramState> {
    const key = `${production}:${demo}`;
    const cached = this.programs.get(key);
    if (cached && Date.now() - cached.at < SHARED_READ_WINDOW_MS) return cached.promise;
    const promise = bundle.loadProgram(production);
    this.programs.set(key, { at: Date.now(), promise });
    promise.catch(() => this.programs.get(key)?.promise === promise && this.programs.delete(key));
    return promise;
  }

  private async load(entry: Entry): Promise<void> {
    try {
      const bundle = await this.ready();
      const production = entry.production;
      if (production === PODCAST) {
        await this.publish(entry, await bundle.loadPodcastScene(entry.scene));
        return;
      }
      if (entry.demo && !auth.isReady()) throw new Error("Zkušební scény potřebují přihlášení producenta.");
      const program = await this.program(bundle, production, entry.demo);

      // Token, který se změnil bez signálu (propadlý realtime), taky znamená reload.
      const known = this.tokens.get(production);
      if (!entry.demo && known !== undefined && known !== program.refreshToken) {
        this.forceReload(production, program.refreshToken);
      } else if (!entry.demo) {
        this.tokens.set(production, program.refreshToken);
      }

      const raw =
        entry.scene === bundle.PANEL_SCENE
          ? await bundle.loadPanel(production)
          : await bundle.loadScene(entry.scene, production, program, { demo: entry.demo });
      await this.publish(entry, raw);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (entry.lastError !== message) log.warn(`Scéna ${entry.scene} (produkce ${entry.production}): ${message}`);
      entry.lastError = message;
      // Poslední známý obraz zůstává; zdroje bez dat se dozví proč (náhled).
      if (!entry.json) {
        const payload = JSON.stringify({ type: "error", message } satisfies Message);
        for (const client of entry.clients) client.send(payload);
      }
    }
  }

  /** Pošle stránkám nová data scény — jen když se opravdu změnila. */
  private async publish(entry: Entry, raw: SceneData): Promise<void> {
    const data = rewriteImages(raw, { webUrl: config.webUrl, supabaseUrl: config.supabase.url });
    const dataJson = JSON.stringify(data);
    const previous = entry.data ? JSON.stringify(entry.data) : null;
    entry.lastError = null;
    if (dataJson === previous && entry.json) return; // nic nového — OBS nic neposílat

    entry.version += 1;
    entry.data = data;
    entry.json = JSON.stringify({ type: "data", version: entry.version, data } satisfies Message);
    for (const client of entry.clients) client.send(entry.json);
  }

  private scheduleFallback(entry: Entry): void {
    if (entry.fallback) return;
    const next = () => {
      entry.fallback = setTimeout(() => {
        entry.fallback = null;
        if (entry.clients.size === 0) return;
        this.refreshSoon(entry);
        next();
      }, FALLBACK_REFRESH_MS + Math.random() * FALLBACK_SPREAD_MS);
    };
    next();
  }

  /* ---------------- spojení ---------------- */

  private startHeartbeat(): void {
    if (this.heartbeat) return;
    this.heartbeat = setInterval(() => {
      const now = Date.now();
      for (const [key, entry] of this.entries) {
        for (const client of entry.clients) client.ping();
        if (entry.clients.size === 0 && entry.idleSince && now - entry.idleSince > IDLE_DROP_MS && !entry.loading) {
          if (entry.pending) clearTimeout(entry.pending);
          this.entries.delete(key);
        }
      }
    }, HEARTBEAT_MS);
    this.heartbeat.unref?.();
  }
}

export const sceneHub = new SceneHub();
