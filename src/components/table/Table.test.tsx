import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../dropdown-menu/DropdownMenu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  type ColumnDef,
} from "./Table";

// ─── Children mode ───────────────────────────────────────────────────────────

describe("Table — children mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders a basic table with rows and cells", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Role</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Mattias</TableCell>
            <TableCell>Admin</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("Mattias")).toBeInTheDocument();
    expect(screen.getByText("Admin")).toBeInTheDocument();
  });

  it("renders column headers", () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody />
      </Table>
    );
    expect(screen.getByText("Name")).toBeInTheDocument();
    expect(screen.getByText("Email")).toBeInTheDocument();
  });

  it("applies density classes in children mode", () => {
    render(
      <Table density="comfortable">
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow>
            <TableCell>Mattias</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );

    expect(screen.getByText("Name").closest("th")).toHaveClass("h-14", "px-4");
    expect(screen.getByText("Mattias").closest("td")).toHaveClass("px-4", "py-5");
  });
});

// ─── Data-driven mode ────────────────────────────────────────────────────────

type Row = {
  id: string;
  name: string;
  age: number;
  role: "Admin" | "Editor" | "Viewer";
  status: "active" | "inactive";
  joined: string;
};

const data: Row[] = [
  { id: "1", name: "Bob", age: 28, role: "Viewer", status: "inactive", joined: "2024-03-10" },
  { id: "2", name: "Carol", age: 35, role: "Editor", status: "active", joined: "2024-01-05" },
  { id: "3", name: "Alice", age: 42, role: "Admin", status: "active", joined: "2024-02-12" },
  { id: "4", name: "Dave", age: 24, role: "Viewer", status: "active", joined: "2024-04-18" },
];

const columns: ColumnDef<Row>[] = [
  {
    accessorKey: "name",
    header: "Name",
    meta: { filterType: "text" },
  },
  {
    accessorKey: "age",
    header: "Age",
    meta: { filterType: "number" },
  },
  {
    accessorKey: "role",
    header: "Role",
    meta: { filterType: "select", filterOptions: ["Admin", "Editor", "Viewer"] },
  },
  {
    accessorKey: "status",
    header: "Status",
  },
  {
    accessorKey: "joined",
    header: "Joined",
    meta: { filterType: "date" },
  },
];

function getBodyRows() {
  return Array.from(document.querySelectorAll("tbody tr"));
}

function getFirstCellValues() {
  return getBodyRows().map((row) => row.querySelector("td")?.textContent ?? "");
}

