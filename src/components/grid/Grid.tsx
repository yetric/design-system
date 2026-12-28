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
    className,
    style,
    ...other
  } = rest;
  const columns = minItemWidth
    ? `repeat(auto-fill, minmax(min(${minItemWidth}, 100%), 1fr))`
    : cols;
  const resolved = resolveStyleProps({ ...layout, gap, gapX, gapY, cols: columns });
  return (
    <Comp
      ref={ref}
      className={cn("grid", resolved.className, flexClass, className)}
      style={{ alignItems: align, justifyItems: justify, ...resolved.style, ...style }}
      {...other}
    />
  );
};
Grid.displayName = "Grid";

export { Grid };
