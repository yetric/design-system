"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { useBrand } from "../../lib/brand";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { useMessages } from "../../lib/messages";
import { focusMain } from "../../lib/use-return-focus";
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
  /** Name or logo, linked to the start page. Defaults to the brand given to `YetricProvider`. */
  brand?: React.ReactNode;
  /** Defaults to "/". */
  brandHref?: string;
  nav?: AppShellNavItem[];
  /** Controls at the end of the header, such as ThemeToggle or a user menu. */
  actions?: React.ReactNode;
  /** "top" suits content sites, "side" suits admin tools with many pages. Defaults to "top". */
  navPosition?: "top" | "side";
  /**
   * The menu on small screens: "drawer" behind a button, or "tabs" along the bottom.
   * Tabs suit two to five pages, each with an icon. Defaults to "drawer".
   */
  mobileNav?: "drawer" | "tabs";
  /** Width of header, content and footer. */
  size?: ContainerProps["size"];
  footer?: React.ReactNode;
  children: React.ReactNode;
}

const NavItems = ({
  nav,
  onNavigate,
}: {
  nav: AppShellNavItem[];
  onNavigate?: React.MouseEventHandler;
}) => nav.map((item) => <NavItem key={item.href} onClick={onNavigate} {...item} />);

/** Header, menu, main area and footer for a whole app. On small screens the menu moves to a drawer or to tabs. */
function AppShell({
  brand: ownBrand,
  brandHref = "/",
  nav = [],
  actions,
  navPosition = "top",
  mobileNav = "drawer",
  size = "lg",
  footer,
  children,
}: AppShellProps) {
  const messages = useMessages();
  const appBrand = useBrand();
  const brand = ownBrand ?? appBrand?.logo ?? appBrand?.name;
  const [open, setOpen] = React.useState(false);
  const hasFollowed = React.useRef(false);
  const isSide = navPosition === "side";
  const hasTabs = mobileNav === "tabs" && nav.length > 0;

  return (
    <div className="flex min-h-dvh flex-col" data-app-shell={hasTabs ? "tabs" : ""}>
      <SkipLink />
      <header
        data-app-header=""
        className="bg-card text-foreground border-border sticky top-0 z-40 border-b"
      >
        <Container size={isSide ? "full" : size} className="flex h-14 items-center gap-4">
          {nav.length > 0 && !hasTabs && (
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
          <AppLink href={brandHref} className="focus-ring truncate rounded font-semibold">
            {brand}
          </AppLink>
          {!isSide && nav.length > 0 && (
            <nav aria-label={messages.mainNavigation} className="hidden items-center gap-1 md:flex">
              <NavItems nav={nav} />
            </nav>
          )}
          {actions && <div className="ml-auto flex items-center gap-1">{actions}</div>}
        </Container>
      </header>

      <div className={cn("flex flex-1", isSide && "md:grid md:grid-cols-[15rem_minmax(0,1fr)]")}>
        {isSide && nav.length > 0 && (
          <nav
            aria-label={messages.mainNavigation}
            className="border-border bg-muted sticky top-14 hidden h-[calc(100dvh-3.5rem)] flex-col gap-1 overflow-y-auto border-r p-3 md:flex"
          >
            <NavItems nav={nav} />
          </nav>
        )}
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-none">
          <Container size={size} py={{ base: "lg", md: "xl" }}>
            {children}
          </Container>
        </main>
      </div>

      {footer && (
        <footer className="border-border bg-muted text-muted-foreground border-t text-sm">
          <Container size={isSide ? "full" : size} py="lg">
            {footer}
          </Container>
        </footer>
      )}

      {hasTabs && (
        <nav
          aria-label={messages.mainNavigation}
          className="bg-card border-border sticky bottom-0 z-40 flex border-t pb-[env(safe-area-inset-bottom)] md:hidden"
        >
          {nav.map(({ label, href, icon, active, badge }) => (
            <AppLink
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "focus-ring-inset relative flex min-h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-1 py-2 text-xs font-medium",
                active
                  ? // The line is for those who cannot tell the two colors apart.
                    "text-primary before:bg-primary before:absolute before:inset-x-3 before:top-0 before:h-0.5 before:rounded-full forced-colors:before:bg-[Highlight]"
                  : "text-muted-foreground"
              )}
            >
              {icon && (
                <span className="flex h-5 w-5 items-center justify-center" aria-hidden="true">
                  {icon}
                </span>
              )}
              {/* Wraps rather than being cut off, also when the reader has made the text larger. */}
              <span className="max-w-full text-center wrap-anywhere hyphens-auto">
                {label}
                {badge !== undefined && ` ${badge}`}
              </span>
            </AppLink>
          ))}
        </nav>
      )}

      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent
          side="left"
          size="sm"
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            // On to the new page, not back to the button that opened the menu.
            if (hasFollowed.current) focusMain(event);
            hasFollowed.current = false;
          }}
        >
          <DrawerTitle className="px-6 pt-5 pb-2">{brand}</DrawerTitle>
          <nav aria-label={messages.mainNavigation} className="flex flex-col gap-1 p-3">
            <NavItems
              nav={nav}
              onNavigate={({ ctrlKey, metaKey, shiftKey }) => {
                // With one of these the page opens somewhere else.
                hasFollowed.current = !(ctrlKey || metaKey || shiftKey);
                setOpen(false);
              }}
            />
          </nav>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

export { AppShell };
