#!/usr/bin/env node
// Creates a new app: pnpm dlx @yetric/ui my-app
// Add --demo for one with more pages, looks to choose between and an assistant.
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const args = process.argv.slice(2);
const target = args.find((arg) => !arg.startsWith("-"));
const fail = (message) => {
  console.error(message);
  process.exit(1);
};

if (!target) fail("Give the app a name: pnpm dlx @yetric/ui my-app");
const root = path.resolve(target);
const id = path
  .basename(root)
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-|-$/g, "");
if (!id) fail(`"${target}" cannot be used as a name. Use letters and numbers.`);
if (fs.existsSync(root) && fs.readdirSync(root).length > 0) fail(`${root} is not empty.`);

const here = import.meta.dirname;
const { version } = JSON.parse(fs.readFileSync(path.join(here, "../package.json"), "utf8"));
const words = id.replaceAll("-", " ");
const name = words[0].toUpperCase() + words.slice(1);

fs.cpSync(path.join(here, "template"), root, { recursive: true });
if (args.includes("--demo")) fs.cpSync(path.join(here, "demo"), root, { recursive: true });
// npm never publishes a file called .gitignore.
fs.renameSync(path.join(root, "gitignore"), path.join(root, ".gitignore"));
for (const file of [
  "package.json",
  "index.html",
  "README.md",
  "src/brand.ts",
  "tests/pages.spec.ts",
  "tests/demo.spec.ts",
]) {
  const full = path.join(root, file);
  if (!fs.existsSync(full)) continue;
  const text = fs.readFileSync(full, "utf8");
  fs.writeFileSync(
    full,
    text.replaceAll("app-id", id).replaceAll("App name", name).replaceAll("0.0.0-ui", version)
  );
}

const shown = path.relative(process.cwd(), root) || ".";
const folder = shown.includes(" ") ? `"${shown}"` : shown;
console.log(`Created ${name} in ${shown}`);
const install = !args.includes("--no-install");
if (install) {
  try {
    execSync("pnpm install", { cwd: root, stdio: "inherit" });
  } catch {
    fail("Could not install the packages. Is pnpm there? See https://pnpm.io/installation");
  }
}
console.log(`\nStart it:\n  cd ${folder}\n${install ? "" : "  pnpm install\n"}  pnpm dev`);
