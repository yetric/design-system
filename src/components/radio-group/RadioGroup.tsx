"use client";

import * as React from "react";
import * as RadioGroupPrimitive from "@radix-ui/react-radio-group";
import { Circle } from "lucide-react";

import { cn } from "../../lib/cn";
import { Field, type FieldProps } from "../field/Field";
import { type Size } from "../../lib/size";

const radioItemSizeClass: Record<Size, string> = {
  xs: "h-3 w-3",
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
  lg: "h-5 w-5",
  xl: "h-6 w-6",
};

const radioIndicatorSizeClass: Record<Size, string> = {
  xs: "h-1.5 w-1.5",
  sm: "h-2 w-2",
  md: "h-2.5 w-2.5",
  lg: "h-3 w-3",
  xl: "h-3.5 w-3.5",
};

// ─── RadioGroup ───────────────────────────────────────────────────────────────

export interface RadioGroupProps
  extends
    Omit<React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>, "onChange">,
    FieldProps {
  onChange?: (value: string) => void;
  /** @deprecated Use `onChange`. */
  onValueChange?: (value: string) => void;
}

/** One choice from a few, all in view. For more than five, use Select. */
const RadioGroup = ({
  className,
  label,
  helpText,
  controlClassName,
  error,
  required,
  id,
  "aria-describedby": describedBy,
  onChange,
  onValueChange,
  ref,
  ...props
}: RadioGroupProps & {
  ref?: React.Ref<React.ComponentRef<typeof RadioGroupPrimitive.Root>>;
}) => (
  <Field
    as="group"
    id={id}
    label={label}
    helpText={helpText}
    error={error}
    required={required}
    describedBy={describedBy}
    className={className}
    controlClassName={controlClassName}
  >
    {(control, { labelId, className: controlClass }) => (
      <RadioGroupPrimitive.Root
        ref={ref}
        id={control.id}
        required={required}
        aria-labelledby={labelId}
        aria-describedby={control["aria-describedby"]}
        aria-invalid={control["aria-invalid"]}
        className={cn("grid gap-2", controlClass)}
        {...props}
        onValueChange={(value) => {
          onChange?.(value);
          onValueChange?.(value);
        }}
      />
    )}
  </Field>
);
RadioGroup.displayName = RadioGroupPrimitive.Root.displayName;

// ─── RadioGroupItem ───────────────────────────────────────────────────────────

export interface RadioGroupItemProps extends React.ComponentPropsWithoutRef<
  typeof RadioGroupPrimitive.Item
> {
  /** Visual label rendered next to the radio button. */
  label?: string;
  size?: Size;
}

const RadioGroupItem = ({
  className,
  label,
  id,
  size = "md",
  ref,
  ...props
}: RadioGroupItemProps & {
  ref?: React.Ref<React.ComponentRef<typeof RadioGroupPrimitive.Item>>;
}) => {
  const autoId = React.useId();
  const inputId = id ?? autoId;

  return (
    <div className="flex items-center gap-2">
      <RadioGroupPrimitive.Item
        ref={ref}
        id={inputId}
        className={cn(
          "peer border-input data-[state=checked]:border-primary bg-card text-primary hit-area aspect-square shrink-0 rounded-full border",
          "focus-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          radioItemSizeClass[size],
          className
        )}
        {...props}
      >
        <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
          <Circle className={cn("fill-current text-current", radioIndicatorSizeClass[size])} />
        </RadioGroupPrimitive.Indicator>
      </RadioGroupPrimitive.Item>
      {label && (
        <label
          htmlFor={inputId}
          className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
        >
          {label}
        </label>
      )}
    </div>
  );
};
RadioGroupItem.displayName = RadioGroupPrimitive.Item.displayName;

export { RadioGroup, RadioGroupItem };
