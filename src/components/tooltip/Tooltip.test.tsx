import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./Tooltip";

function Example() {
  return (
    <TooltipProvider delayDuration={0}>
      <Tooltip>
        <TooltipTrigger>Archive</TooltipTrigger>
        <TooltipContent>Moves the order out of the list</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

describe("Tooltip", () => {
  it("is not there until it is asked for", () => {
    render(<Example />);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("shows on keyboard focus and describes the button", async () => {
    render(<Example />);
    await userEvent.tab();
    const button = screen.getByRole("button", { name: "Archive" });
    expect(button).toHaveFocus();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Moves the order out of the list");
    expect(button).toHaveAccessibleDescription("Moves the order out of the list");
  });

  it("shows when the pointer is over the button", async () => {
    render(<Example />);
    await userEvent.hover(screen.getByRole("button", { name: "Archive" }));
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
  });

  it("goes away with Escape", async () => {
    render(<Example />);
    await userEvent.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
