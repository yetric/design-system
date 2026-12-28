"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { Listbox, useListbox } from "../../lib/listbox";
import { useMessages } from "../../lib/messages";
import { type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Field, type FieldProps } from "../field/Field";
import { Input } from "../input/Input";

export interface AddressSuggestion {
  id: string;
  label: string;
  value: string;
  data?: unknown;
}

export interface AddressInputProps extends FieldProps {
  /** Sends the text with a form. */
  name?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSuggestionSelect?: (suggestion: AddressSuggestion) => void;
  onSearch: (query: string) => Promise<AddressSuggestion[]>;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  debounceMs?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
  minChars?: number;
}

/**
 * A text field that suggests addresses from a server while typing. The value is the text, so an
 * address that is not in the list can still be written.
 *
 * Keys: arrows open the list and move, Enter takes the active suggestion, Escape closes.
 *
 * @beta Rebuilt on shared parts in 0.11.
 */
const AddressInput = ({
  className,
  debounceMs = 300,
  disabled = false,
  id: idProp,
  minChars = 3,
  onChange,
  onSearch,
  onSuggestionSelect,
  placeholder,
  size,
  radius,
  value,
  defaultValue,
  label,
  helpText,
  controlClassName,
  error,
  required,
  name,
  ref,
}: AddressInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  const requestIdRef = React.useRef(0);

  const [inputValue, setInputValue] = React.useState(value ?? defaultValue ?? "");
  const [suggestions, setSuggestions] = React.useState<AddressSuggestion[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  // An older answer is not offered while the next one is on its way.
  const options = (isLoading ? [] : suggestions).map((suggestion) => ({
    value: suggestion.id,
    label: suggestion.label,
    suggestion,
  }));

  const listbox = useListbox({
    id,
    options,
    disabled,
    canOpen: () => inputValue.trim().length >= minChars && (isLoading || options.length > 0),
    onChoose: ({ suggestion }) => {
      setInputValue(suggestion.value);
      setSuggestions([]);
      setTyped(null);
      listbox.close();
      onChange?.(suggestion.value);
      onSuggestionSelect?.(suggestion);
    },
  });
  // The search below runs later, and must reach the list as it is then.
  const latest = React.useRef(listbox);
  React.useEffect(() => {
    latest.current = listbox;
  });

  // An app may empty the field with undefined, so remember whether a value was ever given.
  const wasControlled = React.useRef(value !== undefined);
  React.useEffect(() => {
    if (value !== undefined) {
      wasControlled.current = true;
      setInputValue(value);
    } else if (wasControlled.current) {
      setInputValue("");
    }
  }, [value]);

  // What was typed last. A chosen suggestion is not searched for again.
  // An object, so that typing the same text again searches again.
  const [typed, setTyped] = React.useState<{ text: string } | null>(null);
  React.useEffect(() => {
    const query = (typed?.text ?? "").trim();
    const requestId = ++requestIdRef.current;

    if (disabled || query.length < minChars) {
      setIsLoading(false);
      setSuggestions([]);
      latest.current.close();
      return;
    }

    const timeoutId = window.setTimeout(async () => {
      setIsLoading(true);
      latest.current.setOpen(true);
      let results: AddressSuggestion[] = [];
      try {
        results = await onSearch(query);
      } catch {
        // Shown as no results.
      }
      if (requestIdRef.current !== requestId) return;
      setSuggestions(results);
      setIsLoading(false);
      latest.current.setOpen(true);
      // The first answer can be taken with Enter.
      latest.current.setActive(results.length > 0 ? 0 : -1);
    }, debounceMs);

    return () => window.clearTimeout(timeoutId);
  }, [debounceMs, disabled, typed, minChars, onSearch]);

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
        <div className={cn("relative w-full", controlClass)} {...listbox.rootProps}>
          <Input
            ref={inputRef}
            {...control}
            {...listbox.inputProps}
            name={name}
            size={size}
            radius={radius}
            error={Boolean(error)}
            type="text"
            value={inputValue}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(event) => {
              setInputValue(event.target.value);
              setTyped({ text: event.target.value });
              listbox.setActive(-1);
              onChange?.(event.target.value);
            }}
            onFocus={() => listbox.show()}
            onKeyDown={(event) => listbox.handleKey(event, { homeEnd: false, freeText: true })}
          />
          <Listbox
            listbox={listbox}
            options={options}
            label={label ?? messages.suggestions}
            isSelected={() => false}
            status={
              isLoading ? messages.loading : options.length === 0 ? messages.noResults : undefined
            }
          />
        </div>
      )}
    </Field>
  );
};
AddressInput.displayName = "AddressInput";

export { AddressInput };
