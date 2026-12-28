"use client";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { Alert } from "../alert/Alert";
import { Button } from "../button/Button";
import { Input } from "../input/Input";
import { PasswordInput } from "../password-input/PasswordInput";
import { emailError, useAuthForm } from "./use-auth-form";

export interface SignupFormProps {
  onSubmit: (values: { name: string; email: string; password: string }) => void | Promise<void>;
  onLoginClick?: () => void;
  isLoading?: boolean;
  /** @deprecated Use `isLoading`. */
  loading?: boolean;
  error?: string;
  /** Shortest allowed password. Defaults to 8. */
  minPasswordLength?: number;
  className?: string;
}

/**
 * A form for creating an account.
 *
 * @beta Parts are missing, such as password reset.
 */
const SignupForm = ({
  onSubmit,
  onLoginClick,
  isLoading = false,
  loading = isLoading,
  error,
  minPasswordLength = 8,
  className,
}: SignupFormProps) => {
  const messages = useMessages();
  const { field, handleSubmit } = useAuthForm(
    { name: "", email: "", password: "" },
    (values) => ({
      name: values.name.trim() ? undefined : messages.nameRequired,
      email: emailError(values.email, messages),
      password: !values.password
        ? messages.passwordRequired
        : values.password.length < minPasswordLength
          ? messages.passwordTooShort(minPasswordLength)
          : undefined,
    }),
    onSubmit
  );

  return (
    <form
      className={cn("flex w-full max-w-sm flex-col gap-5", className)}
      noValidate
      onSubmit={handleSubmit}
    >
      {error && <Alert variant="destructive">{error}</Alert>}
      <Input
        {...field("name")}
        label={messages.fullName}
        autoComplete="name"
        disabled={loading}
        required
      />
      <Input
        {...field("email")}
        label={messages.email}
        type="email"
        placeholder={messages.emailPlaceholder}
        autoComplete="email"
        disabled={loading}
        required
      />
      <PasswordInput
        {...field("password")}
        label={messages.password}
        helpText={messages.passwordRule(minPasswordLength)}
        autoComplete="new-password"
        disabled={loading}
        required
      />
      <Button type="submit" fullWidth isLoading={loading} loadingText={messages.creatingAccount}>
        {messages.createAccount}
      </Button>
      {onLoginClick && (
        <div className="flex justify-center">
          <Button type="button" variant="ghost" size="sm" onClick={onLoginClick} disabled={loading}>
            {messages.haveAccount}
          </Button>
        </div>
      )}
    </form>
  );
};

SignupForm.displayName = "SignupForm";

export { SignupForm };
