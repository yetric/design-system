import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Input } from "./Input";

describe("Input — with a label", () => {
  it("renders without a label", () => {
    render(<Input placeholder="Enter text" />);
    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
  });

  it("renders a label associated with the input", () => {
    render(<Input label="Email" placeholder="you@example.com" />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });

  it("shows a required indicator on the label", () => {
    render(<Input label="Password" required />);
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("shows helpText when provided", () => {
    render(<Input label="Username" helpText="Used for login" />);
    expect(screen.getByText("Used for login")).toBeInTheDocument();
  });

  it("keeps helpText when error is shown", () => {
    render(<Input label="Email" helpText="We respect your privacy" error="Invalid email" />);
    expect(screen.getByText("We respect your privacy")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
      "Invalid email We respect your privacy"
    );
    expect(screen.getByText("Invalid email")).toBeInTheDocument();
  });

  it("shows error message with role=alert", () => {
    render(<Input label="Email" error="Enter a valid email" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email");
  });

  it("sets aria-invalid when error is truthy", () => {
    render(<Input label="Email" error="Bad input" />);
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
  });

  it("accepts typed input", async () => {
    render(<Input label="Name" placeholder="Your name" />);
    await userEvent.type(screen.getByLabelText("Name"), "Mattias");
    expect(screen.getByLabelText("Name")).toHaveValue("Mattias");
  });

  it("is disabled when disabled prop is set", () => {
    render(<Input label="Disabled" disabled />);
    expect(screen.getByLabelText("Disabled")).toBeDisabled();
  });
});
