"use client";

import * as React from "react";
import { useMessages } from "../../lib/messages";
import { Alert } from "../alert/Alert";
import { Button } from "../button/Button";

export interface ErrorStateProps {
  /** Defaults to "Something went wrong". */
  title?: string;
  /** What happened, and what the person can do. */
  children?: React.ReactNode;
  /** Shows a "Try again" button. */
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

/** Shown in place of content that failed to load. */
function ErrorState({ title, children, onRetry, isRetrying, className }: ErrorStateProps) {
  const messages = useMessages();
  return (
    <Alert variant="destructive" title={title ?? messages.errorTitle} className={className}>
      {children}
      {onRetry && (
        <div className="mt-3">
          <Button size="sm" variant="outline" onClick={onRetry} isLoading={isRetrying}>
            {messages.retry}
          </Button>
        </div>
      )}
    </Alert>
  );
}

export interface ErrorBoundaryProps {
  children: React.ReactNode;
  /** Replaces the default ErrorState. */
  fallback?: (error: Error, retry: () => void) => React.ReactNode;
  /** Report the error, for example to Sentry. */
  onError?: (error: Error, info: React.ErrorInfo) => void;
}

/** Keeps an error in one part of the page from taking down the rest. */
class ErrorBoundary extends React.Component<ErrorBoundaryProps, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    this.props.onError?.(error, info);
  }

  retry = () => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return this.props.fallback?.(error, this.retry) ?? <ErrorState onRetry={this.retry} />;
  }
}

export { ErrorState, ErrorBoundary };
