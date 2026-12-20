// Shim `next/navigation` pro serverový kód webu v Agentovi: přesměrování
// a 404 se v Agentovi nedějí, kód se jen zastaví chybou.
export function redirect(url: string): never {
  throw new Error(`Přesměrování na ${url} (v Agentovi nedostupné).`);
}
export function notFound(): never {
  throw new Error("Nenalezeno.");
}
