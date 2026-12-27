"use client";

import {
  createColumnHelper,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { useMemo } from "react";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Paginated } from "@/lib/validations/common";

import { Pagination } from "../navigation/pagination";

const features = tableFeatures({ rowSortingFeature });

export interface DataColumn<T> {
  id: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  /** Field the backend sorts by. Leave out when the column can't be sorted. */
  sortKey?: keyof T & string;
  align?: "right";
  /** Title of the card on small screens. It's shown without its header. */
  isTitle?: boolean;
  /** Row actions. They take the last position on small screens. */
  isAction?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  label: string;
  columns: readonly DataColumn<T>[];
  data: Paginated<T> | undefined;
  getRowId: (row: T) => string;
  sort: string;
  onSortChange: (sort: string) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  isRefreshing?: boolean;
  empty: React.ReactNode;
}

const NO_ROWS: never[] = [];

/**
 * Table for lists that the backend sorts and pages. Rows become cards when
 * the table is narrow, so nothing has to scroll sideways.
 */
export function DataTable<T extends object>({
  label,
  columns,
  data,
  getRowId,
  sort,
  onSortChange,
  onPageChange,
  onPageSizeChange,
  isRefreshing = false,
  empty,
}: DataTableProps<T>) {
  const definitions = useMemo(() => {
    const helper = createColumnHelper<typeof features, T>();

    return columns.map((column) =>
      helper.display({
        id: column.id,
        header: column.header,
        cell: ({ row }) => column.cell(row.original),
        enableSorting: Boolean(column.sortKey),
      }),
    ) as ColumnDef<typeof features, T, unknown>[];
  }, [columns]);

  const table = useTable({
    features,
    columns: definitions,
    data: data?.results ?? (NO_ROWS as T[]),
    getRowId: (row) => getRowId(row),
    manualSorting: true,
  });

  if (!data) return <TableSkeleton columns={columns.length} />;
  if (!data.count) return empty;

  const byId = new Map(columns.map((column) => [column.id, column]));
  const sorted = sort.replace(/^-/, "");
  const isDescending = sort.startsWith("-");

  return (
    <div aria-busy={isRefreshing} className={cn("@container transition-opacity", isRefreshing && "opacity-60")}>
      <table className="block w-full text-sm @4xl:table">
        <caption className="sr-only">{label}</caption>
        <thead className="hidden @4xl:table-header-group">
          {table.getHeaderGroups().map((group) => (
            <tr key={group.id} className="border-b">
              {group.headers.map((header) => {
                const column = byId.get(header.column.id);
                if (!column) return null;
                const { sortKey } = column;
                const isSorted = sortKey !== undefined && sortKey === sorted;

                return (
                  <th
                    key={header.id}
                    scope="col"
                    aria-sort={isSorted ? (isDescending ? "descending" : "ascending") : undefined}
                    className={cn(
                      "h-11 px-3 text-left text-[0.8125rem] font-semibold whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
                      column.align === "right" && "text-right",
                    )}
                  >
                    {sortKey ? (
                      <button
                        type="button"
                        onClick={() => onSortChange(isSorted && !isDescending ? `-${sortKey}` : sortKey)}
                        className="-mx-1.5 inline-flex h-8 items-center gap-1 rounded-md px-1.5 outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
                      >
                        {column.header}
                        <SortIcon active={isSorted} descending={isDescending} />
                      </button>
                    ) : column.isAction ? (
                      <span className="sr-only">{column.header}</span>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody className="block divide-y @4xl:table-row-group">
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              className="relative block space-y-2 px-4 py-4 @xl:grid @xl:grid-cols-2 @xl:gap-x-10 @xl:gap-y-2 @xl:space-y-0 @xl:px-5 transition-colors hover:bg-accent/40 @4xl:table-row @4xl:space-y-0"
            >
              {row.getAllCells().map((cell) => {
                const column = byId.get(cell.column.id);
                if (!column) return null;

                return (
                  <td
                    key={cell.id}
                    className={cn(
                      "flex items-center justify-between gap-4 @4xl:table-cell @4xl:px-3 @4xl:py-3 @4xl:align-middle @4xl:first:pl-5 @4xl:last:pr-5",
                      column.align === "right" && "@4xl:text-right @4xl:tabular-nums",
                      column.isTitle && "pr-12 @xl:col-span-2 @4xl:pr-3",
                      column.isAction && "absolute top-3 right-3 @4xl:static @4xl:text-right",
                      column.className,
                    )}
                  >
                    {column.isTitle || column.isAction ? null : (
                      <span className="shrink-0 text-[0.8125rem] text-muted-foreground @4xl:hidden">
                        {column.header}
                      </span>
                    )}
                    <table.FlexRender cell={cell} />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <Pagination
        page={data.page}
        pageSize={data.pageSize}
        count={data.count}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}

function SortIcon({ active, descending }: { active: boolean; descending: boolean }) {
  const Icon = active ? (descending ? ArrowDown : ArrowUp) : ChevronsUpDown;

  return <Icon aria-hidden className={cn("size-3.5", active ? "text-primary-ink" : "opacity-60")} />;
}

function TableSkeleton({ columns }: { columns: number }) {
  return (
    <div role="status" aria-label="Loading" className="divide-y border-t">
      {Array.from({ length: 6 }, (_, row) => (
        <div key={row} className="flex items-center gap-4 px-5 py-4">
          <Skeleton className="size-9 rounded-full" />
          {Array.from({ length: Math.min(columns - 1, 4) }, (_, i) => (
            <Skeleton key={i} className={cn("h-4 flex-1", i > 1 && "hidden md:block")} />
          ))}
        </div>
      ))}
    </div>
  );
}
