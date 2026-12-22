import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, afterEach, beforeEach, mock, test } from "node:test";
import { GameState } from "@bluebottle_gg/league-broadcast-client";

// Data hry do dočasné složky; config ji čte při importu, proto dynamicky.
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ilt-agent-test-"));
process.env.INFERNAL_DATA_DIR = dir;
const { GameManager } = await import("./GameManager.js");
const { programRefreshDelay } = await import("./Autopilot.js");
after(() => fs.rmSync(dir, { recursive: true, force: true }));

class FakeCollector extends EventEmitter {
  reachable = true;
  lastOkAt: number | null = null;
}
class FakeBroadcast extends EventEmitter {
  fresh = false;
  connected = false;
  gameState: string | null = null;
  isFresh = () => this.fresh;
  getStatus = () => ({ connected: this.connected, gameState: this.gameState });
}
class FakePublisher extends EventEmitter {
  finalized = 0;
  beginGame = () => {};
  publishEvent = () => {};
  publishSnapshot = () => {};
  finalize = () => void this.finalized++;
  getStatus = () => ({});
}

const START = Date.parse("2026-10-01T18:00:00Z");
const riot = (gameTime: number, events: object[] = []) => ({ allPlayers: [], events: { Events: events }, gameData: { gameTime } });
const GAME_END = { EventID: 99, EventName: "GameEnd", EventTime: 1800, Result: "Win" };

function setup(previousDuration: number | null = null) {
  const collector = new FakeCollector();
  const broadcast = new FakeBroadcast();
  const publisher = new FakePublisher();
  const manager = new GameManager(collector as never, broadcast as never, publisher as never);
  manager.createGame({ team1: "Alfa", team2: "Beta", gameNumber: 1, seriesFormat: "BO3", previousDuration });
  const status = () => manager.currentSession()!.status;
  return { collector, broadcast, publisher, manager, status };
}

beforeEach(() => mock.timers.enable({ apis: ["Date", "setTimeout"], now: START }));
afterEach(() => mock.timers.reset());

test("GameEnd z Live API ukončí hru hned a jen jednou", () => {
  const { collector, publisher, manager, status } = setup();
  collector.emit("data", riot(100));
  assert.equal(status(), "LIVE");
  collector.emit("data", riot(1800, [GAME_END]));
  assert.equal(status(), "GAME_ENDED");
  collector.emit("data", riot(1801, [GAME_END]));
  assert.equal(publisher.finalized, 1);
  assert.ok(manager.currentSession()!.finalSnapshot);
});

test("stojící čas ukončí hru po 20 s, když LeagueBroadcast mlčí", () => {
  const { collector, status } = setup();
  collector.emit("data", riot(1499)); // spustí hru, čas se měří od dalšího čtení
  collector.emit("data", riot(1500));
  mock.timers.tick(19_000);
  collector.emit("data", riot(1500));
  assert.equal(status(), "LIVE");
  mock.timers.tick(1_000);
  collector.emit("data", riot(1500));
  assert.equal(status(), "GAME_ENDED");
});

test("pauza hru neukončí", () => {
  const { collector, broadcast, status } = setup();
  broadcast.gameState = "Paused";
  collector.emit("data", riot(1499));
  collector.emit("data", riot(1500));
  mock.timers.tick(600_000);
  collector.emit("data", riot(1500));
  assert.equal(status(), "LIVE");
});

test("krátký výpadek Live API hru neukončí, delší než 12 s ano", () => {
  const { collector, status } = setup();
  collector.emit("data", riot(1500));
  collector.lastOkAt = Date.now();
  mock.timers.tick(11_000);
  collector.emit("unreachable");
  assert.equal(status(), "LIVE");
  mock.timers.tick(1_000);
  collector.emit("unreachable");
  assert.equal(status(), "GAME_ENDED");
});

test("GameOver z LeagueBroadcastu ukončí hru", () => {
  const { collector, broadcast, status } = setup();
  collector.emit("data", riot(1500));
  broadcast.emit("gameStatus", GameState.GameOver);
  assert.equal(status(), "GAME_ENDED");
});

test("OutOfGame platí jen při trvajícím spojení", () => {
  const lost = setup();
  lost.collector.emit("data", riot(1500));
  lost.broadcast.gameState = "OutOfGame";
  lost.broadcast.emit("gameStatus", GameState.OutOfGame);
  mock.timers.tick(1500);
  assert.equal(lost.status(), "LIVE");

  const real = setup();
  real.collector.emit("data", riot(1500));
  real.broadcast.connected = true;
  real.broadcast.gameState = "OutOfGame";
  real.broadcast.emit("gameStatus", GameState.OutOfGame);
  mock.timers.tick(1500);
  assert.equal(real.status(), "GAME_ENDED");
});

test("výsledková obrazovka minulé hry nespustí další hru", () => {
  const { collector, status } = setup(1800);
  collector.emit("data", riot(1800, [GAME_END]));
  collector.emit("data", riot(1800));
  assert.equal(status(), "WAITING_FOR_GAME");
  collector.emit("data", riot(60));
  assert.equal(status(), "LIVE");
});

test("vítěz musí být jeden z týmů a běžící hra se nedá přepsat", () => {
  const { collector, manager } = setup();
  collector.emit("data", riot(100));
  assert.throws(() => manager.setWinner("Gama"));
  assert.throws(() => manager.createGame({ team1: "C", team2: "D", gameNumber: 1, seriesFormat: "BO3" }));
});

test("program se čte často jen kolem zápasu", () => {
  const at = (iso: string, status = "scheduled") => [{ status, scheduledAt: iso }];
  assert.equal(programRefreshDelay([], START), 120_000);
  assert.equal(programRefreshDelay(at("2026-10-01T20:00:00Z"), START), 120_000);
  assert.equal(programRefreshDelay(at("2026-10-01T18:59:00Z"), START), 15_000);
  assert.equal(programRefreshDelay(at("2026-10-01T17:00:00Z"), START), 15_000);
  assert.equal(programRefreshDelay(at("2026-10-01T17:00:00Z", "finished"), START), 120_000);
});
