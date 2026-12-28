import * as React from "react";

import { type Responsive } from "../../lib/breakpoints";
import { cn } from "../../lib/cn";
import {
  resolveStyleProps,
  splitLayoutProps,
  type LayoutProps,
  type Spacing,
} from "../../lib/style-props";

type AlignItems = "start" | "center" | "end" | "stretch";

export type ResponsiveCols = Responsive<number>;

export interface GridProps extends React.HTMLAttributes<HTMLElement>, LayoutProps {
  /**
   * Number of equal-width columns. Defaults to 1.
   * @example cols={{ base: 1, md: 2, lg: 4 }}
   */
  cols?: ResponsiveCols;
  /**
   * Fit as many columns as there is room for, each at least this wide. Adapts to the space the grid
   * has instead of the screen, and replaces `cols`.
   * @example minItemWidth="16rem"
   */
  minItemWidth?: string;
  /** Space between items. Defaults to "md" (16 px). */
  gap?: Responsive<Spacing>;
  /** Space between columns, when it differs from `gap`. */
  gapX?: Responsive<Spacing>;
  /** Space between rows, when it differs from `gap`. */
  gapY?: Responsive<Spacing>;
  align?: AlignItems;
  justify?: AlignItems;
  /**
   * What the breakpoints in `cols` and the gaps measure. "container" is the room the grid has, so
   * the same grid is right in a sidebar, a Drawer and a full page. Defaults to "screen".
   *
   * It adds a `div` around the grid, which takes the margin and size props. The parent gives it
   * its width, so it does not work with `width="fit"`, and not with `as="li"` or another element
   * that must be the child of its parent.
   */
  follow?: "screen" | "container";
  /** Render as a different HTML element. Defaults to "div". */
  as?: React.ElementType;
}

/** Children in equal columns. `minItemWidth` fits as many as there is room for. */
const Grid = ({ ref, ...props }: GridProps & { ref?: React.Ref<HTMLElement> }) => {
  const { layout, flexClass, rest } = splitLayoutProps(props);
  const {
    as: Comp = "div",
    cols = 1,
    minItemWidth,
    gap = "md",
    gapX,
    gapY,
    align,
    justify,
    follow = "screen",
    className,
    style,
    ...other
  } = rest;
  const columns = minItemWidth
    ? `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))`
    : cols;
  // A gap per width is set again at each width, which would undo a fixed `gapX` or `gapY`. So
  // they follow it, with the same value at every width.
  const isResponsive = typeof gap === "object";
  const beside = <T,>(value: T) =>
    isResponsive && value !== undefined && typeof value !== "object" ? { base: value } : value;
  const gaps = { gap, gapX: beside(gapX), gapY: beside(gapY) };

  if (follow === "screen") {
    const resolved = resolveStyleProps({ ...layout, ...gaps, cols: columns });
    return (
      <Comp
        ref={ref}
        className={cn("grid", resolved.className, flexClass, className)}
        style={{ alignItems: align, justifyItems: justify, ...resolved.style, ...style }}
        {...other}
      />
    );
  }

  // An element cannot ask about its own width, so the container is an element around the grid.
  // It takes what places and sizes the grid in its parent, and the grid fills it. The grid keeps
  // its padding.
  const { p, px, py, pt, pr, pb, pl, ...place } = layout;
  const outer = resolveStyleProps(place);
  const inner = resolveStyleProps(
    { p, px, py, pt, pr, pb, pl, ...gaps, cols: columns },
    "container"
  );
  return (
    <div className={cn("y-container", outer.className, flexClass)} style={outer.style}>
      <Comp
        ref={ref}
        className={cn("grid", inner.className, className)}
        style={{ alignItems: align, justifyItems: justify, ...inner.style, ...style }}
        {...other}
      />
    </div>
  );
};
Grid.displayName = "Grid";

export { Grid };
