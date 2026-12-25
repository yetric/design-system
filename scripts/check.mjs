// Runs the pre-commit checks at the same time and shows the output of those that fail.
import { exec } from "node:child_process";

const checks = ["typecheck", "lint", "format:check", "test:run -- --project unit"];
const results = await Promise.all(
  checks.map(
    (check) =>
      new Promise((resolve) => {
        exec(`npm run ${check}`, { maxBuffer: 2 ** 26 }, (error, stdout, stderr) => {
          console.log(`${error ? "FAIL" : "ok  "} ${check}`);
          resolve(error ? stdout + stderr : "");
        });
      })
  )
);
const failures = results.filter(Boolean);
console.log(failures.join("\n"));
process.exit(failures.length > 0 ? 1 : 0);
