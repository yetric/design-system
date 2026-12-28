import { readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// A component nobody runs breaks without anyone seeing it. The unit test checks what it does, and
// the story is opened in a browser and checked for accessibility by `pnpm test:storybook`.
//
// Each component file, such as Banner.tsx, has Banner.test.tsx and Banner.stories.tsx beside it.
// A file that is tested and shown through another one is listed here, with that one.
const COVERED_BY: Record<string, string> = {
  "charts/BarChart": "Charts",
  "charts/LineChart": "Charts",
  "charts/PieChart": "Charts",
  "charts/Plot": "Charts",
  "map-view/MapViewInner": "MapView",
};

const root = join(import.meta.dirname, "../components");
const components = readdirSync(root, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .flatMap((entry) => {
    const files = readdirSync(join(root, entry.name));
    return files
      .filter((file) => /^[A-Z].*\.tsx$/.test(file) && !/\.(test|stories)\./.test(file))
      .map((file) => {
        const name = `${entry.name}/${file.replace(/\.tsx$/, "")}`;
        return { name, files, base: COVERED_BY[name] ?? file.replace(/\.tsx$/, "") };
      });
  });

const without = (kind: "test" | "stories") =>
  components
    .filter(({ files, base }) => !files.includes(`${base}.${kind}.tsx`))
    .map(({ name }) => name);

describe("every component", () => {
  it("finds the components", () => {
    expect(components.length).toBeGreaterThan(100);
  });

  it("has a unit test beside it", () => {
    expect(without("test")).toEqual([]);
  });

  it("has a story beside it", () => {
    expect(without("stories")).toEqual([]);
  });

  it("lists only files that are there", () => {
    const names = components.map(({ name }) => name);
    expect(Object.keys(COVERED_BY).filter((name) => !names.includes(name))).toEqual([]);
  });
});
