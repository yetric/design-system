"use client";

import * as React from "react";
import { Check } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { useControlled } from "../../lib/use-controlled";

const chipVariants = cva(
  "inline-flex cursor-pointer select-none items-center gap-1.5 border font-medium transition-[color,background-color,border-color,scale] focus-ring press",
  {
    variants: {
      size: {
        xs: "h-5 px-2 text-xs rounded-full",
        sm: "h-6 px-2.5 text-xs rounded-full",
        md: "h-7 px-3 text-xs rounded-full",
        lg: "h-8 px-4 text-sm rounded-full",
        xl: "h-9 px-5 text-sm rounded-full",
      },
      checked: {
        true: "border-primary bg-primary text-primary-foreground hover:bg-primary-hover forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none",
        false: "border-border bg-card text-foreground hover:bg-muted",
      },
    },
    defaultVariants: { size: "md", checked: false },
  }
);

export interface ChipProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    Omit<VariantProps<typeof chipVariants>, "checked"> {
  checked?: boolean;
  /** Chosen from the start, when the chip keeps track of itself. */
  defaultChecked?: boolean;
  onChange?: (checked: boolean) => void;
  /** Icon rendered at the leading edge. The check mark takes its place, unless `showCheck` is false. */
  icon?: React.ReactNode;
  /** Show checkmark when checked */
  showCheck?: boolean;
}

const Chip = React.forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      className,
      size,
      checked: checkedProp,
      defaultChecked = false,
      onChange,
      onClick,
      icon,
      showCheck = true,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const [checked, setChecked] = useControlled(checkedProp, defaultChecked, onChange);
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      setChecked(!checked);
    };

    return (
      <button
        ref={ref}
        type="button"
        role="checkbox"
        aria-checked={checked}
        disabled={disabled}
        onClick={handleClick}
        className={cn(
          chipVariants({ size, checked }),
          disabled && "pointer-events-none opacity-50",
          className
        )}
        {...props}
      >
        {checked && showCheck ? (
          <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
        ) : (
          icon && (
            <span className="shrink-0" aria-hidden="true">
              {icon}
            </span>
          )
        )}
        {children}
      </button>
    );
  }
);
Chip.displayName = "Chip";

export { Chip, chipVariants };
