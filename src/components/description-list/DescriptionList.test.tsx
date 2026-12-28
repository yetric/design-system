import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DescriptionList } from "./DescriptionList";

describe("DescriptionList", () => {
  it("pairs each label with its value", () => {
    render(
      <DescriptionList
        items={[
          { label: "Order", value: "1042" },
          { label: "Customer", value: <a href="#ada">Ada</a> },
        ]}
      />
    );
    const terms = screen.getAllByRole("term");
    const values = screen.getAllByRole("definition");
    expect(terms.map((term) => term.textContent)).toEqual(["Order", "Customer"]);
    expect(values[0]).toHaveTextContent("1042");
    expect(terms[0].parentElement).toBe(values[0].parentElement);
    expect(screen.getByRole("link", { name: "Ada" })).toBeInTheDocument();
  });

  it("shows a dash for a value that is missing, but not for zero", () => {
    render(
      <DescriptionList
        items={[
          { label: "Phone", value: "" },
          { label: "Fax", value: null },
          { label: "Telex", value: undefined },
          { label: "Returns", value: 0 },
        ]}
      />
    );
    expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual([
      "–",
      "–",
      "–",
      "0",
    ]);
  });

  it("puts className on the list", () => {
    const { container } = render(<DescriptionList className="mine" items={[]} />);
    expect(container.querySelector("dl")).toHaveClass("mine");
  });
});
