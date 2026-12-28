"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";
import { cn } from "../../lib/cn";
import { Field, focusFirstPart, type FieldProps } from "../field/Field";

type SliderSize = "sm" | "md" | "lg";

const trackClass: Record<SliderSize, string> = {
  sm: "h-1",
  md: "h-1.5",
  lg: "h-2",
};

const thumbClass: Record<SliderSize, string> = {
  sm: "h-3 w-3",
  md: "h-4 w-4",
  lg: "h-5 w-5",
};

export interface SliderProps
  extends
    Omit<React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>, "onChange">,
    FieldProps {
  /** One number for each thumb. */
  onChange?: (value: number[]) => void;
  /** @deprecated Use `onChange`. */
  onValueChange?: (value: number[]) => void;
  size?: SliderSize;
  /** Accessible label forwarded to the slider thumb(s). Required when no visible label is associated. */
  "aria-label"?: string;
  "aria-labelledby"?: string;
  /** One name per handle, such as ["Lowest price", "Highest price"]. */
  thumbLabels?: string[];
}

/** A value on a scale, set by dragging. */
const Slider = ({
  className,
  size = "md",
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledby,
  thumbLabels,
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
}: SliderProps & { ref?: React.Ref<React.ComponentRef<typeof SliderPrimitive.Root>> }) => (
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
      <SliderPrimitive.Root
        ref={ref}
        id={control.id}
        className={cn(
          "relative flex w-full touch-none items-center select-none data-[disabled]:opacity-50",
          controlClass
        )}
        {...focusFirstPart}
        {...props}
        onValueChange={(value) => {
          onChange?.(value);
          onValueChange?.(value);
        }}
      >
        <SliderPrimitive.Track
          className={cn(
            "bg-foreground/10 forced-colors:bg-[GrayText] relative w-full grow overflow-hidden rounded-full",
            trackClass[size]
          )}
        >
          <SliderPrimitive.Range className="bg-primary absolute h-full forced-colors:bg-[Highlight]" />
        </SliderPrimitive.Track>
        {(props.defaultValue ?? props.value ?? [0]).map((_, i) => (
          <SliderPrimitive.Thumb
            key={i}
            aria-label={thumbLabels?.[i] ?? ariaLabel}
            aria-labelledby={
              ariaLabelledby ?? (thumbLabels?.[i] || ariaLabel ? undefined : labelId)
            }
            aria-describedby={control["aria-describedby"]}
            aria-invalid={control["aria-invalid"]}
            aria-required={required || undefined}
            className={cn(
              "border-primary bg-card hit-area block cursor-grab rounded-full border-2 shadow-sm transition-[box-shadow,background-color] hover:ring-4 hover:ring-primary/15 active:cursor-grabbing active:ring-6 active:ring-primary/20",
              "focus-ring",
              "disabled:pointer-events-none disabled:opacity-50",
              thumbClass[size]
            )}
          />
        ))}
      </SliderPrimitive.Root>
    )}
  </Field>
);
Slider.displayName = "Slider";

export { Slider };
