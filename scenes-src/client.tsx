/**
 * Lokální OBS scéna — vstup klientského bundlu (`overlays/scenes/app.js`).
 *
 * Kreslí ji tentýž `SceneRenderer` jako `/twitch/<scéna>` na webu, se stejným
 * CSS. Místo `router.refresh()` (OverlayLive) posílá nová data Agent přes SSE:
 * React strom se jen překreslí, takže slideshow, stránkování tabulky ani
 * webky se při změně dat nepřemontují — stejně jako na webu.
 */
import "@/app/globals.css";

import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { ObsReplay } from "@/components/broadcast/ObsReplay";
import { PanelLayer } from "@/components/broadcast/PanelLayer";
import { SceneRenderer } from "@/components/broadcast/SceneRenderer";
import { BroadcastDraftSound } from "@/components/champion-draft/BroadcastDraftSound";
import type { SceneData } from "@/lib/broadcast/scene-data";
import type { BroadcastScene } from "@/lib/supabase/database.types";

interface Boot {
  platform: string;
  slug: string;
  /** Scéna, nebo `panel` (panely casterů). */
  scene: BroadcastScene | "panel";
  preview: boolean;
  demo: boolean;
}

/** Data vrstvy panelů casterů (`panel`). */
interface PanelData {
  panelType: string | null;
  payload: Record<string, unknown>;
  hideAt: string | null;
}

type Message =
  | { type: "data"; version: number; data: SceneData | PanelData }
  | { type: "reload" }
  | { type: "error"; message: string };

const boot = (window as unknown as { __SCENE__: Boot }).__SCENE__;

function eventsUrl(): string {
  const query = new URLSearchParams();
  if (boot.demo) query.set("demo", "1");
  const qs = query.toString();
  return `/scenes/events/${boot.platform}/${boot.slug}${qs ? `?${qs}` : ""}`;
}

function Scene() {
  const [data, setData] = useState<SceneData | PanelData | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    // EventSource se po výpadku Agenta připojí sám; Agent po připojení
    // pošle hned aktuální data, takže se scéna srovná bez reloadu.
    const source = new EventSource(eventsUrl());
    source.onmessage = (event) => {
      const message = JSON.parse(event.data) as Message;
      if (message.type === "reload") {
        window.location.reload();
      } else if (message.type === "data") {
        setData(message.data);
        setProblem(null);
      } else if (message.type === "error") {
        // Poslední známý obraz zůstává; chyba je vidět jen v náhledu.
        setProblem(message.message);
      }
    };
    return () => source.close();
  }, []);

  if (!data) {
    return boot.preview && problem ? <p style={{ color: "#f87171", padding: 32 }}>{problem}</p> : null;
  }

  if (boot.scene === "panel") return <Panel data={data as PanelData} />;
  const scene = data as SceneData;

  const keepAlive = !boot.preview && scene.casters.some((caster) => caster.webcamUrl);

  return (
    <>
      <ObsReplay keepAlive={keepAlive}>
        <SceneRenderer scene={boot.scene} data={scene} sceneToken={boot.scene} isPreview={boot.preview} />
      </ObsReplay>
      {boot.scene === "champion_draft" && scene.draft && !boot.preview && (
        <BroadcastDraftSound key={scene.draft.sessionId} draft={scene.draft} />
      )}
      {boot.preview && problem && (
        <p style={{ position: "fixed", left: 16, bottom: 16, color: "#f87171", margin: 0 }}>{problem}</p>
      )}
    </>
  );
}

/** Panely casterů — stejné jako `ObsPanelPage` webu (průhledná vrstva 1920 × 1080). */
function Panel({ data }: { data: PanelData }) {
  return (
    <div style={{ position: "relative", width: 1920, height: 1080, overflow: "hidden" }}>
      {data.panelType && (
        <PanelLayer
          panelType={data.panelType as Parameters<typeof PanelLayer>[0]["panelType"]}
          payload={data.payload}
          hideAt={data.hideAt}
        />
      )}
    </div>
  );
}

createRoot(document.getElementById("scene")!).render(
  <div className="il-overlay">
    <Scene />
  </div>,
);
