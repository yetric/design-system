"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";

const diameter: Record<Size, number> = { xs: 24, sm: 40, md: 64, lg: 96, xl: 128 };

const toneClass = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  info: "text-info",
} as const;

export interface RingProgressProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** 0 to 100. */
  value: number;
  size?: Size;
  variant?: keyof typeof toneClass;
  /** What is shown in the middle, such as "72 %". */
  children?: React.ReactNode;
}

/** How far something has come, as a ring. Give it an `aria-label` that says what it measures. */
const RingProgress = React.forwardRef<HTMLDivElement, RingProgressProps>(
  ({ value, size = "md", variant = "primary", children, className, ...props }, ref) => {
    const messages = useMessages();
    const share = Math.min(Math.max(value, 0), 100);
    const pixels = diameter[size];
    const stroke = Math.max(3, pixels / 10);
    const radius = (pixels - stroke) / 2;
    const length = 2 * Math.PI * radius;
    const circle = {
      cx: pixels / 2,
      cy: pixels / 2,
      r: radius,
      fill: "none",
      strokeWidth: stroke,
      stroke: "currentColor",
    };
    return (
      <div
        ref={ref}
        role="progressbar"
        aria-valuenow={Math.round(share)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={props["aria-labelledby"] ? undefined : messages.progress}
        className={cn("relative inline-flex shrink-0", className)}
        {...props}
      >
        <svg width={pixels} height={pixels} aria-hidden="true" className="-rotate-90">
          <circle {...circle} className="text-foreground/10" />
          {share > 0 && (
            <circle
              {...circle}
              strokeLinecap="round"
              strokeDasharray={length}
              strokeDashoffset={length * (1 - share / 100)}
              className={cn(
                "duration-slow transition-[stroke-dashoffset] ease-out",
                toneClass[variant]
              )}
            />
          )}
        </svg>
        {children !== undefined && (
          <div
            className={cn(
              "absolute inset-0 flex flex-col items-center justify-center text-center leading-tight font-semibold tabular-nums",
              pixels >= 96 ? "text-xl" : "text-xs"
            )}
          >
            {children}
          </div>
        )}
      </div>
    );
  }
);
RingProgress.displayName = "RingProgress";

export { RingProgress };
