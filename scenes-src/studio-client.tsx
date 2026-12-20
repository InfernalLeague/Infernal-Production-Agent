/**
 * Produkční studio v Agentovi — vstup klientského bundlu (`studio.js`).
 *
 * Stránka `/production/<platforma>` webu přenesená do Agenta: stejné
 * komponenty webu (LiveContext, Commentators, ObsSceneCards, BroadcastRecovery)
 * se stejným CSS, data z `/api/studio/<platforma>` a server akce přes most
 * (`studio-bridge.ts`). Načítá se jen po akci a po návratu do okna, ne na
 * časovač — web ani databázi studio zbytečně nezatěžuje.
 */
import "@/app/globals.css";
// Globální třídy tlačítek a polí (`il-btn`…), které používá BroadcastRecovery.
import "@/app/admin/admin-theme.css";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import styles from "@/components/production/studio.module.css";
import { BroadcastRecovery } from "@/components/admin/BroadcastControls";
import { Commentators } from "@/components/production/Commentators";
import { LiveContext } from "@/components/production/LiveContext";
import { ObsSceneCards } from "@/components/production/ObsSceneCards";
import { ProductionHeartbeat } from "@/components/production/ProductionHeartbeat";
import { claimProduction, releaseProduction } from "@/lib/production-claim-actions";

import type { StudioData } from "./studio";

interface Boot {
  platform: "twitch" | "kick";
  demo: boolean;
}

const boot = (window as unknown as { __STUDIO__: Boot }).__STUDIO__;
/** Po návratu do okna se data obnoví, jen když jsou starší než tohle. */
const STALE_ON_FOCUS_MS = 30_000;

function apiUrl(): string {
  return `/api/studio/${boot.platform}${boot.demo ? "?demo=1" : ""}`;
}

