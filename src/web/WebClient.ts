import type { PostgrestError } from "@supabase/supabase-js";
import type { ConfirmedGame } from "../types.js";
import { auth } from "./auth.js";
import { buildAgentResult, type AgentConfirmedGame } from "./agentResult.js";
import { WebApiError } from "./errors.js";
import { loadOverlayContext } from "./overlayContext.js";
import { PRODUCTION_NUMBER, type ProductionKey } from "./settings.js";
import { pragueInputToIso, todayInPrague } from "./time.js";

/**
 * Klient databáze Infernal League pro Production Agenta.
 *
 * Agent mluví přímo se Supabase jako přihlášený producent (viz auth.ts),
 * žádný web ani token produkce mezi tím není:
 *   - program produkce  → dotaz na `matches` + `games`
 *   - data pro overlay  → overlayContext.ts
 *   - výsledek hry      → RPC `agent_submit_game_result`
 *   - návrat ke hře     → RPC `agent_reopen_game`
 *
 * Chyby rozlišujeme na „zkus znovu“ (síť, 5xx, odhlášení) a „odmítnuto“
 * (česká hláška z databáze — cizí produkce, výsledek převzal admin, chybí
 * vítěz…), kde opakování nepomůže.
 */

export { WebApiError } from "./errors.js";

export interface WebTeam {
  id: string;
  name: string;
  tag: string | null;
}

export interface WebGame {
  id: string;
  number: number;
  status: "unconfirmed" | "confirmed" | "annulled";
  blueTeamId: string | null;
  redTeamId: string | null;
  winnerTeamId: string | null;
  durationSeconds: number | null;
  resultSource: "agent" | "admin" | null;
}

export interface WebMatch {
  id: string;
  scheduledAt: string;
  format: string;
  status: string;
  published: boolean;
  teamA: WebTeam | null;
  teamB: WebTeam | null;
  games: WebGame[];
}

export interface WebSchedule {
  production: number;
  date: string;
  matches: WebMatch[];
}

