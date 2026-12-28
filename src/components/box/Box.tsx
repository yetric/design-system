import * as React from "react";

import { type Responsive } from "../../lib/breakpoints";
import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { shadowClass, type ShadowSize } from "../../lib/shadow";
import {
  resolveStyleProps,
  splitLayoutProps,
  type DisplayValue,
  type LayoutProps,
  type Spacing,
} from "../../lib/style-props";

export type OverflowValue = "hidden" | "visible" | "auto" | "scroll";
const overflowClass: Record<OverflowValue, string> = {
  hidden: "overflow-hidden",
  visible: "overflow-visible",
  auto: "overflow-auto",
  scroll: "overflow-scroll",
};

export interface BoxProps extends React.HTMLAttributes<HTMLElement>, LayoutProps {
  /** Render as a different HTML element. Defaults to "div". */
  as?: React.ElementType;
  /** CSS display. Use `{ base: "hidden", md: "block" }` to show something on larger screens only. */
  display?: Responsive<DisplayValue>;
  /** Space between children. Only useful with display="flex" or display="grid". */
  gap?: Responsive<Spacing>;
  radius?: Radius;
  overflow?: OverflowValue;
  shadow?: ShadowSize;
}

/**
 * An element with the layout props and nothing to see: for spacing, widths and showing by screen
 * size.
 */
const Box = ({ ref, ...props }: BoxProps & { ref?: React.Ref<HTMLElement> }) => {
  const { layout, flexClass, rest } = splitLayoutProps(props);
  const {
    as: Comp = "div",
    display,
    gap,
    radius,
    overflow,
    shadow,
    className,
    style,
    ...other
  } = rest;
  const resolved = resolveStyleProps({ ...layout, display, gap });
  return (
    <Comp
      ref={ref}
      className={cn(
        resolved.className,
        flexClass,
        radius && radiusClass[radius],
        overflow && overflowClass[overflow],
        shadow && shadowClass[shadow],
        className
      )}
      style={{ ...resolved.style, ...style }}
      {...other}
    />
  );
};
Box.displayName = "Box";

export { Box };
