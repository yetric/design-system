"use client";

import * as React from "react";
import * as HoverCardPrimitive from "@radix-ui/react-hover-card";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { shadowClass, type ShadowSize } from "../../lib/shadow";

export type HoverCardProps = React.ComponentPropsWithoutRef<typeof HoverCardPrimitive.Root>;
export type HoverCardTriggerProps = React.ComponentPropsWithoutRef<
  typeof HoverCardPrimitive.Trigger
>;
export type HoverCardContentProps = React.ComponentPropsWithoutRef<
  typeof HoverCardPrimitive.Content
> & {
  radius?: Radius;
  shadow?: ShadowSize;
};

const HoverCardTrigger = HoverCardPrimitive.Trigger;

/**
 * More about a link, shown when the pointer rests on it. Never for something people need, since it
 * does not work with touch.
 *
 * @beta Not used by the rest of the library yet.
 */
const HoverCard = ({ openDelay = 300, closeDelay = 200, ...props }: HoverCardProps) => (
  <HoverCardPrimitive.Root openDelay={openDelay} closeDelay={closeDelay} {...props} />
);
HoverCard.displayName = HoverCardPrimitive.Root.displayName;

const HoverCardContent = ({
  className,
  align = "center",
  sideOffset = 4,
  radius = "md",
  shadow = "md",
  ref,
  ...props
}: HoverCardContentProps & {
  ref?: React.Ref<React.ComponentRef<typeof HoverCardPrimitive.Content>>;
}) => (
  <HoverCardPrimitive.Portal>
    <HoverCardPrimitive.Content
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        "bg-popover text-popover-foreground border-border z-[var(--z-dropdown)] w-64 border p-4 outline-none",
        radiusClass[radius],
        shadowClass[shadow],
        "data-[state=open]:animate-in data-[state=closed]:animate-out",
        "data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
        "data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        "data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2",
        "data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className
      )}
      {...props}
    />
  </HoverCardPrimitive.Portal>
);
HoverCardContent.displayName = HoverCardPrimitive.Content.displayName;

export { HoverCard, HoverCardTrigger, HoverCardContent };
