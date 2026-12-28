/** A day as a `Date`, or as text such as "2027-03-01". */
export type DateInput = Date | string;

const pad = (value: number, length = 2) => String(value).padStart(length, "0");

/**
 * The day as "2027-03-01", as the user sees it. Text like this has no time and no time zone, so it
 * is the same day on the server and for everyone who reads it. `toISOString()` is not: it gives
 * the day in UTC, which is the day before for someone east of Greenwich at midnight.
 */
export const toPlainDate = (date: Date): string =>
  `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * The start of that day for the user. A `Date` is returned as it is. From text with a time, such
 * as "2027-03-01T23:00:00Z", only the day as written is used.
 */
export function toDate(value: DateInput | null | undefined): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  if (!match) return undefined;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  // Not `new Date(year, …)`, which reads the year 27 as 1927.
  const date = new Date(2000, 0, 1);
  date.setFullYear(year, month - 1, day);
  // "2027-02-31" and "2027-13-01" would become other days.
  const same =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return same ? date : undefined;
}

/**
 * Writes a day made by `toDate`. A time zone in the options is left out: the day is the start of
 * the day for the user, so another zone could write the day before. Anything but options, such as
 * a pattern from date-fns, gives `fallback`.
 */
export function dayFormatter(
  language: string,
  format: unknown,
  fallback: Intl.DateTimeFormatOptions
) {
  const options = typeof format === "object" && format !== null ? format : fallback;
  return new Intl.DateTimeFormat(language, { ...options, timeZone: undefined });
}
