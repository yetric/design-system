import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Chip } from "./Chip";

describe("Chip", () => {
  it("renders children", () => {
    render(<Chip>React</Chip>);
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("has role=checkbox", () => {
    render(<Chip>React</Chip>);
    expect(screen.getByRole("checkbox")).toBeInTheDocument();
  });

  it("has aria-checked=false by default", () => {
    render(<Chip>React</Chip>);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "false");
  });

  it("has aria-checked=true when checked", () => {
    render(<Chip checked>React</Chip>);
    expect(screen.getByRole("checkbox")).toHaveAttribute("aria-checked", "true");
  });

  it("calls onChange with toggled value on click", async () => {
    const onChange = vi.fn();
    render(
      <Chip checked={false} onChange={onChange}>
        React
      </Chip>
    );
    await userEvent.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("shows the check mark in place of the icon when checked", () => {
    const { rerender } = render(<Chip icon={<i data-testid="icon" />}>Goals</Chip>);
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    rerender(
      <Chip checked icon={<i data-testid="icon" />}>
        Goals
      </Chip>
    );
    expect(screen.queryByTestId("icon")).not.toBeInTheDocument();
    expect(screen.getByRole("checkbox").querySelector("svg")).toBeInTheDocument();
  });

  it.each([true, false])("keeps the icon without a check mark, checked: %s", (checked) => {
    render(
      <Chip checked={checked} showCheck={false} icon={<i data-testid="icon" />}>
        Goals
      </Chip>
    );
    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByRole("checkbox").querySelector("svg")).not.toBeInTheDocument();
  });

  it("is disabled when disabled prop is set", () => {
    render(<Chip disabled>React</Chip>);
    expect(screen.getByRole("checkbox")).toBeDisabled();
  });

  it.each(["xs", "sm", "md", "lg", "xl"] as const)("renders size %s without crashing", (size) => {
    render(<Chip size={size}>{size}</Chip>);
    expect(screen.getByText(size)).toBeInTheDocument();
  });
});
