import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./CopyButton";

// userEvent brings its own clipboard, so the spy comes after it.
function setup() {
  const user = userEvent.setup();
  const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
  return { user, writeText };
}

afterEach(() => vi.restoreAllMocks());

describe("CopyButton", () => {
  it("copies the text and says that it worked", async () => {
    const { user, writeText } = setup();
    render(<CopyButton value="abc-123" />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();

    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("abc-123");
    expect(await screen.findByText("Copied")).toHaveAttribute("role", "status");
  });

  it("stops saying so after a while", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    render(<CopyButton value="abc" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(await screen.findByText("Copied")).toBeInTheDocument();

    act(() => void vi.advanceTimersByTime(2500));
    expect(screen.queryByText("Copied")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("is named by its text when it has one", async () => {
    const { user, writeText } = setup();
    render(<CopyButton value="abc">Copy the key</CopyButton>);
    await user.click(screen.getByRole("button", { name: "Copy the key" }));
    expect(writeText).toHaveBeenCalledWith("abc");
  });

  it("says nothing when the browser refuses", async () => {
    const { user, writeText } = setup();
    writeText.mockRejectedValue(new Error("Not allowed"));
    render(<CopyButton value="abc" />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it("does not copy when onClick prevents it", async () => {
    const { user, writeText } = setup();
    render(<CopyButton value="abc" onClick={(event) => event.preventDefault()} />);
    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).not.toHaveBeenCalled();
  });
});
