"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useLocale } from "../../lib/messages";
import { seriesColors, Swatch } from "../../lib/series";

export interface SegmentBarItem {
  label: string;
  value: number;
  /** Any CSS color. Set it when the parts can change, so that each keeps its color. */
  color?: string;
}

export interface SegmentBarProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** At most six, since more colors are hard to tell apart. */
  items: SegmentBarItem[];
  /** What a full bar stands for, such as the size of a disk. Defaults to the parts together. */
  total?: number;
  /** How numbers are written, such as `(value) => `${value} GB``. Defaults to the app's language. */
  formatValue?: (value: number) => string;
  /** What the bar shows, for screen readers. */
  "aria-label"?: string;
}

/** One bar split into the parts of a total. Each part is named below it, with its number and share. */
const SegmentBar = React.forwardRef<HTMLDivElement, SegmentBarProps>(
  ({ items, total, formatValue, className, ...props }, ref) => {
    const locale = useLocale();
    const parts = items.map((item, index) => ({
      ...item,
      size: Math.max(0, item.value),
      color: item.color ?? seriesColors[index % seriesColors.length],
    }));
    const sum = parts.reduce((all, { size }) => all + size, 0);
    const whole = Math.max(total ?? 0, sum);
    const percent = (share: number) =>
      share.toLocaleString(locale, { style: "percent", maximumFractionDigits: 0 });
    const shareOf = (size: number) => {
      const share = whole ? size / whole : 0;
      // A small part is not nothing.
      return share > 0 && share < 0.01 ? `<${percent(0.01)}` : percent(share);
    };
    return (
      <div ref={ref} role="figure" className={cn("flex flex-col gap-2", className)} {...props}>
        <div
          aria-hidden="true"
          className="flex h-3.5 gap-0.5 overflow-hidden rounded-sm forced-color-adjust-none"
        >
          {parts.map(
            ({ label, size, color }) =>
              size > 0 && (
                <span
                  key={label}
                  className="min-w-0.5"
                  style={{ flex: `${size / whole} 1 0%`, backgroundColor: color }}
                />
              )
          )}
          {(whole > sum || !sum) && (
            <span
              className="bg-foreground/10"
              style={{ flex: `${whole ? (whole - sum) / whole : 1} 1 0%` }}
            />
          )}
        </div>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          {parts.map(({ label, value, size, color }) => (
            <li key={label} className="flex items-center gap-1.5">
              <Swatch color={color} />
              <span>{label}</span>{" "}
              <span className="font-medium tabular-nums">
                {formatValue?.(value) ?? value.toLocaleString(locale)}
              </span>{" "}
              <span className="text-muted-foreground text-xs tabular-nums">{shareOf(size)}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
);
SegmentBar.displayName = "SegmentBar";

export { SegmentBar };
