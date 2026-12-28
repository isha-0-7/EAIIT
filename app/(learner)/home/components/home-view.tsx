"use client";

import { GraduationCap } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { QueryView } from "@/components/feedback/query-view";
import { PageHeader } from "@/components/layouts/page-header";
import { buttonVariants } from "@/components/ui/button";
import { AssignmentCard } from "@/features/learning/components/assignment-card";
import { useMyAssignments } from "@/features/learning/queries";
import { useSession } from "@/features/users/queries";
import { plural } from "@/lib/utils/format";
import type { Assignment } from "@/lib/validations/learning";

import { ContinueCard } from "./continue-card";
import { DeadlineList } from "./deadline-list";
import { ProgressStrip } from "./progress-strip";
import { SessionPanel } from "./session-panel";
import { HomeSkeleton } from "./home-skeleton";

const MAX_CARDS = 3;

export function HomeView() {
  const { data: session } = useSession();
  const query = useMyAssignments();
  const open = query.data?.filter((row) => row.status !== "completed") ?? [];
  const overdue = open.filter((row) => row.isOverdue).length;

  return (
    <>
      <PageHeader
        title={`Hello, ${session?.name.split(" ")[0] ?? "there"}`}
        description={
          !query.data
            ? "Loading your courses"
            : open.length
              ? `You have ${plural(open.length, "course")} to finish${overdue ? `, ${overdue} of them overdue` : ""}.`
              : "You're up to date."
        }
      />
      <QueryView query={query} skeleton={<HomeSkeleton />}>{(assignments) => <Home assignments={assignments} />}</QueryView>
    </>
  );
}

/** The course worked on last, or else the one that's due first. */
function pickCurrent(open: readonly Assignment[]): Assignment | undefined {
  const started = open.filter((row) => row.lastActivityAt);
  started.sort((a, b) => (b.lastActivityAt ?? "").localeCompare(a.lastActivityAt ?? ""));

  return started[0] ?? open[0];
}

function Home({ assignments }: { assignments: readonly Assignment[] }) {
  const open = assignments.filter((row) => row.status !== "completed");
  const completed = assignments.filter((row) => row.status === "completed");
  const current = pickCurrent(open);
  const others = open.filter((row) => row !== current).slice(0, MAX_CARDS);

  if (!assignments.length) {
    return (
      <Panel>
        <EmptyState
          icon={GraduationCap}
          title="No courses yet"
          description="Courses that your organization assigns to you show up here."
          action={<Link href="/catalog" className={buttonVariants({ variant: "outline" })}>Browse the catalog</Link>}
        />
      </Panel>
    );
  }

  return (
    <div className="space-y-8">
      {current ? <ContinueCard assignment={current} /> : null}
      <ProgressStrip assignments={assignments} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <section className="min-w-0 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{others.length ? "Also assigned to you" : "Your courses"}</h2>
            <Link href="/my-learning" className={buttonVariants({ variant: "outline", size: "sm" })}>See all</Link>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {(others.length ? others : completed.slice(0, 2)).map((assignment) => (
              <li key={assignment.id} className="grid">
                <AssignmentCard assignment={assignment} />
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-6">
          <SessionPanel />
          <DeadlineList assignments={open} />
        </div>
      </div>
    </div>
  );
}
