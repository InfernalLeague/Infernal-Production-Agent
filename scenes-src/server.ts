/**
 * Datová vrstva lokálních OBS scén — vstup serverového bundlu
 * (`overlays/scenes/data.mjs`).
 *
 * Nic se tu nepřepisuje: scénu načítá přímo `loadSceneData` z webu, stejně
 * jako `ObsScenePage` na `/twitch/<scéna>`. Agent jen dodá klienty
 * (`setSceneClients`) a stav programu produkce si přečte stejným dotazem.
 * Díky tomu Agent a web nemůžou na obraz poslat jiná data.
 */
import { OBS_SCENE_SLUGS, obsSceneFromSlug } from "@/lib/broadcast/obs-scenes";
import { loadSceneData, type SceneData } from "@/lib/broadcast/scene-data";
import { createPublicClient, setSceneClients } from "@/lib/supabase/server";

export { setSceneClients };
export type { SceneData };
export { forgetCurrentUser } from "@/lib/auth";
export { loadStudio, STUDIO_ACTIONS } from "./studio";
export { loadPodcastScene, loadPodcastStudio, PODCAST_SCENE_SLUGS, podcastSceneFromSlug } from "./podcast";
import { setPodcastWebUrl } from "./podcast";

/**
 * Panely casterů — průhledná vrstva nad scénami (`/twitch/panel` na webu).
 * V Agentovi je to „scéna" `panel` se stejnou adresou jako ostatní.
 */
export const PANEL_SCENE = "panel";

/** Slugy scén pro OBS (`waiting`, `match-intro`…, `panel`), stejné jako na webu. */
export const SCENE_SLUGS: readonly string[] = [...Object.values(OBS_SCENE_SLUGS), PANEL_SCENE];

/** Slug z adresy → scéna (`match-intro` → `match_intro`), neznámý → `null`. */
export function sceneFromSlug(slug: string): string | null {
  return slug === PANEL_SCENE ? PANEL_SCENE : obsSceneFromSlug(slug);
}

/** Panel, který caster pustil z Caster HUBu (stejný dotaz jako `ObsPanelPage`). */
export async function loadPanel(production: 1 | 2): Promise<{
  panelType: string | null;
  payload: Record<string, unknown>;
  hideAt: string | null;
}> {
  const { data, error } = await createPublicClient()
    .from("broadcast_panel_program")
    .select("panel_type, payload, hide_at")
    .eq("production", production)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return {
    panelType: data?.panel_type ?? null,
    payload: (data?.payload ?? {}) as Record<string, unknown>,
    hideAt: data?.hide_at ?? null,
  };
}

/**
 * Adresa Supabase pro `assetUrl` webu (čte ji z env za běhu) a adresa webu
 * pro název streamu z podcast studia.
 */
export function configure(options: { supabaseUrl: string; webUrl?: string }): void {
  process.env.NEXT_PUBLIC_SUPABASE_URL = options.supabaseUrl;
  if (options.webUrl) setPodcastWebUrl(options.webUrl);
}

export interface ProgramState {
  context: unknown;
  eventId: string | null;
  countdownOverride: string | null;
  refreshToken: number;
}

/** Stav programu produkce — totéž, co čte `ObsScenePage` před každou scénou. */
export async function loadProgram(production: 1 | 2): Promise<ProgramState> {
  const { data, error } = await createPublicClient()
    .from("broadcast_program")
    .select("context, event_id, countdown_override, refresh_token")
    .eq("production", production)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return {
    context: data?.context ?? {},
    eventId: data?.event_id ?? null,
    countdownOverride: data?.countdown_override ?? null,
    refreshToken: data?.refresh_token ?? 0,
  };
}

/** Data jedné scény pro daný stav programu. */
export function loadScene(
  scene: string,
  production: 1 | 2,
  program: ProgramState,
  options: { demo?: boolean } = {},
): Promise<SceneData> {
  return loadSceneData(scene as Parameters<typeof loadSceneData>[0], program.context as never, production, {
    demo: options.demo ?? false,
    eventId: program.eventId,
    countdownOverride: program.countdownOverride,
    // Agent běží u producenta, obraz jde rovnou do OBS.
    withHovers: true,
  });
}
