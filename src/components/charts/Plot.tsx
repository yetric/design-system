"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useLocale, useMessages } from "../../lib/messages";
import {
  ChartFrame,
  resolveSeries,
  TooltipBox,
  useFormat,
  type BaseChartProps,
  type ResolvedSeries,
} from "./frame";

export const isNumber = (value: unknown): value is number => Number.isFinite(value);

/** The width of an element, which changes with the page. */
function useWidth() {
  const [width, setWidth] = React.useState(600);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

interface AxisChartProps {
  testId: string;
  chart: BaseChartProps;
  /** At equal steps, lowest first. */
  ticks: number[];
  /** Puts the lowest number at the top. */
  reversed?: boolean;
  /** Whether the first and the last row are at the edges, or have room around them as bars need. */
  toEdges?: boolean;
  colorOf: (index: number, series: ResolvedSeries) => string;
  /** The marks of one row, in the part of the chart that belongs to it. */
  renderRow?: (index: number) => React.ReactNode;
  /** Marks across the whole chart, behind those of the rows. */
  children?: React.ReactNode;
}

/**
 * The frame, the axes, the tooltip and the links of a chart. The browser does the layout, so the
 * numbers get the room they need in any font. Only the width for the labels below is measured.
 */
export function AxisChart({ chart, ...props }: AxisChartProps) {
  const { data, xKey = "name", getHref } = chart;
  const messages = useMessages();
  const format = useFormat(chart.formatValue);
  const series = resolveSeries(chart);
  const rows = data.map((row) => [String(row[xKey]), ...series.map(({ key }) => format(row[key]))]);
  const hrefs = getHref && data.map((row) => getHref(row));
  return (
    <ChartFrame
      testId={props.testId}
      label={chart.label}
      className={chart.className}
      height={chart.height}
      bare={chart.bare}
      legend={(chart.showLegend ?? series.length > 1) ? series : undefined}
      columns={[messages.category, ...series.map(({ label }) => label)]}
      rows={rows}
      hrefs={hrefs}
    >
      <Plot {...props} chart={chart} series={series} rows={rows} hrefs={hrefs} />
    </ChartFrame>
  );
}

function Plot({
  chart: { showGrid = true, showTooltip = true, formatValue },
  ticks,
  reversed,
  toEdges,
  colorOf,
  renderRow,
  children,
  series,
  rows,
  hrefs,
}: Omit<AxisChartProps, "testId"> & {
  series: ResolvedSeries[];
  /** The label and then the numbers, as text. */
  rows: string[][];
  hrefs?: (string | undefined)[];
}) {
  const locale = useLocale();
  const [ref, width] = useWidth();
  const [active, setActive] = React.useState<number>();
  React.useEffect(() => {
    if (active === undefined) return;
    const onKeyDown = ({ key }: KeyboardEvent) => key === "Escape" && setActive(undefined);
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [active]);

  const count = rows.length;
  const last = count - 1;
  const isWide = !toEdges || count < 2;
  /** Where a row is, in percent from the start. */
  const placeOf = (index: number) =>
    ((isWide ? index + 0.5 : index) / (isWide ? count : last)) * 100;
  const half = 50 / (isWide ? count : last);

  const longest = Math.max(12, ...rows.map(([label]) => label.length * 6.5));
  // A label at the edge can go 8 px outside. What is longer than that is moved in.
  const moved = isWide ? 0 : Math.max(0, longest / 2 - 8);
  // Labels that do not fit are left out. Counted from the end, since the last one often matters most.
  const every = Math.max(1, Math.ceil(((isWide ? count : last) * (longest + 12 + moved)) / width));

  const lines =
    active !== undefined && active < count
      ? series
          .map((item, i) => ({
            label: item.label,
            value: rows[active][i + 1],
            color: colorOf(active, item),
          }))
          .filter(({ value }) => value !== "")
      : [];
  const direction = reversed ? "flex-col" : "flex-col-reverse";

  return (
    <div className="text-muted-foreground grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[minmax(0,1fr)_auto] gap-x-2 pt-2 text-xs">
      <div
        aria-hidden="true"
        data-axis=""
        className={cn("flex justify-between tabular-nums", direction)}
      >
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
            className={cn("absolute inset-0 flex justify-between", direction)}
          >
            {ticks.map((tick) => (
              <div key={tick} className="h-0">
                <div
                  className={cn(
                    "-mt-px border-t",
                    // The numbers go both ways from here.
                    tick === 0 && ticks[0] < 0 ? "border-foreground/40" : "border-border"
                  )}
                />
              </div>
            ))}
          </div>
        )}
        {children}
        <div className="absolute inset-0" onMouseLeave={() => setActive(undefined)}>
          {rows.map(([label, ...values], index) => {
            const href = hrefs?.[index];
            const isActive = showTooltip && active === index;
            const start = Math.max(0, placeOf(index) - half);
            const slot = {
              "data-active": isActive ? "" : undefined,
              className: cn(
                "group/row absolute inset-y-0 block",
                isWide && isActive && "bg-foreground/5",
                href && "focus-ring-inset hover:bg-foreground/5"
              ),
              style: {
                insetInlineStart: `${start}%`,
                width: `${Math.min(100, placeOf(index) + half) - start}%`,
              },
              onMouseEnter: () => setActive(index),
              children: renderRow?.(index),
            };
            if (!href) return <div key={index} {...slot} />;
            const names = series.map((item, i) =>
              series.length > 1 && values[i] ? `${item.label} ${values[i]}` : values[i]
            );
            return (
              <AppLink
                key={index}
                href={href}
                aria-label={[label, ...names].filter(Boolean).join(", ")}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(undefined)}
                {...slot}
              />
            );
          })}
        </div>
        {showTooltip && active !== undefined && lines.length > 0 && (
          <Beside place={placeOf(active)} gap={isWide ? half : 0}>
            <TooltipBox title={rows[active][0]} lines={lines} />
          </Beside>
        )}
      </div>
      <div aria-hidden="true" className="relative col-start-2 h-7">
        {rows.map(
          ([label], index) =>
            (last - index) % every === 0 && (
              <span
                key={index}
                className="absolute bottom-0 flex w-0 justify-center whitespace-nowrap"
                style={{
                  insetInlineStart: `${placeOf(index)}%`,
                  marginInlineStart: index === last && last > 0 ? -moved : undefined,
                }}
              >
                {label}
              </span>
            )
        )}
      </div>
    </div>
  );
}

/** Next to a place in the chart, on the side with more room. */
function Beside({
  place,
  gap,
  children,
}: {
  place: number;
  gap: number;
  children: React.ReactNode;
}) {
  const isLate = place >= 50;
  const from = (isLate ? 100 - place : place) + gap;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 z-10 w-max min-w-min"
      style={{
        [isLate ? "insetInlineEnd" : "insetInlineStart"]: `calc(${from}% + 8px)`,
        maxWidth: `${100 - from}%`,
      }}
    >
      {children}
    </div>
  );
}
