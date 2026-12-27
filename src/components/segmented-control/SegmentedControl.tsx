"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { Field, focusFirstPart, type FieldProps } from "../field/Field";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";

const segmentedSizeClass: Record<Size, string> = {
  xs: "h-7 text-xs",
  sm: "h-8 text-xs",
  md: "h-10 text-sm",
  lg: "h-12 text-base",
  xl: "h-14 text-base",
};

const segmentedPaddingClass: Record<Size, string> = {
  xs: "px-2",
  sm: "px-2.5",
  md: "px-4",
  lg: "px-5",
  xl: "px-6",
};

const outerRadius: Record<Radius, string> = {
  none: "0px",
  xs: "var(--radius-sm, 4px)",
  sm: "0.25rem",
  md: "calc(var(--radius) - 2px)",
  lg: "var(--radius)",
  xl: "0.75rem",
  full: "999px",
  control: "var(--radius-control)",
  card: "var(--radius-card)",
};

export interface SegmentedControlOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
  icon?: React.ReactNode;
}

export interface SegmentedControlProps extends FieldProps {
  id?: string;
  /** The group. Focusing it focuses the chosen option. */
  ref?: React.Ref<HTMLDivElement>;
  options: SegmentedControlOption[];
  value?: string;
  /** The first choice, when the control keeps track of its own value. */
  defaultValue?: string;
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
  value: valueProp,
  defaultValue = "",
  onChange,
  size = "md",
  radius = "control",
  fullWidth = false,
  disabled = false,
  className,
  name,
  "aria-label": ariaLabel,
  label,
  helpText,
  controlClassName,
  error,
  required,
  id,
  ref,
}: SegmentedControlProps) {
  const groupName = React.useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
  return (
    <Field
      as="group"
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { labelId, className: controlClass }) => (
        <div
          ref={ref}
          id={control.id}
          role="radiogroup"
          aria-label={ariaLabel}
          aria-labelledby={ariaLabel ? undefined : labelId}
          aria-describedby={control["aria-describedby"]}
          aria-invalid={control["aria-invalid"]}
          aria-required={required || undefined}
          {...focusFirstPart}
          className={cn(
            "border-border bg-muted inline-flex items-center gap-px self-start border p-0.5",
            error && "border-destructive",
            radiusClass[radius],
            fullWidth && "w-full",
            disabled && "opacity-50",
            segmentedSizeClass[size],
            controlClass
          )}
          style={{ "--outer-radius": outerRadius[radius] } as React.CSSProperties}
        >
          {options.map((opt) => {
            const isDisabled = disabled || opt.disabled;
            return (
              <label
                key={opt.value}
                className={cn(
                  "relative inline-flex h-full flex-1 items-center justify-center gap-1.5 font-medium whitespace-nowrap transition-colors",
                  "text-muted-foreground has-checked:bg-card has-checked:text-foreground has-checked:shadow-sm",
                  "has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-1",
                  "forced-colors:has-checked:bg-[Highlight] forced-colors:has-checked:text-[HighlightText] forced-colors:has-checked:forced-color-adjust-none",
                  // The inner corner is the outer minus the padding, so the two curves run side by side.
                  "[border-radius:max(0px,calc(var(--outer-radius)-3px))]",
                  segmentedPaddingClass[size],
                  isDisabled ? "cursor-not-allowed" : "hover:text-foreground cursor-pointer",
                  opt.disabled && !disabled && "opacity-40"
                )}
              >
                <input
                  type="radio"
                  name={name ?? groupName}
                  value={opt.value}
                  checked={opt.value === value}
                  required={required}
                  disabled={isDisabled}
                  onChange={() => setValue(opt.value)}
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
      )}
    </Field>
  );
}

export { SegmentedControl };
