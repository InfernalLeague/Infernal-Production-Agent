/**
 * Shim `next/cache` pro data scén v Agentovi.
 *
 * `unstable_cache` na webu drží výsledek (např. aktivní split) v datové keši
 * Next.js. Tady stejná sémantika v paměti procesu: výsledek platí
 * `revalidate` sekund, souběžná volání se stejnými argumenty sdílí jeden
 * dotaz a výjimka se neukládá (výpadek databáze nezůstane v keši).
 * Invalidace tagem (`revalidateTag`) dělá admin na webu — Agent ji nevidí,
 * proto je TTL jediná cesta a zůstává krátká.
 */
type Entry = { at: number; value?: unknown; pending?: Promise<unknown> };

const DEFAULT_TTL_S = 60;

export function unstable_cache<A extends unknown[], R>(
  fn: (...args: A) => Promise<R>,
  keyParts: string[] = [],
  options: { revalidate?: number | false; tags?: string[] } = {},
): (...args: A) => Promise<R> {
  const ttlMs = (typeof options.revalidate === "number" ? options.revalidate : DEFAULT_TTL_S) * 1000;
  const entries = new Map<string, Entry>();

  return (...args: A): Promise<R> => {
    const key = JSON.stringify([keyParts, args]);
    const now = Date.now();
    const entry = entries.get(key);
    if (entry?.pending) return entry.pending as Promise<R>;
    if (entry && "value" in entry && now - entry.at < ttlMs) return Promise.resolve(entry.value as R);

    const pending = fn(...args).then(
      (value) => {
        entries.set(key, { at: Date.now(), value });
        return value;
      },
      (error) => {
        entries.delete(key);
        throw error;
      },
    );
    entries.set(key, { at: now, pending });
    return pending;
  };
}

export function revalidateTag(_tag: string): void {}
export function revalidatePath(_path: string): void {}
export function unstable_noStore(): void {}
