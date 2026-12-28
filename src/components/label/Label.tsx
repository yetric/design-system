"use client";

import * as React from "react";
import * as LabelPrimitive from "@radix-ui/react-label";

import { cn } from "../../lib/cn";

export interface LabelProps extends React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> {
  required?: boolean;
}

/** The label of a form control. The controls of the library have one already, through `label`. */
const Label = ({
  className,
  required,
  children,
  ref,
  ...props
}: LabelProps & { ref?: React.Ref<React.ComponentRef<typeof LabelPrimitive.Root>> }) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(
      "text-sm font-medium",
      "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
      className
    )}
    {...props}
  >
    {children}
    {required && (
      <span className="text-destructive ml-1" aria-hidden="true">
        *
      </span>
    )}
  </LabelPrimitive.Root>
);
Label.displayName = LabelPrimitive.Root.displayName;

export { Label };
