import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import PublicSite from "../src/pages/public/site/PublicSite";
import "../src/styles/tokens.css";
import "../src/styles/base.css";
import "./presentation.css";

// A home de apresentação não importa router, recursos da API ou código de autenticação.
const sections: Record<string, string> = {
  mensagens: "mensagens", widgets: "widgets", taxas: "como-funciona",
  sobre: "integracoes", ajuda: "lancamento",
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
function navigate(path: string) {
  if (path === "/") return window.scrollTo({ top: 0, behavior: reduceMotion ? "instant" : "smooth" });
  const target = sections[path.slice(1)];
  if (target) document.getElementById(target)?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
}

function Preview({ widget, width }: { widget: number; width: number }) {
  // A demonstração mantém os widgets originais, sem incluir o runtime de rede nem tokens.
  const w = [1, 2, 3, 4, 5, 6].includes(widget) ? widget : 1;
  const srcDoc = `<!doctype html><html lang="pt-AO" data-widget="${w}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fonts/fonts.css"><link rel="stylesheet" href="/preview-widget.css"></head><body><div id="stage"></div><script src="/preview-widget.js"></script></body></html>`;
  return <iframe title={`Demonstração fictícia do widget W${w}`} srcDoc={srcDoc} loading="lazy" width={width} height={w === 6 ? 345 : 205} style={{ maxWidth: "100%", border: 0, pointerEvents: "none" }}/>;
}

createRoot(document.getElementById("root")!).render(<StrictMode>
  <PublicSite page="inicio" navigate={navigate} reduceMotion={reduceMotion} presentationOnly PreviewComponent={Preview}/>
</StrictMode>);
