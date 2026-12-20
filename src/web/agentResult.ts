import { championKeyResolver } from "./champions.js";

/**
 * Převod exportu Agenta (`confirmed.json`) na vstup RPC
 * `agent_submit_game_result`. Port z webu (lib/agent/server.ts) — payload
 * musí zůstat stejný, jaký posílaly staré Vercel routy.
 */

/** Počet slotů inventáře (0–5 itemy, 6 trinket, 7 Recall, 8 role quest). */
const ITEM_SLOT_COUNT = 9;

/** Podmnožina `ConfirmedGame`, kterou databáze čte. */
export interface AgentConfirmedGame {
  game: {
    durationSeconds: number | null;
    winner: string | null;
    firstBloodPlayer: string | null;
    firstBloodTeam: string | null;
    firstDragonTeam: string | null;
    firstBaronTeam: string | null;
    firstTowerTeam: string | null;
  };
  teams: Array<{
    name: string;
    side: "BLUE" | "RED";
    gold: number | null;
    goldDiff?: number | null;
    objectives?: {
      dragons: number;
      dragonTypes: Record<string, number>;
      dragonSoul: string | null;
      barons: number;
      towers: number;
    };
  }>;
  players: Array<{
    name: string;
    side: "BLUE" | "RED";
    championName: string;
    championKey?: string | null;
    kills: number | null;
    deaths: number | null;
    assists: number | null;
    cs: number | null;
    vision: number | null;
    gold: number | null;
    pentakills: number;
    soloKills?: number;
    slot?: number | null;
    goldDiffAt14?: number | null;
    csDiffAt14?: number | null;
    items?: number[];
    itemSlots?: number[];
    summonerSpells?: string[];
  }>;
  goldTimeline?: Array<{ gameTime: number; teams: { BLUE: number; RED: number } }>;
  objectiveTimeline?: Array<{
    kind: string;
    side: "BLUE" | "RED";
    gameTime: number;
    dragonType: string | null;
    stolen?: boolean;
  }>;
}

type Side = "blue" | "red";

const SPELL = /^[A-Za-z0-9_ '.-]{1,40}$/;

export async function buildAgentResult(confirmed: AgentConfirmedGame) {
  if (!confirmed?.game || !Array.isArray(confirmed.players) || !Array.isArray(confirmed.teams)) {
    throw new Error("Neúplný výsledek hry.");
  }

  const sideOfTeam = (name: string | null): Side | null => {
    if (!name) return null;
    const team = confirmed.teams.find((t) => t.name === name);
    return team ? (team.side === "BLUE" ? "blue" : "red") : null;
  };

  const championKey = await championKeyResolver();
  const firstBloodSide = sideOfTeam(confirmed.game.firstBloodTeam);

  const teams = Object.fromEntries(
    confirmed.teams.map((team) => [
      team.side === "BLUE" ? "blue" : "red",
      {
        gold: roundOrNull(team.gold),
        goldDiff: roundOrNull(team.goldDiff),
        dragons: team.objectives?.dragons ?? 0,
        dragonTypes: team.objectives?.dragonTypes ?? {},
        dragonSoul: team.objectives?.dragonSoul ?? null,
        barons: team.objectives?.barons ?? 0,
        towers: team.objectives?.towers ?? 0,
      },
    ]),
  );

  const players = confirmed.players.map((player) => {
    const side: Side = player.side === "BLUE" ? "blue" : "red";
    return {
      side,
      slot: player.slot ?? null,
      name: player.name,
      championKey: championKey(player.championKey ?? player.championName),
      kills: player.kills ?? 0,
      deaths: player.deaths ?? 0,
      assists: player.assists ?? 0,
      cs: roundOrNull(player.cs),
      gold: roundOrNull(player.gold),
      vision: roundOrNull(player.vision),
      pentakills: player.pentakills ?? 0,
      soloKills: player.soloKills ?? 0,
      goldDiffAt14: roundOrNull(player.goldDiffAt14),
      csDiffAt14: roundOrNull(player.csDiffAt14),
      items: itemsOf(player),
      summonerSpells: Array.isArray(player.summonerSpells)
        ? player.summonerSpells.filter((spell) => typeof spell === "string" && SPELL.test(spell)).slice(0, 2)
        : [],
      firstBlood: player.name === confirmed.game.firstBloodPlayer && side === firstBloodSide,
    };
  });

  return {
    durationSeconds: roundOrNull(confirmed.game.durationSeconds),
    winnerSide: sideOfTeam(confirmed.game.winner),
    teams,
    first: {
      dragon: sideOfTeam(confirmed.game.firstDragonTeam),
      baron: sideOfTeam(confirmed.game.firstBaronTeam),
      tower: sideOfTeam(confirmed.game.firstTowerTeam),
    },
    players,
    goldTimeline: (confirmed.goldTimeline ?? []).map((sample) => ({
      t: Math.round(sample.gameTime),
      blue: Math.round(sample.teams.BLUE),
      red: Math.round(sample.teams.RED),
    })),
    objectives: (confirmed.objectiveTimeline ?? [])
      .filter((event) => (event.kind === "dragon" || event.kind === "baron") && Number.isFinite(event.gameTime))
      .map((event) => ({
        t: Math.round(event.gameTime),
        side: event.side === "BLUE" ? "blue" : "red",
        kind: event.kind,
        dragonType: event.kind === "dragon" ? (event.dragonType?.toLowerCase() ?? null) : null,
        stolen: Boolean(event.stolen),
      })),
    raw: confirmed,
  };
}

/** Itemy po slotech (9 míst, 0 = prázdno), jinak starší seznam bez prázdných míst. */
function itemsOf(player: { items?: number[]; itemSlots?: number[] }): number[] {
  const slots = player.itemSlots;
  if (Array.isArray(slots) && slots.length === ITEM_SLOT_COUNT && slots.every((id) => Number.isInteger(id) && id >= 0)) {
    return slots;
  }
  return Array.isArray(player.items) ? player.items.filter((id) => Number.isInteger(id) && id > 0) : [];
}

function roundOrNull(value: number | null | undefined): number | null {
  return typeof value === "number" && Number.isFinite(value) ? Math.round(value) : null;
}
