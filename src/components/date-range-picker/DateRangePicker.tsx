"use client";

import * as React from "react";
import { format as formatDate, type Locale } from "date-fns";
import { CalendarDays } from "lucide-react";
import {
  DayPicker,
  getDefaultClassNames,
  type DateRange as DayPickerDateRange,
  type Matcher,
} from "react-day-picker";

import { cn } from "../../lib/cn";
import { type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Field, type FieldControlProps, type FieldProps } from "../field/Field";
import { useDateLocale } from "../../lib/date-locale";
import { useMessages } from "../../lib/messages";
import { Button } from "../button/Button";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/Popover";

const defaultClassNames = getDefaultClassNames();
const calendarClassNames = {
  ...defaultClassNames,
  root: cn(defaultClassNames.root, "rounded-md bg-card p-3 text-card-foreground"),
  month_caption: cn(defaultClassNames.month_caption, "mb-4 text-sm font-medium"),
  weekdays: cn(defaultClassNames.weekdays, "text-muted-foreground"),
  weekday: cn(defaultClassNames.weekday, "text-xs font-medium"),
  button_previous: cn(
    defaultClassNames.button_previous,
    "rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
  ),
  button_next: cn(
    defaultClassNames.button_next,
    "rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
  ),
  day_button: cn(
    defaultClassNames.day_button,
    "rounded-md text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-ring"
  ),
};

const calendarStyles = {
  "--rdp-accent-color": "hsl(var(--primary))",
  "--rdp-accent-background-color": "hsl(var(--accent))",
  "--rdp-range_middle-background-color": "hsl(var(--accent))",
  "--rdp-range_middle-color": "hsl(var(--accent-foreground))",
  "--rdp-range_start-color": "hsl(var(--primary-foreground))",
  "--rdp-range_end-color": "hsl(var(--primary-foreground))",
  "--rdp-range_start-date-background-color": "hsl(var(--primary))",
  "--rdp-range_end-date-background-color": "hsl(var(--primary))",
  "--rdp-today-color": "hsl(var(--primary))",
  "--rdp-day_button-border-radius": "var(--radius)",
  "--rdp-day_button-border": "1px solid transparent",
} as React.CSSProperties;

export interface DateRange {
  from?: Date;
  to?: Date;
}

export interface DateRangePickerProps extends FieldProps {
  id?: string;
  /** Sends the value with a form, as `2027-03-01/2027-03-31`. */
  name?: string;
  /** The button that opens the calendar. */
  ref?: React.Ref<HTMLButtonElement>;
  value?: DateRange;
  defaultValue?: DateRange;
  onChange?: (range: DateRange | undefined) => void;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  format?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  className?: string;
}

function formatRangeValue(value: DateRange | undefined, displayFormat: string, locale: Locale) {
  if (value?.from && value.to) {
    return `${formatDate(value.from, displayFormat, { locale })} – ${formatDate(value.to, displayFormat, { locale })}`;
  }

  if (value?.from) {
    return `${formatDate(value.from, displayFormat, { locale })} –`;
  }

  return undefined;
}

/** A field for choosing a first and a last day from a calendar. */
export function DateRangePicker(props: DateRangePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    placeholder,
    size = "md",
    radius = "control",
    format = "PP",
    disabled = false,
    minDate,
    maxDate,
    label,
    helpText,
    controlClassName,
    error,
    required,
    id: idProp,
    name,
    ref,
    className,
  } = props;
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const messages = useMessages();
  const locale = useDateLocale();
  const [open, setOpen] = React.useState(false);
  const [internalValue, setInternalValue] = React.useState<DateRange | undefined>(
    value ?? defaultValue
  );
  // An app may use undefined for "nothing chosen", so remember whether a value was ever given.
  const [isControlled, setIsControlled] = React.useState(value !== undefined);
  if (value !== undefined && !isControlled) setIsControlled(true);

  const selectedValue = isControlled ? value : internalValue;

  const disabledDays = React.useMemo<Matcher[] | undefined>(() => {
    const matchers: Matcher[] = [];

    if (minDate) {
      matchers.push({ before: minDate });
    }

    if (maxDate) {
      matchers.push({ after: maxDate });
    }

    return matchers.length > 0 ? matchers : undefined;
  }, [maxDate, minDate]);

  const handleSelect = React.useCallback(
    (selectedRange: DayPickerDateRange | undefined) => {
      if (!selectedRange) {
        if (!isControlled) {
          setInternalValue(undefined);
        }
        onChange?.(undefined);
        return;
      }

      const nextValue = { from: selectedRange.from, to: selectedRange.to };

      if (!isControlled) {
        setInternalValue(nextValue);
      }
      onChange?.(nextValue);

      if (
        selectedRange.from &&
        selectedRange.to &&
        selectedRange.from.getTime() !== selectedRange.to.getTime()
      ) {
        setOpen(false);
      }
    },
    [isControlled, onChange]
  );

  const displayValue = formatRangeValue(selectedValue, format, locale);
  const selectedRange = selectedValue?.from
    ? { from: selectedValue.from, to: selectedValue.to }
    : undefined;

  const picker = (
    control: FieldControlProps,
    labelId: string | undefined,
    controlClass: string | undefined
  ) => (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            ref={ref}
            id={id}
            type="button"
            // The label alone would hide the chosen date from screen readers.
            aria-labelledby={
              labelId ? `${labelId} ${id}-value${required ? ` ${id}-required` : ""}` : undefined
            }
            aria-describedby={control["aria-describedby"]}
            // A button cannot be aria-invalid. This is for finding the first field with an error.
            data-error={Boolean(error) || undefined}
            variant="outline"
            size={size}
            radius={radius}
            disabled={disabled}
            className={cn(
              "bg-card justify-start text-left font-normal",
              !displayValue && "text-muted-foreground",
              error ? "border-destructive" : "border-input",
              controlClass
            )}
            leftIcon={<CalendarDays className="h-4 w-4" />}
          >
            <span id={`${id}-value`}>{displayValue ?? placeholder ?? messages.pickDateRange}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <DayPicker
            autoFocus
            mode="range"
            locale={locale}
            selected={selectedRange}
            onSelect={handleSelect}
            disabled={disabledDays}
            startMonth={minDate}
            endMonth={maxDate}
            defaultMonth={selectedValue?.from ?? minDate ?? maxDate}
            classNames={calendarClassNames}
            style={calendarStyles}
          />
        </PopoverContent>
      </Popover>
      {required && label && (
        // A button cannot be aria-required, so it is part of the name.
        <span id={`${id}-required`} hidden>
          {messages.required}
        </span>
      )}
      {name && !disabled && (
        <input
          type="hidden"
          name={name}
          value={
            selectedValue?.from
              ? `${formatDate(selectedValue.from, "yyyy-MM-dd")}/${selectedValue.to ? formatDate(selectedValue.to, "yyyy-MM-dd") : ""}`
              : ""
          }
        />
      )}
    </>
  );

  return (
    <Field
      id={id}
      label={label}
      helpText={helpText}
      error={error}
      required={required}
      size={size}
      className={className}
      controlClassName={controlClassName}
    >
      {(control, { labelId, className: controlClass }) => picker(control, labelId, controlClass)}
    </Field>
  );
}
