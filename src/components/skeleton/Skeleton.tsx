"use client";

import * as React from "react";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";

const presetClass = {
  default: "",
  text: "h-4 w-full",
  heading: "h-6 w-3/4",
  avatar: "h-10 w-10",
  button: "h-10 w-24",
  card: "h-32 w-full",
  badge: "h-5 w-16",
};

type SkeletonPreset = keyof typeof presetClass;

const presetRadius: Record<SkeletonPreset, Radius> = {
  default: "md",
  text: "sm",
  heading: "sm",
  avatar: "full",
  button: "md",
  card: "lg",
  badge: "full",
};

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  radius?: Radius;
  /** Named preset that sets default dimensions and shape. Override with className. */
  preset?: SkeletonPreset;
}

/** A grey shape where content is on its way. Give it the shape of what is coming. */
const Skeleton = ({
  className,
  radius,
  preset = "default",
  ref,
  ...props
}: SkeletonProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const resolvedRadius = radius ?? presetRadius[preset];
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={cn(
        "bg-foreground/10 animate-pulse",
        presetClass[preset],
        radiusClass[resolvedRadius],
        className
      )}
      {...props}
    />
  );
};
Skeleton.displayName = "Skeleton";

export { Skeleton };
export type { SkeletonPreset };
