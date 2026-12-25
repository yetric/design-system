import * as React from "react";
import { cn } from "../../lib/cn";

export interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLElement> {
  /** Defaults to "span". */
  as?: React.ElementType;
}

/** Text for screen readers only. */
const VisuallyHidden = React.forwardRef<HTMLElement, VisuallyHiddenProps>(
  ({ as: Comp = "span", className, ...props }, ref) => (
    <Comp ref={ref} className={cn("sr-only", className)} {...props} />
  )
);
VisuallyHidden.displayName = "VisuallyHidden";

export { VisuallyHidden };
