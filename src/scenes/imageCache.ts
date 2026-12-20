import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { log } from "../util/logger.js";

/**
 * Disková keš obrázků lokálních OBS scén.
 *
 * Obrázek (logo týmu, avatar, slide) se stáhne jednou a dál ho OBS bere
 * z disku přes Agenta. Supabase Storage se tak neplatí za každé načtení
 * scény v OBS (Free plán: 5 GB egressu měsíčně). Soubor je pod hashem
 * adresy; po `REVALIDATE_MS` se na pozadí stáhne znovu, ale do té doby i při
 * výpadku sítě se servíruje ten uložený.
 */
const REVALIDATE_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_BYTES = 20 * 1024 * 1024;
const FETCH_TIMEOUT_MS = 15_000;

interface Meta {
  url: string;
  type: string;
  fetchedAt: number;
}

export interface CachedImage {
  file: string;
  type: string;
}

export class ImageCache {
  private inflight = new Map<string, Promise<CachedImage>>();

  constructor(
    private readonly dir: string,
    private readonly fetcher: typeof fetch = fetch,
  ) {}

  private paths(url: string) {
    const hash = crypto.createHash("sha1").update(url).digest("hex");
    return { file: path.join(this.dir, `${hash}.bin`), meta: path.join(this.dir, `${hash}.json`) };
  }

  private readMeta(metaFile: string): Meta | null {
    try {
      return JSON.parse(fs.readFileSync(metaFile, "utf8")) as Meta;
    } catch {
      return null;
    }
  }

  /** Obrázek z disku; chybějící se stáhne, zastaralý se obnoví na pozadí. */
  async get(url: string): Promise<CachedImage> {
    const { file, meta: metaFile } = this.paths(url);
    const meta = fs.existsSync(file) ? this.readMeta(metaFile) : null;
    if (meta) {
      if (Date.now() - meta.fetchedAt > REVALIDATE_MS) {
        void this.download(url).catch((error) =>
          log.warn(`Obrázek scény se nepodařilo obnovit (${url}): ${(error as Error).message}`),
        );
      }
      return { file, type: meta.type };
    }
    return this.download(url);
  }

  /** Stáhne obrázek na disk; souběžné požadavky na stejnou adresu sdílí jedno stažení. */
  private download(url: string): Promise<CachedImage> {
    const running = this.inflight.get(url);
    if (running) return running;

    const job = (async () => {
      const { file, meta: metaFile } = this.paths(url);
      const response = await this.fetcher(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const type = (response.headers.get("content-type") ?? "").split(";")[0].trim();
      if (!type.startsWith("image/")) throw new Error(`není obrázek (${type || "bez typu"})`);
      const declared = Number(response.headers.get("content-length") ?? 0);
      if (declared > MAX_BYTES) throw new Error("obrázek je moc velký");
      const body = Buffer.from(await response.arrayBuffer());
      if (body.length > MAX_BYTES) throw new Error("obrázek je moc velký");

      fs.mkdirSync(this.dir, { recursive: true });
      // Nejdřív do dočasného souboru, ať OBS nikdy nedostane půlku obrázku.
      const tmp = `${file}.${process.pid}.tmp`;
      fs.writeFileSync(tmp, body);
      fs.renameSync(tmp, file);
      const meta: Meta = { url, type, fetchedAt: Date.now() };
      fs.writeFileSync(metaFile, JSON.stringify(meta));
      return { file, type };
    })().finally(() => this.inflight.delete(url));

    this.inflight.set(url, job);
    return job;
  }

  /** Uložená kopie bez ohledu na stáří (po neúspěšném stažení). */
  stale(url: string): CachedImage | null {
    const { file, meta: metaFile } = this.paths(url);
    const meta = fs.existsSync(file) ? this.readMeta(metaFile) : null;
    return meta ? { file, type: meta.type } : null;
  }
}
