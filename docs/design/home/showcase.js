const widgetNames = ["Alerta de mensagem", "Meta de doação", "Ranking", "Últimas mensagens", "Código QR", "Combinado"];
const descriptions = [
  "O alerta mostra o nome, o valor e a mensagem de quem apoiou a live.",
  "A meta mostra quanto já foi recebido e quanto falta para o objectivo.",
  "O ranking ordena os cinco maiores apoios desta transmissão.",
  "A lista conserva as últimas mensagens com o nome e o valor de cada apoio.",
  "O código leva à página do streamer. O exemplo usa o formato horizontal para YouTube.",
  "A meta continua visível enquanto as mensagens entram e saem da transmissão."
];
for (const stage of document.querySelectorAll(".broadcast")) {
  const frame = stage.querySelector("iframe");
  const selector = stage.querySelector("select");
  const replay = stage.querySelector(".replay");
  function render() {
    const widget = Number(selector?.value || 1);
    frame.title = widgetNames[widget - 1] + " sobre uma cena de corrida";
    frame.src = "overlay.html?w=" + widget + "&demo=1&dest=youtube&vol=0";
    if (selector) {
      stage.querySelector("[data-description]").textContent = descriptions[widget - 1];
      replay.lastChild.textContent = widget === 1 || widget === 6 ? " Testar alerta" : " Repetir demonstração";
    }
  }
  selector?.addEventListener("change", render);
  replay.addEventListener("click", render);
}
