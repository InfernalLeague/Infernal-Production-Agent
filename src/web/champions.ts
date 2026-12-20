import fs from "node:fs";
import path from "node:path";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import { writeJsonAtomic } from "../util/storage.js";

/**
 * Katalog championů z Data Dragonu (klíč „MonkeyKing“ ↔ jméno „Wukong“).
 * Web ukládá picky i `game_players` pod interním klíčem Data Dragonu, takže
 * ho Agent musí před odesláním výsledku přeložit stejně. Katalog drží
 * v paměti a na disku (24 h); když Data Dragon nedojede, použije se poslední
 * uložený a bez něj se jméno jen zbaví mezer a znaků.
 */

const DDRAGON = "https://ddragon.leagueoflegends.com";
const DAY_MS = 86_400_000;

interface CatalogEntry {
  key: string;
  name: string;
}

let memory: { at: number; entries: CatalogEntry[] } | null = null;

const cacheFile = () => path.join(config.paths.data, "ddragon_champions.json");

function readDisk(): { at: number; entries: CatalogEntry[] } | null {
  try {
    const raw = JSON.parse(fs.readFileSync(cacheFile(), "utf8")) as { at?: number; entries?: CatalogEntry[] };
    return Array.isArray(raw.entries) && raw.entries.length ? { at: raw.at ?? 0, entries: raw.entries } : null;
  } catch {
    return null;
  }
}

async function download(): Promise<CatalogEntry[] | null> {
  try {
    const versions = (await (await fetch(`${DDRAGON}/api/versions.json`, { signal: AbortSignal.timeout(10_000) })).json()) as string[];
    const version = versions[0];
    if (!version) return null;
    const response = await fetch(`${DDRAGON}/cdn/${version}/data/en_US/champion.json`, { signal: AbortSignal.timeout(15_000) });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data: Record<string, { id: string; name: string }> };
    const entries = Object.values(payload.data).map((champion) => ({ key: champion.id, name: champion.name }));
    return entries.length ? entries : null;
  } catch (error) {
    log.warn(`Katalog championů se nestáhl: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  }
}

async function getCatalog(): Promise<CatalogEntry[]> {
  if (memory && Date.now() - memory.at < DAY_MS) return memory.entries;
  const disk = memory ?? readDisk();
  if (disk && Date.now() - disk.at < DAY_MS) {
    memory = disk;
    return disk.entries;
  }
  const fresh = await download();
  if (fresh) {
    memory = { at: Date.now(), entries: fresh };
    try {
      writeJsonAtomic(cacheFile(), memory);
    } catch {
      /* cache je jen urychlení */
    }
    return fresh;
  }
  // Stažení selhalo: starý katalog je lepší než žádný.
  if (disk) {
    memory = { at: Date.now() - DAY_MS + 10 * 60_000, entries: disk.entries }; // zkusit znovu za ~10 min
    return disk.entries;
  }
  return [];
}

const normalize = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Jméno nebo klíč championa → klíč Data Dragonu (bez katalogu vstup bez mezer a znaků). */
export async function championKeyResolver(): Promise<(value: string) => string> {
  const index = new Map<string, string>();
  for (const champion of await getCatalog()) {
    index.set(normalize(champion.key), champion.key);
    index.set(normalize(champion.name), champion.key);
  }
  return (value) => index.get(normalize(value)) ?? value.replace(/[^A-Za-z0-9]/g, "");
}
