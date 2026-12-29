import "../../overlay/src/style.css";
import { playAlert, renderGoal, renderLatest, renderRanking } from "../../overlay/src/widgets";
import type { OverlayConfig, Widget } from "../../overlay/src/config";
import type { Alert, OverlayState } from "../../overlay/src/runtime";

// Todos os dados são fictícios. Não usa connect(), WebSocket, fetch nem configuração de URL.
const widget = Number(document.documentElement.dataset.widget || "1") as Widget;
const cfg: OverlayConfig = {
  widget, scenario: "c3", theme: "claro", accent: "#C9F25C", size: "m", token: "demo",
  showName: true, showValue: true, karaoke: true, reduceMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
  highlightFrom: 1000, superFrom: 5000, enterMs: 500, exitMs: 400, pauseMs: 1000, gapMs: 1500,
  volume: 0, destination: "youtube", qrCall: "Demonstração", handle: "exemplo", demo: true, preview: false, api: null,
};
const host = document.getElementById("stage")!;
host.className = "stage sc-c3";
const alert = document.createElement("div"); alert.className = "zone-alert";
const side = document.createElement("div"); side.className = `zone-side w${widget}`;
host.append(side, alert);
const state: OverlayState = {
  goal: { title: "Cadeira gamer nova", current: 81600, target: 120000 },
  ranking: [{ name: "Edvaldo", kz: 19000 }, { name: "DJ Nelo", kz: 18500 }, { name: "Luana", kz: 9000 }, { name: "Mauro A.", kz: 6500 }, { name: "Anónimo", kz: 5000 }],
  latest: [{ name: "DJ Nelo", kz: 2500, text: "Ya mano, essa jogada foi mesmo à Kuduro 😂" }, { name: "Luana", kz: 3000, text: "Feliz aniversário DJ Nelo, és o maior!" }, { name: "Edvaldo", kz: 2000, text: "Esse clutch foi brabo demais, abraço do Cazenga" }, { name: "Kiami Gamer", kz: 500, text: "Boa noite mano, manda um salve pra malta de Viana" }, { name: "Anónimo", kz: 8000, text: "Mensagem de voz · 00:18" }],
  queueSize: 3,
};
type Sample = Omit<Alert, "id" | "createdAt" | "streamerId">;
const samples: Sample[] = [
  { donorName: "Kiami Gamer", amountKz: 500, kind: "text", text: "Boa noite mano, manda um salve pra malta de Viana!", audioUrl: "", durationMs: 3800, showAmount: true, voice: "Nzinga", isTest: true },
  { donorName: "Luana", amountKz: 3000, kind: "text", text: "Feliz aniversário DJ Nelo, és o maior!", audioUrl: "", durationMs: 3200, showAmount: true, voice: "Nzinga", priority: true, isTest: true },
  { donorName: "Anónimo", amountKz: 8000, kind: "audio", text: null, audioUrl: "", durationMs: 5000, showAmount: true, isTest: true },
  { donorName: "Edvaldo", amountKz: 2000, kind: "text", text: "Esse clutch foi brabo demais, abraço do Cazenga!", audioUrl: "", durationMs: 3200, showAmount: true, voice: "Nzinga", isTest: true },
];
const render = () => {
  if (widget === 2 || widget === 6) renderGoal(side, state, cfg);
  if (widget === 3) renderRanking(side, state, cfg);
  if (widget === 4) renderLatest(side, state, cfg);
};
render();
if (widget === 1 || widget === 6) {
  let i = 0;
  const next = async () => {
    const n = i++;
    const a: Alert = { ...samples[n % samples.length]!, id: `presentation-${n}`, createdAt: new Date().toISOString(), streamerId: "demo" };
    if (widget === 6) side.classList.add("dim");
    try { await playAlert(alert, a, cfg, 2, () => {}); } catch { alert.replaceChildren(); }
    if (widget === 6) side.classList.remove("dim");
    state.goal && (state.goal.current = Math.min(state.goal.target, state.goal.current + a.amountKz));
    render();
    window.setTimeout(next, cfg.gapMs);
  };
  window.setTimeout(next, 800);
}
