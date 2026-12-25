"use client";

import * as React from "react";
import { SlidersHorizontal } from "lucide-react";
import { cn } from "../../lib/cn";
import { Button, type ButtonProps } from "../button/Button";
import { Drawer, DrawerBody, DrawerContent, DrawerHeader, DrawerTitle } from "../drawer/Drawer";

export interface PageLayoutProps {
  /** Left column, such as filters. Below 1024 px it moves to a drawer, opened by `SidebarTrigger`. */
  sidebar?: React.ReactNode;
  /** Names the left column, for example "Filters". */
  sidebarLabel?: string;
  /** Details about what is selected, in a drawer to the right on top of the page. */
  aside?: React.ReactNode;
  /** Title of the details. */
  asideLabel?: string;
  /** Called when the user closes the details. Remove `aside` in response. */
  onAsideClose?: () => void;
  children: React.ReactNode;
}

const SidebarContext = React.createContext<{ label?: string; open: () => void } | null>(null);

/** A page with a sidebar, and a drawer for details. Use it inside `AppShell` with size "full". */
function PageLayout({
  sidebar,
  sidebarLabel,
  aside,
  asideLabel,
  onAsideClose,
  children,
}: PageLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);

  // Keeps the last details while the drawer slides out.
  const [shown, setShown] = React.useState({ aside, asideLabel });
  if (aside && (aside !== shown.aside || asideLabel !== shown.asideLabel)) {
    setShown({ aside, asideLabel });
  }

  const context = React.useMemo(
    () => (sidebar ? { label: sidebarLabel, open: () => setSidebarOpen(true) } : null),
    [sidebar, sidebarLabel]
  );

  return (
    <SidebarContext.Provider value={context}>
      <div
        className={cn(
          "grid grid-cols-[minmax(0,1fr)] items-start gap-6",
          sidebar && "lg:grid-cols-[17rem_minmax(0,1fr)]"
        )}
      >
        {sidebar && (
          // A panel from the header to the footer. The margins undo the page padding of AppShell.
          <section
            aria-label={sidebarLabel}
            className="border-border bg-muted -my-8 -ml-6 hidden self-stretch border-r lg:block"
          >
            <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] min-h-[calc(100dvh-3.5rem)] overflow-y-auto p-6">
              {sidebar}
            </div>
          </section>
        )}
        <div className="min-w-0">{children}</div>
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
      <Drawer open={Boolean(aside)} onOpenChange={(open) => !open && onAsideClose?.()}>
        <DrawerContent size="lg" aria-describedby={undefined}>
          <DrawerHeader className="pr-12">
            <DrawerTitle className="wrap-anywhere">{shown.asideLabel}</DrawerTitle>
          </DrawerHeader>
          <DrawerBody>{shown.aside}</DrawerBody>
        </DrawerContent>
      </Drawer>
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
