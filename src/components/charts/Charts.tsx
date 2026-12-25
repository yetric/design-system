"use client";

import type { ReactNode } from "react";
import { cn } from "../../lib/cn";
import { useLocale } from "../../lib/messages";
import {
  Area,
  AreaChart as RechartsAreaChart,
  Bar,
  BarChart as RechartsBarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart as RechartsLineChart,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface ChartData {
  [key: string]: string | number;
}

export interface BaseChartProps {
  data: ChartData[];
  dataKey: string;
  xKey?: string;
  height?: number;
  color?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
  showLegend?: boolean;
  className?: string;
  /** What the chart shows, for screen readers. */
  label?: string;
}

export interface PieChartProps {
  data: { name: string; value: number }[];
  height?: number;
  colors?: string[];
  showTooltip?: boolean;
  showLegend?: boolean;
  className?: string;
  /** What the chart shows, for screen readers. */
  label?: string;
}

/** Differ from each other in every look: a brand is often close to the success or warning color. */
const defaultChartColors = [
  "hsl(var(--primary))",
  "hsl(var(--info))",
  "hsl(var(--muted-foreground))",
  "hsl(var(--warning))",
] as const;
const axisColor = "hsl(var(--muted-foreground))";
const gridColor = "hsl(var(--border))";
const tooltipStyle = {
  border: "1px solid hsl(var(--border))",
  borderRadius: "var(--radius)",
  backgroundColor: "hsl(var(--popover))",
  color: "hsl(var(--popover-foreground))",
};

/** Numbers the way they are written in the language of the app, such as 12 900. */
function useFormatNumber() {
  const locale = useLocale();
  return (value: unknown) =>
    typeof value === "number" ? value.toLocaleString(locale) : String(value);
}

/** The color is in the square beside it. Colored text can be too weak to read. */
const legendText = (name: unknown) => (
  <span className="text-foreground text-sm">{String(name)}</span>
);

function ChartContainer({
  children,
  className,
  height,
  label,
  testId,
}: {
  children: ReactNode;
  className?: string;
  height: number;
  label?: string;
  testId: string;
}) {
  return (
    <div
      data-testid={testId}
      role={label ? "figure" : undefined}
      aria-label={label}
      className={cn(
        "border-border bg-card text-card-foreground w-full rounded-lg border p-4",
        className
      )}
      style={{ height }}
    >
      {children}
    </div>
  );
}

export function LineChart({
  data,
  dataKey,
  xKey = "name",
  height = 300,
  color = defaultChartColors[0],
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  className,
  label,
}: BaseChartProps) {
  const formatNumber = useFormatNumber();
  return (
    <ChartContainer label={label} className={className} height={height} testId="line-chart">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsLineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          {showGrid && <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />}
          <XAxis
            dataKey={xKey}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width="auto"
            tickFormatter={formatNumber}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          {showTooltip && <Tooltip contentStyle={tooltipStyle} formatter={formatNumber} />}
          {showLegend && <Legend formatter={legendText} />}
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 4 }} />
        </RechartsLineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export function BarChart({
  data,
  dataKey,
  xKey = "name",
  height = 300,
  color = defaultChartColors[0],
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  className,
  label,
}: BaseChartProps) {
  const formatNumber = useFormatNumber();
  return (
    <ChartContainer label={label} className={className} height={height} testId="bar-chart">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsBarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          {showGrid && <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />}
          <XAxis
            dataKey={xKey}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width="auto"
            tickFormatter={formatNumber}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          {showTooltip && <Tooltip contentStyle={tooltipStyle} formatter={formatNumber} />}
          {showLegend && <Legend formatter={legendText} />}
          <Bar dataKey={dataKey} fill={color} radius={[8, 8, 0, 0]} />
        </RechartsBarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export function AreaChart({
  data,
  dataKey,
  xKey = "name",
  height = 300,
  color = defaultChartColors[0],
  showGrid = true,
  showTooltip = true,
  showLegend = false,
  className,
  label,
}: BaseChartProps) {
  const formatNumber = useFormatNumber();
  return (
    <ChartContainer label={label} className={className} height={height} testId="area-chart">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsAreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          {showGrid && <CartesianGrid stroke={gridColor} strokeDasharray="3 3" />}
          <XAxis
            dataKey={xKey}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            width="auto"
            tickFormatter={formatNumber}
            tick={{ fill: axisColor, fontSize: 12 }}
            axisLine={false}
            tickLine={false}
          />
          {showTooltip && <Tooltip contentStyle={tooltipStyle} formatter={formatNumber} />}
          {showLegend && <Legend formatter={legendText} />}
          <Area
            type="monotone"
            dataKey={dataKey}
            stroke={color}
            fill={color}
            fillOpacity={0.2}
            strokeWidth={2}
          />
        </RechartsAreaChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export function PieChart({
  data,
  height = 300,
  colors = [...defaultChartColors],
  showTooltip = true,
  showLegend = false,
  className,
  label,
}: PieChartProps) {
  const formatNumber = useFormatNumber();
  return (
    <ChartContainer label={label} className={className} height={height} testId="pie-chart">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPieChart>
          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius="80%">
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          {showTooltip && <Tooltip contentStyle={tooltipStyle} formatter={formatNumber} />}
          {showLegend && <Legend formatter={legendText} />}
        </RechartsPieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
