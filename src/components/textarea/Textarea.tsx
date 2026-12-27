"use client";

import * as React from "react";
import { useId } from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useCharacterCount } from "../field/count";
import { Field, type FieldProps } from "../field/Field";

const textareaSizeClass: Record<Size, string> = {
  xs: "px-2 py-1 text-xs",
  sm: "px-3 py-1.5 text-sm",
  md: "px-3 py-2 text-sm",
  lg: "px-4 py-3 text-base",
  xl: "px-5 py-4 text-base",
};

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size">, FieldProps {
  /** Class for the element around the label, the textarea and the texts below it. */
  wrapperClassName?: string;
  size?: Size;
  radius?: Radius;
  /** When true the textarea grows automatically with content */
  autoResize?: boolean;
  /** Counts the characters against `maxLength`, and lets people write too much instead of stopping them. */
  showCount?: boolean;
}

const Textarea = ({
  className,
  label,
  helpText,
  error,
  required,
  size = "md",
  radius = "control",
  autoResize = false,
  showCount = false,
  maxLength,
  id,
  wrapperClassName,
  onChange,
  "aria-describedby": describedBy,
  "aria-invalid": ariaInvalid,
  ref,
  ...props
}: TextareaProps & { ref?: React.Ref<HTMLTextAreaElement> }) => {
  const ownId = useId();
  const count = useCharacterCount({
    id: id ?? ownId,
    showCount,
    maxLength,
    value: props.value,
    defaultValue: props.defaultValue,
  });
  const hasError = Boolean(error) || count.over;

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    if (autoResize) {
      e.target.style.height = "auto";
      e.target.style.height = `${e.target.scrollHeight}px`;
    }
    count.track(e.target.value);
    onChange?.(e);
  };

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
      className={wrapperClassName}
    >
      {(control) => (
        <textarea
          ref={ref}
          maxLength={count.active ? undefined : maxLength}
          onChange={handleChange}
          className={cn(
            "border-input bg-card flex w-full border",
            "placeholder:text-muted-foreground",
            "duration-base transition-colors",
            "focus-ring",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "min-h-[100px]",
            autoResize ? "resize-none overflow-hidden" : "resize-y",
            textareaSizeClass[size],
            radiusClass[radius],
            hasError && "border-destructive",
            className
          )}
          {...props}
          {...control}
          aria-invalid={control["aria-invalid"] ?? ariaInvalid}
        />
      )}
    </Field>
  );
};
Textarea.displayName = "Textarea";

export { Textarea };
