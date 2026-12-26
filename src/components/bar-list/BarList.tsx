"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useLocale } from "../../lib/messages";

export interface BarListItem {
  /** Needed when two items have the same label. */
  id?: string | number;
  label: string;
  value: number;
  /** An icon or a small image before the label. */
  icon?: React.ReactNode;
  /** Makes the whole line a link. */
  href?: string;
  /** Any CSS color, to pick out one of the bars. */
  color?: string;
}

export interface BarListProps extends Omit<React.HTMLAttributes<HTMLUListElement>, "children"> {
  /** Shown in this order, so sort them first. Values below zero get no bar. */
  items: BarListItem[];
  /** The value of a full bar. Defaults to the highest one. */
  max?: number;
  /** Any CSS color. Defaults to the color of the brand. */
  color?: string;
  /** How numbers are written, such as `(value) => `${value} kr``. Defaults to the app's language. */
  formatValue?: (value: number) => string;
  /** Names the list for screen readers. */
  "aria-label"?: string;
}

/** A line for each thing, with a bar and a number. For comparing names, such as sales by store. */
const BarList = React.forwardRef<HTMLUListElement, BarListProps>(
  ({ items, max, color = "hsl(var(--primary))", formatValue, className, ...props }, ref) => {
    const locale = useLocale();
    const full = max ?? Math.max(0, ...items.map(({ value }) => value));
    const shareOf = (value: number) =>
      full > 0 ? Math.min(100, Math.max(0, (100 * value) / full)) : 0;
    return (
      <ul
        ref={ref}
        // The lines share these columns, so every bar starts at the same place.
        className={cn(
          "grid grid-cols-[fit-content(45%)_minmax(0,1fr)_max-content] gap-x-3 text-sm",
          className
        )}
        {...props}
      >
        {items.map((item) => {
          const line = "col-span-full grid grid-cols-subgrid items-center py-1.5";
          const content = (
            <>
              <span className="flex min-w-0 items-center gap-2">
                {item.icon && (
                  <span aria-hidden="true" className="flex shrink-0">
                    {item.icon}
                  </span>
                )}
                <span className="truncate" title={item.label}>
                  {item.label}
                </span>
              </span>
              <span
                aria-hidden="true"
                className={cn(
                  "h-2.5 rounded-e-sm forced-color-adjust-none",
                  item.value > 0 && "min-w-0.5"
                )}
                style={{
                  width: `${shareOf(item.value)}%`,
                  backgroundColor: item.color ?? color,
                }}
              />
              {/* So that a link is not read as "Lund6". */}{" "}
              <span className="text-end font-medium tabular-nums">
                {formatValue?.(item.value) ?? item.value.toLocaleString(locale)}
              </span>
            </>
          );
          return (
            <li key={item.id ?? item.label} className={item.href ? "contents" : line}>
              {item.href ? (
                <AppLink
                  href={item.href}
                  className={cn(line, "hover:bg-muted focus-ring rounded-sm transition-colors")}
                >
                  {content}
                </AppLink>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>
    );
  }
);
BarList.displayName = "BarList";

export { BarList };
