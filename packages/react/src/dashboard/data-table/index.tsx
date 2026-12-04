"use client";

import * as React from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import {
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
  type Table,
  type VisibilityState,
} from "@tanstack/react-table";
import { cn } from "@/lib/utils";
import { distance, duration, ease, reduced, spring, stagger } from "@/lib/motion";

export interface DataTableQuery {
  sorting: SortingState;
  globalFilter: string;
  pageIndex: number;
  pageSize: number;
}

export interface DataTableProps<TData, TValue = unknown> extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** TanStack column definitions. */
  columns: ColumnDef<TData, TValue>[];
  /** Rows. In `serverSide` mode this is the current page only. */
  data: TData[];
  /** Sortable headers. @default true */
  sorting?: boolean;
  /** Global search box. @default true */
  filtering?: boolean;
  /** Pagination footer. @default true */
  pagination?: boolean;
  /** Checkbox column with select-all. @default false */
  rowSelection?: boolean;
  /** Column visibility menu. @default true */
  columnVisibility?: boolean;
  /** Row height. @default "default" */
  density?: "compact" | "default";
  /** Shown when there are no rows. */
  emptyState?: React.ReactNode;
  /** Show skeleton rows. */
  loading?: boolean;
  /** Rows per page. @default 10 */
  pageSize?: number;
  /** Keep the header visible while the body scrolls. @default true */
  stickyHeader?: boolean;
  /** Max height of the scroll area (needed for the sticky header to engage). @default "32rem" */
  maxHeight?: string;
  /** Show the CSV export button. Exports every filtered row (current page in server mode). @default true */
  exportCsv?: boolean;
  /** @default "export.csv" */
  csvFilename?: string;
  /** Sorting, filtering and paging are handled by you: listen to `onQueryChange` and pass `rowCount`. @default false */
  serverSide?: boolean;
  /** Total rows on the server. Required with `serverSide`. */
  rowCount?: number;
  /** Fires when sorting, search, page or page size change. Debounce the search in your handler. */
  onQueryChange?: (query: DataTableQuery) => void;
  /** Fires with the selected rows. */
  onSelectionChange?: (rows: TData[]) => void;
  getRowId?: (row: TData, index: number) => string;
}

const btn =
  "inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground transition-colors duration-(--duration-instant) hover:bg-muted disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

function RowCheckbox({ checked, indeterminate, onChange, label }: { checked: boolean; indeterminate?: boolean; onChange: (v: boolean) => void; label: string }) {
  const ref = React.useRef<HTMLInputElement>(null);
  React.useEffect(() => {
    if (ref.current) ref.current.indeterminate = !!indeterminate;
  }, [indeterminate]);
  return (
    <input
      ref={ref}
      type="checkbox"
      aria-label={label}
      checked={checked}
      onChange={(e) => onChange(e.target.checked)}
      className="size-4 cursor-pointer rounded accent-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    />
  );
}

function SortIcon({ dir, still }: { dir: false | "asc" | "desc"; still: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 16 16"
      className="size-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      initial={false}
      animate={{ rotate: dir === "desc" ? 180 : 0, opacity: dir ? 1 : 0.35 }}
      transition={still ? { duration: 0 } : spring.snappy}
    >
      <path d="M8 13V3M4 7l4-4 4 4" />
    </motion.svg>
  );
}

function headerText<TData>(col: { id: string; columnDef: ColumnDef<TData, unknown> }) {
  return typeof col.columnDef.header === "string" ? col.columnDef.header : col.id;
}

