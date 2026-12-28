import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "../../lib/messages";
import { SkipLink } from "./SkipLink";

describe("SkipLink", () => {
  it("goes to the main content, and is the first stop for the Tab key", async () => {
    render(
      <>
        <SkipLink />
        <a href="/menu">Menu</a>
      </>
    );
    const link = screen.getByRole("link", { name: "Skip to content" });
    expect(link).toHaveAttribute("href", "#main");
    await userEvent.tab();
    expect(link).toHaveFocus();
  });

  it("is hidden until it has focus", () => {
    render(<SkipLink />);
    expect(screen.getByRole("link")).toHaveClass("sr-only", "focus:not-sr-only");
  });

  it("takes another place to go, and another text", () => {
    render(<SkipLink href="#results">Skip to the results</SkipLink>);
    expect(screen.getByRole("link", { name: "Skip to the results" })).toHaveAttribute(
      "href",
      "#results"
    );
  });

  it("is in Swedish for Swedish apps", () => {
    render(
      <LocaleProvider locale="sv">
        <SkipLink />
      </LocaleProvider>
    );
    expect(screen.getByRole("link", { name: "Hoppa till innehållet" })).toBeInTheDocument();
  });
});
