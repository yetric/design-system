import * as React from "react";

interface FocusHandlers {
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
}

/** Moves focus to the content of `AppShell`, unless it is there already. Does nothing without one. */
export function focusMain(event: Event) {
  const main = document.querySelector<HTMLElement>("main[tabindex]");
  if (!main) return;
  event.preventDefault();
  if (!main.contains(document.activeElement)) main.focus({ preventScroll: true });
}

/**
 * Gives focus back to whatever had it before a dialog opened. Radix only does that for its own
 * trigger, so a dialog opened from state would leave keyboard users at the top of the page. When that
 * element is gone, such as a row that was deleted in the dialog, the content of the page gets focus.
 */
export function useReturnFocus({ onOpenAutoFocus, onCloseAutoFocus }: FocusHandlers) {
  const before = React.useRef<Element | null>(null);
  return {
    onOpenAutoFocus(event: Event) {
      before.current = document.activeElement;
      onOpenAutoFocus?.(event);
    },
    onCloseAutoFocus(event: Event) {
      onCloseAutoFocus?.(event);
      const element = before.current;
      if (event.defaultPrevented || !(element instanceof HTMLElement)) return;
      if (element === document.body) return;
      if (!element.isConnected) return focusMain(event);
      event.preventDefault();
      element.focus({ preventScroll: true });
    },
  };
}
