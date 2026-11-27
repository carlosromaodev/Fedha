import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Volume2 } from "lucide-react";
import type { AlertEvent, OverlayBootstrap } from "@fedha/contracts";

import { useResource, Feedback } from "../../shared/api/resource";
import { Logo, RouteButton } from "../../shared/ui";

export default function LivePlayer() {
  const { token } = useParams();
  const bootstrap = useResource<OverlayBootstrap>(
    "/overlay/" + encodeURIComponent(token!),
  );
  const speaker = useRef<HTMLAudioElement>(null);
  const [enabled, setEnabled] = useState(false),
    [msg, setMsg] = useState("Liga a coluna e activa o som.");
  const wsUrl=bootstrap.data?.wsUrl;
  useEffect(() => {
    if (!wsUrl || !enabled || bootstrap.data?.kind !== "player") return;
    const audio = speaker.current!;
    let closed = false,
      ws: WebSocket,
      retry: ReturnType<typeof setTimeout>;
    const connect = () => {
      ws = new WebSocket(wsUrl);
      const send = (type: string, data: object) => {
        if (ws.readyState === 1) ws.send(JSON.stringify({ type, data }));
      };
      ws.onopen = () => setMsg("Ligado · à espera da próxima mensagem");
      ws.onmessage = async (e) => {
        const { type, data } = JSON.parse(e.data);
        if (type === "config") {
          audio.volume = data.volume;
          return;
        }
        if (type === "revoked") {
          closed = true;
          audio.pause();
          setMsg("O link foi revogado.");
          ws.close();
          return;
        }
        if (type !== "alert") return;
        const a = data as AlertEvent;
        audio.onended = () => {
          send("ack", { id: a.id, playedAt: new Date().toISOString() });
          setMsg("À espera da próxima mensagem");
        };
        const fail = (reason: string) => {
          audio.onended = null;
          audio.onerror = null;
          send("error", { id: a.id, reason });
          setMsg("Falha ao reproduzir a mensagem.");
        };
        audio.onerror = () => fail("load_failed");
        audio.src = a.audioUrl;
        try {
          await audio.play();
          send("started", { id: a.id });
          setMsg("A tocar · " + a.donorName);
        } catch {
          fail("autoplay_blocked");
        }
      };
      ws.onclose = (e) => {
        audio.pause();
        if (closed) return;
        if (e.code === 4001 || e.code === 4003) {
          setMsg("Este link deixou de estar activo.");
          return;
        }
        setMsg("A restabelecer a ligação…");
        retry = setTimeout(connect, 2500);
      };
    };
    connect();
    return () => {
      closed = true;
      clearTimeout(retry);
      audio.onended = null;
      audio.onerror = null;
      audio.pause();
      ws.close();
    };
  }, [enabled, bootstrap.data?.kind, wsUrl]);
  return (
    <main className="player">
      <Logo />
      <section className="stack" style={{flex:1,justifyContent:"center",gap:16}}>
        <Volume2 />
        <h1>{enabled ? "Player da live" : "Ativa o som para as mensagens tocarem"}</h1>
        <Feedback error={bootstrap.error} pending={bootstrap.isPending} />
        <audio ref={speaker} />
        {bootstrap.data?.kind === "player" && (
          <>
            <p>{msg}</p>
            <RouteButton
              onClick={() => {
                if (!enabled) {
                  const audio = speaker.current!;
                  audio.src =
                    "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";
                  void audio.play().catch(() => {});
                }
                setEnabled(!enabled);
              }}
            >
              {enabled ? "Desligar" : "Activar som"}
            </RouteButton>
          </>
        )}
      </section>
    </main>
  );
}
