/**
 * Podcast studio v Agentovi — vstup klientského bundlu (`podcast.js`).
 *
 * Stránka `/podcast` webu přenesená do Agenta: komponenta `PodcastStudio`
 * webu se stejným CSS, data z `/api/podcast` a server akce přes most
 * (`studio-bridge.ts`, po každé akci data znovu načte). Náhledy a adresy
 * scén míří na lokální scény Agenta (`/scenes/podcast/<scéna>`).
 */
import "@/app/globals.css";

import { useCallback, useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";

import { PodcastStudio } from "@/components/podcast/PodcastStudio";
import styles from "@/components/podcast/podcast-studio.module.css";

import type { PodcastStudioData } from "./podcast";

/** Po návratu do okna se data obnoví, jen když jsou starší než tohle. */
const STALE_ON_FOCUS_MS = 30_000;

function Podcast() {
  const [data, setData] = useState<PodcastStudioData | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const loadedAt = useRef(0);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/podcast", { cache: "no-store" });
      const body = (await response.json()) as PodcastStudioData & { error?: string };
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
    // Víc akcí po sobě (třeba uložení webky a hosta) = jedno načtení.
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

  const message = (title: string, text: string) => (
    <main className={styles.studio}>
      <header className={styles.head}>
        <div>
          <p className={styles.kicker}>Infernal League</p>
          <h1 className={styles.title}>Podcast studio</h1>
        </div>
        <a href="/" className={styles.secondary}>
          Zpět do Agenta
        </a>
      </header>
      <p className={styles.error}>
        <strong>{title}</strong> {text}
      </p>
    </main>
  );

  if (!data) return problem ? message("Chyba.", problem) : message("", "Načítám podcast studio…");
  if (!data.signedIn) return message("Nejsi přihlášený.", "Přihlas se v Agentovi přes Discord (vpravo nahoře) a vrať se sem.");
  if (!data.allowed) return message("Nemáš roli Podcaster.", "Podcast studio je pro podcastery a admina — požádej admina o přidělení.");

  return (
    <>
      {problem && <p className={styles.error}>{problem}</p>}
      <PodcastStudio
        {...data.studio}
        origin={window.location.origin}
        sceneBase="/scenes/podcast"
        back={{ href: "/", label: "Zpět do Agenta" }}
      />
    </>
  );
}

createRoot(document.getElementById("studio")!).render(
  <div className={styles.shell}>
    <Podcast />
  </div>,
);
