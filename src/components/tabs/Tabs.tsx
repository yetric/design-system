"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

type TabsSize = "sm" | "md" | "lg";

const listSizeClass: Record<TabsSize, string> = {
  sm: "min-h-8",
  md: "min-h-10",
  lg: "min-h-12",
};
const tabsListVariants = cva(
  // More tabs than room: they scroll sideways, and the cut-off tab at the edge shows that.
  "inline-flex max-w-full items-center overflow-x-auto overscroll-x-contain [scrollbar-width:none] data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        default: "rounded-lg bg-muted p-1 text-muted-foreground",
        underline: "border-b border-border w-full gap-0",
        pills: "gap-1",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

const tabsTriggerVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap shrink-0 font-medium focus-ring-inset transition-[color,background-color,box-shadow,border-color] duration-base hover:text-foreground forced-colors:data-[state=active]:bg-[Highlight] forced-colors:data-[state=active]:text-[HighlightText] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "rounded-md data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm",
        underline:
          "rounded-none border-b-2 border-transparent text-muted-foreground hover:border-border data-[state=active]:border-primary data-[state=active]:text-foreground",
        pills:
          "rounded-full text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground hover:bg-muted data-[state=active]:hover:bg-primary-hover data-[state=active]:hover:text-primary-foreground",
      },
      size: {
        sm: "px-2.5 py-1 text-xs",
        md: "px-3 py-1.5 text-sm",
        lg: "px-4 py-2 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
);

export interface TabsListProps
  extends
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>,
    VariantProps<typeof tabsListVariants> {
  size?: TabsSize;
}

export interface TabsTriggerProps
  extends
    React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>,
    VariantProps<typeof tabsTriggerVariants> {}

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef<React.ElementRef<typeof TabsPrimitive.List>, TabsListProps>(
  ({ className, variant = "default", size = "md", ...props }, ref) => (
    <TabsPrimitive.List
      ref={ref}
      className={cn(
        tabsListVariants({ variant }),
        variant === "default" && listSizeClass[size],
        className
      )}
      {...props}
    />
  )
);
TabsList.displayName = "TabsList";

const TabsTrigger = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Trigger>,
  TabsTriggerProps
>(({ className, variant, size = "md", ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(tabsTriggerVariants({ variant, size }), className)}
    {...props}
  />
));
TabsTrigger.displayName = "TabsTrigger";

const TabsContent = React.forwardRef<
  React.ElementRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "focus-ring mt-4 rounded-sm",
      "data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:duration-base",
      className
    )}
    {...props}
  />
));
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
