import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Teach tailwind-merge the custom radius names, so a className such as "rounded-none" still wins.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["control", "card"] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
