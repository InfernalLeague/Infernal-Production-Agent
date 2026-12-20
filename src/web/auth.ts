import { spawn } from "node:child_process";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "../config.js";
import { log } from "../util/logger.js";
import { WebApiError } from "./errors.js";

/**
 * Přihlášení produkce přes Discord (Supabase Auth) — stejné jako na webu.
 *
 * Tok: OAuth PKCE s loopback návratem. Agent vytvoří přihlašovací adresu,
 * otevře ji v systémovém prohlížeči a Discord se vrátí na
 * `http://127.0.0.1:<port>/auth/callback?code=…`; tam server zavolá
 * `completeLogin(code)` a vymění kód za session. Session (access + refresh
 * token) se ukládá šifrovaně přes Electron `safeStorage`; mimo Electron
 * (dev, mock) jako prostý soubor v datové složce s varováním v logu.
 *
 * Pustí se jen ten, kdo má roli admin / producer (`is_producer()`). Obě
 * produkce smí; kterou dělá, určuje operátor v dashboardu.
 */

/** Most do Electron main procesu (main.mjs ho nastaví před startem backendu). */
interface InfernalHost {
  openExternal?: (url: string) => Promise<void>;
  safeStorage?: {
    isEncryptionAvailable(): boolean;
    encryptString(plain: string): Buffer;
    decryptString(encrypted: Buffer): string;
  };
}
const host = (): InfernalHost => (globalThis as { infernalHost?: InfernalHost }).infernalHost ?? {};

export type AuthState = "signedOut" | "signingIn" | "checking" | "ok" | "noRole" | "error";

export interface AuthUser {
  id: string;
  name: string;
  avatarUrl: string | null;
}

export interface AuthStatus {
  state: AuthState;
  user: AuthUser | null;
  message: string | null;
}

export const CALLBACK_PATH = "/auth/callback";
export const callbackUrl = (): string => `http://127.0.0.1:${config.port}${CALLBACK_PATH}`;

/** Úložiště session pro supabase-js: jedna šifrovaná mapa klíč → hodnota. */
class SessionStorage {
  private cache: Record<string, string> | null = null;
  private warned = false;

  private encryptedFile = () => path.join(config.paths.data, "auth_session.bin");
  private plainFile = () => path.join(config.paths.data, "auth_session.json");

  private load(): Record<string, string> {
    if (this.cache) return this.cache;
    let loaded: Record<string, string> = {};
    try {
      const safe = host().safeStorage;
      if (safe?.isEncryptionAvailable() && fs.existsSync(this.encryptedFile())) {
        loaded = JSON.parse(safe.decryptString(fs.readFileSync(this.encryptedFile())));
      } else if (!safe && fs.existsSync(this.plainFile())) {
        loaded = JSON.parse(fs.readFileSync(this.plainFile(), "utf8"));
      }
    } catch (error) {
      log.warn(`Uložené přihlášení se nepodařilo přečíst, přihlas se znovu: ${(error as Error).message}`);
      loaded = {};
    }
    this.cache = loaded;
    return loaded;
  }

  private save(): void {
    const data = JSON.stringify(this.cache ?? {});
    try {
      fs.mkdirSync(config.paths.data, { recursive: true });
      const safe = host().safeStorage;
      if (safe?.isEncryptionAvailable()) {
        fs.writeFileSync(this.encryptedFile(), safe.encryptString(data));
      } else {
        if (!this.warned) {
          log.warn("Šifrované úložiště (safeStorage) není k dispozici — přihlášení se ukládá nešifrovaně do dat aplikace.");
          this.warned = true;
        }
        fs.writeFileSync(this.plainFile(), data, "utf8");
      }
    } catch (error) {
      log.warn(`Přihlášení se nepodařilo uložit: ${(error as Error).message}`);
    }
  }

  getItem = (key: string): string | null => this.load()[key] ?? null;
  setItem = (key: string, value: string): void => {
    this.load()[key] = value;
    this.save();
  };
  removeItem = (key: string): void => {
    delete this.load()[key];
    this.save();
  };
}

/** Otevře adresu v systémovém prohlížeči (Electron shell, jinak příkaz OS). */
async function openInBrowser(url: string): Promise<void> {
  const open = host().openExternal;
  if (open) return open(url);
  log.info(`Otevři v prohlížeči: ${url}`);
  const [cmd, args] =
    process.platform === "win32" ? ["rundll32", ["url.dll,FileProtocolHandler", url]]
    : process.platform === "darwin" ? ["open", [url]]
    : ["xdg-open", [url]];
  spawn(cmd, args as string[], { stdio: "ignore", detached: true }).on("error", () => undefined).unref();
}

class AgentAuth extends EventEmitter {
  private client: SupabaseClient | null = null;
  private status: AuthStatus = { state: "signedOut", user: null, message: null };
  private checking: Promise<void> | null = null;
  private lastCheckAt = 0;

  getStatus(): AuthStatus {
    return this.status;
  }

  private setStatus(next: AuthStatus): void {
    this.status = next;
    this.emit("change", next);
  }

