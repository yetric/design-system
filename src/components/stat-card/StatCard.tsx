"use client";

import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { cn } from "../../lib/cn";
import { useLocale, useMessages } from "../../lib/messages";
import { softClass } from "../../lib/variant";
import { Paper, type PaperProps } from "../paper/Paper";
import { Skeleton } from "../skeleton/Skeleton";

const toneClass = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  destructive: "text-destructive",
} as const;

export interface StatCardProps extends Omit<PaperProps, "children"> {
  label: string;
  /** The number, already formatted. */
  value: React.ReactNode;
  /** A line below, such as "12 more than yesterday". */
  note?: React.ReactNode;
  /** Change in percent since last time, such as 12.5 or -3. */
  change?: number;
  /** Whether a higher number is good news. It decides the color of `change`. Defaults to "up". */
  goodDirection?: "up" | "down" | "none";
  /** Color of the value. Say what it means in `note` too, since color alone is not enough. */
  tone?: keyof typeof toneClass;
  /** Something beside the number, such as an icon or a small chart. */
  aside?: React.ReactNode;
  isLoading?: boolean;
}

function Change({
  value,
  goodDirection,
}: {
  value: number;
  goodDirection: "up" | "down" | "none";
}) {
  const messages = useMessages();
  const locale = useLocale();
  const size = `${Math.abs(value).toLocaleString(locale, { maximumFractionDigits: 1 })} %`;
  const isGood = value > 0 === (goodDirection === "up");
  const Icon = value < 0 ? TrendingDown : TrendingUp;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium tabular-nums",
        value === 0 || goodDirection === "none"
          ? "bg-muted text-foreground"
          : softClass[isGood ? "success" : "destructive"]
      )}
    >
      {value !== 0 && <Icon className="size-3" aria-hidden="true" />}
      {value === 0 ? (
        size
      ) : (
        <>
          <span className="sr-only">
            {value < 0 ? messages.decreasedBy(size) : messages.increasedBy(size)}
          </span>
          <span aria-hidden="true">{size}</span>
        </>
      )}
    </span>
  );
}

/** One number with a label. Put several in a Grid. */
const StatCard = React.forwardRef<HTMLElement, StatCardProps>(
  (
    {
      label,
      value,
      note,
      tone = "default",
      change,
      goodDirection = "up",
      aside,
      isLoading,
      className,
      ...props
    },
    ref
  ) => (
    <Paper
      ref={ref}
      className={cn("flex items-start justify-between gap-4", className)}
      aria-busy={isLoading || undefined}
      {...props}
    >
      <dl className="min-w-0">
        <dt className="text-muted-foreground text-sm">{label}</dt>
        <dd className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          {isLoading ? (
            <Skeleton className="my-1 h-6 w-20" />
          ) : (
            <>
              <span
                className={cn(
                  "text-2xl font-semibold tracking-tight tabular-nums",
                  toneClass[tone]
                )}
              >
                {value}
              </span>
              {change !== undefined && <Change value={change} goodDirection={goodDirection} />}
            </>
          )}
        </dd>
        {note && <dd className="text-muted-foreground mt-1 text-sm">{note}</dd>}
      </dl>
      {aside}
    </Paper>
  )
);
StatCard.displayName = "StatCard";

export { StatCard };
