"use client";

import { UserRoundCheck } from "lucide-react";

import { DataTable, type DataColumn } from "@/components/data-display/data-table";
import { UserCell } from "@/components/data-display/user-avatar";
import { ClearFilters, FilterBar, SearchFilter, SelectFilter } from "@/components/data-entry/filters";
import { LessonTrack } from "@/components/design-system/lesson-track";
import { Panel } from "@/components/design-system/panel";
import { StatusBadge } from "@/components/design-system/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { PageHeader } from "@/components/layouts/page-header";
import { Button } from "@/components/ui/button";
import { AssignDrawer } from "@/features/enrollments/components/assign-drawer";
import { AssignmentStatus } from "@/features/learning/components/assignment-status";
import { useCatalog } from "@/features/learning/queries";
import { formatDate } from "@/lib/utils/format";
import { useListState, useUrlState } from "@/lib/utils/use-url-state";
import type { Assignment } from "@/lib/validations/learning";

import { useAssignments } from "../data/queries";

const STATUSES = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "overdue", label: "Overdue" },
];

const COLUMNS: DataColumn<Assignment>[] = [
  { id: "learner", header: "Learner", sortKey: "learnerName", isTitle: true, cell: (row) => <UserCell name={row.learnerName} detail={row.learnerEmail} /> },
  { id: "course", header: "Course", sortKey: "courseTitle", cell: (row) => <span className="text-right @4xl:text-left">{row.courseTitle}</span> },
  {
    id: "status",
    header: "Status",
    sortKey: "status",
    cell: (row) => (
      <span className="flex flex-wrap justify-end gap-1.5 @4xl:justify-start">
        <AssignmentStatus status={row.status} />
        {row.isOverdue ? <StatusBadge tone="critical">Overdue</StatusBadge> : null}
      </span>
    ),
  },
  {
    id: "progress",
    header: "Activities",
    sortKey: "completedLessons",
    cell: (row) => (
      <span className="flex w-36 items-center gap-2 @4xl:w-32">
        <LessonTrack modules={row.lessonsPerModule} completed={row.completedLessons} />
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {row.completedLessons}/{row.totalLessons}
        </span>
      </span>
    ),
  },
  { id: "score", header: "Best score", sortKey: "bestScore", align: "right", cell: (row) => (row.bestScore === null ? "None" : `${row.bestScore}%`) },
  { id: "due", header: "Due", sortKey: "dueDate", className: "whitespace-nowrap", cell: (row) => formatDate(row.dueDate) },
];

export function AssignmentsView() {
  const { get, set } = useUrlState();
  const list = useListState({ filters: ["status", "courseId"], defaultSort: "dueDate" });
  const query = useAssignments(list.params);
  const { data: catalog } = useCatalog();
  const courses = (catalog ?? []).map(({ id, title }) => ({ value: id, label: title }));
  const assignButton = (
    <Button onClick={() => set({ assign: "1" })}>
      <UserRoundCheck /> Assign a course
    </Button>
  );

  return (
    <>
      <PageHeader title="Assign Course" description="Who has to learn what, and by when." />
      <FilterBar action={assignButton}>
        <SearchFilter label="Search learners and courses" value={list.params.search} onChange={list.setSearch} />
        <SelectFilter label="Status" allLabel="All statuses" options={STATUSES} value={list.value("status")} onChange={(value) => list.setFilter("status", value)} />
        <SelectFilter label="Course" allLabel="All courses" options={courses} value={list.value("courseId")} onChange={(value) => list.setFilter("courseId", value)} />
        <ClearFilters isVisible={list.isFiltered} onClear={list.clear} />
      </FilterBar>
      <Panel flush className="[&>div]:pt-0">
        {query.isError ? (
          <ErrorState error={query.error} onRetry={() => void query.refetch()} />
        ) : (
          <DataTable
            label="Assignments"
            columns={COLUMNS}
            data={query.data}
            getRowId={(row) => row.id}
            sort={list.params.sort}
            onSortChange={list.setSort}
            onPageChange={list.setPage}
            onPageSizeChange={list.setPageSize}
            isRefreshing={query.isPlaceholderData}
            empty={
              <EmptyState
                icon={UserRoundCheck}
                title={list.isFiltered ? "No assignments match" : "Nothing assigned yet"}
                description={list.isFiltered ? "Change or clear the filters." : "Assign a published course to get people learning."}
                action={list.isFiltered ? <Button variant="outline" onClick={list.clear}>Clear filters</Button> : assignButton}
              />
            }
          />
        )}
      </Panel>
      <AssignDrawer
        open={get("assign") !== ""}
        initialCourseId={get("assign")}
        courses={courses}
        onClose={() => set({ assign: "" })}
      />
    </>
  );
}
