"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useCharacterCount } from "../field/count";
import { Field, type FieldProps } from "../field/Field";

const inputSizeClass: Record<Size, string> = {
  xs: "h-7 px-2 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-3 text-sm",
  lg: "h-12 px-4 text-base",
  xl: "h-14 px-5 text-base",
};

// Extra left padding when a leading icon is present
const iconPaddingLeft: Record<Size, string> = {
  xs: "pl-7",
  sm: "pl-8",
  md: "pl-9",
  lg: "pl-11",
  xl: "pl-12",
};

// Extra right padding when a trailing icon is present
const iconPaddingRight: Record<Size, string> = {
  xs: "pr-7",
  sm: "pr-8",
  md: "pr-9",
  lg: "pr-11",
  xl: "pr-12",
};

// Icon position from left edge per size
const iconPositionLeft: Record<Size, string> = {
  xs: "left-2",
  sm: "left-2.5",
  md: "left-3",
  lg: "left-4",
  xl: "left-5",
};

const iconPositionRight: Record<Size, string> = {
  xs: "right-2",
  sm: "right-2.5",
  md: "right-3",
  lg: "right-4",
  xl: "right-5",
};

// Icon h/w per input size
const iconClass: Record<Size, string> = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-4 w-4",
  xl: "h-5 w-5",
};

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">, FieldProps {
  size?: Size;
  radius?: Radius;
  /** Icon rendered inside the left edge of the input */
  leftIcon?: React.ReactNode;
  /** Icon rendered inside the right edge of the input */
  rightIcon?: React.ReactNode;
  /** A button inside the right edge. Leave room for it with padding in `controlClassName`. */
  endSlot?: React.ReactNode;
  /** Counts the characters against `maxLength`, and lets people write too much instead of stopping them. */
  showCount?: boolean;
}

/** A text field of one line. */
const Input = ({
  className,
  type,
  label,
  helpText,
  controlClassName,
  error,
  required,
  size = "md",
  radius = "control",
  leftIcon,
  rightIcon,
  endSlot,
  showCount = false,
  maxLength,
  onChange,
  id,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ref,
  ...props
}: InputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const ownId = React.useId();
  const count = useCharacterCount({
    id: id ?? ownId,
    showCount,
    maxLength,
    value: props.value,
    defaultValue: props.defaultValue,
  });
  const hasError = Boolean(error) || count.over;

  return (
    <Field
      id={id ?? ownId}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      invalid={count.over}
      describedBy={[describedBy, count.countId].filter(Boolean).join(" ") || undefined}
      helpEnd={count.count}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { className: bothClasses, outerClassName }) => {
        const hasParts = Boolean(leftIcon || rightIcon || endSlot);
        // With icons there is an element around the input, and that one is the outermost.
        const controlClass = hasParts ? controlClassName : bothClasses;
        const input = (
          <input
            type={type}
            ref={ref}
            maxLength={count.active ? undefined : maxLength}
            onChange={(event) => {
              count.track(event.target.value);
              onChange?.(event);
            }}
            className={cn(
              "border-input bg-card flex w-full border",
              "placeholder:text-muted-foreground",
              "duration-base transition-colors",
              "focus-ring",
              "disabled:cursor-not-allowed disabled:opacity-50",
              "file:border-0 file:bg-transparent file:text-sm file:font-medium",
              inputSizeClass[size],
              radiusClass[radius],
              leftIcon && iconPaddingLeft[size],
              rightIcon && iconPaddingRight[size],
              hasError && "border-destructive",
              controlClass
            )}
            {...props}
            {...control}
            aria-invalid={control["aria-invalid"] ?? ariaInvalid}
          />
        );

        if (!hasParts) return input;

        return (
          <div className={cn("relative flex items-center", outerClassName)}>
            {leftIcon && (
              <span
                className={cn(
                  "text-muted-foreground pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center [&>svg]:h-full [&>svg]:w-full",
                  iconPositionLeft[size],
                  iconClass[size]
                )}
                aria-hidden="true"
              >
                {leftIcon}
              </span>
            )}
            {input}
            {rightIcon && (
              <span
                className={cn(
                  "text-muted-foreground pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center [&>svg]:h-full [&>svg]:w-full",
                  iconPositionRight[size],
                  iconClass[size]
                )}
                aria-hidden="true"
              >
                {rightIcon}
              </span>
            )}
            {endSlot && <div className="absolute inset-y-0 right-0">{endSlot}</div>}
          </div>
        );
      }}
    </Field>
  );
};
Input.displayName = "Input";

export { Input };
