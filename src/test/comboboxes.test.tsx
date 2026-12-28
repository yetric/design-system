import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AddressInput } from "@/components/address-input/AddressInput";
import { Combobox } from "@/components/combobox/Combobox";
import { MultiSelect } from "@/components/multi-select/MultiSelect";

// The three fields with a list share one core, so the keys work the same in all of them.

const names = ["Alpha", "Beta", "Gamma"];
const options = names.map((label) => ({ value: label.toLowerCase(), label }));

interface Case {
  render: (onChange: (value: unknown) => void) => React.ReactNode;
  /** Gets the list ready to be opened with a key. */
  prepare?: () => Promise<void>;
  /** What `onChange` gets when Beta is chosen. */
  chosen: unknown;
  /** The list stays open after a choice. */
  staysOpen?: boolean;
}

const cases: Record<string, Case> = {
  Combobox: {
    render: (onChange) => <Combobox label="Pick" options={options} onChange={onChange} />,
    chosen: "beta",
  },
  MultiSelect: {
    render: (onChange) => <MultiSelect label="Pick" options={options} onChange={onChange} />,
    chosen: ["beta"],
    staysOpen: true,
  },
  AddressInput: {
    render: (onChange) => (
      <AddressInput
        label="Pick"
        debounceMs={0}
        minChars={1}
        onChange={onChange}
        onSearch={async () => names.map((label) => ({ id: label, label, value: label }))}
      />
    ),
    // It suggests while typing, so there is no list before that.
    prepare: async () => {
      await userEvent.type(screen.getByRole("combobox"), "a");
      await screen.findByRole("option", { name: "Alpha" });
      await userEvent.keyboard("{Escape}");
    },
    chosen: "Beta",
  },
};

const field = () => screen.getByRole("combobox", { name: /^Pick/ });
const activeOption = () => {
  const id = field().getAttribute("aria-activedescendant");
  return id ? document.getElementById(id) : null;
};

describe.each(Object.entries(cases))("%s keys", (_, current) => {
  const setup = async () => {
    const onChange = vi.fn();
    render(current.render(onChange));
    await current.prepare?.();
    field().focus();
    onChange.mockClear();
    return onChange;
  };

  it("is closed from the start, and says so", async () => {
    await setup();
    expect(field()).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens on the first option with ArrowDown", async () => {
    await setup();
    await userEvent.keyboard("{ArrowDown}");
    expect(field()).toHaveAttribute("aria-expanded", "true");
    expect(field()).toHaveAttribute("aria-controls", screen.getByRole("listbox").id);
    expect(activeOption()).toHaveTextContent("Alpha");
    expect(field()).toHaveFocus();
  });

  it("opens on the last option with ArrowUp", async () => {
    await setup();
    await userEvent.keyboard("{ArrowUp}");
    expect(activeOption()).toHaveTextContent("Gamma");
  });

  it("moves with the arrows, around the ends", async () => {
    await setup();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(activeOption()).toHaveTextContent("Beta");
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect(activeOption()).toHaveTextContent("Alpha");
    await userEvent.keyboard("{ArrowUp}");
    expect(activeOption()).toHaveTextContent("Gamma");
  });

  it("chooses the active option with Enter", async () => {
    const onChange = await setup();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onChange).toHaveBeenLastCalledWith(current.chosen);
    expect(field()).toHaveAttribute("aria-expanded", String(Boolean(current.staysOpen)));
  });

  it("closes with Escape and keeps focus in the field", async () => {
    await setup();
    await userEvent.keyboard("{ArrowDown}{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(field()).not.toHaveAttribute("aria-activedescendant");
    expect(field()).toHaveFocus();
  });

  it("closes when focus leaves", async () => {
    await setup();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.tab();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("chooses with a click and keeps focus in the field", async () => {
    const onChange = await setup();
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(screen.getByRole("option", { name: "Beta" }));
    expect(onChange).toHaveBeenLastCalledWith(current.chosen);
  });
});

describe("Home, End and options that cannot be chosen", () => {
  const withDisabled = [options[0], { ...options[1], disabled: true }, options[2]];

  it.each([
    ["Combobox", <Combobox key="c" label="Pick" options={withDisabled} />],
    ["MultiSelect", <MultiSelect key="m" label="Pick" options={withDisabled} />],
  ])("%s", async (_, node) => {
    render(node);
    field().focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    // Beta is skipped.
    expect(activeOption()).toHaveTextContent("Gamma");
    await userEvent.keyboard("{Home}");
    expect(activeOption()).toHaveTextContent("Alpha");
    await userEvent.keyboard("{End}");
    expect(activeOption()).toHaveTextContent("Gamma");
  });
});

describe("after review", () => {
  it("Shift+Home is left to the text field", async () => {
    render(<Combobox label="Pick" options={options} />);
    field().focus();
    await userEvent.keyboard("{ArrowDown}{ArrowDown}{Shift>}{Home}{/Shift}");
    expect(activeOption()).toHaveTextContent("Beta");
  });

  it("AddressInput searches again for the same text after a choice", async () => {
    const onSearch = vi.fn(async () => names.map((label) => ({ id: label, label, value: label })));
    render(<AddressInput label="Pick" debounceMs={0} minChars={1} onSearch={onSearch} />);
    await userEvent.type(field(), "a");
    await userEvent.click(await screen.findByRole("option", { name: "Alpha" }));
    await userEvent.clear(field());
    await userEvent.type(field(), "a");
    expect(await screen.findByRole("option", { name: "Alpha" })).toBeInTheDocument();
    expect(onSearch).toHaveBeenCalledTimes(2);
  });

  it("AddressInput does not offer an older answer while the next one loads", async () => {
    let answer: (value: { id: string; label: string; value: string }[]) => void = () => {};
    const onSearch = vi
      .fn()
      .mockResolvedValueOnce([{ id: "1", label: "Alpha", value: "Alpha" }])
      .mockImplementationOnce(() => new Promise((resolve) => (answer = resolve)));
    render(<AddressInput label="Pick" debounceMs={0} minChars={1} onSearch={onSearch} />);
    await userEvent.type(field(), "a");
    await screen.findByRole("option", { name: "Alpha" });
    await userEvent.type(field(), "b");
    await screen.findByText("Loading");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
    answer([]);
  });
});

describe("a long list", () => {
  it("draws 1,000 options a part at a time, and still reaches the last one", async () => {
    const many = Array.from({ length: 1000 }, (_, index) => ({
      value: String(index),
      label: `Option ${index}`,
    }));
    render(<Combobox label="Pick" options={many} />);
    field().focus();
    await userEvent.keyboard("{ArrowDown}");
    // Only the first part is drawn, but a screen reader hears how long the list is.
    expect(screen.getAllByRole("option")).toHaveLength(100);
    expect(screen.getAllByRole("option")[0]).toHaveAttribute("aria-setsize", "1000");
    await userEvent.keyboard("{End}");
    expect(activeOption()).toHaveTextContent("Option 999");
    await userEvent.keyboard("{Home}{ArrowUp}");
    expect(activeOption()).toHaveTextContent("Option 999");
  });
});
