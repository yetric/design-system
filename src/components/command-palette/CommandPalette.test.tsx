import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Home, Settings } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { useState } from "react";

import { LinkProvider } from "../../lib/link";
import { LocaleProvider } from "../../lib/messages";
import { Button } from "../button/Button";
import { CommandPalette, type CommandPaletteItem } from "./CommandPalette";

const createItems = () => [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Open dashboard",
    icon: Home,
    onSelect: vi.fn(),
    group: "General",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Update preferences",
    icon: Settings,
    onSelect: vi.fn(),
    group: "General",
  },
  {
    id: "help",
    label: "Help center",
    description: "Browse support guides",
    onSelect: vi.fn(),
  },
];

describe("CommandPalette", () => {
  it("opens and closes with the keyboard shortcut in uncontrolled mode", async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={createItems()} />);

    expect(screen.queryByRole("dialog", { name: /command menu/i })).not.toBeInTheDocument();

    await user.keyboard("{Control>}k{/Control}");
    expect(screen.getByRole("dialog", { name: /command menu/i })).toBeInTheDocument();

    await user.keyboard("{Control>}k{/Control}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: /command menu/i })).not.toBeInTheDocument();
    });
  });

  it("renders a trigger and grouped items", async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={createItems()} trigger={<Button>Open palette</Button>} />);

    await user.click(screen.getByRole("button", { name: /open palette/i }));

    expect(screen.getByText("General")).toBeInTheDocument();
    expect(screen.getByText("Dashboard")).toBeInTheDocument();
    expect(screen.getByText("Open dashboard")).toBeInTheDocument();
    expect(screen.getByText("Help center")).toBeInTheDocument();
  });

  it("shows an empty state when no results match", async () => {
    const user = userEvent.setup();
    render(<CommandPalette items={createItems()} trigger={<Button>Open palette</Button>} />);

    await user.click(screen.getByRole("button", { name: /open palette/i }));
    await user.type(screen.getByPlaceholderText(/search commands/i), "billing");

    expect(screen.getByText("No results.")).toBeInTheDocument();
    expect(screen.getByText(/try another word/i)).toBeInTheDocument();
  });

  it("supports controlled usage and closes after selection", async () => {
    const user = userEvent.setup();
    const items = createItems();
    const onOpenChange = vi.fn();

    render(<CommandPalette items={items} open={true} onOpenChange={onOpenChange} />);

    await user.click(screen.getByText("Dashboard"));

    expect(items[0].onSelect).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("finds two items with the same name, and does not match on the id", async () => {
    const user = userEvent.setup();
    const first = vi.fn();
    const second = vi.fn();
    render(
      <CommandPalette
        open
        onOpenChange={vi.fn()}
        items={[
          { id: "xq1", label: "Anna Berg", onSelect: first },
          { id: "xq2", label: "Anna Berg", onSelect: second },
        ]}
      />
    );
    await user.keyboard("anna{ArrowDown}{Enter}");
    expect(first).not.toHaveBeenCalled();
    expect(second).toHaveBeenCalledOnce();
    await user.clear(screen.getByRole("combobox"));
    await user.keyboard("xq");
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("takes any kind of icon", () => {
    const base = { onSelect: vi.fn() };
    render(
      <CommandPalette
        open
        items={[
          { ...base, id: "1", label: "Component", icon: Home },
          { ...base, id: "2", label: "Element", icon: <img src="/a.png" alt="" /> },
          { ...base, id: "3", label: "Emoji", icon: "🏒" },
        ]}
      />
    );
    expect(screen.getByRole("option", { name: "Component" }).querySelector("svg")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Element" }).querySelector("img")).toBeTruthy();
    // The emoji is decoration, so it is not part of the name.
    expect(screen.getByRole("option", { name: "Emoji" })).toHaveTextContent("🏒");
  });

  describe("links", () => {
    const setup = () => {
      const followed = vi.fn();
      const onOpenChange = vi.fn();
      const RouterLink = (props: React.ComponentProps<"a">) => (
        <a
          {...props}
          onClick={(event) => {
            props.onClick?.(event);
            event.preventDefault();
            followed(props.href, event.ctrlKey);
          }}
        >
          {props.children}
        </a>
      );
      render(
        <LinkProvider component={RouterLink}>
          <CommandPalette
            open
            onOpenChange={onOpenChange}
            items={[
              { id: "a", label: "Orders", href: "/orders" },
              { id: "b", label: "Customers", href: "/customers" },
            ]}
          />
        </LinkProvider>
      );
      return { followed, onOpenChange, user: userEvent.setup() };
    };

    it("go through the router of the app when clicked", async () => {
      const { followed, onOpenChange, user } = setup();
      const option = screen.getByRole("option", { name: "Orders" });
      expect(option).toHaveAttribute("href", "/orders");
      await user.click(option);
      expect(followed.mock.calls).toEqual([["/orders", false]]);
      await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[false]]));
    });

    it("work with Enter, once, and with Ctrl+Enter for a new tab", async () => {
      const { followed, onOpenChange, user } = setup();
      await user.keyboard("{ArrowDown}{Enter}");
      expect(followed.mock.calls).toEqual([["/customers", false]]);
      await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[false]]));
      await user.keyboard("{Control>}{Enter}{/Control}");
      expect(followed).toHaveBeenLastCalledWith("/customers", true);
    });
  });

  describe("results from the app", () => {
    const item = (label: string): CommandPaletteItem => ({ id: label, label, onSelect: vi.fn() });

    it("shows them as they are, and clears the text after closing", async () => {
      const user = userEvent.setup();
      const onSearchChange = vi.fn();
      function App() {
        const [search, setSearch] = useState("");
        return (
          <CommandPalette
            trigger={<Button>Find</Button>}
            filter={false}
            search={search}
            onSearchChange={(next) => {
              onSearchChange(next);
              setSearch(next);
            }}
            items={search ? [item("Zebra"), item("Apple")] : []}
          />
        );
      }
      render(<App />);
      await user.click(screen.getByRole("button", { name: "Find" }));
      await user.keyboard("q");
      const names = screen.getAllByRole("option").map((option) => option.textContent);
      expect(names).toEqual(["Zebra", "Apple"]);
      await user.keyboard("{Escape}");
      await waitFor(() => expect(onSearchChange).toHaveBeenLastCalledWith(""));
      await user.click(screen.getByRole("button", { name: "Find" }));
      expect(screen.getByRole("combobox")).toHaveValue("");
    });

    it("chooses the first of a new answer, unless the reader has moved", async () => {
      const user = userEvent.setup();
      const palette = (...labels: string[]) => (
        <CommandPalette open filter={false} items={labels.map(item)} />
      );
      const { rerender } = render(palette("B", "C"));
      const chosen = () => screen.getByRole("option", { selected: true });
      expect(chosen()).toHaveTextContent("B");
      rerender(palette("A", "B", "C"));
      await waitFor(() => expect(chosen()).toHaveTextContent("A"));
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-activedescendant", chosen().id);
      await user.keyboard("{ArrowDown}");
      rerender(palette("0", "A", "B", "C"));
      expect(chosen()).toHaveTextContent("B");
    });

    it("says when it is loading, and when there is nothing", () => {
      const props = { open: true, filter: false, emptyText: "Nobody here" };
      const { rerender } = render(<CommandPalette {...props} items={[]} isLoading />);
      expect(screen.getByRole("status")).toHaveTextContent("Loading");
      expect(screen.queryByText("Nobody here")).not.toBeInTheDocument();
      rerender(<CommandPalette {...props} items={[]} />);
      expect(screen.getByRole("status")).toHaveTextContent("Nobody here");
      rerender(<CommandPalette {...props} items={[item("A")]} isLoading />);
      expect(screen.getByRole("option", { name: "A" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Loading");
    });
  });

  it("opens with / when asked to, but not while typing", async () => {
    const user = userEvent.setup();
    const { rerender } = render(<CommandPalette items={createItems()} />);
    await user.keyboard("/");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    rerender(
      <>
        <input aria-label="Name" />
        <CommandPalette items={createItems()} slashShortcut />
      </>
    );
    await user.type(screen.getByRole("textbox", { name: "Name" }), "a/b");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.tab();
    await user.keyboard("/");
    expect(screen.getByRole("combobox")).toHaveValue("");
    await user.keyboard("a/b");
    expect(screen.getByRole("combobox")).toHaveValue("a/b");
  });

  describe("while items change", () => {
    const item = (id: string, label = id): CommandPaletteItem => ({ id, label, onSelect: vi.fn() });
    const palette = (items: CommandPaletteItem[], filter = false) => (
      <CommandPalette open filter={filter} items={items} />
    );
    const chosen = () => screen.getByRole("option", { selected: true });
    const expectAnnounced = (name: string) => {
      expect(chosen()).toHaveTextContent(name);
      expect(screen.getByRole("combobox")).toHaveAttribute("aria-activedescendant", chosen().id);
    };

    it("chooses the first when the one the reader moved to is gone", async () => {
      const user = userEvent.setup();
      const { rerender } = render(palette([item("A"), item("B"), item("C")]));
      await user.keyboard("{ArrowDown}");
      rerender(palette([item("X"), item("Y")]));
      expectAnnounced("X");
      rerender(palette([item("W"), item("X")]));
      expectAnnounced("W");
    });

    it("announces the first again after the list was empty", () => {
      const { rerender } = render(palette([item("A"), item("B"), item("C")]));
      expectAnnounced("A");
      rerender(palette([]));
      rerender(palette([item("A"), item("D")]));
      expectAnnounced("A");
      rerender(palette([]));
      rerender(palette([item("A")]));
      expectAnnounced("A");
    });

    it("finds an item by its new text, and keeps it chosen", async () => {
      const user = userEvent.setup();
      const { rerender } = render(palette([item("1", "Orders"), item("2", "Loading")], true));
      await user.keyboard("{ArrowDown}");
      rerender(palette([item("1", "Orders"), item("2", "Anna Berg")], true));
      expectAnnounced("Anna Berg");
      await user.keyboard("anna");
      expectAnnounced("Anna Berg");
    });

    it("does not take Ctrl alone for moving", async () => {
      const user = userEvent.setup();
      const { rerender } = render(palette([item("B")]));
      await user.keyboard("{Control>}");
      rerender(palette([item("A"), item("B")]));
      expectAnnounced("A");
      await user.keyboard("j{/Control}");
      rerender(palette([item("0"), item("A"), item("B")]));
      expectAnnounced("B");
    });
  });

  it("lets Enter press a button in the empty text", async () => {
    const user = userEvent.setup();
    const create = vi.fn();
    render(<CommandPalette open items={[]} emptyText={<Button onClick={create}>Create</Button>} />);
    screen.getByRole("button", { name: "Create" }).focus();
    await user.keyboard("{Enter}");
    expect(create).toHaveBeenCalledOnce();
  });

  it("closes after opening a new tab, also when the router leaves such clicks alone", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onOpenChange = vi.fn();
    // As the link of wouter does.
    const RouterLink = ({ onClick, children, ...props }: React.ComponentProps<"a">) => (
      <a
        {...props}
        onClick={(event) => {
          event.preventDefault();
          if (event.ctrlKey || event.metaKey || event.shiftKey) return;
          onClick?.(event);
        }}
      >
        {children}
      </a>
    );
    render(
      <LinkProvider component={RouterLink}>
        <CommandPalette
          open
          onOpenChange={onOpenChange}
          items={[{ id: "a", label: "Orders", href: "/orders", onSelect }]}
        />
      </LinkProvider>
    );
    await user.keyboard("{Control>}{Enter}{/Control}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(onOpenChange.mock.calls).toEqual([[false]]));
    await user.keyboard("{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(2);
  });

  it("names the field and the list in the language of the app", () => {
    const { unmount } = render(
      <LocaleProvider locale="sv">
        <CommandPalette open items={createItems()} />
      </LocaleProvider>
    );
    expect(screen.getByRole("combobox", { name: "Sök…" })).toBeInTheDocument();
    expect(screen.getByRole("listbox", { name: "Förslag" })).toBeInTheDocument();
    unmount();
    render(<CommandPalette open items={createItems()} placeholder="Find a page" />);
    expect(screen.getByRole("combobox", { name: "Find a page" })).toBeInTheDocument();
  });

  it("moves focus to the content after following a link, and back to the button otherwise", async () => {
    const user = userEvent.setup();
    render(
      <>
        <CommandPalette
          trigger={<Button>Find</Button>}
          items={[{ id: "a", label: "Orders", href: "#orders" }]}
        />
        <main tabIndex={-1}>Content</main>
      </>
    );
    await user.click(screen.getByRole("button", { name: "Find" }));
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.getByRole("button", { name: "Find" })).toHaveFocus());
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("option", { name: "Orders" }));
    await waitFor(() => expect(screen.getByRole("main")).toHaveFocus());
  });
});
