"use client";

import * as React from "react";
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import {
  type CellContext,
  type CellData,
  type Column,
  type ColumnDef as TanStackColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type FilterFn,
  type HeaderContext,
  type OnChangeFn,
  type PaginationState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortingState,
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_inDateRange,
  filterFn_includesString,
  filterFn_weakEquals,
  flexRender,
  globalFilteringFeature,
  metaHelper,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";

import {
  ArrowDown,
  ArrowUp,
  ChevronsUpDown,
  CircleHelp,
  Columns3,
  ListFilter,
  Search,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { useCloseOnEscape } from "../../lib/keyboard";
import { useMessages } from "../../lib/messages";
import { useOverflows } from "../../lib/use-overflows";
import { Button } from "../button/Button";
import { Checkbox } from "../checkbox/Checkbox";
import { Input } from "../input/Input";
import { Popover, PopoverContent, PopoverTrigger } from "../popover/Popover";
import { Skeleton } from "../skeleton/Skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select/Select";

// ─── What a table can do ────────────────────────────────────────────────────

/** `meta` on a column. */
export interface TableColumnMeta {
  filterType?: "text" | "number" | "select" | "date";
  filterOptions?: string[];
  /**
   * The place in a card, with `narrow="cards"`. "corner" is for a small button, such as a star.
   * The title is the first column that is not in the corner, unless another one says "title".
   */
  card?: "title" | "corner";
  /** Lines up the header and cells. Use "end" for numbers. */
  align?: "start" | "center" | "end";
  /** Name in the column menu, when the header is not plain text. */
  label?: string;
  /** Keeps the column in place when the table scrolls sideways. For one column, such as the name. */
  pinned?: boolean;
  /**
   * Explains a short header such as "GP", from a button next to it. Cards have no headers, so
   * give `label` the full name there.
   */
  help?: React.ReactNode;
  /** Width of the column, such as 200 or "30%". Set it with `virtual`, where every column is otherwise as wide as the next. */
  width?: number | string;
}

const dateRangeFilter: FilterFn<any, any> = (row, columnId, value: [string, string]) => {
  const cell = row.getValue<string>(columnId);
  const [from, to] = value ?? ["", ""];
  if (from && cell < from) return false;
  if (to && cell > to) return false;
  return true;
};
dateRangeFilter.autoRemove = (val: [string, string]) => !val || (!val[0] && !val[1]);

type Bound = number | string | null | undefined;
const toBound = (value: Bound) =>
  value === undefined || value === null || value === "" ? undefined : Number(value);

/** TanStack's own only matches real numbers. Data from a server often holds them as text. */
const numberRangeFilter: FilterFn<any, any> = (row, columnId, value: [Bound, Bound]) => {
  const raw = row.getValue<Bound>(columnId);
  const cell = toBound(raw);
  const min = toBound(value?.[0]);
  const max = toBound(value?.[1]);
  if (cell === undefined || Number.isNaN(cell)) return false;
  return (min === undefined || cell >= min) && (max === undefined || cell <= max);
};
numberRangeFilter.autoRemove = (val: [Bound, Bound]) =>
  toBound(val?.[0]) === undefined && toBound(val?.[1]) === undefined;

// Only what Table uses, so an app does not download the rest. The names of the functions are what a
// column can ask for with `filterFn` and `sortFn`. Without one, the table picks from these too.
const features = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    arrIncludes: filterFn_arrIncludes,
    dateRange: dateRangeFilter,
    equals: filterFn_equals,
    includesString: filterFn_includesString,
    // What the table picks for a column of dates that has no `filterType`.
    inDateRange: filterFn_inDateRange,
    inNumberRange: numberRangeFilter,
    weakEquals: filterFn_weakEquals,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
  columnMeta: metaHelper<TableColumnMeta>(),
});
type Features = typeof features;

// ─── Types ──────────────────────────────────────────────────────────────────

export type TableDensity = "compact" | "default" | "comfortable";
export type TableBorders = "rows" | "grid" | "outer" | "none";

/** A column of `Table`. `TData` is the type of a row. */
export type ColumnDef<
  TData extends RowData,
  TValue extends CellData = CellData,
> = TanStackColumnDef<Features, TData, TValue>;
export type { RowData };

/** What a `cell` function of a column gets. */
export type TableCellContext<
  TData extends RowData,
  TValue extends CellData = CellData,
> = CellContext<Features, TData, TValue>;
/** What a `header` function of a column gets. */
export type TableHeaderContext<
  TData extends RowData,
  TValue extends CellData = CellData,
