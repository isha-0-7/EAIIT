"use client";

import { Eye, ScrollText } from "lucide-react";
import { useMemo, useState } from "react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { UserCell } from "@/components/data-display/user-avatar";
import { DateRangeFilter } from "@/components/data-entry/date-range-picker";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { ACTION_GROUPS, ACTION_LABELS } from "@/features/audit/labels";
import { useSession } from "@/features/users/queries";
import { hasAnyRole, ROLE_LABELS } from "@/lib/auth/role-guards";
import { formatDateTime, toDay } from "@/lib/utils/format";
import { useListState } from "@/lib/utils/use-url-state";
import type { AuditEvent } from "@/lib/validations/activity";

import { useAuditEvents } from "../data/queries";
import { AuditDetails, OutcomeBadge } from "./audit-details";
import { ExportMenu } from "./export-menu";

const OUTCOMES = [
  { value: "success", label: "Successful" },
  { value: "denied", label: "Denied" },
  { value: "failed", label: "Failed" },
];

function getColumns(isPlatform: boolean, onOpen: (event: AuditEvent) => void): DataColumn<AuditEvent>[] {
  const columns: DataColumn<AuditEvent>[] = [
    {
      id: "actor",
      header: "Person",
      sortKey: "actorName",
      isTitle: true,
      cell: (event) => <UserCell name={event.actorName} detail={ROLE_LABELS[event.actorRole]} />,
    },
    { id: "action", header: "Action", sortKey: "action", cell: (event) => ACTION_LABELS[event.action] },
    {
      id: "target",
      header: "Subject",
      sortKey: "target",
      cell: (event) => <span className="min-w-0 text-right break-words @4xl:text-left">{event.target}</span>,
    },
  ];
  if (isPlatform) {
    columns.push({ id: "org", header: "Organization", sortKey: "orgName", cell: (event) => event.orgName ?? "Platform" });
  }
  columns.push(
    { id: "outcome", header: "Outcome", sortKey: "outcome", cell: (event) => <OutcomeBadge outcome={event.outcome} /> },
    { id: "at", header: "When", sortKey: "at", className: "whitespace-nowrap", cell: (event) => formatDateTime(event.at) },
    {
      id: "open",
      header: "Details",
      isAction: true,
      cell: (event) => (
        <Button
          variant="ghost"
          size="icon"
          aria-label={`View details: ${ACTION_LABELS[event.action]}, ${event.target}`}
          onClick={() => onOpen(event)}
        >
          <Eye />
        </Button>
      ),
    },
  );

  return columns;
}

export function AuditView() {
  const [selected, setSelected] = useState<AuditEvent | null>(null);
  const [today] = useState(() => toDay(new Date()));
  const { data: session } = useSession();
  const isPlatform = hasAnyRole(session ?? null, ["platform_admin"]);
  const list = useListState({ filters: ["action", "outcome", "from", "to"], defaultSort: "-at" });
  const query = useAuditEvents(list.params);
  const columns = useMemo(() => getColumns(isPlatform, setSelected), [isPlatform]);

  return (
    <>
      <PageHeader
        title="Audit log"
        description="Key actions and denied access. Entries can't be changed."
      />
      <FilterBar action={<ExportMenu params={list.params} hasOrganization={isPlatform} />}>
        <SearchFilter label="Search people and subjects" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Action" allLabel="All actions" options={ACTION_GROUPS} value={list.value("action")} onChange={(value) => list.setFilter("action", value)} />
        <SelectFilter label="Outcome" allLabel="All outcomes" options={OUTCOMES} value={list.value("outcome")} onChange={(value) => list.setFilter("outcome", value)} />
        <DateRangeFilter label="Dates" value={{ from: list.value("from"), to: list.value("to") }} max={today} onChange={({ from, to }) => list.setFilters({ from, to })} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="Audit log"
            columns={columns}
            data={query.data}
            getRowId={(event) => event.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={
              <EmptyState
                icon={ScrollText}
                title="No records match"
                description="Change the dates or clear the filters."
                action={<Button variant="outline" onClick={list.clear}>Clear filters</Button>}
              />
            }
          />
        )}
      </Panel>
      <AuditDetails event={selected} onClose={() => setSelected(null)} />
    </>
  );
}
