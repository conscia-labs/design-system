"use client";

import * as React from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
  type CellContext,
  type ColumnDef,
  type PaginationState,
  type Row,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";

import { Checkbox } from "../primitives/checkbox";
import { Skeleton } from "../primitives/skeleton";
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "../primitives/table";
import { cn } from "../primitives/utils";
import { PaginationControls } from "./pagination";

type DataTableColumn<TData> = {
  id: string;
  header: React.ReactNode;
  cell: (item: TData) => React.ReactNode;
  accessor?: (item: TData) => string | number | null | undefined;
  sortable?: boolean;
  /** Leaves the column out without removing it from the definition. */
  hidden?: boolean;
  className?: string;
};

/** Passed to `mobileRow` so a card can show and change its row's selection. */
type DataTableRowContext = {
  selected: boolean;
  toggleSelected: (selected?: boolean) => void;
};

type DataTableProps<TData> = {
  data: TData[];
  columns: DataTableColumn<TData>[];
  getRowId: (item: TData) => string;
  getRowLabel?: (item: TData) => string;
  onRowClick?: (item: TData) => void;
  isRowClickable?: (item: TData) => boolean;
  rowActions?: (item: TData) => React.ReactNode;
  /** Omit to let the table keep the selection; `onSelectionChange` or `selectable` turns selection on. */
  selectedIds?: Set<string>;
  onSelectionChange?: (selectedIds: Set<string>) => void;
  selectable?: boolean;
  sorting?: SortingState;
  onSortingChange?: (sorting: SortingState) => void;
  manualSorting?: boolean;
  pagination?: PaginationState;
  onPaginationChange?: (pagination: PaginationState) => void;
  /** Paginates without controlled state: the table keeps the page itself. */
  defaultPagination?: PaginationState;
  manualPagination?: boolean;
  pageCount?: number;
  rowCount?: number;
  pageSizeOptions?: number[];
  totalLabel?: React.ReactNode;
  mobileRow?: (item: TData, context: DataTableRowContext) => React.ReactNode;
  /** Shows placeholder rows under the header while data loads. */
  loading?: boolean;
  loadingRows?: number;
  /** Shown in the table body in place of rows, for example an `ErrorState`. */
  error?: React.ReactNode;
  /** Names the table for assistive technology. Hidden unless `showCaption` is set. */
  caption?: React.ReactNode;
  /** Shows `caption` as visible text above the table. */
  showCaption?: boolean;
  empty?: React.ReactNode;
  className?: string;
};

type ColumnMeta<TData> = {
  className?: string;
  label?: string;
  renderCell?: (row: Row<TData>) => React.ReactNode;
};

/**
 * Every body cell renders through this one component. TanStack mounts a cell
 * function as a component, so an inline function would be a new component type
 * whenever the caller passes new columns or row actions, and React would remount
 * the cell and lose its state (an open dialog, focus).
 */
function DataTableCellContent<TData>({ row, column }: CellContext<TData, unknown>) {
  const meta = column.columnDef.meta as ColumnMeta<TData> | undefined;
  return <>{meta?.renderCell?.(row)}</>;
}

/** Links, buttons and form controls inside a cell, and portalled menus or dialogs opened from it, handle their own clicks. */
const cellControlSelector =
  "a[href], button, input, select, textarea, label, [role='button'], [role='checkbox'], [role='switch'], [role='menuitem'], [role='option']";

function clickBelongsToControl(event: React.MouseEvent<HTMLElement>) {
  const row = event.currentTarget;
  const target = event.target as Element;
  if (!row.contains(target)) return true;
  const control = target.closest(cellControlSelector);
  return control !== null && control !== row && row.contains(control);
}

