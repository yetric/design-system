import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import * as React from "react";
import { usePageChange } from ".";

let grow: () => void;
let height = 5000;

function App({ page, children }: { page: string; children?: React.ReactNode }) {
  usePageChange(page);
  return (
    <main tabIndex={-1}>
      <a href="#x">Follow</a>
      {children}
    </main>
  );
}
const scrollByReader = (place: number) => {
  window.scrollTo(0, place);
  fireEvent.scroll(window);
};

describe("usePageChange", () => {
  beforeEach(() => {
    height = 5000;
    sessionStorage.clear();
    history.scrollRestoration = "auto"; // Not in jsdom.
    history.replaceState(null, "", "/a");
    document.title = "A";
    window.scrollY = 0;
    vi.spyOn(window, "scrollTo").mockImplementation(((x: number | ScrollToOptions, y?: number) => {
      window.scrollY = Math.min(height, typeof x === "number" ? (y ?? 0) : (x.top ?? 0));
    }) as typeof window.scrollTo);
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          grow = callback;
        }
        observe() {}
        disconnect() {
          grow = () => {};
        }
      }
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  const goTo = (rerender: (ui: React.ReactNode) => void) => {
    act(() => screen.getByRole("link").focus());
    fireEvent.click(screen.getByRole("link"));
    history.pushState(null, "", "/b");
    rerender(<App page="/b" />);
  };
  const goBack = (rerender: (ui: React.ReactNode) => void) => {
    history.replaceState(null, "", "/a");
    fireEvent.popState(window);
    rerender(<App page="/a" />);
  };

  it("starts a new page at the top, with the focus on the content, and says its title", async () => {
    const { rerender, unmount } = render(<App page="/a" />);
    expect(screen.getByRole("main")).not.toHaveFocus();
    scrollByReader(900);
    goTo(rerender);
    expect(window.scrollY).toBe(0);
    expect(screen.getByRole("main")).toHaveFocus();
    const said = document.querySelector("body > [aria-live]");
    const style = document.head.appendChild(document.createElement("style"));
    await act(async () => {});
    expect(said).toBeEmptyDOMElement();
    style.remove();
    document.title = "B";
    await waitFor(() => expect(said).toHaveTextContent("B"));
    // Only a new page is said, not a count of unread messages.
    document.title = "(1) B";
    await act(async () => {});
    expect(said).toHaveTextContent(/^B$/);
    unmount();
    expect(said).not.toBeInTheDocument();
    expect(history.scrollRestoration).toBe("auto");
  });

  it("goes back to the place when the page has grown, unless the reader scrolls", () => {
    const { rerender } = render(<App page="/a" />);
    scrollByReader(900);
    goTo(rerender);
    height = 100;
    goBack(rerender);
    fireEvent.scroll(window);
    expect(window.scrollY).toBe(100);
    height = 5000;
    grow();
    expect(window.scrollY).toBe(900);

    goTo(rerender);
    height = 100;
    goBack(rerender);
    fireEvent.wheel(window);
    height = 5000;
    grow();
    expect(window.scrollY).toBe(100);
  });

  it("remembers the places when the page is loaded again", () => {
    const first = render(<App page="/a" />);
    scrollByReader(900);
    fireEvent(window, new Event("pagehide"));
    first.unmount();
    history.replaceState(null, "", "/b");
    const { rerender } = render(<App page="/b" />);
    goBack(rerender);
    expect(window.scrollY).toBe(900);
  });

  it("leaves the focus in a field that the new page gives it to", () => {
    const { rerender } = render(<App page="/a" />);
    rerender(
      <App page="/b">
        <input key="b" autoFocus />
      </App>
    );
    expect(screen.getByRole("textbox")).toHaveFocus();
  });
});
