"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";
import { InputField, type InputFieldProps } from "../input-field/InputField";

type SingleLineProps = Extract<InputFieldProps, { multiline?: false }>;

export interface PasswordInputProps extends Omit<
  SingleLineProps,
  "type" | "multiline" | "rightIcon"
> {
  /** "new-password" when choosing one, so the password manager suggests a strong one. */
  autoComplete?: "current-password" | "new-password" | "one-time-code" | "off";
}

const buttonClass: Record<Size, string> = {
  xs: "w-7",
  sm: "w-8",
  md: "w-10",
  lg: "w-12",
  xl: "w-14",
};
const roomClass: Record<Size, string> = {
  xs: "pr-7",
  sm: "pr-8",
  md: "pr-10",
  lg: "pr-12",
  xl: "pr-14",
};

/** A password field with a button that shows what was typed. */
const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ size = "md", className, autoComplete = "current-password", disabled, ...props }, ref) => {
    const messages = useMessages();
    const [visible, setVisible] = React.useState(false);
    const Icon = visible ? EyeOff : Eye;
    return (
      <InputField
        ref={ref}
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        {...props}
        type={visible ? "text" : "password"}
        size={size}
        disabled={disabled}
        autoComplete={autoComplete}
        className={cn(roomClass[size], className)}
        endSlot={
          <button
            type="button"
            // The name stays the same. aria-pressed says whether it is on.
            aria-label={messages.showPassword}
            aria-pressed={visible}
            disabled={disabled}
            onClick={() => setVisible(!visible)}
            className={cn(
              "text-muted-foreground hover:text-foreground focus-ring-inset rounded-control flex h-full items-center justify-center transition-colors disabled:pointer-events-none disabled:opacity-50",
              buttonClass[size]
            )}
          >
            <Icon className="size-4" aria-hidden="true" />
          </button>
        }
      />
    );
  }
);
PasswordInput.displayName = "PasswordInput";

export { PasswordInput };
