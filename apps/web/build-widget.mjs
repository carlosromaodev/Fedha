import { build } from "esbuild";
import { writeFile } from "node:fs/promises";

// Mobile browser sources can load the overlay without dynamic imports or external assets.
const { outputFiles } = await build({
  entryPoints: ["../overlay/src/main.ts"],
  outfile: "dist/widget.js",
  bundle: true,
  write: false,
  minify: true,
  format: "iife",
  target: "es2018",
  define: { "import.meta.env.VITE_API_URL": JSON.stringify(process.env.VITE_API_URL || "") },
});
const css = outputFiles.find(file => file.path.endsWith(".css")).text;
const js = outputFiles.find(file => file.path.endsWith(".js")).text.replace(/<\/script/gi, "<\\/script");
await writeFile("dist/widget.html", `<!doctype html><html lang="pt"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><title>Fedha LIVE · Widget</title><style>${css}</style></head><body><div id="stage"></div><script>${js}</script></body></html>`);