> = HeaderContext<Features, TData, TValue>;
/** A row as the table sees it, such as `row` in a `cell` function. The data is in `row.original`. */
export type TableDataRow<TData extends RowData> = Row<Features, TData>;
/** The types of the values an app can control. */
export type { ColumnFiltersState, OnChangeFn, PaginationState, RowSelectionState, SortingState };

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
type TableDataModeProps<TData extends RowData> = TableVisualProps & {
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
  /** Shown when there is no data at all. A search with no hits gets its own text. */
  emptyState?: React.ReactNode;
  /**
   * Buttons for the selected rows, such as "Delete". They take the place of the toolbar. With
   * `rowCount`, `rows` holds the ones that have been on screen, and `ids` every selected row.
   */
  bulkActions?: (rows: TData[], clear: () => void, ids: string[]) => React.ReactNode;
  /** Opens a row. The first cell becomes the button for keyboards and screen readers. */
  onRowClick?: (row: TData) => void;
  /** Marks a row, for example `{ tone: "success" }`, or `{ "aria-current": true }` for the open one. */
  getRowProps?: (row: TData, index: number) => Omit<TableRowProps, "onClick" | "children">;
  /** "cards" shows each row as a card when there is little room. Defaults to scrolling sideways. */
  narrow?: "scroll" | "cards";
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
  /**
   * For thousands of rows: draws only the ones on screen. The rows scroll inside the table
   * (`maxHeight`, "70dvh" unless set), the header stays in place, every row is one line high, and
   * `narrow="cards"` is not used.
   */
  virtual?: boolean;
  children?: never;
};

