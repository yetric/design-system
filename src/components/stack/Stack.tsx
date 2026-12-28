import * as React from "react";

import { type Responsive } from "../../lib/breakpoints";
import { cn } from "../../lib/cn";
import {
  resolveStyleProps,
  splitLayoutProps,
  type Align,
  type Direction,
  type Justify,
  type LayoutProps,
  type Spacing,
} from "../../lib/style-props";

type Wrap = "wrap" | "nowrap" | "wrap-reverse";

const wrapClass: Record<Wrap, string> = {
  wrap: "flex-wrap",
  nowrap: "flex-nowrap",
  "wrap-reverse": "flex-wrap-reverse",
};

export interface StackProps extends React.HTMLAttributes<HTMLElement>, LayoutProps {
  /** Defaults to "column". */
  direction?: Responsive<Direction>;
  /** Space between children. Defaults to "md" (16 px). */
  gap?: Responsive<Spacing>;
  align?: Responsive<Align>;
  justify?: Responsive<Justify>;
  wrap?: Wrap;
  /** Render as a different element. Defaults to "div". */
  as?: React.ElementType;
}

/** Children in a column or a row, with the same space between them. */
const Stack = ({ ref, ...props }: StackProps & { ref?: React.Ref<HTMLElement> }) => {
  const { layout, flexClass, rest } = splitLayoutProps(props);
  const {
    as: Comp = "div",
    direction = "column",
    gap = "md",
    align,
    justify,
    wrap,
    className,
    style,
    ...other
  } = rest;
  const resolved = resolveStyleProps({ ...layout, direction, gap, align, justify });
  return (
    <Comp
      ref={ref}
      className={cn("flex", resolved.className, flexClass, wrap && wrapClass[wrap], className)}
      style={{ ...resolved.style, ...style }}
      {...other}
    />
  );
};
Stack.displayName = "Stack";

export { Stack };
