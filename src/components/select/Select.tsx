"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";

import { cn } from "../../lib/cn";
import { highlightOnFocus } from "../../lib/high-contrast";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useMessages } from "../../lib/messages";
import { Field, type FieldProps } from "../field/Field";

const SelectGroup = SelectPrimitive.Group;
const SelectValue = SelectPrimitive.Value;

const triggerSizeClass: Record<Size, string> = {
  xs: "h-7 px-2 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-3 text-sm",
  lg: "h-12 px-4 text-base",
  xl: "h-14 px-5 text-base",
};

export interface SelectTriggerProps extends React.ComponentPropsWithoutRef<
  typeof SelectPrimitive.Trigger
> {
  size?: Size;
  radius?: Radius;
  /** Marks the trigger as invalid for form validation. */
  error?: boolean;
}

const SelectTrigger = ({
  className,
  size = "md",
  radius = "control",
  error,
  children,
  ref,
  ...props
}: SelectTriggerProps & {
  ref?: React.Ref<React.ComponentRef<typeof SelectPrimitive.Trigger>>;
}) => (
  <SelectPrimitive.Trigger
    ref={ref}
    aria-invalid={error || undefined}
    className={cn(
      "border-input bg-card data-[placeholder]:text-muted-foreground flex w-full items-center justify-between border text-left",
      "ring-offset-background transition-colors",
      "placeholder:text-muted-foreground",
      "focus-ring",
      "disabled:cursor-not-allowed disabled:opacity-50",
      "[&>span]:line-clamp-1",
      triggerSizeClass[size],
      radiusClass[radius],
      error && "border-destructive",
      className
    )}
    {...props}
  >
    {children}
    <SelectPrimitive.Icon asChild>
      <svg
        aria-hidden="true"
        className="text-muted-foreground ml-2 h-4 w-4 shrink-0"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="4,6 8,10 12,6" />
      </svg>
    </SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>
);
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName;

const SelectContent = ({
  className,
  children,
  position = "popper",
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content> & {
  ref?: React.Ref<React.ComponentRef<typeof SelectPrimitive.Content>>;
}) => (
  <SelectPrimitive.Portal>
    <SelectPrimitive.Content
      ref={ref}
      className={cn(
        "border-border relative z-[var(--z-dropdown)] max-h-[var(--radix-select-content-available-height)] min-w-[8rem] overflow-hidden rounded-lg border",
        "bg-popover text-popover-foreground shadow-lg",
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=top]:slide-in-from-bottom-2",
        position === "popper" && "data-[side=bottom]:translate-y-1 data-[side=top]:-translate-y-1",
        className
      )}
      position={position}
      {...props}
    >
      <SelectPrimitive.Viewport
        className={cn(
          "p-1",
          position === "popper" && "w-full min-w-[var(--radix-select-trigger-width)]"
        )}
      >
        {children}
      </SelectPrimitive.Viewport>
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>
);
SelectContent.displayName = SelectPrimitive.Content.displayName;

const SelectLabel = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label> & {
  ref?: React.Ref<React.ComponentRef<typeof SelectPrimitive.Label>>;
}) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn("text-muted-foreground py-1.5 pr-2 pl-8 text-xs font-semibold", className)}
    {...props}
  />
);
SelectLabel.displayName = SelectPrimitive.Label.displayName;

const SelectItem = ({
  className,
  children,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item> & {
  ref?: React.Ref<React.ComponentRef<typeof SelectPrimitive.Item>>;
}) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex w-full cursor-default items-center rounded-md py-2 pr-2 pl-8 text-sm select-none",
      "transition-colors outline-none",
      highlightOnFocus,
      "focus:bg-accent focus:text-accent-foreground",
      "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    )}
    {...props}
  >
    <span className="absolute left-2 flex h-3.5 w-3.5 items-center justify-center">
      <SelectPrimitive.ItemIndicator>
        <svg
          className="h-3 w-3 stroke-current"
          viewBox="0 0 16 16"
          fill="none"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="2,8 6,13 14,3" />
        </svg>
      </SelectPrimitive.ItemIndicator>
    </span>
    <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
  </SelectPrimitive.Item>
);
SelectItem.displayName = SelectPrimitive.Item.displayName;

