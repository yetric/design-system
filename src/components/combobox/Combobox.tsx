"use client";

import * as React from "react";
import { ChevronDown, X } from "lucide-react";
import { cn } from "../../lib/cn";
import { Listbox, searchOptions, useListbox, type ListboxOption } from "../../lib/listbox";
import { useMessages } from "../../lib/messages";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";
import { Field, type FieldProps } from "../field/Field";
import { Loader } from "../loader/Loader";

/** An option. `description` is searched too. */
export type ComboboxOption = ListboxOption;

const sizeClass: Record<Size, string> = {
  xs: "h-7 pl-2 text-xs",
  sm: "h-8 pl-3 text-sm",
  md: "h-10 pl-3 text-sm",
  lg: "h-12 pl-4 text-base",
  xl: "h-14 pl-5 text-base",
};

export interface ComboboxProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "value" | "defaultValue" | "onChange" | "size" | "type" | "role"
    >,
    FieldProps {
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
  size?: Size;
  radius?: Radius;
  /** Applied to the element around label, control and help text. */
  className?: string;
}

/**
 * Choose one of many by typing. For fewer than ten choices, Select is quicker.
 *
 * Keys: arrows open the list and move, Home and End jump while nothing is typed, Enter chooses,
 * Escape closes and restores the text.
 *
 * @beta Rebuilt on shared parts in 0.11.
 */
const Combobox = ({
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
  controlClassName,
  error,
  size = "md",
  radius = "control",
  disabled,
  required,
  name,
  className,
  id: idProp,
  onKeyDown,
  ref: forwardedRef,
  ...inputProps
}: ComboboxProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const [value, setValue] = useControlled<string | null>(valueProp, defaultValue, onChange);
  // What is being typed. null shows the name of the choice.
  const [search, setSearch] = React.useState<string | null>(null);
  // Remembered, since a server may stop sending the chosen option while searching.
  const [chosen, setChosen] = React.useState<ComboboxOption | null>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(forwardedRef, () => inputRef.current as HTMLInputElement);

  const selected =
    value === null
      ? null
      : (options.find((option) => option.value === value) ??
        (chosen?.value === value ? chosen : null));
  const visible = filter ? searchOptions(options, search ?? "") : options;

  const listbox = useListbox({
    id,
    options: visible,
    disabled,
    isBlocked: (option) => Boolean(option.disabled),
    startAt: () => visible.findIndex((option) => option.value === value),
    onChoose: (option) => {
      setChosen(option);
      if (option.value !== value) setValue(option.value);
      listbox.close();
    },
    afterClose: () => {
      setSearch(null);
      if (search) onSearch?.("");
    },
  });
  const { open, setActive } = listbox;

  // The first answer from a server can be chosen with Enter once it is here, not before.
  const isSearching = !filter && Boolean(search);
  const answer = options.map((option) => option.value).join("\n");
  React.useEffect(() => {
    if (isSearching) setActive(isLoading ? -1 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when a new answer arrives
  }, [answer, isLoading]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    listbox.handleKey(event, { homeEnd: !search });
  };

  const showClear = clearable && value !== null && !disabled;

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
          <input
            ref={inputRef}
            id={id}
            type="text"
            spellCheck={false}
            {...listbox.inputProps}
            aria-invalid={error ? true : undefined}
            aria-describedby={control["aria-describedby"]}
            {...inputProps}
            required={required}
            disabled={disabled}
            placeholder={placeholder ?? messages.select}
            value={search ?? selected?.label ?? ""}
            onChange={(event) => {
              setSearch(event.target.value);
              listbox.show();
              // Without `filter` the list still shows the answer to an older search.
              setActive(event.target.value && filter ? 0 : -1);
              onSearch?.(event.target.value);
            }}
            onClick={(event) => {
              listbox.show();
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
                listbox.close();
                inputRef.current?.focus();
              }}
              className="text-muted-foreground hover:text-foreground focus-ring absolute top-1/2 right-8 flex size-6 -translate-y-1/2 items-center justify-center rounded-full transition-colors"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
          <Listbox
            listbox={listbox}
            options={visible}
            label={label ?? inputProps["aria-label"] ?? messages.select}
            isSelected={(option) => option.value === value}
            status={
              visible.length === 0 &&
              (isLoading ? messages.loading : (emptyText ?? messages.noResults))
            }
          />
          {name && !disabled && <input type="hidden" name={name} value={value ?? ""} />}
        </div>
      )}
    </Field>
  );
};
Combobox.displayName = "Combobox";

export { Combobox };