// Children mode — renders a semantic <table> with context, children as rows/cells
type TableChildrenModeProps = TableVisualProps & {
  data?: never;
  columns?: never;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLTableElement>, "data" | "className" | "children">;

export type TableProps<TData extends RowData = RowData> =
  | TableDataModeProps<TData>
  | TableChildrenModeProps;

/** State the app can take over. Without a value from the app, the table keeps its own. */
function useControllable<T>(
  value: T | undefined,
  initial: T,
  onChange?: OnChangeFn<T>
): [T, OnChangeFn<T>] {
  const [first] = useState(initial);
  const [inner, setInner] = useState(initial);
  // An app may reset to undefined, so remember whether a value was ever given.
  const [isControlled, setIsControlled] = useState(value !== undefined);
  if (value !== undefined && !isControlled) setIsControlled(true);
  return [
    value !== undefined ? value : isControlled ? first : inner,
    (updater) => {
      if (!isControlled) setInner(updater);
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
  scrollRef,
  focusable,
  children,
}: {
  label?: string;
  labelledBy?: string;
  maxHeight?: string;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  /** Can take focus from code, also while it does not scroll. */
  focusable?: boolean;
  children: React.ReactNode;
}) {
  const messages = useMessages();
  const ownRef = useRef<HTMLDivElement>(null);
  const ref = scrollRef ?? ownRef;
  const scrolls = useOverflows(ref);

  return (
    <div
      ref={ref}
      style={{ maxHeight }}
      // The pinned column gets a line only while something is behind it.
      onScroll={({ currentTarget }) =>
        currentTarget.toggleAttribute("data-scrolled", currentTarget.scrollLeft > 0)
      }
      className="focus-ring-inset group/scroller relative w-full overflow-auto"
      {...(focusable && { tabIndex: -1 })}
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

/** Rows drawn above and below the ones on screen, so that fast scrolling shows no gap. */
const EXTRA_ROWS = 8;
/** Before the table has been measured, such as on the server. */
const FIRST_ROWS = 30;

/**
 * Which rows to draw when only the ones on screen are. Every row has the height of the first one.
 * The empty room above and below is filled by two rows without content.
 */
function useRowWindow(
  scroller: React.RefObject<HTMLDivElement | null>,
  count: number,
  enabled: boolean,
  /** Something that changes when the rows may have got another height, such as the density. */
  look: unknown
) {
  const [rowHeight, setRowHeight] = useState(0);
  const [view, setView] = useState({ first: 0, visible: 0 });
  // Whether focus is in a row. Such a row can scroll out of what is drawn.
  const focusInRows = useRef(false);

  React.useLayoutEffect(() => {
    const element = scroller.current;
    if (!enabled || !element) return;
    const measure = () => {
      const height = element.querySelector<HTMLElement>("tbody tr[data-row]")?.offsetHeight ?? 0;
      if (height === 0) return;
      setRowHeight(height);
      const first = Math.floor(element.scrollTop / height);
      // Never more than a screenful, also when nothing limits the height of the table.
      const room = Math.min(element.clientHeight, window.innerHeight);
      const visible = Math.ceil(room / height);
      setView((old) => (old.first === first && old.visible === visible ? old : { first, visible }));
    };
    measure();
    const onFocusIn = (event: FocusEvent) => {
      focusInRows.current = Boolean((event.target as Element).closest("tbody"));
    };
    // Some browsers send this when the focused row is removed, and some send nothing.
    const onFocusOut = (event: FocusEvent) => {
      const row = event.target as Element;
      const wasInRows = focusInRows.current;
      focusInRows.current = false;
      if (!wasInRows || event.relatedTarget) return;
      queueMicrotask(() => {
        if (!row.isConnected && !element.contains(document.activeElement)) {
          element.focus({ preventScroll: true });
        }
      });
    };
    element.addEventListener("scroll", measure, { passive: true });
    element.addEventListener("focusin", onFocusIn);
    element.addEventListener("focusout", onFocusOut);
    // The table too: it changes height when its rows do.
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    if (element.firstElementChild) observer?.observe(element.firstElementChild);
    return () => {
      element.removeEventListener("scroll", measure);
      element.removeEventListener("focusin", onFocusIn);
      element.removeEventListener("focusout", onFocusOut);
      observer?.disconnect();
    };
  }, [scroller, enabled, count, look]);

  // A row that had focus is gone without a blur. The table takes focus, so Tab goes on from here.
  React.useLayoutEffect(() => {
    const element = scroller.current;
    if (!element || !focusInRows.current || element.contains(document.activeElement)) return;
    focusInRows.current = false;
    element.focus({ preventScroll: true });
  }, [scroller, view]);

  if (!enabled) return { start: 0, end: count, before: 0, after: 0 };
  if (rowHeight === 0) return { start: 0, end: Math.min(count, FIRST_ROWS), before: 0, after: 0 };
  // After a search there may be fewer rows than the place that was scrolled to.
  const first = Math.max(0, Math.min(view.first, count - view.visible));
  // An even start, so that striped rows keep their color while scrolling.
  const start = Math.max(0, first - EXTRA_ROWS) & ~1;
  const end = Math.min(count, first + view.visible + EXTRA_ROWS);
  return { start, end, before: start * rowHeight, after: (count - end) * rowHeight };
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

const TableHeader = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & {
  ref?: React.Ref<HTMLTableSectionElement>;
}) => {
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
};
TableHeader.displayName = "TableHeader";

const TableBody = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & {
  ref?: React.Ref<HTMLTableSectionElement>;
}) => <tbody ref={ref} className={cn("[&_tr:last-child]:border-0", className)} {...props} />;
TableBody.displayName = "TableBody";

const TableFooter = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableSectionElement> & {
  ref?: React.Ref<HTMLTableSectionElement>;
}) => (
  <tfoot
    ref={ref}
    className={cn("bg-muted/50 border-t font-medium [&>tr]:last:border-b-0", className)}
    {...props}
  />
);
TableFooter.displayName = "TableFooter";

const toneClass = {
  primary: "[--row-edge:hsl(var(--primary))]",
  success: "[--row-edge:hsl(var(--success))]",
  // Amber is too weak as a line on a light page.
  warning: "[--row-edge:hsl(var(--warning-text))]",
  destructive: "[--row-edge:hsl(var(--destructive))]",
  info: "[--row-edge:hsl(var(--info))]",
} as const;

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  /** A colored edge. Say what it means in text too, since not everyone sees the color. */
  tone?: keyof typeof toneClass;
}

/** Give the row that is open or yours `aria-current`, and it stands out. */
const TableRow = ({
  className,
  tone,
  ref,
  ...props
}: TableRowProps & { ref?: React.Ref<HTMLTableRowElement> }) => {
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
        // Weaker than the soft colors, so links in the row stay readable.
        "[&[aria-current]]:bg-primary/6 [&[aria-current]]:hover:bg-primary/6",
        // The same again for a pinned cell, which has to cover what scrolls behind it.
        "[--row-color:hsl(var(--muted))] [--row-share:0%] hover:[--row-share:50%]",
        striped && "even:[--row-share:30%] even:hover:[--row-share:50%]",
        "data-[selected]:[--row-share:100%] data-[selected]:hover:[--row-share:100%]",
        "[&[aria-current]]:[--row-color:hsl(var(--primary))] [&[aria-current]]:[--row-share:6%] [&[aria-current]]:hover:[--row-share:6%]",
        tone && toneClass[tone],
        tone && "[&>:first-child]:shadow-[inset_3px_0_0_var(--row-edge)]",
        className
      )}
      {...props}
    />
  );
};
TableRow.displayName = "TableRow";

