"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";

const boxSizeClass: Record<Size, string> = {
  xs: "h-7 w-7 text-sm",
  sm: "h-8 w-8 text-sm",
  md: "h-10 w-10 text-base",
  lg: "h-12 w-12 text-lg",
  xl: "h-14 w-14 text-xl",
};

export interface PinInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "value" | "onChange" | "type" | "maxLength"
> {
  /** Number of digits. */
  length?: number;
  value?: string;
  onChange?: (value: string) => void;
  /** Hide the digits, as in a password field. */
  mask?: boolean;
  size?: Size;
  radius?: Radius;
  /**
   * Marks the code as invalid. Pass a string to also display an error message below the input.
   * @example error="Invalid code"
   */
  error?: string | boolean;
  /** Called when all digits are filled. */
  onComplete?: (value: string) => void;
}

/**
 * One real input drawn as separate boxes, so typing, pasting, autofill from a text message and
 * screen readers all work as in any other field.
 */
const PinInput = React.forwardRef<HTMLInputElement, PinInputProps>(
  (
    {
      length = 4,
      value = "",
      onChange,
      mask = false,
      size = "md",
      radius = "control",
      error = false,
      disabled = false,
      onComplete,
      className,
      id,
      "aria-label": ariaLabel,
      ...props
    },
    ref
  ) => {
    const messages = useMessages();
    const errorId = React.useId();
    const hasError = Boolean(error);
    const activeIndex = Math.min(value.length, length - 1);

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = event.target.value.replace(/\D/g, "").slice(0, length);
      if (next === value) return;
      onChange?.(next);
      if (next.length === length) onComplete?.(next);
    };

    return (
      <div className={cn("inline-flex flex-col gap-1.5", className)}>
        <div className={cn("group relative inline-flex gap-2", disabled && "opacity-50")}>
          <input
            ref={ref}
            id={id}
            type={mask ? "password" : "text"}
            inputMode="numeric"
            autoComplete="one-time-code"
            // Spaces and dashes in a pasted code are removed after pasting, so no maxLength here.
            value={value}
            disabled={disabled}
            onChange={handleChange}
            aria-label={ariaLabel ?? (id ? undefined : messages.pinInput)}
            aria-invalid={hasError || undefined}
            aria-describedby={typeof error === "string" ? errorId : undefined}
            className="absolute inset-0 z-10 w-full cursor-text opacity-0 disabled:cursor-not-allowed"
            {...props}
          />
          {Array.from({ length }, (_, index) => (
            <span
              key={index}
              aria-hidden="true"
              className={cn(
                "bg-background text-foreground flex items-center justify-center border font-mono tabular-nums",
                boxSizeClass[size],
                radiusClass[radius],
                hasError ? "border-destructive" : "border-input",
                index === activeIndex &&
                  "group-focus-within:ring-ring ring-offset-background group-focus-within:ring-2 group-focus-within:ring-offset-2"
              )}
            >
              {value[index] ? (mask ? "•" : value[index]) : ""}
            </span>
          ))}
        </div>
        {typeof error === "string" && (
          <p id={errorId} role="alert" className="text-destructive text-sm">
            {error}
          </p>
        )}
      </div>
    );
  }
);
PinInput.displayName = "PinInput";

export { PinInput };
