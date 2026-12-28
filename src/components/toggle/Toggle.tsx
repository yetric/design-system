"use client";

import * as React from "react";
import * as TogglePrimitive from "@radix-ui/react-toggle";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";

const toggleVariants = cva(
  "inline-flex items-center justify-center gap-2 text-sm font-medium focus-ring press transition-[color,background-color,scale] hover:bg-muted hover:text-foreground disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-accent data-[state=on]:text-accent-foreground forced-colors:data-[state=on]:bg-[Highlight] forced-colors:data-[state=on]:text-[HighlightText] forced-colors:data-[state=on]:forced-color-adjust-none [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        outline: "border border-input bg-transparent hover:bg-accent hover:text-accent-foreground",
      },
      size: {
        sm: "h-8 px-2.5 text-xs [&_svg]:size-3.5",
        md: "h-10 px-3 [&_svg]:size-4",
        lg: "h-12 px-5 [&_svg]:size-4",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
);

export interface ToggleProps
  extends
    React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>,
    VariantProps<typeof toggleVariants> {
  radius?: Radius;
}

/** A button that stays pressed, such as bold. ToggleGroup holds several. */
const Toggle = ({
  className,
  variant,
  size,
  radius = "control",
  ref,
  ...props
}: ToggleProps & { ref?: React.Ref<React.ComponentRef<typeof TogglePrimitive.Root>> }) => (
  <TogglePrimitive.Root
    ref={ref}
    className={cn(toggleVariants({ variant, size }), radiusClass[radius], className)}
    {...props}
  />
);
Toggle.displayName = "Toggle";

// ─── ToggleGroup ──────────────────────────────────────────────────────────────

type ToggleGroupContextValue = VariantProps<typeof toggleVariants> & { radius?: Radius };
const ToggleGroupContext = React.createContext<ToggleGroupContextValue>({
  size: "md",
  variant: "default",
  radius: "control",
});

type ToggleGroupProps = React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root> &
  VariantProps<typeof toggleVariants> & { radius?: Radius };

const ToggleGroup = ({
  className,
  variant,
  size,
  radius = "control",
  children,
  ref,
  ...props
}: ToggleGroupProps & {
  ref?: React.Ref<React.ComponentRef<typeof ToggleGroupPrimitive.Root>>;
}) => (
  <ToggleGroupPrimitive.Root
    ref={ref}
    className={cn("flex items-center justify-center gap-1", className)}
    {...props}
  >
    <ToggleGroupContext.Provider value={{ variant, size, radius }}>
      {children}
    </ToggleGroupContext.Provider>
  </ToggleGroupPrimitive.Root>
);
ToggleGroup.displayName = "ToggleGroup";

const ToggleGroupItem = ({
  className,
  children,
  variant,
  size,
  radius,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Item> &
  VariantProps<typeof toggleVariants> & { radius?: Radius } & {
    ref?: React.Ref<React.ComponentRef<typeof ToggleGroupPrimitive.Item>>;
  }) => {
  const ctx = React.useContext(ToggleGroupContext);
  const resolvedRadius = radius ?? ctx.radius ?? "control";
  return (
    <ToggleGroupPrimitive.Item
      ref={ref}
      className={cn(
        toggleVariants({ variant: variant ?? ctx.variant, size: size ?? ctx.size }),
        radiusClass[resolvedRadius],
        className
      )}
      {...props}
    >
      {children}
    </ToggleGroupPrimitive.Item>
  );
};
ToggleGroupItem.displayName = "ToggleGroupItem";

export { Toggle, toggleVariants, ToggleGroup, ToggleGroupItem };
