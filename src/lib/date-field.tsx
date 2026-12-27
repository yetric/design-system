import { Label } from "../components/label/Label";
import { useMessages } from "./messages";

export interface DateFieldProps {
  label?: string;
  helpText?: string;
  error?: string | boolean;
  required?: boolean;
  id?: string;
}

/** The label alone would hide the chosen date from screen readers. */
export const dateButtonName = (id: string, { label, required }: DateFieldProps) =>
  label ? `${id}-label ${id}-value${required ? ` ${id}-required` : ""}` : undefined;

/**
 * Label, help text and error around a date button. The button is named by `dateButtonName` and
 * described by `${id}-note`.
 */
export function DateField({
  id,
  label,
  helpText,
  error,
  required,
  children,
}: DateFieldProps & { children: React.ReactNode }) {
  const messages = useMessages();
  const errorText = typeof error === "string" ? error : undefined;
  if (!label && !helpText && !errorText) return children;
  return (
    <div className="flex flex-col">
      {label && (
        <Label id={`${id}-label`} htmlFor={id} required={required} className="mb-1.5">
          {label}
        </Label>
      )}
      {required && (
        // A button cannot be aria-required, so it is part of the name.
        <span id={`${id}-required`} hidden>
          {messages.required}
        </span>
      )}
      {children}
      {errorText ? (
        <p id={`${id}-note`} role="alert" className="text-destructive mt-1 text-xs">
          {errorText}
        </p>
      ) : (
        helpText && (
          <p id={`${id}-note`} className="text-muted-foreground mt-1 text-xs">
            {helpText}
          </p>
        )
      )}
    </div>
  );
}
