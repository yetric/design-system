import type { Meta, StoryObj } from "@storybook/react-vite";
import { useEffect, useState } from "react";
import { Bell, BookOpen, Home, Settings, Users } from "lucide-react";
import { expect, fn, screen, waitFor } from "storybook/test";

import { Button } from "../button/Button";
import { Avatar } from "../avatar/Avatar";
import { CommandPalette, type CommandPaletteItem } from "./CommandPalette";

const items = [
  {
    id: "dashboard",
    label: "Dashboard",
    description: "Jump back to the main workspace.",
    icon: Home,
    onSelect: fn(),
    group: "Navigation",
  },
  {
    id: "team",
    label: "Team members",
    description: "Manage your collaborators and roles.",
    icon: Users,
    onSelect: fn(),
    group: "Navigation",
  },
  {
    id: "notifications",
    label: "Notifications",
    description: "Open recent alerts and updates.",
    icon: Bell,
    onSelect: fn(),
    group: "Actions",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Update workspace preferences.",
    icon: Settings,
    onSelect: fn(),
    group: "Actions",
  },
  {
    id: "docs",
    label: "Documentation",
    description: "Browse the design system docs.",
    icon: BookOpen,
    onSelect: fn(),
  },
];

const meta = {
  title: "Components/CommandPalette",
  component: CommandPalette,
  tags: ["autodocs"],
  args: {
    items,
    placeholder: "Search pages, actions, and docs…",
  },
} satisfies Meta<typeof CommandPalette>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    trigger: <Button>Open command palette</Button>,
  },
};

export const InitiallyOpen: Story = {
  args: {
    open: true,
    onOpenChange: fn(),
  },
};

const people = ["Anna Berg", "Anders Ek", "Björn Holm", "Karin Lund", "Lars Nyström", "Åsa Dahl"];

/** Stands in for a server that answers after a while. */
function usePeople(search: string) {
  const [answer, setAnswer] = useState<{ search: string; items: CommandPaletteItem[] }>();
  useEffect(() => {
    if (!search) return;
    const timer = setTimeout(() => {
      const found = people.filter((name) => name.toLowerCase().includes(search.toLowerCase()));
      setAnswer({
        search,
        items: found.map((name) => ({
          id: name,
          label: name,
          description: "Customer",
          group: "Customers",
          icon: <Avatar size="xs" fallback={name[0]} />,
          href: `#${name}`,
        })),
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);
  return {
    items: search ? (answer?.items ?? []) : [],
    isLoading: search !== "" && answer?.search !== search,
  };
}

/**
 * For searching data: load `items` for what is typed, and set `filter` to false so they are shown as
 * they come. With `href` a result is a real link. This one opens with / too.
 */
export const ResultsFromAServer: Story = {
  render: function Render() {
    const [search, setSearch] = useState("");
    const { items: found, isLoading } = usePeople(search.trim());
    return (
      <CommandPalette
        trigger={<Button>Find a customer</Button>}
        slashShortcut
        placeholder="Name of a customer"
        search={search}
        onSearchChange={setSearch}
        filter={false}
        items={found}
        isLoading={isLoading}
        emptyText={search ? `No customer is called “${search}”.` : "Type a name to search."}
      />
    );
  },
  play: async ({ userEvent }) => {
    await userEvent.keyboard("/");
    await userEvent.type(await screen.findByRole("combobox"), "an");
    await expect(screen.getByRole("status")).toHaveTextContent("Loading");
    await waitFor(() => expect(screen.getAllByRole("option")).toHaveLength(2));
    await expect(screen.getByRole("option", { selected: true })).toHaveTextContent("Anna Berg");
  },
};
