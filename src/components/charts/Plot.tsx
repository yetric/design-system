"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useLocale } from "../../lib/messages";

/** The width of an element, which changes with the page. */
function useWidth() {
  const [width, setWidth] = React.useState(600);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/**
 * The axes, and room for the marks between them. The browser does the layout, so the numbers get the
 * room they need in any font, and nothing has to be measured but the width for the labels below.
 */
export function Plot({
  ticks,
  labels,
  showGrid,
  formatValue,
  children,
}: {
  /** At equal steps, lowest first. */
  ticks: number[];
  labels: string[];
  showGrid: boolean;
  formatValue?: (value: number) => string;
  children: React.ReactNode;
}) {
  const locale = useLocale();
  const [ref, width] = useWidth();
  // Each label gets the room of the longest one. Those that do not fit are left out.
  const room = Math.max(24, ...labels.map((label) => label.length * 6.5 + 12));
  const every = Math.max(1, Math.ceil((labels.length * room) / width));
  // Counted from the end, since the last label is often the one that matters: today.
  const isShown = (index: number) => (labels.length - 1 - index) % every === 0;
  return (
    <div className="text-muted-foreground grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2 pt-2 text-xs">
      <div aria-hidden="true" className="flex flex-col-reverse justify-between tabular-nums">
        {ticks.map((tick) => (
          <span key={tick} className="flex h-0 items-center justify-end whitespace-nowrap">
            {formatValue?.(tick) ?? tick.toLocaleString(locale, { maximumFractionDigits: 10 })}
          </span>
        ))}
      </div>
      <div ref={ref} className="relative">
        {showGrid && (
          <div
            aria-hidden="true"
            className="absolute inset-0 flex flex-col-reverse justify-between"
          >
            {ticks.map((tick) => (
              <div key={tick} className="h-0">
                <div
                  className={cn(
                    "-mt-px border-t",
                    // Bars go both ways from here.
                    tick === 0 && ticks[0] < 0 ? "border-foreground/40" : "border-border"
                  )}
                />
              </div>
            ))}
          </div>
        )}
        {children}
      </div>
      <div aria-hidden="true" className="col-start-2 flex h-7 items-end">
        {labels.map((label, index) => (
          <span key={index} className="flex min-w-0 flex-1 justify-center whitespace-nowrap">
            {isShown(index) && label}
          </span>
        ))}
      </div>
    </div>
  );
}
