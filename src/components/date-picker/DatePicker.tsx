"use client";

import * as React from "react";
import { format as formatDate } from "date-fns";
import { CalendarDays } from "lucide-react";
import { DayPicker, getDefaultClassNames, type Matcher } from "react-day-picker";

import { cn } from "../../lib/cn";
import { useDateLocale } from "../../lib/date-locale";
import { useMessages } from "../../lib/messages";
import { Button } from "../button/Button";
import { Label } from "../label/Label";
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
    "rounded-md text-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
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

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date | undefined) => void;
  placeholder?: string;
  format?: string;
  disabled?: boolean;
  minDate?: Date;
  maxDate?: Date;
  label?: string;
  helpText?: string;
  error?: string | boolean;
  required?: boolean;
  id?: string;
  className?: string;
}

export function DatePicker(props: DatePickerProps) {
  const {
    value,
    onChange,
    placeholder,
    format = "PPP",
    disabled = false,
    minDate,
    maxDate,
    label,
    helpText,
    error,
    required,
    id: idProp,
    className,
  } = props;
  const messages = useMessages();
  const locale = useDateLocale();
  const generatedId = React.useId();
  const id = idProp ?? generatedId;
  const noteId = typeof error === "string" || helpText ? `${id}-note` : undefined;
  const [open, setOpen] = React.useState(false);
  const [internalValue, setInternalValue] = React.useState<Date | undefined>(value);
  const isControlled = Object.prototype.hasOwnProperty.call(props, "value");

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
    (selectedDate: Date | undefined) => {
      if (!isControlled) {
        setInternalValue(selectedDate);
      }
      onChange?.(selectedDate);

      if (selectedDate) {
        setOpen(false);
      }
    },
    [isControlled, onChange]
  );

  const picker = (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          type="button"
          // The label alone would hide the chosen date from screen readers.
          aria-labelledby={label ? `${id}-label ${id}-value` : undefined}
          aria-describedby={noteId}
          variant="outline"
          disabled={disabled}
          className={cn(
            "bg-card justify-start text-left font-normal",
            !selectedValue && "text-muted-foreground",
            error ? "border-destructive" : "border-input",
            className
          )}
          leftIcon={<CalendarDays className="h-4 w-4" />}
        >
          <span id={`${id}-value`}>
            {selectedValue
              ? formatDate(selectedValue, format, { locale })
              : (placeholder ?? messages.pickDate)}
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
  );

  if (!label && !noteId) return picker;
  return (
    <div className="flex flex-col">
      {label && (
        <Label id={`${id}-label`} htmlFor={id} required={required} className="mb-1.5">
          {label}
        </Label>
      )}
      {picker}
      {typeof error === "string" ? (
        <p id={noteId} role="alert" className="text-destructive mt-1 text-xs">
          {error}
        </p>
      ) : (
        helpText && (
          <p id={noteId} className="text-muted-foreground mt-1 text-xs">
            {helpText}
          </p>
        )
      )}
    </div>
  );
}
