import * as React from "react";
import { cn } from "../../lib/cn";

export interface DescriptionListProps extends React.HTMLAttributes<HTMLDListElement> {
  /** What is known about one thing. Items with no value show a dash. */
  items: { label: string; value: React.ReactNode }[];
  /** "stacked" puts each value below its label. Defaults to beside it, when there is room. */
  layout?: "beside" | "stacked";
  /** Lines between the rows. Defaults to true. */
  divided?: boolean;
}

/** Facts with labels, such as the details of an order. */
const DescriptionList = React.forwardRef<HTMLDListElement, DescriptionListProps>(
  ({ items, layout = "beside", divided = true, className, ...props }, ref) => (
    <div className="@container w-full">
      <dl
        ref={ref}
        className={cn("text-sm", divided && "divide-border divide-y", className)}
        {...props}
      >
        {items.map(({ label, value }) => (
          <div
            key={label}
            className={cn(
              divided ? "py-3 first:pt-0 last:pb-0" : "py-1.5",
              layout === "beside" && "@sm:grid @sm:grid-cols-[minmax(8rem,1fr)_2fr] @sm:gap-4"
            )}
          >
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-foreground min-w-0 font-medium wrap-break-word">
              {value === undefined || value === null || value === "" ? "–" : value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
);
DescriptionList.displayName = "DescriptionList";

export { DescriptionList };
