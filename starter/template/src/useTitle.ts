import { useEffect } from "react";
import { brand } from "./brand";

/** Sets the title of the browser tab, which screen readers also say on a new page. */
export function useTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${brand.name}` : brand.name;
  }, [title]);
}
