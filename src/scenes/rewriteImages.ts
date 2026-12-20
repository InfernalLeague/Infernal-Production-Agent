/**
 * Přepis obrázků v datech scény na lokální keš Agenta (`/scenes/img?u=…`).
 *
 * OBS pak každý obrázek stáhne z Agenta, ne ze Supabase Storage nebo webu —
 * originál se stáhne jednou a dál leží na disku. Přepisují se jen obrázky
 * ze známých hostů (Supabase, web, Discord, Data Dragon); cokoliv jiného
 * (např. webka VDO.Ninja) zůstává, jak je.
 *
 * Relativní adresy webu (`/img/…`, `/logo.png`, `/_next/image?…`) dostanou
 * adresu webu: `/_next/image` vrací web už zmenšené (WebP), takže z disku
 * jde do OBS malý soubor a Supabase se platí jen za první stažení na webu.
 */
const IMAGE_EXT = /\.(png|jpe?g|webp|gif|svg|avif)$/i;

export interface ImageHosts {
  webUrl: string;
  supabaseUrl: string;
}

/** Hosty, ze kterých smí keš obrázků stahovat. */
export function allowedImageHosts(hosts: ImageHosts): Set<string> {
  const set = new Set([
    "cdn.discordapp.com",
    "media.discordapp.net",
    "ddragon.leagueoflegends.com",
    "raw.communitydragon.org",
  ]);
  for (const url of [hosts.webUrl, hosts.supabaseUrl]) {
    try {
      set.add(new URL(url).host);
    } catch {
      /* neplatná adresa v konfiguraci — host se prostě nepovolí */
    }
  }
  return set;
}

/** Je adresa obrázek, který keš smí stáhnout? */
export function isCacheableImage(url: string, allowed: Set<string>): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
  if (!allowed.has(parsed.host)) return false;
  return (
    IMAGE_EXT.test(parsed.pathname) ||
    parsed.pathname === "/_next/image" ||
    parsed.pathname.startsWith("/storage/v1/object/public/") ||
    parsed.pathname.startsWith("/storage/v1/render/image/public/") ||
    parsed.pathname.startsWith("/avatars/")
  );
}

export function localImageUrl(url: string): string {
  return `/scenes/img?u=${encodeURIComponent(url)}`;
}

/** Jedna hodnota z dat: obrázek → lokální adresa, jinak beze změny. */
export function rewriteImageString(value: string, hosts: ImageHosts, allowed: Set<string>): string {
  if (value.startsWith("/") && !value.startsWith("//")) {
    const pathOnly = value.split("?")[0];
    if (pathOnly === "/_next/image" || pathOnly.startsWith("/img/") || IMAGE_EXT.test(pathOnly)) {
      return localImageUrl(`${hosts.webUrl}${value}`);
    }
    return value;
  }
  if (/^https?:\/\//i.test(value) && isCacheableImage(value, allowed)) return localImageUrl(value);
  return value;
}

/** Projde data scény a přepíše všechny obrázky. Vstup nemění. */
export function rewriteImages<T>(data: T, hosts: ImageHosts): T {
  const allowed = allowedImageHosts(hosts);
  const walk = (value: unknown): unknown => {
    if (typeof value === "string") return rewriteImageString(value, hosts, allowed);
    if (Array.isArray(value)) return value.map(walk);
    if (value && typeof value === "object") {
      const out: Record<string, unknown> = {};
      for (const [key, inner] of Object.entries(value)) out[key] = walk(inner);
      return out;
    }
    return value;
  };
  return walk(data) as T;
}
