/**
 * Pravidla, kterou scénu který signál z databáze překreslí — kopie
 * `OverlayLive` webu (src/components/broadcast/OverlayLive.tsx), aby Agent
 * načítal stejně málo jako web. Pick nebo hover v draftu se smí dotknout jen
 * scén, které draft opravdu ukazují; signál bez `source` nebo s neznámým
 * zdrojem (Take, výsledek zápasu, začátek a konec draftu) překreslí všechny.
 */
const DRAFT_SCENES = ["champion_draft", "match_intro"];
const SOURCE_SCENES: Record<string, string[]> = {
  champion_draft_actions: DRAFT_SCENES,
  champion_draft_assignments: DRAFT_SCENES,
  champion_draft_lineup_locks: DRAFT_SCENES,
  champion_draft_progress: DRAFT_SCENES,
  champion_draft_hovers: ["champion_draft"],
  twitch_predictions: ["champion_draft"],
};

/** Má signál s tímhle `source` překreslit danou scénu? */
export function signalTouchesScene(source: string | undefined, scene: string): boolean {
  const scenes = source ? SOURCE_SCENES[source] : undefined;
  return !scenes || scenes.includes(scene);
}

/** Platforma v adrese → číslo produkce (`/twitch/…` = 1, `/kick/…` = 2). */
export const PLATFORM_PRODUCTION = { twitch: 1, kick: 2 } as const;
export type Platform = keyof typeof PLATFORM_PRODUCTION;

export function isPlatform(value: string): value is Platform {
  return Object.hasOwn(PLATFORM_PRODUCTION, value);
}

/**
 * Zdroj scén v adrese `/scenes/<zdroj>/<scéna>`: produkce, nebo podcast
 * (`/scenes/podcast/webky`, v SceneHubu produkce 0).
 */
export const SCENE_SOURCES = { ...PLATFORM_PRODUCTION, podcast: 0 } as const;
export type SceneSource = keyof typeof SCENE_SOURCES;

export function isSceneSource(value: string): value is SceneSource {
  return Object.hasOwn(SCENE_SOURCES, value);
}
