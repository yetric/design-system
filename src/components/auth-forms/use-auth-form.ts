import * as React from "react";
import { type Messages } from "../../lib/messages";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const emailError = (email: string, messages: Messages) =>
  !email.trim()
    ? messages.emailRequired
    : emailPattern.test(email.trim())
      ? undefined
      : messages.emailInvalid;

/**
 * State for a short form. Errors show after a field is left or the form is sent, and go away as
 * soon as they are fixed. After a failed attempt, focus moves to the first field with an error.
 */
export function useAuthForm<T extends Record<string, string>>(
  empty: T,
  validate: (values: T) => { [K in keyof T]?: string },
  onSubmit: (values: T) => void | Promise<void>
) {
  const [values, setValues] = React.useState(empty);
  const [touched, setTouched] = React.useState<{ [K in keyof T]?: boolean }>({});
  const errors = validate(values);

  const field = (name: keyof T & string) => ({
    name,
    value: values[name],
    error: touched[name] ? errors[name] : undefined,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    // Passing through an empty field is no mistake yet.
    onBlur: () => values[name] && setTouched((current) => ({ ...current, [name]: true })),
  });

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    setTouched(
      Object.fromEntries(Object.keys(values).map((name) => [name, true])) as typeof touched
    );
    const firstWrong = Object.keys(values).find((name) => errors[name]);
    if (firstWrong) {
      form.querySelector<HTMLInputElement>(`[name="${firstWrong}"]`)?.focus();
      return;
    }
    await onSubmit(values);
  };

  return { field, handleSubmit };
}
