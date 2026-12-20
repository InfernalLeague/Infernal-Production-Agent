/**
 * Podcast v Agentovi — data scén a studia (dřív `/podcast` na webu).
 *
 * Scény (`/scenes/podcast/<scéna>`) čtou totéž co stránka scény webu:
 * `podcast_program` anonymním klientem, podporovatele na Ending a ligovou
 * tabuli. Studio (`/podcast`) načítá totéž co stránka studia webu, jako
 * uživatel přihlášený v Agentovi; role Podcaster hlídá databáze.
 */
import { getSplitContext, getSplitWeeks } from "@/lib/hub/split";
import { PODCAST_SCENE_SLUGS, parsePodcastProgram, podcastSceneFromSlug } from "@/lib/podcast";
import * as podcastActions from "@/lib/podcast-actions";
import { loadLeagueBoard, loadPodcastGameOptions } from "@/lib/podcast-league";
import { canPodcast, getCurrentUser } from "@/lib/auth";
import { createPublicClient, createSessionClient } from "@/lib/supabase/server";

export { PODCAST_SCENE_SLUGS, podcastSceneFromSlug };

/** Data jedné scény podcastu (port `PodcastScenePage`). */
export async function loadPodcastScene(scene: string) {
  const podcastScene = podcastSceneFromSlug(PODCAST_SCENE_SLUGS[scene as keyof typeof PODCAST_SCENE_SLUGS] ?? "");
  if (!podcastScene) throw new Error(`Neznámá scéna podcastu '${scene}'.`);

  const supabase = createPublicClient();
  const { data, error } = await supabase.rpc("podcast_program");
  if (error) throw new Error(error.message);
  const program = parsePodcastProgram(data);

  const supporters =
    podcastScene === "ending"
      ? await supabase.rpc("supporter_ending_screen_names").then(({ data: rows, error: problem }: { data: unknown; error: unknown }) =>
          problem || !rows
            ? []
            : (rows as Array<{ display_name: string; tier: string }>).map((row) => ({ name: row.display_name, tier: row.tier })),
        )
      : [];
  const league = podcastScene === "league" ? await loadLeagueBoard(program.league) : null;

  return { podcast: true as const, scene: podcastScene, program, supporters, league };
}

/** Data studia podcastu (port `PodcastStudioPage`). */
export async function loadPodcastStudio() {
  const user = await getCurrentUser();
  if (!user) return { signedIn: false as const };
  if (!(await canPodcast(user))) return { signedIn: true as const, allowed: false as const, nick: user.nick };

  const supabase = await createSessionClient();
  const [{ data: program }, { data: players }, { data: webcams }, split] = await Promise.all([
    supabase.rpc("podcast_program"),
    supabase.rpc("podcast_player_options"),
    // Webky jdou zvlášť: patří k místu a program vydává jen obsazená místa.
    supabase.rpc("podcast_webcams"),
    getSplitContext(),
  ]);

  const [{ data: teams }, games, splitWeeks] = split
    ? await Promise.all([
        supabase.from("teams").select("id, name").eq("split_id", split.id).order("name"),
        loadPodcastGameOptions(split.id),
        getSplitWeeks(split.id),
      ])
    : [{ data: [] }, [], []];

  return {
    signedIn: true as const,
    allowed: true as const,
    nick: user.nick,
    studio: {
      program: parsePodcastProgram(program),
      players: ((players ?? []) as Array<{ player_id: string; nick: string }>).map((row) => ({ id: row.player_id, nick: row.nick })),
      webcams: ((webcams ?? []) as Array<{ slot: number; webcam_url: string | null; webcam_on: boolean }>).map((row) => ({
        slot: row.slot,
        url: row.webcam_url ?? "",
        on: row.webcam_on,
      })),
      teams: (teams ?? []) as Array<{ id: string; name: string }>,
      weeks: (splitWeeks as Array<{ week: number; isPlayoff: boolean }>).map((item) => ({
        week: item.week,
        label: item.isPlayoff ? `Week ${item.week} · Playoff` : `Week ${item.week}`,
      })),
      games,
    },
  };
}

export type PodcastStudioData = Awaited<ReturnType<typeof loadPodcastStudio>>;

let webUrl = "";

/** Adresa webu pro jedinou akci, kterou Agent sám neudělá (název streamu). */
export function setPodcastWebUrl(url: string): void {
  webUrl = url.replace(/\/+$/, "");
}

/**
 * Název streamu: Twitch API s tokenem kanálu zná jen web, takže tahle akce
 * jde na `POST <web>/api/podcast/stream-title` s tokenem přihlášeného
 * uživatele. Ostatní akce podcastu jdou přímo do databáze.
 */
async function setPodcastStreamTitle(title: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getSession();
  const token = data?.session?.access_token as string | undefined;
  if (!token) return { ok: false, error: "Nejsi v Agentovi přihlášený." };
  if (!webUrl) return { ok: false, error: "Agent nezná adresu webu." };
  try {
    const response = await fetch(`${webUrl}/api/podcast/stream-title`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ title }),
    });
    const body = (await response.json().catch(() => ({}))) as { error?: string };
    return response.ok ? { ok: true } : { ok: false, error: body.error ?? `Web odpověděl ${response.status}.` };
  } catch (error) {
    return { ok: false, error: `Web neodpovídá: ${error instanceof Error ? error.message : String(error)}` };
  }
}

/** Akce podcast studia pro most Agenta (`STUDIO_ACTIONS`). */
export const PODCAST_ACTIONS: Record<string, unknown> = { ...podcastActions, setPodcastStreamTitle };
