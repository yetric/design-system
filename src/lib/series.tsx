/** Colors for things that are told apart by color, in the order they are used. They work on any brand. */
export const seriesColors = [1, 2, 3, 4, 5, 6].map((slot) => `var(--chart-${slot})`);

/** The color is in the square. Colored text can be too weak to read. */
export function Swatch({ color }: { color: string }) {
  return (
    <span
      aria-hidden="true"
      className="size-2.5 shrink-0 rounded-xs forced-color-adjust-none"
      style={{ backgroundColor: color }}
    />
  );
}
