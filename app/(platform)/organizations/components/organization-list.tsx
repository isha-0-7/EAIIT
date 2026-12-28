"use client";

import { Building2, Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { Meter } from "@/components/data-display/meter";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { OrganizationStatus } from "@/features/organizations/components/organization-status";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils/format";
import { useListState } from "@/lib/utils/use-url-state";

import type { OrganizationRow } from "../data/api";
import { useOrganizations } from "../data/queries";
import { OrganizationForm } from "./organization-form";

const COLUMNS: DataColumn<OrganizationRow>[] = [
  {
    id: "name",
    header: "Organization",
    sortKey: "name",
    isTitle: true,
    cell: (org) => (
      <Link
        href={`/organizations?org=${org.id}`}
        className="block rounded outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="block font-semibold">{org.name}</span>
        <span className="block text-xs text-muted-foreground">{org.industry}</span>
      </Link>
    ),
  },
  { id: "status", header: "Status", sortKey: "status", cell: (org) => <OrganizationStatus status={org.status} /> },
  { id: "users", header: "Users", sortKey: "userCount", align: "right", cell: (org) => formatNumber(org.userCount) },
  { id: "learners", header: "Learners", sortKey: "learnerCount", align: "right", cell: (org) => formatNumber(org.learnerCount) },
  {
    id: "ai",
    header: "AI cost this month",
    sortKey: "monthlyCost",
    cell: (org) => (
      <span className="block w-44 max-w-full space-y-1.5">
        <span className="block text-right tabular-nums @4xl:text-left">
          {formatMoney(org.usage.cost)} <span className="text-muted-foreground">of {formatMoney(org.aiCostCap)}</span>
        </span>
        <Meter value={org.usage.cost} max={org.aiCostCap} warnAt={org.usage.warnAtPercent} label={`AI cost for ${org.name}`} className="h-1.5" />
      </span>
    ),
  },
  { id: "created", header: "Created", sortKey: "createdAt", cell: (org) => formatDate(org.createdAt) },
];

const STATUSES = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
];

export function OrganizationList() {
  const [isCreating, setIsCreating] = useState(false);
  const list = useListState({ filters: ["status"], defaultSort: "name" });
  const query = useOrganizations(list.params);
  const create = (
    <Button onClick={() => setIsCreating(true)}>
      <Plus /> Create organization
    </Button>
  );

  return (
    <>
      <PageHeader title="Organizations" description="Every customer has its own users, courses and data." />
      <FilterBar action={create}>
        <SearchFilter label="Search organizations" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Status" allLabel="All statuses" options={STATUSES} value={list.value("status")} onChange={(value) => list.setFilter("status", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="Organizations"
            columns={COLUMNS}
            data={query.data}
            getRowId={(org) => org.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={
              <EmptyState
                icon={Building2}
                title={list.isFiltered ? "No organizations match" : "No organizations yet"}
                description={list.isFiltered ? "Change or clear the filters." : "Create your first customer to get started."}
                action={list.isFiltered ? <Button variant="outline" onClick={list.clear}>Clear filters</Button> : create}
              />
            }
          />
        )}
      </Panel>
      <OrganizationForm open={isCreating} onOpenChange={setIsCreating} organization={null} />
    </>
  );
}
