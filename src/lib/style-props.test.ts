import fs from "node:fs";
import { BREAKPOINTS } from "./breakpoints";
import { CONTAINER_PROPERTIES, STYLE_PROPERTIES } from "./style-properties";

const css = fs.readFileSync("src/styles/layout.css", "utf8");

describe("layout.css", () => {
  it.each(Object.entries(STYLE_PROPERTIES))("has classes for %s", (name, property) => {
    // Run `node scripts/layout-css.mjs` when this fails.
    const inContainer = (CONTAINER_PROPERTIES as readonly string[]).includes(name);
    const container = inContainer ? `, .y-${name}-c` : "";
    expect(css).toContain(
      `.y-${name}, .y-${name}-r${container} { ${property}: var(--y-${name}); }`
    );
    for (const breakpoint of Object.keys(BREAKPOINTS)) {
      expect(css).toContain(`.y-${name}-r { ${property}: var(--y-${name}-${breakpoint}); }`);
      // Only the props of a grid follow a container.
      expect(css.includes(`.y-${name}-c { ${property}: var(--y-${name}-${breakpoint}); }`)).toBe(
        inContainer
      );
    }
  });
});
