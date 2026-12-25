"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

export interface SkipLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Where to go. Defaults to "#main". */
  href?: string;
}

/** Lets keyboard users jump past the menu. Put it first on the page. AppShell already has one. */
const SkipLink = React.forwardRef<HTMLAnchorElement, SkipLinkProps>(
  ({ href = "#main", className, children, ...props }, ref) => {
    const messages = useMessages();
    return (
      <a
        ref={ref}
        href={href}
        className={cn(
          "bg-primary text-primary-foreground rounded-control z-[var(--z-toast)] px-4 py-2 text-sm font-medium",
          "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:px-4 focus:py-2",
          className
        )}
        {...props}
      >
        {children ?? messages.skipToContent}
      </a>
    );
  }
);
SkipLink.displayName = "SkipLink";

export { SkipLink };
