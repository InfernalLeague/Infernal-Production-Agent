import { test } from "node:test";
import assert from "node:assert/strict";
import { SceneHub } from "./SceneHub.js";

/** Hub se zdroji bez sítě: místo načítání se jen zapisuje, co by se obnovilo. */
function hubWith(scenes: string[]) {
  const hub = new SceneHub();
  const internal = hub as unknown as {
    entry(production: number, scene: string, demo: boolean): { clients: Set<unknown> };
    refreshSoon(entry: { scene: string }): void;
    tokens: Map<number, number>;
  };
  const refreshed: string[] = [];
  const sent: string[] = [];
  internal.refreshSoon = (entry) => refreshed.push(entry.scene);
  for (const scene of scenes) {
    internal.entry(1, scene, false).clients.add({ send: (json: string) => sent.push(json), ping: () => undefined });
  }
  return { hub, internal, refreshed, sent };
}

test("signál z draftu obnoví jen scény s draftem", () => {
  const { hub, refreshed } = hubWith(["waiting", "standings", "match_intro"]);
  hub.handleSignal(1, false, { source: "champion_draft_actions" });
  assert.deepEqual(refreshed, ["match_intro"]);
});

test("první signál s tokenem obnoví data, ne celou stránku", () => {
  const { hub, refreshed, sent } = hubWith(["waiting"]);
  hub.handleSignal(1, false, { refresh_token: 3 });
  assert.deepEqual(refreshed, ["waiting"]);
  assert.equal(sent.length, 0);
});

test("změněný refresh_token (Force refresh) načte stránky v OBS znovu", () => {
  const { hub, internal, refreshed, sent } = hubWith(["waiting", "standings"]);
  internal.tokens.set(1, 3);
  hub.handleSignal(1, false, { refresh_token: 4 });
  assert.deepEqual(refreshed, []);
  assert.equal(sent.filter((chunk) => chunk.includes('"type":"reload"')).length, 2);
});

test("signál jiné produkce scénu nechá být", () => {
  const { hub, refreshed } = hubWith(["waiting"]);
  hub.handleSignal(2, false, {});
  assert.deepEqual(refreshed, []);
});

test("signál podcastu překreslí všechny scény podcastu, ligové ne", () => {
  const { hub, internal, refreshed } = hubWith(["waiting"]);
  internal.entry(0, "webcams", false).clients.add({ send: () => undefined, ping: () => undefined });
  internal.entry(0, "league", false).clients.add({ send: () => undefined, ping: () => undefined });
  hub.handleSignal(0, false, { refresh_token: 9 });
  assert.deepEqual(refreshed, ["webcams", "league"]);
});
