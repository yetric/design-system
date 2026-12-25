// Fails when importing a part of the library costs an app more than its budget (min + gzip,
// without React). Run after `npm run build`. Raise a budget only when the size is worth it.
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const budgets = [
  // [name, code, kB]
  ["Button", `export { Button } from "@yetric/ui/button"`, 14],
  ["Button from the root", `export { Button } from "@yetric/ui"`, 14],
  ["Provider and AppShell", `export { YetricProvider, AppShell } from "@yetric/ui"`, 36],
  ["Table", `export { Table } from "@yetric/ui/table"`, 70],
  ["Everything in the root", `export * from "@yetric/ui"`, 200],
];
const heavy = /node_modules\/(@tiptap|recharts|leaflet|libphonenumber-js|driver\.js)\//;

let failed = false;
for (const [name, contents, budget] of budgets) {
  const result = await build({
    stdin: { contents, resolveDir: process.cwd() },
    bundle: true,
    minify: true,
    write: false,
    metafile: true,
    format: "esm",
    external: ["react", "react-dom", "react/jsx-runtime"],
    logLevel: "error",
  });
  const size = gzipSync(result.outputFiles[0].contents).length / 1000;
  const extra = Object.keys(result.metafile.inputs).find((file) => heavy.test(file));
  const ok = size <= budget && !extra;
  failed ||= !ok;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${name}: ${size.toFixed(1)} of ${budget} kB${extra ? `, pulls in ${extra}` : ""}`
  );
}
process.exit(failed ? 1 : 0);
