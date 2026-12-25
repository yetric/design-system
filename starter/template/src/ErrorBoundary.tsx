import { Component } from "react";
import { ErrorState } from "@yetric/ui";

/** Shown when a page fails to load or crashes. The header and menu still work. */
export class ErrorBoundary extends Component<{ children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  // Send the error to your error tracker here.
  componentDidCatch(error: unknown) {
    console.error(error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <ErrorState onRetry={() => window.location.reload()}>Sidan kunde inte visas.</ErrorState>
    );
  }
}
