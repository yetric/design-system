"use client";

import * as React from "react";
import * as ProgressPrimitive from "@radix-ui/react-progress";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

const progressVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-foreground/10 forced-colors:border forced-colors:border-[CanvasText]",
  {
    variants: {
      size: {
        xs: "h-1",
        sm: "h-1.5",
        md: "h-2.5",
        lg: "h-4",
        xl: "h-6",
      },
    },
    defaultVariants: { size: "md" },
  }
);

const progressIndicatorVariants = cva(
  "h-full w-full flex-1 rounded-full transition-transform duration-slow ease-out forced-colors:bg-[Highlight]",
  {
    variants: {
      variant: {
        default: "bg-primary",
        success: "bg-success",
        warning: "bg-warning",
        destructive: "bg-destructive",
        info: "bg-info",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface ProgressProps
  extends
    React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>,
    VariantProps<typeof progressVariants>,
    VariantProps<typeof progressIndicatorVariants> {
  /** 0–100. When undefined the bar shows an indeterminate animation. */
  value?: number;
}

/** A bar that shows how far something has come. */
const Progress = ({
  className,
  value,
  size,
  variant,
  ref,
  ...props
}: ProgressProps & { ref?: React.Ref<React.ComponentRef<typeof ProgressPrimitive.Root>> }) => {
  const messages = useMessages();
  return (
    <ProgressPrimitive.Root
      ref={ref}
      className={cn(progressVariants({ size }), className)}
      value={value}
      aria-label={
        props["aria-labelledby"]
          ? undefined
          : value === undefined
            ? messages.loading
            : messages.progress
      }
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          progressIndicatorVariants({ variant }),
          value === undefined && "animate-indeterminate"
        )}
        style={value === undefined ? undefined : { transform: `translateX(-${100 - value}%)` }}
      />
    </ProgressPrimitive.Root>
  );
};
Progress.displayName = "Progress";

export { Progress };
