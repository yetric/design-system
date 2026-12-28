import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A component nobody runs breaks without anyone seeing it. The unit test checks what it does, and
// the story is opened in a browser and checked for accessibility by `pnpm test:storybook`.
const root = join(import.meta.dirname, "../components");
const folders = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => ({ name: entry.name, files: readdirSync(join(root, entry.name)) }))
  // A folder with only an index gathers other components under one path, such as `ai`.
  .filter(({ files }) => files.some((file) => /^[A-Z].*\.tsx$/.test(file)));

const without = (kind: "test" | "stories") =>
  folders
    .filter(({ files }) => !files.some((file) => file.includes(`.${kind}.`)))
    .map(({ name }) => name);

describe("every component", () => {
  it("finds the components", () => {
    expect(folders.length).toBeGreaterThan(100);
  });

  it("has a unit test in its folder", () => {
    expect(without("test")).toEqual([]);
  });

  it("has a story in its folder", () => {
    expect(without("stories")).toEqual([]);
  });
});
