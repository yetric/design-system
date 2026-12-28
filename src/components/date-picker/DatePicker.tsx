"use client";

import * as React from "react";
import { CalendarDays } from "lucide-react";
import { DayPicker, getDefaultClassNames, type Matcher } from "react-day-picker";

import { cn } from "../../lib/cn";
import { type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { Field, type FieldControlProps, type FieldProps } from "../field/Field";
import { useDateLocale } from "../../lib/date-locale";
import { dayFormatter, toDate, toPlainDate, type DateInput } from "../../lib/plain-date";
import { useMessages, useLocale } from "../../lib/messages";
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

const LONG: Intl.DateTimeFormatOptions = { dateStyle: "long" };

export interface DatePickerProps extends FieldProps {
  id?: string;
  /** Sends the value with a form, as `2027-03-01`. */
  name?: string;
  /** The button that opens the calendar. */
  ref?: React.Ref<HTMLButtonElement>;
  /** A `Date`, or the day as text such as "2027-03-01", which is the same day in every time zone. */
  value?: DateInput;
  defaultValue?: DateInput;
  /** `text` is the day as "2027-03-01", or "" when nothing is chosen. */
  onChange?: (date: Date | undefined, text: string) => void;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  /** How the chosen day is written, as options for `Intl.DateTimeFormat`. */
  format?: Intl.DateTimeFormatOptions;
  disabled?: boolean;
  minDate?: DateInput;
  maxDate?: DateInput;
  className?: string;
}

/** A field for choosing one day from a calendar. */
export function DatePicker(props: DatePickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    placeholder,
    size = "md",
    radius = "control",
    format = LONG,
    disabled = false,
    minDate: minInput,
    maxDate: maxInput,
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
  const messages = useMessages();
  const locale = useDateLocale();
  const language = useLocale();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const [open, setOpen] = React.useState(false);
  const [internalValue, setInternalValue] = React.useState<DateInput | undefined>(
    value ?? defaultValue
  );
  // An app may use undefined for "nothing chosen", so remember whether a value was ever given.
  const [isControlled, setIsControlled] = React.useState(value !== undefined);
  if (value !== undefined && !isControlled) setIsControlled(true);

  const selectedValue = toDate(isControlled ? value : internalValue);
  // As text, so that a new Date for the same day is not a new limit.
  const minText = toDate(minInput) && toPlainDate(toDate(minInput)!);
  const maxText = toDate(maxInput) && toPlainDate(toDate(maxInput)!);
  const minDate = React.useMemo(() => toDate(minText), [minText]);
  const maxDate = React.useMemo(() => toDate(maxText), [maxText]);
  // As text, since the options are often written in place and so new each time.
  const formatText = JSON.stringify(format);
  const formatter = React.useMemo(
    () =>
      dayFormatter(language, formatText === undefined ? undefined : JSON.parse(formatText), LONG),
    [language, formatText]
  );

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
    (selectedDate: Date | undefined) => {
      if (!isControlled) {
        setInternalValue(selectedDate);
      }
      onChange?.(selectedDate, selectedDate ? toPlainDate(selectedDate) : "");

      if (selectedDate) {
        setOpen(false);
      }
    },
    [isControlled, onChange]
  );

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
              !selectedValue && "text-muted-foreground",
              error ? "border-destructive" : "border-input",
              controlClass
            )}
            leftIcon={<CalendarDays className="h-4 w-4" />}
          >
            <span id={`${id}-value`}>
              {selectedValue ? formatter.format(selectedValue) : (placeholder ?? messages.pickDate)}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <DayPicker
            autoFocus
            mode="single"
            locale={locale}
            selected={selectedValue}
            onSelect={handleSelect}
            disabled={disabledDays}
            startMonth={minDate}
            endMonth={maxDate}
            defaultMonth={selectedValue ?? minDate ?? maxDate}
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
        <input type="hidden" name={name} value={selectedValue ? toPlainDate(selectedValue) : ""} />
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
