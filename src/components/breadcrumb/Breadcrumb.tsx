"use client";

import * as React from "react";
import { ChevronRight, MoreHorizontal } from "lucide-react";
import { Slot } from "@radix-ui/react-slot";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { AppLink } from "../../lib/link";

// Context so the root separator prop flows down to BreadcrumbSeparator
const BreadcrumbContext = React.createContext<{ separator?: React.ReactNode }>({});

/** The way from the start page to this one, as links. */
const Breadcrumb = ({
  separator,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<"nav"> & { separator?: React.ReactNode } & {
  ref?: React.Ref<HTMLElement>;
}) => {
  const messages = useMessages();
  return (
    <BreadcrumbContext.Provider value={{ separator }}>
      <nav ref={ref} aria-label={messages.breadcrumb} {...props} />
    </BreadcrumbContext.Provider>
  );
};
Breadcrumb.displayName = "Breadcrumb";

const BreadcrumbList = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<"ol"> & { ref?: React.Ref<HTMLOListElement> }) => (
  <ol
    ref={ref}
    className={cn(
      "text-muted-foreground flex flex-wrap items-center gap-1.5 text-sm break-words sm:gap-2.5",
      className
    )}
    {...props}
  />
);
BreadcrumbList.displayName = "BreadcrumbList";

const BreadcrumbItem = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<"li"> & { ref?: React.Ref<HTMLLIElement> }) => (
  <li ref={ref} className={cn("inline-flex items-center gap-1.5", className)} {...props} />
);
BreadcrumbItem.displayName = "BreadcrumbItem";

const BreadcrumbLink = ({
  className,
  asChild,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<"a"> & { asChild?: boolean } & {
  ref?: React.Ref<HTMLAnchorElement>;
}) => {
  const Comp = asChild ? Slot : AppLink;
  return (
    <Comp
      ref={ref}
      className={cn("hover:text-foreground transition-colors", className)}
      {...props}
    />
  );
};
BreadcrumbLink.displayName = "BreadcrumbLink";

const BreadcrumbPage = ({
  className,
  ref,
  ...props
}: React.ComponentPropsWithoutRef<"span"> & { ref?: React.Ref<HTMLSpanElement> }) => (
  <span
    ref={ref}
    aria-current="page"
    className={cn("text-foreground font-normal", className)}
    {...props}
  />
);
BreadcrumbPage.displayName = "BreadcrumbPage";

const BreadcrumbSeparator = ({ children, className, ...props }: React.ComponentProps<"li">) => {
  const ctx = React.useContext(BreadcrumbContext);
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn("[&>svg]:h-3.5 [&>svg]:w-3.5", className)}
      {...props}
    >
      {children ?? ctx.separator ?? <ChevronRight />}
    </li>
  );
};
BreadcrumbSeparator.displayName = "BreadcrumbSeparator";

const BreadcrumbEllipsis = ({ className, ...props }: React.ComponentProps<"span">) => (
  <span
    role="presentation"
    aria-hidden="true"
    className={cn("flex h-9 w-9 items-center justify-center", className)}
    {...props}
  >
    <MoreHorizontal className="h-4 w-4" />
    <span className="sr-only">More</span>
  </span>
);
BreadcrumbEllipsis.displayName = "BreadcrumbEllipsis";

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
};
export type BreadcrumbProps = React.ComponentPropsWithoutRef<typeof Breadcrumb>;
export type BreadcrumbListProps = React.ComponentPropsWithoutRef<typeof BreadcrumbList>;
export type BreadcrumbItemProps = React.ComponentPropsWithoutRef<typeof BreadcrumbItem>;
export type BreadcrumbLinkProps = React.ComponentPropsWithoutRef<typeof BreadcrumbLink>;
export type BreadcrumbPageProps = React.ComponentPropsWithoutRef<typeof BreadcrumbPage>;
