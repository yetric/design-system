import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Field } from "./Field";

// Each control is checked with its Field in src/test/fields.test.tsx. This is Field around a control
// of the app's own.
describe("Field", () => {
  it("names the control with the label and describes it with the help text", () => {
    render(
      <Field label="Color" helpText="Used in the menu.">
        {(control) => <input {...control} />}
      </Field>
    );
    const input = screen.getByRole("textbox", { name: "Color" });
    expect(input).toHaveAccessibleDescription("Used in the menu.");
    expect(input).not.toBeInvalid();
    expect(input).not.toBeRequired();
  });

  it("shows the error, and keeps the help text", () => {
    render(
      <Field label="Color" helpText="Used in the menu." error="Pick a darker color." required>
        {(control) => <input {...control} />}
      </Field>
    );
    const input = screen.getByRole("textbox", { name: /Color/ });
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
    expect(input).toHaveAccessibleDescription("Pick a darker color. Used in the menu.");
    expect(screen.getByRole("alert")).toHaveTextContent("Pick a darker color.");
  });

  it("uses the id it is given", () => {
    render(
      <Field id="color" label="Color">
        {(control) => <input {...control} />}
      </Field>
    );
    expect(screen.getByLabelText("Color")).toHaveAttribute("id", "color");
  });

  it("gives a group the id of its label", () => {
    render(
      <Field as="group" label="Size">
        {(control, { labelId }) => (
          <div role="group" id={control.id} aria-labelledby={labelId}>
            <input type="checkbox" aria-label="Small" />
          </div>
        )}
      </Field>
    );
    expect(screen.getByRole("group", { name: "Size" })).toBeInTheDocument();
  });
});