/** Lines up a column. Use "end" for numbers, on both the header and the cells. */
type CellAlign = "start" | "center" | "end";
const alignClass: Record<CellAlign, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end tabular-nums",
};

/** The line at its end is only there while the table is scrolled. */
const pinnedClass =
  "sticky left-0 z-1 bg-clip-padding after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-border after:opacity-0 group-data-[scrolled]/scroller:after:opacity-100";

/** A button and not a tooltip, so that it works with a keyboard and by touch too. */
function HeadHelp({ labelId, children }: { labelId: string; children: React.ReactNode }) {
  const messages = useMessages();
  const id = React.useId();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          id={id}
          aria-label={messages.explain}
          aria-labelledby={`${id} ${labelId}`}
          className="hover:text-foreground focus-ring -my-1 inline-flex size-6 shrink-0 items-center justify-center rounded-sm align-middle opacity-70 transition-colors hover:opacity-100"
        >
          <CircleHelp aria-hidden="true" className="size-3.5" />
        </button>
      </PopoverTrigger>
      <PopoverContent aria-labelledby={labelId} className="w-auto max-w-64 px-3 py-2 text-sm">
        {children}
      </PopoverContent>
    </Popover>
  );
}

export interface TableHeadProps extends Omit<
  React.ThHTMLAttributes<HTMLTableCellElement>,
  "align"
> {
  align?: CellAlign;
  /** Keeps the column in place when the table scrolls sideways. Set it on its cells too. */
  pinned?: boolean;
  /** Explains a short header such as "GP", from a button next to it. */
  help?: React.ReactNode;
}

const TableHead = ({
  className,
  align = "start",
  pinned,
  help,
  children,
  ref,
  ...props
}: TableHeadProps & { ref?: React.Ref<HTMLTableCellElement> }) => {
  const { density, borders } = useTableContext();
  const labelId = React.useId();
  return (
    <th
      ref={ref}
      scope="col"
      className={cn(
        "text-muted-foreground align-middle text-xs font-medium whitespace-nowrap",
        alignClass[align],
        "[&:has([role=checkbox])]:w-12 [&:has([role=checkbox])]:pr-0",
        headPadding[density],
        borders === "grid" && "border-r last:border-r-0",
        pinned && pinnedClass,
        pinned &&
          (borders === "none" ? "bg-[var(--table-surface,hsl(var(--background)))]" : "bg-muted"),
        className
      )}
      // Without this, the button would be part of the name that is read with every cell.
      aria-labelledby={help ? labelId : undefined}
      {...props}
    >
      {help ? (
        <>
          <span id={labelId}>{children}</span>
          <HeadHelp labelId={labelId}>{help}</HeadHelp>
        </>
      ) : (
        children
      )}
    </th>
  );
};
TableHead.displayName = "TableHead";

export interface TableCellProps extends Omit<
  React.TdHTMLAttributes<HTMLTableCellElement>,
  "align"
> {
  align?: CellAlign;
  /** Keeps the column in place when the table scrolls sideways. Set it on its header too. */
  pinned?: boolean;
}

const TableCell = ({
  className,
  align = "start",
  pinned,
  ref,
  ...props
}: TableCellProps & { ref?: React.Ref<HTMLTableCellElement> }) => {
  const { density, borders } = useTableContext();
  return (
    <td
      ref={ref}
      className={cn(
        "align-middle [&:has([role=checkbox])]:w-12 [&:has([role=checkbox])]:pr-0",
        alignClass[align],
        cellPadding[density],
        borders === "grid" && "border-r last:border-r-0",
        pinned && pinnedClass,
        pinned &&
          "bg-[color-mix(in_srgb,var(--row-color)_var(--row-share),var(--table-surface,hsl(var(--background))))] transition-colors",
        className
      )}
      {...props}
    />
  );
};
TableCell.displayName = "TableCell";

const TableCaption = ({
  className,
  ref,
  ...props
}: React.HTMLAttributes<HTMLTableCaptionElement> & {
  ref?: React.Ref<HTMLTableCaptionElement>;
}) => (
  <caption ref={ref} className={cn("text-muted-foreground mt-4 text-sm", className)} {...props} />
);
TableCaption.displayName = "TableCaption";

// ─── Data-mode internals ─────────────────────────────────────────────────────

function SortIcon({ sorted }: { sorted: false | "asc" | "desc" }) {
  const Icon = sorted === "asc" ? ArrowUp : sorted === "desc" ? ArrowDown : ChevronsUpDown;
  return (
    <Icon
      aria-hidden="true"
      className={cn(
        "ml-1.5 size-3.5 shrink-0 transition-opacity",
        sorted ? "text-foreground" : "opacity-40 group-hover/sort:opacity-100"
      )}
    />
  );
}

