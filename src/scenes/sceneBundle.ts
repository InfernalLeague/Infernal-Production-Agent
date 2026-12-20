import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config.js";

/**
 * Rozhraní `overlays/scenes/data.mjs` — datové vrstvy scén a studia zbalené
 * ze zdrojáků webu (scripts/build-scenes.mjs, vstup scenes-src/server.ts,
 * snímek v scenes-dist/). Bundle se načítá až za běhu a jeho obsah určuje web.
 */
export interface ProgramState {
  context: unknown;
  eventId: string | null;
  countdownOverride: string | null;
  refreshToken: number;
}

/** Data scény z webu (`SceneData`); Agent je jen přeposílá do OBS. */
export type SceneData = Record<string, unknown> & { casters?: unknown[] };

export interface SceneBundle {
  SCENE_SLUGS: readonly string[];
  sceneFromSlug(slug: string): string | null;
  configure(options: { supabaseUrl: string; webUrl?: string }): void;
  setSceneClients(clients: {
    publicClient: SupabaseClient;
    producerClient: () => SupabaseClient | null;
  }): void;
  loadProgram(production: 1 | 2): Promise<ProgramState>;
  loadScene(scene: string, production: 1 | 2, program: ProgramState, options?: { demo?: boolean }): Promise<SceneData>;
  /** „Scéna" panelů casterů (`panel`) a načtení jejích dat. */
  PANEL_SCENE: string;
  loadPanel(production: 1 | 2): Promise<SceneData>;
  /** Produkční studio (port `/production/<platforma>` webu). */
  loadStudio(production: 1 | 2, options?: { demo?: boolean }): Promise<unknown>;
  /** Server akce webu, které smí studio volat: modul → název → funkce. */
  STUDIO_ACTIONS: Record<string, Record<string, unknown>>;
  forgetCurrentUser(): void;
  /** Podcast: slug scény → scéna, data scény a data studia. */
  podcastSceneFromSlug(slug: string): string | null;
  PODCAST_SCENE_SLUGS: Record<string, string>;
  loadPodcastScene(scene: string): Promise<SceneData>;
  loadPodcastStudio(): Promise<unknown>;
}

export interface SceneBuildInfo {
  builtAt: string | null;
  webCommit: string | null;
}

export const scenesDir = (): string => path.join(config.paths.overlays, "scenes");

export function scenesBuilt(): boolean {
  const dir = scenesDir();
  return ["index.html", "studio.html", "podcast.html", "app.js", "studio.js", "podcast.js", "data.mjs"].every((file) => fs.existsSync(path.join(dir, file)));
}

export function sceneBuildInfo(): SceneBuildInfo {
  try {
    return JSON.parse(fs.readFileSync(path.join(scenesDir(), "build.json"), "utf8")) as SceneBuildInfo;
  } catch {
    return { builtAt: null, webCommit: null };
  }
}

let loaded: Promise<SceneBundle> | null = null;

/** Načte datový bundle scén (jednou za běh). */
export function loadSceneBundle(): Promise<SceneBundle> {
  loaded ??= import(pathToFileURL(path.join(scenesDir(), "data.mjs")).href) as Promise<SceneBundle>;
  return loaded;
}