describe("Table — data-driven mode", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders all rows", () => {
    render(<Table data={data} columns={columns} />);
    expect(screen.getByText("Alice")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Carol")).toBeInTheDocument();
  });

  it("shows empty state when data is empty", () => {
    render(<Table data={[]} columns={columns} />);
    expect(screen.getByText("No results.")).toBeInTheDocument();
  });

  it("renders a search input when searchable", () => {
    render(<Table data={data} columns={columns} searchable />);
    expect(screen.getByPlaceholderText("Search…")).toBeInTheDocument();
  });

  it("filters rows when using global search", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} searchable />);

    await user.type(screen.getByPlaceholderText("Search…"), "Admin");

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.queryByText("Bob")).not.toBeInTheDocument();
      expect(screen.queryByText("Carol")).not.toBeInTheDocument();
    });
  });

  it("sorts rows when a sortable header is clicked", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: "Name" }));
    await waitFor(() => expect(getFirstCellValues()).toEqual(["Alice", "Bob", "Carol", "Dave"]));

    await user.click(screen.getByRole("button", { name: "Name" }));
    await waitFor(() => expect(getFirstCellValues()).toEqual(["Dave", "Carol", "Bob", "Alice"]));
  });

  it("renders select-all checkbox when selectable", () => {
    render(<Table data={data} columns={columns} selectable />);
    expect(screen.getByRole("checkbox", { name: "Select all rows" })).toBeInTheDocument();
  });

  it("selects rows and updates the selected count", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} selectable pageSize={2} />);

    await user.click(screen.getAllByRole("checkbox", { name: /^Select \d/ })[0]);
    expect(screen.getByText("1 selected")).toBeInTheDocument();

    await user.click(screen.getByRole("checkbox", { name: "Select all rows" }));
    expect(screen.getByText("2 selected")).toBeInTheDocument();
  });

  it("reports selected rows by id", async () => {
    const onRowSelectionChange = vi.fn();
    render(
      <Table
        data={data}
        columns={columns}
        selectable
        getRowId={(row) => `id-${row.id}`}
        getRowLabel={(row) => row.name}
        rowSelection={{}}
        onRowSelectionChange={onRowSelectionChange}
      />
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Select Bob" }));
    expect(onRowSelectionChange.mock.calls[0][0]({})).toEqual({ "id-1": true });
    // A plain object, so an app can send it to a server action.
    expect(Object.getPrototypeOf(onRowSelectionChange.mock.calls[0][0]({}))).toBe(Object.prototype);
  });

  it("tells screen readers how a column is sorted", async () => {
    render(<Table data={data} columns={columns} defaultSorting={[{ id: "name", desc: false }]} />);
    const header = screen.getByRole("columnheader", { name: "Name" });
    expect(header).toHaveAttribute("aria-sort", "ascending");
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(header).toHaveAttribute("aria-sort", "descending");
  });

  it("shows no page buttons when everything fits on one page", () => {
    render(<Table data={[{ name: "Kim" }]} columns={[{ accessorKey: "name" }]} pageSize={10} />);
    expect(screen.queryByRole("button", { name: "Next" })).not.toBeInTheDocument();
  });

  it("leaves sorting and paging to the server when rowCount is set", async () => {
    const onPaginationChange = vi.fn();
    render(
      <Table
        data={data.slice(0, 2)}
        columns={columns}
        rowCount={10}
        sorting={[{ id: "name", desc: true }]}
        pagination={{ pageIndex: 0, pageSize: 2 }}
        onPaginationChange={onPaginationChange}
      />
    );
    expect(getFirstCellValues()).toEqual(["Bob", "Carol"]);
    expect(screen.getByText("Page 1 of 5")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPaginationChange).toHaveBeenCalled();
  });

  it("filters by a search the app controls, and tells no hits from no data", () => {
    const { rerender } = render(<Table data={data} columns={columns} search="ali" />);
    expect(getFirstCellValues()).toEqual(["Alice"]);
    rerender(<Table data={data} columns={columns} search="zzz" emptyState="Nothing here" />);
    expect(screen.getByText("No results.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear search and filters" })).toBeInTheDocument();
    rerender(<Table data={[]} columns={columns} emptyState="Nothing here" />);
    expect(screen.getByText("Nothing here")).toBeInTheDocument();
  });

  it("offers actions for the selected rows, and opens a row", async () => {
    const onRemove = vi.fn();
    const onRowClick = vi.fn();
    render(
      <Table
        data={data}
        columns={columns}
        selectable
        onRowClick={onRowClick}
        bulkActions={(rows, clear) => (
          <button onClick={() => (onRemove(rows), clear())}>Remove</button>
        )}
      />
    );
    await userEvent.click(screen.getAllByRole("checkbox")[1]);
    expect(onRowClick).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onRemove).toHaveBeenCalledWith([data[0]]);
    expect(screen.queryByRole("button", { name: "Remove" })).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Alice" }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("closes the columns menu with Escape and returns focus", async () => {
    render(<Table data={data} columns={columns} />);
    const button = screen.getByRole("button", { name: /columns/i });
    await userEvent.click(button);
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
  });

  it("shows Columns button", () => {
    render(<Table data={data} columns={columns} />);
    expect(screen.getByRole("button", { name: /columns/i })).toBeInTheDocument();
  });

  it("toggles column visibility from the columns menu", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /columns/i }));
    await user.click(screen.getByRole("checkbox", { name: "Role" }));

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Role" })).not.toBeInTheDocument();
    });
  });

  it("closes the columns menu when clicking outside", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /columns/i }));
    expect(screen.getByRole("checkbox", { name: "Joined" })).toBeInTheDocument();

    fireEvent.mouseDown(document.body);
    await waitFor(() => {
      expect(screen.queryByRole("checkbox", { name: "Joined" })).not.toBeInTheDocument();
    });
  });

  it("shows and clears a text column filter", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /filters/i }));
    await user.type(screen.getByPlaceholderText("Filter…"), "Ali");

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /filters \(1\)/i })).toBeInTheDocument();
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.queryByText("Bob")).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: /clear/i }));

    await waitFor(() => {
      expect(screen.getByText("Bob")).toBeInTheDocument();
      expect(screen.getByText("Carol")).toBeInTheDocument();
    });
  });

  it("filters rows with a number column filter", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /filters/i }));
    await user.type(screen.getByPlaceholderText("Lowest"), "30");
    await user.type(screen.getByPlaceholderText("Highest"), "40");

    await waitFor(() => {
      expect(screen.getByText("Carol")).toBeInTheDocument();
      expect(screen.queryByText("Bob")).not.toBeInTheDocument();
      expect(screen.queryByText("Alice")).not.toBeInTheDocument();
      expect(screen.queryByText("Dave")).not.toBeInTheDocument();
    });
  });

  it("filters numbers that are held as text", async () => {
    const user = userEvent.setup();
    const rows = [
      { name: "Cheap", price: "90" },
      { name: "Dear", price: "120" },
      { name: "Unknown", price: "" },
    ];
    const priceColumns: ColumnDef<(typeof rows)[number]>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "price", header: "Price", meta: { filterType: "number" } },
    ];
    render(<Table data={rows} columns={priceColumns} />);

    await user.click(screen.getByRole("button", { name: /filters/i }));
    await user.type(screen.getByPlaceholderText("Lowest"), "100");

    await waitFor(() => {
      expect(screen.getByText("Dear")).toBeInTheDocument();
      expect(screen.queryByText("Cheap")).not.toBeInTheDocument();
      expect(screen.queryByText("Unknown")).not.toBeInTheDocument();
    });
  });

  it("filters a column of dates that has no filterType", () => {
    const rows = [
      { name: "Old", created: new Date("2024-01-05") },
      { name: "New", created: new Date("2024-06-01") },
    ];
    const dateColumns: ColumnDef<(typeof rows)[number]>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "created", header: "Created", cell: (c) => String(c.getValue()) },
    ];
    render(
      <Table
        data={rows}
        columns={dateColumns}
        columnFilters={[{ id: "created", value: [new Date("2024-05-01"), new Date("2024-12-31")] }]}
        onColumnFiltersChange={() => {}}
      />
    );

    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.queryByText("Old")).not.toBeInTheDocument();
  });

  it("filters rows with a select column filter", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /filters/i }));
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "Admin" }));

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.queryByText("Bob")).not.toBeInTheDocument();
      expect(screen.queryByText("Carol")).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "All" }));

    await waitFor(() => {
      expect(screen.getByText("Bob")).toBeInTheDocument();
      expect(screen.getByText("Carol")).toBeInTheDocument();
    });
  });

  it("filters rows with a date range filter", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} />);

    await user.click(screen.getByRole("button", { name: /filters/i }));
    const dateInputs = Array.from(
      document.querySelectorAll('input[type="date"]')
    ) as HTMLInputElement[];

    await user.type(dateInputs[0], "2024-02-01");
    await user.type(dateInputs[1], "2024-03-31");

    await waitFor(() => {
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.getByText("Bob")).toBeInTheDocument();
      expect(screen.queryByText("Carol")).not.toBeInTheDocument();
      expect(screen.queryByText("Dave")).not.toBeInTheDocument();
    });
  });

  it("renders skeleton rows while loading", () => {
    const { container } = render(<Table data={data} columns={columns} isLoading loadingRows={2} />);

    expect(container.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(columns.length * 2);
  });

  it("omits the filters button when no columns are filterable", () => {
    const plainColumns: ColumnDef<Row>[] = [
      { accessorKey: "name", header: "Name" },
      { accessorKey: "status", header: "Status" },
    ];

    render(<Table data={data} columns={plainColumns} />);

    expect(screen.queryByRole("button", { name: /filters/i })).not.toBeInTheDocument();
  });

  it("shows pagination controls when pageSize is set", () => {
    render(<Table data={data} columns={columns} pageSize={2} />);
    expect(screen.getByRole("button", { name: /previous/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /next/i })).toBeInTheDocument();
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("paginates rows correctly", async () => {
    const user = userEvent.setup();
    render(<Table data={data} columns={columns} pageSize={2} />);

    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByText("Carol")).toBeInTheDocument();
    expect(screen.queryByText("Alice")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /next/i }));
    await waitFor(() => expect(screen.getByText("Alice")).toBeInTheDocument());
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /previous/i }));
    await waitFor(() => expect(screen.getByText("Bob")).toBeInTheDocument());
  });

  it("applies compact density styles in data mode", () => {
    render(<Table data={data} columns={columns} density="compact" />);

    expect(screen.getByRole("button", { name: "Name" }).closest("th")).toHaveClass("h-9", "px-3");
    expect(screen.getByText("Bob").closest("td")).toHaveClass("px-3", "py-1.5");
  });
});

