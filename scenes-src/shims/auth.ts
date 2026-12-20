/**
 * Shim `@/lib/auth` webu pro studio v Agentovi.
 *
 * Na webu se uživatel bere z cookies; v Agentovi je to producent přihlášený
 * Discordem (session klient z `supabase-server.ts`). Jméno a role se čtou
 * stejně jako na webu, jen se drží 5 minut — akce studia se jinak ptají
 * na uživatele při každém kliknutí. Místo přesměrování na přihlášení webu
 * se vyhodí chyba, kterou studio ukáže.
 */
import { createSessionClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";

export type AppRole = Database["public"]["Enums"]["app_role"];

export type AdminUser = {
  id: string;
  email: string | null;
  nick: string;
  avatarUrl: string | null;
  discordId: string | null;
  roles: AppRole[];
};

const TTL_MS = 5 * 60_000;
let cached: { at: number; user: AdminUser } | null = null;

export async function getCurrentUser(): Promise<AdminUser | null> {
  const supabase = await createSessionClient();
  const { data } = await supabase.auth.getSession();
  const authUser = data?.session?.user;
  if (!authUser) {
    cached = null;
    return null;
  }
  if (cached && cached.user.id === authUser.id && Date.now() - cached.at < TTL_MS) return cached.user;

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("hub_nick, discord_username, discord_id, avatar_url").eq("id", authUser.id).maybeSingle(),
    supabase.from("user_roles").select("role").eq("user_id", authUser.id),
  ]);
  const user: AdminUser = {
    id: authUser.id,
    email: authUser.email ?? null,
    nick: profile?.hub_nick ?? profile?.discord_username ?? authUser.email?.split("@")[0] ?? "Neznámý uživatel",
    avatarUrl: profile?.avatar_url ?? null,
    discordId: profile?.discord_id ?? null,
    roles: ((roleRows ?? []) as Array<{ role: AppRole }>).map((row) => row.role),
  };
  cached = { at: Date.now(), user };
  return user;
}

/** Po odhlášení / přihlášení jiného účtu v Agentovi. */
export function forgetCurrentUser(): void {
  cached = null;
}

export async function requireProducer(): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Nejsi v Agentovi přihlášený — přihlas se přes Discord.");
  if (!user.roles.includes("admin") && !user.roles.includes("producer")) {
    throw new Error("Nemáš roli produkce — požádej admina o přidělení.");
  }
  return user;
}

/** Smí uživatel do podcast studia? Admin nebo člen týmu s rolí Podcaster (jako web). */
export async function canPodcast(user: AdminUser | null): Promise<boolean> {
  if (!user) return false;
  if (user.roles.includes("admin")) return true;
  const supabase = await createSessionClient();
  const { data } = await supabase
    .from("staff_role_members")
    .select("role_key")
    .eq("user_id", user.id)
    .eq("role_key", "podcaster");
  return (data ?? []).length > 0;
}

export async function requirePodcaster(): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("Nejsi v Agentovi přihlášený — přihlas se přes Discord.");
  if (!(await canPodcast(user))) throw new Error("Podcast studio je pro podcastery a admina.");
  return user;
}

export async function requireAdmin(): Promise<AdminUser> {
  const user = await getCurrentUser();
  if (!user?.roles.includes("admin")) throw new Error("Tahle akce je jen pro admina.");
  return user;
}
