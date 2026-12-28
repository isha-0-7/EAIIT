"use client";

import { PenLine, UserRoundCheck, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { UserCell } from "@/components/data-display/user-avatar";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { formatHours, formatRelative } from "@/lib/utils/format";
import type { TeamAuthor, TeamReport, TeamReviewer } from "@/lib/validations/team";

import { useTeam } from "../data/queries";

const activity = ({ status, lastActiveAt }: Pick<TeamAuthor, "status" | "lastActiveAt">) =>
  status === "deactivated" ? "Deactivated" : lastActiveAt ? `Active ${formatRelative(lastActiveAt)}` : "Hasn't joined yet";

const AUTHORS: DataColumn<TeamAuthor>[] = [
  { id: "name", header: "Author", sortKey: "name", isTitle: true, cell: (row) => <UserCell name={row.name} detail={activity(row)} /> },
  { id: "reviewer", header: "Reviewer", sortKey: "reviewerName", cell: (row) => row.reviewerName ?? "No reviewer" },
  { id: "drafts", header: "Drafts", sortKey: "drafts", align: "right", cell: (row) => row.drafts },
  { id: "review", header: "In review", sortKey: "inReview", align: "right", cell: (row) => row.inReview },
  { id: "changes", header: "Changes requested", sortKey: "changesRequested", align: "right", cell: (row) => row.changesRequested },
  { id: "published", header: "Published", sortKey: "published", align: "right", cell: (row) => row.published },
];

const REVIEWERS: DataColumn<TeamReviewer>[] = [
  { id: "name", header: "Reviewer", sortKey: "name", isTitle: true, cell: (row) => <UserCell name={row.name} detail={activity(row)} /> },
  { id: "authors", header: "Authors", sortKey: "authors", align: "right", cell: (row) => row.authors },
  { id: "waiting", header: "Waiting", sortKey: "waiting", align: "right", cell: (row) => row.waiting },
  { id: "oldest", header: "Oldest wait", sortKey: "oldestSubmittedAt", cell: (row) => (row.oldestSubmittedAt ? `Submitted ${formatRelative(row.oldestSubmittedAt)}` : "None") },
  { id: "approved", header: "Approved", sortKey: "approved", align: "right", cell: (row) => row.approved },
  { id: "sentBack", header: "Sent back", sortKey: "sentBack", align: "right", cell: (row) => row.sentBack },
  { id: "average", header: "Average time", sortKey: "averageHours", align: "right", cell: (row) => (row.averageHours === null ? "None yet" : formatHours(row.averageHours)) },
];

export const AuthorTable = () => <TeamTable label="Authors" icon={PenLine} columns={AUTHORS} select={(team) => team.authors} />;
export const ReviewerTable = () => <TeamTable label="Reviewers" icon={UserRoundCheck} columns={REVIEWERS} select={(team) => team.reviewers} />;

interface TeamTableProps<T> {
  label: string;
  icon: LucideIcon;
  columns: readonly DataColumn<T>[];
  select: (team: TeamReport) => readonly T[];
}

/** The team arrives whole, so this sorts and pages it here. */
function TeamTable<T extends { id: string; name: string }>({ label, icon, columns, select }: TeamTableProps<T>) {
  const query = useTeam();
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const direction = sort.startsWith("-") ? -1 : 1;
  const key = columns.find(({ sortKey }) => sortKey === sort.replace(/^-/, ""))?.sortKey;
  const rows = query.data ? [...select(query.data)].sort((a, b) => (key ? compare(a[key], b[key]) : 0) * direction) : [];
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / pageSize)));

  return (
    <Panel flush className="[&>div]:pt-0">
      {query.isError ? (
        <ErrorState error={query.error} onRetry={() => void query.refetch()} />
      ) : (
        <DataTable
          label={label}
          columns={columns}
          data={query.data && { results: rows.slice((current - 1) * pageSize, current * pageSize), count: rows.length, page: current, pageSize }}
          getRowId={(row) => row.id}
          sort={sort}
          onSortChange={setSort}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
          empty={<EmptyState icon={icon} title={`No ${label.toLowerCase()} in your team yet`} description="An administrator adds them under People." />}
        />
      )}
    </Panel>
  );
}

/** Empty values come first. */
function compare(a: unknown, b: unknown): number {
  if (typeof a === "number" && typeof b === "number") return a - b;

  return String(a ?? "").localeCompare(String(b ?? ""));
}
