"use client";

import * as React from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { isComposing, useCloseOnEscape } from "../../lib/keyboard";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";
import { Label } from "../label/Label";
import { Loader } from "../loader/Loader";

export interface ComboboxOption {
  value: string;
  label: string;
  /** A second line, such as an address. It is searched too. */
  description?: string;
  /** Before the label, such as an Avatar or a flag. */
  icon?: React.ReactNode;
  disabled?: boolean;
}

const sizeClass: Record<Size, string> = {
  xs: "h-7 pl-2 text-xs",
  sm: "h-8 pl-3 text-sm",
  md: "h-10 pl-3 text-sm",
  lg: "h-12 pl-4 text-base",
  xl: "h-14 pl-5 text-base",
};

export interface ComboboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange" | "size" | "type" | "role"
> {
  options: ComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  /** `null` when the choice was cleared. */
  onChange?: (value: string | null) => void;
  /** Called while typing. Load new `options` from a server here, and set `filter` to false. */
  onSearch?: (search: string) => void;
  /** Turn off when `options` are already filtered by a server. Defaults to true. */
  filter?: boolean;
  isLoading?: boolean;
  /** Shows a button that removes the choice. */
  clearable?: boolean;
  /** Shown when nothing matches. */
  emptyText?: React.ReactNode;
  label?: string;
  helpText?: string;
  error?: string | boolean;
  size?: Size;
  radius?: Radius;
  /** Applied to the element around label, control and help text. */
  className?: string;
}

/** Finds å when typing a, and é when typing e. */
const plain = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

/**
 * Choose one of many by typing. For fewer than ten choices, Select is quicker.
 *
 * Keys: arrows move, Enter chooses, Escape closes and then restores the text.
 */
