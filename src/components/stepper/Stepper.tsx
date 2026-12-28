"use client";

import * as React from "react";
import { Check, TriangleAlert } from "lucide-react";
import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";

export type StepStatus = "upcoming" | "current" | "completed" | "error";

export interface StepItem {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  /** Something in this step needs fixing. */
  error?: boolean;
}

const stepperSizeClass: Record<
  Size,
  { circle: string; half: string; title: string; desc: string }
> = {
  xs: { circle: "size-5 text-xs", half: "0.625rem", title: "text-xs", desc: "text-xs" },
  sm: { circle: "size-6 text-xs", half: "0.75rem", title: "text-xs", desc: "text-xs" },
  md: { circle: "size-8 text-sm", half: "1rem", title: "text-sm", desc: "text-xs" },
  lg: { circle: "size-9 text-sm", half: "1.125rem", title: "text-sm", desc: "text-sm" },
  xl: { circle: "size-10 text-base", half: "1.25rem", title: "text-base", desc: "text-sm" },
};

const circleClass: Record<StepStatus, string> = {
  completed: "border-primary bg-primary text-primary-foreground",
  current: "border-primary bg-card text-primary ring-4 ring-primary/15",
  upcoming: "border-input bg-card text-muted-foreground",
  error: "border-destructive bg-card text-destructive",
};

export interface StepperProps extends React.HTMLAttributes<HTMLElement> {
  steps: StepItem[];
  /** Zero-based index of the current active step */
  activeStep?: number;
  /** Horizontal steps turn into "Step 2 of 4" when there is little room. */
  orientation?: "horizontal" | "vertical";
  size?: Size;
  /** Makes the steps up to the current one into buttons, so people can go back. */
  onStepClick?: (index: number) => void;
}

function getStatus(step: StepItem, index: number, activeStep: number): StepStatus {
  if (step.error) return "error";
  if (index < activeStep) return "completed";
  if (index === activeStep) return "current";
  return "upcoming";
}

/** The steps of a longer task, and which one the person is on. */
function Stepper({
  steps,
  activeStep = 0,
  orientation = "horizontal",
  size = "md",
  onStepClick,
  className,
  ...props
}: StepperProps) {
  const messages = useMessages();
  const sz = stepperSizeClass[size];
  const isHorizontal = orientation === "horizontal";
  const current = Math.max(0, Math.min(activeStep, steps.length - 1));

  return (
    <nav
      aria-label={messages.progress}
      className={cn(isHorizontal && "@container", className)}
      {...props}
    >
      {isHorizontal && steps.length > 0 && (
        <div className="@md:hidden">
          <p className="text-muted-foreground text-xs">
            {messages.step(current + 1, steps.length)}
          </p>
          <p className="text-foreground font-medium">{steps[current].title}</p>
          <div aria-hidden="true" className="mt-2 flex gap-1">
            {steps.map((step, index) => (
              <span
                key={index}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-slow",
                  step.error
                    ? "bg-destructive"
                    : index <= activeStep
                      ? "bg-primary forced-colors:bg-[Highlight]"
                      : "bg-foreground/15"
                )}
              />
            ))}
          </div>
        </div>
      )}
      <ol className={cn("flex", isHorizontal ? "items-start @max-md:hidden" : "flex-col")}>
        {steps.map((step, index) => {
          const status = getStatus(step, index, activeStep);
          const isLast = index === steps.length - 1;
          const canClick = Boolean(onStepClick) && index <= activeStep;
          const content = (
            <>
              <span
                className={cn(
                  "relative z-1 flex shrink-0 items-center justify-center rounded-full border-2 font-semibold transition-[color,background-color,border-color,box-shadow] duration-slow",
                  sz.circle,
                  circleClass[status]
                )}
              >
                {status === "completed" ? (
                  <Check className="size-[55%]" aria-hidden="true" />
                ) : status === "error" ? (
                  <TriangleAlert className="size-[55%]" aria-hidden="true" />
                ) : (
                  (step.icon ?? index + 1)
                )}
              </span>
              <span className={cn("block", isHorizontal ? "mt-2 px-2 text-center" : "text-left")}>
                <span
                  className={cn(
                    "block leading-tight font-medium",
                    sz.title,
                    status === "upcoming" && "text-muted-foreground",
                    status === "error" && "text-destructive"
                  )}
                >
                  {step.title}
                  {status === "completed" && (
                    <span className="sr-only"> ({messages.completed})</span>
                  )}
                  {status === "error" && (
                    <span className="sr-only"> ({messages.needsAttention})</span>
                  )}
                </span>
                {step.description && (
                  <span className={cn("text-muted-foreground mt-0.5 block", sz.desc)}>
                    {step.description}
                  </span>
                )}
              </span>
            </>
          );
          const contentClass = cn(
            "flex",
            isHorizontal ? "w-full flex-col items-center" : "flex-row items-start gap-3"
          );

          return (
            <li
              key={index}
              aria-current={index === activeStep ? "step" : undefined}
              className={cn("relative", isHorizontal ? "min-w-0 flex-1" : !isLast && "pb-6")}
            >
              {/* From the middle of this circle to the next */}
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute transition-colors duration-slow forced-colors:bg-[CanvasText]",
                    index < activeStep ? "bg-primary" : "bg-border",
                    isHorizontal ? "left-1/2 h-0.5 w-full" : "top-0 h-full w-0.5"
                  )}
                  style={
                    isHorizontal
                      ? { top: `calc(${sz.half} - 1px)` }
                      : { left: `calc(${sz.half} - 1px)` }
                  }
                />
              )}
              {canClick ? (
                <button
                  type="button"
                  onClick={() => onStepClick?.(index)}
                  className={cn(contentClass, "focus-ring cursor-pointer rounded-md")}
                >
                  {content}
                </button>
              ) : (
                <div className={contentClass}>{content}</div>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export { Stepper };
