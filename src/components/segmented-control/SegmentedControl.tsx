"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";

const segmentedSizeClass: Record<Size, string> = {
  xs: "h-6 text-xs",
  sm: "h-7 text-xs",
  md: "h-9 text-sm",
  lg: "h-10 text-base",
  xl: "h-12 text-base",
};

const segmentedPaddingClass: Record<Size, string> = {
  xs: "px-2",
  sm: "px-2.5",
  md: "px-4",
  lg: "px-5",
  xl: "px-6",
};

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps {
  options: SegmentedControlOption[];
  value?: string;
  onChange?: (value: string) => void;
  size?: Size;
  radius?: Radius;
  /** Makes the control expand to fill its container */
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  /** Form field name. */
  name?: string;
  /** Accessible name for the group */
  "aria-label"?: string;
}

/** Radio buttons drawn as one control. Arrow keys move the selection. */
function SegmentedControl({
  options,
  value,
  onChange,
  size = "md",
  radius = "control",
  fullWidth = false,
  disabled = false,
  className,
  name,
  "aria-label": ariaLabel,
}: SegmentedControlProps) {
  const groupName = React.useId();
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "border-border bg-muted inline-flex items-center gap-px border p-0.5",
        radiusClass[radius],
        fullWidth && "w-full",
        disabled && "opacity-50",
        segmentedSizeClass[size],
        className
      )}
    >
      {options.map((opt) => {
        const isDisabled = disabled || opt.disabled;
        return (
          <label
            key={opt.value}
            className={cn(
              "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors",
              "text-muted-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-sm",
              "has-focus-visible:ring-ring has-focus-visible:ring-2",
              segmentedPaddingClass[size],
              radiusClass[radius],
              isDisabled ? "cursor-not-allowed" : "hover:text-foreground cursor-pointer",
              opt.disabled && !disabled && "opacity-40"
            )}
          >
            <input
              type="radio"
              name={name ?? groupName}
              value={opt.value}
              checked={opt.value === value}
              disabled={isDisabled}
              onChange={() => onChange?.(opt.value)}
              className="absolute inset-0 cursor-[inherit] opacity-0"
            />
            {opt.icon && (
              <span className="shrink-0" aria-hidden="true">
                {opt.icon}
              </span>
            )}
            {opt.label}
          </label>
        );
      })}
    </div>
  );
}

export { SegmentedControl };
