import * as React from "react";
import { cn } from "../../lib/cn";
import { AppLink } from "../../lib/link";
import { Paper, type PaperProps } from "../paper/Paper";

export interface LinkCardProps extends Omit<PaperProps, "title"> {
  href: string;
  /** The link text. It names the card for screen readers. */
  title: React.ReactNode;
  /** A line below the title. */
  description?: React.ReactNode;
  /** Heading level for the title. Defaults to 3. */
  level?: 2 | 3 | 4;
}

/**
 * A card where the whole surface is one link. Buttons and links in `children` still work: give them
 * `className="relative"` or wrap them in `<Box style={{ position: "relative" }}>`.
 */
const LinkCard = React.forwardRef<HTMLElement, LinkCardProps>(
  ({ href, title, description, level = 3, className, children, ...props }, ref) => {
    const Title: React.ElementType = `h${level}`;
    return (
      <Paper
        ref={ref}
        className={cn(
          "hover:border-primary outline-ring relative transition-[border-color,box-shadow] hover:shadow-md has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2",
          className
        )}
        {...props}
      >
        <Title className="font-semibold">
          <AppLink href={href} className="outline-none after:absolute after:inset-0">
            {title}
          </AppLink>
        </Title>
        {description && <p className="text-muted-foreground mt-1 text-sm">{description}</p>}
        {children}
      </Paper>
    );
  }
);
LinkCard.displayName = "LinkCard";

export { LinkCard };
