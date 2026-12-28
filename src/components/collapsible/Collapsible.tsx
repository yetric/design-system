"use client";

import * as React from "react";
import * as CollapsiblePrimitive from "@radix-ui/react-collapsible";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/cn";

/** One section that opens and closes. For several, use Accordion. */
const Collapsible = CollapsiblePrimitive.Root;

/** Styled trigger button with an animated chevron. */
const CollapsibleTrigger = ({
  className,
  children,
  hideChevron = false,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.CollapsibleTrigger> & {
  /** Hide the built-in chevron (e.g. when using a custom icon). */
  hideChevron?: boolean;
} & { ref?: React.Ref<React.ComponentRef<typeof CollapsiblePrimitive.CollapsibleTrigger>> }) => (
  <CollapsiblePrimitive.CollapsibleTrigger
    ref={ref}
    className={cn(
      "flex w-full items-center justify-between gap-2 rounded-md p-2",
      "text-sm font-medium transition-colors",
      "hover:bg-muted focus-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "[&[data-state=open]>svg]:rotate-180",
      className
    )}
    {...props}
  >
    {children}
    {!hideChevron && (
      <ChevronDown
        aria-hidden="true"
        className="text-muted-foreground h-4 w-4 shrink-0 transition-transform duration-200"
      />
    )}
  </CollapsiblePrimitive.CollapsibleTrigger>
);
CollapsibleTrigger.displayName = "CollapsibleTrigger";

/** Animated content panel — smoothly reveals/hides via data-state classes. */
const CollapsibleContent = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.CollapsibleContent> & {
  ref?: React.Ref<React.ComponentRef<typeof CollapsiblePrimitive.CollapsibleContent>>;
}) => (
  <CollapsiblePrimitive.CollapsibleContent
    ref={ref}
    className={cn(
      "overflow-hidden",
      "data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down",
      className
    )}
    {...props}
  />
);
CollapsibleContent.displayName = "CollapsibleContent";

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
export type CollapsibleProps = React.ComponentPropsWithoutRef<typeof Collapsible>;
export type CollapsibleTriggerProps = React.ComponentPropsWithoutRef<typeof CollapsibleTrigger>;
export type CollapsibleContentProps = React.ComponentPropsWithoutRef<typeof CollapsibleContent>;
