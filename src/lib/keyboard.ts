import type * as React from "react";

/** True while an input method (Japanese, Chinese, Korean) is still building a word. Safari only sets 229. */
export const isComposing = (event: React.KeyboardEvent): boolean =>
  event.nativeEvent.isComposing || event.keyCode === 229;

/** Enter that should send: not Shift+Enter, and not the Enter that finishes a word. */
export const isSubmitEnter = (event: React.KeyboardEvent): boolean =>
  event.key === "Enter" && !event.shiftKey && !isComposing(event);
