// Creates an app from the packed library and runs its tests. Run after `pnpm build`.
// Give a folder to keep the app: pnpm test:starter /tmp/my-app
// Add --demo to check the larger version.
import { run, withApp } from "./create-app.mjs";

const args = process.argv.slice(2);
const folder = args.find((arg) => !arg.startsWith("-"));
const flags = args.filter((arg) => arg === "--demo");

withApp({ folder, flags }, (app) => {
  if (process.env.CI) run(app, "pnpm", "exec", "playwright", "install", "--with-deps", "chromium");
  run(app, "pnpm", "build"); // Playwright hides the output of its own build.
  run(app, "pnpm", "test");
});
