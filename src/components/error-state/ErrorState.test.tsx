import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary, ErrorState } from "./ErrorState";

describe("ErrorState", () => {
  it("says that something went wrong", () => {
    render(<ErrorState>The orders could not be loaded.</ErrorState>);
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Something went wrong");
    expect(alert).toHaveTextContent("The orders could not be loaded.");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("offers to try again when the app can", async () => {
    const onRetry = vi.fn();
    render(<ErrorState title="No orders" onRetry={onRetry} />);
    expect(screen.getByRole("alert")).toHaveTextContent("No orders");
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("cannot be clicked while it tries again", () => {
    render(<ErrorState onRetry={() => {}} isRetrying />);
    expect(screen.getByRole("button")).toBeDisabled();
  });
});

describe("ErrorBoundary", () => {
  // React logs every error it catches.
  beforeEach(() => void vi.spyOn(console, "error").mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  let broken = true;
  function Orders() {
    if (broken) throw new Error("No network");
    return <p>12 orders</p>;
  }

  it("shows an error in place of the part that failed, and the rest stays", async () => {
    broken = true;
    const onError = vi.fn();
    render(
      <>
        <p>Menu</p>
        <ErrorBoundary onError={onError}>
          <Orders />
        </ErrorBoundary>
      </>
    );
    expect(screen.getByText("Menu")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    expect(onError.mock.calls[0][0]).toEqual(new Error("No network"));

    broken = false;
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByText("12 orders")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the app's own fallback, with the error", async () => {
    broken = true;
    render(
      <ErrorBoundary
        fallback={(error, retry) => (
          <button type="button" onClick={retry}>
            {error.message}
          </button>
        )}
      >
        <Orders />
      </ErrorBoundary>
    );
    broken = false;
    await userEvent.click(screen.getByRole("button", { name: "No network" }));
    expect(screen.getByText("12 orders")).toBeInTheDocument();
  });

  it("draws its children when nothing fails", () => {
    broken = false;
    render(
      <ErrorBoundary>
        <Orders />
      </ErrorBoundary>
    );
    expect(screen.getByText("12 orders")).toBeInTheDocument();
  });
});
