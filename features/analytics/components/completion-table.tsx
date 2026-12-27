"use client";

import { useState } from "react";

import { CompletionBar } from "@/components/data-display/completion-bar";
import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { FilterBar, SearchFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { percent } from "@/lib/utils/format";
import type { CompletionTotals } from "@/lib/validations/reporting";
import { SearchX } from "lucide-react";

interface Row extends CompletionTotals {
  id: string;
  label: string;
  detail?: string;
}

interface CompletionTableProps {
  label: string;
  subject: string;
  rows: readonly Row[];
}

/** The report arrives whole, so this table sorts and pages it here. */
export function CompletionTable({ label, subject, rows }: CompletionTableProps) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("rate");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const field = sort.replace(/^-/, "");
  const direction = sort.startsWith("-") ? -1 : 1;
  const matches = rows
    .map((row) => ({ ...row, rate: percent(row.completed, row.assigned) }))
    .filter((row) => row.label.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => {
      const order = field === "label" ? a.label.localeCompare(b.label) : field === "overdue" ? a.overdue - b.overdue : field === "assigned" ? a.assigned - b.assigned : a.rate - b.rate;
      return order * direction;
    });
  const lastPage = Math.max(1, Math.ceil(matches.length / pageSize));
  const current = Math.min(page, lastPage);

  const columns: DataColumn<Row & { rate: number }>[] = [
    {
      id: "label",
      header: subject,
      sortKey: "label",
      isTitle: true,
      cell: (row) => (
        <span className="block">
          <span className="block font-semibold">{row.label}</span>
          {row.detail ? <span className="block text-xs text-muted-foreground">{row.detail}</span> : null}
        </span>
      ),
    },
    { id: "assigned", header: "Assigned", sortKey: "assigned", align: "right", cell: (row) => row.assigned },
    {
      id: "rate",
      header: "Completed",
      sortKey: "rate",
      cell: (row) => (
        <span className="flex w-52 max-w-full items-center gap-3">
          <CompletionBar counts={row} />
          <span className="w-10 shrink-0 text-right font-semibold tabular-nums">{row.rate}%</span>
        </span>
      ),
    },
    {
      id: "overdue",
      header: "Overdue",
      sortKey: "overdue",
      cell: (row) => (row.overdue ? <StatusBadge tone="critical">{row.overdue} overdue</StatusBadge> : <span className="text-muted-foreground">None</span>),
    },
  ];

  return (
    <div className="space-y-4">
      <FilterBar>
        <SearchFilter label={`Search ${subject.toLowerCase()}s`} value={search} onChange={setSearch} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        <DataTable
          label={label}
          columns={columns}
          data={{ results: matches.slice((current - 1) * pageSize, current * pageSize), count: matches.length, page: current, pageSize }}
          getRowId={(row) => row.id}
          sort={sort}
          onSortChange={(value) => {
            setSort(value);
            setPage(1);
          }}
          onPageChange={setPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setPage(1);
          }}
          empty={<EmptyState icon={SearchX} title={`No ${subject.toLowerCase()} matches`} className="py-8" />}
        />
      </Panel>
    </div>
  );
}
