"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { softClass, type Appearance } from "../../lib/variant";

const badgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 font-medium whitespace-nowrap transition-colors",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border border-border text-foreground",
        ghost: "text-foreground hover:bg-muted",
        destructive: "bg-destructive text-destructive-foreground",
        warning: "bg-warning text-warning-foreground",
        success: "bg-success text-success-foreground",
        info: "bg-info text-info-foreground",
      },
      size: {
        xs: "px-1.5 py-px text-xs",
        sm: "px-2 py-0.5 text-xs",
        md: "px-2.5 py-0.5 text-xs",
        lg: "px-3 py-1 text-sm",
        xl: "px-4 py-1.5 text-base",
      },
      radius: {
        none: "rounded-none",
        xs: "rounded-sm",
        sm: "rounded",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        full: "rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      radius: "full",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** "soft" gives a tinted background. Works with every colored variant. Defaults to "solid". */
  appearance?: Appearance;
  /** Leading icon slot */
  icon?: React.ReactNode;
  /** When provided, renders a dismiss (×) button at the trailing edge */
  onDismiss?: () => void;
  /** Accessible label for the dismiss button */
  dismissLabel?: string;
}

/** A small label for a status or a category, only to read. For a choice, use Chip. */
function Badge({
  className,
  variant,
  appearance = "solid",
  size,
  radius,
  icon,
  onDismiss,
  dismissLabel,
  ...props
}: BadgeProps) {
  const messages = useMessages();
  const soft = softClass[(variant ?? "primary") as keyof typeof softClass];
  return (
    <span
      className={cn(
        badgeVariants({ variant, size, radius }),
        appearance === "soft" && soft,
        className
      )}
      {...props}
    >
      {icon && (
        <span className="shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      {props.children}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={dismissLabel ?? messages.dismiss}
          className="focus-ring ml-0.5 shrink-0 rounded-full opacity-70 hover:opacity-100"
        >
          <X className="h-3 w-3" aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

export { Badge, badgeVariants };
