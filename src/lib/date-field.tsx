import { Label } from "../components/label/Label";

export interface DateFieldProps {
  label?: string;
  helpText?: string;
  error?: string | boolean;
  required?: boolean;
  id?: string;
}

/** Label, help text and error around a date button. The button is described by `${id}-note`. */
export function DateField({
  id,
  label,
  helpText,
  error,
  required,
  children,
}: DateFieldProps & { children: React.ReactNode }) {
  const errorText = typeof error === "string" ? error : undefined;
  if (!label && !helpText && !errorText) return children;
  return (
    <div className="flex flex-col">
      {label && (
        <Label id={`${id}-label`} htmlFor={id} required={required} className="mb-1.5">
          {label}
        </Label>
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
