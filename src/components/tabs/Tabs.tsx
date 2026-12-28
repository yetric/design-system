"use client";

import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { listSizeClass, tabsListVariants, tabsTriggerVariants, type TabsSize } from "./variants";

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

/**
 * Parts of a page that replace each other, on the same address. With an address each, use NavTabs.
 */
const Tabs = TabsPrimitive.Root;

const TabsList = ({
  className,
  variant = "default",
  size = "md",
  ref,
  ...props
}: TabsListProps & { ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.List>> }) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      tabsListVariants({ variant }),
      variant === "default" && listSizeClass[size],
      className
    )}
    {...props}
  />
);
TabsList.displayName = "TabsList";

const TabsTrigger = ({
  className,
  variant,
  size = "md",
  ref,
  ...props
}: TabsTriggerProps & { ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.Trigger>> }) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(tabsTriggerVariants({ variant, size }), className)}
    {...props}
  />
);
TabsTrigger.displayName = "TabsTrigger";

const TabsContent = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content> & {
  ref?: React.Ref<React.ComponentRef<typeof TabsPrimitive.Content>>;
}) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn(
      "focus-ring mt-4 rounded-sm",
      "data-[state=active]:animate-in data-[state=active]:fade-in-0 data-[state=active]:duration-base",
      className
    )}
    {...props}
  />
);
TabsContent.displayName = "TabsContent";

export { Tabs, TabsList, TabsTrigger, TabsContent };
