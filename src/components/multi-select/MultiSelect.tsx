"use client";

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";

import { cn } from "../../lib/cn";
import { isComposing } from "../../lib/keyboard";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Label } from "../label/Label";

export interface MultiSelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

const controlSizeClass: Record<Size, string> = {
  xs: "min-h-[1.75rem] px-2 py-0.5 text-xs gap-1",
  sm: "min-h-[2rem] px-3 py-0.5 text-sm gap-1",
  md: "min-h-[2.5rem] px-3 py-1.5 text-sm gap-1.5",
  lg: "min-h-[3rem] px-4 py-2 text-base gap-1.5",
  xl: "min-h-[3.5rem] px-5 py-2.5 text-base gap-2",
};

export interface MultiSelectProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "role"
> {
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
  /** Label shown above the control */
  label?: string;
  /** Helper text below the control */
  helpText?: string;
  /** Error message */
  error?: string | boolean;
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
 */
const MultiSelect = React.forwardRef<HTMLInputElement, MultiSelectProps>(
  (
    {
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
      error,
      name,
      className,
      id: idProp,
      onKeyDown,
      onBlur,
      ...inputProps
    },
    forwardedRef
  ) => {
    const messages = useMessages();
    const generatedId = React.useId();
    const id = idProp ?? generatedId;
    const listId = `${id}-list`;
    const [internalValue, setInternalValue] = React.useState(defaultValue);
    const value = valueProp ?? internalValue;
    const [open, setOpen] = React.useState(false);
    const [search, setSearch] = React.useState("");
    const [active, setActive] = React.useState(-1);
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

    const query = search.trim().toLowerCase();
    const visible = query ? options.filter((o) => o.label.toLowerCase().includes(query)) : options;
    const selected = options.filter((option) => value.includes(option.value));
    const isFull = maxValues !== undefined && value.length >= maxValues;
    const isBlocked = (option: MultiSelectOption) =>
      option.disabled || (isFull && !value.includes(option.value));

    const change = (next: string[]) => {
      setInternalValue(next);
      onChange?.(next);
    };
    const show = () => {
      if (disabled || open) return;
      setOpen(true);
      setActive(-1);
    };
    const close = () => {
      setOpen(false);
      setSearch("");
      setActive(-1);
    };
    const toggle = (option: MultiSelectOption) => {
      if (isBlocked(option)) return;
      change(
        value.includes(option.value)
          ? value.filter((entry) => entry !== option.value)
          : [...value, option.value]
      );
    };
    // The button goes away with its value, so the field takes over focus.
    const remove = (next: string[]) => {
      change(next);
      inputRef.current?.focus();
    };
    const move = (index: number) => {
      if (visible.length === 0) return;
      const next = (index + visible.length) % visible.length;
      setActive(next);
      document.getElementById(`${listId}-${next}`)?.scrollIntoView?.({ block: "nearest" });
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || isComposing(event)) return;
      const activate = event.key === "Enter" || (event.key === " " && !searchable);

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const down = event.key === "ArrowDown";
        if (!open) show();
        move(active === -1 ? (down ? 0 : visible.length - 1) : active + (down ? 1 : -1));
      } else if (open && !search && (event.key === "Home" || event.key === "End")) {
        event.preventDefault();
        move(event.key === "Home" ? 0 : visible.length - 1);
      } else if (activate && open) {
        event.preventDefault();
        if (visible[active]) toggle(visible[active]);
      } else if (activate && !searchable) {
        event.preventDefault();
        show();
      } else if (event.key === "Escape" && open) {
        // Only the list closes, not a dialog around it.
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (event.key === "Backspace" && !search && selected.length > 0) {
        const last = selected[selected.length - 1].value;
        change(value.filter((entry) => entry !== last));
      }
    };

    const errorId = typeof error === "string" ? `${id}-error` : undefined;
    const helpId = helpText && !errorId ? `${id}-help` : undefined;

    return (
      <div
        className={cn("flex flex-col", className)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        {label && (
          <Label htmlFor={id} required={required} className="mb-1.5">
            {label}
          </Label>
        )}
        <div className="relative">
          <div
            onMouseDown={(event) => {
              if (disabled || (event.target as Element).closest("button")) return;
              // Clicking anywhere in the box works as clicking the field.
              if (event.target !== inputRef.current) event.preventDefault();
              inputRef.current?.focus();
              if (open && event.target !== inputRef.current) close();
              else show();
            }}
            className={cn(
              "bg-background flex w-full cursor-text flex-wrap items-center border transition-colors",
              "focus-within:ring-ring focus-within:ring-offset-background focus-within:ring-2 focus-within:ring-offset-2",
              controlSizeClass[size],
              radiusClass[radius],
              error ? "border-destructive focus-within:ring-destructive" : "border-input",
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
                      className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex size-6 shrink-0 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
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
              role="combobox"
              autoComplete="off"
              aria-expanded={open}
              aria-controls={open ? listId : undefined}
              aria-autocomplete={searchable ? "list" : "none"}
              aria-activedescendant={open && visible[active] ? `${listId}-${active}` : undefined}
              aria-invalid={error ? true : undefined}
              aria-required={required || undefined}
              aria-describedby={errorId ?? helpId}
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
                setActive(event.target.value ? 0 : -1);
                setOpen(true);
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
                className="text-muted-foreground hover:text-foreground focus-visible:ring-ring inline-flex size-6 items-center justify-center rounded-full focus-visible:ring-2 focus-visible:outline-none"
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

          {open && (
            <div
              // Keeps focus in the field while the list is clicked or scrolled.
              onMouseDown={(event) => event.preventDefault()}
              className="bg-popover text-popover-foreground border-border z-dropdown absolute top-full mt-1 w-full overflow-hidden rounded-md border shadow-md"
            >
              <ul
                id={listId}
                role="listbox"
                aria-multiselectable="true"
                aria-label={label ?? inputProps["aria-label"] ?? messages.select}
                className="max-h-60 overflow-y-auto py-1"
              >
                {visible.map((option, index) => {
                  const isSelected = value.includes(option.value);
                  return (
                    <li
                      key={option.value}
                      id={`${listId}-${index}`}
                      role="option"
                      aria-selected={isSelected}
                      aria-disabled={isBlocked(option) || undefined}
                      onClick={() => toggle(option)}
                      onMouseMove={() => active !== index && setActive(index)}
                      className={cn(
                        "flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm",
                        index === active && "bg-accent text-accent-foreground",
                        isSelected && "font-medium",
                        isBlocked(option) && "cursor-not-allowed opacity-50"
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "flex size-4 shrink-0 items-center justify-center rounded border",
                          isSelected
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input"
                        )}
                      >
                        {isSelected && <Check className="size-3" />}
                      </span>
                      {option.label}
                    </li>
                  );
                })}
              </ul>
              <p role="status" className="text-muted-foreground px-3 text-sm not-empty:pb-3">
                {visible.length === 0 && messages.noResults}
              </p>
            </div>
          )}
        </div>
        {name &&
          !disabled &&
          value.map((entry) => <input key={entry} type="hidden" name={name} value={entry} />)}
        {errorId && (
          <p id={errorId} role="alert" className="text-destructive mt-1 text-xs">
            {error}
          </p>
        )}
        {helpId && (
          <p id={helpId} className="text-muted-foreground mt-1 text-xs">
            {helpText}
          </p>
        )}
      </div>
    );
  }
);
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
