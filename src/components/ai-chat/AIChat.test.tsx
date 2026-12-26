import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AIChat, type ChatMessage } from "./AIChat";

const messages: ChatMessage[] = [
  {
    id: "system-1",
    role: "system",
    content: "Responses may be concise.",
  },
  {
    id: "user-1",
    role: "user",
    content: "How many active users signed up today?",
  },
  {
    id: "assistant-1",
    role: "assistant",
    content: "There were 24 active signups today.",
  },
];

describe("AIChat", () => {
  it("renders the empty state when no messages are provided", () => {
    render(<AIChat />);

    expect(screen.getByText("Start a conversation")).toBeInTheDocument();
    expect(screen.getByText(/ask a question or choose a suggestion/i)).toBeInTheDocument();
  });

  it("renders the messages list", () => {
    render(<AIChat messages={messages} />);

    expect(screen.getByText("Responses may be concise.")).toBeInTheDocument();
    expect(screen.getByText("How many active users signed up today?")).toBeInTheDocument();
    expect(screen.getByText("There were 24 active signups today.")).toBeInTheDocument();
  });

  it("calls onSend when typing and pressing Enter", async () => {
    const user = userEvent.setup();
    const onSend = vi.fn().mockResolvedValue(undefined);

    render(<AIChat onSend={onSend} />);

    const textbox = screen.getByRole("textbox");
    await user.type(textbox, "Summarize the last deployment{enter}");

    await waitFor(() => {
      expect(onSend).toHaveBeenCalledWith("Summarize the last deployment");
    });
    expect(textbox).toHaveValue("");
  });

  it("shows the thinking indicator while loading", () => {
    render(<AIChat isLoading />);

    expect(screen.getByText(/assistant is thinking/i)).toBeInTheDocument();
  });

  it("renders suggestions and handles selection", async () => {
    const user = userEvent.setup();
    const onSuggestionSelect = vi.fn();

    render(
      <AIChat
        suggestions={["Summarize this thread", "Draft a follow-up"]}
        onSuggestionSelect={onSuggestionSelect}
      />
    );

    await user.click(screen.getByRole("button", { name: "Draft a follow-up" }));

    expect(screen.getByRole("button", { name: "Summarize this thread" })).toBeInTheDocument();
    expect(onSuggestionSelect).toHaveBeenCalledWith("Draft a follow-up");
  });

  it("shows thinking until the answer starts, and keeps focus in the field", () => {
    const question: ChatMessage = { id: "1", role: "user", content: "Hi" };
    const answer: ChatMessage = { id: "2", role: "assistant", content: "", isStreaming: true };
    const { rerender } = render(<AIChat messages={[question]} />);
    screen.getByRole("textbox").focus();

    rerender(<AIChat isLoading messages={[question, answer]} />);
    expect(screen.getByText(/assistant is thinking/i)).toBeInTheDocument();
    expect(screen.queryByText("Assistant:")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveFocus();

    rerender(<AIChat isLoading messages={[question, { ...answer, content: "Hello" }]} />);
    expect(screen.queryByText(/assistant is thinking/i)).not.toBeInTheDocument();
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("keeps what is being written when a suggestion is sent", async () => {
    const onSend = vi.fn();
    const { rerender } = render(<AIChat suggestions={["Sales today"]} onSend={onSend} />);
    await userEvent.type(screen.getByRole("textbox"), "Half a");
    await userEvent.click(screen.getByRole("button", { name: "Sales today" }));
    expect(onSend).toHaveBeenCalledWith("Sales today");
    expect(screen.getByRole("textbox")).toHaveValue("Half a");
    rerender(<AIChat isLoading suggestions={["Sales today"]} onSend={onSend} />);
    expect(screen.getByRole("button", { name: "Sales today" })).toHaveAttribute(
      "aria-disabled",
      "true"
    );
  });
});
