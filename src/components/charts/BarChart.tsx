"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useMessages } from "../../lib/messages";
import {
  ChartFrame,
  resolveSeries,
  TooltipBox,
  useFormat,
  type ChartData,
  type StackableChartProps,
} from "./frame";
import { Plot } from "./Plot";
import { niceTicks } from "./scale";

export interface BarChartProps extends StackableChartProps {
  /**
   * A color for single bars, such as red below zero. Any CSS color. Say what it means in the text
   * too, since not everyone can tell the colors apart. `key` is the field in `data`.
   */
  getColor?: (row: ChartData, key: string) => string | undefined;
  /** Makes the bars of a row a link, through the router of the app. */
  getHref?: (row: ChartData) => string | undefined;
}

const isNumber = (value: unknown): value is number => Number.isFinite(value);

export function BarChart(props: BarChartProps) {
  const { data, xKey = "name", showGrid = true, showTooltip = true, stacked } = props;
  const { getColor, getHref } = props;
  const messages = useMessages();
  const format = useFormat(props.formatValue);
  const series = resolveSeries(props);
  const [active, setActive] = React.useState<number>();

  // From zero, or from the bar below it. What is under zero is stacked downwards.
  const columns = data.map((row) => {
    let above = 0;
    let below = 0;
    return series.map(({ key, color }) => {
      const value = isNumber(row[key]) ? row[key] : 0;
      const start = !stacked ? 0 : value < 0 ? below : above;
      if (value < 0) below += value;
      else above += value;
      return { key, value, start, end: start + value, color: getColor?.(row, key) ?? color };
    });
  });
  const bars = columns.flat();
  const ticks = niceTicks(
    Math.min(0, ...bars.map(({ end }) => end)),
    Math.max(0, ...bars.map(({ end }) => end)),
    4,
    bars.every(({ value }) => Number.isInteger(value))
  );
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  const percent = (value: number) => ((value - low) / (high - low)) * 100;

  const labels = data.map((row) => String(row[xKey]));
  const rows = data.map((row, index) => [
    labels[index],
    ...series.map(({ key }) => format(row[key])),
  ]);
  const hrefs = getHref && data.map((row) => getHref(row));

  React.useEffect(() => {
    if (active === undefined) return;
    const onKeyDown = ({ key }: KeyboardEvent) => key === "Escape" && setActive(undefined);
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [active]);

  const renderBars = (column: (typeof columns)[number]) => {
    const top = Math.max(...column.map(({ end }) => end));
    const bottom = Math.min(...column.map(({ end }) => end));
    const bar = ({ key, value, start, end, color }: (typeof column)[number]) =>
      value !== 0 && (
        <span
          key={key}
          data-bar={key}
          className={cn(
            "absolute inset-x-0 min-h-px forced-color-adjust-none [print-color-adjust:exact]",
            // Only the end of a stack is round.
            value > 0 && (!stacked || end === top) && "rounded-t-sm",
            value < 0 && (!stacked || end === bottom) && "rounded-b-sm",
            // A gap between the parts, with whatever is behind the chart in it.
            start > 0 && "border-b-2 border-transparent bg-clip-padding",
            start < 0 && "border-t-2 border-transparent bg-clip-padding"
          )}
          style={{
            bottom: `${percent(Math.min(start, end))}%`,
            height: `${percent(Math.max(start, end)) - percent(Math.min(start, end))}%`,
            backgroundColor: color,
          }}
        />
      );
    const width = "relative h-full max-w-9 min-w-0 flex-1";
    return stacked ? (
      <span className={width}>{column.map(bar)}</span>
    ) : (
      column.map((item) => (
        <span key={item.key} className={width}>
          {bar(item)}
        </span>
      ))
    );
  };

  const isLate = active !== undefined && active >= data.length / 2;
  return (
    <ChartFrame
      testId="bar-chart"
      label={props.label}
      className={props.className}
      height={props.height}
      bare={props.bare}
      legend={(props.showLegend ?? series.length > 1) ? series : undefined}
      columns={[messages.category, ...series.map(({ label }) => label)]}
      rows={rows}
      hrefs={hrefs}
    >
      <Plot ticks={ticks} labels={labels} showGrid={showGrid} formatValue={props.formatValue}>
        <div className="absolute inset-0 flex" onMouseLeave={() => setActive(undefined)}>
          {columns.map((column, index) => {
            const href = hrefs?.[index];
            const slot = {
              className: cn(
                "flex min-w-0 flex-1 justify-center",
                showTooltip && active === index && "bg-foreground/5",
                href && "focus-ring-inset hover:bg-foreground/5"
              ),
              onMouseEnter: () => setActive(index),
              children: (
                <span
                  className="flex h-full w-4/5 justify-center gap-0.5 transition-transform duration-500 ease-out starting:scale-y-0"
                  style={{ transformOrigin: `50% ${100 - percent(0)}%` }}
                >
                  {renderBars(column)}
                </span>
              ),
            };
            return href ? (
              <AppLink
                key={index}
                href={href}
                aria-label={[
                  labels[index],
                  ...series.map((item, i) =>
                    series.length > 1 ? `${item.label} ${rows[index][i + 1]}` : rows[index][i + 1]
                  ),
                ].join(", ")}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(undefined)}
                {...slot}
              />
            ) : (
              <div key={index} {...slot} />
            );
          })}
        </div>
        {showTooltip && active !== undefined && active < data.length && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 z-10 w-max"
            // Beside the bars, on the side with more room.
            style={{
              [isLate ? "insetInlineEnd" : "insetInlineStart"]:
                `calc(${((isLate ? data.length - active : active + 1) / data.length) * 100}% + 4px)`,
              maxWidth: `${(Math.max(active, data.length - 1 - active) / data.length) * 100}%`,
              minWidth: "min-content",
            }}
          >
            <TooltipBox
              title={labels[active]}
              lines={series.map(({ label }, index) => ({
                label,
                value: rows[active][index + 1],
                color: columns[active][index].color,
              }))}
            />
          </div>
        )}
      </Plot>
    </ChartFrame>
  );
}
