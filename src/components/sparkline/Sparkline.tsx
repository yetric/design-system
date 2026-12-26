import * as React from "react";
import { cn } from "../../lib/cn";

const toneClass = {
  primary: "text-primary",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
  muted: "text-muted-foreground",
} as const;

export interface SparklineProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The numbers, oldest first. */
  data: number[];
  /** What it shows, such as "Rising the last 7 days". Without it, screen readers skip the line. */
  label?: string;
  variant?: keyof typeof toneClass;
}

/** A small line that shows a direction, for a table row or a StatCard. No chart library needed. */
const Sparkline = React.forwardRef<HTMLSpanElement, SparklineProps>(
  ({ data, label, variant = "primary", className, ...props }, ref) => {
    const id = React.useId();
    const low = Math.min(...data);
    const range = Math.max(...data) - low || 1;
    const points = data.map((value, index) => [
      data.length === 1 ? 50 : (index / (data.length - 1)) * 100,
      // Room above and below, so the line is not cut in half at its ends.
      92 - ((value - low) / range) * 84,
    ]);
    const line = points.map(([x, y], index) => `${index ? "L" : "M"}${x} ${y}`).join(" ");
    return (
      <span
        ref={ref}
        role={label ? "img" : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn("inline-block h-8 w-24 shrink-0", toneClass[variant], className)}
        {...props}
      >
        {data.length > 1 && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="block size-full">
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.25" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={`${line} L100 100 L0 100 Z`} fill={`url(#${id})`} />
            <path
              d={line}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        )}
      </span>
    );
  }
);
Sparkline.displayName = "Sparkline";

export { Sparkline };
