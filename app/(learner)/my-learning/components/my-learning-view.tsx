"use client";

import { CircleCheck, CirclePlay, GraduationCap, ListTodo } from "lucide-react";

import { Count } from "@/components/design-system/count";
import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { CardGrid } from "@/components/layouts/card-grid";
import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AssignmentCard } from "@/features/learning/components/assignment-card";
import { useMyAssignments } from "@/features/learning/queries";
import { useUrlState } from "@/lib/utils/use-url-state";

import { MyLearningSkeleton } from "./my-learning-skeleton";

const TABS = [
  { value: "todo", label: "To do", icon: ListTodo, empty: "Nothing to do. You've finished everything assigned to you." },
  { value: "in_progress", label: "In progress", icon: CirclePlay, empty: "You haven't started a course yet." },
  { value: "completed", label: "Completed", icon: CircleCheck, empty: "Courses you finish show up here." },
] as const;

export function MyLearningView() {
  const { get, set } = useUrlState();
  const query = useMyAssignments();
  const view = TABS.find(({ value }) => value === get("view"))?.value ?? "todo";

  return (
    <>
      <PageHeader title="My learning" description="Every course assigned to you, in order of due date." />
      <QueryView query={query} skeleton={<MyLearningSkeleton />}>
        {(assignments) => {
          const groups = {
            todo: assignments.filter((row) => row.status !== "completed"),
            in_progress: assignments.filter((row) => row.status === "in_progress"),
            completed: assignments.filter((row) => row.status === "completed"),
          };
          return (
            <Tabs value={view} onValueChange={(value) => set({ view: String(value) })} className="gap-5">
              <TabsList className="w-full sm:w-fit">
                {TABS.map(({ value, label, icon: Icon }) => (
                  <TabsTrigger key={value} value={value} className="max-sm:gap-1 max-sm:px-1 max-sm:text-[0.8125rem]">
                    <Icon aria-hidden className="max-sm:hidden" /> {label} <Count value={groups[value].length} />
                  </TabsTrigger>
                ))}
              </TabsList>
              {TABS.map(({ value, empty }) => (
                <TabsContent key={value} value={value}>
                  {groups[value].length ? (
                    <CardGrid>
                      {groups[value].map((assignment) => (
                        <li key={assignment.id} className="grid">
                          <AssignmentCard assignment={assignment} />
                        </li>
                      ))}
                    </CardGrid>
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
