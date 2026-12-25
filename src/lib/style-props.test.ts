import fs from "node:fs";
import { BREAKPOINTS } from "./breakpoints";
import { STYLE_PROPERTIES } from "./style-properties";

const css = fs.readFileSync("src/styles/layout.css", "utf8");

describe("layout.css", () => {
  it.each(Object.entries(STYLE_PROPERTIES))("has classes for %s", (name, property) => {
    // Run `node scripts/layout-css.mjs` when this fails.
    expect(css).toContain(`.y-${name}, .y-${name}-r { ${property}: var(--y-${name}); }`);
    for (const breakpoint of Object.keys(BREAKPOINTS)) {
      expect(css).toContain(`.y-${name}-r { ${property}: var(--y-${name}-${breakpoint}); }`);
    }
  });
});
