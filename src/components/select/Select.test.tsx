import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select";

function SimpleSelect({ onValueChange }: { onValueChange?: (v: string) => void }) {
  return (
    <Select onValueChange={onValueChange}>
      <SelectTrigger aria-label="Fruit">
        <SelectValue placeholder="Pick a fruit" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="apple">Apple</SelectItem>
        <SelectItem value="banana">Banana</SelectItem>
        <SelectItem value="cherry">Cherry</SelectItem>
      </SelectContent>
    </Select>
  );
}

describe("Select", () => {
  it("renders the trigger with placeholder", () => {
    render(<SimpleSelect />);
    expect(screen.getByText("Pick a fruit")).toBeInTheDocument();
  });

  it("opens the listbox when trigger is clicked", async () => {
    render(<SimpleSelect />);
    await userEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    expect(screen.getByRole("option", { name: "Apple" })).toBeInTheDocument();
  });

  it("calls onValueChange with the selected value", async () => {
    const handler = vi.fn();
    render(<SimpleSelect onValueChange={handler} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    await userEvent.click(screen.getByRole("option", { name: "Banana" }));
    expect(handler).toHaveBeenCalledWith("banana");
  });

  it("shows the selected value in the trigger after selection", async () => {
    render(<SimpleSelect />);
    await userEvent.click(screen.getByRole("combobox", { name: "Fruit" }));
    await userEvent.click(screen.getByRole("option", { name: "Cherry" }));
    expect(screen.getByText("Cherry")).toBeInTheDocument();
  });
});

describe("Select with an option for no choice", () => {
  const options = [
    { value: "", label: "All teams" },
    { value: "design", label: "Design" },
  ];
  const trigger = () => screen.getByRole("combobox", { name: "Team" });

  it("has it chosen from the start", async () => {
    render(<Select label="Team" placeholder="Pick a team" options={options} />);
    expect(trigger()).toHaveTextContent("All teams");
    await userEvent.click(trigger());
    expect(screen.getByRole("option", { name: "All teams" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
  });

  it("gives the handler an empty string", async () => {
    const handler = vi.fn();
    render(<Select label="Team" value="design" onValueChange={handler} options={options} />);
    expect(trigger()).toHaveTextContent("Design");
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("option", { name: "All teams" }));
    expect(handler).toHaveBeenCalledExactlyOnceWith("");
  });

  it("can go back to it, and sends an empty value with a form", async () => {
    render(
      <form data-testid="form">
        <Select label="Team" name="team" defaultValue="design" options={options} />
      </form>
    );
    const sent = () => new FormData(screen.getByTestId<HTMLFormElement>("form")).get("team");
    expect(sent()).toBe("design");
    await userEvent.click(trigger());
    await userEvent.click(screen.getByRole("option", { name: "All teams" }));
    expect(trigger()).toHaveTextContent("All teams");
    expect(sent()).toBe("");
  });

  it("still shows the placeholder without such an option", () => {
    render(<Select label="Team" placeholder="Pick a team" options={options.slice(1)} />);
    expect(trigger()).toHaveTextContent("Pick a team");
  });
});
