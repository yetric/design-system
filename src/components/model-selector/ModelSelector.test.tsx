import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ModelSelector } from "./ModelSelector";

const models = [
  { id: "small", name: "Small", provider: "First", badge: "Fast" },
  { id: "large", name: "Large", provider: "First", badge: "Latest" },
  { id: "other", name: "Other", provider: "Second", badge: "Smart" },
];

describe("ModelSelector", () => {
  it("shows the models, grouped by provider", async () => {
    render(<ModelSelector models={models} />);
    await userEvent.click(screen.getByRole("combobox", { name: "Model" }));
    expect(screen.getByRole("option", { name: "Small · Fast" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Other · Smart" })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Second" })).toBeInTheDocument();
  });

  it("shows the chosen model", () => {
    render(<ModelSelector models={models} value="large" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Large · Latest");
  });

  it("calls onChange with the id", async () => {
    const onChange = vi.fn();
    render(<ModelSelector models={models} onChange={onChange} />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Other · Smart" }));
    expect(onChange).toHaveBeenCalledWith("other");
  });

  it("shows a placeholder when no model is chosen", () => {
    render(<ModelSelector models={models} placeholder="Pick a model" />);
    expect(screen.getByRole("combobox")).toHaveTextContent("Pick a model");
  });

  it("takes a label and sends its value with a form", () => {
    render(
      <form data-testid="form">
        <ModelSelector models={models} label="Which model" name="model" defaultValue="small" />
      </form>
    );
    expect(screen.getByRole("combobox", { name: "Which model" })).toBeInTheDocument();
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("model")).toBe("small");
  });

  it("supports the disabled state", () => {
    render(<ModelSelector models={models} disabled />);
    expect(screen.getByRole("combobox")).toBeDisabled();
  });
});
