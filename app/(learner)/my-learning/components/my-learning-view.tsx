"use client";

import { GraduationCap } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssignmentCard } from "@/features/learning/components/assignment-card";
import { useMyAssignments } from "@/features/learning/queries";
import { useUrlState } from "@/lib/utils/use-url-state";

const TABS = [
  { value: "todo", label: "To do", empty: "Nothing to do. You've finished everything assigned to you." },
  { value: "in_progress", label: "In progress", empty: "You haven't started a course yet." },
  { value: "completed", label: "Completed", empty: "Courses you finish show up here." },
] as const;

export function MyLearningView() {
  const { get, set } = useUrlState();
  const query = useMyAssignments();
  const view = TABS.find(({ value }) => value === get("view"))?.value ?? "todo";

  return (
    <>
      <PageHeader title="My learning" description="Every course assigned to you, in order of due date." />
      <QueryView query={query}>
        {(assignments) => {
          const groups = {
            todo: assignments.filter((row) => row.status !== "completed"),
            in_progress: assignments.filter((row) => row.status === "in_progress"),
            completed: assignments.filter((row) => row.status === "completed"),
          };
          return (
            <Tabs value={view} onValueChange={(value) => set({ view: String(value) })} className="gap-5">
              <TabsList className="w-full sm:w-fit">
                {TABS.map(({ value, label }) => (
                  <TabsTrigger key={value} value={value}>
                    {label} <span className="tabular-nums">{groups[value].length}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
              {TABS.map(({ value, empty }) => (
                <TabsContent key={value} value={value}>
                  {groups[value].length ? (
                    <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                      {groups[value].map((assignment) => (
                        <li key={assignment.id} className="grid">
                          <AssignmentCard assignment={assignment} />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <Panel>
                      <EmptyState icon={GraduationCap} title="No courses here" description={empty} />
                    </Panel>
                  )}
                </TabsContent>
              ))}
            </Tabs>
          );
        }}
      </QueryView>
    </>
  );
}
