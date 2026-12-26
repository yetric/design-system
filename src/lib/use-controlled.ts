import * as React from "react";

/**
 * Lets a component work both ways: the app can hold the value (`value` and `onChange`), or leave it
 * to the component (`defaultValue`).
 */
export function useControlled<T>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (value: T) => void
): [T, (value: T) => void] {
  const [own, setOwn] = React.useState(defaultValue);
  const change = (next: T) => {
    if (value === undefined) setOwn(next);
    onChange?.(next);
  };
  return [value === undefined ? own : value, change];
}
