"use client";

import * as React from "react";
import * as SwitchPrimitive from "@radix-ui/react-switch";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const switchRootVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors duration-base forced-colors:border-[ButtonText] forced-colors:data-[state=checked]:bg-[Highlight] focus-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
  {
    variants: {
      size: {
        xs: "h-4 w-7",
        sm: "h-5 w-9",
        md: "h-6 w-11",
        lg: "h-7 w-[3.25rem]",
        xl: "h-8 w-[3.75rem]",
      },
    },
    defaultVariants: { size: "md" },
  }
);

const switchThumbVariants = cva(
  "pointer-events-none block rounded-full bg-background shadow-sm transition-transform duration-base forced-colors:bg-[ButtonText] data-[state=unchecked]:translate-x-0",
  {
    variants: {
      size: {
        xs: "h-3 w-3 data-[state=checked]:translate-x-3",
        sm: "h-4 w-4 data-[state=checked]:translate-x-4",
        md: "h-5 w-5 data-[state=checked]:translate-x-5",
        lg: "h-6 w-6 data-[state=checked]:translate-x-[1.625rem]",
        xl: "h-7 w-7 data-[state=checked]:translate-x-[1.875rem]",
      },
    },
    defaultVariants: { size: "md" },
  }
);

export interface SwitchProps
  extends
    Omit<React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root>, "onChange">,
    VariantProps<typeof switchRootVariants> {
  onChange?: (checked: boolean) => void;
  /** @deprecated Use `onChange`. */
  onCheckedChange?: (checked: boolean) => void;
  /** Optional label rendered next to the switch */
  label?: string;
  /** Which side of the switch the label appears on. Defaults to "end" (right). */
  labelPlacement?: "start" | "end";
}

/** A setting that is on or off and takes effect at once. In a form that is saved, use Checkbox. */
const Switch = ({
  className,
  size,
  label,
  labelPlacement = "end",
  id,
  onChange,
  onCheckedChange,
  ref,
  ...props
}: SwitchProps & { ref?: React.Ref<React.ComponentRef<typeof SwitchPrimitive.Root>> }) => {
  const autoId = React.useId();
  const switchId = id ?? autoId;

  const root = (
    <SwitchPrimitive.Root
      id={switchId}
      ref={ref}
      className={cn(switchRootVariants({ size }), className)}
      {...props}
      onCheckedChange={(checked) => {
        onChange?.(checked);
        onCheckedChange?.(checked);
      }}
    >
      <SwitchPrimitive.Thumb className={cn(switchThumbVariants({ size }))} />
    </SwitchPrimitive.Root>
  );

  if (!label) return root;

  const labelEl = (
    <label
      htmlFor={switchId}
      className="cursor-pointer text-sm leading-none font-medium peer-disabled:cursor-not-allowed peer-disabled:opacity-50"
    >
      {label}
    </label>
  );

  return (
    <div className="flex items-center gap-2">
      {labelPlacement === "start" && labelEl}
      {root}
      {labelPlacement === "end" && labelEl}
    </div>
  );
};
Switch.displayName = "Switch";

export { Switch };
