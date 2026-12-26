import * as React from "react";

/** True while an input method (Japanese, Chinese, Korean) is still building a word. Safari only sets 229. */
export const isComposing = (event: React.KeyboardEvent): boolean =>
  event.nativeEvent.isComposing || event.keyCode === 229;

/** Enter that should send: not Shift+Enter, and not the Enter that finishes a word. */
export const isSubmitEnter = (event: React.KeyboardEvent): boolean =>
  event.key === "Enter" && !event.shiftKey && !isComposing(event);

/**
 * Escape closes an open list, and only the list. Radix dialogs listen on `document` before the
 * events of React run, so this listens on `window`, which is even earlier. `preventDefault` is how
 * a dialog is told to stay open.
 */
export function useCloseOnEscape(open: boolean, close: () => void) {
  const latest = React.useRef(close);
  React.useEffect(() => {
    latest.current = close;
  });
  React.useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.isComposing || event.keyCode === 229) return;
      event.preventDefault();
      latest.current();
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [open]);
}
