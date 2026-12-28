// Builds dist/: one JavaScript and one type file per source file, plus the stylesheet.
// Keeping files separate preserves each "use client" line and lets apps drop what they don't use.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const dist = path.resolve("dist");
const bin = (name) => path.resolve("node_modules/.bin", name);
const run = (name, args) => execFileSync(bin(name), args, { stdio: "inherit" });

fs.rmSync(dist, { recursive: true, force: true });
run("tsc", ["-p", "tsconfig.build.json"]);

// Node and strict bundlers need full file names in relative imports.
const relative = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(\.{1,2}\/[^"']+)\2/g;

function complete(file, specifier) {
  const target = path.resolve(path.dirname(file), specifier);
  if (fs.existsSync(`${target}.d.ts`)) return `${specifier}.js`;
  if (fs.existsSync(path.join(target, "index.d.ts"))) return `${specifier}/index.js`;
  throw new Error(`Cannot resolve "${specifier}" in ${path.relative(dist, file)}`);
}

for (const entry of fs.readdirSync(dist, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile() || !/\.(js|d\.ts)$/.test(entry.name)) continue;
  const file = path.join(entry.parentPath, entry.name);
  const code = fs.readFileSync(file, "utf8");
  fs.writeFileSync(
    file,
    code.replace(relative, (match, start, quote, specifier) =>
      specifier.endsWith(".js") ? match : `${start}${quote}${complete(file, specifier)}${quote}`
    )
  );
}

// The CSS sources go along for apps that run Tailwind themselves.
fs.cpSync("src/styles", "dist/styles", { recursive: true });
fs.cpSync("node_modules/leaflet/dist/images", "dist/styles/images", { recursive: true });
run("tailwindcss", ["-i", "src/styles/globals.css", "-o", "dist/styles/index.css", "--minify"]);
fs.rmSync("dist/styles/globals.css");
fs.rmSync("dist/styles/tokens.test.ts");
fs.writeFileSync("dist/styles/index.d.ts", "export {};\n");

// Every component with its props, as one text file for agents: dist/llms.txt.
execFileSync("node", ["scripts/reference.mjs"], { stdio: "inherit" });
