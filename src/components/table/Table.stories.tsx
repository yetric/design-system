import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, screen, waitFor } from "storybook/test";
import { Star } from "lucide-react";
import { useState } from "react";

import { Anchor } from "../anchor/Anchor";
import { Badge } from "../badge/Badge";
import { IconButton } from "../icon-button/IconButton";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./Table";

const meta = {
  title: "Components/Table",
  component: Table,
  tags: ["autodocs"],
} satisfies Meta<typeof Table>;

export default meta;
type Story = StoryObj<typeof meta>;

const invoices = [
  { id: "INV-001", client: "Acme Corp", amount: 12500, status: "paid" },
  { id: "INV-002", client: "Globex Inc", amount: 8300, status: "pending" },
  { id: "INV-003", client: "Initech", amount: 3750, status: "overdue" },
  { id: "INV-004", client: "Umbrella Ltd", amount: 21000, status: "paid" },
  { id: "INV-005", client: "Weyland Corp", amount: 6100, status: "pending" },
];

const statusVariant: Record<string, "success" | "warning" | "destructive"> = {
  paid: "success",
  pending: "warning",
  overdue: "destructive",
};

function InvoiceRows() {
  return (
    <>
      {invoices.map((inv) => (
        <TableRow key={inv.id}>
          <TableCell className="font-medium">{inv.id}</TableCell>
          <TableCell>{inv.client}</TableCell>
          <TableCell>
            <Badge appearance="soft" variant={statusVariant[inv.status]} size="sm">
              {inv.status}
            </Badge>
          </TableCell>
          <TableCell className="text-right">
            {inv.amount.toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </TableCell>
        </TableRow>
      ))}
    </>
  );
}

function InvoiceHeaders() {
  return (
    <TableRow>
      <TableHead>Invoice</TableHead>
      <TableHead>Client</TableHead>
      <TableHead>Status</TableHead>
      <TableHead className="text-right">Amount</TableHead>
    </TableRow>
  );
}

export const Default: Story = {
  render: () => (
    <Table>
      <TableCaption>Invoices for Q2 2026.</TableCaption>
      <TableHeader>
        <InvoiceHeaders />
      </TableHeader>
      <TableBody>
        <InvoiceRows />
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right">
            {invoices
              .reduce((s, i) => s + i.amount, 0)
              .toLocaleString("en-US", { style: "currency", currency: "USD" })}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
};

export const Density: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {(["compact", "default", "comfortable"] as const).map((d) => (
        <div key={d}>
          <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            {d}
          </p>
          <Table density={d}>
            <TableHeader>
              <InvoiceHeaders />
            </TableHeader>
            <TableBody>
              <InvoiceRows />
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
};

export const Borders: Story = {
  render: () => (
    <div className="flex flex-col gap-8">
      {(["rows", "grid", "outer", "none"] as const).map((b) => (
        <div key={b}>
          <p className="text-muted-foreground mb-2 text-xs font-semibold tracking-wide uppercase">
            {b}
          </p>
          <Table borders={b}>
            <TableHeader>
              <InvoiceHeaders />
            </TableHeader>
            <TableBody>
              <InvoiceRows />
            </TableBody>
          </Table>
        </div>
      ))}
    </div>
  ),
};

export const Striped: Story = {
  render: () => (
    <Table striped>
      <TableHeader>
        <InvoiceHeaders />
      </TableHeader>
      <TableBody>
        <InvoiceRows />
      </TableBody>
    </Table>
  ),
};

export const StripedGrid: Story = {
  render: () => (
    <Table striped borders="grid">
      <TableHeader>
        <InvoiceHeaders />
      </TableHeader>
      <TableBody>
        <InvoiceRows />
      </TableBody>
    </Table>
  ),
};

export const StickyHeader: Story = {
  render: () => (
    <div className="border-border rounded-md border">
      <Table stickyHeader maxHeight="12rem">
        <TableHeader>
          <InvoiceHeaders />
        </TableHeader>
        <TableBody>
          {Array.from({ length: 20 }, (_, i) => ({
            id: `INV-${String(i + 1).padStart(3, "0")}`,
            client: invoices[i % invoices.length].client,
            amount: (i + 1) * 1000,
            status: invoices[i % invoices.length].status,
          })).map((inv) => (
            <TableRow key={inv.id}>
              <TableCell className="font-medium">{inv.id}</TableCell>
              <TableCell>{inv.client}</TableCell>
              <TableCell>
                <Badge
                  appearance="soft"
                  variant={statusVariant[inv.status as keyof typeof statusVariant]}
                  size="sm"
                >
                  {inv.status}
                </Badge>
              </TableCell>
              <TableCell className="text-right">
                {inv.amount.toLocaleString("en-US", { style: "currency", currency: "USD" })}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};

function LoadingStory() {
  const [isLoading, setIsLoading] = useState(true);
  const columns = [
    { accessorKey: "id", header: "Invoice" },
    { accessorKey: "client", header: "Client" },
    { accessorKey: "status", header: "Status" },
    { accessorKey: "amount", header: "Amount" },
  ];
  return (
    <div className="w-full min-w-[480px] space-y-4">
      <button className="text-sm underline" onClick={() => setIsLoading((v) => !v)}>
        Toggle loading ({isLoading ? "on" : "off"})
      </button>
      <Table data={invoices} columns={columns} isLoading={isLoading} loadingRows={4} />
    </div>
  );
}

const manyRows = Array.from({ length: 10_000 }, (_, index) => ({
  id: `INV-${String(index + 1).padStart(5, "0")}`,
  client: `Client ${index + 1}`,
  amount: (index * 37) % 9000,
}));

/**
 * Ten thousand rows, and only the ones on screen are drawn. Sorting, search and selection work
 * on all of them. Set `meta.width` on the columns that should not share the room equally.
 */
export const Virtual: Story = {
  render: () => (
    <Table
      aria-label="Invoices"
      virtual
      searchable
      striped
      maxHeight="24rem"
      data={manyRows}
      getRowId={(row) => row.id}
      onRowClick={() => {}}
      columns={[
        { accessorKey: "id", header: "Invoice", meta: { width: 140 } },
        { accessorKey: "client", header: "Client" },
        { accessorKey: "amount", header: "Amount", meta: { align: "end", width: 120 } },
      ]}
    />
  ),
  play: async ({ canvas, userEvent }) => {
    const rows = () => canvas.getAllByRole("row");
    await waitFor(() => expect(rows().length).toBeLessThan(60));
    await expect(canvas.getByRole("table")).toHaveAttribute("aria-rowcount", "10001");
    await expect(canvas.getByText("INV-00001")).toBeVisible();

    // The end of the list is reached by scrolling, and still only a screenful is drawn.
    const scroller = canvas.getByRole("table").parentElement as HTMLElement;
    canvas.getByRole("button", { name: "INV-00001" }).focus();
    scroller.scrollTop = scroller.scrollHeight;
    await waitFor(() => expect(canvas.getByText("INV-10000")).toBeVisible());
    // The row that had focus is no longer drawn, so the table has it.
    await expect(scroller).toHaveFocus();
    await expect(rows().length).toBeLessThan(60);
    await expect(canvas.queryByText("INV-00001")).not.toBeInTheDocument();

    // A search that leaves fewer rows than the place scrolled to still shows them.
    await userEvent.type(canvas.getByRole("searchbox"), "Client 999");
    await waitFor(() => expect(canvas.getByText("INV-00999")).toBeVisible());
    await expect(canvas.getByRole("table")).toHaveAttribute("aria-rowcount", "12");
  },
};

export const Loading: Story = {
  name: "Loading State",
  render: () => <LoadingStory />,
};

/** Sorting, filters and "select all" have no header row to live in, so they sit above the cards. */
export const NarrowCards: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table
        aria-label="Invoices"
        data={invoices}
        narrow="cards"
        selectable
        getRowId={(invoice) => invoice.id}
        columns={[
          { accessorKey: "client", header: "Client", meta: { filterType: "text" } },
          { accessorKey: "amount", header: "Amount", meta: { align: "end" } },
        ]}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Filters" }));
    await userEvent.type(canvas.getByRole("textbox", { name: "Client" }), "corp");
    await expect(canvas.queryByText("Initech")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("checkbox", { name: "Select all rows" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("2 selected");
    await userEvent.click(canvas.getByRole("combobox", { name: "Sort by" }));
    await userEvent.click(await screen.findByRole("option", { name: "Amount" }));
    // The page is hidden from roles until the list has closed.
    await waitFor(() => expect(canvas.getAllByRole("row")[0]).toHaveTextContent("Weyland"));
    await userEvent.click(canvas.getByRole("button", { name: "Ascending" }));
    await expect(canvas.getAllByRole("row")[0]).toHaveTextContent("Acme");
  },
};

const favorites = [
  { id: "1", domain: "logik.se", release: "2027-01-14", note: "In 19 days" },
  { id: "2", domain: "pund.se", release: "2027-01-18", note: "In 23 days" },
];

/** `meta: { card: "corner" }` puts a small button in the corner, so the name is the title. */
export const CardsWithCorner: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table
        aria-label="Domains"
        data={favorites}
        narrow="cards"
        getRowId={(row) => row.id}
        columns={[
          {
            id: "save",
            header: "",
            meta: { card: "corner", label: "Save" },
            cell: ({ row }) => (
              <IconButton size="sm" aria-label={`Save ${row.original.domain}`}>
                <Star className="size-4" />
              </IconButton>
            ),
          },
          { accessorKey: "domain", header: "Domain" },
          {
            accessorKey: "release",
            header: "Release",
            cell: ({ row }) => (
              <>
                <div>{row.original.release}</div>
                <div>{row.original.note}</div>
              </>
            ),
          },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getAllByRole("row")[0].getBoundingClientRect();
    const star = canvas.getByRole("button", { name: "Save logik.se" }).getBoundingClientRect();
    await expect(star.right).toBeGreaterThan(card.right - 40);
    await expect(canvas.getByText("logik.se").getBoundingClientRect().top).toBeLessThan(
      star.bottom
    );
    const date = canvas.getByText("2027-01-14").getBoundingClientRect();
    await expect(canvas.getByText("In 19 days").getBoundingClientRect().right).toBe(date.right);
  },
};

const manyColumns = ["Name", "Address", "Postcode", "City", "Country", "Phone", "Email", "Website"];

/** The text for no rows stays on screen, also when the columns do not fit. */
export const EmptyAndNarrow: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table
        aria-label="Customers"
        data={[] as Record<string, string>[]}
        columns={manyColumns.map((name) => ({ accessorKey: name, header: name }))}
        emptyState="No customers yet"
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const box = canvas.getByRole("table").parentElement!.getBoundingClientRect();
    const text = document.createRange();
    text.selectNodeContents(canvas.getByText("No customers yet"));
    const { left, right } = text.getBoundingClientRect();
    await expect(Math.abs(left + right - box.left - box.right)).toBeLessThan(12);
  },
};

const standings = ["Lund", "Malmö", "Visby", "Umeå", "Kalmar"].map((team, index) => ({
  place: index + 1,
  team,
  played: 20,
  won: 14 - index * 2,
  drawn: 3,
  lost: 3 + index * 2,
  scored: 61 - index * 6,
  conceded: 24 + index * 5,
  points: 45 - index * 6,
}));
const number = (key: keyof (typeof standings)[number], header: string, help: string) => ({
  accessorKey: key,
  header,
  meta: { align: "end" as const, help },
});

/**
 * For wide tables of numbers. Scroll sideways: the team stays. The buttons in the header explain it,
 * and the rows have a tone. `aria-current` marks the row that is open or yours.
 */
export const PinnedColumn: Story = {
  render: () => (
    <div className="max-w-sm">
      <Table
        aria-label="Standings"
        density="compact"
        columnMenu={false}
        data={standings}
        getRowId={(row) => row.team}
        getRowProps={(row) => ({
          tone: row.place === 1 ? "success" : row.place === 5 ? "destructive" : undefined,
          "aria-current": row.team === "Visby" || undefined,
        })}
        columns={[
          { accessorKey: "place", header: "#", meta: { align: "end", label: "Place" } },
          {
            accessorKey: "team",
            header: "Team",
            meta: { pinned: true },
            cell: ({ row }) => <Anchor href="#team">{row.original.team}</Anchor>,
          },
          number("played", "GP", "Games played"),
          number("won", "W", "Won"),
          number("drawn", "D", "Drawn"),
          number("lost", "L", "Lost"),
          number("scored", "GF", "Goals for"),
          number("conceded", "GA", "Goals against"),
          number("points", "P", "Points: three for a win, one for a draw"),
        ]}
      />
    </div>
  ),
  play: async ({ canvas, userEvent }) => {
    const scroller = canvas.getByRole("group", { name: "Standings" });
    scroller.scrollLeft = 200;
    const left = scroller.getBoundingClientRect().left;
    await waitFor(() =>
      expect(
        Math.abs(canvas.getByRole("cell", { name: "Lund" }).getBoundingClientRect().left - left)
      ).toBeLessThan(1)
    );
    await waitFor(() => expect(scroller).toHaveAttribute("data-scrolled"));
    await userEvent.click(canvas.getByRole("button", { name: "Explain GF" }));
    await waitFor(() => expect(screen.getByText("Goals for")).toBeVisible());
    await userEvent.keyboard("{Escape}");
  },
};

/** The same with rows you write yourself, right on the page. */
export const PinnedByHand: Story = {
  render: () => (
    <div className="max-w-60">
      <Table aria-label="Standings" striped>
        <TableHeader>
          <TableRow>
            <TableHead pinned>Team</TableHead>
            <TableHead align="end" help="Goals for">
              GF
            </TableHead>
            <TableHead align="end" help="Goals against">
              GA
            </TableHead>
            <TableHead align="end">Points</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((row) => (
            <TableRow key={row.team} tone={row.place === 1 ? "success" : undefined}>
              <TableCell pinned>{row.team}</TableCell>
              <TableCell align="end">{row.scored}</TableCell>
              <TableCell align="end">{row.conceded}</TableCell>
              <TableCell align="end">{row.points}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  ),
};
