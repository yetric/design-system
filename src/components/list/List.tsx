"use client";

import * as React from "react";
import { cn } from "../../lib/cn";

const markerClass = {
  disc: "list-disc pl-5",
  decimal: "list-decimal pl-5",
  none: "list-none",
} as const;

const gapClass = { none: "", xs: "space-y-1", sm: "space-y-2", md: "space-y-3" } as const;

export interface ListProps extends React.HTMLAttributes<HTMLUListElement> {
  /** "decimal" gives a numbered list. Defaults to "disc". */
  marker?: keyof typeof markerClass;
  gap?: keyof typeof gapClass;
  /** Shown before every item instead of a dot, such as a check mark. */
  icon?: React.ReactNode;
}

const ListIconContext = React.createContext<React.ReactNode>(undefined);

/** Points in running text. */
const List = React.forwardRef<HTMLUListElement, ListProps>(
  ({ marker = "disc", gap = "xs", icon, className, ...props }, ref) => {
    const Tag = (marker === "decimal" ? "ol" : "ul") as "ul";
    return (
      <ListIconContext.Provider value={icon}>
        <Tag
          ref={ref}
          // Safari stops calling it a list when the dots are gone.
          role={icon || marker === "none" ? "list" : undefined}
          className={cn(
            "marker:text-muted-foreground text-sm leading-relaxed",
            markerClass[icon ? "none" : marker],
            gapClass[gap],
            className
          )}
          {...props}
        />
      </ListIconContext.Provider>
    );
  }
);
List.displayName = "List";

export interface ListItemProps extends React.LiHTMLAttributes<HTMLLIElement> {
  /** For this item only. */
  icon?: React.ReactNode;
}

const ListItem = React.forwardRef<HTMLLIElement, ListItemProps>(
  ({ icon: ownIcon, className, children, ...props }, ref) => {
    const listIcon = React.useContext(ListIconContext);
    const icon = ownIcon ?? listIcon;
    return (
      <li ref={ref} className={cn(icon && "flex items-start gap-2.5", className)} {...props}>
        {icon ? (
          <>
            <span aria-hidden="true" className="text-primary mt-[0.2em] shrink-0 [&_svg]:size-4">
              {icon}
            </span>
            <span className="min-w-0">{children}</span>
          </>
        ) : (
          children
        )}
      </li>
    );
  }
);
ListItem.displayName = "ListItem";

export { List, ListItem };
