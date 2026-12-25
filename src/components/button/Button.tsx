"use client";

import * as React from "react";
import { Slot, Slottable } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { softClass, type Appearance } from "../../lib/variant";
import { Loader2 } from "lucide-react";

const buttonVariants = cva(
  "inline-flex items-center justify-center text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        outline: "border border-border bg-transparent hover:bg-accent hover:text-accent-foreground",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive-hover",
        warning: "bg-warning text-warning-foreground hover:bg-warning-hover",
        success: "bg-success text-success-foreground hover:bg-success-hover",
        info: "bg-info text-info-foreground hover:bg-info-hover",
      },
      size: {
        xs: "h-6 px-2 text-xs",
        sm: "h-8 px-3",
        md: "h-10 px-4",
        lg: "h-12 px-6",
        xl: "h-14 px-8 text-base",
        icon: "h-10 w-10 p-0",
      },
      radius: {
        none: "rounded-none",
        xs: "rounded-sm",
        sm: "rounded",
        md: "rounded-md",
        lg: "rounded-lg",
        xl: "rounded-xl",
        full: "rounded-full",
        control: "rounded-control",
        card: "rounded-card",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
      radius: "control",
    },
  }
);

const softButtonClass: Partial<Record<string, string>> = {
  primary: `${softClass.primary} hover:bg-primary-soft-hover`,
  destructive: `${softClass.destructive} hover:bg-destructive-soft-hover`,
  warning: `${softClass.warning} hover:bg-warning-soft-hover`,
  success: `${softClass.success} hover:bg-success-soft-hover`,
  info: `${softClass.info} hover:bg-info-soft-hover`,
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  /** Style the child element instead, such as a router link. */
  asChild?: boolean;
  /** "soft" gives a tinted background. Works with every colored variant. Defaults to "solid". */
  appearance?: Appearance;
  /** Shows a spinner and disables the button during async operations. */
  isLoading?: boolean;
  /** Label read by screen readers when isLoading is true. Defaults to "Loading". */
  loadingText?: string;
  /** Icon rendered before the button label. Replaced by a spinner when isLoading is true. */
  leftIcon?: React.ReactNode;
  /** Icon rendered after the button label. */
  rightIcon?: React.ReactNode;
  /** Stretches the button to fill its container width. */
  fullWidth?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      radius,
      fullWidth,
      asChild = false,
      appearance = "solid",
      type,
      disabled,
      isLoading = false,
      loadingText,
      leftIcon,
      rightIcon,
      children,
      ...props
    },
    ref
  ) => {
    const messages = useMessages();
    const Comp = asChild ? Slot : "button";
    const isDisabled = disabled || isLoading;
    return (
      <Comp
        className={cn(
          buttonVariants({ variant, size, radius }),
          appearance === "soft" && softButtonClass[variant ?? "primary"],
          fullWidth && "w-full",
          className
        )}
        ref={ref}
        aria-disabled={isDisabled || undefined}
        aria-busy={isLoading || undefined}
        data-disabled={isDisabled ? "" : undefined}
        data-loading={isLoading ? "" : undefined}
        {...(asChild
          ? isDisabled
            ? { tabIndex: -1 }
            : {}
          : { type: type ?? "button", disabled: isDisabled })}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
        ) : leftIcon ? (
          <span className="mr-2 inline-flex shrink-0 items-center" aria-hidden="true">
            {leftIcon}
          </span>
        ) : null}
        {isLoading ? <span className="sr-only">{loadingText ?? messages.loading}</span> : null}
        <Slottable>{children}</Slottable>
        {rightIcon && !isLoading ? (
          <span className="ml-2 inline-flex shrink-0 items-center" aria-hidden="true">
            {rightIcon}
          </span>
        ) : null}
      </Comp>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
