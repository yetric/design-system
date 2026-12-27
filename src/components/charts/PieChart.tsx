"use client";

import * as React from "react";
import { Cell, Pie, PieChart as RechartsPieChart, ResponsiveContainer, Tooltip } from "recharts";
import { useReducedMotion } from "../../hooks";
import { useMessages } from "../../lib/messages";
import { seriesColors } from "../../lib/series";
import { ChartFrame, TooltipBox, useFormat, type PieChartProps } from "./frame";

interface TooltipItem {
  name?: unknown;
  value?: unknown;
  color?: string;
  payload?: { fill?: string };
}

function ChartTooltip({
  active,
  label,
  payload,
  format,
  colors,
}: {
  active?: boolean;
  label?: React.ReactNode;
  payload?: readonly TooltipItem[];
  format: (value: unknown) => string;
  colors?: Record<string, string>;
}) {
  if (!active || !payload?.length) return null;
  return (
    <TooltipBox
      title={label}
      lines={payload.map((item) => ({
        label: String(item.name),
        value: format(item.value),
        color: colors?.[String(item.name)] ?? item.color ?? "currentColor",
      }))}
    />
  );
}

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
  const animate = !useReducedMotion();
  const colorOf = (index: number) => colors[index % colors.length];
  return (
    <ChartFrame
      testId="pie-chart"
      label={label}
      className={className}
      height={height}
      bare={bare}
      legend={
        showLegend
          ? data.map((entry, index) => ({ label: entry.name, color: colorOf(index) }))
          : undefined
      }
      columns={[messages.category, messages.value]}
      rows={data.map((entry) => [entry.name, format(entry.value)])}
    >
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart accessibilityLayer={false}>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={donut ? "68%" : 0}
            outerRadius="95%"
            startAngle={90}
            endAngle={-270}
            stroke="hsl(var(--card))"
            strokeWidth={2}
            rootTabIndex={-1}
            isAnimationActive={animate}
            animationDuration={500}
          >
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colorOf(index)} />
            ))}
          </Pie>
          {showTooltip && (
            <Tooltip
              isAnimationActive={false}
              content={(tooltip) => (
                <ChartTooltip
                  active={tooltip.active}
                  payload={tooltip.payload as unknown as TooltipItem[]}
                  format={format}
                  colors={Object.fromEntries(
                    data.map((entry, index) => [entry.name, colorOf(index)])
                  )}
                />
              )}
            />
          )}
        </RechartsPieChart>
      </ResponsiveContainer>
      {donut && children && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </ChartFrame>
  );
}
