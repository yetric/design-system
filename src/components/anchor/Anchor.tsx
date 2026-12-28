"use client";

import * as React from "react";
import { ExternalLink } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";

const anchorVariants = cva("inline-flex items-center gap-1 transition-colors focus-ring", {
  variants: {
    variant: {
      default: "text-primary",
      muted: "text-muted-foreground",
      destructive: "text-destructive",
    },
    underline: {
      always: "underline underline-offset-4",
      // A look whose links are the color of the text asks for the line with --link-underline.
      hover: "[text-decoration-line:var(--link-underline,none)] hover:underline underline-offset-4",
      never: "no-underline",
    },
  },
  defaultVariants: {
    variant: "default",
    underline: "hover",
  },
});

export interface AnchorProps
  extends React.AnchorHTMLAttributes<HTMLAnchorElement>, VariantProps<typeof anchorVariants> {
  /** Automatically append an external link icon and set rel/target. */
  external?: boolean;
}

/** A link in running text. */
const Anchor = ({
  className,
  variant,
  underline,
  external = false,
  children,
  ref,
  ...props
}: AnchorProps & { ref?: React.Ref<HTMLAnchorElement> }) => (
  <AppLink
    ref={ref}
    target={external ? "_blank" : undefined}
    rel={external ? "noopener noreferrer" : undefined}
    className={cn(anchorVariants({ variant, underline }), className)}
    {...props}
  >
    {children}
    {external && <ExternalLink aria-hidden="true" className="h-3 w-3 shrink-0 opacity-70" />}
  </AppLink>
);
Anchor.displayName = "Anchor";

export { Anchor };
