"use client";

import * as React from "react";
import { useId } from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useMessages } from "../../lib/messages";
import { Label } from "../label/Label";
import { Input } from "../input/Input";

const fieldBase =
  "flex w-full border border-input bg-card " +
  "placeholder:text-muted-foreground transition-colors duration-base " +
  "focus-ring " +
  "disabled:cursor-not-allowed disabled:opacity-50";

const textareaSizeClass: Record<Size, string> = {
  xs: "px-2 py-1 text-xs",
  sm: "px-3 py-1.5 text-sm",
  md: "px-3 py-2 text-sm",
  lg: "px-4 py-3 text-base",
  xl: "px-5 py-4 text-base",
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

type BaseProps = {
  label?: string;
  helpText?: string;
  error?: string | boolean;
  required?: boolean;
  wrapperClassName?: string;
  /** Counts the characters against `maxLength`, and lets people write too much instead of stopping them. */
  showCount?: boolean;
  radius?: Radius;
  size?: Size;
};

type InputFieldInputProps = BaseProps &
  Omit<React.InputHTMLAttributes<HTMLInputElement>, "error" | "size"> & {
    multiline?: false;
    /** Icon rendered inside the left edge */
    leftIcon?: React.ReactNode;
    /** Icon rendered inside the right edge */
    rightIcon?: React.ReactNode;
    /** A button inside the right edge. Leave room for it with padding in `className`. */
    endSlot?: React.ReactNode;
  };

type InputFieldTextareaProps = BaseProps &
  Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "error" | "size"> & {
    multiline: true;
  };

export type InputFieldProps = InputFieldInputProps | InputFieldTextareaProps;

const InputField = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, InputFieldProps>(
  (props, ref) => {
    const {
      label,
      helpText,
      error,
      required,
      radius = "control",
      size = "md",
      id: idProp,
      className,
      wrapperClassName,
      multiline,
      showCount = false,
      maxLength,
      onChange,
      "aria-describedby": describedByProp,
      ...rest
    } = props;

    // pull leftIcon/rightIcon out for input branch only
    const leftIcon = !multiline ? (rest as InputFieldInputProps).leftIcon : undefined;
    const rightIcon = !multiline ? (rest as InputFieldInputProps).rightIcon : undefined;
    const endSlot = !multiline ? (rest as InputFieldInputProps).endSlot : undefined;
    if (!multiline) {
      delete (rest as InputFieldInputProps).leftIcon;
      delete (rest as InputFieldInputProps).rightIcon;
      delete (rest as InputFieldInputProps).endSlot;
    }

    const messages = useMessages();
    const generatedId = useId();
    const [ownLength, setOwnLength] = React.useState(String(rest.defaultValue ?? "").length);
    const length = rest.value === undefined ? ownLength : String(rest.value).length;
    const countsDown = showCount && maxLength !== undefined;
    const left = (maxLength ?? 0) - length;
    const handleChange = (event: React.ChangeEvent<HTMLInputElement & HTMLTextAreaElement>) => {
      if (countsDown) setOwnLength(event.target.value.length);
      onChange?.(event);
    };
    const id = idProp ?? generatedId;
    const helpTextId = helpText ? `${id}-help` : undefined;
    const errorId = typeof error === "string" ? `${id}-error` : undefined;
    const hasError = Boolean(error) || (countsDown && left < 0);
    const countId = countsDown ? `${id}-count` : undefined;
    // The help text stays when something is wrong: that is when it is needed most.
    const describedBy =
      [describedByProp, errorId, helpTextId, countId].filter(Boolean).join(" ") || undefined;

    return (
      <div className={cn("flex flex-col", wrapperClassName)}>
        {label && (
          <Label htmlFor={id} required={required} className={cn("mb-1.5", labelSizeClass[size])}>
            {label}
          </Label>
        )}
        {multiline ? (
          <textarea
            ref={ref as React.Ref<HTMLTextAreaElement>}
            id={id}
            aria-invalid={hasError || undefined}
            aria-describedby={describedBy}
            required={required}
            maxLength={countsDown ? undefined : maxLength}
            onChange={handleChange}
            className={cn(
              fieldBase,
              "min-h-[100px] resize-y",
              textareaSizeClass[size],
              radiusClass[radius],
              hasError && "border-destructive",
              className
            )}
            {...(rest as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
          />
        ) : (
          <div className="relative">
            <Input
              ref={ref as React.Ref<HTMLInputElement>}
              id={id}
              size={size as Size}
              radius={radius}
              error={hasError}
              leftIcon={leftIcon}
              rightIcon={rightIcon}
              aria-describedby={describedBy}
              required={required}
              maxLength={countsDown ? undefined : maxLength}
              onChange={handleChange}
              className={className}
              {...(rest as Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">)}
            />
            {endSlot && <div className="absolute inset-y-0 right-0">{endSlot}</div>}
          </div>
        )}
        {typeof error === "string" && (
          <div
            id={errorId}
            role="alert"
            className={cn("text-destructive mt-1 flex items-center gap-1", helperSizeClass[size])}
          >
            {error}
          </div>
        )}
        {(helpText || countsDown) && (
          <div className={cn("text-muted-foreground mt-1 flex gap-3", helperSizeClass[size])}>
            {helpText && <div id={helpTextId}>{helpText}</div>}
            {countsDown && (
              <div
                id={countId}
                className={cn("ml-auto shrink-0 tabular-nums", left < 0 && "text-destructive")}
              >
                <span aria-hidden="true">
                  {length}/{maxLength}
                </span>
                <span className="sr-only">
                  {left < 0 ? messages.charactersOver(-left) : messages.charactersLeft(left)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>
    );
  }
);
InputField.displayName = "InputField";

export { InputField };
