// Builds the demo of the starter app for a subfolder of a static site. Run after `npm run build`.
// node scripts/build-demo.mjs storybook-static/demo /design-system/demo/
import fs from "node:fs";
import path from "node:path";
import { run, withApp } from "./create-app.mjs";

const [output, base] = process.argv.slice(2);
if (!output || !base) throw new Error("Give an output folder and a base address");

withApp({ name: "yetric-demo", flags: ["--demo"] }, (app) => {
  run(app, "npm", "run", "build", "--", "--base", base);
  fs.cpSync(path.join(app, "dist"), output, { recursive: true });

  // GitHub Pages only answers for files that exist, so every page gets its own copy.
  const pages = fs.readFileSync(path.join(app, "src/pages.tsx"), "utf8");
  for (const [, href] of pages.matchAll(/href: "\/([^"]+)"/g)) {
    fs.mkdirSync(path.join(output, href), { recursive: true });
    fs.copyFileSync(path.join(output, "index.html"), path.join(output, href, "index.html"));
  }
});
