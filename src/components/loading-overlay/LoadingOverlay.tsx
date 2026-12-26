"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { Loader } from "../loader/Loader";

export interface LoadingOverlayProps extends React.HTMLAttributes<HTMLDivElement> {
  isLoading: boolean;
  /** What is happening, such as "Saving". Defaults to "Loading". */
  label?: string;
}

/**
 * Keeps old content in place, faded and out of reach, while new content loads. Waits a moment
 * before showing, so quick answers do not flash.
 */
const LoadingOverlay = React.forwardRef<HTMLDivElement, LoadingOverlayProps>(
  ({ isLoading, label, className, children, ...props }, ref) => {
    const messages = useMessages();
    const contentRef = React.useRef<HTMLDivElement>(null);
    // Set by hand, since React 18 does not know `inert` and leaves it out.
    React.useEffect(() => {
      contentRef.current?.toggleAttribute("inert", isLoading);
    }, [isLoading]);
    const text = label ?? messages.loading;
    return (
      <div
        ref={ref}
        aria-busy={isLoading || undefined}
        className={cn("relative", className)}
        {...props}
      >
        <div
          ref={contentRef}
          className={cn(
            "duration-slow transition-opacity",
            isLoading && "pointer-events-none opacity-50 delay-200"
          )}
        >
          {children}
        </div>
        {isLoading && (
          <div className="animate-in fade-in-0 fill-mode-both absolute inset-0 z-1 flex items-center justify-center delay-200">
            <span className="bg-card border-border flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm shadow-md">
              <Loader size="sm" variant="primary" label={text} />
              <span aria-hidden="true">{text}</span>
            </span>
          </div>
        )}
      </div>
    );
  }
);
LoadingOverlay.displayName = "LoadingOverlay";

export { LoadingOverlay };
