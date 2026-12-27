"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useControlled } from "../../lib/use-controlled";
import { useMessages } from "../../lib/messages";
import { Field, type FieldProps } from "../field/Field";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";

const boxSizeClass: Record<Size, string> = {
  xs: "h-7 w-7 text-sm",
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-14 w-14 text-xl",
};

export interface PinInputProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size" | "value" | "defaultValue" | "onChange" | "type" | "maxLength"
    >,
    FieldProps {
  /** Number of digits. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Hide the digits, as in a password field. */
  mask?: boolean;
  size?: Size;
  radius?: Radius;
  /** Called when all digits are filled. */
  onComplete?: (value: string) => void;
}

/**
 * One real input drawn as separate boxes, so typing, pasting, autofill from a text message and
 * screen readers all work as in any other field.
 */
const PinInput = ({
  length = 4,
  value: valueProp,
  defaultValue = "",
  onChange,
  mask = false,
  size = "md",
  radius = "control",
  label,
  helpText,
  controlClassName,
  error = false,
  required,
  disabled = false,
  onComplete,
  className,
  id,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  ref,
  ...props
}: PinInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
  const hasError = Boolean(error);
  const activeIndex = Math.min(value.length, length - 1);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const next = event.target.value.replace(/\D/g, "").slice(0, length);
    if (next === value) return;
    setValue(next);
    if (next.length === length) onComplete?.(next);
  };

  return (
    <Field
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      describedBy={describedBy}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { className: controlClass }) => (
        <div
          className={cn(
            "group relative inline-flex gap-2 self-start",
            disabled && "opacity-50",
            controlClass
          )}
        >
          <input
            ref={ref}
            type={mask ? "password" : "text"}
            inputMode="numeric"
            autoComplete="one-time-code"
            // Spaces and dashes in a pasted code are removed after pasting, so no maxLength here.
            value={value}
            disabled={disabled}
            onChange={handleChange}
            aria-label={ariaLabel ?? (id || label ? undefined : messages.pinInput)}
            className="absolute inset-0 z-10 w-full cursor-text opacity-0 disabled:cursor-not-allowed"
            {...props}
            {...control}
          />
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cn(
                "bg-card text-foreground flex items-center justify-center border font-mono tabular-nums",
                boxSizeClass[size],
                radiusClass[radius],
                hasError ? "border-destructive" : "border-input",
                index === activeIndex &&
                  "group-focus-within:ring-ring group-focus-within:ring-2 group-focus-within:ring-offset-2"
              )}
            >
              {value[index] ? (mask ? "•" : value[index]) : ""}
            </span>
          ))}
        </div>
      )}
    </Field>
  );
};
PinInput.displayName = "PinInput";

export { PinInput };
