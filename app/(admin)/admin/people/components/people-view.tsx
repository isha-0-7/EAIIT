"use client";

import { UserPlus, Users } from "lucide-react";
import { useMemo, useState } from "react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { UserCell } from "@/components/data-display/user-avatar";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { StatusBadge, type Tone } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { usePeople, useSession } from "@/features/users/queries";
import type { Person } from "@/features/users/types";
import { ROLE_LABELS, ROLES } from "@/lib/auth/role-guards";
import { formatRelative } from "@/lib/utils/format";
import { useListState } from "@/lib/utils/use-url-state";

import { EditUserDrawer } from "./edit-user-drawer";
import { InviteDrawer } from "./invite-drawer";
import { JoinRequests } from "./join-requests";
import { UserActions } from "./user-actions";

const STATUS: Record<Person["status"], { label: string; tone: Tone }> = {
  active: { label: "Active", tone: "success" },
  invited: { label: "Invited", tone: "warning" },
  deactivated: { label: "Deactivated", tone: "neutral" },
};

const STATUS_OPTIONS = Object.entries(STATUS).map(([value, { label }]) => ({ value, label }));
const ROLE_OPTIONS = ROLES.filter((role) => role !== "platform_admin").map((role) => ({
  value: role,
  label: ROLE_LABELS[role],
}));

function lastActive({ lastActiveAt, invitedAt }: Person): string {
  if (lastActiveAt) return formatRelative(lastActiveAt);

  return invitedAt ? `Invited ${formatRelative(invitedAt)}` : "Never";
}

/** Authors have a reviewer, whose manager is theirs too. */
function ReportsTo({ person }: { person: Person }) {
  const { role, reviewerName, managerName } = person;
  if (role === "tenant_admin" || role === "manager") return <span className="text-muted-foreground">Nobody</span>;
  if (role !== "author") return managerName ?? "No manager";

  return (
    <span className="block">
      <span className="block">{reviewerName ?? "No reviewer"}</span>
      {managerName ? <span className="block text-xs text-muted-foreground">Manager: {managerName}</span> : null}
    </span>
  );
}

function getColumns(ownId: string, onEdit: (person: Person) => void): DataColumn<Person>[] {
  return [
    { id: "name", header: "Person", sortKey: "name", isTitle: true, cell: (person) => <UserCell name={person.name} src={person.avatarUrl} detail={person.email} /> },
    { id: "role", header: "Role", sortKey: "role", cell: (person) => ROLE_LABELS[person.role] },
    {
      id: "status",
      header: "Status",
      sortKey: "status",
      cell: (person) => <StatusBadge tone={STATUS[person.status].tone}>{STATUS[person.status].label}</StatusBadge>,
    },
    { id: "manager", header: "Reports to", sortKey: "managerName", cell: (person) => <ReportsTo person={person} /> },
    { id: "active", header: "Last active", sortKey: "lastActiveAt", cell: lastActive },
    {
      id: "actions",
      header: "Actions",
      isAction: true,
      cell: (person) => <UserActions person={person} isSelf={person.id === ownId} onEdit={() => onEdit(person)} />,
    },
  ];
}

export function PeopleView() {
  const [isInviting, setIsInviting] = useState(false);
  const [editing, setEditing] = useState<Person | null>(null);
  const { data: session } = useSession();
  const list = useListState({ filters: ["role", "status"], defaultSort: "name" });
  const query = usePeople(list.params);
  const ownId = session?.userId ?? "";
  const columns = useMemo(() => getColumns(ownId, setEditing), [ownId]);

  return (
    <>
      <PageHeader title="People" description="Invite people, and decide what each of them can do." />
      <JoinRequests roles={ROLE_OPTIONS} />
      <FilterBar
        action={
          <Button onClick={() => setIsInviting(true)}>
            <UserPlus /> Invite person
          </Button>
        }
      >
        <SearchFilter label="Search by name or email" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Role" allLabel="All roles" options={ROLE_OPTIONS} value={list.value("role")} onChange={(value) => list.setFilter("role", value)} />
        <SelectFilter label="Status" allLabel="All statuses" options={STATUS_OPTIONS} value={list.value("status")} onChange={(value) => list.setFilter("status", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="People"
            columns={columns}
            data={query.data}
            getRowId={(person) => person.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={
              <EmptyState
                icon={Users}
                title="Nobody matches"
                description="Change or clear the filters."
                action={<Button variant="outline" onClick={list.clear}>Clear filters</Button>}
              />
            }
          />
        )}
      </Panel>
      <InviteDrawer open={isInviting} onOpenChange={setIsInviting} roles={ROLE_OPTIONS} />
      <EditUserDrawer person={editing} onClose={() => setEditing(null)} roles={ROLE_OPTIONS} />
    </>
  );
}
