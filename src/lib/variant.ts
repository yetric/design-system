export const VARIANT = {
  PRIMARY: "primary",
  SECONDARY: "secondary",
  GHOST: "ghost",
  OUTLINE: "outline",
  DESTRUCTIVE: "destructive",
  WARNING: "warning",
  SUCCESS: "success",
  INFO: "info",
} as const;

export type Variant = (typeof VARIANT)[keyof typeof VARIANT];

/** `solid` stands out. `soft` is a tint of the same color, for calmer or repeated use. */
export type Appearance = "solid" | "soft";

/** Text and tint for each colored variant. Every pair reaches 4.5:1 in light and dark mode. */
export const softClass = {
  primary: "bg-primary-soft text-primary-soft-foreground",
  destructive: "bg-destructive-soft text-destructive-soft-foreground",
  warning: "bg-warning-soft text-warning-soft-foreground",
  success: "bg-success-soft text-success-soft-foreground",
  info: "bg-info-soft text-info-soft-foreground",
} as const;
