"use client";

import * as React from "react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  type Column,
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type Header,
  type OnChangeFn,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
  type VisibilityState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";
import { useOverflows } from "../../lib/use-overflows";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { Input } from "../input/Input";
import { Skeleton } from "../skeleton/Skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select/Select";

// ─── Module augmentation ────────────────────────────────────────────────────

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    filterType?: "text" | "number" | "select" | "date";
    filterOptions?: string[];
    /** Lines up the header and cells. Use "end" for numbers. */
    align?: "start" | "center" | "end";
    /** Name in the column menu, when the header is not plain text. */
    label?: string;
  }
  interface FilterFns {
    dateRange: FilterFn<unknown>;
  }
}

const dateRangeFilter: FilterFn<unknown> = (row, columnId, value: [string, string]) => {
  const cell = row.getValue<string>(columnId);
  const [from, to] = value ?? ["", ""];
  if (from && cell < from) return false;
  if (to && cell > to) return false;
  return true;
};
dateRangeFilter.autoRemove = (val: [string, string]) => !val || (!val[0] && !val[1]);

// ─── Types ──────────────────────────────────────────────────────────────────

export type TableDensity = "compact" | "default" | "comfortable";
export type TableBorders = "rows" | "grid" | "outer" | "none";

export { type ColumnDef };

// Shared visual props (both modes)
type TableVisualProps = {
  density?: TableDensity;
  borders?: TableBorders;
  striped?: boolean;
  stickyHeader?: boolean;
  /** Height at which the rows start to scroll. Defaults to "70dvh" with `stickyHeader`, else none. */
  maxHeight?: string;
  className?: string;
};

// Data-driven mode — renders full table with toolbar, sorting, filtering, pagination
type TableDataModeProps<TData> = TableVisualProps & {
  data: TData[];
  columns: ColumnDef<TData>[];
  /** Names the table for screen readers. */
  "aria-label"?: string;
  searchable?: boolean;
  selectable?: boolean;
  /** Rows per page. Leave out to show every row. */
  pageSize?: number;
  /** Id for each row. Set it when rows can be selected, so a selection survives sorting and new data. */
  getRowId?: (row: TData, index: number) => string;
  /** What to call a row when screen readers read its checkbox. Defaults to the row id. */
  getRowLabel?: (row: TData) => string;
  /** Shown instead of rows when there are none. */
  emptyState?: React.ReactNode;
  /** Your own controls, such as filters, at the start of the toolbar. */
  toolbar?: React.ReactNode;
  /** Shows the menu for hiding columns. Defaults to true. */
  columnMenu?: boolean;

  /**
   * Set a value with its handler to control that part from the app, for example from the URL.
   * Leave both out and the table keeps track itself.
   */
  sorting?: SortingState;
  onSortingChange?: OnChangeFn<SortingState>;
  /** Sort order at the start, when the table keeps track itself. */
  defaultSorting?: SortingState;
  search?: string;
  onSearchChange?: OnChangeFn<string>;
  columnFilters?: ColumnFiltersState;
  onColumnFiltersChange?: OnChangeFn<ColumnFiltersState>;
  pagination?: PaginationState;
  onPaginationChange?: OnChangeFn<PaginationState>;
  rowSelection?: RowSelectionState;
  onRowSelectionChange?: OnChangeFn<RowSelectionState>;
  /**
   * Number of rows on the server. Setting it means `data` is one page that is already sorted and
   * filtered, so the table only reports what the user asks for.
   */
  rowCount?: number;
  isLoading?: boolean;
  /** Number of skeleton rows to show while loading. Defaults to 5. */
  loadingRows?: number;
  children?: never;
};

// Children mode — renders a semantic <table> with context, children as rows/cells
type TableChildrenModeProps = TableVisualProps & {
  data?: never;
  columns?: never;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLTableElement>, "data" | "className" | "children">;

export type TableProps<TData = unknown> = TableDataModeProps<TData> | TableChildrenModeProps;

/** State the app can take over. Without a value from the app, the table keeps its own. */
function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: OnChangeFn<T>
): [T, OnChangeFn<T>] {
  const [inner, setInner] = useState(initial);
  return [
    value === undefined ? inner : value,
    (updater) => {
      if (value === undefined) setInner(updater);
      onChange?.(updater);
    },
  ];
}

// ─── Context ────────────────────────────────────────────────────────────────

interface TableContextValue {
  density: TableDensity;
  borders: TableBorders;
  striped: boolean;
  stickyHeader: boolean;
}

