"use client";

import * as React from "react";
import { useMessages } from "../../lib/messages";
import { seriesColors } from "../../lib/series";
import { ChartFrame, TooltipBox, useActive, useFormat, type PieChartProps } from "./frame";

const RADIUS = 47.5;

/** A place in a drawing of 100 by 100. `share` goes from 0 to 1, clockwise from the top. */
function at(share: number, radius: number) {
  const angle = share * 2 * Math.PI;
  return [50 + radius * Math.sin(angle), 50 - radius * Math.cos(angle)].map((n) =>
    Number(n.toFixed(3))
  );
}

/** In two arcs, since one cannot go all the way round. */
function slicePath(from: number, to: number, hole: number) {
  const middle = (from + to) / 2;
  const arc = (radius: number, sweep: 0 | 1, ...shares: number[]) =>
    shares.map((share) => `A${radius} ${radius} 0 0 ${sweep} ${at(share, radius).join(" ")}`);
  return [
    `M${at(from, RADIUS).join(" ")}`,
    ...arc(RADIUS, 1, middle, to),
    `L${at(to, hole).join(" ")}`,
    ...(hole ? arc(hole, 0, middle, from) : []),
    "Z",
  ].join("");
}

/** The parts of a whole. Best with five parts or fewer. Values of zero and below are left out. */
export function PieChart({
  data,
  height,
  colors = seriesColors,
  showTooltip = true,
  showLegend = true,
  donut = false,
  children,
  className,
  label,
  formatValue,
  bare,
}: PieChartProps) {
  const messages = useMessages();
  const format = useFormat(formatValue);
  const [active, setActive] = useActive();

  const sizes = data.map(({ value }) => (Number.isFinite(value) && value > 0 ? value : 0));
  const sum = (count: number) => sizes.slice(0, count).reduce((all, size) => all + size, 0);
  const total = sum(sizes.length);
  const slices = sizes.map((size, index) => ({
    size,
    from: total ? sum(index) / total : 0,
    to: total ? sum(index + 1) / total : 0,
    color: colors[index % colors.length],
  }));
  const hole = donut ? RADIUS * 0.72 : 0;

  const shown =
    showTooltip && active !== undefined && slices[active]?.size ? slices[active] : undefined;
  const [left, top] = shown ? at((shown.from + shown.to) / 2, (RADIUS + hole) / 2) : [0, 0];

  return (
    <ChartFrame
      testId="pie-chart"
      label={label}
      className={className}
      height={height}
      bare={bare}
      legend={
        showLegend
          ? data.map(({ name }, index) => ({ label: name, color: slices[index].color }))
          : undefined
      }
      columns={[messages.category, messages.value]}
      rows={data.map(({ name, value }) => [name, format(value)])}
    >
      <div className="[container-type:size] absolute inset-0 flex items-center justify-center">
        <div className="relative size-[100cqmin]">
          <svg
            viewBox="0 0 100 100"
            className="size-full transition duration-500 ease-out starting:scale-90 starting:opacity-0"
          >
            {slices.map(
              ({ size, from, to, color }, index) =>
                size > 0 && (
                  <path
                    key={index}
                    data-slice={data[index].name}
                    d={slicePath(from, to, hole)}
                    fill={color}
                    // A gap between the slices, which a slice on its own does not need.
                    stroke={size < total ? "hsl(var(--card))" : undefined}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    vectorEffect="non-scaling-stroke"
                    onMouseEnter={() => setActive(index)}
                    onMouseLeave={() => setActive(undefined)}
                  />
                )
            )}
          </svg>
          {donut && children && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              {children}
            </div>
          )}
          {shown && active !== undefined && (
            <div
              className="pointer-events-none absolute z-10 w-max max-w-full"
              // Moved by its own width as far as the slice is from the left, it never sticks out.
              style={{
                left: `${left}%`,
                transform: `translateX(-${left}%)`,
                [top < 50 ? "top" : "bottom"]: `calc(${top < 50 ? top : 100 - top}% + 8px)`,
              }}
            >
              <TooltipBox
                lines={[
                  {
                    label: data[active].name,
                    value: format(data[active].value),
                    color: shown.color,
                  },
                ]}
              />
            </div>
          )}
        </div>
      </div>
    </ChartFrame>
  );
}
