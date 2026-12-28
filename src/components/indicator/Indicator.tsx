"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";

export type IndicatorPosition = "top-right" | "top-left" | "bottom-right" | "bottom-left";
export type IndicatorColor = "default" | "primary" | "success" | "warning" | "destructive" | "info";

const dotSizeClass: Record<Size, string> = {
  xs: "size-1.5",
  sm: "size-2",
  md: "size-2.5",
  lg: "size-3.5",
  xl: "size-4",
};

/** Grows sideways, so "99+" fits. Never smaller text than 12 px. */
const countSizeClass: Record<Size, string> = {
  xs: "h-4 min-w-4 px-1 text-xs",
  sm: "h-4 min-w-4 px-1 text-xs",
  md: "h-4.5 min-w-4.5 px-1 text-xs",
  lg: "h-5 min-w-5 px-1.5 text-xs",
  xl: "h-6 min-w-6 px-1.5 text-sm",
};

const indicatorPositionClass: Record<IndicatorPosition, string> = {
  "top-right": "-top-1 -right-1",
  "top-left": "-top-1 -left-1",
  "bottom-right": "-bottom-1 -right-1",
  "bottom-left": "-bottom-1 -left-1",
};

const indicatorColorClass: Record<IndicatorColor, string> = {
  default: "bg-foreground text-background",
  primary: "bg-primary text-primary-foreground",
  success: "bg-success text-success-foreground",
  warning: "bg-warning text-warning-foreground",
  destructive: "bg-destructive text-destructive-foreground",
  info: "bg-info text-info-foreground",
};

export interface IndicatorProps {
  children: React.ReactNode;
  /** Numeric count to show — hidden when 0 and showZero is false */
  count?: number;
  /** Show count even when 0 */
  showZero?: boolean;
  /** Number at which to show "99+" */
  overflowCount?: number;
  /** Dot-only mode (no number) */
  dot?: boolean;
  color?: IndicatorColor;
  size?: Size;
  position?: IndicatorPosition;
  /** What the mark means, such as "3 unread messages". Defaults to "3 notifications". */
  label?: string;
  className?: string;
  indicatorClassName?: string;
}

/** A count or a dot on the corner of something, such as unread messages on an icon. */
function Indicator({
  children,
  count,
  showZero = false,
  overflowCount = 99,
  dot = false,
  color = "destructive",
  size = "md",
  position = "top-right",
  label,
  className,
  indicatorClassName,
}: IndicatorProps) {
  const messages = useMessages();
  const hasCount = count !== undefined;
  const visible = dot || (hasCount && (count > 0 || showZero));
  if (!visible && !dot) {
    return <>{children}</>;
  }

  const displayCount =
    !dot && hasCount ? (count > overflowCount ? `${overflowCount}+` : String(count)) : undefined;

  const name = label ?? (displayCount ? messages.notifications(displayCount) : undefined);

  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      {children}
      <span
        className={cn(
          "ring-background absolute flex items-center justify-center rounded-full leading-none font-medium tabular-nums ring-2",
          displayCount ? countSizeClass[size] : dotSizeClass[size],
          indicatorColorClass[color],
          indicatorPositionClass[position],
          indicatorClassName
        )}
      >
        {displayCount && <span aria-hidden="true">{displayCount}</span>}
        {name && <span className="sr-only">{name}</span>}
      </span>
    </span>
  );
}

export { Indicator };
