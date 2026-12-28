"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { radiusClass, type Radius } from "../../lib/radius";
import { shadowClass, type ShadowSize } from "../../lib/shadow";

// ─── Card ─────────────────────────────────────────────────────────────────────

const cardVariants = cva(
  "relative flex flex-col text-card-foreground transition-[box-shadow,transform]",
  {
    variants: {
      variant: {
        /** Border + card background, no shadow (default) */
        default: "border border-border bg-card",
        /** Stronger border, no shadow, transparent-compatible */
        outlined: "border-2 border-border bg-card",
        /** No border or shadow — blends into the page background */
        ghost: "bg-transparent",
        /** Elevated appearance using a more prominent shadow */
        elevated: "border border-border bg-card",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  radius?: Radius;
  /** Box shadow. Defaults to "none", or "lg" for the elevated variant. */
  shadow?: ShadowSize;
  /**
   * @deprecated Use `href` on CardTitle, or LinkCard. This one only looks clickable: it is no link
   * and no button, so the keyboard and screen readers cannot use it.
   */
  interactive?: boolean;
}

/** Tells a CardTitle that there is a card around it, for its link to cover. */
const InCard = React.createContext(false);

/**
 * A surface with parts: header, title, content and footer. For only a border and padding, use
 * Paper.
 */
const Card = ({
  className,
  variant = "default",
  radius = "card",
  shadow,
  interactive = false,
  children,
  ref,
  ...props
}: CardProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const resolvedShadow: ShadowSize = shadow ?? (variant === "elevated" ? "lg" : "none");

  return (
    <div
      ref={ref}
      className={cn(
        cardVariants({ variant }),
        radiusClass[radius],
        shadowClass[resolvedShadow],
        interactive && "focus-ring cursor-pointer hover:-translate-y-0.5 hover:shadow-md",
        className
      )}
      // For the styles of a card that is a link, in base.css. A card that already has a large
      // shadow keeps it on hover.
      data-card=""
      data-lift={resolvedShadow === "none" || resolvedShadow === "sm" ? "" : undefined}
      {...props}
    >
      <InCard value>{children}</InCard>
    </div>
  );
};
Card.displayName = "Card";

// ─── CardImage ────────────────────────────────────────────────────────────────

export interface CardImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  /** Tailwind aspect-ratio class. Defaults to "aspect-video". */
  aspectClass?: string;
}

const CardImage = ({
  className,
  wrapperClassName,
  aspectClass = "aspect-video",
  alt = "",
  ref,
  ...props
}: CardImageProps & { wrapperClassName?: string } & { ref?: React.Ref<HTMLDivElement> }) => (
  <div
    ref={ref}
    className={cn("overflow-hidden rounded-t-[inherit]", aspectClass, wrapperClassName)}
  >
    <img
      alt={alt}
      loading="lazy"
      className={cn("h-full w-full object-cover", className)}
      {...props}
    />
  </div>
);
CardImage.displayName = "CardImage";

// ─── CardHeader ───────────────────────────────────────────────────────────────

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional node rendered flush-right in the header row (e.g. a menu trigger). */
  actions?: React.ReactNode;
}

const CardHeader = ({
  className,
  actions,
  children,
  ref,
  ...props
}: CardHeaderProps & { ref?: React.Ref<HTMLDivElement> }) => (
  <div ref={ref} className={cn("flex items-start justify-between gap-4 p-6", className)} {...props}>
    <div className="flex flex-col space-y-1">{children}</div>
    {actions && <div className="shrink-0">{actions}</div>}
  </div>
);
CardHeader.displayName = "CardHeader";

// ─── CardTitle ────────────────────────────────────────────────────────────────

type HeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  /** Heading level rendered in the DOM. Defaults to "h3". */
  as?: HeadingLevel;
  /**
   * Makes the whole card one link, named by the title. Buttons and links elsewhere in the card
   * still work. Outside a Card, only the title is the link.
   */
  href?: string;
}

const CardTitle = ({
  className,
  as: Tag = "h3",
  href,
  children,
  ref,
  ...props
}: CardTitleProps & { ref?: React.Ref<HTMLHeadingElement> }) => {
  const inCard = React.useContext(InCard);
  return (
    <Tag
      ref={ref}
      className={cn("text-lg leading-tight font-semibold tracking-tight", className)}
      {...props}
    >
      {href === undefined ? (
        children
      ) : inCard ? (
        // The link covers the card, so a click anywhere follows it, and it is still one link.
        // It covers the nearest element with a position, which is the card unless something
        // between them has one.
        <AppLink
          href={href}
          data-card-link=""
          className="outline-none after:absolute after:inset-0 after:rounded-[inherit]"
        >
          {children}
        </AppLink>
      ) : (
        <AppLink href={href} className="focus-ring rounded-sm">
          {children}
        </AppLink>
      )}
    </Tag>
  );
};
CardTitle.displayName = "CardTitle";

// ─── CardDescription ──────────────────────────────────────────────────────────

const CardDescription = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement> & { ref?: React.Ref<HTMLParagraphElement> }) => (
  <p ref={ref} className={cn("text-muted-foreground text-sm", className)} {...props} />
);
CardDescription.displayName = "CardDescription";

// ─── CardContent ──────────────────────────────────────────────────────────────

const CardContent = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { ref?: React.Ref<HTMLDivElement> }) => (
  <div ref={ref} className={cn("flex-1 px-6 pb-6", className)} {...props} />
);
CardContent.displayName = "CardContent";

// ─── CardFooter ───────────────────────────────────────────────────────────────

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How to justify footer content. Defaults to "start". */
  justify?: "start" | "end" | "between" | "center";
}

const justifyClass: Record<NonNullable<CardFooterProps["justify"]>, string> = {
  start: "justify-start",
  end: "justify-end",
  between: "justify-between",
  center: "justify-center",
};

const CardFooter = ({
  className,
  justify = "start",
  ref,
  ...props
}: CardFooterProps & { ref?: React.Ref<HTMLDivElement> }) => (
  <div
    ref={ref}
    className={cn("flex items-center gap-2 px-6 pb-6", justifyClass[justify], className)}
    {...props}
  />
);
CardFooter.displayName = "CardFooter";

// ─── Exports ──────────────────────────────────────────────────────────────────

export { Card, CardImage, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
