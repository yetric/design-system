/** Numbers for an axis at round and equal steps, that cover everything from `min` to `max`. */
export function niceTicks(min: number, max: number, steps = 4, isWhole = false): number[] {
  const top = max > min ? max : min + 1;
  const raw = (top - min) / steps;
  const size = 10 ** Math.floor(Math.log10(raw));
  // 2.5 only where it gives no more decimals than its neighbors: 25 or 0.25, but not 2.5.
  const nice = [1, 2, 2.5, 5, 10].filter((n) => n !== 2.5 || size !== 1);
  const step = nice.find((n) => n * size >= raw * 0.999)! * size;
  const fair = isWhole ? Math.max(1, step) : step;
  const first = Math.floor(min / fair + 1e-9);
  const last = Math.max(first + 1, Math.ceil(top / fair - 1e-9));
  return Array.from({ length: last - first + 1 }, (_, index) =>
    Number(((first + index) * fair).toPrecision(12))
  );
}
