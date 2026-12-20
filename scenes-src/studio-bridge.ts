/**
 * Most server akcí webu do Agenta.
 *
 * Komponenty studia importují server akce (`"use server"`) z webu. Build
 * (scripts/build-scenes.mjs) je v klientu nahradí funkcemi, které zavolají
 * tuhle — a ta pošle volání na lokální server Agenta, kde běží skutečná
 * akce z webu jako přihlášený producent. Výsledek se vrátí jako u Next.js.
 */
export async function callStudioAction(module: string, name: string, args: unknown[]): Promise<unknown> {
  const response = await fetch("/api/studio/action", {
    method: "POST",
    // Vlastní hlavička: cizí stránka v prohlížeči ji bez CORS poslat nesmí.
    headers: { "Content-Type": "application/json", "X-Infernal-Studio": "1" },
    body: JSON.stringify({ module, name, args }),
  });
  const body = (await response.json().catch(() => ({}))) as { result?: unknown; error?: string };
  if (!response.ok) throw new Error(body.error ?? `Akce ${name} selhala (HTTP ${response.status}).`);
  // Na webu po zápisu stránku obnoví `revalidatePath`; tady si studio data
  // načte znovu samo. Čtení (hledání) a tep držení produkce nic nemění.
  if (!/^(search|heartbeat)/.test(name)) window.dispatchEvent(new Event("studio:refresh"));
  return body.result;
}
