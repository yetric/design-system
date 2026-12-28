/**
 * The CSS property behind each layout prop, in cascade order: `px` overrides `p`, `pl` overrides `px`.
 * `scripts/layout-css.mjs` writes src/styles/layout.css from this list.
 */
export const STYLE_PROPERTIES = {
  p: "padding",
  px: "padding-inline",
  py: "padding-block",
  pt: "padding-top",
  pr: "padding-right",
  pb: "padding-bottom",
  pl: "padding-left",
  m: "margin",
  mx: "margin-inline",
  my: "margin-block",
  mt: "margin-top",
  mr: "margin-right",
  mb: "margin-bottom",
  ml: "margin-left",
  gap: "gap",
  gapX: "column-gap",
  gapY: "row-gap",
  width: "width",
  minWidth: "min-width",
  maxWidth: "max-width",
  height: "height",
  minHeight: "min-height",
  basis: "flex-basis",
  display: "display",
  direction: "flex-direction",
  align: "align-items",
  justify: "justify-content",
  cols: "grid-template-columns",
} as const;

export type StyleProperty = keyof typeof STYLE_PROPERTIES;

/** The props that can follow the width of a container, not of the screen. See Grid `follow`. */
export const CONTAINER_PROPERTIES = [
  "gap",
  "gapX",
  "gapY",
  "cols",
] as const satisfies StyleProperty[];
