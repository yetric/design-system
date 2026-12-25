import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export const run = (cwd, command, ...args) =>
  execFileSync(command, args, { cwd, stdio: "inherit" });

/**
 * Creates an app from the packed library, the way `npx @yetric/ui my-app` does, and gives it to
 * `use`. The app is removed afterwards, unless it has a folder of its own.
 */
export function withApp({ folder, name = "my-app", flags = [] }, use) {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), "yetric-starter-"));
  const app = path.resolve(folder ?? path.join(temp, name));
  try {
    run(".", "npm", "pack", "--silent", "--pack-destination", temp);
    const tarball = path.join(
      temp,
      fs.readdirSync(temp).find((file) => file.endsWith(".tgz"))
    );
    run(temp, "tar", "-xzf", tarball);
    run(temp, "node", "package/starter/create.mjs", app, "--no-install", ...flags);
    run(app, "npm", "install", "--no-audit", "--no-fund", tarball);
    use(app);
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}
