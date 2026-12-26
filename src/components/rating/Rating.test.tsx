import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { Rating } from "./Rating";

describe("Rating", () => {
  it("renders the correct number of stars", () => {
    render(<Rating count={5} />);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
  });

  it("renders custom count", () => {
    render(<Rating count={3} />);
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });

  it("calls onChange when a star is clicked", () => {
    const onChange = vi.fn();
    render(<Rating count={5} onChange={onChange} />);
    fireEvent.click(screen.getAllByRole("radio")[2]);
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("is one picture with the value as its name when read-only", () => {
    render(<Rating value={4.3} readOnly />);
    expect(screen.getByRole("img", { name: "4.3 out of 5" })).toBeInTheDocument();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("keeps track of its own value", () => {
    render(<Rating defaultValue={2} />);
    fireEvent.click(screen.getByRole("radio", { name: "4 out of 5" }));
    expect(screen.getByRole("radio", { name: "4 out of 5" })).toBeChecked();
  });

  it("marks checked star", () => {
    render(<Rating value={3} count={5} />);
    expect(screen.getAllByRole("radio")[2]).toBeChecked();
  });
});
