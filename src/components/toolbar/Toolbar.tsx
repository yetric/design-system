"use client";

import * as React from "react";
import * as ToolbarPrimitive from "@radix-ui/react-toolbar";
import { cn } from "../../lib/cn";

/** A row of buttons and toggles that the arrow keys move through. */
const Toolbar = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Root> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.Root>>;
}) => (
  <ToolbarPrimitive.Root
    ref={ref}
    className={cn(
      "border-input bg-card flex h-10 items-center gap-1 rounded-md border px-1",
      className
    )}
    {...props}
  />
);
Toolbar.displayName = ToolbarPrimitive.Root.displayName;

const ToolbarSeparator = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Separator> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.Separator>>;
}) => (
  <ToolbarPrimitive.Separator
    ref={ref}
    className={cn("bg-border mx-1 h-5 w-px", className)}
    {...props}
  />
);
ToolbarSeparator.displayName = ToolbarPrimitive.Separator.displayName;

const ToolbarButton = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Button> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.Button>>;
}) => (
  <ToolbarPrimitive.Button
    ref={ref}
    className={cn(
      "text-muted-foreground inline-flex size-8 items-center justify-center rounded-md",
      "hover:bg-accent hover:text-accent-foreground",
      "focus-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "transition-colors",
      className
    )}
    {...props}
  />
);
ToolbarButton.displayName = ToolbarPrimitive.Button.displayName;

const ToolbarToggleGroup = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.ToggleGroup> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.ToggleGroup>>;
}) => (
  <ToolbarPrimitive.ToggleGroup
    ref={ref}
    className={cn("flex items-center gap-0.5", className)}
    {...props}
  />
);
ToolbarToggleGroup.displayName = ToolbarPrimitive.ToggleGroup.displayName;

const ToolbarToggleItem = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.ToggleItem> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.ToggleItem>>;
}) => (
  <ToolbarPrimitive.ToggleItem
    ref={ref}
    className={cn(
      "text-muted-foreground inline-flex size-8 items-center justify-center rounded-md",
      "hover:bg-accent hover:text-accent-foreground",
      "data-[state=on]:bg-accent data-[state=on]:text-accent-foreground",
      "focus-ring",
      "disabled:pointer-events-none disabled:opacity-50",
      "transition-colors",
      className
    )}
    {...props}
  />
);
ToolbarToggleItem.displayName = ToolbarPrimitive.ToggleItem.displayName;

const ToolbarLink = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof ToolbarPrimitive.Link> & {
  ref?: React.Ref<React.ComponentRef<typeof ToolbarPrimitive.Link>>;
}) => (
  <ToolbarPrimitive.Link
    ref={ref}
    className={cn(
      "text-muted-foreground hover:text-foreground inline-flex items-center px-2 text-sm",
      "focus-ring",
      className
    )}
    {...props}
  />
);
ToolbarLink.displayName = ToolbarPrimitive.Link.displayName;

export {
  Toolbar,
  ToolbarSeparator,
  ToolbarButton,
  ToolbarToggleGroup,
  ToolbarToggleItem,
  ToolbarLink,
};
export type ToolbarProps = React.ComponentPropsWithoutRef<typeof Toolbar>;
export type ToolbarButtonProps = React.ComponentPropsWithoutRef<typeof ToolbarButton>;
export type ToolbarToggleGroupProps = React.ComponentPropsWithoutRef<typeof ToolbarToggleGroup>;
export type ToolbarToggleItemProps = React.ComponentPropsWithoutRef<typeof ToolbarToggleItem>;
