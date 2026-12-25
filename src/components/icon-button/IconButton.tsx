"use client";

import * as React from "react";
import { cn } from "../../lib/cn";
import { type Size } from "../../lib/size";
import { Button, type ButtonProps } from "../button/Button";

const squareClass: Record<Size, string> = {
  xs: "w-6",
  sm: "w-8",
  md: "w-10",
  lg: "w-12",
  xl: "w-14",
};

export interface IconButtonProps extends Omit<
  ButtonProps,
  "size" | "leftIcon" | "rightIcon" | "fullWidth" | "loadingText" | "aria-label"
> {
  /** What the button does. Required, since an icon has no text. */
  "aria-label": string;
  size?: Size;
}

/** A square button with only an icon. Pass the icon as children. */
const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ size = "md", variant = "ghost", className, isLoading, children, ...props }, ref) => (
    <Button
      ref={ref}
      size={size}
      variant={variant}
      isLoading={isLoading}
      className={cn(
        "shrink-0 px-0 [&_svg]:h-[1.125rem] [&_svg]:w-[1.125rem]",
        // The spinner replaces the icon, so it needs no room for a label.
        "data-[loading]:[&>svg]:mr-0",
        squareClass[size],
        className
      )}
      {...props}
    >
      {isLoading ? null : children}
    </Button>
  )
);
IconButton.displayName = "IconButton";

export { IconButton };
