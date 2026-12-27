"use client";

import * as React from "react";
import { Star } from "lucide-react";
import { cn } from "../../lib/cn";
import { Field, focusFirstPart, type FieldProps } from "../field/Field";
import { useLocale, useMessages } from "../../lib/messages";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";

const starSizeClass: Record<Size, string> = {
  xs: "size-3",
  sm: "size-4",
  md: "size-5",
  lg: "size-6",
  xl: "size-8",
};

export interface RatingProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue">, FieldProps {
  /** Current rating value. Read-only ratings can be parts of stars, such as 4.3. */
  value?: number;
  /** The first value, when the rating keeps track of its own. */
  defaultValue?: number;
  /** Callback when value changes. */
  onChange?: (value: number) => void;
  /** Total number of stars. Defaults to 5. */
  count?: number;
  size?: Size;
  /** Color of filled stars (a text class). Defaults to gold. */
  color?: string;
  /** Prevents interaction. */
  readOnly?: boolean;
  disabled?: boolean;
  /** Form field name. */
  name?: string;
}

/** Stars to choose between, or to show a result. Arrow keys change the value. */
const Rating = ({
  className,
  value: valueProp,
  defaultValue = 0,
  onChange,
  count = 5,
  size = "md",
  color,
  readOnly = false,
  disabled = false,
  name,
  label,
  helpText,
  controlClassName,
  error,
  required,
  id,
  "aria-describedby": describedBy,
  ref,
  ...props
}: RatingProps & { ref?: React.Ref<HTMLDivElement> }) => {
  const messages = useMessages();
  const locale = useLocale();
  const groupName = React.useId();
  const [value, setValue] = useControlled(valueProp, defaultValue, onChange);
  const [hovered, setHovered] = React.useState<number | null>(null);
  const displayed = hovered ?? value;

  const star = (index: number) => {
    const fill = Math.min(Math.max(displayed - index, 0), 1);
    return (
      <span className={cn("relative block", starSizeClass[size])}>
        <Star aria-hidden="true" className="stroke-input size-full fill-none" />
        {fill > 0 && (
          <Star
            aria-hidden="true"
            className={cn(
              "absolute inset-0 size-full",
              // The darker edge makes the gold easy to see on white.
              color ? ["fill-current", color] : "stroke-warning fill-[var(--chart-4)]"
            )}
            style={fill < 1 ? { clipPath: `inset(0 ${(1 - fill) * 100}% 0 0)` } : undefined}
          />
        )}
      </span>
    );
  };
  const stars = Array.from({ length: count }, (_, index) => index);

  return (
    <Field
      as="group"
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      describedBy={describedBy}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { labelId, className: controlClass }) =>
        readOnly ? (
          <div
            ref={ref}
            id={control.id}
            role="img"
            aria-label={messages.ratingValue(value.toLocaleString(locale), count)}
            aria-describedby={control["aria-describedby"]}
            className={cn("inline-flex items-center gap-0.5 self-start", controlClass)}
            {...props}
          >
            {stars.map((index) => (
              <React.Fragment key={index}>{star(index)}</React.Fragment>
            ))}
          </div>
        ) : (
          <div
            ref={ref}
            id={control.id}
            role="radiogroup"
            aria-label={labelId ? undefined : messages.rating}
            aria-labelledby={labelId}
            aria-describedby={control["aria-describedby"]}
            aria-invalid={control["aria-invalid"]}
            aria-required={required || undefined}
            className={cn(
              "inline-flex items-center self-start",
              disabled && "opacity-50",
              controlClass
            )}
            onMouseLeave={() => setHovered(null)}
            {...(disabled ? {} : focusFirstPart)}
            {...props}
          >
            {stars.map((index) => (
              <label
                key={index}
                onMouseEnter={() => !disabled && setHovered(index + 1)}
                className={cn(
                  // Big enough to hit, without covering the star beside it.
                  "grid min-h-6 min-w-6 place-items-center rounded-sm transition-transform",
                  disabled ? "cursor-not-allowed" : "cursor-pointer",
                  "has-focus-visible:outline-ring has-focus-visible:outline-2 has-focus-visible:outline-offset-2",
                  !disabled && "motion-safe:hover:scale-110 motion-safe:active:scale-95"
                )}
              >
                <input
                  type="radio"
                  name={name ?? groupName}
                  value={index + 1}
                  checked={index + 1 === value}
                  required={required}
                  disabled={disabled}
                  onChange={() => setValue(index + 1)}
                  aria-label={messages.ratingValue(String(index + 1), count)}
                  className="sr-only"
                />
                {star(index)}
              </label>
            ))}
          </div>
        )
      }
    </Field>
  );
};
Rating.displayName = "Rating";

export { Rating };
