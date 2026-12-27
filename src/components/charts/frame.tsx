"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useLocale, useMessages } from "../../lib/messages";
import { seriesColors, Swatch } from "../../lib/series";

export interface ChartData {
  [key: string]: string | number | null | undefined;
}

export interface ChartSeries {
  /** The field in `data`. */
  key: string;
  /** Shown in the legend and the tooltip. Defaults to the key. */
  label?: string;
  /** Any CSS color. Set it when the number of series can change, so that each keeps its color. */
  color?: string;
}

export interface SharedProps {
  height?: number;
  showTooltip?: boolean;
  /** Defaults to true when there is more than one color to explain. */
  showLegend?: boolean;
  className?: string;
  /** What the chart shows, for screen readers. They also get the numbers as a table. */
  label?: string;
  /** How numbers are written, such as `(value) => `${value} kr``. Defaults to the app's language. */
  formatValue?: (value: number) => string;
  /** Leaves out the frame, for a chart that is already inside a Card. */
  bare?: boolean;
}

export interface BaseChartProps extends SharedProps {
  data: ChartData[];
  /** The field to draw. For several, use `series`. */
  dataKey?: string;
  /** Several fields in one chart. At most six, since more colors are hard to tell apart. */
  series?: ChartSeries[];
  xKey?: string;
  color?: string;
  showGrid?: boolean;
  /**
   * A color for single bars or points, such as red below zero. Any CSS color. Say what it means in
   * the text too, since not everyone can tell the colors apart. `key` is the field in `data`.
   */
  getColor?: (row: ChartData, key: string) => string | undefined;
  /** Makes a row a link, through the router of the app. */
  getHref?: (row: ChartData) => string | undefined;
}

export interface StackableChartProps extends BaseChartProps {
  /** Puts the series on top of each other, to show what a total is made of. */
  stacked?: boolean;
}

export interface PieChartProps extends SharedProps {
  data: { name: string; value: number }[];
  colors?: string[];
  /** A ring instead of a full circle. */
  donut?: boolean;
  /** Placed in the hole of a donut, such as the total. */
  children?: React.ReactNode;
}

export interface ResolvedSeries {
  key: string;
  label: string;
  color: string;
}

export function resolveSeries({ dataKey, series, color }: BaseChartProps): ResolvedSeries[] {
  if (!series) {
    const key = dataKey ?? "value";
    return [{ key, label: key, color: color ?? "hsl(var(--primary))" }];
  }
  return series.map((item, index) => ({
    key: item.key,
    label: item.label ?? item.key,
    color:
      item.color ??
      (series.length === 1 ? "hsl(var(--primary))" : seriesColors[index % seriesColors.length]),
  }));
}

/** Numbers the way they are written in the language of the app, such as 12 900. */
export function useFormat(formatValue?: (value: number) => string) {
  const locale = useLocale();
  return (value: unknown) =>
    typeof value === "number"
      ? (formatValue?.(value) ?? value.toLocaleString(locale))
      : typeof value === "string"
        ? value
        : "";
}

/** The part of the chart that the tooltip is for. Escape hides it. */
export function useActive() {
  const [active, setActive] = React.useState<number>();
  React.useEffect(() => {
    if (active === undefined) return;
    const onKeyDown = ({ key }: KeyboardEvent) => key === "Escape" && setActive(undefined);
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [active]);
  return [active, setActive] as const;
}

export interface TooltipLine {
  label: string;
  value: string;
  color: string;
}

export function TooltipBox({ title, lines }: { title?: React.ReactNode; lines: TooltipLine[] }) {
  return (
    <div className="border-border bg-popover text-popover-foreground rounded-lg border px-3 py-2 text-xs shadow-md">
      {title !== undefined && title !== "" && <p className="mb-1 font-medium">{title}</p>}
      {lines.map((line) => (
        <p key={line.label} className="flex items-center gap-2 py-0.5">
          <Swatch color={line.color} />
          <span className="text-muted-foreground">{line.label}</span>
          <span className="ml-auto pl-3 font-medium tabular-nums">{line.value}</span>
        </p>
      ))}
    </div>
  );
}

export function ChartFrame({
  children,
  className,
  height = 300,
  label,
  testId,
  bare,
  legend,
  columns,
  rows,
  hrefs,
}: {
  children: React.ReactNode;
  className?: string;
  height?: number;
  label?: string;
  testId: string;
  bare?: boolean;
  legend?: { label: string; color: string }[];
  columns: string[];
  rows: string[][];
  /** A link for each row. The chart then has links of its own, so it cannot be hidden. */
  hrefs?: (string | undefined)[];
}) {
  const messages = useMessages();
  const [asTable, setAsTable] = React.useState(false);
  return (
    <div
      data-testid={testId}
      role="figure"
      aria-label={label ?? messages.chart}
      className={cn(
        "text-card-foreground relative flex w-full flex-col gap-3",
        !bare && "border-border bg-card rounded-card border p-4",
        className
      )}
      style={{ height }}
    >
      {/* The tooltip needs a mouse or a finger. This is the way to the numbers with a keyboard. */}
      <button
        type="button"
        onClick={() => setAsTable(!asTable)}
        className={cn(
          "bg-card border-border focus-ring rounded-control z-10 border px-2 py-1 text-xs font-medium",
          asTable
            ? "self-end"
            : "sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:px-2 focus:py-1"
        )}
      >
        {asTable ? messages.showChart : messages.showNumbers}
      </button>
      {legend && !asTable && (
        <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <Swatch color={item.color} />
              {item.label}
            </li>
          ))}
        </ul>
      )}
      {!asTable && (
        <div aria-hidden={hrefs ? undefined : true} className="relative min-h-0 flex-1">
          {children}
        </div>
      )}
      {/* The same numbers for those who cannot see the chart. */}
      <div
        className={
          asTable
            ? "focus-ring-inset min-h-0 flex-1 overflow-auto text-sm tabular-nums [&_td]:text-right [&_th]:pr-4 [&_th]:text-left [&_th]:font-medium [&_thead_th:not(:first-child)]:pr-0 [&_thead_th:not(:first-child)]:text-right"
            : "sr-only"
        }
        // It can be too tall for the frame, and then has to be scrolled with the keyboard.
        {...(asTable && { tabIndex: 0, role: "group", "aria-label": label ?? messages.chart })}
      >
        <table className={asTable ? "w-full" : undefined}>
          <thead>
            <tr>
              {columns.map((column, index) => (
                <th key={column + index} scope="col">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(([head, ...cells], index) => (
              <tr key={head + index}>
                <th scope="row">
                  {asTable && hrefs?.[index] ? (
                    <AppLink href={hrefs[index]} className="focus-ring rounded-sm underline">
                      {head}
                    </AppLink>
                  ) : (
                    head
                  )}
                </th>
                {cells.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