export interface SubmitResultResponse {
  gameId: string;
  matched: number;
  unmatched: unknown[];
  revision: number;
  winnerTeamId: string;
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Chyba z PostgREST → WebApiError (česká hláška z databáze se ukáže tak, jak je). */
function toApiError(error: PostgrestError, status: number, fallback: string): WebApiError {
  const network = status === 0 || status >= 500 || status === 429;
  if (network) return new WebApiError(`Web neodpovídá (${error.message || fallback}).`, true);
  if (status === 401 || error.code === "PGRST301") {
    return new WebApiError("Přihlášení vypršelo — přihlas se znovu přes Discord.", true);
  }
  if (error.code === "42501" || status === 403) {
    return new WebApiError("Na tuhle akci nemáš oprávnění (role produkce).", false);
  }
  return new WebApiError(error.message || fallback, false);
}

/** Program produkce v daný den (Europe/Prague) i s hrami série, včetně nezveřejněných zápasů. */
export async function fetchSchedule(date: string | undefined, production: ProductionKey): Promise<WebSchedule> {
  const day = date ?? todayInPrague();
  if (!DATE.test(day)) throw new WebApiError("Datum musí být ve tvaru RRRR-MM-DD.", false);
  const supabase = await auth.requireClient();

  const from = pragueInputToIso(`${day}T00:00`);
  const to = new Date(new Date(from).getTime() + 24 * 60 * 60 * 1000).toISOString();

  const { data, error, status } = await supabase
    .from("matches")
    .select(
      `id, scheduled_at, format, status, is_published,
       team_a:teams!matches_team_a_id_fkey ( id, name, tag ),
       team_b:teams!matches_team_b_id_fkey ( id, name, tag )`,
    )
    .eq("production", PRODUCTION_NUMBER[production])
    .gte("scheduled_at", from)
    .lt("scheduled_at", to)
    .order("scheduled_at");
  if (error) throw toApiError(error, status, "Program se nepodařilo načíst.");

  const matches = (data ?? []) as unknown as Array<{
    id: string;
    scheduled_at: string;
    format: string;
    status: string;
    is_published: boolean;
    team_a: WebTeam | null;
    team_b: WebTeam | null;
  }>;
  const matchIds = matches.map((match) => match.id);

  let games: Array<{
    id: string;
    match_id: string;
    game_number: number;
    status: WebGame["status"];
    blue_team_id: string | null;
    red_team_id: string | null;
    winner_team_id: string | null;
    duration_seconds: number | null;
    result_source: WebGame["resultSource"];
  }> = [];
  if (matchIds.length) {
    const result = await supabase
      .from("games")
      .select("id, match_id, game_number, status, blue_team_id, red_team_id, winner_team_id, duration_seconds, result_source")
      .in("match_id", matchIds)
      .order("game_number");
    if (result.error) throw toApiError(result.error, result.status, "Hry se nepodařilo načíst.");
    games = (result.data ?? []) as typeof games;
  }

  return {
    production: PRODUCTION_NUMBER[production],
    date: day,
    matches: matches.map((match) => ({
      id: match.id,
      scheduledAt: match.scheduled_at,
      format: match.format,
      status: match.status,
      published: match.is_published,
      teamA: match.team_a,
      teamB: match.team_b,
      games: games
        .filter((game) => game.match_id === match.id)
        .map((game) => ({
          id: game.id,
          number: game.game_number,
          status: game.status,
          blueTeamId: game.blue_team_id,
          redTeamId: game.red_team_id,
          winnerTeamId: game.winner_team_id,
          durationSeconds: game.duration_seconds,
          resultSource: game.result_source,
        })),
    })),
  };
}

/**
 * Data pro ingame overlay: týmy podle stran, hráči se šampiony z Champion
 * Draftu, fáze splitu, další zápas a obrázky do L-Framu (`OverlayContext`).
 */
export async function fetchOverlay(gameId: string, production: ProductionKey): Promise<unknown> {
  const supabase = await auth.requireClient();
  try {
    return await loadOverlayContext(supabase, gameId, production);
  } catch (error) {
    if (error instanceof WebApiError) throw error;
    throw new WebApiError(`Data overlaye se nepodařilo načíst: ${error instanceof Error ? error.message : String(error)}`, true);
  }
}

/**
 * Návrat ke hře, kterou agent předčasně ukončil a zapsal: databáze zruší
 * potvrzení, vítěze i délku. Hra bez výsledku zůstane, jak je (`reopened: false`).
 */
export async function reopenGame(gameId: string, production: ProductionKey): Promise<{ reopened: boolean }> {
  const supabase = await auth.requireClient();
  const { data, error, status } = await supabase.rpc("agent_reopen_game", {
    p_production: PRODUCTION_NUMBER[production],
    p_game_id: gameId,
  });
  if (error) throw toApiError(error, status, "Hru se nepodařilo znovu otevřít.");
  return data as { reopened: boolean };
}

/** Výsledek hry (confirmed.json): zapíše se a hra se rovnou potvrdí. */
export async function submitResult(
  gameId: string,
  confirmed: ConfirmedGame,
  production: ProductionKey,
): Promise<SubmitResultResponse> {
  const supabase = await auth.requireClient();

  let result: Awaited<ReturnType<typeof buildAgentResult>>;
  try {
    result = await buildAgentResult(confirmed as unknown as AgentConfirmedGame);
  } catch (error) {
    throw new WebApiError(error instanceof Error ? error.message : "Neplatný výsledek hry.", false);
  }

  const { data, error, status } = await supabase.rpc("agent_submit_game_result", {
    p_production: PRODUCTION_NUMBER[production],
    p_game_id: gameId,
    p_result: JSON.parse(JSON.stringify(result)),
  });
  if (error) throw toApiError(error, status, "Výsledek se nepodařilo zapsat.");
  return data as SubmitResultResponse;
}
