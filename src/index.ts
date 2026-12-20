import { config } from "./config.js";
import { log } from "./util/logger.js";
import { LeagueDataCollector } from "./league/LeagueDataCollector.js";
import { LiveClientApi } from "./league/LiveClientApi.js";
import { MockLiveClient } from "./league/MockLiveClient.js";
import type { LiveDataSource } from "./league/LiveDataSource.js";
import { GameManager } from "./core/GameManager.js";
import { Autopilot } from "./core/Autopilot.js";
import { startServer } from "./server/server.js";
import { LeagueBroadcastCollector } from "./live/LeagueBroadcastCollector.js";
import { LiveStreamPublisher } from "./live/LiveStreamPublisher.js";
import { auth } from "./web/auth.js";

/**
 * Vstupní bod Infernal Production Agenta.
 * Sestaví: zdroj dat → collector → game manager (+ autopilot) → web server.
 */
function main(): void {
  log.info(`Infernal Production Agent v${config.version}`);

  const source: LiveDataSource = config.mock
    ? new MockLiveClient()
    : new LiveClientApi(config.liveApiBase);

  const collector = new LeagueDataCollector(source, config.pollIntervalMs);
  const broadcast = new LeagueBroadcastCollector(
    config.leagueBroadcast.host,
    config.leagueBroadcast.port,
    config.leagueBroadcast.enabled && !config.mock,
  );
  const publisher = new LiveStreamPublisher();
  const manager = new GameManager(collector, broadcast, publisher);
  const autopilot = new Autopilot(manager);
  manager.start();
  autopilot.start();
  // Přihlášení produkce (Discord): po každé změně překreslit dashboard a načíst program.
  auth.on("change", () => {
    manager.notify();
    autopilot.authChanged();
  });
  void auth.init().catch((error) => log.warn(`Obnovení přihlášení selhalo: ${(error as Error).message}`));
  startServer(manager, autopilot);
}

main();
