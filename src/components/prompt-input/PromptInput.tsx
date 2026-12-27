"use client";

import * as React from "react";
import { ArrowUp, Loader2, Square } from "lucide-react";

import { cn } from "../../lib/cn";
import { isSubmitEnter } from "../../lib/keyboard";
import { useMessages } from "../../lib/messages";

export interface PromptInputProps {
  /** Name for screen readers. Defaults to the placeholder, or "Message". */
  "aria-label"?: string;
  value?: string;
  onChange?: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  loading?: boolean;
  /** With this, the send button turns into a stop button while loading. */
  onStop?: () => void;
  maxRows?: number;
  className?: string;
  actions?: React.ReactNode;
}

const PromptInput = React.forwardRef<HTMLTextAreaElement, PromptInputProps>(
  (
    {
      value,
      onChange,
      onSubmit,
      placeholder,
      disabled = false,
      loading = false,
      onStop,
      maxRows = 8,
      className,
      actions,
      "aria-label": ariaLabel,
    },
    ref
  ) => {
    const messages = useMessages();
    const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
    const isControlled = value !== undefined;
    const [uncontrolledValue, setUncontrolledValue] = React.useState(value ?? "");
    const currentValue = isControlled ? value : uncontrolledValue;
    // The next message can be written while the answer arrives.
    const canSubmit = currentValue.trim().length > 0 && !disabled && !loading;
    const canStop = loading && Boolean(onStop);

    const setRefs = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        textareaRef.current = node;

        if (typeof ref === "function") {
          ref(node);
        } else if (ref) {
          ref.current = node;
        }
      },
      [ref]
    );

    const resizeTextarea = React.useCallback(() => {
      const textarea = textareaRef.current;

      if (!textarea) {
        return;
      }

      textarea.rows = 1;
      textarea.style.height = "auto";

      const computedStyle = window.getComputedStyle(textarea);
      const lineHeight = Number.parseFloat(computedStyle.lineHeight) || 24;
      const maxHeight = lineHeight * maxRows + 16; // The padding
      const nextHeight = Math.min(textarea.scrollHeight, maxHeight);

      textarea.style.height = `${Math.max(nextHeight, lineHeight)}px`;
      textarea.style.overflowY = textarea.scrollHeight > maxHeight ? "auto" : "hidden";
    }, [maxRows]);

    React.useEffect(() => {
      resizeTextarea();
    }, [currentValue, resizeTextarea]);

    React.useEffect(() => {
      if (!isControlled) {
        return;
      }

      setUncontrolledValue(value ?? "");
    }, [isControlled, value]);

    const handleChange = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
      const nextValue = event.target.value;

      if (!isControlled) {
        setUncontrolledValue(nextValue);
      }

      onChange?.(nextValue);
    };

    const handleSubmit = React.useCallback(() => {
      if (!canSubmit) {
        return;
      }

      onSubmit?.(currentValue);
      if (!isControlled) setUncontrolledValue("");
    }, [canSubmit, currentValue, isControlled, onSubmit]);

    const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (isSubmitEnter(event)) {
        event.preventDefault();
        handleSubmit();
      }
    };

    return (
      <div
        className={cn(
          "border-input bg-card flex w-full items-end gap-2 rounded-xl border p-2",
          "duration-base outline-ring transition-colors has-[textarea:focus-visible]:outline-2 has-[textarea:focus-visible]:outline-offset-2",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
      >
        <textarea
          ref={setRefs}
          value={currentValue}
          placeholder={placeholder}
          aria-label={ariaLabel ?? placeholder ?? messages.message}
          disabled={disabled}
          rows={1}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className={cn(
            "text-foreground min-h-9 flex-1 resize-none bg-transparent px-1 py-2 text-sm outline-none",
            "placeholder:text-muted-foreground"
          )}
        />
        <div className="flex shrink-0 items-center gap-2">
          {actions}
          <button
            type="button"
            onClick={() => {
              // The button is about to be disabled or change meaning, which would drop the focus.
              textareaRef.current?.focus();
              if (canStop) onStop?.();
              else handleSubmit();
            }}
            disabled={!canSubmit && !canStop}
            aria-label={canStop ? messages.stop : loading ? messages.loading : messages.send}
            className={cn(
              "bg-primary text-primary-foreground inline-flex size-9 items-center justify-center rounded-full transition-colors press hover:bg-primary-hover",
              "focus-ring",
              "disabled:cursor-not-allowed disabled:opacity-50"
            )}
          >
            {canStop ? (
              <Square className="size-3.5 fill-current" aria-hidden="true" />
            ) : loading ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowUp className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    );
  }
);

PromptInput.displayName = "PromptInput";

export { PromptInput };
