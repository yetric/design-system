export interface Sale {
  /** Year, month and day, such as 2026-12-21. */
  date: string;
  category: (typeof CATEGORIES)[number];
  orders: number;
  total: number;
}

export const CATEGORIES = ["Kläder", "Skor", "Tillbehör"] as const;

/** The day this many days from the given day. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export const toKey = (date: Date) => date.toLocaleDateString("sv-SE");

/** Whole days from one day to another, also when the clocks change in between. */
export const daysBetween = (from: Date, to: Date) =>
  Math.round((addDays(to, 0).getTime() - addDays(from, 0).getTime()) / 86_400_000);

/** Example data for the last year, the same every time. Replace it with a call to your API. */
export const sales: Sale[] = Array.from({ length: 365 }, (_, index) => {
  const date = addDays(new Date(), index - 364);
  const weekend = date.getDay() === 0 || date.getDay() === 6;
  return CATEGORIES.map((category, number) => {
    // Grows slowly over the year, with calmer weekends and some variation.
    const variation = 1 + 0.35 * Math.sin(index * 1.7 + number * 2.1) * Math.cos(index * 0.6);
    const orders = Math.round(
      (9 - number * 2) * (0.7 + index / 900) * variation * (weekend ? 0.5 : 1)
    );
    return { date: toKey(date), category, orders, total: orders * (420 + number * 140) };
  });
}).flat();
