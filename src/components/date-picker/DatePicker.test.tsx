import { useState } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { LocaleProvider } from "../../lib/messages";
import { DatePicker } from "./DatePicker";

describe("DatePicker", () => {
  it("renders with placeholder text", () => {
    render(<DatePicker />);

    expect(screen.getByRole("button", { name: "Pick a date" })).toBeInTheDocument();
  });

  it("opens popover when trigger clicked", async () => {
    const user = userEvent.setup();

    render(<DatePicker />);

    await user.click(screen.getByRole("button", { name: "Pick a date" }));

    expect(screen.getByRole("grid")).toBeInTheDocument();
  });

  it("displays formatted date when value provided", () => {
    render(<DatePicker value={new Date(2026, 4, 29)} />);

    expect(screen.getByRole("button", { name: "May 29, 2026" })).toBeInTheDocument();
  });

  it("calls onChange when date selected", async () => {
    const user = userEvent.setup();
    const handleChange = vi.fn();

    function TestDatePicker() {
      const [value, setValue] = useState<Date | undefined>(new Date(2026, 4, 20));

      return (
        <DatePicker
          value={value}
          onChange={(nextValue) => {
            handleChange(nextValue);
            setValue(nextValue);
          }}
        />
      );
    }

    render(<TestDatePicker />);

    await user.click(screen.getByRole("button", { name: "May 20, 2026" }));
    await user.click(screen.getByRole("button", { name: /May 23rd, 2026/i }));

    expect(handleChange).toHaveBeenCalledWith(new Date(2026, 4, 23));
  });

  it("disabled state prevents interaction", async () => {
    const user = userEvent.setup();

    render(<DatePicker disabled />);

    const trigger = screen.getByRole("button", { name: "Pick a date" });

    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  });

  it("names the button with both label and date, and shows errors", () => {
    render(<DatePicker label="Delivery" value={new Date(2026, 4, 29)} error="Too early" />);

    const button = screen.getByRole("button", { name: "Delivery May 29, 2026" });
    expect(button).toHaveAccessibleDescription("Too early");
  });

  it("is in Swedish when the app is", async () => {
    render(
      <LocaleProvider locale="sv">
        <DatePicker value={new Date(2026, 4, 29)} />
      </LocaleProvider>
    );

    await userEvent.click(screen.getByRole("button", { name: "29 maj 2026" }));
    expect(screen.getByRole("grid", { name: "maj 2026" })).toBeInTheDocument();
  });

  it("says that a date is required", () => {
    const { rerender } = render(<DatePicker label="Due" placeholder="None" required />);
    expect(screen.getByRole("button", { name: "Due None required" })).toBeInTheDocument();
    rerender(<DatePicker label="Due" placeholder="None" />);
    expect(screen.getByRole("button", { name: "Due None" })).toBeInTheDocument();
  });
});

describe("DatePicker with plain dates", () => {
  it("takes the day as text and shows that day", () => {
    render(<DatePicker value="2027-03-01" />);
    expect(screen.getByRole("button", { name: "March 1, 2027" })).toBeInTheDocument();
  });

  it("sends the day with a form as it was given", () => {
    render(
      <form data-testid="form">
        <DatePicker name="day" defaultValue="2027-03-01" />
      </form>
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("day")).toBe("2027-03-01");
  });

  it("uses only the day from text with a time", () => {
    // 23:00 in UTC is the next day in Stockholm. The day as written is what counts.
    render(<DatePicker value="2027-03-01T23:00:00Z" />);
    expect(screen.getByRole("button", { name: "March 1, 2027" })).toBeInTheDocument();
  });

  it("gives onChange the day as text too", async () => {
    const onChange = vi.fn();
    render(<DatePicker defaultValue="2027-03-01" onChange={onChange} />);
    await userEvent.click(screen.getByRole("button", { name: "March 1, 2027" }));
    await userEvent.click(screen.getByRole("button", { name: /March 15/ }));
    expect(onChange).toHaveBeenCalledWith(new Date(2027, 2, 15), "2027-03-15");
  });

  it("takes limits as text", async () => {
    render(<DatePicker defaultValue="2027-03-10" minDate="2027-03-05" maxDate="2027-03-20" />);
    await userEvent.click(screen.getByRole("button", { name: "March 10, 2027" }));
    expect(screen.getByRole("button", { name: /March 4/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /March 21/ })).toBeDisabled();
    expect(screen.getByRole("button", { name: /March 12/ })).toBeEnabled();
  });

  it("writes the day as the options say", () => {
    render(<DatePicker value="2027-03-01" format={{ year: "numeric", month: "short" }} />);
    expect(screen.getByRole("button", { name: "Mar 2027" })).toBeInTheDocument();
  });

  it("shows nothing chosen for text that is not a day", () => {
    render(<DatePicker value="2027-02-31" placeholder="Pick" />);
    expect(screen.getByRole("button", { name: "Pick" })).toBeInTheDocument();
  });

  it.each(["2027-13-01", "2027-00-10", "2027-02-31", "2027-3-1", "tomorrow"])(
    "shows nothing chosen for %s",
    (text) => {
      render(<DatePicker value={text} placeholder="Pick" />);
      expect(screen.getByRole("button", { name: "Pick" })).toBeInTheDocument();
    }
  );

  it("keeps a year below 100 as it is written", () => {
    render(
      <form data-testid="form">
        <DatePicker name="day" value="0027-03-01" />
      </form>
    );
    expect(new FormData(screen.getByTestId<HTMLFormElement>("form")).get("day")).toBe("0027-03-01");
  });

  it("writes the chosen day also with a time zone in the options", () => {
    render(
      <DatePicker value="2027-03-01" format={{ dateStyle: "long", timeZone: "Pacific/Niue" }} />
    );
    expect(screen.getByRole("button", { name: "March 1, 2027" })).toBeInTheDocument();
  });

  it("uses the usual text for a format that is not options", () => {
    render(<DatePicker value="2027-03-01" format={"PPP" as never} />);
    expect(screen.getByRole("button", { name: "March 1, 2027" })).toBeInTheDocument();
    render(<DatePicker value="2027-03-02" format={null as never} />);
    expect(screen.getByRole("button", { name: "March 2, 2027" })).toBeInTheDocument();
  });
});
