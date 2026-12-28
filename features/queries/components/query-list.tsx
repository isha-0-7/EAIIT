"use client";

import { MessageCircleQuestionMark, MessagesSquare } from "lucide-react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { UserCell } from "@/components/data-display/user-avatar";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";
import { formatRelative, plural } from "@/lib/utils/format";
import { useListState, useUrlState } from "@/lib/utils/use-url-state";
import { OTHER_COURSE, type CourseQuery } from "@/lib/validations/query";

import { useQueries, useQueryStats } from "../queries";
import { QueryDrawer } from "./query-drawer";
import { QUERY_STATUS_OPTIONS, QueryStatusBadge } from "./query-status";

const withCount = (title: string, open: number) => (open ? `${title} (${open} waiting)` : title);

function getColumns(isManager: boolean, onOpen: (id: string) => void): DataColumn<CourseQuery>[] {
  const learner: DataColumn<CourseQuery> = { id: "learner", header: "Learner", sortKey: "learnerName", cell: (row) => <UserCell name={row.learnerName} /> };

  return [
    {
      id: "subject",
      header: "Query",
      sortKey: "subject",
      isTitle: true,
      cell: (row) => (
        <span className="block min-w-0">
          <span className="block font-medium">{row.subject}</span>
          <span className="block text-xs text-muted-foreground">{plural(row.messageCount, "message")}{row.lessonTitle ? `, about ${row.lessonTitle}` : ""}</span>
        </span>
      ),
    },
    ...(isManager ? [learner] : []),
    { id: "course", header: "Course", sortKey: "courseTitle", cell: (row) => <span className="text-right @4xl:text-left">{row.courseTitle ?? `Others: ${row.topic ?? ""}`}</span> },
    { id: "status", header: "Status", sortKey: "status", cell: (row) => <QueryStatusBadge status={row.status} /> },
    { id: "updated", header: "Last message", sortKey: "updatedAt", className: "whitespace-nowrap", cell: (row) => formatRelative(row.updatedAt) },
    {
      id: "open",
      header: "Actions",
      isAction: true,
      align: "right",
      cell: (row) => (
        <Button variant="outline" size="sm" aria-label={`Open “${row.subject}”`} onClick={() => onOpen(row.id)}>
          <MessagesSquare /> {isManager && row.status === "open" ? "Reply" : "Open"}
        </Button>
      ),
    },
  ];
}

interface QueryListProps {
  isManager?: boolean;
  /** The button that starts a new query. */
  action?: React.ReactNode;
}

/** Queries with filters. The backend decides whose queries the reader sees. */
export function QueryList({ isManager = false, action }: QueryListProps) {
  const { get, set } = useUrlState();
  const list = useListState({ filters: ["status", "courseId"], defaultSort: "-updatedAt" });
  const query = useQueries(list.params);
  const { data: stats } = useQueryStats();
  const courses = (stats?.courses ?? []).map(({ id, title, open }) => ({ value: id, label: withCount(title, open) }));
  if (stats?.other.total) courses.push({ value: OTHER_COURSE, label: withCount("Others", stats.other.open) });

  return (
    <>
      <FilterBar action={action}>
        <SearchFilter label="Search queries" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Course" allLabel="All courses" options={courses} value={list.value("courseId")} onChange={(value) => list.setFilter("courseId", value)} />
        <SelectFilter label="Status" allLabel="All statuses" options={QUERY_STATUS_OPTIONS} value={list.value("status")} onChange={(value) => list.setFilter("status", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="Queries"
            columns={getColumns(isManager, (id) => set({ query: id }))}
            data={query.data}
            getRowId={(row) => row.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={
              <EmptyState
                icon={MessageCircleQuestionMark}
                title={list.isFiltered ? "No queries match" : "No queries yet"}
                description={list.isFiltered ? "Change or clear the filters." : isManager ? "Questions from your team show up here." : "Ask your manager when something isn't clear."}
                action={list.isFiltered ? <Button variant="outline" onClick={list.clear}>Clear filters</Button> : action}
              />
            }
          />
        )}
      </Panel>
      <QueryDrawer id={get("query")} onClose={() => set({ query: "" })} />
    </>
  );
}
