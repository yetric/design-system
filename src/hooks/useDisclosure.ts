"use client";

import * as React from "react";

/** Open and closed state for a dialog, drawer or panel. */
export function useDisclosure(initial = false) {
  const [isOpen, setOpen] = React.useState(initial);
  const open = React.useCallback(() => setOpen(true), []);
  const close = React.useCallback(() => setOpen(false), []);
  const toggle = React.useCallback(() => setOpen((value) => !value), []);
  return { isOpen, open, close, toggle, setOpen };
}
