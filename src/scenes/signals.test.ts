import { test } from "node:test";
import assert from "node:assert/strict";
import { isPlatform, PLATFORM_PRODUCTION, signalTouchesScene } from "./signals.js";

test("signál bez zdroje překreslí každou scénu", () => {
  assert.equal(signalTouchesScene(undefined, "waiting"), true);
  assert.equal(signalTouchesScene(undefined, "standings"), true);
});

test("pick v draftu se netýká Waiting ani Standings", () => {
  assert.equal(signalTouchesScene("champion_draft_actions", "waiting"), false);
  assert.equal(signalTouchesScene("champion_draft_actions", "standings"), false);
  assert.equal(signalTouchesScene("champion_draft_actions", "match_intro"), true);
  assert.equal(signalTouchesScene("champion_draft_actions", "champion_draft"), true);
});

test("hover a predikce jen do scény draftu", () => {
  assert.equal(signalTouchesScene("champion_draft_hovers", "match_intro"), false);
  assert.equal(signalTouchesScene("twitch_predictions", "champion_draft"), true);
});

test("neznámý zdroj překreslí všechny scény", () => {
  assert.equal(signalTouchesScene("games", "standings"), true);
});

test("platformy odpovídají produkcím webu", () => {
  assert.equal(PLATFORM_PRODUCTION.twitch, 1);
  assert.equal(PLATFORM_PRODUCTION.kick, 2);
  assert.equal(isPlatform("kick"), true);
  assert.equal(isPlatform("toString"), false);
  assert.equal(isPlatform("youtube"), false);
});
