"use client";

import { BookOpen, ChartColumn, GraduationCap } from "lucide-react";

import { DateRangeFilter } from "@/components/data-entry/date-range-picker";
import { ClearFilters, FilterBar, SelectFilter } from "@/components/data-entry/filters";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { useUrlState } from "@/lib/utils/use-url-state";

import { useCompletionReport } from "../queries";
import { CompletionTable } from "./completion-table";
import { ReportSummary } from "./report-summary";
import { ReportSkeleton } from "./report-skeleton";

interface ReportViewProps {
  title?: string;
  description: string;
}

/** Completion by course and by learner, against due dates. */
export function ReportView({ title = "Completion report", description }: ReportViewProps) {
  const { get, set } = useUrlState();
  const params = { from: get("from"), to: get("to"), courseId: get("courseId") };
  const query = useCompletionReport(params);
  const everything = useCompletionReport({});
  const courses = (everything.data?.byCourse ?? []).map(({ id, label }) => ({ value: id, label }));
  const isFiltered = Object.values(params).some(Boolean);

  return (
    <>
      <PageHeader title={title} description={description} />
      <FilterBar>
        <SelectFilter label="Course" allLabel="All courses" options={courses} value={params.courseId} onChange={(courseId) => set({ courseId })} />
        <DateRangeFilter label="Due dates" value={params} onChange={({ from, to }) => set({ from, to })} />
        <ClearFilters isVisible={isFiltered} onClear={() => set({ from: "", to: "", courseId: "" })} />
      </FilterBar>
      <QueryView query={query} skeleton={<ReportSkeleton />}>
        {(report) =>
          report.totals.assigned ? (
            <div className={cn("space-y-6 transition-opacity", query.isPlaceholderData && "opacity-60")}>
              <ReportSummary report={report} />
              <Tabs value={get("view") === "learners" ? "learners" : "courses"} onValueChange={(view) => set({ view: String(view) })} className="gap-4">
                <TabsList>
                  <TabsTrigger value="courses"><BookOpen aria-hidden /> By course</TabsTrigger>
                  <TabsTrigger value="learners"><GraduationCap aria-hidden /> By learner</TabsTrigger>
                </TabsList>
                <TabsContent value="courses">
                  <CompletionTable label="Completion by course" subject="Course" rows={report.byCourse} />
                </TabsContent>
                <TabsContent value="learners">
                  <CompletionTable
                    label="Completion by learner"
                    subject="Learner"
                    rows={report.byLearner.map((row) => ({ ...row, detail: row.managerName ? `Manager: ${row.managerName}` : "No manager" }))}
                  />
                </TabsContent>
              </Tabs>
            </div>
          ) : (
            <Panel>
              <EmptyState icon={ChartColumn} title="No assignments to report on" description={isFiltered ? "Change or clear the filters." : "Results show up here once courses are assigned."} />
            </Panel>
          )
        }
      </QueryView>
    </>
  );
}
