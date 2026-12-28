"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { cn } from "../../lib/cn";
import { buttonVariants } from "../button/Button";
import { AppLink } from "../../lib/link";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";

const paginationItemSizeClass: Record<Size, string> = {
  xs: "h-7 min-w-7 px-1 text-xs",
  sm: "h-8 min-w-8 px-1.5 text-sm",
  md: "h-10 min-w-10 px-2 text-sm",
  lg: "h-11 min-w-11 px-2 text-base",
  xl: "h-12 min-w-12 px-2.5 text-base",
};

/** The pages to show: first, last, and those around the current. Always equally many. */
function pagesToShow(page: number, total: number): (number | "gap")[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "gap", total];
  if (page >= total - 3) return [1, "gap", ...[4, 3, 2, 1, 0].map((back) => total - back)];
  return [1, "gap", page - 1, page, page + 1, "gap", total];
}

export interface PaginationProps extends Omit<React.ComponentProps<"nav">, "onChange"> {
  /** The current page, from 1. With `total`, the whole control is drawn for you. */
  page?: number;
  /** Number of pages. */
  total?: number;
  onChange?: (page: number) => void;
  /** Gives each page an address, so it can be opened in a new tab and found by search engines. */
  getHref?: (page: number) => string;
  size?: Size;
}

function Pages({
  page,
  total,
  onChange,
  getHref,
  size = "md",
}: Required<Pick<PaginationProps, "page" | "total">> & PaginationProps) {
  const messages = useMessages();
  const control = (target: number, children: React.ReactNode, label?: string) => {
    const isStep = label === undefined;
    const isActive = !isStep && target === page;
    const disabled = target < 1 || target > total;
    const shared = {
      "aria-label": label,
      "aria-current": isActive ? ("page" as const) : undefined,
      className: cn(
        buttonVariants({ variant: isActive ? "outline" : "ghost" }),
        "tabular-nums",
        paginationItemSizeClass[size],
        isStep && "gap-1 @lg:px-3",
        isActive && "border-primary text-primary"
      ),
    };
    if (getHref) {
      return (
        <AppLink
          {...shared}
          href={disabled ? undefined : getHref(target)}
          aria-disabled={disabled || undefined}
          className={cn(shared.className, disabled && "pointer-events-none opacity-50")}
          onClick={() => onChange?.(target)}
        >
          {children}
        </AppLink>
      );
    }
    return (
      <button type="button" {...shared} disabled={disabled} onClick={() => onChange?.(target)}>
        {children}
      </button>
    );
  };

  return (
    <PaginationContent>
      <PaginationItem>
        {control(
          page - 1,
          <>
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span className="@max-lg:sr-only">{messages.previous}</span>
          </>
        )}
      </PaginationItem>
      {/* Little room: "Page 3 of 12" instead of a row of numbers. */}
      <PaginationItem className="text-muted-foreground px-2 text-sm tabular-nums @md:hidden">
        {messages.page(page, total)}
      </PaginationItem>
      {pagesToShow(page, total).map((item, index) => (
        <PaginationItem key={item === "gap" ? `gap-${index}` : item} className="@max-md:hidden">
          {item === "gap" ? (
            <PaginationEllipsis size={size} />
          ) : (
            control(item, item, messages.goToPage(item))
          )}
        </PaginationItem>
      ))}
      <PaginationItem>
        {control(
          page + 1,
          <>
            <span className="@max-lg:sr-only">{messages.next}</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </>
        )}
      </PaginationItem>
    </PaginationContent>
  );
}

/**
 * Page numbers. Give it `page`, `total` and `onChange` or `getHref`, or put the parts together
 * yourself.
 */
const PaginationRoot = ({
  className,
  page,
  total,
  onChange,
  getHref,
  size,
  children,
  ...props
}: PaginationProps) => {
  const messages = useMessages();
  return (
    <nav
      aria-label={messages.pagination}
      // What asks about its own width cannot get that width from what is in it. So where the
      // parent gives no width, such as a centered column, it takes the room the whole control
      // needs, and less when there is less.
      className={cn(
        "@container mx-auto flex w-full max-w-full min-w-0 justify-center [contain-intrinsic-inline-size:min(36rem,100vw_-_2rem)]",
        className
      )}
      {...props}
    >
      {total === undefined ? (
        children
      ) : (
        <Pages page={page ?? 1} total={total} onChange={onChange} getHref={getHref} size={size} />
      )}
    </nav>
  );
};
PaginationRoot.displayName = "Pagination";

const PaginationContent = ({
  className,
  ref,
  ...props
}: React.ComponentProps<"ul"> & { ref?: React.Ref<HTMLUListElement> }) => (
  <ul
    ref={ref}
    className={cn("flex flex-row flex-wrap items-center justify-center gap-1", className)}
    {...props}
  />
);
PaginationContent.displayName = "PaginationContent";

const PaginationItem = ({
  className,
  ref,
  ...props
}: React.ComponentProps<"li"> & { ref?: React.Ref<HTMLLIElement> }) => (
  <li ref={ref} className={cn("", className)} {...props} />
);
PaginationItem.displayName = "PaginationItem";

export type PaginationLinkProps = {
  isActive?: boolean;
  size?: Size;
} & React.ComponentProps<"a">;

const PaginationLink = ({ className, isActive, size = "md", ...props }: PaginationLinkProps) => (
  <AppLink
    aria-current={isActive ? "page" : undefined}
    className={cn(
      buttonVariants({ variant: isActive ? "outline" : "ghost" }),
      "tabular-nums",
      paginationItemSizeClass[size],
      isActive && "border-primary text-primary",
      className
    )}
    {...props}
  />
);
PaginationLink.displayName = "PaginationLink";

const PaginationPrevious = ({
  className,
  size,
  disabled,
  ...props
}: React.ComponentProps<"a"> & { size?: Size; disabled?: boolean }) => {
  const messages = useMessages();
  return (
    <PaginationLink
      aria-disabled={disabled || undefined}
      size={size}
      className={cn("w-auto gap-1 px-3", disabled && "pointer-events-none opacity-50", className)}
      {...props}
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      <span>{messages.previous}</span>
    </PaginationLink>
  );
};
PaginationPrevious.displayName = "PaginationPrevious";

const PaginationNext = ({
  className,
  size,
  disabled,
  ...props
}: React.ComponentProps<"a"> & { size?: Size; disabled?: boolean }) => {
  const messages = useMessages();
  return (
    <PaginationLink
      aria-disabled={disabled || undefined}
      size={size}
      className={cn("w-auto gap-1 px-3", disabled && "pointer-events-none opacity-50", className)}
      {...props}
    >
      <span>{messages.next}</span>
      <ChevronRight className="h-4 w-4" aria-hidden="true" />
    </PaginationLink>
  );
};
PaginationNext.displayName = "PaginationNext";

const PaginationEllipsis = ({
  className,
  size = "md",
  ...props
}: React.ComponentProps<"span"> & { size?: Size }) => (
  <span
    aria-hidden="true"
    className={cn("flex items-center justify-center", paginationItemSizeClass[size], className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
  </span>
);
PaginationEllipsis.displayName = "PaginationEllipsis";

export {
  PaginationRoot as Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationPrevious,
  PaginationNext,
  PaginationEllipsis,
};
