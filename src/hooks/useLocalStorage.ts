"use client";

import * as React from "react";

const CHANGE = "yetric-ui-storage";

/** Used when the browser blocks storage, so the value still lasts until the page closes. */
const memory = new Map<string, string>();

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return memory.get(key) ?? null;
  }
}

/**
 * State kept in the browser and shared between tabs. The server and the first render use `initial`,
 * and so does stored text that is not valid JSON.
 */
export function useLocalStorage<T>(key: string, initial: T) {
  const raw = React.useSyncExternalStore(
    React.useCallback((listener: () => void) => {
      window.addEventListener("storage", listener);
      window.addEventListener(CHANGE, listener);
      return () => {
        window.removeEventListener("storage", listener);
        window.removeEventListener(CHANGE, listener);
      };
    }, []),
    () => read(key),
    () => null
  );

  const initialRef = React.useRef(initial);
  const parse = React.useCallback((text: string | null): T => {
    if (text === null) return initialRef.current;
    try {
      return JSON.parse(text) as T;
    } catch {
      return initialRef.current;
    }
  }, []);
  // eslint-disable-next-line react-hooks/refs -- the ref only holds the first `initial`
  const value = React.useMemo(() => parse(raw), [parse, raw]);

  const setValue = React.useCallback(
    (next: T | ((previous: T) => T)) => {
      const resolved =
        typeof next === "function" ? (next as (previous: T) => T)(parse(read(key))) : next;
      const text = JSON.stringify(resolved);
      try {
        window.localStorage.setItem(key, text);
      } catch {
        memory.set(key, text);
      }
      window.dispatchEvent(new Event(CHANGE));
    },
    [key, parse]
  );

  return [value, setValue] as const;
}
