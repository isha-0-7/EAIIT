"use client";

import { ClipboardCheck, GraduationCap, PenLine } from "lucide-react";

import { PageHeader } from "@/components/layouts/page-header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ReportView } from "@/features/analytics/components/report-view";
import { useUrlState } from "@/lib/utils/use-url-state";

import { useTeam } from "../data/queries";
import { AuthorTable, ReviewerTable } from "./team-tables";

const TITLE = "Team dashboard";
const TABS = [
  { value: "learners", label: "Learners", icon: GraduationCap },
  { value: "authors", label: "Authors", icon: PenLine },
  { value: "reviewers", label: "Reviewers", icon: ClipboardCheck },
] as const;

/** Everyone in the manager's team. `?team=` opens the authors or the reviewers. */
export function TeamDashboard() {
  const { get, set } = useUrlState();
  const { data } = useTeam();
  const tab = TABS.find(({ value }) => value === get("team"))?.value ?? "learners";
  const counts: Partial<Record<string, number>> = { authors: data?.authors.length, reviewers: data?.reviewers.length };

  return (
    <Tabs value={tab} onValueChange={(value) => set({ team: value === "learners" ? "" : String(value) })} className="gap-6">
      <TabsList>
        {TABS.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value}>
            <Icon aria-hidden className="max-sm:hidden" /> {label}{counts[value] === undefined ? "" : ` (${counts[value]})`}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="learners" className="space-y-6">
        <ReportView title={TITLE} description="How your team is doing against its due dates." />
      </TabsContent>
      <TabsContent value="authors">
        <PageHeader title={TITLE} description="The courses your authors are working on." />
        <AuthorTable />
      </TabsContent>
      <TabsContent value="reviewers">
        <PageHeader title={TITLE} description="What waits for your reviewers, and how fast they are." />
        <ReviewerTable />
      </TabsContent>
    </Tabs>
  );
}
