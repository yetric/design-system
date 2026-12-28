import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LinkProvider } from "../../lib/link";
import { LinkCard } from "./LinkCard";

const Router = (props: React.ComponentProps<"a">) => <a data-router {...props} />;

describe("LinkCard", () => {
  it("is one link, named by the title, in a heading", () => {
    render(<LinkCard href="/orders" title="Orders" description="12 new today" />);
    const link = screen.getByRole("link", { name: "Orders" });
    expect(link).toHaveAttribute("href", "/orders");
    expect(screen.getByRole("heading", { level: 3, name: "Orders" })).toContainElement(link);
    expect(screen.getByText("12 new today")).toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(1);
  });

  it("takes the heading level of the page", () => {
    render(<LinkCard href="/orders" title="Orders" level={2} />);
    expect(screen.getByRole("heading", { level: 2, name: "Orders" })).toBeInTheDocument();
  });

  it("keeps links and buttons inside it working", () => {
    render(
      <LinkCard href="/orders" title="Orders" className="mine">
        <button type="button" className="relative">
          Archive
        </button>
      </LinkCard>
    );
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Orders" }).closest(".mine")).not.toBeNull();
  });

  it("uses the link of the app's router", () => {
    render(
      <LinkProvider component={Router}>
        <LinkCard href="/orders" title="Orders" />
        <LinkCard href="https://example.com" title="Elsewhere" />
      </LinkProvider>
    );
    expect(screen.getByRole("link", { name: "Orders" })).toHaveAttribute("data-router");
    expect(screen.getByRole("link", { name: "Elsewhere" })).not.toHaveAttribute("data-router");
  });
});
