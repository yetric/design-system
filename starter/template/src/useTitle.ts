import { useEffect } from "react";
import { brand } from "./brand";

let pathname = location.pathname;

/**
 * Sets the title of the browser tab. On a new page it also moves focus to the heading, so screen
 * readers say where you are, and Tab continues from there.
 */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${brand.name}` : brand.name;
    if (location.pathname === pathname) return;
    pathname = location.pathname;
    const heading = document.querySelector<HTMLElement>("main h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.style.outline = "none";
    heading.focus({ preventScroll: true });
  }, [title]);
}