function ColumnFilter<TData extends RowData>({ column }: { column: Column<Features, TData> }) {
  const messages = useMessages();
  const filterType = column.columnDef.meta?.filterType;
  if (!filterType) return null;

  const filterValue = column.getFilterValue();
  const name = columnName(column);
  if (filterType === "text") {
    return (
      <Input
        value={(filterValue as string) ?? ""}
        onChange={(e) => column.setFilterValue(e.target.value || undefined)}
        placeholder={messages.filter}
        aria-label={name}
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
          placeholder={messages.lowest}
          aria-label={`${name}, ${messages.lowest}`}
          className="h-7 w-16 text-xs"
        />
        <Input
          type="number"
          value={max === undefined ? "" : String(max)}
          onChange={(e) => {
            const v = e.target.value === "" ? undefined : Number(e.target.value);
            column.setFilterValue((prev: [number?, number?]) => [prev?.[0], v]);
          }}
          placeholder={messages.highest}
          aria-label={`${name}, ${messages.highest}`}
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
        onChange={(v) => column.setFilterValue(v === "__all__" ? undefined : v)}
      >
        <SelectTrigger size="xs" aria-label={name}>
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
    const [from, to] = (filterValue as [string, string] | undefined) ?? ["", ""];
    return (
      <div className="flex flex-col gap-1">
        <Input
          type="date"
          aria-label={`${name}, ${messages.from}`}
          value={from}
          onChange={(e) =>
            column.setFilterValue((prev: [string, string]) => [e.target.value, prev?.[1] ?? ""])
          }
          className="h-7 text-xs"
        />
        <Input
          type="date"
          aria-label={`${name}, ${messages.to}`}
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

function columnName<TData extends RowData>(column: Column<Features, TData>): string {
  const { header, meta } = column.columnDef;
  return meta?.label ?? (typeof header === "string" ? header : column.id);
}

function DataMode<TData extends RowData>({
  data,
  columns,
  "aria-label": ariaLabel,
  searchable = false,
  selectable = false,
  pageSize,
  getRowId,
  getRowLabel,
  emptyState,
  bulkActions,
  onRowClick,
  getRowProps,
  narrow = "scroll",
  toolbar,
  columnMenu = true,
  isLoading = false,
  loadingRows = 5,
  virtual = false,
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
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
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
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [colMenuOpen]);
  useCloseOnEscape(colMenuOpen, () => {
    setColMenuOpen(false);
    colMenuRef.current?.querySelector("button")?.focus();
  });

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
          onChange={(v) => table.toggleAllPageRowsSelected(!!v)}
          aria-label={messages.selectAllRows}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          size="sm"
          checked={row.getIsSelected()}
          onChange={(v) => row.toggleSelected(!!v)}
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

  const [seenRows, setSeenRows] = useState<Record<string, TData>>({});
  const rowsById = (rows: TData[]) =>
    Object.fromEntries(rows.map((row, index) => [getRowId?.(row, index) ?? String(index), row]));

  const table = useTable({
    features,
    data,
    columns: processedColumns,
    state: { sorting, columnFilters, globalFilter, columnVisibility, rowSelection, pagination },
    getRowId,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: (updater) => {
      // A server only sends one page at a time, so keep the rows that were selected on others.
      if (isServerSide) setSeenRows((seen) => ({ ...seen, ...rowsById(data) }));
      // TanStack builds the selection without a prototype, which cannot be sent to a server action.
      setRowSelection((old) => ({ ...(typeof updater === "function" ? updater(old) : updater) }));
    },
    onPaginationChange: setPagination,
    manualSorting: isServerSide,
    manualFiltering: isServerSide,
    manualPagination: isServerSide,
    rowCount,
    enableRowSelection: selectable,
    autoResetPageIndex: !isServerSide,
  });

  const isCards = narrow === "cards" && !virtual;
  const scrollRef = useRef<HTMLDivElement>(null);
  const allRows = table.getRowModel().rows;
  const rowWindow = useRowWindow(scrollRef, allRows.length, virtual && !isLoading, density);
  const headerRows = table.getHeaderGroups().length;
  // The layout of cards removes the meaning of table elements, so it is written out.
  const role = (name: string) => (isCards ? { role: name } : {});
  const isFiltered = globalFilter !== "" || columnFilters.length > 0;
  const clearFilters = () => {
    setGlobalFilter("");
    setColumnFilters([]);
  };
  const clearSelection = () => setRowSelection({});
  const selectedIds = Object.keys(rowSelection).filter((id) => rowSelection[id]);
  const selectedCount = selectedIds.length;
  const getSelectedRows = () => {
    if (!isServerSide) return table.getSelectedRowModel().flatRows.map((row) => row.original);
    const known = { ...seenRows, ...rowsById(data) };
    return selectedIds.filter((id) => id in known).map((id) => known[id]);
  };
  const isPaged = pageSize !== undefined || controlled.pagination !== undefined;
  const hideable = table.getAllLeafColumns().filter((col) => col.getCanHide());
  const activeFilterCount = columnFilters.length;
  const sortable = table.getVisibleLeafColumns().filter((col) => col.getCanSort());
  const sorted = sorting[0];
  const cardColumns = table.getVisibleLeafColumns().filter((col) => col.id !== "select");
  const inCard = (place: "title" | "corner") =>
    cardColumns.find((col) => col.columnDef.meta?.card === place);
  const corner = inCard("corner");
  const title = inCard("title") ?? cardColumns.find((col) => col !== corner);

  // The last row of the last page may be deleted. Go to the page that is now the last.
  const pageCount = table.getPageCount();
  const isPastEnd = isPaged && !isLoading && pageCount > 0 && pagination.pageIndex >= pageCount;
  const goToLastPage = useRef(() => {});
  useEffect(() => {
    goToLastPage.current = () => table.setPageIndex(pageCount - 1);
  });
  useEffect(() => {
    if (isPastEnd) goToLastPage.current();
  }, [isPastEnd]);
  const leafHeaders = table.getHeaderGroups().slice(-1)[0]?.headers ?? [];

  return (
    <div className={cn("@container space-y-3", className)}>
      {/* Toolbar */}
      {(searchable || toolbar || selectable || hasFilterableColumns || columnMenu) && (
        <div className="relative flex min-h-8 flex-wrap items-center gap-2">
          {bulkActions && selectedCount > 0 && (
            <div className="bg-primary-soft text-primary-soft-foreground animate-in fade-in-0 absolute -inset-1 z-1 flex items-center gap-2 rounded-lg px-3 text-sm">
              <span className="font-medium tabular-nums">{messages.selected(selectedCount)}</span>
              <div className="ml-auto flex items-center gap-2">
                {bulkActions(getSelectedRows(), clearSelection, selectedIds)}
                <Button variant="ghost" size="sm" onClick={clearSelection}>
                  {messages.clear}
                </Button>
              </div>
            </div>
          )}
          {searchable && (
            <div className="w-full @md:max-w-xs">
              <Input
                type="search"
                size="sm"
                leftIcon={<Search />}
                aria-label={messages.search}
                placeholder={messages.search}
                value={globalFilter}
                onChange={(e) => setGlobalFilter(e.target.value)}
              />
            </div>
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
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters((v) => !v)}
                >
                  <ListFilter className="mr-1.5 size-3.5" aria-hidden="true" />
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
                  <Columns3 className="mr-1.5 size-3.5" aria-hidden="true" />
                  {messages.columns}
                </Button>
                {colMenuOpen && (
                  <div className="border-border bg-card animate-in fade-in-0 slide-in-from-top-1 absolute top-full right-0 z-[var(--z-dropdown)] mt-1 min-w-44 rounded-lg border p-1 shadow-lg">
                    {hideable.map((col) => (
                      <label
                        key={col.id}
                        className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-2 text-sm"
                      >
                        <Checkbox
                          size="sm"
                          checked={col.getIsVisible()}
                          onChange={(v) => col.toggleVisibility(!!v)}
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

      {/* Cards have no header row, so what it can do is here. */}
      {isCards && (selectable || sortable.length > 0 || showFilters) && (
        <div className="space-y-3 @lg:hidden">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {selectable && (
              <label className="flex min-h-8 items-center gap-2 text-sm">
                <Checkbox
                  size="sm"
                  checked={
                    table.getIsAllPageRowsSelected() ||
                    (table.getIsSomePageRowsSelected() && "indeterminate")
                  }
                  onChange={(v) => table.toggleAllPageRowsSelected(!!v)}
                />
                {messages.selectAllRows}
              </label>
            )}
            {sortable.length > 0 && (
              <div className="flex items-center gap-1">
                <Select
                  value={sorted?.id ?? ""}
                  onChange={(id) => setSorting([{ id, desc: false }])}
                >
                  <SelectTrigger size="sm" aria-label={messages.sortBy}>
                    <SelectValue placeholder={messages.sortBy} />
                  </SelectTrigger>
                  <SelectContent>
                    {sortable.map((col) => (
                      <SelectItem key={col.id} value={col.id}>
                        {columnName(col)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {sorted && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-8 shrink-0 px-0"
                    aria-label={sorted.desc ? messages.descending : messages.ascending}
                    onClick={() => setSorting([{ id: sorted.id, desc: !sorted.desc }])}
                  >
                    {sorted.desc ? (
                      <ArrowDown className="size-4" aria-hidden="true" />
                    ) : (
                      <ArrowUp className="size-4" aria-hidden="true" />
                    )}
                  </Button>
                )}
              </div>
            )}
          </div>
          {showFilters && (
            <div className="border-border bg-card rounded-card space-y-3 border p-4">
              {leafHeaders
                .filter((header) => header.column.columnDef.meta?.filterType)
                .map((header) => (
                  <div key={header.id} className="space-y-1">
                    <p aria-hidden="true" className="text-muted-foreground text-xs">
                      {columnName(header.column)}
                    </p>
                    <ColumnFilter column={header.column} />
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {/* Table */}
      <div
        className={cn(
          "rounded-card",
          borders !== "none" && "border-border bg-card overflow-clip border"
        )}
      >
        <TableContext.Provider
          value={{ density, borders, striped, stickyHeader: stickyHeader || virtual }}
        >
          <TableScroller
            label={ariaLabel}
            scrollRef={scrollRef}
            focusable={virtual}
            maxHeight={maxHeight ?? (stickyHeader || virtual ? "70dvh" : undefined)}
          >
            <table
              {...role("table")}
              aria-label={ariaLabel}
              aria-busy={isLoading || undefined}
              // Not every row is in the page, so a screen reader is told how many there are.
              aria-rowcount={virtual ? allRows.length + headerRows : undefined}
              className={cn(
                "w-full caption-bottom text-sm",
                isCards && "@max-lg:block",
                // Columns keep their width while other rows scroll in.
                virtual && "table-fixed"
              )}
            >
              <TableHeader className={cn(isCards && "@max-lg:hidden")}>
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
                        align={header.column.columnDef.meta?.align}
                        pinned={header.column.columnDef.meta?.pinned}
                        style={{ width: header.column.columnDef.meta?.width }}
                        help={header.isPlaceholder ? undefined : header.column.columnDef.meta?.help}
                      >
                        {header.isPlaceholder ? null : header.column.getCanSort() ? (
                          <button
                            type="button"
                            className="hover:text-foreground focus-ring group/sort inline-flex items-center rounded-sm transition-colors"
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
                    {leafHeaders.map((header) => (
                      <TableHead
                        key={header.id}
                        className="py-2"
                        pinned={header.column.columnDef.meta?.pinned}
                      >
                        <ColumnFilter column={header.column} />
                      </TableHead>
                    ))}
                  </TableRow>
                )}
              </TableHeader>
              <TableBody {...role("rowgroup")} className={cn(isCards && "@max-lg:block")}>
                {isLoading ? (
                  Array.from({ length: loadingRows }).map((_, i) => (
                    <TableRow
                      key={`skeleton-${i}`}
                      {...role("row")}
                      className={cn(isCards && "@max-lg:block @max-lg:space-y-3 @max-lg:p-4")}
                    >
                      {processedColumns.map((_, j) => (
                        <TableCell
                          key={j}
                          {...role("cell")}
                          className={cn(isCards && "@max-lg:block @max-lg:p-0")}
                        >
                          <Skeleton className="h-4 w-full" />
                        </TableCell>
                      ))}
                    </TableRow>
                  ))
                ) : allRows.length ? (
                  [
                    virtual && (
                      <tr key="before" aria-hidden="true">
                        <td
                          colSpan={table.getVisibleLeafColumns().length}
                          style={{ height: rowWindow.before, padding: 0 }}
                        />
                      </tr>
                    ),
                    ...allRows.slice(rowWindow.start, rowWindow.end).map((row, offset) => {
                      const { className: rowClassName, ...rowProps } =
                        getRowProps?.(row.original, row.index) ?? {};
                      return (
                        <TableRow
                          key={row.id}
                          {...rowProps}
                          {...role("row")}
                          data-row=""
                          aria-rowindex={
                            virtual ? rowWindow.start + offset + headerRows + 1 : undefined
                          }
                          data-selected={row.getIsSelected() || undefined}
                          onClick={
                            onRowClick &&
                            ((event) => {
                              // Links, buttons and checkboxes in the row do their own thing.
                              // So do menus and dialogs opened from it, which are elsewhere on the page.
                              const target = event.target as Element;
                              if (!event.currentTarget.contains(target)) return;
                              const control = target.closest(
                                "a, button, input, label, select, textarea, summary, [role=button], [role=option]"
                              );
                              if (!control || control.hasAttribute("data-row-button")) {
                                onRowClick(row.original);
                              }
                            })
                          }
                          className={cn(
                            onRowClick && "cursor-pointer",
                            isCards &&
                              "@max-lg:relative @max-lg:block @max-lg:space-y-1.5 @max-lg:p-4",
                            // A card has its edge on the outside, not on its first value.
                            isCards &&
                              rowProps.tone &&
                              "@max-lg:shadow-[inset_3px_0_0_var(--row-edge)] @max-lg:[&>:first-child]:shadow-none",
                            rowClassName
                          )}
                        >
                          {row.getVisibleCells().map((cell) => {
                            const isSelect = cell.column.id === "select";
                            const isCorner = cell.column === corner;
                            const isTitle = cell.column === title;
                            const isValue = !isSelect && !isCorner && !isTitle;
                            const content = flexRender(
                              cell.column.columnDef.cell,
                              cell.getContext()
                            );
                            return (
                              <TableCell
                                key={cell.id}
                                {...role("cell")}
                                align={cell.column.columnDef.meta?.align}
                                pinned={cell.column.columnDef.meta?.pinned}
                                className={cn(
                                  // One line, so that every row has the same height.
                                  virtual && "truncate",
                                  isCards && "@max-lg:static @max-lg:block @max-lg:p-0",
                                  isCards &&
                                    isSelect &&
                                    "@max-lg:absolute @max-lg:top-4 @max-lg:right-4 @max-lg:w-auto!",
                                  isCards &&
                                    isCorner &&
                                    "@max-lg:absolute @max-lg:top-2 @max-lg:right-2 @max-lg:w-auto!",
                                  isCards && isCorner && selectable && "@max-lg:right-10",
                                  isCards &&
                                    isTitle &&
                                    "@max-lg:pr-10 @max-lg:text-start @max-lg:text-base @max-lg:font-medium",
                                  isCards && isTitle && corner && selectable && "@max-lg:pr-20",
                                  isCards &&
                                    isValue &&
                                    "@max-lg:flex @max-lg:items-center @max-lg:justify-between @max-lg:gap-4 @max-lg:text-end"
                                )}
                              >
                                {isCards && isValue && (
                                  <span className="text-muted-foreground @lg:hidden">
                                    {columnName(cell.column)}
                                  </span>
                                )}
                                {onRowClick && isTitle ? (
                                  <button
                                    type="button"
                                    data-row-button=""
                                    className="focus-ring rounded-sm text-start font-medium underline-offset-4 hover:underline"
                                  >
                                    {content}
                                  </button>
                                ) : isCards && isValue ? (
                                  // One element, so a value in two parts stays together.
                                  <div className="min-w-0">{content}</div>
                                ) : (
                                  content
                                )}
                              </TableCell>
                            );
                          })}
                        </TableRow>
                      );
                    }),
                    virtual && (
                      <tr key="after" aria-hidden="true">
                        <td
                          colSpan={table.getVisibleLeafColumns().length}
                          style={{ height: rowWindow.after, padding: 0 }}
                        />
                      </tr>
                    ),
                  ]
                ) : (
                  <TableRow {...role("row")} className={cn(isCards && "@max-lg:block")}>
                    <TableCell
                      {...role("cell")}
                      colSpan={table.getVisibleLeafColumns().length}
                      className={cn(
                        "text-muted-foreground h-32 text-center",
                        isCards && "@max-lg:flex @max-lg:items-center @max-lg:justify-center"
                      )}
                    >
                      {/* As wide as what is on screen, also when the table scrolls sideways. */}
                      <div className="sticky start-4 w-full max-w-[calc(100cqi-2rem-2px)]">
                        {isFiltered ? (
                          <div className="flex flex-col items-center gap-3">
                            <p role="status">{messages.noResults}</p>
                            <Button variant="outline" size="sm" onClick={clearFilters}>
                              {messages.clearFilters}
                            </Button>
                          </div>
                        ) : (
                          (emptyState ?? messages.noResults)
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </table>
          </TableScroller>
        </TableContext.Provider>
      </div>

      {/* Pagination */}
      {isPaged && (pageCount > 1 || pagination.pageIndex > 0) && (
        <div className="flex items-center justify-between">
          <span role="status" className="text-muted-foreground text-sm tabular-nums">
            {messages.page(pagination.pageIndex + 1, Math.max(pagination.pageIndex + 1, pageCount))}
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

/**
 * A table. With `data` and `columns` it has search, sorting and pages. Without them, build it from
 * its parts.
 */
function Table<TData extends RowData = RowData>(props: TableProps<TData>) {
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
