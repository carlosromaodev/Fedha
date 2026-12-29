import { build } from "esbuild";
import { fileURLToPath } from "node:url";
// A saída contém apenas o visual dos widgets, não o connector nem as rotas de aplicação.
await build({
  entryPoints: [fileURLToPath(new URL("./demo.ts", import.meta.url))],
  outfile: fileURLToPath(new URL("./dist/preview-widget.js", import.meta.url)),
  bundle: true, target: "es2020", minify: true, format: "iife",
});
