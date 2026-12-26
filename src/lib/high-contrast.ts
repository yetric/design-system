// In high contrast mode (forced colors) the browser removes our backgrounds, so what has focus or is
// chosen needs the colors of the system. Without `forced-color-adjust: none` the browser also paints
// a box behind the text, in the same color as the text. `**` is for icons and second lines.

/** For what is always highlighted while it has the class. */
export const highlight =
  "forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none forced-colors:**:text-[HighlightText]";

/** For an item in a menu or a list that has focus. */
export const highlightOnFocus =
  "forced-colors:focus:bg-[Highlight] forced-colors:focus:text-[HighlightText] forced-colors:focus:forced-color-adjust-none forced-colors:focus:**:text-[HighlightText]";
