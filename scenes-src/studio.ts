/**
 * Produkční studio v Agentovi — data stránky a povolené akce.
 *
 * Přenesená stránka `/production/<platforma>` webu: načítá totéž stejnými
 * funkcemi webu (`@/lib/admin/broadcast` …), jen jako producent přihlášený
 * v Agentovi. Náhledy a adresy scén míří na lokální scény Agenta, takže
 * studio ani OBS web nezatěžují.
 *
 * Zápisy dělají server akce webu (`STUDIO_ACTIONS`) — tytéž RPC, tatáž
 * kontrola role v databázi (`is_producer()`), tentýž audit.
 */
import * as broadcastActions from "@/lib/admin/broadcast-actions";
import {
  getBroadcastEvents,
  getBroadcastStates,
  getContextMatches,
  getContextPlayers,
  getEventInterviewOptions,
  getInterviewGuestOptions,
  getScenes,
  readContextValues,
} from "@/lib/admin/broadcast";
import { getAssignments } from "@/lib/admin/caster-control";
import * as casterActions from "@/lib/admin/caster-control-actions";
import { leagueToday } from "@/lib/admin/production";
import { getCurrentUser } from "@/lib/auth";
import { suggestMatches } from "@/lib/broadcast/match-suggest";
import { OBS_SCENE_SLUGS, type ObsScene } from "@/lib/broadcast/obs-scenes";
import { autoCountdown } from "@/lib/broadcast/scene-data";
import { canUseTrialData } from "@/lib/broadcast/trial-access";
import { productionInfo, productionLabel, type ProductionNumber } from "@/lib/production";
import * as claimActions from "@/lib/production-claim-actions";
import { getProductionClaim } from "@/lib/production-claims";

import { PODCAST_ACTIONS } from "./podcast";

/**
 * Server akce, které smí studio v Agentovi volat (klíč = cesta modulu
 * v `src/` webu, jak ji posílá most v klientu). Nic jiného se zavolat nedá.
 */
export const STUDIO_ACTIONS: Record<string, Record<string, unknown>> = {
  "lib/admin/broadcast-actions": broadcastActions,
  "lib/admin/caster-control-actions": casterActions,
  "lib/production-claim-actions": claimActions,
  "lib/podcast-actions": PODCAST_ACTIONS,
};

/** Adresa lokální scény Agenta (`/scenes/twitch/match-intro`). */
function localScenePath(slug: string, scene: ObsScene): string {
  return `/scenes/${slug}/${OBS_SCENE_SLUGS[scene]}`;
}

/** Okamžik jako `HH:MM` v ligovém pásmu — tvar pro `<input type="time">`. */
function pragueTime(value: string | null): string | null {
  if (!value) return null;
  return new Intl.DateTimeFormat("cs-CZ", {
    timeZone: "Europe/Prague",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

/** Všechno, co potřebuje stránka studia jedné produkce (port page.tsx webu). */
export async function loadStudio(production: ProductionNumber, options: { demo?: boolean } = {}) {
  const user = await getCurrentUser();
  if (!user) return { signedIn: false as const };

  const isAdmin = user.roles.includes("admin");
  const isProducer = isAdmin || user.roles.includes("producer");
  const claim = await getProductionClaim(production, user.id);
  const canTrial = canUseTrialData(user.roles);
  const demo = canTrial && Boolean(options.demo);
  const slug = productionInfo(production)?.slug ?? "twitch";
  const base = {
    signedIn: true as const,
    production,
    slug,
    label: productionLabel(production),
    user: { nick: user.nick, isAdmin, isProducer },
    claim,
    canTrial,
    demo,
  };

  // Produkci drží někdo jiný a tohle není admin: studio ukáže jen držení.
  if (!isProducer || (!isAdmin && !claim?.isMine)) return { ...base, studio: null };

  const date = leagueToday();
  const [states, events, matches, assignments, countdownAuto] = await Promise.all([
    getBroadcastStates(),
    getBroadcastEvents(demo),
    getContextMatches(production),
    getAssignments(date),
    autoCountdown(date, production),
  ]);

  const state = states.find((item) => item.production === production);
  if (!state) throw new Error("Produkce nemá stav vysílání.");

  const activeEvent = events.find((item) => item.id === state.programEventId) ?? null;
  const context = readContextValues(state.programContext);

  const [players, scenes, eventInterview, interviewGuests] = await Promise.all([
    getContextPlayers(matches.flatMap((match: { teams: { id: string }[] }) => match.teams.map((team) => team.id))),
    getScenes(activeEvent?.template ?? null),
    activeEvent?.template === "jungle_clear" ? getEventInterviewOptions(activeEvent.id) : null,
    getInterviewGuestOptions(),
  ]);

  const suggestions = suggestMatches(matches, production, date);

  const cards: Array<{ key: string; label: string; description: string | null; path: string }> = scenes
    .filter((scene) => scene.isAvailable && scene.scene in OBS_SCENE_SLUGS)
    .map((scene) => ({
      key: scene.scene,
      label: scene.label,
      description: scene.description,
      path: localScenePath(slug, scene.scene as ObsScene),
    }));
  cards.push({
    key: "panel",
    label: "Panely casterů",
    description:
      "Průhledná vrstva s panely z Caster HUBu. Dej ji v OBS nahoru do scén, kde je mají diváci vidět.",
    path: `/scenes/${slug}/panel`,
  });

  const seatFor = (role: "caster_1" | "caster_2") => {
    const found = assignments.find((item) => item.production === production && item.role === role);
    return {
      role,
      label: role === "caster_1" ? "Komentátor 1" : "Komentátor 2",
      assignmentId: found?.id ?? null,
      userId: found?.userId ?? null,
      name: found?.name ?? null,
      webcamUrl: (role === "caster_1" ? state.caster1WebcamUrl : state.caster2WebcamUrl) ?? "",
      webcamOn: role === "caster_1" ? state.caster1WebcamOn : state.caster2WebcamOn,
    };
  };

  return {
    ...base,
    studio: {
      date,
      activeEventName: activeEvent?.name ?? null,
      liveContext: {
        production,
        today: date,
        matches,
        players,
        events,
        eventInterview,
        interviewGuests,
        current: {
          eventId: state.programEventId,
          matchId: context.match_id ?? "",
          player1: context.player_1 ?? "",
          player2: context.player_2 ?? "",
          player1Role: context.player_1_role ?? "",
          player2Role: context.player_2_role ?? "",
        },
        suggestedMatchId: suggestions.next,
        suggestedLastMatchId: suggestions.last,
        countdownOverride: pragueTime(state.countdownOverride),
        countdownAuto: pragueTime(countdownAuto),
      },
      seats: [seatFor("caster_1"), seatFor("caster_2")],
      cards,
    },
  };
}

export type StudioData = Awaited<ReturnType<typeof loadStudio>>;
