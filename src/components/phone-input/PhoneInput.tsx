"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import ReactPhoneInput, { getCountryCallingCode, type Country } from "react-phone-number-input";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { Field, type FieldProps } from "../field/Field";
import { Input } from "../input/Input";

type CountryOption = {
  value?: string;
  label: string;
  divider?: boolean;
};

interface CountrySelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange"
> {
  value?: Country;
  options: CountryOption[];
  onChange?: (value?: Country) => void;
  iconComponent?: unknown;
  unicodeFlags?: boolean;
  arrowComponent?: unknown;
  getIconAspectRatio?: unknown;
}

const CountrySelect = ({
  className,
  disabled,
  options,
  onChange,
  value,
  iconComponent: _iconComponent,
  unicodeFlags: _unicodeFlags,
  arrowComponent: _arrowComponent,
  getIconAspectRatio: _getIconAspectRatio,
  ref,
  ...props
}: CountrySelectProps & { ref?: React.Ref<HTMLSelectElement> }) => {
  const handleChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const nextValue = event.target.value;
    onChange?.(nextValue === "ZZ" ? undefined : (nextValue as Country));
  };

  return (
    <div className={cn("relative shrink-0", className)}>
      <select
        ref={ref}
        value={value ?? "ZZ"}
        onChange={handleChange}
        disabled={disabled}
        className={cn(
          "border-input bg-card rounded-control flex h-10 w-full appearance-none items-center border px-3 pr-9 text-sm",
          "duration-base transition-colors",
          "focus-ring",
          "disabled:cursor-not-allowed disabled:opacity-50"
        )}
        {...props}
      >
        {options.map((option) => {
          if (option.divider) {
            return (
              <option key={`divider-${option.label}`} disabled value="|">
                ──────────
              </option>
            );
          }

          const countryCode = option.value as Country | undefined;
          const callingCode = countryCode ? ` (+${getCountryCallingCode(countryCode)})` : "";

          return (
            <option key={option.value ?? "ZZ"} value={option.value ?? "ZZ"}>
              {`${option.label}${callingCode}`}
            </option>
          );
        })}
      </select>
      <ChevronDown
        aria-hidden="true"
        className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
      />
    </div>
  );
};
CountrySelect.displayName = "PhoneInputCountrySelect";

const PhoneNumberField = ({
  className,
  size: _size,
  type = "tel",
  ref,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { ref?: React.Ref<HTMLInputElement> }) => (
  <Input ref={ref} type={type} className={cn("min-w-0 flex-1", className)} {...props} />
);
PhoneNumberField.displayName = "PhoneNumberField";

export interface PhoneInputProps extends FieldProps {
  value?: string;
  onChange?: (value: string | undefined) => void;
  defaultCountry?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
}

/** The label names the number field. The ref is that field. */
const PhoneInput = ({
  className,
  defaultCountry,
  disabled,
  id,
  name,
  onChange,
  placeholder,
  value,
  label,
  helpText,
  error,
  required,
  ref,
}: PhoneInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  return (
    <Field id={id} label={label} helpText={helpText} error={error} required={required}>
      {(control) => (
        <ReactPhoneInput
          className={cn("flex w-full items-center gap-2", className)}
          value={value}
          onChange={(nextValue) => onChange?.(nextValue)}
          defaultCountry={defaultCountry as Country | undefined}
          disabled={disabled}
          name={name}
          smartCaret={false}
          countrySelectComponent={CountrySelect}
          countrySelectProps={{
            "aria-label": messages.country,
            className: "w-36",
          }}
          inputComponent={PhoneNumberField}
          numberInputProps={{
            ref,
            name,
            placeholder,
            error: Boolean(error),
            "aria-label": label ? undefined : messages.phoneNumber,
            ...control,
          }}
        />
      )}
    </Field>
  );
};
PhoneInput.displayName = "PhoneInput";

export { PhoneInput };
