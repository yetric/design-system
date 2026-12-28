import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Dialog, DialogContent, DialogTitle } from "../dialog/Dialog";
import { Combobox } from "./Combobox";

const options = [
  { value: "se", label: "Sverige" },
  { value: "gl", label: "Grönland", disabled: true },
  { value: "gr", label: "Grekland" },
];

describe("Combobox", () => {
  it("finds letters with accents, skips disabled choices and reports the choice", async () => {
    const onChange = vi.fn();
    const { container } = render(
      <Combobox label="Land" name="country" options={options} onChange={onChange} />
    );
    const field = screen.getByRole("combobox", { name: "Land" });
    await userEvent.type(field, "gron");
    expect(screen.getByRole("option", { name: "Grönland" })).toBeInTheDocument();
    await userEvent.keyboard("{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    await userEvent.clear(field);
    await userEvent.type(field, "gre{Enter}");
    expect(onChange).toHaveBeenCalledWith("gr");
    expect(field).toHaveValue("Grekland");
    expect(container.querySelector("input[name=country]")).toHaveValue("gr");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("restores the choice when left without choosing", async () => {
    render(<Combobox label="Land" options={options} defaultValue="se" />);
    const field = screen.getByRole("combobox");
    await userEvent.type(field, "xyz");
    expect(screen.getByRole("status")).toHaveTextContent("No results.");
    await userEvent.tab();
    expect(field).toHaveValue("Sverige");
  });

  it("moves with the arrow keys and can be cleared", async () => {
    const onChange = vi.fn();
    render(<Combobox label="Land" options={options} clearable onChange={onChange} />);
    screen.getByRole("combobox").focus();
    // The first arrow opens the list on the first option.
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith("gr");
    await userEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("closes only the list on Escape, not the dialog around it", async () => {
    const onOpenChange = vi.fn();
    render(
      <Dialog open onOpenChange={onOpenChange}>
        <DialogContent>
          <DialogTitle>Edit</DialogTitle>
          <Combobox label="Pick" options={options} />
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

  it("waits for the answer from a server before Enter can choose", async () => {
    const onChange = vi.fn();
    const box = (list: typeof options, isLoading: boolean) => (
      <Combobox
        label="Land"
        options={list}
        filter={false}
        isLoading={isLoading}
        onSearch={() => {}}
        onChange={onChange}
      />
    );
    const { rerender } = render(box(options, false));
    await userEvent.type(screen.getByRole("combobox"), "Norge{Enter}");
    rerender(box(options, true));
    await userEvent.keyboard("{Enter}");
    expect(onChange).not.toHaveBeenCalled();
    rerender(box([{ value: "no", label: "Norge" }], false));
    await userEvent.keyboard("{Enter}");
    expect(onChange).toHaveBeenCalledWith("no");
  });
});