function downloadCsv<TData>(table: Table<TData>, filename: string) {
  const cols = table.getVisibleLeafColumns().filter((c) => c.id !== "__select");
  const esc = (v: unknown) => {
    let s = v == null ? "" : v instanceof Date ? v.toISOString() : String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; // neutralise spreadsheet formulas
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [cols.map((c) => esc(headerText(c))).join(",")];
  for (const row of table.getPrePaginationRowModel().rows) lines.push(cols.map((c) => esc(row.getValue(c.id))).join(","));
  const url = URL.createObjectURL(new Blob([lines.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function DataTable<TData, TValue = unknown>({
  columns,
  data,
  sorting = true,
  filtering = true,
  pagination = true,
  rowSelection = false,
  columnVisibility = true,
  density = "default",
  emptyState,
  loading = false,
  pageSize = 10,
  stickyHeader = true,
  maxHeight = "32rem",
  exportCsv = true,
  csvFilename = "export.csv",
  serverSide = false,
  rowCount,
  onQueryChange,
  onSelectionChange,
  getRowId,
  className,
  ...props
}: DataTableProps<TData, TValue>) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const inView = useInView(rootRef);
  const [dir, setDir] = React.useState<"ltr" | "rtl">("ltr");
  const [sortingState, setSorting] = React.useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = React.useState("");
  const [pager, setPager] = React.useState<PaginationState>({ pageIndex: 0, pageSize });
  const [selection, setSelection] = React.useState<RowSelectionState>({});
  const [visibility, setVisibility] = React.useState<VisibilityState>({});
  const [activeRow, setActiveRow] = React.useState(0);
  const rowRefs = React.useRef<(HTMLTableRowElement | null)[]>([]);

  React.useEffect(() => {
    if (rootRef.current) setDir(getComputedStyle(rootRef.current).direction === "rtl" ? "rtl" : "ltr");
  }, []);

  const allColumns = React.useMemo<ColumnDef<TData, TValue>[]>(
    () =>
      rowSelection
        ? [
            {
              id: "__select",
              enableSorting: false,
              enableHiding: false,
              header: ({ table }) => (
                <RowCheckbox
                  label="Select all rows"
                  checked={table.getIsAllPageRowsSelected()}
                  indeterminate={table.getIsSomePageRowsSelected()}
                  onChange={(v) => table.toggleAllPageRowsSelected(v)}
                />
              ),
              cell: ({ row }) => <RowCheckbox label="Select row" checked={row.getIsSelected()} onChange={(v) => row.toggleSelected(v)} />,
            },
            ...columns,
          ]
        : columns,
    [columns, rowSelection],
  );

  const table = useReactTable({
    data,
    columns: allColumns,
    getRowId,
    state: { sorting: sortingState, globalFilter, pagination: pager, rowSelection: selection, columnVisibility: visibility },
    onSortingChange: (u) => {
      setSorting(u);
      setPager((p) => ({ ...p, pageIndex: 0 }));
    },
    onGlobalFilterChange: (u) => {
      setGlobalFilter(u);
      setPager((p) => ({ ...p, pageIndex: 0 }));
    },
    onPaginationChange: setPager,
    onRowSelectionChange: setSelection,
    onColumnVisibilityChange: setVisibility,
    enableSorting: sorting,
    enableRowSelection: rowSelection,
    manualSorting: serverSide,
    manualFiltering: serverSide,
    manualPagination: serverSide,
    rowCount: serverSide ? rowCount : undefined,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: sorting && !serverSide ? getSortedRowModel() : undefined,
    getFilteredRowModel: filtering && !serverSide ? getFilteredRowModel() : undefined,
    getPaginationRowModel: pagination && !serverSide ? getPaginationRowModel() : undefined,
  });

  const firstQuery = React.useRef(true);
  React.useEffect(() => {
    if (firstQuery.current) {
      firstQuery.current = false;
      return;
    }
    onQueryChange?.({ sorting: sortingState, globalFilter, pageIndex: pager.pageIndex, pageSize: pager.pageSize });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sortingState, globalFilter, pager]);

  React.useEffect(() => {
    onSelectionChange?.(table.getSelectedRowModel().rows.map((r) => r.original));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selection]);

  const rows = table.getRowModel().rows;
  const leafCount = table.getVisibleLeafColumns().length;
  const selectedCount = Object.keys(selection).length;
  const cell = density === "compact" ? "px-3 py-1.5" : "px-4 py-3";
  const skeletonRows = Math.min(pager.pageSize, 8);
  const pulse = inView && !reducedMotion;

  React.useEffect(() => {
    if (activeRow > rows.length - 1) setActiveRow(Math.max(0, rows.length - 1));
  }, [rows.length, activeRow]);

  const focusRow = (i: number) => {
    const next = Math.min(Math.max(i, 0), rows.length - 1);
    setActiveRow(next);
    rowRefs.current[next]?.focus();
  };

  const onBodyKeyDown = (e: React.KeyboardEvent) => {
    if ((e.target as HTMLElement).closest("input,button,a")) return;
    if (e.key === "ArrowDown") (e.preventDefault(), focusRow(activeRow + 1));
    else if (e.key === "ArrowUp") (e.preventDefault(), focusRow(activeRow - 1));
    else if (e.key === "Home") (e.preventDefault(), focusRow(0));
    else if (e.key === "End") (e.preventDefault(), focusRow(rows.length - 1));
    else if (e.key === " " && rowSelection) (e.preventDefault(), rows[activeRow]?.toggleSelected());
  };

  const total = serverSide ? (rowCount ?? data.length) : table.getPrePaginationRowModel().rows.length;
  const from = total === 0 ? 0 : pager.pageIndex * pager.pageSize + 1;
  const to = pagination ? Math.min(total, (pager.pageIndex + 1) * pager.pageSize) : total;

  return (
    <div ref={rootRef} className={cn("flex w-full flex-col gap-3 text-foreground", className)} aria-busy={loading || undefined} {...props}>
      {filtering || columnVisibility || exportCsv ? (
        <div className="flex flex-wrap items-center gap-2">
          {filtering ? (
            <input
              type="search"
              value={globalFilter}
              onChange={(e) => table.setGlobalFilter(e.target.value)}
              placeholder="Search…"
              aria-label="Search table"
              className="h-8 min-w-0 flex-1 rounded-lg border border-input bg-background px-3 text-sm placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:max-w-xs"
            />
          ) : null}
          <span className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
            {rowSelection && selectedCount ? `${selectedCount} selected` : ""}
          </span>
          {columnVisibility ? (
            <DropdownMenu.Root dir={dir}>
              <DropdownMenu.Trigger className={btn}>Columns</DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  align="end"
                  sideOffset={6}
                  className="z-50 min-w-40 rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-md duration-(--duration-fast) data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 motion-reduce:data-[state=open]:zoom-in-100 motion-reduce:data-[state=closed]:zoom-out-100"
                >
                  {table
                    .getAllLeafColumns()
                    .filter((c) => c.getCanHide())
                    .map((c) => (
                      <DropdownMenu.CheckboxItem
                        key={c.id}
                        checked={c.getIsVisible()}
                        onCheckedChange={(v) => c.toggleVisibility(!!v)}
                        onSelect={(e) => e.preventDefault()}
                        className="flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 text-sm capitalize outline-none data-[highlighted]:bg-muted"
                      >
                        <span aria-hidden="true" className="inline-flex size-4 items-center justify-center">
                          <DropdownMenu.ItemIndicator>
                            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="m3 8 3.5 3.5L13 5" /></svg>
                          </DropdownMenu.ItemIndicator>
                        </span>
                        {headerText(c)}
                      </DropdownMenu.CheckboxItem>
                    ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          ) : null}
          {exportCsv ? (
            <button type="button" className={btn} onClick={() => downloadCsv(table, csvFilename)}>
              Export CSV
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="overflow-auto rounded-[var(--radius)] border border-border bg-card" style={stickyHeader ? { maxHeight } : undefined}>
        <table role="grid" className="w-full border-collapse text-sm">
          <thead className={cn(stickyHeader && "sticky top-0 z-10")}>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b border-border bg-muted">
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const dirSort = header.column.getIsSorted();
                  return (
                    <th
                      key={header.id}
                      scope="col"
                      aria-sort={canSort ? (dirSort === "asc" ? "ascending" : dirSort === "desc" ? "descending" : "none") : undefined}
                      className={cn(cell, "text-start font-medium text-muted-foreground", header.id === "__select" && "w-10")}
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        <button
                          type="button"
                          onClick={header.column.getToggleSortingHandler()}
                          className="-mx-1 inline-flex items-center gap-1.5 rounded px-1 transition-colors duration-(--duration-instant) hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          <SortIcon dir={dirSort} still={!!reducedMotion} />
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody onKeyDown={onBodyKeyDown}>
            {loading ? (
              Array.from({ length: skeletonRows }, (_, r) => (
                <tr key={`sk-${r}`} className="border-b border-border last:border-0">
                  {Array.from({ length: leafCount }, (_, c) => (
                    <td key={c} className={cell}>
                      <motion.div
                        className="h-4 rounded bg-muted"
                        style={{ width: `${55 + ((r * 3 + c * 5) % 4) * 12}%` }}
                        animate={pulse ? { opacity: [1, 0.4, 1] } : { opacity: 1 }}
                        transition={pulse ? { duration: duration.hero * 2, ease: ease.standard, repeat: Infinity } : { duration: 0 }}
                      />
                    </td>
                  ))}
                </tr>
              ))
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={leafCount} className="px-4 py-12 text-center text-muted-foreground">
                  {emptyState ?? "No results."}
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {rows.map((row, i) => (
                  <motion.tr
                    key={row.id}
                    ref={(el) => {
                      rowRefs.current[i] = el;
                    }}
                    tabIndex={i === activeRow ? 0 : -1}
                    aria-selected={rowSelection ? row.getIsSelected() : undefined}
                    onFocus={() => setActiveRow(i)}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: distance.reveal }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: duration.fast, ease: ease.exit } }}
                    transition={reducedMotion ? reduced : { ...spring.gentle, delay: Math.min(i, stagger.maxItems) * stagger.base }}
                    className="border-b border-border transition-colors duration-(--duration-instant) last:border-0 hover:bg-muted/50 aria-selected:bg-primary/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
                  >
                    {row.getVisibleCells().map((c) => (
                      <td key={c.id} className={cell}>
                        {flexRender(c.column.columnDef.cell, c.getContext())}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>

      {pagination ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
          <span className="tabular-nums">
            {from}–{to} of {total}
          </span>
          <label className="ms-auto flex items-center gap-2">
            Rows
            <select
              value={pager.pageSize}
              onChange={(e) => table.setPageSize(Number(e.target.value))}
              className="h-8 rounded-lg border border-input bg-background px-2 text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {Array.from(new Set([5, 10, 20, 50, pageSize])).sort((a, b) => a - b).map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" className={btn} onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>Previous</button>
            <button type="button" className={btn} onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>Next</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
