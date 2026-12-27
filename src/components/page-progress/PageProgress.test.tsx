import { act, render, screen } from "@testing-library/react";
import { LocaleProvider } from "../../lib/messages";
import { PageProgress } from "./PageProgress";

const bar = () => document.querySelector("[data-page-progress]");
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

describe("PageProgress", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("shows nothing for quick answers, then a bar, and says so when it takes long", () => {
    const page = (isLoading: boolean) => (
      <LocaleProvider locale="sv">
        <PageProgress isLoading={isLoading} />
      </LocaleProvider>
    );
    const { rerender } = render(page(true));
    wait(150);
    expect(bar()).toBeNull();
    rerender(page(false));
    wait(100);
    rerender(page(true));
    wait(150);
    expect(bar()).toBeNull();
    wait(100);
    expect(bar()).toBeInTheDocument();
    expect(screen.queryByText("Laddar")).toBeNull();
    wait(2000);
    expect(screen.getByText("Laddar")).toHaveAttribute("aria-live", "polite");
    rerender(page(false));
    expect(bar()).toBeNull();
    expect(screen.queryByText("Laddar")).toBeNull();
  });
});
