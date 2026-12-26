"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { useCopy } from "../../hooks/useCopy";
import { useMessages } from "../../lib/messages";
import { Button, type ButtonProps } from "../button/Button";
import { IconButton } from "../icon-button/IconButton";

export interface CopyButtonProps extends Omit<ButtonProps, "value" | "asChild" | "leftIcon"> {
  /** The text to copy. */
  value: string;
  /** Text on the button. Without it, only the icon is shown. */
  children?: React.ReactNode;
}

/** Copies a text, and shows and says that it worked. */
const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ value, children, onClick, size = "sm", variant = "ghost", ...props }, ref) => {
    const messages = useMessages();
    const { copy, copied } = useCopy();
    const icon = copied ? (
      <Check className="text-success animate-in zoom-in-50 size-4" aria-hidden="true" />
    ) : (
      <Copy className="size-4" aria-hidden="true" />
    );
    const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (!event.defaultPrevented) void copy(value);
    };
    return (
      <>
        {children ? (
          <Button
            ref={ref}
            type="button"
            size={size}
            variant={variant}
            leftIcon={icon}
            onClick={handleClick}
            {...props}
          >
            {children}
          </Button>
        ) : (
          <IconButton
            ref={ref}
            type="button"
            size={size === "icon" ? "md" : (size ?? "sm")}
            variant={variant}
            onClick={handleClick}
            {...props}
            aria-label={props["aria-label"] ?? messages.copy}
          >
            {icon}
          </IconButton>
        )}
        <span role="status" className="sr-only">
          {copied && messages.copied}
        </span>
      </>
    );
  }
);
CopyButton.displayName = "CopyButton";

export { CopyButton };