const SelectSeparator = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator> & {
  ref?: React.Ref<React.ComponentRef<typeof SelectPrimitive.Separator>>;
}) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn("bg-border -mx-1 my-1 h-px", className)}
    {...props}
  />
);
SelectSeparator.displayName = SelectPrimitive.Separator.displayName;

// ─── Select ───────────────────────────────────────────────────────────────────

export interface SelectOption {
  /** Use "" for a choice that means no choice, such as "All teams". It is chosen from the start. */
  value: string;
  label: string;
  disabled?: boolean;
}
export interface SelectOptionGroup {
  label: string;
  options: SelectOption[];
}

type RootProps = React.ComponentPropsWithoutRef<typeof SelectPrimitive.Root>;

export interface SelectProps extends RootProps, FieldProps {
  onChange?: (value: string) => void;
  /** @deprecated Use `onChange`. */
  onValueChange?: (value: string) => void;
  /** The choices as data. Leave out to compose SelectTrigger and SelectContent yourself. */
  options?: ReadonlyArray<SelectOption | SelectOptionGroup>;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  id?: string;
  /** Name for screen readers when there is no visible label. */
  "aria-label"?: string;
  /** Applied to the element around label, control and help text. */
  className?: string;
  /** The button that opens the list. */
  ref?: React.Ref<HTMLButtonElement>;
}

const renderOption = (option: SelectOption) => (
  <SelectItem key={option.value} value={option.value} disabled={option.disabled}>
    {option.label}
  </SelectItem>
);

/** One choice from a list that opens. For a list to search in, use Combobox. */
function Select({
  options,
  label,
  helpText,
  controlClassName,
  error,
  placeholder,
  size,
  radius,
  id: idProp,
  "aria-label": ariaLabel,
  className,
  children,
  ref,
  onChange,
  onValueChange,
  ...rest
}: SelectProps) {
  const messages = useMessages();
  const props = {
    ...rest,
    onValueChange: (value: string) => {
      onChange?.(value);
      onValueChange?.(value);
    },
  };
  if (!options) return <SelectPrimitive.Root {...props}>{children}</SelectPrimitive.Root>;

  const emptyOption = options
    .flatMap((entry) => ("options" in entry ? entry.options : [entry]))
    .find(({ value }) => value === "");
  return (
    <Field
      id={idProp}
      label={label}
      helpText={helpText}
      error={error}
      required={props.required}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { className: controlClass }) => (
        <SelectPrimitive.Root
          {...props}
          defaultValue={props.defaultValue ?? (emptyOption ? "" : undefined)}
        >
          <SelectTrigger
            ref={ref}
            id={control.id}
            size={size}
            radius={radius}
            error={Boolean(error)}
            aria-label={ariaLabel}
            aria-describedby={control["aria-describedby"]}
            // Radix shows the placeholder for "", but here it is a choice like the others.
            className={cn(emptyOption && "data-[placeholder]:text-foreground", controlClass)}
          >
            <SelectValue placeholder={emptyOption?.label ?? placeholder ?? messages.select} />
          </SelectTrigger>
          <SelectContent>
            {options.map((entry) =>
              "options" in entry ? (
                <SelectGroup key={entry.label}>
                  <SelectLabel>{entry.label}</SelectLabel>
                  {entry.options.map(renderOption)}
                </SelectGroup>
              ) : (
                renderOption(entry)
              )
            )}
          </SelectContent>
        </SelectPrimitive.Root>
      )}
    </Field>
  );
}

export {
  Select,
  SelectGroup,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectLabel,
  SelectItem,
  SelectSeparator,
};
