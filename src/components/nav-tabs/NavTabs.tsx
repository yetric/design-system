"use client";

import * as React from "react";
import { type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import {
  listSizeClass,
  tabsListVariants,
  tabsTriggerVariants,
  type TabsSize,
} from "../tabs/variants";

interface NavTabsLook {
  /** Defaults to "underline". */
  variant?: VariantProps<typeof tabsListVariants>["variant"];
  size?: TabsSize;
}
const LookContext = React.createContext<NavTabsLook>({});

export interface NavTabsProps extends React.HTMLAttributes<HTMLElement>, NavTabsLook {
  /** Names the menu for screen readers, such as "Order". */
  "aria-label": string;
  /** A `NavTab` for each page. */
  children: React.ReactNode;
}

/**
 * Tabs that are links, for parts of a page that each have an address. For parts that only change what is shown on the
 * page, use `Tabs`.
 */
const NavTabs = React.forwardRef<HTMLElement, NavTabsProps>(
  ({ variant = "underline", size = "md", className, children, ...props }, ref) => {
    const look = React.useMemo(() => ({ variant, size }), [variant, size]);
    return (
      <nav ref={ref} className={cn("min-w-0", className)} {...props}>
        <ul
          className={cn(
            tabsListVariants({ variant }),
            variant === "default" && listSizeClass[size]
          )}
        >
          <LookContext.Provider value={look}>{children}</LookContext.Provider>
        </ul>
      </nav>
    );
  }
);
NavTabs.displayName = "NavTabs";

export interface NavTabProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  /** Marks the page that is open. */
  active?: boolean;
}

const NavTab = React.forwardRef<HTMLAnchorElement, NavTabProps>(
  ({ active = false, className, ...props }, ref) => {
    const item = React.useRef<HTMLLIElement>(null);
    React.useEffect(() => {
      // With little room the open tab can be outside the row. `scrollIntoView` would move the page too.
      const tab = item.current;
      const row = tab?.parentElement;
      if (!active || !tab || !row) return;
      const [tabBox, rowBox] = [tab.getBoundingClientRect(), row.getBoundingClientRect()];
      row.scrollLeft += tabBox.left - rowBox.left - (rowBox.width - tabBox.width) / 2;
    }, [active]);
    return (
      <li ref={item} className="flex shrink-0">
        <AppLink
          ref={ref}
          aria-current={active ? "page" : undefined}
          data-state={active ? "active" : "inactive"}
          className={cn(tabsTriggerVariants(React.useContext(LookContext)), className)}
          {...props}
        />
      </li>
    );
  }
);
NavTab.displayName = "NavTab";

export { NavTabs, NavTab };
