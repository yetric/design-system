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
  const [initial] = React.useState(defaultValue);
  const [own, setOwn] = React.useState(defaultValue);
  // An app may use undefined for "nothing chosen", so remember whether a value was ever given.
  const [isControlled, setIsControlled] = React.useState(value !== undefined);
  if (value !== undefined && !isControlled) setIsControlled(true);
  const change = (next: T) => {
    if (!isControlled) setOwn(next);
    onChange?.(next);
  };
  return [value !== undefined ? value : isControlled ? initial : own, change];
}
