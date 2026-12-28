"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "../../lib/cn";
import { isComposing } from "../../lib/keyboard";
import { useMessages } from "../../lib/messages";
import { Field, type FieldProps } from "../field/Field";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";

const inputSizeClass: Record<Size, string> = {
  xs: "text-xs px-2 py-0.5 min-h-7",
  sm: "text-sm px-2.5 py-1 min-h-8",
  md: "text-sm px-3 py-1.5 min-h-10",
  lg: "text-base px-3.5 py-2 min-h-12",
  xl: "text-base px-4 py-2.5 min-h-14",
};

const tagSizeClass: Record<Size, string> = {
  xs: "text-xs px-1.5 py-0 gap-1",
  sm: "text-xs px-2 py-0.5 gap-1",
  md: "text-sm px-2.5 py-0.5 gap-1.5",
  lg: "text-sm px-3 py-1 gap-1.5",
  xl: "text-base px-3.5 py-1 gap-2",
};

export interface TagsInputProps
  extends
    Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "value" | "defaultValue" | "onChange" | "size" | "name"
    >,
    FieldProps {
  value?: string[];
  /** The first tags, when the field keeps track of its own. */
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  /** Maximum number of tags allowed. */
  maxValues?: number;
  /** @deprecated Use `maxValues`. */
  max?: number;
  /** Form field name. Each tag is sent as one value. */
  name?: string;
}

/** A field for words people make up themselves, each shown as a tag. Enter or a comma adds one. */
const TagsInput = function TagsInput({
  className,
  value: valueProp,
  defaultValue = [],
  onChange,
  label,
  helpText,
  controlClassName,
  error,
  required,
  id,
  "aria-describedby": describedBy,
  name,
  placeholder: placeholderProp,
  size = "md",
  radius = "control",
  maxValues,
  max = maxValues,
  disabled,
  ref,
  ...props
}: TagsInputProps & { ref?: React.Ref<HTMLInputElement> }) {
  const messages = useMessages();
  const placeholder = placeholderProp ?? messages.addTag;
  const [input, setInput] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  React.useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);
  const [value, setValue] = useControlled(valueProp, defaultValue, onChange);

  const addTag = (tag: string) => {
    const trimmed = tag.trim();
    if (!trimmed || value.includes(trimmed)) return;
    if (max !== undefined && value.length >= max) return;
    setValue([...value, trimmed]);
  };

  const removeTag = (tag: string) => {
    setValue(value.filter((t) => t !== tag));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Enter also confirms text from an input method, such as Japanese or an emoji picker.
    if (isComposing(e)) return;
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag(input);
      setInput("");
    } else if (e.key === "Backspace" && !input && value.length > 0) {
      removeTag(value[value.length - 1]);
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
      describedBy={describedBy}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { className: controlClass }) => (
        <div
          className={cn(
            "border-input bg-card flex cursor-text flex-wrap items-center gap-1.5 border",
            inputSizeClass[size],
            radiusClass[radius],
            disabled && "cursor-not-allowed opacity-50",
            "has-[input:focus-visible]:outline-ring has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2",
            error && "border-destructive has-[input:focus-visible]:outline-destructive",
            controlClass
          )}
          onClick={() => inputRef.current?.focus()}
        >
          {value.map((tag) => (
            <span
              key={tag}
              className={cn(
                "bg-secondary text-secondary-foreground inline-flex items-center rounded-full font-medium",
                tagSizeClass[size]
              )}
            >
              {tag}
              {!disabled && (
                <button
                  type="button"
                  aria-label={messages.remove(tag)}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeTag(tag);
                    // The button is gone with its tag, so give focus a new place.
                    inputRef.current?.focus();
                  }}
                  className="text-muted-foreground hover:text-foreground focus-ring -my-1 -mr-1.5 inline-flex size-6 items-center justify-center rounded-full transition-colors"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              )}
            </span>
          ))}
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (input) {
                addTag(input);
                setInput("");
              }
            }}
            placeholder={value.length === 0 ? placeholder : ""}
            disabled={disabled}
            className="text-foreground placeholder:text-muted-foreground min-w-[80px] flex-1 bg-transparent text-sm outline-none"
            aria-label={label || id ? undefined : placeholder}
            {...props}
            id={control.id}
            aria-describedby={control["aria-describedby"]}
            aria-invalid={control["aria-invalid"]}
            // Not `required`: the text field is empty also when there are tags.
            aria-required={required || undefined}
          />
          {name && value.map((tag) => <input key={tag} type="hidden" name={name} value={tag} />)}
        </div>
      )}
    </Field>
  );
};

export { TagsInput };
