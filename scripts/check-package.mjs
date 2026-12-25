// Checks the built package the way an app sees it: every entry loads in plain Node and has types,
// and every client file kept its "use client" line. Run after `pnpm build`.
import fs from "node:fs";

const problems = [];
const names = fs
  .readdirSync("src/components", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

await Promise.all(
  ["", "/hooks", ...names.map((name) => `/${name}`)].map(async (path) => {
    try {
      const module = await import(`@yetric/ui${path}`);
      if (Object.keys(module).length === 0) problems.push(`@yetric/ui${path} exports nothing`);
    } catch (error) {
      problems.push(`@yetric/ui${path}: ${error.message.split("\n")[0]}`);
    }
    const types =
      path === "" ? "index" : path === "/hooks" ? "hooks/index" : `components${path}/index`;
    if (!fs.existsSync(`dist/${types}.d.ts`)) problems.push(`@yetric/ui${path} has no types`);
  })
);

const isClient = (file) => /^["']use client["']/.test(fs.readFileSync(file, "utf8"));
for (const file of fs.readdirSync("src", { recursive: true })) {
  if (!/\.tsx?$/.test(file) || /\.(test|stories|d)\./.test(file)) continue;
  const built = `dist/${file.replace(/\.tsx?$/, ".js")}`;
  if (fs.existsSync(built) && isClient(`src/${file}`) && !isClient(built)) {
    problems.push(`${built} lost "use client"`);
  }
}

// macOS and Windows treat Toast.js and toast.js as one file.
const seen = new Set();
for (const file of fs.readdirSync("dist", { recursive: true })) {
  if (seen.has(file.toLowerCase()))
    problems.push(`dist/${file} differs from another file only by case`);
  seen.add(file.toLowerCase());
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Package OK: ${names.length + 2} entries`);
process.exit(0);
