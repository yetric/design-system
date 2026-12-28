"use client";

import * as React from "react";
import { ChevronDown, X } from "lucide-react";

import { cn } from "../../lib/cn";
import { isComposing } from "../../lib/keyboard";
import { Listbox, searchOptions, useListbox, type ListboxOption } from "../../lib/listbox";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";
import { Field, type FieldProps } from "../field/Field";

export type MultiSelectOption = ListboxOption;

const controlSizeClass: Record<Size, string> = {
  xs: "min-h-[1.75rem] px-2 py-0.5 text-xs gap-1",
  sm: "min-h-[2rem] px-3 py-0.5 text-sm gap-1",
  md: "min-h-[2.5rem] px-3 py-1.5 text-sm gap-1.5",
  lg: "min-h-[3rem] px-4 py-2 text-base gap-1.5",
  xl: "min-h-[3.5rem] px-5 py-2.5 text-base gap-2",
};

export interface MultiSelectProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "value" | "defaultValue" | "onChange" | "size" | "type" | "role"
    >,
    FieldProps {
  options: MultiSelectOption[];
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  /** Shown while nothing is selected. */
  placeholder?: string;
  /** Shown while something is selected and the list is open. */
  searchPlaceholder?: string;
  searchable?: boolean;
  clearable?: boolean;
  size?: Size;
  radius?: Radius;
  maxValues?: number;
  /** Submits one form field per selected value. */
  name?: string;
  /** Applied to the element around label, control and help text. */
  className?: string;
}

/**
 * Pick several options from a searchable list. The ref is the text field.
 *
 * Keys: arrows, Home and End move, Enter selects, Escape closes, Backspace in an empty field
 * removes the last value.
 *
 * @beta Rebuilt on shared parts in 0.11.
 */
const MultiSelect = ({
  options,
  value: valueProp,
  defaultValue = [],
  onChange,
  placeholder,
  searchPlaceholder,
  searchable = true,
  clearable = true,
  size = "md",
  radius = "control",
  disabled = false,
  required,
  maxValues,
  label,
  helpText,
  controlClassName,
  error,
  name,
  className,
  id: idProp,
  onKeyDown,
  onBlur,
  ref: forwardedRef,
  ...inputProps
}: MultiSelectProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const [value, change] = useControlled(valueProp, defaultValue, onChange);
  const [search, setSearch] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

  const visible = searchOptions(options, search);
  const selected = options.filter((option) => value.includes(option.value));
  const isFull = maxValues !== undefined && value.length >= maxValues;

  const listbox = useListbox({
    id,
    options: visible,
    disabled,
    isBlocked: (option) => Boolean(option.disabled) || (isFull && !value.includes(option.value)),
    onChoose: (option) =>
      change(
        value.includes(option.value)
          ? value.filter((entry) => entry !== option.value)
          : [...value, option.value]
      ),
    afterClose: () => setSearch(""),
  });
  const { open } = listbox;

  // The button goes away with its value, so the field takes over focus.
  const remove = (next: string[]) => {
    change(next);
    inputRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (listbox.handleKey(event, { homeEnd: !search, space: !searchable })) return;
    if (event.defaultPrevented || isComposing(event)) return;
    if (event.key === "Backspace" && !search && selected.length > 0) {
      const last = selected[selected.length - 1].value;
      change(value.filter((entry) => entry !== last));
    }
  };

  return (
    <Field
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { className: controlClass }) => (
        <div className={cn("relative", controlClass)} {...listbox.rootProps}>
          <div
            onMouseDown={(event) => {
              if (disabled || (event.target as Element).closest("button")) return;
              // Clicking anywhere in the box works as clicking the field.
              if (event.target !== inputRef.current) event.preventDefault();
              inputRef.current?.focus();
              if (open && event.target !== inputRef.current) listbox.close();
              else listbox.show();
            }}
            className={cn(
              "bg-card flex w-full cursor-text flex-wrap items-center border transition-colors",
              "outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
              controlSizeClass[size],
              radiusClass[radius],
              error ? "border-destructive outline-destructive" : "border-input",
              disabled && "cursor-not-allowed opacity-50"
            )}
          >
            {selected.length > 0 && (
              <ul className="contents" aria-label={messages.selected(selected.length)}>
                {selected.map((option) => (
                  <li
                    key={option.value}
                    className="border-border bg-muted text-foreground inline-flex max-w-full items-center rounded-full border pl-2 text-xs font-medium"
                  >
                    <span className="truncate">{option.label}</span>
                    <button
                      type="button"
                      disabled={disabled}
                      onClick={() => remove(value.filter((entry) => entry !== option.value))}
                      aria-label={messages.remove(option.label)}
                      className="text-muted-foreground hover:text-foreground focus-ring inline-flex size-6 shrink-0 items-center justify-center rounded-full"
                    >
                      <X className="size-3" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <input
              ref={inputRef}
              id={id}
              type="text"
              {...listbox.inputProps}
              aria-autocomplete={searchable ? "list" : "none"}
              aria-invalid={error ? true : undefined}
              aria-required={required || undefined}
              aria-describedby={control["aria-describedby"]}
              {...inputProps}
              value={search}
              readOnly={!searchable}
              disabled={disabled}
              placeholder={
                selected.length === 0
                  ? (placeholder ?? messages.select)
                  : open && searchable
                    ? (searchPlaceholder ?? messages.search)
                    : undefined
              }
              onChange={(event) => {
                setSearch(event.target.value);
                listbox.show();
                listbox.setActive(event.target.value ? 0 : -1);
              }}
              onKeyDown={handleKeyDown}
              onBlur={onBlur}
              className="placeholder:text-muted-foreground min-w-16 flex-1 bg-transparent outline-none disabled:cursor-not-allowed"
            />
            {clearable && selected.length > 0 && !disabled && (
              <button
                type="button"
                onClick={() => remove([])}
                aria-label={messages.clearAll}
                className="text-muted-foreground hover:text-foreground focus-ring inline-flex size-6 items-center justify-center rounded-full"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
            <ChevronDown
              className={cn(
                "text-muted-foreground size-4 shrink-0 transition-transform",
                open && "rotate-180"
              )}
              aria-hidden="true"
            />
          </div>

          <Listbox
            listbox={listbox}
            options={visible}
            label={label ?? inputProps["aria-label"] ?? messages.select}
            isSelected={(option) => value.includes(option.value)}
            multiple
            status={visible.length === 0 && messages.noResults}
          />
          {name &&
            !disabled &&
            value.map((entry) => <input key={entry} type="hidden" name={name} value={entry} />)}
        </div>
      )}
    </Field>
  );
};
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
