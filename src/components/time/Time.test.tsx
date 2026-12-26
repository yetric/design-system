import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { LocaleProvider } from "../../lib/messages";
import { FormattedNumber, Time } from "./Time";

it("writes dates and numbers in the language of the app", () => {
  render(
    <LocaleProvider locale="sv">
      <Time value="2026-03-14T12:00:00Z" format="long" timeZone="Europe/Stockholm" />
      <Time value={Date.now() - 5 * 60_000 - 1000} format="relative" />
      <FormattedNumber value={0.125} percent />
    </LocaleProvider>
  );
  expect(screen.getByText("14 mars 2026")).toHaveAttribute("datetime", "2026-03-14T12:00:00.000Z");
  expect(screen.getByText("för 5 minuter sedan")).toHaveAttribute("title");
  expect(screen.getByText(/^12,5\s%$/)).toBeInTheDocument();
});

it("shows nothing for a date that is not a date", () => {
  const { container } = render(<Time value="soon" />);
  expect(container).toBeEmptyDOMElement();
});
