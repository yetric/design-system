"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useMessages } from "../../lib/messages";
import { Container, type ContainerProps } from "../container/Container";
import { Drawer, DrawerContent, DrawerTitle } from "../drawer/Drawer";
import { IconButton } from "../icon-button/IconButton";
import { NavItem } from "../nav-item/NavItem";
import { SkipLink } from "../skip-link/SkipLink";

export interface AppShellNavItem {
  label: string;
  href: string;
  icon?: React.ReactNode;
  active?: boolean;
  badge?: string | number;
}

export interface AppShellProps {
  /** Name or logo of the product, linked to the start page. */
  brand: React.ReactNode;
  /** Defaults to "/". */
  brandHref?: string;
  nav?: AppShellNavItem[];
  /** Controls at the end of the header, such as ThemeToggle or a user menu. */
  actions?: React.ReactNode;
  /** "top" suits content sites, "side" suits admin tools with many pages. Defaults to "top". */
  navPosition?: "top" | "side";
  /** Width of header, content and footer. */
  size?: ContainerProps["size"];
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/** Header, menu, main area and footer for a whole app. On small screens the menu moves to a drawer. */
function AppShell({
  brand,
  brandHref = "/",
  nav = [],
  actions,
  navPosition = "top",
  size = "lg",
  footer,
  children,
}: AppShellProps) {
  const messages = useMessages();
  const [open, setOpen] = React.useState(false);
  const isSide = navPosition === "side";

  const items = (onNavigate?: () => void) =>
    nav.map((item) => <NavItem key={item.href} onClick={onNavigate} {...item} />);

  return (
    <div className="flex min-h-dvh flex-col">
      <SkipLink />
      <header className="bg-card border-border sticky top-0 z-40 border-b">
        <Container size={isSide ? "full" : size} className="flex h-14 items-center gap-4">
          {nav.length > 0 && (
            <IconButton
              aria-label={messages.openMenu}
              aria-haspopup="dialog"
              aria-expanded={open}
              onClick={() => setOpen(true)}
              className="-ml-2 md:hidden"
            >
              <Menu aria-hidden="true" />
            </IconButton>
          )}
          <AppLink
            href={brandHref}
            className="focus-visible:ring-ring truncate rounded font-semibold focus-visible:ring-2 focus-visible:outline-none"
          >
            {brand}
          </AppLink>
          {!isSide && nav.length > 0 && (
            <nav aria-label={messages.mainNavigation} className="hidden items-center gap-1 md:flex">
              {items()}
            </nav>
          )}
          {actions && <div className="ml-auto flex items-center gap-1">{actions}</div>}
        </Container>
      </header>

      <div className={cn("flex flex-1", isSide && "md:grid md:grid-cols-[15rem_minmax(0,1fr)]")}>
        {isSide && nav.length > 0 && (
          <nav
            aria-label={messages.mainNavigation}
            className="border-border sticky top-14 hidden h-[calc(100dvh-3.5rem)] flex-col gap-1 overflow-y-auto border-r p-3 md:flex"
          >
            {items()}
          </nav>
        )}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          <Container size={size} py={{ base: "lg", md: "xl" }}>
            {children}
          </Container>
        </main>
      </div>

      {footer && (
        <footer className="border-border text-muted-foreground border-t text-sm">
          <Container size={isSide ? "full" : size} py="lg">
            {footer}
          </Container>
        </footer>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent side="left" size="sm" aria-describedby={undefined}>
          <DrawerTitle className="px-6 pt-5 pb-2">{brand}</DrawerTitle>
          <nav aria-label={messages.mainNavigation} className="flex flex-col gap-1 p-3">
            {items(() => setOpen(false))}
          </nav>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export { AppShell };
