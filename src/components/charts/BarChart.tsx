"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { resolveSeries, type StackableChartProps } from "./frame";
import { AxisChart, isNumber } from "./Plot";
import { niceTicks } from "./scale";

export type BarChartProps = StackableChartProps;

/** Compares a few things, or shows an amount for each day or month. */
export function BarChart(props: BarChartProps) {
  const { data, stacked, getColor } = props;
  const series = resolveSeries(props);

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

  const renderRow = (index: number) => {
    const column = columns[index];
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
    return (
      <span
        className="mx-auto flex h-full w-4/5 justify-center gap-0.5 transition-transform duration-500 ease-out starting:scale-y-0"
        style={{ transformOrigin: `50% ${100 - percent(0)}%` }}
      >
        {stacked ? (
          <span className={width}>{column.map(bar)}</span>
        ) : (
          column.map((item) => (
            <span key={item.key} className={width}>
              {bar(item)}
            </span>
          ))
        )}
      </span>
    );
  };

  return (
    <AxisChart
      testId="bar-chart"
      chart={props}
      ticks={ticks}
      colorOf={(index, { key, color }) => getColor?.(data[index], key) ?? color}
      renderRow={renderRow}
    />
  );
}
