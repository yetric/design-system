import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AvatarGroup } from "./AvatarGroup";

const people = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ alt: `Person ${index + 1}` }));

describe("AvatarGroup", () => {
  it("shows everyone when they fit", () => {
    render(<AvatarGroup people={people(3)} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    expect(screen.getByRole("img", { name: "Person 2" })).toBeInTheDocument();
  });

  it("counts the rest, and names them", () => {
    render(<AvatarGroup people={people(6)} max={4} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    const rest = screen.getByRole("img", { name: "2 more" });
    expect(rest).toHaveTextContent("+2");
    expect(rest.closest("li")).toHaveAttribute("title", "Person 5, Person 6");
    expect(screen.queryByRole("img", { name: "Person 5" })).not.toBeInTheDocument();
  });

  it("shows the whole count when it has two digits", () => {
    render(<AvatarGroup people={people(16)} max={4} />);
    expect(screen.getByRole("img", { name: "12 more" })).toHaveTextContent("+12");
  });

  it("writes 99+ for more than fits, and still says how many", () => {
    render(<AvatarGroup people={people(254)} max={4} />);
    expect(screen.getByRole("img", { name: "250 more" })).toHaveTextContent("99+");
    render(<AvatarGroup people={people(103)} max={4} aria-label="Fewer" />);
    expect(screen.getByRole("img", { name: "99 more" })).toHaveTextContent("+99");
  });
});
