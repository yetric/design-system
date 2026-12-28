"use client";

import * as React from "react";
import * as CheckboxPrimitive from "@radix-ui/react-checkbox";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";

const sizeClass: Record<Size, { box: string; icon: string }> = {
  xs: { box: "h-3 w-3", icon: "h-2 w-2" },
  sm: { box: "h-4 w-4", icon: "h-2.5 w-2.5" },
  md: { box: "h-5 w-5", icon: "h-3 w-3" },
  lg: { box: "h-6 w-6", icon: "h-3.5 w-3.5" },
  xl: { box: "h-7 w-7", icon: "h-4 w-4" },
};

export interface CheckboxProps extends Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  "onChange"
> {
  onChange?: (checked: boolean) => void;
  /** @deprecated Use `onChange`. */
  onCheckedChange?: (checked: boolean | "indeterminate") => void;
  size?: Size;
  radius?: Radius;
  /**
   * Marks the checkbox as invalid. Pass a string to also display an error message.
   * @example error={true}
   * @example error="This field is required"
   */
  error?: string | boolean;
  /** Optional label rendered next to the checkbox */
  label?: string;
}

/** On or off, saved with a form. For a setting that takes effect at once, use Switch. */
const Checkbox = ({
  className,
  size = "md",
  radius = "sm",
  error,
  label,
  id,
  "aria-describedby": describedBy,
  onChange,
  onCheckedChange,
  ref,
  ...props
}: CheckboxProps & { ref?: React.Ref<React.ComponentRef<typeof CheckboxPrimitive.Root>> }) => {
  const autoId = React.useId();
  const checkboxId = id ?? (label ? autoId : undefined);
  const errorId = typeof error === "string" ? `${autoId}-error` : undefined;
  const hasError = Boolean(error);
  const { box, icon } = sizeClass[size];
  const root = (
    <CheckboxPrimitive.Root
      ref={ref}
      id={checkboxId}
      aria-invalid={hasError || undefined}
      aria-describedby={[describedBy, errorId].filter(Boolean).join(" ") || undefined}
      className={cn(
        "peer border-input bg-card hit-area shrink-0 border",
        "transition-colors focus-ring",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground",
        "data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary data-[state=indeterminate]:text-primary-foreground",
        hasError && "border-destructive",
        radiusClass[radius],
        box,
        className
      )}
      {...props}
      onCheckedChange={(checked) => {
        onChange?.(checked === true);
        onCheckedChange?.(checked);
      }}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center">
        {props.checked === "indeterminate" ? (
          <svg
            className={cn(icon, "stroke-current")}
            viewBox="0 0 16 16"
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
          >
            <line x1="3" y1="8" x2="13" y2="8" />
          </svg>
        ) : (
          <svg
            className={cn(icon, "stroke-current")}
            viewBox="0 0 16 16"
            fill="none"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="2,8 6,13 14,3" />
          </svg>
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );

  if (!label && typeof error !== "string") return root;

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        {root}
        {label && (
          <label
            htmlFor={checkboxId}
            className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
          >
            {label}
          </label>
        )}
      </div>
      {typeof error === "string" && (
        <p id={errorId} role="alert" className="text-destructive text-sm">
          {error}
        </p>
      )}
    </div>
  );
};
Checkbox.displayName = "Checkbox";

export { Checkbox };
