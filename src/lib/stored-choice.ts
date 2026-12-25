/** A choice kept in localStorage, shared by every component and tab that reads it. */

/** Holds the choices when the browser blocks storage. */
const memory = new Map<string, string>();
const listeners = new Set<() => void>();

export function readChoice(key: string): string | undefined {
  try {
    return window.localStorage.getItem(key) ?? undefined;
  } catch {
    return memory.get(key);
  }
}

export function writeChoice(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    memory.set(key, value);
  }
  listeners.forEach((listener) => listener());
}

export function subscribeToChoices(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}
