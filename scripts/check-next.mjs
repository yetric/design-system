// Builds a small Next.js app (App Router) from the packed library. A server page imports the root
// and every path, so a component that needs the browser but lacks "use client" fails the build.
// It is a test, not a second starter. Run after `pnpm build`.
// Give a folder to keep the app: pnpm test:next /tmp/next-app
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { run } from "./create-app.mjs";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const paths = [
  "hooks",
  ...fs
    .readdirSync("src/components", { withFileTypes: true })
    .filter(
      (entry) => entry.isDirectory() && fs.existsSync(`src/components/${entry.name}/index.ts`)
    )
    .map((entry) => entry.name),
];
// The libraries an app installs itself, so that every path can be built.
const optional = Object.keys(pkg.peerDependenciesMeta ?? {}).map(
  (name) => `${name}@${pkg.devDependencies[name] ?? pkg.peerDependencies[name]}`
);

const files = {
  "package.json": JSON.stringify(
    { name: "next-check", private: true, scripts: { build: "next build" } },
    null,
    2
  ),
  "tsconfig.json": JSON.stringify(
    {
      compilerOptions: {
        target: "ES2022",
        lib: ["dom", "dom.iterable", "esnext"],
        strict: true,
        noEmit: true,
        module: "esnext",
        moduleResolution: "bundler",
        jsx: "preserve",
        skipLibCheck: false,
        plugins: [{ name: "next" }],
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
    },
    null,
    2
  ),
  "app/layout.tsx": `import "@yetric/ui/styles";

export const metadata = { title: "Next.js check" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
  // A server component: no "use client" here.
  "app/page.tsx": `import * as root from "@yetric/ui";
import { Button, Card, Input, Stack, Table, TableBody, TableCell, TableRow, Text } from "@yetric/ui";
${paths.map((name, index) => `import * as path${index} from "@yetric/ui/${name}";`).join("\n")}

const paths = { ${paths.map((name, index) => `"${name}": path${index}`).join(", ")} };

export default function Page() {
  return (
    <Stack gap="md">
      <Text>Root: {Object.keys(root).length} exports</Text>
      <Card>
        <Input label="Name" helpText="Drawn on the server." />
        <Button>Save</Button>
      </Card>
      <Table>
        <TableBody>
          {Object.entries(paths).map(([name, exports]) => (
            <TableRow key={name}>
              <TableCell>{name}</TableCell>
              <TableCell>{Object.keys(exports).length}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Stack>
  );
}
`,
};

const NEXT = "^16";

// The build above only runs what the page draws. This reads the rest: a component file that uses
// state, effects, context or events must say "use client", or it fails in a server component.
// `useId` works on the server. Helpers in `lib` and hooks are only used from client files.
// An event is `onClick: handle`, `onClick={handle}` or only `onClick` in the props of an element.
const needsBrowser =
  /\b(?!useId\b)use[A-Z][A-Za-z]*\(|\buse\(|\bcreateContext\(|\bon[A-Z]\w*\s*[:=]\s*[({\w$]|\bon[A-Z]\w*\s*[,}]/;
// Not a path of the package, and only used from files that say "use client".
const onlyFromClientFiles = ["auth-forms/use-auth-form.js"];
const unmarked = fs
  .readdirSync("dist/components", { recursive: true })
  .filter((file) => file.endsWith(".js") && path.basename(file) !== "index.js")
  .filter((file) => !onlyFromClientFiles.includes(file.replaceAll(path.sep, "/")))
  .filter((file) => {
    const code = fs.readFileSync(path.join("dist/components", file), "utf8");
    return !/^["']use client["']/.test(code) && needsBrowser.test(code);
  });
if (unmarked.length > 0) {
  console.error(`These need "use client" at the top:\n${unmarked.join("\n")}`);
  process.exit(1);
}

const folder = process.argv.slice(2).find((arg) => !arg.startsWith("-"));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), "yetric-next-"));
const app = path.resolve(folder ?? path.join(temp, "next-app"));
try {
  run(".", "npm", "pack", "--silent", "--pack-destination", temp);
  const tarball = path.join(
    temp,
    fs.readdirSync(temp).find((file) => file.endsWith(".tgz"))
  );
  for (const [name, content] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(app, name)), { recursive: true });
    fs.writeFileSync(path.join(app, name), content);
  }
  run(
    app,
    "pnpm",
    "add",
    tarball,
    // A new major of Next.js is tried on purpose, in a pull request, not found by a red build.
    `next@${NEXT}`,
    `react@${pkg.devDependencies.react}`,
    `react-dom@${pkg.devDependencies["react-dom"]}`,
    `typescript@${pkg.devDependencies.typescript}`,
    "@types/node@^26",
    `@types/react@${pkg.devDependencies["@types/react"]}`,
    `@types/react-dom@${pkg.devDependencies["@types/react-dom"]}`,
    ...optional
  );
  run(app, "pnpm", "build");
  const html = fs.readFileSync(path.join(app, ".next/server/app/index.html"), "utf8");
  for (const text of ["Drawn on the server.", "Save", "accordion"]) {
    if (!html.includes(text)) throw new Error(`The server page lacks "${text}"`);
  }
  console.log(`Next.js OK: the root and ${paths.length} paths, drawn on the server`);
} finally {
  fs.rmSync(temp, { recursive: true, force: true });
}
