import { cva } from "class-variance-authority";

// The look of the tabs, shared by Tabs and NavTabs. Both say which one is chosen with `data-state`.

export type TabsSize = "sm" | "md" | "lg";

export const listSizeClass: Record<TabsSize, string> = {
  sm: "min-h-8",
  md: "min-h-10",
  lg: "min-h-12",
};
export const tabsListVariants = cva(
  // More tabs than room: they scroll sideways, and the cut-off tab at the edge shows that.
  "inline-flex max-w-full items-center overflow-x-auto overscroll-x-contain [scrollbar-width:none] data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        default: "rounded-lg bg-muted p-1 text-muted-foreground",
        underline: "border-b border-border w-full gap-0",
        pills: "gap-1",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export const tabsTriggerVariants = cva(
  "inline-flex items-center justify-center whitespace-nowrap shrink-0 font-medium focus-ring-inset transition-[color,background-color,box-shadow,border-color] duration-base hover:text-foreground forced-colors:data-[state=active]:bg-[Highlight] forced-colors:data-[state=active]:text-[HighlightText] forced-colors:data-[state=active]:forced-color-adjust-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default:
          "rounded-md data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm",
        underline:
          "rounded-none border-b-2 border-transparent text-muted-foreground hover:border-border data-[state=active]:border-primary data-[state=active]:text-foreground",
        pills:
          "rounded-full text-muted-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground hover:bg-muted data-[state=active]:hover:bg-primary-hover data-[state=active]:hover:text-primary-foreground",
      },
      size: {
        sm: "px-2.5 py-1 text-xs",
        md: "px-3 py-1.5 text-sm",
        lg: "px-4 py-2 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  }
);
