"use client";

import * as React from "react";

const byReader = ["wheel", "touchstart", "keydown", "pointerdown"];
const STORED = "yetric-places";
function storedPlaces() {
  try {
    return new Map<string, number>(JSON.parse(sessionStorage.getItem(STORED) ?? "[]"));
  } catch {
    return new Map<string, number>();
  }
}
const address = () => location.pathname + location.search;

/**
 * What a browser does when it opens a page, for apps where a router does it instead. Use it once, in
 * the component that shows the pages, with the path of the page:
 *
 * - A new page starts at the top. Back and forward go to where the reader was, also when the page is
 *   short until its data has come.
 * - Focus moves to the content of `AppShell`, unless the page gives it to a field.
 * - Screen readers say the title of the page, once the page has set `document.title`.
 *
 * Leave out what only changes a part of the page, such as filters in the address.
 */
export function usePageChange(page: string) {
  const shown = React.useRef(page);
  const change = React.useRef<(() => void) | null>(null);

  // A layout effect, so that `popstate` comes here before the router, which can show the page at once.
  React.useLayoutEffect(() => {
    const places = storedPlaces();
    const events = new AbortController();
    const { signal } = events;
    // The address that back or forward went to, until its page is shown.
    let returningTo: string | undefined;
    let clicked: Element | null = null;
    let restoring: AbortController | undefined;
    let isNewPage = false;
    let { title } = document;

    // The browser gives up when the page is too short. It still does this when the page is loaded again.
    const before = history.scrollRestoration;
    history.scrollRestoration = "manual";
    addEventListener(
      "pagehide",
      () => {
        history.scrollRestoration = before;
        try {
          sessionStorage.setItem(STORED, JSON.stringify([...places]));
        } catch {
          // The browser does not allow storage: the places are not kept.
        }
      },
      { signal }
    );
    addEventListener("pageshow", () => (history.scrollRestoration = "manual"), { signal });

    addEventListener("popstate", () => (returningTo = address()), { signal });
    // Going back can stay on the page, when only a filter in the address changed.
    for (const type of byReader) {
      addEventListener(type, () => (returningTo = undefined), { passive: true, signal });
    }
    addEventListener(
      "click",
      ({ target }) => {
        returningTo = undefined;
        // The scroll event can come after the click has changed the address.
        places.set(address(), scrollY);
        clicked = target instanceof Element ? target.closest("a, button") : null;
      },
      { capture: true, signal }
    );
    addEventListener(
      "scroll",
      () => {
        // While going back, the old page is gone but its place is not reached yet.
        if (returningTo === undefined && !restoring) places.set(address(), scrollY);
      },
      { passive: true, signal }
    );

    const announcer = document.createElement("div");
    announcer.className = "sr-only";
    announcer.setAttribute("aria-live", "polite");
    document.body.append(announcer);
    const titles = new MutationObserver(() => {
      // Other things in the head change too, such as the styles of the next page.
      if (document.title === title) return;
      title = document.title;
      if (isNewPage) announcer.textContent = title;
      isNewPage = false;
    });
    titles.observe(document.head, { childList: true, subtree: true, characterData: true });

    const goTo = (place: number) => {
      scrollTo({ top: place, behavior: "instant" });
      if (Math.abs(scrollY - place) < 2) return;
      // The page grows as it loads. Stop when it is long enough, or when the reader takes over.
      const stop = new AbortController();
      restoring = stop;
      const observer = new ResizeObserver(() => {
        scrollTo({ top: place, behavior: "instant" });
        if (Math.abs(scrollY - place) < 2) stop.abort();
      });
      stop.signal.addEventListener("abort", () => {
        observer.disconnect();
        if (restoring === stop) restoring = undefined;
      });
      observer.observe(document.querySelector("main") ?? document.body);
      for (const type of byReader) {
        addEventListener(type, () => stop.abort(), { passive: true, signal: stop.signal });
      }
    };

    change.current = () => {
      restoring?.abort();
      isNewPage = true;
      const main = document.querySelector<HTMLElement>("main[tabindex]");
      const focused = document.activeElement;
      // A field in the new page can have taken the focus. The link that was followed should not keep it.
      if (main && (!main.contains(focused) || focused === clicked))
        main.focus({ preventScroll: true });

      const isReturning = returningTo === address();
      returningTo = undefined;
      const target = !isReturning && document.getElementById(location.hash.slice(1));
      if (target) target.scrollIntoView({ behavior: "instant" });
      else goTo(isReturning ? (places.get(address()) ?? 0) : 0);
    };

    return () => {
      events.abort();
      restoring?.abort();
      titles.disconnect();
      announcer.remove();
      history.scrollRestoration = before;
      change.current = null;
    };
  }, []);

  React.useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    change.current?.();
  }, [page]);
}