/** Scrolls when the table does not fit. Only then is it a tab stop, so the arrow keys can scroll it. */
function TableScroller({
  label,
  labelledBy,
  maxHeight,
  children,
}: {
  label?: string;
  labelledBy?: string;
  maxHeight?: string;
  children: React.ReactNode;
}) {
  const messages = useMessages();
  const ref = useRef<HTMLDivElement>(null);
  const scrolls = useOverflows(ref);

  return (
    <div
      ref={ref}
      style={{ maxHeight }}
      className="focus-visible:ring-ring relative w-full overflow-auto focus-visible:ring-2 focus-visible:outline-none focus-visible:ring-inset"
      {...(scrolls && {
        tabIndex: 0,
        role: "group",
        "aria-label": labelledBy ? undefined : (label ?? messages.table),
        "aria-labelledby": labelledBy,
      })}
    >
      {children}
    </div>
  );
}

const TableContext = createContext<TableContextValue>({
  density: "default",
  borders: "rows",
  striped: false,
  stickyHeader: false,
});

const useTableContext = () => useContext(TableContext);

// ─── Density maps ───────────────────────────────────────────────────────────

const cellPadding: Record<TableDensity, string> = {
  compact: "px-3 py-1.5",
  default: "px-4 py-3",
  comfortable: "px-4 py-5",
};

const headPadding: Record<TableDensity, string> = {
  compact: "h-9 px-3",
  default: "h-11 px-4",
  comfortable: "h-14 px-4",
};

// ─── Primitive sub-components ────────────────────────────────────────────────

const TableHeader = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => {
  const { stickyHeader, borders } = useTableContext();
  return (
    <thead
      ref={ref}
      className={cn(
        borders !== "none" && "bg-muted [&_tr]:border-b",
        stickyHeader && "bg-muted sticky top-0 z-10",
        className
      )}
      {...props}
    />
  );
});
TableHeader.displayName = "TableHeader";

const TableBody = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />
));
TableBody.displayName = "TableBody";

const TableFooter = React.forwardRef<
  HTMLTableSectionElement,
  React.HTMLAttributes<HTMLTableSectionElement>
>(({ className, ...props }, ref) => (
  <tfoot
    ref={ref}
    className={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
));
TableFooter.displayName = "TableFooter";

const TableRow = React.forwardRef<HTMLTableRowElement, React.HTMLAttributes<HTMLTableRowElement>>(
  ({ className, ...props }, ref) => {
    const { borders, striped } = useTableContext();
    return (
      <tr
        ref={ref}
        className={cn(
          "transition-colors",
          (borders === "rows" || borders === "grid") && "border-b",
          "hover:bg-muted/50",
          striped && "even:bg-muted/30",
          "data-[selected]:bg-muted data-[selected]:hover:bg-muted",
          className
        )}
        {...props}
      />
    );
  }
);
TableRow.displayName = "TableRow";

/** Lines up a column. Use "end" for numbers, on both the header and the cells. */
type CellAlign = "start" | "center" | "end";
const alignClass: Record<CellAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end tabular-nums",
};

const TableHead = React.forwardRef<
  HTMLTableCellElement,
  Omit<React.ThHTMLAttributes<HTMLTableCellElement>, "align"> & { align?: CellAlign }
>(({ className, align = "start", ...props }, ref) => {
  const { density, borders } = useTableContext();
  return (
    <th
      ref={ref}
      scope="col"
      className={cn(
        "text-muted-foreground align-middle text-xs font-medium",
        alignClass[align],
        "[&:has([role=checkbox])]:w-12 [&:has([role=checkbox])]:pr-0",
        headPadding[density],
        borders === "grid" && "border-r last:border-r-0",
        className
      )}
      {...props}
    />
  );
});
TableHead.displayName = "TableHead";

const TableCell = React.forwardRef<
  HTMLTableCellElement,
  Omit<React.TdHTMLAttributes<HTMLTableCellElement>, "align"> & { align?: CellAlign }
>(({ className, align = "start", ...props }, ref) => {
  const { density, borders } = useTableContext();
  return (
    <td
      ref={ref}
      className={cn(
        "align-middle [&:has([role=checkbox])]:w-12 [&:has([role=checkbox])]:pr-0",
        alignClass[align],
        cellPadding[density],
        borders === "grid" && "border-r last:border-r-0",
        className
      )}
      {...props}
    />
  );
});
TableCell.displayName = "TableCell";

const TableCaption = React.forwardRef<
  HTMLTableCaptionElement,
  React.HTMLAttributes<HTMLTableCaptionElement>
>(({ className, ...props }, ref) => (
  <caption ref={ref} className={cn("text-muted-foreground mt-4 text-sm", className)} {...props} />
));
TableCaption.displayName = "TableCaption";

