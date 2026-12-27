export type Point = readonly [x: number, y: number];

/**
 * A smooth line through every point, that never goes above or below the points around it: a curve
 * should not show a higher number than there is. (Monotone cubic interpolation, Steffen 1990.)
 * Leaves out the first `M x y`, so that a line can go on from another one.
 */
export function curve(points: Point[]): string {
  const steps = points.slice(1).map(([x, y], i) => {
    const width = x - points[i][0];
    return { width, slope: (y - points[i][1]) / width };
  });
  if (steps.length < 2)
    return points
      .slice(1)
      .map(([x, y]) => `L${x} ${y}`)
      .join("");
  const inner = steps.slice(1).map((after, i) => {
    const before = steps[i];
    const mean =
      (before.slope * after.width + after.slope * before.width) / (before.width + after.width);
    return (
      (Math.sign(before.slope) + Math.sign(after.slope)) *
      Math.min(Math.abs(before.slope), Math.abs(after.slope), Math.abs(mean) / 2)
    );
  });
  const last = steps.length - 1;
  const slopes = [
    (3 * steps[0].slope - inner[0]) / 2,
    ...inner,
    (3 * steps[last].slope - inner[last - 1]) / 2,
  ];
  return steps
    .map(({ width }, i) => {
      const [[x0, y0], [x1, y1]] = [points[i], points[i + 1]];
      const third = width / 3;
      const numbers = [x0 + third, y0 + slopes[i] * third, x1 - third, y1 - slopes[i + 1] * third];
      return `C${[...numbers, x1, y1].map((n) => Number(n.toFixed(3))).join(" ")}`;
    })
    .join("");
}
