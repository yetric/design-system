import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PageHeader, SectionHeader } from "./PageHeader";

describe("PageHeader", () => {
  it("has the h1 of the page", () => {
    const { container } = render(<PageHeader title="Orders" />);
    expect(screen.getByRole("heading", { level: 1, name: "Orders" })).toBeInTheDocument();
    expect(container.querySelector("header")).not.toBeNull();
  });

  it("shows the description, the actions and the breadcrumbs", () => {
    render(
      <PageHeader
        title="Orders"
        description="Everything sold this year."
        actions={<button type="button">New order</button>}
        breadcrumbs={<nav aria-label="Breadcrumb">Home</nav>}
      />
    );
    expect(screen.getByText("Everything sold this year.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New order" })).toBeInTheDocument();
    const breadcrumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    const heading = screen.getByRole("heading");
    expect(breadcrumbs.compareDocumentPosition(heading)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});

describe("SectionHeader", () => {
  it("is an h2 when nothing is said", () => {
    render(<SectionHeader title="Latest" description="The last seven days." />);
    expect(screen.getByRole("heading", { level: 2, name: "Latest" })).toBeInTheDocument();
    expect(screen.getByText("The last seven days.")).toBeInTheDocument();
  });

  it("takes a level and an id, so a section can be named by it", () => {
    render(
      <section aria-labelledby="latest">
        <SectionHeader title="Latest" level={3} id="latest" actions={<a href="#all">All</a>} />
      </section>
    );
    expect(screen.getByRole("heading", { level: 3 })).toHaveAttribute("id", "latest");
    expect(screen.getByRole("region", { name: "Latest" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All" })).toBeInTheDocument();
  });
});
