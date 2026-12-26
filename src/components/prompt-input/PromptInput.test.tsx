import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { PromptInput } from "./PromptInput";

describe("PromptInput", () => {
  it("renders a textarea", () => {
    render(<PromptInput placeholder="Ask anything" />);

    expect(screen.getByPlaceholderText("Ask anything")).toBeInTheDocument();
  });

  it("emits changes while typing", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<PromptInput onChange={onChange} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "Hello");

    expect(onChange).toHaveBeenLastCalledWith("Hello");
    expect(input).toHaveValue("Hello");
  });

  it("submits on Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<PromptInput onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "Hello");
    await user.keyboard("{Enter}");

    expect(onSubmit).toHaveBeenCalledWith("Hello");
  });

  it("does not submit on Shift+Enter", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<PromptInput onSubmit={onSubmit} />);

    const input = screen.getByRole("textbox");
    await user.type(input, "Hello");
    await user.keyboard("{Shift>}{Enter}{/Shift}");

    expect(onSubmit).not.toHaveBeenCalled();
    expect(input).toHaveValue("Hello\n");
  });

  it("respects the disabled state", () => {
    render(<PromptInput disabled value="Hello" />);

    expect(screen.getByRole("textbox")).toBeDisabled();
    expect(screen.getByRole("button", { name: /^send$/i })).toBeDisabled();
  });

  it("shows loading state", () => {
    render(<PromptInput loading value="Hello" />);
    // The next message can be written while the answer arrives.
    expect(screen.getByRole("textbox")).toBeEnabled();
    expect(screen.getByRole("button", { name: /loading/i })).toBeDisabled();
    expect(
      screen.getByRole("button", { name: /loading/i }).querySelector("svg")
    ).toBeInTheDocument();
  });

  it("can stop an answer", async () => {
    const onStop = vi.fn();
    render(<PromptInput loading onStop={onStop} />);
    await userEvent.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalled();
  });

  it("keeps the focus in the field after sending and stopping with the button", async () => {
    const user = userEvent.setup();
    const onStop = vi.fn();
    const { rerender } = render(<PromptInput onStop={onStop} />);
    await user.type(screen.getByRole("textbox"), "Hello");
    await user.click(screen.getByRole("button", { name: "Send" }));
    expect(screen.getByRole("textbox")).toHaveFocus();
    rerender(<PromptInput onStop={onStop} loading />);
    await user.click(screen.getByRole("button", { name: "Stop" }));
    expect(onStop).toHaveBeenCalledOnce();
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
