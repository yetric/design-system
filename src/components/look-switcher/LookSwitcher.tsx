"use client";

import * as React from "react";
import { Palette } from "lucide-react";
import { useBrand, useLook } from "../../lib/brand";
import { useMessages } from "../../lib/messages";
import { resolvePrimary, useTheme } from "../../lib/theme";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/DropdownMenu";
import { IconButton, type IconButtonProps } from "../icon-button/IconButton";

export type LookSwitcherProps = Omit<IconButtonProps, "aria-label" | "children"> & {
  "aria-label"?: string;
};

/** Menu for choosing between the brand's `looks`. Shows nothing when there are fewer than two. */
function LookSwitcher({ "aria-label": ariaLabel, ...props }: LookSwitcherProps) {
  const { looks, look, setLook } = useLook();
  const brand = useBrand();
  const { resolvedTheme } = useTheme();
  const messages = useMessages();
  if (looks.length < 2) return null;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <IconButton aria-label={ariaLabel ?? messages.chooseLook} {...props}>
          <Palette aria-hidden="true" />
        </IconButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>{messages.look}</DropdownMenuLabel>
        <DropdownMenuRadioGroup value={look?.name} onValueChange={setLook}>
          {looks.map(({ name, ...config }) => (
            <DropdownMenuRadioItem key={name} value={name} className="gap-2">
              <span
                aria-hidden="true"
                className="border-border h-4 w-4 rounded-full border"
                style={{
                  background: `hsl(${resolvePrimary({ ...brand, ...config }, resolvedTheme).primary})`,
                }}
              />
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export { LookSwitcher };