describe("Table — rows, pages and cards", () => {
  type Row = { id: string };
  const columns: ColumnDef<Row>[] = [
    { accessorKey: "id", header: "Id", meta: { filterType: "text" } },
  ];

  it("does not open the row when a menu item from it is chosen", async () => {
    const onRowClick = vi.fn();
    const onDelete = vi.fn();
    const user = userEvent.setup({ pointerEventsCheck: 0 });
    render(
      <Table
        data={[{ id: "1" }]}
        onRowClick={onRowClick}
        columns={[
          ...columns,
          {
            id: "menu",
            header: "",
            cell: () => (
              <DropdownMenu>
                <DropdownMenuTrigger>More</DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onSelect={onDelete}>Delete</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
      />
    );
    await user.click(screen.getByText("More"));
    await user.click(await screen.findByText("Delete"));
    expect(onDelete).toHaveBeenCalled();
    expect(onRowClick).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "1" }));
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it("gives bulk actions the rows selected on other pages from a server", async () => {
    const bulkActions = vi.fn((_rows: Row[], _clear: () => void, _ids: string[]) => null);
    const table = (id: string) => (
      <Table
        data={[{ id }]}
        columns={columns}
        rowCount={2}
        pageSize={1}
        selectable
        getRowId={(row) => row.id}
        bulkActions={bulkActions}
      />
    );
    const { rerender } = render(table("a"));
    await userEvent.click(screen.getByRole("checkbox", { name: "Select a" }));
    rerender(table("b"));
    await userEvent.click(screen.getByRole("checkbox", { name: "Select b" }));
    const [rows, , ids] = bulkActions.mock.lastCall!;
    expect(rows).toEqual([{ id: "a" }, { id: "b" }]);
    expect(ids).toEqual(["a", "b"]);
  });

  it("goes back when the last page disappears", async () => {
    const onPaginationChange = vi.fn();
    const table = (rowCount: number, data: Row[]) => (
      <Table
        data={data}
        columns={columns}
        rowCount={rowCount}
        pageSize={1}
        onPaginationChange={onPaginationChange}
      />
    );
    const { rerender } = render(table(3, [{ id: "a" }]));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Page 3 of 3")).toBeInTheDocument();
    onPaginationChange.mockClear();
    rerender(table(2, []));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
    expect(onPaginationChange).toHaveBeenCalledTimes(1);
  });

  it("keeps the way back when there is nothing left", async () => {
    const table = (rowCount: number, data: Row[]) => (
      <Table data={data} columns={columns} rowCount={rowCount} pageSize={1} />
    );
    const { rerender } = render(table(2, [{ id: "a" }]));
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    rerender(table(0, []));
    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
  });
});

describe("Table — pinned column, marked rows and explained headers", () => {
  const rows = [
    { id: "1", team: "Lund", played: 20 },
    { id: "2", team: "Malmö", played: 21 },
  ];
  const columns: ColumnDef<(typeof rows)[number]>[] = [
    { accessorKey: "team", header: "Team", meta: { pinned: true } },
    { accessorKey: "played", header: "GP", meta: { align: "end", help: "Games played" } },
  ];

  it("pins the header and the cells of the column", () => {
    render(<Table data={rows} columns={columns} />);
    expect(screen.getByRole("columnheader", { name: "Team" })).toHaveClass("sticky");
    expect(screen.getByRole("cell", { name: "Lund" })).toHaveClass("sticky");
    expect(screen.getByRole("cell", { name: "20" })).not.toHaveClass("sticky");
  });

  it("explains a header without changing its name, and can still sort by it", async () => {
    render(<Table data={rows} columns={columns} />);
    const header = screen.getByRole("columnheader", { name: "GP" });
    await userEvent.click(screen.getByRole("button", { name: "Explain GP" }));
    expect(screen.getByRole("dialog", { name: "GP" })).toHaveTextContent("Games played");
    expect(header).not.toHaveAttribute("aria-sort");
    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "GP" }));
    expect(header).toHaveAttribute("aria-sort");
  });

  it("marks rows, and keeps its own classes", () => {
    render(
      <Table
        data={rows}
        columns={columns}
        onRowClick={vi.fn()}
        getRowProps={(row) =>
          row.id === "1" ? { tone: "success", className: "mine", "aria-current": true } : {}
        }
      />
    );
    const [, first, second] = screen.getAllByRole("row");
    expect(first).toHaveClass("mine", "cursor-pointer");
    expect(first).toHaveAttribute("aria-current", "true");
    expect(first.className).toContain("--row-edge");
    expect(second).not.toHaveAttribute("aria-current");
    expect(second.className).not.toContain("--row-edge");
  });

  it("does the same for rows written by hand", async () => {
    render(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead pinned>Team</TableHead>
            <TableHead help="Games played">GP</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow tone="warning">
            <TableCell pinned>Lund</TableCell>
            <TableCell>20</TableCell>
          </TableRow>
        </TableBody>
      </Table>
    );
    expect(screen.getByRole("cell", { name: "Lund" })).toHaveClass("sticky");
    await userEvent.click(screen.getByRole("button", { name: "Explain GP" }));
    expect(screen.getByText("Games played")).toBeInTheDocument();
  });
});

