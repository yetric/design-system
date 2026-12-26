import { useState, type ComponentProps } from "react";

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Dialog, DialogContent, DialogTitle } from "../dialog/Dialog";
import { MultiSelect } from "./MultiSelect";

const options = [
  { value: "react", label: "React" },
  { value: "vue", label: "Vue" },
  { value: "angular", label: "Angular" },
  { value: "svelte", label: "Svelte" },
];

function StatefulMultiSelect({
  initialValue = [],
  onChange = vi.fn(),
  ...props
}: Partial<ComponentProps<typeof MultiSelect>> & {
  initialValue?: string[];
  onChange?: (value: string[]) => void;
}) {
  const [value, setValue] = useState(initialValue);

  return (
    <MultiSelect
      options={options}
      value={value}
      onChange={(nextValue) => {
        setValue(nextValue);
        onChange(nextValue);
      }}
      {...props}
    />
  );
}

describe("MultiSelect", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders placeholder when no value selected", () => {
    render(<MultiSelect options={options} value={[]} onChange={() => {}} />);
    expect(screen.getByPlaceholderText("Select…")).toBeInTheDocument();
  });

  it("renders a custom placeholder", () => {
    render(
      <MultiSelect options={options} value={[]} onChange={() => {}} placeholder="Pick frameworks" />
    );
    expect(screen.getByPlaceholderText("Pick frameworks")).toBeInTheDocument();
  });

  it("shows selected tags", () => {
    render(<MultiSelect options={options} value={["react"]} onChange={() => {}} />);
    expect(screen.getByText("React")).toBeInTheDocument();
  });

  it("opens dropdown on click", async () => {
    const user = userEvent.setup();
    render(<MultiSelect options={options} value={[]} onChange={() => {}} />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });

  it("selects an option from dropdown", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MultiSelect options={options} value={[]} onChange={onChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: /React/ }));
    expect(onChange).toHaveBeenCalledWith(["react"]);
  });

  it("deselects an option from dropdown", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<MultiSelect options={options} value={["react"]} onChange={onChange} />);
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: /React/ }));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("filters options when searchable", async () => {
    const user = userEvent.setup();
    render(<StatefulMultiSelect searchable />);

    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByRole("combobox"), "sv");

    expect(screen.getByRole("option", { name: "Svelte" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "React" })).not.toBeInTheDocument();
  });

  it("shows an empty state when search has no matches", async () => {
    const user = userEvent.setup();
    render(<StatefulMultiSelect searchable />);

    await user.click(screen.getByRole("combobox"));
    await user.type(screen.getByRole("combobox"), "ember");

    expect(screen.getByText("No results.")).toBeInTheDocument();
  });

  it("respects the maxValues selection limit", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <MultiSelect options={options} value={["react", "vue"]} onChange={onChange} maxValues={2} />
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: /Angular/ }));

    expect(onChange).not.toHaveBeenCalled();
  });

  it("works with the keyboard alone", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StatefulMultiSelect label="Frameworks" onChange={onChange} />);

    await user.tab();
    const field = screen.getByRole("combobox", { name: "Frameworks" });
    expect(field).toHaveFocus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(field).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Vue" }).id
    );
    await user.keyboard("{Enter}{End}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(["vue", "svelte"]);

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    await user.keyboard("{Backspace}");
    expect(onChange).toHaveBeenLastCalledWith(["vue"]);
  });

  it("selects the first match with Enter while searching, without submitting the form", async () => {
    const onSubmit = vi.fn();
    render(
      <form onSubmit={onSubmit}>
        <StatefulMultiSelect />
      </form>
    );
    await userEvent.type(screen.getByRole("combobox"), "sv{Enter}");
    expect(screen.getByRole("button", { name: "Remove Svelte" })).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("is part of a form, with or without a controlled value", async () => {
    const { container } = render(
      <form>
        <MultiSelect options={options} name="tools" defaultValue={["react"]} />
      </form>
    );
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.click(screen.getByRole("option", { name: "Vue" }));
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("tools")).toEqual(["react", "vue"]);
  });

  it("closes when focus leaves", async () => {
    render(<StatefulMultiSelect />);
    await userEvent.click(screen.getByRole("combobox"));
    await userEvent.tab();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("removes a selected tag with its remove button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<StatefulMultiSelect initialValue={["react", "vue"]} onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Remove React" }));

    expect(screen.queryByText("React")).not.toBeInTheDocument();
    expect(onChange).toHaveBeenCalledWith(["vue"]);
    // The button is gone, so focus must not be lost with it.
    expect(screen.getByRole("combobox")).toHaveFocus();
  });

  it("does not open when disabled", async () => {
    const user = userEvent.setup();
    render(<MultiSelect options={options} value={[]} onChange={() => {}} disabled />);

    expect(screen.getByRole("combobox")).toBeDisabled();

    await user.click(screen.getByRole("combobox"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("renders error message", () => {
    render(<MultiSelect options={options} value={[]} onChange={() => {}} error="Required" />);
    expect(screen.getByRole("alert")).toHaveTextContent("Required");
  });

  it("closes only the list on Escape, not the dialog around it", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Edit</DialogTitle>
          <MultiSelect label="Pick" options={options} />
        </DialogContent>
      </Dialog>
    );
    await userEvent.type(screen.getByRole("combobox"), "e");
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
