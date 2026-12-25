/**
 * Minimum widths in pixels for responsive props. They are fixed: media queries cannot read theme
 * settings, and one set keeps every Yetric app alike.
 */
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

export type BreakpointKey = keyof typeof BREAKPOINTS;

/** One value, or a value per breakpoint. `base` applies from the smallest screen up. */
export type Responsive<T> = T | ({ base?: T } & { [K in BreakpointKey]?: T });
