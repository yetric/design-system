import * as React from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { shadowClass, type ShadowSize } from "../../lib/shadow";
import { resolveStyleProps, splitLayoutProps, type LayoutProps } from "../../lib/style-props";

/** A bordered surface. Padding defaults to "md" (16 px). */
export interface PaperProps extends React.HTMLAttributes<HTMLElement>, LayoutProps {
  shadow?: ShadowSize;
  radius?: Radius;
  /** Render as a different element. */
  as?: React.ElementType;
}

const Paper = ({ p = "md", ref, ...props }: PaperProps & { ref?: React.Ref<HTMLElement> }) => {
  const { layout, flexClass, rest } = splitLayoutProps({ p, ...props });
  const {
    as: Comp = "div",
    shadow = "none",
    radius = "card",
    className,
    style,
    ...other
  } = rest as Omit<PaperProps, keyof LayoutProps>;
  const resolved = resolveStyleProps(layout);
  return (
    <Comp
      ref={ref}
      className={cn(
        "border-border bg-card text-card-foreground border",
        resolved.className,
        flexClass,
        radiusClass[radius],
        shadowClass[shadow],
        className
      )}
      style={{ ...resolved.style, ...style }}
      {...other}
    />
  );
};
Paper.displayName = "Paper";

export { Paper };
