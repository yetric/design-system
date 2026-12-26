"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useLocale } from "../../lib/messages";

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31_536_000],
  ["month", 2_592_000],
  ["week", 604_800],
  ["day", 86_400],
  ["hour", 3_600],
  ["minute", 60],
];

function relative(date: Date, now: number, locale: string, onlyDay: boolean) {
  const seconds = (date.getTime() - now) / 1000;
  const format = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  for (const [unit, size] of UNITS) {
    if (Math.abs(seconds) >= size) return format.format(Math.trunc(seconds / size), unit);
  }
  return format.format(0, onlyDay ? "day" : "second");
}

/** "2026-12-21" is a day, not a moment. It is the same day wherever the reader is. */
const isDay = (value: unknown) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);

/** Midnight UTC of the day it is where the reader is, to count days from. */
function today(now: number, timeZone?: string) {
  const parts = new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    timeZone,
  }).formatToParts(now);
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(get("year"), get("month") - 1, get("day"));
}

/** One clock for all of them, however many times a page shows. */
const listeners = new Set<() => void>();
let clock: ReturnType<typeof setInterval> | undefined;
let now = 0;
const subscribe = (listener: () => void) => {
  if (listeners.size === 0) {
    clock = setInterval(() => {
      now = Date.now();
      listeners.forEach((notify) => notify());
    }, 30_000);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) clearInterval(clock);
  };
};
const readClock = () => {
  if (listeners.size === 0) now = Date.now();
  return now;
};

export interface TimeProps extends Omit<React.TimeHTMLAttributes<HTMLTimeElement>, "dateTime"> {
  /** A string without a time, such as "2026-12-21", is that day in every time zone. */
  value: Date | string | number;
  /**
   * "relative" is "5 minutes ago", and keeps itself up to date. The others are the lengths of
   * `Intl.DateTimeFormat`. Defaults to "medium".
   */
  format?: "relative" | "short" | "medium" | "long";
  /** Adds the time of day. Not used with "relative". */
  withTime?: boolean;
  /** Such as "Europe/Stockholm". Set it when the page is also rendered on a server. */
  timeZone?: string;
}

/** A date in the language of the app. Pointing at a relative one shows the exact time. */
const Time = React.forwardRef<HTMLTimeElement, TimeProps>(
  ({ value, format = "medium", withTime = false, timeZone, className, ...props }, ref) => {
    const locale = useLocale();
    const date = new Date(value);
    const onlyDay = isDay(value);
    const isRelative = format === "relative";
    // 0 on the server, where the time of the visitor is unknown: the date is shown until then.
    const current = React.useSyncExternalStore(subscribe, readClock, () => 0);
    if (Number.isNaN(date.getTime())) return null;

    const exact = (dateStyle: "short" | "medium" | "long", time: boolean) =>
      new Intl.DateTimeFormat(locale, {
        dateStyle,
        timeStyle: time && !onlyDay ? "short" : undefined,
        timeZone: onlyDay ? "UTC" : timeZone,
      }).format(date);
    return (
      <time
        ref={ref}
        dateTime={onlyDay ? String(value) : date.toISOString()}
        title={isRelative ? exact("long", true) : undefined}
        className={cn("tabular-nums", className)}
        {...props}
      >
        {!isRelative
          ? exact(format, withTime)
          : current
            ? relative(date, onlyDay ? today(current, timeZone) : current, locale, onlyDay)
            : exact("medium", false)}
      </time>
    );
  }
);
Time.displayName = "Time";

export interface FormattedNumberProps
  extends React.HTMLAttributes<HTMLSpanElement>, Omit<Intl.NumberFormatOptions, "style"> {
  value: number;
  /** Such as "SEK". Shows an amount of money. */
  currency?: string;
  /** Shows 0.12 as 12 %. */
  percent?: boolean;
  /** Shows 12 900 as 13 k. */
  compact?: boolean;
}

/** A number in the language of the app, such as 12 900 in Swedish. The digits line up in tables. */
const FormattedNumber = React.forwardRef<HTMLSpanElement, FormattedNumberProps>(
  (
    {
      value,
      currency,
      percent,
      compact,
      minimumFractionDigits,
      maximumFractionDigits,
      unit,
      signDisplay,
      className,
      ...props
    },
    ref
  ) => {
    const locale = useLocale();
    const usual = compact ? 1 : currency && Number.isInteger(value) ? 0 : 2;
    const text = new Intl.NumberFormat(locale, {
      style: currency ? "currency" : percent ? "percent" : unit ? "unit" : "decimal",
      currency,
      unit,
      signDisplay,
      minimumFractionDigits,
      maximumFractionDigits: maximumFractionDigits ?? Math.max(usual, minimumFractionDigits ?? 0),
      notation: compact ? "compact" : "standard",
    }).format(value);
    return (
      <span ref={ref} className={cn("tabular-nums", className)} {...props}>
        {text}
      </span>
    );
  }
);
FormattedNumber.displayName = "FormattedNumber";

export { Time, FormattedNumber };
