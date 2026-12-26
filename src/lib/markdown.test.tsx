import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { renderMarkdown } from "./markdown";

it("shows links, but never ones that run code", () => {
  render(
    <>{renderMarkdown("[Docs](https://a.se/x) and [bad](javascript:alert`1`) https://b.se/y.")}</>
  );
  expect(screen.getByRole("link", { name: "Docs" })).toHaveAttribute("href", "https://a.se/x");
  expect(screen.getByRole("link", { name: "https://b.se/y" })).toBeInTheDocument();
  expect(screen.getAllByRole("link")).toHaveLength(2);
});

it("shows tables and lists inside lists", () => {
  render(<>{renderMarkdown("| A | B |\n|---|--:|\n| 1 | 2 |\n\n1. One\n   - Inner\n2. Two")}</>);
  expect(screen.getByRole("columnheader", { name: "B" })).toBeInTheDocument();
  expect(screen.getByRole("cell", { name: "2" })).toBeInTheDocument();
  expect(screen.getAllByRole("list")).toHaveLength(2);
});

it("leaves snake_case names and unfinished text alone", () => {
  const { container } = render(<>{renderMarkdown("use my_long_name\n\n#notaheading\n\n- ")}</>);
  expect(container.querySelector("em")).toBeNull();
  expect(container).toHaveTextContent("#notaheading");
});
