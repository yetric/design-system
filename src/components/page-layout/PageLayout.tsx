"use client";

import * as React from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { useMediaQuery } from "../../hooks/useMediaQuery";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { Button, type ButtonProps } from "../button/Button";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "../drawer/Drawer";
import { IconButton } from "../icon-button/IconButton";

export interface PageLayoutProps {
  /** Left column, such as filters. Below 1024 px it moves to a drawer, opened by `SidebarTrigger`. */
  sidebar?: React.ReactNode;
  /** Names the left column, for example "Filters". */
  sidebarLabel?: string;
  /** Right column with details about what is selected. Below 1280 px it is a drawer. */
  aside?: React.ReactNode;
  /** Title of the right column. Change it with the selection, so focus follows to the new details. */
  asideLabel?: string;
  /** Called when the user closes the details. Remove `aside` in response. */
  onAsideClose?: () => void;
  children: React.ReactNode;
}

const SidebarContext = React.createContext<{ label?: string; open: () => void } | null>(null);

// Below the sticky header of AppShell.
const column = "sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto";

/** Columns inside a page: a sidebar, the content, and details. Use it inside `AppShell` with size "full". */
function PageLayout({
  sidebar,
  sidebarLabel,
  aside,
  asideLabel,
  onAsideClose,
  children,
}: PageLayoutProps) {
  const messages = useMessages();
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  // False on the server, so wide screens never open the drawer by mistake.
  const isNarrow = useMediaQuery("(max-width: 1279.98px)");
  const titleId = React.useId();

  // On wide screens the details are not a dialog, so focus is moved here, and back when they close.
  const asideRef = React.useRef<HTMLElement>(null);
  const returnTo = React.useRef<Element | null>(null);
  const selected = aside ? (asideLabel ?? "") : null;
  const previous = React.useRef(selected);
  React.useEffect(() => {
    if (previous.current === selected) return;
    previous.current = selected;
    if (selected !== null && asideRef.current) {
      if (!asideRef.current.contains(document.activeElement)) {
        returnTo.current = document.activeElement;
      }
      asideRef.current.focus({ preventScroll: true });
    } else if (selected === null) {
      if (document.activeElement === document.body && returnTo.current instanceof HTMLElement) {
        returnTo.current.focus({ preventScroll: true });
      }
      returnTo.current = null;
    }
  }, [selected]);

  const context = React.useMemo(
    () => (sidebar ? { label: sidebarLabel, open: () => setSidebarOpen(true) } : null),
    [sidebar, sidebarLabel]
  );

  return (
    <SidebarContext.Provider value={context}>
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] items-start gap-6",
          sidebar && "lg:grid-cols-[14rem_minmax(0,1fr)]",
          aside && !sidebar && "xl:grid-cols-[minmax(0,1fr)_24rem]",
          aside && sidebar && "xl:grid-cols-[14rem_minmax(0,1fr)_24rem]"
        )}
      >
        {sidebar && (
          // The padding keeps focus rings from being cut off by the scrolling.
          <section aria-label={sidebarLabel} className={cn(column, "-m-1 hidden p-1 lg:block")}>
            {sidebar}
          </section>
        )}
        <div className="min-w-0">{children}</div>
        {aside && !isNarrow && (
          <aside
            ref={asideRef}
            tabIndex={-1}
            aria-labelledby={titleId}
            onKeyDown={(event) => {
              if (event.key === "Escape" && !event.defaultPrevented) onAsideClose?.();
            }}
            className={cn(
              column,
              "bg-card text-card-foreground border-border rounded-card focus-visible:ring-ring hidden border p-4 focus-visible:ring-2 focus-visible:outline-none xl:block"
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-2">
              <h2 id={titleId} className="min-w-0 text-lg font-semibold wrap-anywhere">
                {asideLabel}
              </h2>
              {onAsideClose && (
                <IconButton
                  size="sm"
                  aria-label={messages.close}
                  onClick={onAsideClose}
                  className="-mt-1 -mr-1"
                >
                  <X aria-hidden="true" />
                </IconButton>
              )}
            </div>
            {aside}
          </aside>
        )}
      </div>

      {sidebar && (
        <Drawer open={sidebarOpen} onOpenChange={setSidebarOpen}>
          <DrawerContent side="left" size="sm" aria-describedby={undefined} className="lg:hidden">
            <DrawerHeader>
              <DrawerTitle>{sidebarLabel}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>{sidebar}</DrawerBody>
          </DrawerContent>
        </Drawer>
      )}
      {aside && isNarrow && (
        <Drawer open onOpenChange={(open) => !open && onAsideClose?.()}>
          <DrawerContent size="lg" aria-describedby={undefined}>
            <DrawerHeader className="pr-12">
              <DrawerTitle className="wrap-anywhere">{asideLabel}</DrawerTitle>
            </DrawerHeader>
            <DrawerBody>{aside}</DrawerBody>
          </DrawerContent>
        </Drawer>
      )}
    </SidebarContext.Provider>
  );
}

/** Opens the sidebar of `PageLayout` on small screens. Hidden when the sidebar is already visible. */
const SidebarTrigger = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, children, onClick, ...props }, ref) => {
    const sidebar = React.useContext(SidebarContext);
    if (!sidebar) return null;
    return (
      <Button
        ref={ref}
        variant="outline"
        leftIcon={<SlidersHorizontal size={16} aria-hidden="true" />}
        aria-haspopup="dialog"
        {...props}
        className={cn("lg:hidden", className)}
        onClick={(event) => {
          onClick?.(event);
          sidebar.open();
        }}
      >
        {children ?? sidebar.label}
      </Button>
    );
  }
);
SidebarTrigger.displayName = "SidebarTrigger";

export { PageLayout, SidebarTrigger };
