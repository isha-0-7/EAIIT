"use client";

import { Video } from "lucide-react";

import { Panel } from "@/components/design-system/panel";
import { ErrorState } from "@/components/feedback/error-state";
import { buttonVariants } from "@/components/ui/button";
import { SessionSummary } from "@/features/cohorts/components/session-summary";

import { useMySessions } from "../data/queries";

const LIMIT = 4;

/** Sessions planned by the learner's manager. Hidden when there are none. */
export function SessionPanel() {
  const query = useMySessions();
  const sessions = query.data ?? [];
  if (query.isError && !query.data) {
    return (
      <Panel title="Upcoming sessions">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} className="py-6" />
      </Panel>
    );
  }
  if (!sessions.length) return null;

  return (
    <Panel title="Upcoming sessions" flush>
      <ul className="divide-y border-t">
        {sessions.slice(0, LIMIT).map((session) => (
          <li key={session.id} className="space-y-3 p-4 sm:px-5">
            <SessionSummary session={session} context={`${session.courseTitle}, with ${session.managerName}`} />
            {session.mode === "online" ? (
              <a href={session.place} target="_blank" rel="noopener noreferrer" aria-label={`Join ${session.title}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                <Video /> Join online
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
