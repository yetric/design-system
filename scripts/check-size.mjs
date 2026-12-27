// Fails when importing a part of the library costs an app more than its budget (min + gzip,
// without React). Run after `pnpm build`. Raise a budget only when the size is worth it.
import path from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "rolldown";

const budgets = [
  // [name, code, kB]
  ["Button", `export { Button } from "@yetric/ui/button"`, 16],
  ["Button from the root", `export { Button } from "@yetric/ui"`, 16],
  ["Provider and AppShell", `export { YetricProvider, AppShell } from "@yetric/ui"`, 46],
  ["Table", `export { Table } from "@yetric/ui/table"`, 77],
  ["BarChart", `export { BarChart } from "@yetric/ui/charts"`, 20],
  ["LineChart and AreaChart", `export { LineChart, AreaChart } from "@yetric/ui/charts"`, 20],
  ["Everything in the root", `export * from "@yetric/ui"`, 230],
];
const heavy = /node_modules\/(@tiptap|recharts|leaflet|libphonenumber-js|driver\.js)\//;

let failed = false;
for (const [name, contents, budget] of budgets) {
  const { output } = await build({
    input: "entry",
    plugins: [
      {
        name: "entry",
        resolveId: (id) => (id === "entry" ? path.resolve("entry.js") : null),
        load: (id) => (id === path.resolve("entry.js") ? contents : null),
      },
    ],
    platform: "browser",
    external: ["react", "react-dom", "react/jsx-runtime"],
    transform: { define: { "process.env.NODE_ENV": '"production"' } },
    output: { minify: true },
    write: false,
    logLevel: "silent", // It warns about every "use client". Errors still stop the script.
  });
  // Files loaded later, with import(), are not part of the cost.
  const [entry] = output;
  const size = gzipSync(entry.code).length / 1000;
  const extra = entry.moduleIds.find((file) => heavy.test(file));
  const ok = size <= budget && !extra;
  failed ||= !ok;
  console.log(
    `${ok ? "ok  " : "FAIL"} ${name}: ${size.toFixed(1)} of ${budget} kB${extra ? `, pulls in ${extra}` : ""}`
  );
}
process.exit(failed ? 1 : 0);
