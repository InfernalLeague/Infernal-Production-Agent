// Shim `next/headers`: Agent nemá cookies prohlížeče. Session klienta dodává
// Agent sám (viz supabase-server.ts), takže se sem nic reálně nepíše.
export async function cookies() {
  return {
    getAll: () => [] as Array<{ name: string; value: string }>,
    get: (_name: string) => undefined,
    set: () => undefined,
  };
}

export async function headers() {
  return new Headers();
}
