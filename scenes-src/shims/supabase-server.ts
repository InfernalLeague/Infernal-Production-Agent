/**
 * Shim `@/lib/supabase/server` webu: místo klientů z env a cookies Next.js
 * dostanou data scén klienty Production Agenta (`setSceneClients`).
 *
 *  - `createPublicClient` → anonymní klient Agenta. Stejná role jako browser
 *    source v OBS na webu, takže na obraz projde jen to, co RLS pustí anonymovi.
 *  - `createServiceClient` / `createSessionClient` → přihlášený producent.
 *    Web tu sahá po service roli (hovery draftu, soupiska šampiona); Agent ji
 *    nemá a nesmí mít, takže dostane, co RLS pustí producentovi. Bez
 *    přihlášení se vrátí anonym — scéna pak jen ukáže méně, ale nespadne.
 */
type AnyClient = any; // eslint-disable-line @typescript-eslint/no-explicit-any

let publicClient: AnyClient = null;
let producerClient: () => AnyClient | null = () => null;

export function setSceneClients(clients: { publicClient: AnyClient; producerClient: () => AnyClient | null }): void {
  publicClient = clients.publicClient;
  producerClient = clients.producerClient;
}

function requirePublic(): AnyClient {
  if (!publicClient) throw new Error("Klienti scén nejsou nastavení (setSceneClients).");
  return publicClient;
}

export function createPublicClient(): AnyClient {
  return requirePublic();
}

export async function createSessionClient(): Promise<AnyClient> {
  return producerClient() ?? requirePublic();
}

export function createServiceClient(): AnyClient {
  return producerClient() ?? requirePublic();
}
