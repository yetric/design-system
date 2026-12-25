import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { resolveStyleProps, type MarginProps, type SizeValue } from "../../lib/style-props";

// ─── Heading ────────────────────────────────────────────────────────────────

const headingVariants = cva("font-semibold tracking-tight text-balance text-foreground", {
  variants: {
    size: {
      display: "text-[clamp(2.25rem,1.6rem+2.6vw,3rem)] font-bold leading-tight",
      h1: "text-[clamp(1.75rem,1.35rem+1.7vw,2.25rem)] font-bold leading-tight",
      h2: "text-[clamp(1.5rem,1.25rem+1.1vw,1.875rem)] leading-snug",
      h3: "text-[clamp(1.25rem,1.1rem+0.7vw,1.5rem)] leading-snug",
      h4: "text-xl leading-normal",
      h5: "text-lg leading-normal",
      h6: "text-base leading-normal",
    },
  },
  defaultVariants: { size: "h2" },
});

const textAlignClass = { start: "text-start", center: "text-center", end: "text-end" } as const;

type HeadingAs = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div" | "span";

export interface HeadingProps
  extends
    React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants>,
    MarginProps {
  align?: "start" | "center" | "end";
  /** Rendered HTML element. Defaults to matching the size (h1→h1, h2→h2, etc.). */
  as?: HeadingAs;
}

const defaultTagForSize: Record<NonNullable<HeadingProps["size"]>, HeadingAs> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  h5: "h5",
  h6: "h6",
};

const Heading = React.forwardRef<HTMLElement, HeadingProps>(
  (
    { className, size = "h2", as, align, m, mx, my, mt, mr, mb, ml, style, children, ...props },
    ref
  ) => {
    const Comp = as ?? defaultTagForSize[size ?? "h2"];
    const resolved = resolveStyleProps({ m, mx, my, mt, mr, mb, ml });
    return (
      <Comp
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as React.Ref<any>}
        className={cn(
          headingVariants({ size }),
          align && textAlignClass[align],
          resolved.className,
          className
        )}
        style={{ ...resolved.style, ...style }}
        {...props}
      >
        {children}
      </Comp>
    );
  }
);
Heading.displayName = "Heading";

// ─── Text ────────────────────────────────────────────────────────────────────

const textVariants = cva("", {
  variants: {
    size: {
      "body-lg": "text-lg leading-relaxed",
      body: "text-base leading-relaxed",
      "body-sm": "text-sm leading-relaxed",
      caption: "text-xs leading-normal",
      label: "text-sm font-medium leading-none",
    },
    weight: {
      normal: "font-normal",
      medium: "font-medium",
      semibold: "font-semibold",
      bold: "font-bold",
    },
    align: { start: "text-start", center: "text-center", end: "text-end" },
    transform: { uppercase: "uppercase", capitalize: "capitalize", none: "normal-case" },
    color: {
      default: "text-foreground",
      muted: "text-muted-foreground",
      primary: "text-primary",
      destructive: "text-destructive",
      success: "text-success",
      warning: "text-warning",
      info: "text-info",
      inherit: "text-inherit",
    },
  },
  defaultVariants: { size: "body", color: "default" },
});

type TextAs = "p" | "span" | "div" | "label" | "small" | "strong" | "em";

const lineClampClass: Record<1 | 2 | 3 | 4 | 5 | 6, string> = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3",
  4: "line-clamp-4",
  5: "line-clamp-5",
  6: "line-clamp-6",
};

export interface TextProps
  extends
    Omit<React.HTMLAttributes<HTMLElement>, "color">,
    VariantProps<typeof textVariants>,
    MarginProps {
  /** A CSS length or named size. "65ch" keeps long text readable. */
  maxWidth?: SizeValue;
  as?: TextAs;
  /** Truncate text with an ellipsis on overflow. */
  truncate?: boolean;
  /** Clamp text to a maximum number of lines (1–6). */
  lineClamp?: 1 | 2 | 3 | 4 | 5 | 6;
}

const Text = React.forwardRef<HTMLElement, TextProps>(
  (
    {
      className,
      size,
      weight,
      color,
      align,
      transform,
      truncate,
      lineClamp,
      m,
      mx,
      my,
      mt,
      mr,
      mb,
      ml,
      maxWidth,
      style,
      as: Comp = "p",
      ...props
    },
    ref
  ) => {
    const resolved = resolveStyleProps({ m, mx, my, mt, mr, mb, ml, maxWidth });
    return (
      <Comp
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        ref={ref as React.Ref<any>}
        className={cn(
          textVariants({ size, weight, color, align, transform }),
          truncate && "truncate",
          lineClamp && lineClampClass[lineClamp],
          resolved.className,
          className
        )}
        style={{ ...resolved.style, ...style }}
        {...props}
      />
    );
  }
);
Text.displayName = "Text";

export { Heading, headingVariants, Text, textVariants };
