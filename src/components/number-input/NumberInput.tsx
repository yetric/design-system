"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";
import { useId } from "react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Label } from "../label/Label";

const numberInputSizeClass: Record<Size, string> = {
  xs: "h-7 px-2 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-3 text-sm",
  lg: "h-12 px-4 text-base",
  xl: "h-14 px-5 text-base",
};

const stepBtnSizeClass: Record<Size, string> = {
  xs: "h-7 w-7",
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
  xl: "h-14 w-14",
};

const stepIconSizeClass: Record<Size, string> = {
  xs: "h-2.5 w-2.5",
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-4 w-4",
  xl: "h-5 w-5",
};

const labelSizeClass: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-sm",
  lg: "text-sm",
  xl: "text-base",
};

const helperSizeClass: Record<Size, string> = {
  xs: "text-xs",
  sm: "text-xs",
  md: "text-xs",
  lg: "text-sm",
  xl: "text-sm",
};

export interface NumberInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "size" | "type" | "value" | "onChange"
> {
  value?: number;
  /** Called while typing and when stepping. `undefined` means the field was cleared. */
  onChange?: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Visual label rendered above the input */
  label?: string;
  /** Helper text shown below the input */
  helpText?: string;
  /** Error message (string) or error state flag (boolean) */
  error?: string | boolean;
  /** Marks the label with a required indicator */
  required?: boolean;
  /** className applied to the outer wrapper div */
  wrapperClassName?: string;
  size?: Size;
  radius?: Radius;
}

const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      className,
      label,
      helpText,
      error,
      required,
      size = "md",
      radius = "control",
      value,
      onChange,
      min,
      max,
      step = 1,
      disabled,
      id: idProp,
      wrapperClassName,
      onBlur,
      ...props
    },
    ref
  ) => {
    const messages = useMessages();
    // Holds what is being typed, so "-", "1." and an out-of-range start such as "1" of "15" survive.
    const [draft, setDraft] = React.useState<string | null>(null);
    const generatedId = useId();
    const id = idProp ?? generatedId;
    const helpTextId = helpText ? `${id}-help` : undefined;
    const errorId = typeof error === "string" ? `${id}-error` : undefined;
    const hasError = Boolean(error);
    const describedBy = errorId ?? helpTextId;

    const clamp = (v: number) => {
      if (min !== undefined && v < min) return min;
      if (max !== undefined && v > max) return max;
      return v;
    };

    // Avoids 0.1 + 0.2 = 0.30000000000000004.
    const decimals = (String(step).split(".")[1] ?? "").length;
    const stepBy = (amount: number) => {
      setDraft(null);
      const base = value ?? 0;
      const precision = Math.max(decimals, (String(base).split(".")[1] ?? "").length);
      onChange?.(clamp(Number((base + amount).toFixed(precision))));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setDraft(e.target.value);
      const parsed = e.target.valueAsNumber;
      onChange?.(Number.isNaN(parsed) ? undefined : parsed);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setDraft(null);
      if (value !== undefined && clamp(value) !== value) onChange?.(clamp(value));
      onBlur?.(e);
    };

    const canDecrement = !disabled && (min === undefined || (value ?? 0) > min);
    const canIncrement = !disabled && (max === undefined || (value ?? 0) < max);

    const borderColor = hasError ? "border-destructive" : "border-input";
    const ringColor = hasError ? "focus-within:ring-destructive" : "focus-within:ring-ring";

    return (
      <div className={cn("flex flex-col", wrapperClassName)}>
        {label && (
          <Label htmlFor={id} required={required} className={cn("mb-1.5", labelSizeClass[size])}>
            {label}
          </Label>
        )}

        <div
          className={cn(
            "bg-background duration-base inline-flex items-center border transition-colors",
            "focus-within:ring-offset-background focus-within:ring-2 focus-within:ring-offset-2 focus-within:outline-none",
            borderColor,
            ringColor,
            radiusClass[radius],
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {/* Decrement */}
          <button
            type="button"
            aria-label={messages.decrease}
            tabIndex={-1}
            onClick={() => stepBy(-step)}
            disabled={!canDecrement}
            className={cn(
              "text-muted-foreground flex shrink-0 items-center justify-center transition-colors",
              "hover:text-foreground focus-visible:outline-none",
              "disabled:pointer-events-none disabled:opacity-40",
              stepBtnSizeClass[size]
            )}
          >
            <Minus className={stepIconSizeClass[size]} aria-hidden="true" />
          </button>

          {/* Input */}
          <input
            ref={ref}
            id={id}
            type="number"
            value={draft ?? value ?? ""}
            onChange={handleInputChange}
            onBlur={handleBlur}
            required={required}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-center focus-visible:outline-none",
              "placeholder:text-muted-foreground",
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              numberInputSizeClass[size],
              className
            )}
            {...props}
          />

          {/* Increment */}
          <button
            type="button"
            aria-label={messages.increase}
            tabIndex={-1}
            onClick={() => stepBy(step)}
            disabled={!canIncrement}
            className={cn(
              "text-muted-foreground flex shrink-0 items-center justify-center transition-colors",
              "hover:text-foreground focus-visible:outline-none",
              "disabled:pointer-events-none disabled:opacity-40",
              stepBtnSizeClass[size]
            )}
          >
            <Plus className={stepIconSizeClass[size]} aria-hidden="true" />
          </button>
        </div>

        {helpText && !errorId && (
          <p id={helpTextId} className={cn("text-muted-foreground mt-1", helperSizeClass[size])}>
            {helpText}
          </p>
        )}
        {typeof error === "string" && (
          <p
            id={errorId}
            role="alert"
            className={cn("text-destructive mt-1", helperSizeClass[size])}
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
NumberInput.displayName = "NumberInput";

export { NumberInput };
