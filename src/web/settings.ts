/**
 * Produkce Agenta (Twitch / Kick).
 *
 * Od verze s přihlášením přes Discord tu nejsou žádné tokeny: Agent mluví
 * s databází jako přihlášený producent (viz auth.ts) a obě produkce smí.
 * Operátor si po přihlášení vybere, kterou produkci zrovna dělá.
 */

export type ProductionKey = "twitch" | "kick";
export const PRODUCTION_KEYS: ProductionKey[] = ["twitch", "kick"];

/** Číslo produkce na webu (`matches.production`). */
export const PRODUCTION_NUMBER: Record<ProductionKey, number> = { twitch: 1, kick: 2 };

export function productionKeyOf(value: unknown): ProductionKey | null {
  return value === "twitch" || value === "kick" ? value : null;
}

/** Produkce vybraná v dashboardu. Jen v paměti — dashboard ji po startu pošle sám. */
let activeProduction: ProductionKey | null = null;

export function setActiveProduction(production: ProductionKey | null): void {
  activeProduction = production;
}

export function getActiveProduction(): ProductionKey | null {
  return activeProduction;
}
