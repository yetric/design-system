import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Banner } from "./Banner";

describe("Banner", () => {
  it("is a named part of the page", () => {
    render(<Banner>Version 2 is here.</Banner>);
    expect(screen.getByRole("region", { name: "Announcement" })).toHaveTextContent(
      "Version 2 is here."
    );
  });

  it("takes a name of its own", () => {
    render(<Banner aria-label="News">Version 2 is here.</Banner>);
    expect(screen.getByRole("region", { name: "News" })).toBeInTheDocument();
  });

  it("can be dismissed only when the app handles it", async () => {
    const onDismiss = vi.fn();
    const { rerender } = render(<Banner>News</Banner>);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<Banner onDismiss={onDismiss}>News</Banner>);
    await userEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("shows the action, and hides the icon from screen readers", () => {
    render(
      <Banner icon={<svg data-testid="icon" />} action={<a href="#news">Read more</a>}>
        News
      </Banner>
    );
    expect(screen.getByRole("link", { name: "Read more" })).toBeInTheDocument();
    expect(screen.getByTestId("icon").parentElement).toHaveAttribute("aria-hidden", "true");
  });
});
