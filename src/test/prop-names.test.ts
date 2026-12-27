import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// One name for each thing. An old name may stay for one minor version, marked @deprecated.
const NAMES: Record<string, string> = {
  loading: "isLoading",
  onClose: "onDismiss",
  helperText: "helpText",
  wrapperClassName: "className",
  emptyMessage: "emptyText",
  isDisabled: "disabled",
  isOpen: "open",
  onFilesChange: "onChange",
  maxTags: "maxValues",
};

// Replaced by Table in #118.
const SKIP = ["data-grid"];

const root = join(import.meta.dirname, "../components");
const files = readdirSync(root, { recursive: true, encoding: "utf8" }).filter(
  (file) =>
    /\.tsx?$/.test(file) &&
    !/\.(test|stories)\./.test(file) &&
    !SKIP.some((folder) => file.startsWith(folder))
);

describe("prop names", () => {
  it("finds the components", () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it("uses one name for each thing", () => {
    const found: string[] = [];
    for (const file of files) {
      const lines = readFileSync(join(root, file), "utf8").split("\n");
      lines.forEach((line, index) => {
        const name = /^\s+([A-Za-z]+)\??: /.exec(line)?.[1];
        if (!name || !(name in NAMES)) return;
        // `loading` is also the text of a toast that waits. Only the flag is meant.
        if (name === "loading" && !line.includes("boolean")) return;
        if (lines[index - 1]?.includes("@deprecated")) return;
        // Two lines up, for a comment that ends on its own line.
        if (lines[index - 1]?.trim() === "*/" && lines[index - 2]?.includes("@deprecated")) return;
        found.push(`${file}:${index + 1} ${name} should be ${NAMES[name]}`);
      });
    }
    expect(found).toEqual([]);
  });
});
