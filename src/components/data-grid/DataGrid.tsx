"use client";

import * as React from "react";
import {
  columnSizingFeature,
  createSortedRowModel,
  flexRender,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
  type RowData,
  type SortingState,
} from "@tanstack/react-table";
import { useVirtualizer } from "@tanstack/react-virtual";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";

import { cn } from "../../lib/cn";
import { useMessages } from "../../lib/messages";

const DEFAULT_COLUMN_WIDTH = 150;

const features = tableFeatures({
  columnSizingFeature,
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { alphanumeric: sortFn_alphanumeric, datetime: sortFn_datetime, text: sortFn_text },
});

export interface DataGridColumn<T> {
  id: string;
  header: string;
  accessorKey?: keyof T;
  accessorFn?: (row: T) => unknown;
  cell?: (value: unknown, row: T) => React.ReactNode;
  width?: number;
  minWidth?: number;
  sortable?: boolean;
}

export interface DataGridProps<T> {
  data: T[];
  columns: DataGridColumn<T>[];
  rowHeight?: number;
  height?: number;
  loading?: boolean;
  emptyMessage?: string;
  /**
   * Opens a row. Clicks work anywhere on the row, and the first column becomes a button for the
   * keyboard, so do not put another button or link there.
   */
  onRowClick?: (row: T) => void;
  /** Names the grid for screen readers. */
  "aria-label"?: string;
  className?: string;
  getRowId?: (row: T) => string;
}

function renderSortIcon(sortState: false | "asc" | "desc") {
  if (sortState === "asc") {
    return <ArrowUp className="h-4 w-4" aria-hidden="true" />;
  }

  if (sortState === "desc") {
    return <ArrowDown className="h-4 w-4" aria-hidden="true" />;
  }

  return <ArrowUpDown className="text-muted-foreground h-4 w-4" aria-hidden="true" />;
}

/** Grows with the table, never below its own width. Head and rows use the same, so they line up. */
const cellSize = (column: { getSize: () => number }) => ({
  flex: `1 0 ${column.getSize()}px`,
  width: column.getSize(),
});

/**
 * A table for thousands of rows, which draws only the rows in view.
 *
 * @beta Being rebuilt on shared parts.
 */
