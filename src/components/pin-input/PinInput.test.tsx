import { useState, type ComponentProps } from "react";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PinInput } from "./PinInput";

function StatefulPinInput({
  initialValue = "",
  ...props
}: Partial<ComponentProps<typeof PinInput>> & { initialValue?: string }) {
  const [value, setValue] = useState(initialValue);
  return <PinInput length={4} value={value} {...props} onChange={setValue} />;
}

describe("PinInput", () => {
  it("is one field that phones can fill from a text message", () => {
    render(<PinInput length={6} aria-label="Login code" />);
    const input = screen.getByRole("textbox", { name: "Login code" });
    expect(input).toHaveAttribute("autocomplete", "one-time-code");
    expect(input).toHaveAttribute("inputmode", "numeric");
  });

  it("keeps digits only, up to the length", async () => {
    render(<StatefulPinInput />);
    await userEvent.type(screen.getByRole("textbox"), "1a2 34567");
    expect(screen.getByRole("textbox")).toHaveValue("1234");
  });

  it("accepts a pasted code with spaces", async () => {
    render(<StatefulPinInput />);
    await userEvent.click(screen.getByRole("textbox"));
    await userEvent.paste("12 34");
    expect(screen.getByRole("textbox")).toHaveValue("1234");
  });

  it("deletes the last digit without moving the others", async () => {
    render(<StatefulPinInput initialValue="123" />);
    await userEvent.type(screen.getByRole("textbox"), "{Backspace}");
    expect(screen.getByRole("textbox")).toHaveValue("12");
  });

  it("calls onComplete once, with all digits", async () => {
    const onComplete = vi.fn();
    render(<StatefulPinInput onComplete={onComplete} />);
    await userEvent.type(screen.getByRole("textbox"), "12345");
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledWith("1234");
  });

  it("connects the error message", () => {
    render(<PinInput error="Wrong code" />);
    expect(screen.getByRole("textbox")).toBeInvalid();
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("Wrong code");
  });

  it("can be disabled", () => {
    render(<PinInput disabled />);
    expect(screen.getByRole("textbox")).toBeDisabled();
  });

  it("hides the digits with mask", () => {
    const { container } = render(<PinInput mask value="12" />);
    expect(container.querySelector("input")).toHaveAttribute("type", "password");
    expect(container).toHaveTextContent("••");
  });
});
