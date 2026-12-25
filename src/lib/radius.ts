export const RADIUS = {
  NONE: "none",
  XS: "xs",
  SM: "sm",
  MD: "md",
  LG: "lg",
  XL: "xl",
  FULL: "full",
  /** Follows --radius-control: every button and field, so they always match. */
  CONTROL: "control",
  /** Follows --radius-card: cards, papers and dialogs. */
  CARD: "card",
} as const;

export type Radius = (typeof RADIUS)[keyof typeof RADIUS];

export const radiusClass: Record<Radius, string> = {
  none: "rounded-none",
  xs: "rounded-sm",
  sm: "rounded",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  full: "rounded-full",
  control: "rounded-control",
  card: "rounded-card",
};
