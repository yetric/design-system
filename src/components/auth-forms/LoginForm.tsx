"use client";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { Alert } from "../alert/Alert";
import { Button } from "../button/Button";
import { Input } from "../input/Input";
import { PasswordInput } from "../password-input/PasswordInput";
import { emailError, useAuthForm } from "./use-auth-form";

export interface LoginFormProps {
  onSubmit: (values: { email: string; password: string }) => void | Promise<void>;
  onForgotPassword?: () => void;
  onSignupClick?: () => void;
  isLoading?: boolean;
  /** @deprecated Use `isLoading`. */
  loading?: boolean;
  error?: string;
  className?: string;
}

/**
 * A form for signing in.
 *
 * @beta Parts are missing, such as password reset.
 */
const LoginForm = ({
  onSubmit,
  onForgotPassword,
  onSignupClick,
  isLoading = false,
  loading = isLoading,
  error,
  className,
}: LoginFormProps) => {
  const messages = useMessages();
  const { field, handleSubmit } = useAuthForm(
    { email: "", password: "" },
    (values) => ({
      email: emailError(values.email, messages),
      // No rule about length: an old account may have a shorter password.
      password: values.password ? undefined : messages.passwordRequired,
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
        {...field("email")}
        label={messages.email}
        type="email"
        placeholder={messages.emailPlaceholder}
        // "username" is what password managers look for beside a password.
        autoComplete="username"
        disabled={loading}
        required
      />
      <PasswordInput {...field("password")} label={messages.password} disabled={loading} required />
      <Button type="submit" fullWidth isLoading={loading} loadingText={messages.loggingIn}>
        {messages.logIn}
      </Button>
      {(onForgotPassword || onSignupClick) && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          {onForgotPassword ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onForgotPassword}
              disabled={loading}
            >
              {messages.forgotPassword}
            </Button>
          ) : (
            <span />
          )}
          {onSignupClick && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onSignupClick}
              disabled={loading}
            >
              {messages.createAccount}
            </Button>
          )}
        </div>
      )}
    </form>
  );
};

LoginForm.displayName = "LoginForm";

export { LoginForm };
