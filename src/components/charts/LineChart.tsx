"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { curve, type Point } from "./curve";
import { resolveSeries, type BaseChartProps, type StackableChartProps } from "./frame";
import { AxisChart, isNumber } from "./Plot";
import { niceTicks } from "./scale";

export interface LineChartProps extends BaseChartProps {
  /** Puts the lowest number at the top, for places in a table where 1 is best. */
  reversed?: boolean;
}
export type AreaChartProps = StackableChartProps;

/** Change over time. The line breaks where a number is missing. */
export function LineChart(props: LineChartProps) {
  return <Lines {...props} testId="line-chart" />;
}

/** Change over time, with the area filled. With `stacked`, the parts of a total. */
export function AreaChart(props: AreaChartProps) {
  return <Lines {...props} testId="area-chart" isFilled />;
}

function Lines({
  testId,
  isFilled,
  reversed,
  stacked,
  ...chart
}: LineChartProps & AreaChartProps & { testId: string; isFilled?: boolean }) {
  const { data, getColor, getHref } = chart;
  const id = React.useId();
  const series = resolveSeries(chart);

  // Each point starts from zero, or from the series below it.
  const totals = data.map(() => 0);
  const lines = series.map(({ key }) =>
    data.map((row, index) => {
      const value = isNumber(row[key]) ? row[key] : undefined;
      if (!stacked) return value === undefined ? undefined : { start: 0, end: value };
      const start = totals[index];
      totals[index] += value ?? 0;
      return { start, end: totals[index] };
    })
  );
  const ends = lines.flat().flatMap((point) => (point ? [point.end] : []));
  const isWhole = ends.every((end) => Number.isInteger(end));
  // Places start at 1, so zero has no meaning there.
  const best = reversed && ends.length > 0 ? Math.min(...ends) : 0;
  const ticks = reversed
    ? niceTicks(0, Math.max(best, ...ends) - best, 4, isWhole).map((tick) => tick + best)
    : niceTicks(Math.min(0, ...ends), Math.max(0, ...ends), 4, isWhole);
  const [low, high] = [ticks[0], ticks[ticks.length - 1]];
  /** In percent from the top. */
  const y = (value: number) => {
    const share = ((value - low) / (high - low)) * 100;
    return reversed ? share : 100 - share;
  };
  const x = (index: number) => (data.length < 2 ? 50 : (index / (data.length - 1)) * 100);

  const paths = lines.map((line) => {
    const parts: { top: Point[]; bottom: Point[] }[] = [];
    line.forEach((point, index) => {
      if (!point) return;
      if (!line[index - 1]) parts.push({ top: [], bottom: [] });
      const part = parts[parts.length - 1];
      part.top.push([x(index), y(point.end)]);
      part.bottom.unshift([x(index), y(point.start)]);
    });
    const line_ = ({ top }: (typeof parts)[number]) => `M${top[0].join(" ")}${curve(top)}`;
    return {
      stroke: parts.map(line_).join(""),
      fill: parts.map((p) => `${line_(p)}L${p.bottom[0].join(" ")}${curve(p.bottom)}Z`).join(""),
    };
  });

  const renderRow = (index: number) => {
    // In the first and the last row the point is at the edge, and in the others in the middle.
    const place = data.length < 2 || (index > 0 && index < data.length - 1) ? 50 : index ? 100 : 0;
    const hasLink = Boolean(getHref?.(data[index]));
    return (
      <>
        <span
          className="bg-foreground/25 absolute inset-y-0 hidden w-px group-data-active/row:block"
          style={{ insetInlineStart: `${place}%` }}
        />
        {series.map(({ key, color }, i) => {
          const point = lines[i][index];
          if (!point || !isNumber(data[index][key])) return null;
          const own = getColor?.(data[index], key);
          // A point with nothing on either side is no line, so it needs a dot to be seen.
          const isAlone = !lines[i][index - 1] && !lines[i][index + 1];
          return (
            <span
              key={key}
              data-point={key}
              className={cn(
                "ring-card absolute -ms-1 -mb-1 size-2 rounded-full ring-2 forced-color-adjust-none [print-color-adjust:exact]",
                "group-data-active/row:z-1 group-data-active/row:-ms-[5px] group-data-active/row:-mb-[5px] group-data-active/row:size-2.5",
                !own && !hasLink && !isAlone && "hidden group-data-active/row:block"
              )}
              style={{
                insetInlineStart: `${place}%`,
                bottom: `${100 - y(point.end)}%`,
                backgroundColor: own ?? color,
              }}
            />
          );
        })}
      </>
    );
  };

  return (
    <AxisChart
      testId={testId}
      chart={chart}
      ticks={ticks}
      reversed={reversed}
      toEdges
      colorOf={(index, { key, color }) => getColor?.(data[index], key) ?? color}
      renderRow={renderRow}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        // Drawn from the start to the end. The room outside is for the width of the line.
        className="absolute inset-0 size-full overflow-visible transition-[clip-path] duration-500 ease-out [clip-path:inset(-4px)] rtl:-scale-x-100 starting:[clip-path:inset(-4px_100%_-4px_-4px)]"
      >
        {series.map(({ key, color }, i) => (
          <g key={key} data-line={key}>
            {isFilled && (
              <>
                <linearGradient id={`${id}-${i}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={stacked ? 0.5 : 0.25} />
                  <stop offset="100%" stopColor={color} stopOpacity={stacked ? 0.35 : 0.02} />
                </linearGradient>
                <path d={paths[i].fill} fill={`url(#${id}-${i})`} />
              </>
            )}
            <path
              d={paths[i].stroke}
              fill="none"
              stroke={color}
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </g>
        ))}
      </svg>
    </AxisChart>
  );
}