const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      options,
      value: valueProp,
      defaultValue = null,
      onChange,
      onSearch,
      filter = true,
      isLoading = false,
      clearable = false,
      emptyText,
      placeholder,
      label,
      helpText,
      error,
      size = "md",
      radius = "control",
      disabled,
      required,
      name,
      className,
      id: idProp,
      onKeyDown,
      ...inputProps
    },
    forwardedRef
  ) => {
    const messages = useMessages();
    const generatedId = React.useId();
    const id = idProp ?? generatedId;
    const listId = `${id}-list`;
    const [value, setValue] = useControlled<string | null>(valueProp, defaultValue, onChange);
    const [open, setOpen] = React.useState(false);
    // What is being typed. null shows the name of the choice.
    const [search, setSearch] = React.useState<string | null>(null);
    const [active, setActive] = React.useState(-1);
    // Remembered, since a server may stop sending the chosen option while searching.
    const [chosen, setChosen] = React.useState<ComboboxOption | null>(null);
    const inputRef = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

    const selected =
      value === null
        ? null
        : (options.find((option) => option.value === value) ??
          (chosen?.value === value ? chosen : null));
    const query = plain((search ?? "").trim());
    const visible =
      filter && query
        ? options.filter((option) =>
            plain(`${option.label} ${option.description ?? ""}`).includes(query)
          )
        : options;

    // The first answer from a server can be chosen with Enter once it is here, not before.
    const isSearching = !filter && Boolean(search);
    const answer = options.map((option) => option.value).join("\n");
    React.useEffect(() => {
      if (isSearching) setActive(isLoading ? -1 : 0);
      // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a new answer arrives
    }, [answer, isLoading]);

    const show = () => {
      if (disabled || open) return;
      setOpen(true);
      setActive(options.findIndex((option) => option.value === value));
    };
    const close = () => {
      setOpen(false);
      setSearch(null);
      setActive(-1);
      if (search) onSearch?.("");
    };
    useCloseOnEscape(open, close);
    const choose = (option: ComboboxOption) => {
      if (option.disabled) return;
      setChosen(option);
      if (option.value !== value) setValue(option.value);
      close();
    };
    const move = (from: number, by: 1 | -1) => {
      for (let step = 1; step <= visible.length; step++) {
        const next = (from + by * step + visible.length * step) % visible.length;
        if (visible[next].disabled) continue;
        setActive(next);
        document.getElementById(`${listId}-${next}`)?.scrollIntoView?.({ block: "nearest" });
        return;
      }
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented || isComposing(event)) return;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!open) return show();
        if (event.key === "ArrowDown") move(active, 1);
        else move(active === -1 ? 0 : active, -1);
      } else if (event.key === "Enter" && open) {
        event.preventDefault();
        if (visible[active]) choose(visible[active]);
      }
    };

    const errorId = typeof error === "string" ? `${id}-error` : undefined;
    const helpId = helpText ? `${id}-help` : undefined;
    const showClear = clearable && value !== null && !disabled;

    return (
      <div
        className={cn("flex flex-col", className)}
        onBlur={(event) => {
          if (open && !event.currentTarget.contains(event.relatedTarget)) close();
        }}
      >
        {label && (
          <Label htmlFor={id} required={required} className="mb-1.5">
            {label}
          </Label>
        )}
        <div className="relative">
          <input
            ref={inputRef}
            id={id}
            type="text"
            role="combobox"
            autoComplete="off"
            spellCheck={false}
            aria-expanded={open}
            aria-controls={open ? listId : undefined}
            aria-autocomplete="list"
            aria-activedescendant={open && visible[active] ? `${listId}-${active}` : undefined}
            aria-invalid={error ? true : undefined}
            aria-describedby={[errorId, helpId].filter(Boolean).join(" ") || undefined}
            {...inputProps}
            required={required}
            disabled={disabled}
            placeholder={placeholder ?? messages.select}
            value={search ?? selected?.label ?? ""}
            onChange={(event) => {
              setSearch(event.target.value);
              setOpen(true);
              // Without `filter` the list still shows the answer to an older search.
              setActive(event.target.value && filter ? 0 : -1);
              onSearch?.(event.target.value);
            }}
            onClick={(event) => {
              show();
              // The next key replaces the old choice.
              if (search === null) event.currentTarget.select();
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              "bg-card border-input placeholder:text-muted-foreground focus-ring w-full border text-ellipsis transition-colors disabled:cursor-not-allowed disabled:opacity-50",
              sizeClass[size],
              showClear ? "pr-16" : "pr-9",
              radiusClass[radius],
              error && "border-destructive"
            )}
          />
          <span className="text-muted-foreground pointer-events-none absolute inset-y-0 right-3 flex items-center">
            {isLoading ? (
              <Loader size="sm" variant="muted" label={messages.loading} />
            ) : (
              <ChevronDown
                className={cn("size-4 transition-transform", open && "rotate-180")}
                aria-hidden="true"
              />
            )}
          </span>
          {showClear && (
            <button
              type="button"
              aria-label={messages.clear}
              onClick={() => {
                setChosen(null);
                setValue(null);
                close();
                inputRef.current?.focus();
              }}
              className="text-muted-foreground hover:text-foreground focus-ring absolute top-1/2 right-8 flex size-6 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
          {open && (
            <div
              // Keeps focus in the field while the list is clicked or scrolled.
              onMouseDown={(event) => event.preventDefault()}
              className="bg-popover text-popover-foreground border-border z-dropdown animate-in fade-in-0 slide-in-from-top-1 absolute top-full mt-1 w-full overflow-hidden rounded-lg border shadow-lg"
            >
              <ul
                id={listId}
                role="listbox"
                aria-label={label ?? inputProps["aria-label"] ?? messages.select}
                className={cn(
                  "max-h-64 overflow-y-auto overscroll-contain p-1",
                  visible.length === 0 && "hidden"
                )}
              >
                {visible.map((option, index) => (
                  <li
                    key={option.value}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={option.value === value}
                    aria-disabled={option.disabled || undefined}
                    onClick={() => choose(option)}
                    onMouseMove={() => active !== index && !option.disabled && setActive(index)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm",
                      index === active &&
                        "bg-accent text-accent-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
                      option.disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    {option.icon && (
                      <span className="shrink-0" aria-hidden="true">
                        {option.icon}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span
                        className={cn("block truncate", option.value === value && "font-medium")}
                      >
                        {option.label}
                      </span>
                      {option.description && (
                        <span className="text-muted-foreground block truncate text-xs">
                          {option.description}
                        </span>
                      )}
                    </span>
                    {option.value === value && (
                      <Check className="text-primary size-4 shrink-0" aria-hidden="true" />
                    )}
                  </li>
                ))}
              </ul>
              <div role="status" className="text-muted-foreground text-sm not-empty:p-3">
                {visible.length === 0 &&
                  (isLoading ? messages.loading : (emptyText ?? messages.noResults))}
              </div>
            </div>
          )}
        </div>
        {name && !disabled && <input type="hidden" name={name} value={value ?? ""} />}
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
Combobox.displayName = "Combobox";

export { Combobox };
