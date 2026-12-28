"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import ReactPhoneInput, { getCountryCallingCode, type Country } from "react-phone-number-input";

import { cn } from "../../lib/cn";
import { radiusClass, type Radius } from "../../lib/radius";
import { type Size } from "../../lib/size";
import { useControlled } from "../../lib/use-controlled";
import { useMessages } from "../../lib/messages";
import { Field, type FieldProps } from "../field/Field";
import { Input, type InputProps } from "../input/Input";

type CountryOption = {
  value?: string;
  label: string;
  divider?: boolean;
};

interface CountrySelectProps extends Omit<
  React.SelectHTMLAttributes<HTMLSelectElement>,
  "value" | "onChange" | "size"
> {
  value?: Country;
  options: CountryOption[];
  onChange?: (value?: Country) => void;
  iconComponent?: unknown;
  unicodeFlags?: boolean;
  arrowComponent?: unknown;
  getIconAspectRatio?: unknown;
  size?: Size;
  radius?: Radius;
}

const selectSizeClass: Record<Size, string> = {
  xs: "h-7 px-2 text-xs",
  sm: "h-8 px-3 text-sm",
  md: "h-10 px-3 text-sm",
  lg: "h-12 px-4 text-base",
  xl: "h-14 px-5 text-base",
};

const CountrySelect = ({
  className,
  disabled,
  options,
  onChange,
  value,
  size = "md",
  radius = "control",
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
          "border-input bg-card flex w-full appearance-none items-center border pr-9",
          selectSizeClass[size],
          radiusClass[radius],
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
  type = "tel",
  ref,
  ...props
}: InputProps & { ref?: React.Ref<HTMLInputElement> }) => (
  <Input ref={ref} type={type} className={cn("min-w-0 flex-1", className)} {...props} />
);
PhoneNumberField.displayName = "PhoneNumberField";

export interface PhoneInputProps extends FieldProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string | undefined) => void;
  defaultCountry?: string;
  placeholder?: string;
  size?: Size;
  radius?: Radius;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
}

/**
 * The label names the number field. The ref is that field.
 *
 * @beta Follows the library it is built on.
 */
const PhoneInput = ({
  className,
  defaultCountry,
  disabled,
  id,
  name,
  onChange,
  placeholder,
  size,
  radius,
  value: valueProp,
  defaultValue,
  label,
  helpText,
  controlClassName,
  error,
  required,
  ref,
}: PhoneInputProps & { ref?: React.Ref<HTMLInputElement> }) => {
  const messages = useMessages();
  const [value, setValue] = useControlled<string | undefined>(valueProp, defaultValue, onChange);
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
      {(control, { className: controlClass }) => (
        <ReactPhoneInput
          className={cn("flex w-full items-center gap-2", controlClass)}
          value={value}
          onChange={(nextValue) => setValue(nextValue)}
          defaultCountry={defaultCountry as Country | undefined}
          disabled={disabled}
          name={name}
          smartCaret={false}
          countrySelectComponent={CountrySelect}
          countrySelectProps={{
            "aria-label": messages.country,
            className: "w-36",
            size,
            radius,
          }}
          inputComponent={PhoneNumberField}
          numberInputProps={{
            ref,
            name,
            placeholder,
            size,
            radius,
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