  private supabase(): SupabaseClient {
    if (this.client) return this.client;
    this.client = createClient(config.supabase.url, config.supabase.anonKey, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storage: new SessionStorage(),
      },
    });
    this.client.auth.onAuthStateChange((event) => {
      // Nevolat supabase přímo v callbacku (deadlock) — odložit.
      if (event === "SIGNED_OUT") setTimeout(() => this.setStatus({ state: "signedOut", user: null, message: null }), 0);
    });
    return this.client;
  }

  /** Po startu obnoví uloženou session a ověří roli. */
  async init(): Promise<void> {
    const { data } = await this.supabase().auth.getSession();
    if (data.session) await this.check();
  }

  /** Spustí přihlášení: otevře Discord v prohlížeči. Dokončí ho `completeLogin`. */
  async startLogin(): Promise<void> {
    const { data, error } = await this.supabase().auth.signInWithOAuth({
      provider: "discord",
      options: { redirectTo: callbackUrl(), skipBrowserRedirect: true },
    });
    if (error || !data.url) throw new Error(error?.message ?? "Přihlašovací adresa se nevytvořila.");
    this.setStatus({ state: "signingIn", user: null, message: "Dokonči přihlášení v prohlížeči." });
    await openInBrowser(data.url);
  }

  /** Návrat z Discordu: výměna kódu za session a kontrola role. */
  async completeLogin(code: string): Promise<void> {
    this.setStatus({ state: "checking", user: null, message: null });
    const { error } = await this.supabase().auth.exchangeCodeForSession(code);
    if (error) {
      this.setStatus({ state: "error", user: null, message: `Přihlášení se nepovedlo: ${error.message}` });
      throw new Error(error.message);
    }
    await this.check();
  }

  /** Přihlášení se v prohlížeči nepovedlo / zrušil ho uživatel. */
  failLogin(message: string): void {
    this.setStatus({ state: "error", user: null, message });
  }

  async logout(): Promise<void> {
    try {
      await this.supabase().auth.signOut({ scope: "local" });
    } catch (error) {
      log.warn(`Odhlášení: ${(error as Error).message}`);
    }
    this.setStatus({ state: "signedOut", user: null, message: null });
    log.info("Odhlášeno.");
  }

  /** Ověří roli produkce a načte jméno + avatar. Souběžná volání sdílí jeden běh. */
  check(): Promise<void> {
    this.checking ??= this.doCheck().finally(() => {
      this.checking = null;
      this.lastCheckAt = Date.now();
    });
    return this.checking;
  }

  private async doCheck(): Promise<void> {
    const supabase = this.supabase();
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      // Síť je pryč: session necháme, zkusí se to znovu. Neplatná session = odhlášen.
      const network = !userError || userError.status === undefined || userError.status === 0 || userError.status >= 500;
      if (network && userError) {
        this.setStatus({ state: "error", user: this.status.user, message: "Přihlášení se nepodařilo ověřit — web neodpovídá." });
      } else {
        this.setStatus({ state: "signedOut", user: null, message: null });
      }
      return;
    }
    const user = userData.user;

    const { data: producer, error } = await supabase.rpc("is_producer");
    if (error) {
      this.setStatus({ state: "error", user: this.status.user, message: `Roli se nepodařilo ověřit: ${error.message}` });
      return;
    }

    const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
    const { data: profile } = await supabase
      .from("profiles")
      .select("discord_global_name, discord_username, hub_nick, avatar_url")
      .eq("id", user.id)
      .maybeSingle();
    const str = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);
    const name =
      str(profile?.discord_global_name) ?? str(profile?.hub_nick) ?? str(profile?.discord_username) ??
      str(meta.full_name) ?? str(meta.name) ?? str(user.email) ?? "Přihlášený uživatel";
    const authUser: AuthUser = { id: user.id, name, avatarUrl: str(profile?.avatar_url) ?? str(meta.avatar_url) };

    if (producer === true) {
      this.setStatus({ state: "ok", user: authUser, message: null });
      log.info(`Přihlášen: ${name}`);
    } else {
      this.setStatus({ state: "noRole", user: authUser, message: "Nemáš roli produkce." });
      log.warn(`${name}: chybí role produkce.`);
    }
  }

  /**
   * Klient pro dotazy na data; vyhodí srozumitelnou chybu, když nejsme
   * přihlášení jako producent. Po výpadku sítě zkusí roli ověřit znovu.
   */
  async requireClient(): Promise<SupabaseClient> {
    if (this.status.state === "error" && Date.now() - this.lastCheckAt > 5_000) await this.check();
    switch (this.status.state) {
      case "ok":
        return this.supabase();
      case "noRole":
        throw new WebApiError("Nemáš roli produkce — požádej admina o přidělení.", false);
      case "error":
        throw new WebApiError(this.status.message ?? "Přihlášení se nepodařilo ověřit.", true);
      default:
        throw new WebApiError("Nejsi přihlášený — přihlas se přes Discord.", true);
    }
  }

  isReady(): boolean {
    return this.status.state === "ok";
  }

  /**
   * Klient přihlášeného producenta, nebo `null`, když přihlášení neplatí.
   * Synchronní, bez opakovaného ověření role — pro OBS scény, které bez
   * přihlášení jedou dál anonymně (viz scenes/SceneHub.ts).
   */
  producerClient(): SupabaseClient | null {
    return this.status.state === "ok" ? this.supabase() : null;
  }

  /**
   * Klient kohokoli přihlášeného, i bez role produkce (podcaster). Pro
   * studia, kde roli hlídá databáze (`is_producer()`, role Podcaster).
   */
  sessionClient(): SupabaseClient | null {
    return this.status.state === "ok" || this.status.state === "noRole" ? this.supabase() : null;
  }
}

export const auth = new AgentAuth();
