import { UserCell } from "@/components/data-display/user-avatar";
import { Panel } from "@/components/design-system/panel";
import { AssignmentStatus } from "@/features/learning/components/assignment-status";
import { plural } from "@/lib/utils/format";
import type { Cohort } from "@/lib/validations/cohort";

/** Everyone in the cohort, with their course progress and attendance. */
export function MemberList({ cohort }: { cohort: Cohort }) {
  const attended = (id: string) => {
    const marks = cohort.sessions.filter((session) => !session.isCancelled).flatMap((session) => session.attendance[id] ?? []);
    return marks.length ? `came to ${marks.filter((mark) => mark === "present").length} of ${plural(marks.length, "session")}` : "no attendance yet";
  };

  return (
    <Panel title="Learners" description={plural(cohort.members.length, "learner")} flush>
      <ul className="divide-y border-t">
        {cohort.members.map((member) => (
          <li key={member.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 text-sm sm:px-5">
            <UserCell name={member.name} detail={`${member.completedLessons}/${member.totalLessons} activities, ${attended(member.id)}`} />
            {member.status ? <AssignmentStatus status={member.status} /> : null}
          </li>
        ))}
      </ul>
    </Panel>
  );
}