export function DataGrid<T extends RowData>({
  data,
  columns,
  rowHeight = 40,
  height = 400,
  loading = false,
  emptyMessage = "No data available.",
  onRowClick,
  className,
  getRowId,
  "aria-label": ariaLabel,
}: DataGridProps<T>) {
  const messages = useMessages();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const scrollElementRef = React.useRef<HTMLDivElement>(null);

  const tableColumns = React.useMemo<ColumnDef<typeof features, T>[]>(
    () =>
      columns.map((column) => {
        const accessor = column.accessorKey
          ? { accessorKey: String(column.accessorKey) }
          : column.accessorFn
            ? { accessorFn: column.accessorFn }
            : { accessorFn: () => undefined };

        return {
          id: column.id,
          header: column.header,
          cell: (info) => {
            const value = info.getValue();
            return column.cell
              ? column.cell(value, info.row.original)
              : String((value ?? "") as string);
          },
          enableSorting:
            column.sortable !== false &&
            (typeof column.accessorFn === "function" || !!column.accessorKey),
          size: column.width ?? DEFAULT_COLUMN_WIDTH,
          minSize: column.minWidth ?? 80,
          ...accessor,
        } satisfies ColumnDef<typeof features, T>;
      }),
    [columns]
  );

  const table = useTable({
    features,
    data,
    columns: tableColumns,
    state: { sorting },
    onSortingChange: setSorting,
    getRowId: (originalRow, index) => getRowId?.(originalRow) ?? String(index),
    defaultColumn: {
      size: DEFAULT_COLUMN_WIDTH,
      minSize: 80,
    },
  });

  const rows = table.getRowModel().rows;
  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => scrollElementRef.current,
    estimateSize: () => rowHeight,
    overscan: 5,
    initialRect: {
      width: 0,
      height,
    },
  });

  const virtualRows = rowVirtualizer.getVirtualItems();
  const renderedRows =
    virtualRows.length > 0
      ? virtualRows
      : // Before the first measurement, such as on the server: one screenful, never every row.
        rows
          .slice(0, Math.ceil(height / rowHeight) + 5)
          .map((_, index) => ({ key: index, index, start: index * rowHeight }));
  const loadingRowCount = Math.max(Math.ceil(height / rowHeight), 3);

  return (
    <div className={cn("w-full", className)}>
      <div
        ref={scrollElementRef}
        tabIndex={0}
        role="group"
        aria-label={ariaLabel ?? messages.table}
        className="border-border bg-card text-card-foreground focus-ring rounded-card overflow-auto border"
        style={{ height }}
      >
        {/* The roles are explicit because display: grid and flex remove them. */}
        <table
          role="table"
          aria-label={ariaLabel}
          aria-rowcount={rows.length + 1}
          aria-busy={loading || undefined}
          // Wide enough for its columns, so lines and rows reach the end when it scrolls sideways.
          className="grid w-full"
          style={{ minWidth: table.getTotalSize() }}
          data-testid="data-grid"
        >
          <thead role="rowgroup" className="bg-card border-border sticky top-0 z-10 grid border-b">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr role="row" aria-rowindex={1} key={headerGroup.id} className="flex w-full">
                {headerGroup.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const sortState = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      role="columnheader"
                      className="text-muted-foreground flex min-w-0 items-center px-4 py-3 text-left text-sm font-medium"
                      style={cellSize(header.column)}
                      aria-sort={
                        sortState === "asc"
                          ? "ascending"
                          : sortState === "desc"
                            ? "descending"
                            : undefined
                      }
                      scope="col"
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          className="hover:text-foreground focus-ring flex w-full items-center gap-2 rounded-sm transition-colors"
                          onClick={header.column.getToggleSortingHandler()}
                        >
                          <span className="truncate">
                            {flexRender(header.column.columnDef.header, header.getContext())}
                          </span>
                          {renderSortIcon(sortState)}
                        </button>
                      ) : (
                        <span className="truncate">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                        </span>
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          {loading ? (
            <tbody>
              {Array.from({ length: loadingRowCount }).map((_, rowIndex) => (
                <tr
                  role="row"
                  className="flex"
                  key={`skeleton-${rowIndex}`}
                  data-testid="data-grid-skeleton-row"
                >
                  {table.getAllLeafColumns().map((column) => (
                    <td
                      key={`${column.id}-${rowIndex}`}
                      className="border-border flex items-center border-b px-4"
                      style={{ height: rowHeight, ...cellSize(column) }}
                    >
                      <div className="bg-foreground/10 h-4 w-3/4 animate-pulse rounded" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          ) : rows.length === 0 ? (
            <tbody role="rowgroup">
              <tr role="row" className="flex w-full">
                <td
                  colSpan={table.getAllLeafColumns().length || 1}
                  className="text-muted-foreground flex-1 px-4 py-10 text-center text-sm"
                  role="cell"
                >
                  {emptyMessage}
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody
              role="rowgroup"
              style={{
                display: "grid",
                height:
                  virtualRows.length > 0 ? rowVirtualizer.getTotalSize() : rows.length * rowHeight,
                position: "relative",
              }}
            >
              {renderedRows.map((virtualRow) => {
                const row = rows[virtualRow.index];
                return (
                  <tr
                    key={row.id}
                    role="row"
                    aria-rowindex={virtualRow.index + 2}
                    className={cn(
                      "border-border bg-card absolute left-0 flex w-full border-b transition-colors",
                      onRowClick && "hover:bg-accent/40 cursor-pointer"
                    )}
                    style={{
                      height: rowHeight,
                      transform: `translateY(${virtualRow.start}px)`,
                    }}
                    onClick={() => onRowClick?.(row.original)}
                  >
                    {row.getAllCells().map((cell, cellIndex) => (
                      <td
                        key={cell.id}
                        role="cell"
                        className="text-card-foreground flex items-center overflow-hidden px-4 text-sm tabular-nums"
                        style={cellSize(cell.column)}
                      >
                        <div className="truncate">
                          {onRowClick && cellIndex === 0 ? (
                            // The click reaches the row, which calls onRowClick once.
                            <button
                              type="button"
                              className="focus-ring-inset max-w-full truncate rounded-sm text-left underline-offset-4 hover:underline"
                            >
                              {flexRender(cell.column.columnDef.cell, cell.getContext())}
                            </button>
                          ) : (
                            flexRender(cell.column.columnDef.cell, cell.getContext())
                          )}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          )}
        </table>
      </div>
    </div>
  );
}
