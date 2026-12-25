import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SPACING } from "../../lib/style-props";
import { Box, type BoxProps } from "./Box";

function renderBox(props: BoxProps = {}) {
  render(
    <Box data-testid="box" {...props}>
      content
    </Box>
  );
  const box = screen.getByTestId("box");
  return { box, variable: (name: string) => box.style.getPropertyValue(`--y-${name}`) };
}

describe("Box", () => {
  it("renders a div by default", () => {
    const { box } = renderBox();
    expect(box.tagName).toBe("DIV");
    expect(box).toHaveTextContent("content");
    expect(box).not.toHaveAttribute("class", expect.stringContaining("y-"));
  });

  it("renders as another element", () => {
    expect(renderBox({ as: "section" }).box.tagName).toBe("SECTION");
  });

  it.each(SPACING)("supports %s spacing", (name) => {
    const { box, variable } = renderBox({ p: name });
    expect(box).toHaveClass("y-p");
    expect(variable("p")).toBe(name === "none" ? "0px" : `var(--space-${name})`);
  });

  it("combines padding and margin sides", () => {
    const { box, variable } = renderBox({ p: "md", px: "lg", pt: "none", mx: "auto", mb: "xs" });
    expect(box).toHaveClass("y-p", "y-px", "y-pt", "y-mx", "y-mb");
    expect(variable("mx")).toBe("auto");
    expect(variable("mb")).toBe("var(--space-xs)");
  });

  it("accepts named sizes and CSS lengths", () => {
    const { variable } = renderBox({ width: "full", maxWidth: "960px", minHeight: "sm" });
    expect(variable("width")).toBe("100%");
    expect(variable("maxWidth")).toBe("960px");
    expect(variable("minHeight")).toBe("24rem");
  });

  it("sets every breakpoint for a responsive value, so children never inherit one", () => {
    const { box, variable } = renderBox({ p: { base: "sm", lg: "xl" } });
    expect(box).toHaveClass("y-p-r");
    expect(["p", "p-sm", "p-md", "p-lg", "p-xl"].map(variable)).toEqual([
      "var(--space-sm)",
      "var(--space-sm)",
      "var(--space-sm)",
      "var(--space-xl)",
      "var(--space-xl)",
    ]);
  });

  it("leaves the property unset below the first breakpoint with a value", () => {
    const { variable } = renderBox({ p: { md: "lg" } });
    expect(variable("p")).toBe("initial");
    expect(variable("p-md")).toBe("var(--space-lg)");
  });

  it("can hide on small screens", () => {
    const { variable } = renderBox({ display: { base: "hidden", md: "block" } });
    expect(variable("display")).toBe("none");
    expect(variable("display-md")).toBe("block");
  });

  it("does not pass layout props on to the element", () => {
    const { box } = renderBox({ p: "md", grow: true, shrink: false, id: "a" });
    expect(box).toHaveClass("grow", "shrink-0");
    expect(box).toHaveAttribute("id", "a");
    expect(box).not.toHaveAttribute("p");
    expect(box).not.toHaveAttribute("grow");
  });

  it("lets style win over the props", () => {
    expect(renderBox({ p: "md", style: { padding: 3 } }).box.style.padding).toBe("3px");
  });
});
