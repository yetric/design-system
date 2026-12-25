import * as React from "react";
import { cn } from "../../lib/cn";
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
  /** Color of the value. Say what it means in `note` too, since color alone is not enough. */
  tone?: keyof typeof toneClass;
  /** Something beside the number, such as an icon or a small chart. */
  aside?: React.ReactNode;
  isLoading?: boolean;
}

/** One number with a label. Put several in a Grid. */
const StatCard = React.forwardRef<HTMLElement, StatCardProps>(
  ({ label, value, note, tone = "default", aside, isLoading, className, ...props }, ref) => (
    <Paper
      ref={ref}
      className={cn("flex items-start justify-between gap-4", className)}
      aria-busy={isLoading || undefined}
      {...props}
    >
      <dl className="min-w-0">
        <dt className="text-muted-foreground text-sm">{label}</dt>
        <dd className={cn("text-2xl font-semibold tabular-nums", toneClass[tone])}>
          {isLoading ? <Skeleton className="my-1 h-6 w-20" /> : value}
        </dd>
        {note && <dd className="text-muted-foreground text-sm">{note}</dd>}
      </dl>
      {aside}
    </Paper>
  )
);
StatCard.displayName = "StatCard";

export { StatCard };
