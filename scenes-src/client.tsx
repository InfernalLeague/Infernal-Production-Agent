/**
 * Lokální OBS scéna — vstup klientského bundlu (`overlays/scenes/app.js`).
 *
 * Kreslí ji tentýž `SceneRenderer` jako `/twitch/<scéna>` na webu, se stejným
 * CSS. Místo `router.refresh()` (OverlayLive) posílá nová data Agent přes WebSocket:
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
import { PodcastOverlay } from "@/components/podcast/PodcastOverlay";
import type { SceneData } from "@/lib/broadcast/scene-data";
import type { BroadcastScene } from "@/lib/supabase/database.types";

interface Boot {
  platform: string;
  slug: string;
  /** Scéna, `panel` (panely casterů), nebo u `platform: "podcast"` scéna podcastu. */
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

/** Data scény podcastu (`/scenes/podcast/<scéna>`, scenes-src/podcast.ts). */
type PodcastData = Omit<Parameters<typeof PodcastOverlay>[0], "preview"> & { podcast: true };

type Message =
  | { type: "data"; version: number; data: SceneData | PanelData | PodcastData }
  | { type: "reload" }
  | { type: "error"; message: string };

const boot = (window as unknown as { __SCENE__: Boot }).__SCENE__;

/**
 * WebSocket, ne EventSource: SSE se počítá do limitu šesti spojení prohlížeče
 * na adresu, takže víc scén (OBS, náhledy ve studiu) by zablokovalo ostatní
 * požadavky na Agenta. WebSockety ten limit nemají.
 */
function socketUrl(): string {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}/scenes/ws/${boot.platform}/${boot.slug}${boot.demo ? "?demo=1" : ""}`;
}

/** Po výpadku Agenta se připojuje znovu (2 s, pak déle, nejvýš 15 s). */
const RETRY_MS = [2000, 4000, 8000, 15000];

function Scene() {
  const [data, setData] = useState<SceneData | PanelData | PodcastData | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    // Agent po připojení pošle hned aktuální data, takže se scéna po
    // výpadku srovná bez reloadu; poslední obraz mezitím zůstává.
    let socket: WebSocket | null = null;
    let retry: ReturnType<typeof setTimeout> | null = null;
    let attempt = 0;
    let closed = false;

    const connect = () => {
      socket = new WebSocket(socketUrl());
      socket.onopen = () => {
        attempt = 0;
      };
      socket.onmessage = (event) => {
        const message = JSON.parse(String(event.data)) as Message;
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
      socket.onclose = () => {
        if (closed) return;
        retry = setTimeout(connect, RETRY_MS[Math.min(attempt, RETRY_MS.length - 1)]);
        attempt += 1;
      };
    };
    connect();

    return () => {
      closed = true;
      if (retry) clearTimeout(retry);
      socket?.close();
    };
  }, []);

  if (!data) {
    return boot.preview && problem ? <p style={{ color: "#f87171", padding: 32 }}>{problem}</p> : null;
  }

  if (boot.platform === "podcast") {
    const podcast = data as PodcastData;
    return (
      <PodcastOverlay
        scene={podcast.scene}
        program={podcast.program}
        supporters={podcast.supporters}
        league={podcast.league}
        preview={boot.preview}
      />
    );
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