describe("Table — virtual", () => {
  const data = Array.from({ length: 10_000 }, (_, index) => ({ name: `Row ${index + 1}` }));
  const columns: ColumnDef<(typeof data)[number]>[] = [{ accessorKey: "name", header: "Name" }];

  it("draws a part of 10,000 rows, and tells how many there are", () => {
    render(<Table aria-label="Rows" virtual data={data} columns={columns} />);
    // Nothing can be measured in this test, so it is the number for a first render.
    expect(screen.getAllByText(/^Row /)).toHaveLength(30);
    expect(screen.getByRole("table")).toHaveAttribute("aria-rowcount", "10001");
    expect(screen.getByText("Row 1").closest("tr")).toHaveAttribute("aria-rowindex", "2");
  });

  it("sorts all the rows, not only the ones on screen", async () => {
    render(<Table aria-label="Rows" virtual data={data} columns={columns} />);
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    await userEvent.click(screen.getByRole("button", { name: "Name" }));
    expect(screen.getByText("Row 9999")).toBeInTheDocument();
  });

  it("draws every row without it", () => {
    render(<Table aria-label="Rows" data={data.slice(0, 50)} columns={columns} />);
    expect(screen.getAllByText(/^Row /)).toHaveLength(50);
    expect(screen.getByRole("table")).not.toHaveAttribute("aria-rowcount");
  });
});