function Studio() {
  const [data, setData] = useState<StudioData | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const loadedAt = useRef(0);

  const load = useCallback(async () => {
    try {
      const response = await fetch(apiUrl(), { cache: "no-store" });
      const body = (await response.json()) as StudioData & { error?: string };
      if (!response.ok) throw new Error(body.error ?? `HTTP ${response.status}`);
      setData(body);
      setProblem(null);
      loadedAt.current = Date.now();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    }
  }, []);

  useEffect(() => {
    void load();
    let timer: ReturnType<typeof setTimeout> | null = null;
    // Most po akci i `router.refresh()` komponenty hlásí totéž — jedno načtení.
    const refresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void load(), 100);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible" && Date.now() - loadedAt.current > STALE_ON_FOCUS_MS) void load();
    };
    window.addEventListener("studio:refresh", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("studio:refresh", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [load]);

  const claimAction = async (action: typeof claimProduction) => {
    if (!data?.signedIn) return;
    setBusy(true);
    try {
      const result = (await action(data.production)) as { ok?: boolean; error?: string } | undefined;
      if (result && result.ok === false) setProblem(result.error ?? "Akce se nepovedla.");
      await load();
    } catch (error) {
      setProblem(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <main className={styles.studio}>
        <p className={styles.sectionHint}>{problem ?? "Načítám studio…"}</p>
      </main>
    );
  }

  if (!data.signedIn) {
    return (
      <main className={styles.studio}>
        <header className={styles.studioHead}>
          <h1 className={styles.studioTitle}>Studio produkce</h1>
          <span className={styles.studioSpacer} />
          <a href="/" className={styles.secondary}>Zpět do Agenta</a>
        </header>
        <p className={styles.demoBanner}>
          <strong>Nejsi přihlášený.</strong> Přihlas se v Agentovi přes Discord (vpravo nahoře) a vrať se sem.
        </p>
      </main>
    );
  }

  const otherPlatform = boot.platform === "twitch" ? "kick" : "twitch";
  const claim = data.claim;
  const holder = claim?.holderNick && !claim.isStale
    ? claim.isMine
      ? "držíš ji ty"
      : `drží ${claim.holderNick}`
    : "nikdo ji nedrží";

  return (
    <main className={styles.studio}>
      {claim?.isMine && <ProductionHeartbeat production={data.production} />}

      <header className={styles.studioHead}>
        <h1 className={styles.studioTitle}>{data.label}</h1>
        <span className={styles.studioMeta}>{holder}</span>

        <span className={styles.studioSpacer} />

        {data.canTrial && (
          <a
            href={boot.demo ? `/studio/${boot.platform}` : `/studio/${boot.platform}?demo=1`}
            className={styles.demoToggle}
            data-on={boot.demo || undefined}
          >
            {boot.demo ? "Zpět na ostrá data" : "Zkušební data"}
          </a>
        )}

        {claim?.isMine ? (
          <button type="button" className={styles.secondary} disabled={busy} onClick={() => void claimAction(releaseProduction)}>
            Uvolnit produkci
          </button>
        ) : (
          claim?.isFree && (
            <button type="button" className={styles.secondary} disabled={busy} onClick={() => void claimAction(claimProduction)}>
              Převzít produkci
            </button>
          )
        )}

        <a href={`/studio/${otherPlatform}`} className={styles.secondary}>
          {otherPlatform === "kick" ? "Kick" : "Twitch"}
        </a>
        <a href="/" className={styles.secondary}>Zpět do Agenta</a>
      </header>

      {problem && (
        <p className={styles.demoBanner}>
          <strong>Chyba.</strong> {problem}
        </p>
      )}

      {data.demo && (
        <p className={styles.demoBanner}>
          <strong>Zkušební režim.</strong> Náhledy scén čtou testovací split. OBS a ostré scény zůstávají netknuté.
        </p>
      )}

      {!data.studio ? (
        <p className={styles.demoBanner}>
          {!data.user.isProducer ? (
            <>
              <strong>Nemáš roli produkce.</strong> Požádej admina o přidělení.
            </>
          ) : claim?.isFree ? (
            <>
              <strong>Produkci nikdo nedrží.</strong> Převezmi ji tlačítkem nahoře — pak tu jde nastavit, co scény ukazují.
            </>
          ) : (
            <>
              <strong>Produkci drží {claim?.holderNick ?? "někdo jiný"}.</strong> Studio se otevře, až ji uvolní.
            </>
          )}
        </p>
      ) : (
        <>
          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Co ukazují scény</h2>
              <span className={styles.sectionHint}>Platí hned pro všechny scény v OBS. Scény se přepínají v OBS.</span>
            </div>
            <LiveContext {...(data.studio.liveContext as Parameters<typeof LiveContext>[0])} />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Komentátoři</h2>
              <span className={styles.sectionHint}>Dnešní dvojice na téhle produkci.</span>
            </div>
            <Commentators
              production={data.production}
              date={data.studio.date}
              seats={data.studio.seats as Parameters<typeof Commentators>[0]["seats"]}
            />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Scény pro OBS</h2>
              <span className={styles.sectionHint}>
                {data.studio.activeEventName
                  ? `Scény eventu ${data.studio.activeEventName}. Každá je samostatný Browser Source 1920 × 1080.`
                  : "Každá scéna je samostatný Browser Source 1920 × 1080. Skládá je Agent, web OBS nenačítá."}
              </span>
            </div>
            <ObsSceneCards scenes={data.studio.cards} origin={window.location.origin} demo={data.demo} />
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHead}>
              <h2 className={styles.sectionTitle}>Renderer</h2>
              <span className={styles.sectionHint}>
                Když se browser source v OBS zasekne, tohle donutí všechny scény načíst se znovu.
              </span>
            </div>
            {/* `il-admin` jen kvůli proměnným tlačítka `il-btn` (admin-theme.css). */}
            <div className="il-admin" style={{ minHeight: 0, background: "transparent" }}>
              <BroadcastRecovery production={data.production} />
            </div>
          </section>
        </>
      )}
    </main>
  );
}

createRoot(document.getElementById("studio")!).render(
  <div className={styles.shell}>
    <Studio />
  </div>,
);
