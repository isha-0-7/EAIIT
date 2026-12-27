import { CalendarCheck } from "lucide-react";
import Link from "next/link";

import { Panel } from "@/components/design-system/panel";
import { EmptyState } from "@/components/feedback/empty-state";
import { getNextStep } from "@/features/learning/components/assignment-card";
import { DueBadge } from "@/features/learning/components/assignment-status";
import type { Assignment } from "@/lib/validations/learning";

const LIMIT = 5;

/** Expects assignments in order of due date. */
export function DeadlineList({ assignments }: { assignments: readonly Assignment[] }) {
  return (
    <Panel title="Upcoming deadlines" flush>
      {assignments.length ? (
        <ul className="divide-y border-t">
          {assignments.slice(0, LIMIT).map((assignment) => (
            <li key={assignment.id}>
              <Link
                href={getNextStep(assignment).href}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-sm outline-none hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset sm:px-5"
              >
                <span className="font-medium">{assignment.courseTitle}</span>
                <DueBadge assignment={assignment} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={CalendarCheck} title="Nothing due" className="py-8" />
      )}
    </Panel>
  );
}
