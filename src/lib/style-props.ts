import type * as React from "react";

import { BREAKPOINTS, type BreakpointKey, type Responsive } from "./breakpoints";
import { CONTAINER_PROPERTIES, type StyleProperty } from "./style-properties";

// ─── Values ───────────────────────────────────────────────────────────────────

/** The one spacing scale: 4, 8, 12, 16, 24, 32 and 48 px. */
export const SPACING = ["none", "2xs", "xs", "sm", "md", "lg", "xl", "2xl"] as const;
export type Spacing = (typeof SPACING)[number];

const NAMED_SIZES = {
  auto: "auto",
  full: "100%",
  fit: "fit-content",
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
} as const;

/** A named size, or any CSS length such as "960px" or "50%". */
export type SizeValue = keyof typeof NAMED_SIZES | (string & {});

export type DisplayValue =
  | "block"
  | "inline"
  | "inline-block"
  | "flex"
  | "inline-flex"
  | "grid"
  | "inline-grid"
  | "hidden"
  | "contents";

export type Direction = "row" | "column" | "row-reverse" | "column-reverse";
export type Align = "start" | "center" | "end" | "stretch" | "baseline";
export type Justify = "start" | "center" | "end" | "between" | "around" | "evenly";

const ALIGN: Record<string, string> = { start: "flex-start", end: "flex-end" };
const JUSTIFY: Record<string, string> = {
  start: "flex-start",
  end: "flex-end",
  between: "space-between",
  around: "space-around",
  evenly: "space-evenly",
};

// ─── Props ────────────────────────────────────────────────────────────────────

export interface MarginProps {
  /** Margin on all sides. */
  m?: Responsive<Spacing>;
  /** Margin left and right. "auto" centers a block. */
  mx?: Responsive<Spacing | "auto">;
  /** Margin top and bottom. */
  my?: Responsive<Spacing>;
  mt?: Responsive<Spacing>;
  mr?: Responsive<Spacing | "auto">;
  mb?: Responsive<Spacing>;
  ml?: Responsive<Spacing | "auto">;
}

export interface LayoutProps extends MarginProps {
  /** Padding on all sides. */
  p?: Responsive<Spacing>;
  /** Padding left and right. */
  px?: Responsive<Spacing>;
  /** Padding top and bottom. */
  py?: Responsive<Spacing>;
  pt?: Responsive<Spacing>;
  pr?: Responsive<Spacing>;
  pb?: Responsive<Spacing>;
  pl?: Responsive<Spacing>;
  /** A named size, or a CSS length such as "960px". */
  width?: Responsive<SizeValue>;
  minWidth?: Responsive<SizeValue>;
  maxWidth?: Responsive<SizeValue>;
  height?: Responsive<SizeValue>;
  minHeight?: Responsive<SizeValue>;
  /** Starting size inside a Stack, before it grows or shrinks. */
  basis?: Responsive<SizeValue>;
  /** Let the element grow to fill free space in a Stack. */
  grow?: boolean;
  /** Set to false to keep the element's size when a Stack runs out of space. */
  shrink?: boolean;
}

// ─── Resolving ────────────────────────────────────────────────────────────────

function toCss(property: StyleProperty, value: unknown): string {
  switch (property) {
    case "width":
    case "minWidth":
    case "maxWidth":
    case "height":
    case "minHeight":
    case "basis":
      return NAMED_SIZES[value as keyof typeof NAMED_SIZES] ?? String(value);
    case "display":
      return value === "hidden" ? "none" : String(value);
    case "direction":
      return String(value);
    case "align":
      return ALIGN[String(value)] ?? String(value);
    case "justify":
      return JUSTIFY[String(value)] ?? String(value);
    case "cols":
      return typeof value === "number" ? `repeat(${value}, minmax(0, 1fr))` : String(value);
    default:
      if (value === "none") return "0px";
      return value === "auto" ? "auto" : `var(--space-${String(value)})`;
  }
}

const breakpointKeys = Object.keys(BREAKPOINTS) as BreakpointKey[];
const CONTAINER = new Set<StyleProperty>(CONTAINER_PROPERTIES);

/**
 * Turns layout props into shared classes plus the CSS variables they read (see styles/layout.css).
 * A responsive value sets a variable for every breakpoint, so nested elements never inherit one.
 */
export function resolveStyleProps(
  props: { [K in StyleProperty]?: unknown },
  /** "container" measures the breakpoints of CONTAINER_PROPERTIES on the nearest container. */
  follow: "screen" | "container" = "screen"
): {
  className: string;
  style: React.CSSProperties;
} {
  const classes: string[] = [];
  const style: Record<string, string> = {};

  for (const [key, value] of Object.entries(props) as [StyleProperty, unknown][]) {
    if (value === undefined || value === null) continue;

    if (typeof value !== "object") {
      classes.push(`y-${key}`);
      style[`--y-${key}`] = toCss(key, value);
      continue;
    }

    const values = value as Record<string, unknown>;
    // "initial" leaves the CSS property unset until the first breakpoint with a value.
    let current = values.base === undefined ? "initial" : toCss(key, values.base);
    const inContainer = follow === "container" && CONTAINER.has(key);
    classes.push(`y-${key}-${inContainer ? "c" : "r"}`);
    style[`--y-${key}`] = current;
    for (const breakpoint of breakpointKeys) {
      if (values[breakpoint] !== undefined) current = toCss(key, values[breakpoint]);
      style[`--y-${key}-${breakpoint}`] = current;
    }
  }

  return { className: classes.join(" "), style: style as React.CSSProperties };
}

/** Splits the shared layout props from the rest and resolves them. */
export function splitLayoutProps<T extends LayoutProps>(props: T) {
  const {
    p,
    px,
    py,
    pt,
    pr,
    pb,
    pl,
    m,
    mx,
    my,
    mt,
    mr,
    mb,
    ml,
    width,
    minWidth,
    maxWidth,
    height,
    minHeight,
    basis,
    grow,
    shrink,
    ...rest
  } = props;
  const layout = {
    p,
    px,
    py,
    pt,
    pr,
    pb,
    pl,
    m,
    mx,
    my,
    mt,
    mr,
    mb,
    ml,
    width,
    minWidth,
    maxWidth,
    height,
    minHeight,
    basis,
  };
  const flexClass = [grow && "grow", shrink === false && "shrink-0"].filter(Boolean).join(" ");
  return { layout, flexClass, rest };
}
