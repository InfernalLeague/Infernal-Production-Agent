import type { SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config.js";
import { pragueDayEnd } from "./time.js";
import { PRODUCTION_NUMBER, type ProductionKey } from "./settings.js";
import { WebApiError } from "./errors.js";

/**
 * Data pro ingame overlay: týmy podle stran, hráči se šampiony z Champion
 * Draftu, fáze splitu, další zápas a obrázky do L-Framu. Port
 * `loadOverlayContext` z webu (lib/agent/overlay.ts) — tvar `OverlayContext`
 * zůstává stejný, takže Vue overlay se nemění. Agent čte jako přihlášený
 * producent (RLS), milníky ligy jdou přes RPC `agent_overlay_league_stats`.
 *
 * Herní statistiky sem nepatří, ty chodí z LeagueBroadcastu.
 */

type LolRole = "top" | "jungle" | "mid" | "adc" | "support" | "fill";

const PHASE_LABELS: Record<string, string> = {
  tiebreak: "Tiebreak",
  play_in: "Play-in",
  r16: "Osmifinále",
  qf: "Čtvrtfinále",
  sf: "Semifinále",
  final: "Finále",
};
const ROLE_ORDER: LolRole[] = ["top", "jungle", "mid", "adc", "support", "fill"];
const BEST_OF: Record<string, number> = { BO1: 1, BO3: 3, BO5: 5 };

interface AssetRow {
  bucket: string;
  path: string;
  alt?: string | null;
}
interface TeamRow {
  id: string;
  name: string;
  tag: string | null;
  logo: AssetRow | null;
}
const TEAM_FIELDS = "id, name, tag, logo:media_assets ( bucket, path, alt )";

/** Asset → URL. `local` = soubor v repu webu (public/), jinak Supabase Storage. */
function assetUrl(asset: AssetRow | null | undefined): string | null {
  if (!asset?.path) return null;
  if (asset.bucket === "local") return `${config.webUrl}/${asset.path.replace(/^\/+/, "")}`;
  return `${config.supabase.url}/storage/v1/object/public/${asset.bucket}/${asset.path}`;
}

/* ---- sestava ve hře (sub jen na část série), port z lib/sub-games.ts ---- */

interface RosterRow {
  team_id: string;
  player_id: string;
  role: LolRole;
  replaces_player_id?: string | null;
  game_from?: number | null;
  game_to?: number | null;
  player?: unknown;
}

function rosterForGame<T extends RosterRow>(rows: readonly T[], gameNumber: number): T[] {
  const range = (row: T) =>
    row.game_from != null && row.game_to != null ? { from: row.game_from, to: row.game_to } : null;
  return rows.filter((row) => {
    const own = range(row);
    if (own) return gameNumber >= own.from && gameNumber <= own.to;
    return !rows.some((other) => {
      const r = range(other);
      return (
        r !== null &&
        other.team_id === row.team_id &&
        other.replaces_player_id === row.player_id &&
        gameNumber >= r.from &&
        gameNumber <= r.to
      );
    });
  });
}

export async function loadOverlayContext(
  supabase: SupabaseClient,
  gameId: string,
  productionKey: ProductionKey,
): Promise<unknown> {
  const production = PRODUCTION_NUMBER[productionKey];

  const { data: game, error: gameError } = await supabase
    .from("games")
    .select("id, match_id, game_number, blue_team_id, red_team_id")
    .eq("id", gameId)
    .maybeSingle();
  if (gameError) throw new WebApiError(gameError.message, true);
  if (!game) throw new WebApiError("Hra neexistuje.", false);

  const { data: match } = await supabase
    .from("matches")
    .select("id, split_id, format, phase, week, production, scheduled_at, team_a_id, team_b_id")
    .eq("id", game.match_id)
    .maybeSingle();
  if (!match) throw new WebApiError("Zápas hry neexistuje.", false);
  if (match.production !== production) throw new WebApiError("Hra patří jiné produkci.", false);

  const blueId: string | null = game.blue_team_id ?? match.team_a_id;
  const redId: string | null = game.red_team_id ?? match.team_b_id;
  const teamIds = [blueId, redId].filter((id): id is string => Boolean(id));
  const dayEnd = match.scheduled_at ? pragueDayEnd(match.scheduled_at) : null;

  const [
    { data: split },
    { data: teams },
    { data: standings },
    { data: seriesGames },
    { data: rosters },
    { data: members },
    { data: session },
    { data: slides },
    { data: later },
    { data: flame },
  ] = await Promise.all([
    supabase.from("splits").select("display_name, short_label").eq("id", match.split_id).maybeSingle(),
    teamIds.length ? supabase.from("teams").select(TEAM_FIELDS).in("id", teamIds) : Promise.resolve({ data: [] as TeamRow[] }),
    supabase.from("team_standings").select("team_id, wins, losses, position").eq("split_id", match.split_id),
    supabase.from("games").select("winner_team_id, status").eq("match_id", match.id).eq("status", "confirmed"),
    supabase
      .from("match_rosters")
      .select(
        "team_id, player_id, role, replaces_player_id, game_from, game_to, player:players!match_rosters_player_id_fkey ( display_nick )",
      )
      .eq("match_id", match.id),
    teamIds.length
      ? supabase
          .from("team_members")
          .select("team_id, player_id, role, player:players ( display_nick )")
          .in("team_id", teamIds)
          .is("left_at", null)
      : Promise.resolve({ data: [] }),
    supabase
      .from("champion_draft_sessions")
      .select("id, state")
      .eq("game_id", game.id)
      .neq("state", "cancelled")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase.from("media_assets").select("id, name, bucket, path, alt").eq("kind", "ingame_overlay").order("name"),
    dayEnd
      ? supabase
          .from("matches")
          .select(
            `scheduled_at, status,
             team_a:teams!matches_team_a_id_fkey ( ${TEAM_FIELDS} ),
             team_b:teams!matches_team_b_id_fkey ( ${TEAM_FIELDS} )`,
          )
          .eq("production", production)
          .eq("split_id", match.split_id)
          .gt("scheduled_at", match.scheduled_at!)
          .lt("scheduled_at", dayEnd)
          .not("status", "in", "(finished,forfeit,cancelled)")
          .order("scheduled_at")
          .limit(1)
      : Promise.resolve({ data: [] }),
    supabase
      .from("supporter_tier_settings")
      .select("display_name, is_active, badge:media_assets ( bucket, path, alt )")
      .eq("tier", "tier_2")
      .maybeSingle(),
  ]);

  // Přiřazení šampionů jde na stream až po dokončeném draftu (obě sestavy zamčené).
  const { data: assignments } =
    (session as { id: string; state: string } | null)?.state === "completed"
      ? await supabase
          .from("champion_draft_assignments")
          .select("team_id, player_id, champion_key")
          .eq("session_id", (session as { id: string }).id)
      : { data: [] };

  const championOf = new Map(
    ((assignments ?? []) as Array<{ player_id: string; champion_key: string | null }>).map((row) => [
      row.player_id,
      row.champion_key,
    ]),
  );
  const teamRows = (teams ?? []) as unknown as TeamRow[];
  const standingOf = new Map(
    ((standings ?? []) as Array<{ team_id: string; wins: number; losses: number; position: number | null }>).map((row) => [
      row.team_id,
      row,
    ]),
  );

  const toTeam = (id: string | null) => {
    const row = teamRows.find((team) => team.id === id);
    if (!row) return null;
    const standing = standingOf.get(row.id);
    return {
      id: row.id,
      name: row.name,
      tag: row.tag,
      logoUrl: assetUrl(row.logo),
      record: { wins: standing?.wins ?? 0, losses: standing?.losses ?? 0, position: standing?.position ?? null },
      seriesWins: ((seriesGames ?? []) as Array<{ winner_team_id: string | null }>).filter(
        (g) => g.winner_team_id === row.id,
      ).length,
    };
  };

  // Hráči strany: nahlášená sestava zápasu (i s náhradníky), jinak soupiska týmu.
  const playersOf = (teamId: string | null) => {
    if (!teamId) return [];
    const fromRoster = rosterForGame((rosters ?? []) as unknown as RosterRow[], game.game_number).filter(
      (row) => row.team_id === teamId,
    );
    const source = fromRoster.length
      ? fromRoster
      : ((members ?? []) as unknown as RosterRow[]).filter((row) => row.team_id === teamId);
    return source
      .map((row) => ({
        playerId: row.player_id,
        nick: (row.player as { display_nick: string | null } | null)?.display_nick ?? "",
        role: row.role,
        championKey: championOf.get(row.player_id) ?? null,
      }))
      .sort((a, b) => ROLE_ORDER.indexOf(a.role) - ROLE_ORDER.indexOf(b.role));
  };

  const bluePlayers = playersOf(blueId);
  const redPlayers = playersOf(redId);

  // Milníky v lize: součty hráčů z dřívějších her (bez téhle) a rekordy jedné hry.
  const { data: stats } = await supabase.rpc("agent_overlay_league_stats", {
    p_player_ids: [...bluePlayers, ...redPlayers].map((player) => player.playerId),
    p_exclude_game: game.id,
  });

  const next = ((later ?? []) as unknown as Array<{ scheduled_at: string | null; team_a: TeamRow | null; team_b: TeamRow | null }>)[0];
  const brief = (row: TeamRow | null) => ({ name: row?.name ?? "TBD", tag: row?.tag ?? null, logoUrl: assetUrl(row?.logo) });
  const flameRow = flame as unknown as { display_name: string; is_active: boolean; badge: AssetRow | null } | null;
  const splitRow = split as { display_name: string | null; short_label: string | null } | null;

  return {
    gameId: game.id,
    matchId: match.id,
    production,
    splitName: splitRow?.short_label || splitRow?.display_name || null,
    stage: match.phase === "regular" ? (match.week ? `${match.week}. týden` : null) : (PHASE_LABELS[match.phase] ?? null),
    format: match.format,
    bestOf: BEST_OF[match.format] ?? 1,
    gameNumber: game.game_number,
    blue: toTeam(blueId),
    red: toTeam(redId),
    players: { blue: bluePlayers, red: redPlayers },
    league: stats ?? { players: {}, records: { games: 0, kills: null, assists: null, deaths: null } },
    nextMatch: next ? { scheduledAt: next.scheduled_at, teamA: brief(next.team_a), teamB: brief(next.team_b) } : null,
    slides: ((slides ?? []) as Array<{ id: string; name: string } & AssetRow>)
      .map((asset) => ({ id: asset.id, name: asset.name, url: assetUrl(asset) }))
      .filter((slide): slide is { id: string; name: string; url: string } => Boolean(slide.url)),
    supporter: flameRow?.is_active ? { name: flameRow.display_name, badgeUrl: assetUrl(flameRow.badge) } : null,
  };
}
