"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

const toneClass = {
  primary: "bg-primary text-primary-foreground",
  neutral: "bg-muted text-foreground border-border border-b",
  info: "bg-info-soft text-info-soft-foreground",
  success: "bg-success-soft text-success-soft-foreground",
  warning: "bg-warning-soft text-warning-soft-foreground",
  destructive: "bg-destructive-soft text-destructive-soft-foreground",
} as const;

export interface BannerProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: keyof typeof toneClass;
  icon?: React.ReactNode;
  /** A link or button after the text. */
  action?: React.ReactNode;
  onDismiss?: () => void;
}

/** One line across the whole page, for news that concerns everyone. For one part of it, use Alert. */
const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  ({ variant = "primary", icon, action, onDismiss, className, children, ...props }, ref) => {
    const messages = useMessages();
    return (
      <div
        ref={ref}
        role="region"
        aria-label={messages.announcement}
        className={cn(
          "relative px-4 py-2.5 text-sm",
          onDismiss && "pr-12",
          toneClass[variant],
          className
        )}
        {...props}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 [&_a]:font-medium [&_a]:text-inherit [&_a]:underline [&_a]:underline-offset-4">
          <p className="flex items-center gap-2 text-pretty [&_svg]:size-4 [&_svg]:shrink-0">
            {icon && <span aria-hidden="true">{icon}</span>}
            <span>{children}</span>
          </p>
          {action}
        </div>
        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label={messages.dismiss}
            className="absolute top-1/2 right-2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md outline-current transition-colors hover:bg-current/10 focus-visible:outline-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        )}
      </div>
    );
  }
);
Banner.displayName = "Banner";

export { Banner };
