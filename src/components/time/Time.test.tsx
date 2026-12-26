import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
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

it("shows the same day everywhere for a date without a time", () => {
  // West and east of UTC.
  for (const timeZone of ["America/New_York", "Pacific/Auckland"]) {
    const { unmount } = render(<Time value="2026-12-21" timeZone={timeZone} withTime />);
    expect(screen.getByText("Dec 21, 2026")).toHaveAttribute("datetime", "2026-12-21");
    unmount();
  }
});

it("counts whole days from a date without a time", () => {
  vi.useFakeTimers({ now: new Date("2026-12-22T03:00:00Z") });
  // Still the 21st in New York.
  render(<Time value="2026-12-21" format="relative" timeZone="America/New_York" />);
  render(<Time value="2026-12-22" format="relative" timeZone="America/New_York" />);
  expect(screen.getByText("today")).toBeInTheDocument();
  expect(screen.getByText("tomorrow")).toBeInTheDocument();
  vi.useRealTimers();
});

it("can always show a number of decimals", () => {
  render(
    <>
      <FormattedNumber value={1200} currency="SEK" minimumFractionDigits={2} />
      <FormattedNumber value={1} minimumFractionDigits={3} />
      <FormattedNumber value={1200} compact minimumFractionDigits={2} />
      <FormattedNumber value={1300} currency="SEK" />
    </>
  );
  expect(screen.getByText(/1,200\.00/)).toBeInTheDocument();
  expect(screen.getByText("1.000")).toBeInTheDocument();
  expect(screen.getByText("1.20K")).toBeInTheDocument();
  expect(screen.getByText(/1,300$/)).toBeInTheDocument();
});
