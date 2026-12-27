"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

export interface PageProgressProps {
  /** Whether the page, or the next one, is loading. */
  isLoading: boolean;
  /** Said by screen readers when it takes long. Defaults to "Loading" in the language of the app. */
  label?: string;
  className?: string;
}

/**
 * A thin bar at the top of the screen while a page loads. Quick answers show nothing. Keep it on the
 * page all the time, and change `isLoading`.
 */
const PageProgress = React.forwardRef<HTMLDivElement, PageProgressProps>(
  ({ isLoading, label, className }, ref) => {
    const messages = useMessages();
    const [stage, setStage] = React.useState<"quick" | "slow" | "long">("quick");

    React.useEffect(() => {
      if (!isLoading) return;
      const timers = [setTimeout(setStage, 200, "slow"), setTimeout(setStage, 2000, "long")];
      return () => {
        timers.forEach(clearTimeout);
        setStage("quick");
      };
    }, [isLoading]);

    return (
      <div
        ref={ref}
        className={cn("pointer-events-none fixed inset-x-0 top-0 z-[var(--z-toast)]", className)}
      >
        {isLoading && stage !== "quick" && (
          // The light line behind it is what shows the bar on a header in the same color.
          <div
            aria-hidden="true"
            data-page-progress=""
            className="bg-background h-[3px] overflow-hidden"
          >
            <div className="bg-primary animate-indeterminate h-full w-1/2 motion-reduce:w-full motion-reduce:animate-none forced-colors:bg-[Highlight]" />
          </div>
        )}
        <span aria-live="polite" className="sr-only">
          {isLoading && stage === "long" && (label ?? messages.loading)}
        </span>
      </div>
    );
  }
);
PageProgress.displayName = "PageProgress";

export { PageProgress };
