"use client";

import { Mail } from "lucide-react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { IS_DEMO } from "@/lib/constants/demo";
import { formatDateTime } from "@/lib/utils/format";
import { useListState } from "@/lib/utils/use-url-state";
import type { EmailLog } from "@/lib/validations/activity";

import { useEmails } from "../queries";

const TYPES = [
  { value: "invite", label: "Invitation" },
  { value: "assignment", label: "Assignment" },
  { value: "completion", label: "Completion" },
];

const COLUMNS: DataColumn<EmailLog>[] = [
  {
    id: "subject",
    header: "Email",
    sortKey: "subject",
    isTitle: true,
    cell: (email) => (
      <span className="block min-w-0">
        <span className="block font-medium">{email.subject}</span>
        <span className="block text-xs break-words text-muted-foreground">{email.body}</span>
      </span>
    ),
  },
  { id: "to", header: "To", sortKey: "to", cell: (email) => <span className="min-w-0 break-all">{email.to}</span> },
  {
    id: "type",
    header: "Type",
    sortKey: "type",
    cell: (email) => <StatusBadge>{TYPES.find((type) => type.value === email.type)?.label}</StatusBadge>,
  },
  { id: "at", header: "Logged", sortKey: "at", className: "whitespace-nowrap", cell: (email) => formatDateTime(email.at) },
];

export function EmailLogTable() {
  const list = useListState({ filters: ["type"], defaultSort: "-at" });
  const query = useEmails(list.params);

  return (
    <section aria-labelledby="email-log" className="space-y-4">
      <div className="space-y-1">
        <h2 id="email-log" className="text-base leading-snug font-semibold">Email log</h2>
        <p className="text-sm text-muted-foreground">
          {IS_DEMO ? "What the system would send. This demo doesn't send any email." : "Emails sent to your users."}
        </p>
      </div>
      <FilterBar>
        <SearchFilter label="Search emails" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Email type" allLabel="All types" options={TYPES} value={list.value("type")} onChange={(value) => list.setFilter("type", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="Email log"
            columns={COLUMNS}
            data={query.data}
            getRowId={(email) => email.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={<EmptyState icon={Mail} title={list.isFiltered ? "No emails match" : "No emails yet"} description="Invitations, assignments and completions are logged here." />}
          />
        )}
      </Panel>
    </section>
  );
}
