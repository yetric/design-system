"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Field, type FieldProps } from "../field/Field";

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

export interface NumberInputProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size" | "type" | "value" | "defaultValue" | "onChange"
    >,
    FieldProps {
  value?: number;
  /** The first number, when the field keeps track of its own. */
  defaultValue?: number;
  /** Called while typing and when stepping. `undefined` means the field was cleared. */
  onChange?: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  size?: Size;
  radius?: Radius;
}

/** A field for a number, with buttons to step it up and down. */
const NumberInput = ({
  className,
  label,
  helpText,
  controlClassName,
  error,
  required,
  size = "md",
  radius = "control",
  value: valueProp,
  defaultValue,
  onChange: onChangeProp,
  min,
  max,
  step = 1,
  disabled,
  id: idProp,
  onBlur,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ref,
  ...props
}: NumberInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  // undefined means both "not controlled" and "cleared", so remember whether a value was ever given.
  const [own, setOwn] = React.useState(defaultValue);
  const [isControlled, setIsControlled] = React.useState(valueProp !== undefined);
  if (valueProp !== undefined && !isControlled) setIsControlled(true);
  const value = isControlled ? valueProp : own;
  const onChange = (next: number | undefined) => {
    setOwn(next);
    onChangeProp?.(next);
  };
  // Holds what is being typed, so "-", "1." and an out-of-range start such as "1" of "15" survive.
  const [draft, setDraft] = React.useState<string | null>(null);
  const hasError = Boolean(error);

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
    onChange(clamp(Number((base + amount).toFixed(precision))));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value);
    const parsed = e.target.valueAsNumber;
    onChange(Number.isNaN(parsed) ? undefined : parsed);
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    setDraft(null);
    if (value !== undefined && clamp(value) !== value) onChange(clamp(value));
    onBlur?.(e);
  };

  const canDecrement = !disabled && (min === undefined || (value ?? 0) > min);
  const canIncrement = !disabled && (max === undefined || (value ?? 0) < max);

  const borderColor = hasError ? "border-destructive" : "border-input";
  const ringColor = hasError ? "outline-destructive" : "outline-ring";

  return (
    <Field
      id={idProp}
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
            "bg-card duration-base inline-flex items-center border transition-colors",
            "overflow-hidden has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
            borderColor,
            ringColor,
            radiusClass[radius],
            disabled && "cursor-not-allowed opacity-50",
            controlClass
          )}
        >
          {/* Decrement */}
          <button
            type="button"
            aria-label={label ? messages.decreaseField(label) : messages.decrease}
            tabIndex={-1}
            onClick={() => stepBy(-step)}
            disabled={!canDecrement}
            className={cn(
              "text-muted-foreground flex shrink-0 items-center justify-center transition-colors",
              "hover:text-foreground hover:bg-muted active:bg-accent",
              "disabled:pointer-events-none disabled:opacity-50",
              stepBtnSizeClass[size]
            )}
          >
            <Minus className={stepIconSizeClass[size]} aria-hidden="true" />
          </button>

          {/* Input */}
          <input
            ref={ref}
            type="number"
            inputMode={decimals > 0 ? "decimal" : (min ?? -1) < 0 ? undefined : "numeric"}
            value={draft ?? value ?? ""}
            onChange={handleInputChange}
            onBlur={handleBlur}
            min={min}
            max={max}
            step={step}
            disabled={disabled}
            className={cn(
              "min-w-0 flex-1 bg-transparent text-center tabular-nums outline-none",
              "placeholder:text-muted-foreground",
              "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
              numberInputSizeClass[size]
            )}
            {...props}
            {...control}
            aria-invalid={control["aria-invalid"] ?? ariaInvalid}
          />

          {/* Increment */}
          <button
            type="button"
            aria-label={label ? messages.increaseField(label) : messages.increase}
            tabIndex={-1}
            onClick={() => stepBy(step)}
            disabled={!canIncrement}
            className={cn(
              "text-muted-foreground flex shrink-0 items-center justify-center transition-colors",
              "hover:text-foreground hover:bg-muted active:bg-accent",
              "disabled:pointer-events-none disabled:opacity-50",
              stepBtnSizeClass[size]
            )}
          >
            <Plus className={stepIconSizeClass[size]} aria-hidden="true" />
          </button>
        </div>
      )}
    </Field>
  );
};
NumberInput.displayName = "NumberInput";

export { NumberInput };