function DataTable<TData>({
  data,
  columns,
  getRowId,
  getRowLabel,
  onRowClick,
  isRowClickable,
  rowActions,
  selectedIds,
  onSelectionChange,
  selectable = Boolean(onSelectionChange),
  sorting,
  onSortingChange,
  manualSorting = false,
  pagination: controlledPagination,
  onPaginationChange,
  defaultPagination,
  manualPagination = false,
  pageCount,
  rowCount,
  pageSizeOptions,
  totalLabel,
  mobileRow,
  loading = false,
  loadingRows = 5,
  error,
  caption,
  showCaption = false,
  empty,
  className,
}: DataTableProps<TData>) {
  // Selection and pagination work without controlled props; the table then keeps the state itself.
  const [internalSelectedIds, setInternalSelectedIds] = React.useState<Set<string>>(() => new Set());
  const resolvedSelectedIds = selectedIds ?? internalSelectedIds;
  const [internalPagination, setInternalPagination] = React.useState(defaultPagination);
  const pagination = controlledPagination ?? internalPagination;

  const rowSelection = React.useMemo<RowSelectionState>(() => {
    const selection: RowSelectionState = {};
    resolvedSelectedIds.forEach((id) => { selection[id] = true; });
    return selection;
  }, [resolvedSelectedIds]);

  const tableColumns = React.useMemo<ColumnDef<TData>[]>(() => {
    const result: ColumnDef<TData>[] = [];
    if (selectable) {
      result.push({
        id: "select",
        enableSorting: false,
        header: ({ table }) => (
          <Checkbox
            aria-label="Select all rows on this page"
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}
            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(Boolean(checked))}
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            aria-label={`Select ${getRowLabel?.(row.original) ?? row.id}`}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
            onClick={(event) => event.stopPropagation()}
          />
        ),
        meta: { className: "w-10" },
      });
    }
    result.push(...columns.filter((column) => !column.hidden).map((column): ColumnDef<TData> => ({
      id: column.id,
      ...(column.accessor ? { accessorFn: column.accessor } : {}),
      enableSorting: column.sortable ?? false,
      header: () => column.header,
      cell: DataTableCellContent,
      meta: {
        className: column.className,
        label: typeof column.header === "string" ? column.header : column.id,
        renderCell: (row) => column.cell(row.original),
      } satisfies ColumnMeta<TData>,
    })));
    if (rowActions) {
      result.push({
        id: "actions",
        enableSorting: false,
        header: "Actions",
        cell: DataTableCellContent,
        meta: {
          className: "w-12 text-right",
          renderCell: (row) => (
            <div
              onClick={(event) => event.stopPropagation()}
              onKeyDown={(event) => event.stopPropagation()}
            >
              {rowActions(row.original)}
            </div>
          ),
        } satisfies ColumnMeta<TData>,
      });
    }
    return result;
  }, [columns, getRowLabel, selectable, rowActions]);

  // Sorting works without a controlled `sorting` prop; the table then keeps the state itself.
  const [internalSorting, setInternalSorting] = React.useState<SortingState>([]);
  const resolvedSorting = sorting ?? internalSorting;

  // TanStack Table intentionally returns a mutable table instance; React Compiler skips this hook.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns: tableColumns,
    getRowId: (row) => getRowId(row),
    state: { rowSelection, sorting: resolvedSorting, ...(pagination ? { pagination } : {}) },
    enableRowSelection: selectable,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(rowSelection) : updater;
      const nextIds = new Set(Object.keys(next).filter((id) => next[id]));
      if (!selectedIds) setInternalSelectedIds(nextIds);
      onSelectionChange?.(nextIds);
    },
    onSortingChange: (updater) => {
      const next = typeof updater === "function" ? updater(resolvedSorting) : updater;
      if (!sorting) setInternalSorting(next);
      onSortingChange?.(next);
    },
    onPaginationChange: (updater) => {
      if (!pagination) return;
      const next = typeof updater === "function" ? updater(pagination) : updater;
      if (!controlledPagination) setInternalPagination(next);
      onPaginationChange?.(next);
    },
    manualSorting,
    manualPagination,
    pageCount,
    rowCount,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: manualSorting ? undefined : getSortedRowModel(),
    getPaginationRowModel: pagination && !manualPagination ? getPaginationRowModel() : undefined,
  });

  if (!data.length && empty && !loading && !error) return <>{empty}</>;

  const visibleRows = loading || error ? [] : table.getRowModel().rows;
  const showPagination = Boolean(pagination && (onPaginationChange || !controlledPagination));
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <div data-slot="data-table" className={cn("bg-canvas in-data-[slot=card]:bg-transparent in-data-[slot=inventory-surface]:bg-transparent", className)}>
      <div className={mobileRow ? "hidden md:block" : undefined}>
        <Table>
          {caption ? <TableCaption visible={showCaption}>{caption}</TableCaption> : null}
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  const meta = header.column.columnDef.meta as { className?: string; label?: string } | undefined;
                  const canSort = header.column.getCanSort();
                  const sorted = header.column.getIsSorted();
                  return (
                    <TableHead
                      key={header.id}
                      className={meta?.className}
                      aria-sort={
                        canSort
                          ? sorted === "asc"
                            ? "ascending"
                            : sorted === "desc"
                              ? "descending"
                              : "none"
                          : undefined
                      }
                    >
                      {header.isPlaceholder ? null : canSort ? (
                        // A plain button, not `Button`: every header cell keeps the
                        // table-head type, so sortable and plain headers match.
                        <button
                          type="button"
                          data-slot="data-table-sort"
                          className="ds-type-table-head -ml-2 inline-flex h-[var(--ds-control-height-sm)] items-center gap-1.5 whitespace-nowrap rounded-md px-2 uppercase text-text-supporting outline-none transition-[color,background-color] duration-[var(--ds-duration-fast)] hover:bg-surface-muted hover:text-text-primary focus-visible:ring-[3px] focus-visible:ring-focus-ring [&_svg]:shrink-0"
                          onClick={header.column.getToggleSortingHandler()}
                          aria-label={`Sort by ${meta?.label ?? header.column.id}`}
                        >
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {sorted === "asc" ? <ArrowUp className="size-3.5" /> : sorted === "desc" ? <ArrowDown className="size-3.5" /> : <ChevronsUpDown className="size-3.5 opacity-60" />}
                        </button>
                      ) : flexRender(header.column.columnDef.header, header.getContext())}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody aria-busy={loading || undefined}>
            {loading
              ? Array.from({ length: loadingRows }, (_, rowIndex) => (
                  <TableRow key={rowIndex} data-slot="data-table-loading-row">
                    {Array.from({ length: columnCount }, (_, cellIndex) => (
                      <TableCell key={cellIndex}><Skeleton className="h-3 w-full max-w-32" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : error
                ? <TableRow><TableCell colSpan={columnCount} className="whitespace-normal">{error}</TableCell></TableRow>
                : null}
            {visibleRows.map((row) => {
              const rowClickable = Boolean(
                onRowClick && (isRowClickable?.(row.original) ?? true),
              );
              return (
                <TableRow
                  key={row.id}
                  data-selected={row.getIsSelected() ? "true" : undefined}
                  aria-selected={row.getIsSelected() ? "true" : undefined}
                  interactive={rowClickable}
                  tabIndex={rowClickable ? 0 : undefined}
                  aria-label={rowClickable ? getRowLabel?.(row.original) ?? row.id : undefined}
                  className={cn(rowClickable && "outline-none focus-visible:ring-[3px] focus-visible:ring-focus-ring")}
                  onClick={(event) => {
                    if (!rowClickable || clickBelongsToControl(event)) return;
                    onRowClick?.(row.original);
                  }}
                  onKeyDown={(event) => {
                    // Keys pressed on a checkbox, link or menu inside the row belong to that control.
                    if (event.target !== event.currentTarget) return;
                    if (!rowClickable || (event.key !== "Enter" && event.key !== " ")) return;
                    event.preventDefault();
                    onRowClick?.(row.original);
                  }}
                >
                  {row.getVisibleCells().map((cell) => {
                    const meta = cell.column.columnDef.meta as { className?: string } | undefined;
                    return <TableCell key={cell.id} className={meta?.className}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>;
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
      {mobileRow ? (
        <div className="divide-y divide-border-subtle md:hidden" role="list">
          {loading ? <div role="listitem" aria-busy="true" className="grid gap-2 p-4"><Skeleton className="h-3 w-40" /><Skeleton className="h-3 w-24" /></div> : error ? <div role="listitem">{error}</div> : null}
          {visibleRows.map((row) => (
            <div key={row.id} role="listitem">
              {mobileRow(row.original, { selected: row.getIsSelected(), toggleSelected: (selected) => row.toggleSelected(selected) })}
            </div>
          ))}
        </div>
      ) : null}
      {showPagination ? (
        <PaginationControls
          currentPage={pagination!.pageIndex + 1}
          pageCount={Math.max(1, table.getPageCount())}
          pageSize={pagination!.pageSize}
          pageSizeOptions={pageSizeOptions}
          totalLabel={totalLabel}
          onPageChange={(nextPage) => table.setPageIndex(nextPage - 1)}
          onPageSizeChange={(nextSize) => table.setPageSize(nextSize)}
          className="border-border-default bg-surface-table-header"
        />
      ) : null}
    </div>
  );
}

export { DataTable };
export type { DataTableColumn, DataTableProps, DataTableRowContext, PaginationState, SortingState };