// ─── Data-mode internals ─────────────────────────────────────────────────────

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  return (
    <svg
      className={cn("ml-1.5 h-3.5 w-3.5 shrink-0", sorted ? "opacity-80" : "opacity-30")}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {sorted === "asc" ? (
        <path d="M4 10l4-4 4 4" />
      ) : sorted === "desc" ? (
        <path d="M4 6l4 4 4-4" />
      ) : (
        <>
          <path d="M4 6l4-3 4 3" />
          <path d="M4 10l4 3 4-3" />
        </>
      )}
    </svg>
  );
}

function ColumnFilter<TData>({ column }: { column: Column<TData> }) {
  const messages = useMessages();
  const filterType = column.columnDef.meta?.filterType;
  if (!filterType) return null;

  const filterValue = column.getFilterValue();

  if (filterType === "text") {
    return (
      <Input
        value={(filterValue as string) ?? ""}
        onChange={(e) => column.setFilterValue(e.target.value || undefined)}
        placeholder={messages.filter}
        aria-label={columnName(column as Column<TData, unknown>)}
        className="h-7 text-xs"
      />
    );
  }

  if (filterType === "number") {
    const [min, max] = (filterValue as [number?, number?]) ?? [];
    return (
      <div className="flex gap-1">
        <Input
          type="number"
          value={min === undefined ? "" : String(min)}
          onChange={(e) => {
            const v = e.target.value === "" ? undefined : Number(e.target.value);
            column.setFilterValue((prev: [number?, number?]) => [v, prev?.[1]]);
          }}
          placeholder="Min"
          className="h-7 w-16 text-xs"
        />
        <Input
          type="number"
          value={max === undefined ? "" : String(max)}
          onChange={(e) => {
            const v = e.target.value === "" ? undefined : Number(e.target.value);
            column.setFilterValue((prev: [number?, number?]) => [prev?.[0], v]);
          }}
          placeholder="Max"
          className="h-7 w-16 text-xs"
        />
      </div>
    );
  }

  if (filterType === "select") {
    const options = column.columnDef.meta?.filterOptions ?? [];
    const selected = (filterValue as string) ?? "__all__";
    return (
      <Select
        value={selected}
        onValueChange={(v) => column.setFilterValue(v === "__all__" ? undefined : v)}
      >
        <SelectTrigger size="sm" className="h-7 text-xs">
          <SelectValue placeholder={messages.optionAll} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__all__">{messages.optionAll}</SelectItem>
          {options.map((opt) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    );
  }

  if (filterType === "date") {
    const [from = "", to = ""] = (filterValue as [string, string]) ?? [];
    return (
      <div className="flex flex-col gap-1">
        <Input
          type="date"
          value={from}
          onChange={(e) =>
            column.setFilterValue((prev: [string, string]) => [e.target.value, prev?.[1] ?? ""])
          }
          className="h-7 text-xs"
        />
        <Input
          type="date"
          value={to}
          onChange={(e) =>
            column.setFilterValue((prev: [string, string]) => [prev?.[0] ?? "", e.target.value])
          }
          className="h-7 text-xs"
        />
      </div>
    );
  }

  return null;
}

const ariaSort = { asc: "ascending", desc: "descending" } as const;

function columnName<TData>(column: Column<TData, unknown>): string {
  const { header, meta } = column.columnDef;
  return meta?.label ?? (typeof header === "string" ? header : column.id);
}

function DataMode<TData>({
  data,
  columns,
  "aria-label": ariaLabel,
  searchable = false,
  selectable = false,
  pageSize,
  getRowId,
  getRowLabel,
  emptyState,
  toolbar,
  columnMenu = true,
  isLoading = false,
  loadingRows = 5,
  density = "default",
  borders = "rows",
  striped = false,
  stickyHeader = false,
  maxHeight,
  className,
  rowCount,
  defaultSorting = [],
  ...controlled
}: TableDataModeProps<TData>) {
  const messages = useMessages();
  const isServerSide = rowCount !== undefined;
  const [sorting, setSorting] = useControllable(
    controlled.sorting,
    defaultSorting,
    controlled.onSortingChange
  );
  const [columnFilters, setColumnFilters] = useControllable<ColumnFiltersState>(
    controlled.columnFilters,
    [],
    controlled.onColumnFiltersChange
  );
  const [globalFilter, setGlobalFilter] = useControllable(
    controlled.search,
    "",
    controlled.onSearchChange
  );
  const [pagination, setPagination] = useControllable<PaginationState>(
    controlled.pagination,
    { pageIndex: 0, pageSize: pageSize ?? Number.MAX_SAFE_INTEGER },
    controlled.onPaginationChange
  );
  const [rowSelection, setRowSelection] = useControllable<RowSelectionState>(
    controlled.rowSelection,
    {},
    controlled.onRowSelectionChange
  );
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [colMenuOpen, setColMenuOpen] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const colMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!colMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (colMenuRef.current && !colMenuRef.current.contains(e.target as Node)) {
        setColMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setColMenuOpen(false);
      colMenuRef.current?.querySelector("button")?.focus();
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [colMenuOpen]);

  const hasFilterableColumns = useMemo(
    () => columns.some((col) => col.meta?.filterType),
    [columns]
  );

  const allColumns = useMemo<ColumnDef<TData>[]>(() => {
    if (!selectable) return columns;
    const selectCol: ColumnDef<TData> = {
      id: "select",
      header: ({ table }) => (
        <Checkbox
          size="sm"
          checked={
            table.getIsAllPageRowsSelected()
              ? true
              : table.getIsSomePageRowsSelected()
                ? "indeterminate"
                : false
          }
          onCheckedChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label={messages.selectAllRows}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          size="sm"
          checked={row.getIsSelected()}
          onCheckedChange={(v) => row.toggleSelected(!!v)}
          aria-label={messages.selectRow(getRowLabel?.(row.original) ?? row.id)}
          disabled={!row.getCanSelect()}
        />
      ),
      enableSorting: false,
      enableHiding: false,
    };
    return [selectCol, ...columns];
  }, [columns, selectable, messages, getRowLabel]);

  const processedColumns = useMemo<ColumnDef<TData>[]>(() => {
    return allColumns.map((col) => {
      const ft = col.meta?.filterType;
      if (!ft) return col;
      return {
        ...col,
        filterFn:
          ft === "date"
            ? ("dateRange" as const)
            : ft === "number"
              ? ("inNumberRange" as const)
              : ft === "select"
                ? ("equals" as const)
                : ("includesString" as const),
      };
    });
  }, [allColumns]);

  const table = useReactTable({
    data,
    columns: processedColumns,
    filterFns: { dateRange: dateRangeFilter },
    state: { sorting, columnFilters, globalFilter, columnVisibility, rowSelection, pagination },
    getRowId,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onPaginationChange: setPagination,
    manualSorting: isServerSide,
    manualFiltering: isServerSide,
    manualPagination: isServerSide,
    rowCount,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    enableRowSelection: selectable,
    autoResetPageIndex: !isServerSide,
  });

  const selectedCount = Object.values(rowSelection).filter(Boolean).length;
  const isPaged = pageSize !== undefined || controlled.pagination !== undefined;
  const hideable = table.getAllLeafColumns().filter((col) => col.getCanHide());
  const activeFilterCount = columnFilters.length;
  const leafHeaders = table.getHeaderGroups().slice(-1)[0]?.headers ?? [];

  return (
    <div className={cn("space-y-3", className)}>
      {/* Toolbar */}
      {(searchable || toolbar || selectable || hasFilterableColumns || columnMenu) && (
        <div className="flex flex-wrap items-center gap-2">
          {searchable && (
            <Input
              type="search"
              aria-label={messages.search}
              placeholder={messages.search}
              value={globalFilter}
              onChange={(e) => setGlobalFilter(e.target.value)}
              className="h-8 max-w-xs text-sm"
            />
          )}
          {toolbar}
          {selectable && (
            <span role="status" className="text-muted-foreground text-sm">
              {selectedCount > 0 && messages.selected(selectedCount)}
            </span>
          )}
          <div className="ml-auto flex items-center gap-2 empty:hidden">
            {hasFilterableColumns && (
              <>
                <Button
                  variant={showFilters ? "secondary" : "outline"}
                  size="sm"
                  onClick={() => setShowFilters((v) => !v)}
                >
                  {messages.filters}
                  {activeFilterCount > 0 && ` (${activeFilterCount})`}
                </Button>
                {activeFilterCount > 0 && (
                  <Button variant="ghost" size="sm" onClick={() => setColumnFilters([])}>
                    {messages.clear}
                  </Button>
                )}
              </>
            )}
            {columnMenu && (
              <div className="relative" ref={colMenuRef}>
                <Button
                  variant="outline"
                  size="sm"
                  aria-expanded={colMenuOpen}
                  onClick={() => setColMenuOpen((v) => !v)}
                >
                  {messages.columns}
                  <svg
                    className="ml-1.5 h-3.5 w-3.5 opacity-60"
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 6l4 4 4-4" />
                  </svg>
                </Button>
                {colMenuOpen && (
                  <div className="border-border bg-card absolute top-full right-0 z-[var(--z-dropdown)] mt-1 min-w-[160px] rounded-md border p-1 shadow-md">
                    {hideable.map((col) => (
                      <label
                        key={col.id}
                        className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm"
                      >
                        <Checkbox
                          size="sm"
                          checked={col.getIsVisible()}
                          onCheckedChange={(v) => col.toggleVisibility(!!v)}
                        />
                        <span>{columnName(col)}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Table */}
      <div
        className={cn(
          "rounded-lg",
          borders !== "none" && "border-border bg-card overflow-clip border"
        )}
      >
        <TableContext.Provider value={{ density, borders, striped, stickyHeader }}>
          <TableScroller
            label={ariaLabel}
            maxHeight={maxHeight ?? (stickyHeader ? "70dvh" : undefined)}
          >
            <table
              aria-label={ariaLabel}
              aria-busy={isLoading || undefined}
              className="w-full caption-bottom text-sm"
            >
              <TableHeader>
                {table.getHeaderGroups().map((hg) => (
                  <TableRow key={hg.id} className="hover:bg-transparent">
                    {hg.headers.map((header) => (
                      <TableHead
                        key={header.id}
                        aria-sort={
                          header.column.getIsSorted()
                            ? ariaSort[header.column.getIsSorted() as "asc" | "desc"]
                            : undefined
                        }
                        className={cn(alignClass[header.column.columnDef.meta?.align ?? "start"])}
                      >
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            className="hover:text-foreground focus-visible:ring-ring inline-flex items-center rounded-sm transition-colors focus-visible:ring-2 focus-visible:outline-none"
                            onClick={header.column.getToggleSortingHandler()}
                          >
                            {flexRender(header.column.columnDef.header, header.getContext())}
                            <SortIcon sorted={header.column.getIsSorted()} />
                          </button>
                        ) : (
                          flexRender(header.column.columnDef.header, header.getContext())
                        )}
                      </TableHead>
                    ))}
                  </TableRow>
                ))}
                {showFilters && (
                  <TableRow className="hover:bg-transparent">
                    {leafHeaders.map((header: Header<TData, unknown>) => (
                      <TableHead key={header.id} className="py-2">
                        <ColumnFilter column={header.column} />
                      </TableHead>
                    ))}
                  </TableRow>
                )}
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: loadingRows }).map((_, i) => (
                    <TableRow key={`skeleton-${i}`}>
                      {processedColumns.map((_, j) => (
                        <TableCell key={j}>
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : table.getRowModel().rows.length ? (
                  table.getRowModel().rows.map((row) => (
                    <TableRow key={row.id} data-selected={row.getIsSelected() || undefined}>
                      {row.getVisibleCells().map((cell) => (
                        <TableCell
                          key={cell.id}
                          className={cn(
                            alignClass[cell.column.columnDef.meta?.align ?? "start"],
                            cell.column.columnDef.meta?.align === "end" && "tabular-nums"
                          )}
                        >
                          {flexRender(cell.column.columnDef.cell, cell.getContext())}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={table.getVisibleLeafColumns().length}
                      className="text-muted-foreground h-24 text-center"
                    >
                      {emptyState ?? messages.noResults}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </table>
          </TableScroller>
        </TableContext.Provider>
      </div>

      {/* Pagination */}
      {isPaged && (
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground text-sm">
            {messages.page(pagination.pageIndex + 1, Math.max(1, table.getPageCount()))}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              {messages.previous}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              {messages.next}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Unified Table ───────────────────────────────────────────────────────────

function Table<TData = unknown>(props: TableProps<TData>) {
  if (props.data !== undefined) {
    return <DataMode {...(props as TableDataModeProps<TData>)} />;
  }
  const {
    density = "default",
    borders = "rows",
    striped = false,
    stickyHeader = false,
    maxHeight,
    className,
    children,
    ...htmlProps
  } = props as TableChildrenModeProps;

  return (
    <TableContext.Provider value={{ density, borders, striped, stickyHeader }}>
      <TableScroller
        label={htmlProps["aria-label"]}
        labelledBy={htmlProps["aria-labelledby"]}
        maxHeight={maxHeight ?? (stickyHeader ? "70dvh" : undefined)}
      >
        <table className={cn("w-full caption-bottom text-sm", className)} {...htmlProps}>
          {children}
        </table>
      </TableScroller>
    </TableContext.Provider>
  );
}

Table.displayName = "Table";

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption };
