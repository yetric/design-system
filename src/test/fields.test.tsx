import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AddressInput } from "@/components/address-input/AddressInput";
import { ColorPicker } from "@/components/color-picker/ColorPicker";
import { Combobox } from "@/components/combobox/Combobox";
import { DatePicker } from "@/components/date-picker/DatePicker";
import { DateRangePicker } from "@/components/date-range-picker/DateRangePicker";
import { Field, type FieldProps } from "@/components/field/Field";
import { FileUpload } from "@/components/file-upload/FileUpload";
import { Input } from "@/components/input/Input";
import { MultiSelect } from "@/components/multi-select/MultiSelect";
import { NumberInput } from "@/components/number-input/NumberInput";
import { PasswordInput } from "@/components/password-input/PasswordInput";
import { PhoneInput } from "@/components/phone-input/PhoneInput";
import { PinInput } from "@/components/pin-input/PinInput";
import { RadioGroup, RadioGroupItem } from "@/components/radio-group/RadioGroup";
import { Rating } from "@/components/rating/Rating";
import { RichTextEditor } from "@/components/rich-text-editor/RichTextEditor";
import { SegmentedControl } from "@/components/segmented-control/SegmentedControl";
import { Select } from "@/components/select/Select";
import { Slider } from "@/components/slider/Slider";
import { TagsInput } from "@/components/tags-input/TagsInput";
import { Textarea } from "@/components/textarea/Textarea";

// Every form control takes the same four props and behaves the same way around them. A new
// control belongs in this list.

type Props = FieldProps & {
  name?: string;
  className?: string;
  "aria-label"?: string;
  ref?: React.Ref<never>;
};
const options = [
  { value: "a", label: "First" },
  { value: "b", label: "Second" },
];

const controls: Record<string, { render: (props: Props) => React.ReactNode; name?: false }> = {
  Input: { render: (props) => <Input {...props} defaultValue="text" /> },
  Textarea: { render: (props) => <Textarea {...props} defaultValue="text" /> },
  NumberInput: { render: (props) => <NumberInput {...props} defaultValue={2} /> },
  PasswordInput: { render: (props) => <PasswordInput {...props} defaultValue="secret" /> },
  PinInput: { render: (props) => <PinInput {...props} value="1234" onChange={() => {}} /> },
  Select: { render: (props) => <Select {...props} options={options} defaultValue="a" /> },
  Combobox: { render: (props) => <Combobox {...props} options={options} defaultValue="a" /> },
  MultiSelect: {
    render: (props) => <MultiSelect {...props} options={options} defaultValue={["a"]} />,
  },
  TagsInput: { render: (props) => <TagsInput {...props} defaultValue={["one"]} /> },
  DatePicker: { render: (props) => <DatePicker {...props} value={new Date(2027, 2, 1)} /> },
  DateRangePicker: {
    render: (props) => (
      <DateRangePicker
        {...props}
        value={{ from: new Date(2027, 2, 1), to: new Date(2027, 2, 31) }}
      />
    ),
  },
  PhoneInput: { render: (props) => <PhoneInput {...props} value="+46701234567" /> },
  AddressInput: {
    render: (props) => <AddressInput {...props} value="Storgatan 1" onSearch={async () => []} />,
  },
  Rating: { render: (props) => <Rating {...props} defaultValue={3} /> },
  RadioGroup: {
    render: (props) => (
      <RadioGroup {...props} defaultValue="a">
        <RadioGroupItem value="a" label="First" />
        <RadioGroupItem value="b" label="Second" />
      </RadioGroup>
    ),
  },
  SegmentedControl: {
    render: (props) => <SegmentedControl {...props} options={options} defaultValue="a" />,
  },
  Slider: { render: (props) => <Slider {...props} defaultValue={[40]} /> },
  ColorPicker: { render: (props) => <ColorPicker {...props} value="#3b82f6" /> },
  RichTextEditor: { render: (props) => <RichTextEditor {...props} value="<p>Hello</p>" /> },
  // Its files are kept in a list and not in the input, so there is nothing for a form to send.
  FileUpload: { render: (props) => <FileUpload {...props} />, name: false },
};

// The props every control has, checked by the type checker. A missing one is an error here.
type Shared =
  | "label"
  | "helpText"
  | "error"
  | "required"
  | "id"
  | "disabled"
  | "className"
  | "controlClassName"
  | "onChange";
type Valued = Shared | "name" | "value" | "defaultValue";
type Missing<Component extends React.ElementType, Names extends string> = Exclude<
  Names,
  keyof React.ComponentProps<Component>
>;
type None<Names extends never> = Names;
export type Contract = [
  None<Missing<typeof Input, Valued>>,
  None<Missing<typeof Textarea, Valued>>,
  None<Missing<typeof NumberInput, Valued>>,
  None<Missing<typeof PasswordInput, Valued>>,
  None<Missing<typeof PinInput, Valued>>,
  None<Missing<typeof Select, Valued>>,
  None<Missing<typeof Combobox, Valued>>,
  None<Missing<typeof MultiSelect, Valued>>,
  None<Missing<typeof TagsInput, Valued>>,
  None<Missing<typeof DatePicker, Valued>>,
  None<Missing<typeof DateRangePicker, Valued>>,
  None<Missing<typeof PhoneInput, Valued>>,
  None<Missing<typeof AddressInput, Valued>>,
  None<Missing<typeof Rating, Valued>>,
  None<Missing<typeof RadioGroup, Valued>>,
  None<Missing<typeof SegmentedControl, Valued>>,
  None<Missing<typeof Slider, Valued>>,
  None<Missing<typeof ColorPicker, Valued>>,
  None<Missing<typeof RichTextEditor, Valued>>,
  // It keeps its files in a list, so there is no value to give it.
  None<Missing<typeof FileUpload, Shared>>,
];

const LABEL = "Favorite thing";
const HELP = "Pick the one you like the most.";
const ERROR = "This one is taken.";

/** The part people type in or press: the one named by the label. */
const findControl = () => screen.getByLabelText(new RegExp(`^${LABEL}`));

describe.each(Object.entries(controls))("%s as a field", (_, control) => {
  it("is named by its label", () => {
    render(control.render({ label: LABEL }));
    expect(findControl()).toBeInTheDocument();
  });

  it("is described by its help text and its error, and shows both", () => {
    render(control.render({ label: LABEL, helpText: HELP, error: ERROR }));
    expect(screen.getByText(HELP)).toBeVisible();
    expect(screen.getByRole("alert")).toHaveTextContent(ERROR);
    const description = findControl().getAttribute("aria-describedby") ?? "";
    const described = description
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(described).toContain(HELP);
    expect(described).toContain(ERROR);
  });

  it("is marked as wrong when there is an error", () => {
    render(control.render({ label: LABEL, error: true }));
    const element = findControl();
    // A button cannot be aria-invalid, so those are marked with data-error.
    expect(
      element.getAttribute("aria-invalid") === "true" || element.hasAttribute("data-error")
    ).toBe(true);
  });

  it("says when it is required", () => {
    render(control.render({ label: LABEL, required: true }));
    const element = findControl();
    const named = (element.getAttribute("aria-labelledby") ?? "")
      .split(" ")
      .map((id) => document.getElementById(id)?.textContent)
      .join(" ");
    expect(
      (element as HTMLInputElement).required ||
        element.getAttribute("aria-required") === "true" ||
        named.includes("required")
    ).toBe(true);
  });

  it.skipIf(control.name === false)("sends its value with a form", () => {
    render(<form data-testid="form">{control.render({ label: LABEL, name: "thing" })}</form>);
    const data = new FormData(screen.getByTestId<HTMLFormElement>("form"));
    expect(data.has("thing")).toBe(true);
    expect(data.get("thing")).not.toBe("");
  });

  it("puts className on the outermost element and controlClassName inside it", () => {
    const { container } = render(
      control.render({ label: LABEL, className: "outer", controlClassName: "inner" })
    );
    expect(container.firstElementChild).toHaveClass("outer");
    const inner = container.querySelector(".inner");
    expect(inner).not.toBeNull();
    expect(inner).not.toBe(container.firstElementChild);
    expect(container.querySelector("[controlclassname]")).toBeNull();
  });

  it("puts className on the control when nothing is drawn around it", () => {
    const { container } = render(control.render({ className: "outer", "aria-label": LABEL }));
    expect(container.querySelector(".outer")).not.toBeNull();
    expect(container.querySelectorAll(".outer")).toHaveLength(1);
  });

  it("stays in place when its first error appears", () => {
    const { container, rerender } = render(control.render({ className: "outer" }));
    const element = container.querySelector(".outer");
    expect(element).not.toBeNull();
    rerender(control.render({ className: "outer", error: ERROR, helpText: HELP }));
    expect(screen.getByRole("alert")).toHaveTextContent(ERROR);
    // The same element, not a new one: a new one would lose focus and what was typed.
    expect(container.contains(element)).toBe(true);
  });

  it("takes focus through its ref", async () => {
    const ref = React.createRef<HTMLElement>();
    render(control.render({ label: LABEL, ref: ref as React.Ref<never> }));
    // The editor is ready a moment after the first render.
    const element = await screen.findByLabelText(new RegExp(`^${LABEL}`));
    ref.current?.focus();
    expect(element.contains(document.activeElement)).toBe(true);
  });
});

describe("Field around a control of the app's own", () => {
  it("connects label, help and error", () => {
    render(
      <Field label={LABEL} helpText={HELP} error={ERROR} required>
        {(control) => <input {...control} />}
      </Field>
    );
    const input = screen.getByLabelText(new RegExp(`^${LABEL}`));
    expect(input).toHaveAccessibleDescription(`${ERROR} ${HELP}`);
    expect(input).toBeInvalid();
    expect(input).toBeRequired();
  });

  it("takes no room around a control that has no label, help or error", () => {
    const { container } = render(<Field>{(control) => <input {...control} />}</Field>);
    expect(container.firstElementChild).toHaveClass("contents");
    expect(container.firstElementChild?.children).toHaveLength(1);
  });
});
