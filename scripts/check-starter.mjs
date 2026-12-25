// Creates an app from the packed library, the way `npx @yetric/ui my-app` does, and runs its tests.
// Run after `npm run build`. Give a folder to keep the app: npm run test:starter -- /tmp/my-app
// Add --demo to check the larger version.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const run = (cwd, command, ...args) => execFileSync(command, args, { cwd, stdio: "inherit" });
const args = process.argv.slice(2);
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "yetric-starter-"));
const app = path.resolve(args.find((arg) => !arg.startsWith("-")) ?? path.join(temp, "my-app"));

try {
  run(".", "npm", "pack", "--silent", "--pack-destination", temp);
  const tarball = path.join(
    temp,
    fs.readdirSync(temp).find((file) => file.endsWith(".tgz"))
  );
  run(temp, "tar", "-xzf", tarball);
  run(
    temp,
    "node",
    "package/starter/create.mjs",
    app,
    "--no-install",
    ...args.filter((arg) => arg === "--demo")
  );
  run(app, "npm", "install", "--no-audit", "--no-fund", tarball);
  if (process.env.CI) run(app, "npx", "playwright", "install", "--with-deps", "chromium");
  run(app, "npm", "run", "build"); // Playwright hides the output of its own build.
  run(app, "npm", "test");
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
