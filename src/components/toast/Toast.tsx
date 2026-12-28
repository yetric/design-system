"use client";

import * as React from "react";
import { Toaster as Sonner, toast } from "sonner";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

// ─── Types ───────────────────────────────────────────────────────────────────

export type ToasterPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";

export interface ToasterProps {
  position?: ToasterPosition;
  /** Colors the whole message instead of only its icon. */
  richColors?: boolean;
  closeButton?: boolean;
  expand?: boolean;
  duration?: number;
  className?: string;
}

/** The theme can change after the page has loaded, and in more ways than our own button. */
const subscribeToTheme = (listener: () => void) => {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};
const readTheme = () => document.documentElement.classList.contains("dark");

// ─── Toaster ─────────────────────────────────────────────────────────────────

/** Shows the toasts. Place one in the app, and call `toast` from anywhere. */
export function Toaster({
  position = "bottom-right",
  richColors = false,
  closeButton = false,
  expand = false,
  duration = 4000,
  className,
}: ToasterProps) {
  const messages = useMessages();
  const isDark = React.useSyncExternalStore(subscribeToTheme, readTheme, () => false);
  return (
    <Sonner
      theme={isDark ? "dark" : "light"}
      position={position}
      richColors={richColors}
      closeButton={closeButton}
      expand={expand}
      duration={duration}
      gap={10}
      containerAriaLabel={messages.notificationsRegion}
      className={cn(className)}
      style={
        {
          "--normal-bg": "hsl(var(--popover))",
          "--normal-border": "hsl(var(--border))",
          "--normal-text": "hsl(var(--popover-foreground))",
          "--border-radius": "calc(var(--radius) + 2px)",
          zIndex: "var(--z-toast)",
        } as React.CSSProperties
      }
      toastOptions={{
        closeButtonAriaLabel: messages.close,
        classNames: {
          toast: "font-sans shadow-lg",
          title: "font-medium",
          description: "text-muted-foreground text-sm",
          ...(!richColors && {
            success: "[&_[data-icon]]:text-success",
            error: "[&_[data-icon]]:text-destructive",
            warning: "[&_[data-icon]]:text-warning",
            info: "[&_[data-icon]]:text-info",
          }),
        },
      }}
    />
  );
}

// Re-export toast() and all its methods (success/error/warning/info/loading/promise/dismiss/custom)
export { toast };
