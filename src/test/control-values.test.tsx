import * as React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { AddressInput } from "@/components/address-input/AddressInput";
import { Checkbox } from "@/components/checkbox/Checkbox";
import { ColorPicker } from "@/components/color-picker/ColorPicker";
import { DatePicker } from "@/components/date-picker/DatePicker";
import { Input } from "@/components/input/Input";
import { PhoneInput } from "@/components/phone-input/PhoneInput";
import { PinInput } from "@/components/pin-input/PinInput";
import { Rating } from "@/components/rating/Rating";
import { RadioGroup, RadioGroupItem } from "@/components/radio-group/RadioGroup";
import { Switch } from "@/components/switch/Switch";
import { TagsInput } from "@/components/tags-input/TagsInput";

// Every control works with `defaultValue` alone, and tells about a change with `onChange(value)`.

const formValue = (node: React.ReactNode, name: string) => {
  render(<form data-testid="form">{node}</form>);
  return new FormData(screen.getByTestId<HTMLFormElement>("form")).get(name);
};

describe("defaultValue", () => {
  it("PinInput keeps its own value", async () => {
    const onChange = vi.fn();
    render(<PinInput label="Code" defaultValue="12" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText("Code"), "3");
    expect(screen.getByLabelText("Code")).toHaveValue("123");
    expect(onChange).toHaveBeenCalledWith("123");
  });

  it("DatePicker sends it with a form", () => {
    expect(formValue(<DatePicker name="day" defaultValue={new Date(2027, 2, 1)} />, "day")).toBe(
      "2027-03-01"
    );
  });

  it("ColorPicker sends it with a form", () => {
    expect(formValue(<ColorPicker name="color" defaultValue="#ff0000" />, "color")).toBe("#ff0000");
  });

  it("PhoneInput shows it and can be changed", async () => {
    const onChange = vi.fn();
    render(<PhoneInput label="Phone" defaultValue="+46701234567" onChange={onChange} />);
    const input = screen.getByLabelText("Phone");
    expect(input).toHaveValue("+46 70 123 45 67");
    await userEvent.clear(input);
    expect(input).toHaveValue("");
  });

  it("AddressInput shows it", () => {
    render(<AddressInput label="Address" defaultValue="Storgatan 1" onSearch={async () => []} />);
    expect(screen.getByLabelText("Address")).toHaveValue("Storgatan 1");
  });
});

describe("onChange", () => {
  it("Checkbox gives true or false, and the old name still works", async () => {
    const onChange = vi.fn();
    const onCheckedChange = vi.fn();
    render(<Checkbox label="Agree" onChange={onChange} onCheckedChange={onCheckedChange} />);
    await userEvent.click(screen.getByLabelText("Agree"));
    expect(onChange).toHaveBeenCalledWith(true);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("Switch gives true or false", async () => {
    const onChange = vi.fn();
    render(<Switch label="Dark" onChange={onChange} />);
    await userEvent.click(screen.getByLabelText("Dark"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("RadioGroup gives the value, and the old name still works", async () => {
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Plan" onChange={onChange} onValueChange={onValueChange}>
        <RadioGroupItem value="a" label="First" />
        <RadioGroupItem value="b" label="Second" />
      </RadioGroup>
    );
    await userEvent.click(screen.getByLabelText("Second"));
    expect(onChange).toHaveBeenCalledWith("b");
    expect(onValueChange).toHaveBeenCalledWith("b");
  });
});

describe("after review", () => {
  it("AddressInput is emptied when its value goes back to undefined", () => {
    const search = async () => [];
    const { rerender } = render(
      <AddressInput label="Address" value="Storgatan 1" onSearch={search} />
    );
    rerender(<AddressInput label="Address" value={undefined} onSearch={search} />);
    expect(screen.getByLabelText("Address")).toHaveValue("");
  });

  it("DatePicker uses defaultValue when value is passed as undefined", () => {
    expect(
      formValue(
        <DatePicker name="day" value={undefined} defaultValue={new Date(2027, 2, 1)} />,
        "day"
      )
    ).toBe("2027-03-01");
  });

  it("Input with an icon and no label puts className around the icon", () => {
    render(
      <Input aria-label="Search" leftIcon={<svg />} className="w-64" controlClassName="mono" />
    );
    const input = screen.getByLabelText("Search");
    expect(input).toHaveClass("mono");
    expect(input).not.toHaveClass("w-64");
    expect(input.parentElement).toHaveClass("w-64");
  });

  it("Rating that is read-only keeps its id, description and label", () => {
    render(<Rating readOnly id="avg" aria-describedby="votes" label="Average" value={4} />);
    const stars = screen.getByRole("img");
    expect(stars).toHaveAttribute("id", "avg");
    expect(stars.getAttribute("aria-describedby")).toContain("votes");
    expect(screen.getByText("Average")).toBeVisible();
  });
});

describe("old names", () => {
  it("TagsInput still takes max", async () => {
    render(<TagsInput label="Tags" defaultValue={["one"]} max={1} />);
    await userEvent.type(screen.getByLabelText("Tags"), "two{Enter}");
    expect(screen.queryByText("two")).not.toBeInTheDocument();
  });
});
