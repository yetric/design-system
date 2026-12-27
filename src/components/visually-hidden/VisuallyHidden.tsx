import * as React from "react";
import { cn } from "../../lib/cn";

export interface VisuallyHiddenProps extends React.HTMLAttributes<HTMLElement> {
  /** Defaults to "span". */
  as?: React.ElementType;
}

/** Text for screen readers only. */
const VisuallyHidden = ({
  as: Comp = "span",
  className,
  ref,
  ...props
}: VisuallyHiddenProps & { ref?: React.Ref<HTMLElement> }) => (
  <Comp ref={ref} className={cn("sr-only", className)} {...props} />
);
VisuallyHidden.displayName = "VisuallyHidden";

export { VisuallyHidden };
