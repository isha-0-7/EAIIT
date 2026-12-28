import {
  BookCheck,
  BookOpen,
  Building2,
  ClipboardCheck,
  Clock,
  FilePen,
  GraduationCap,
  ListChecks,
  UserCheck,
} from "lucide-react";

import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { formatNumber, plural } from "@/lib/utils/format";
import type { Dashboard } from "@/lib/validations/reporting";

export function KpiGrid({ data }: { data: Dashboard }) {
  const { organizations, courses, completion, trends } = data;
  const isPlatform = data.scope === "platform";

  return (
    <StatStrip className="grid-cols-2 md:grid-cols-4">
      {isPlatform ? (
        <StatCard
          label="Organizations"
          value={formatNumber(organizations.total)}
          detail={organizations.suspended ? `${organizations.suspended} suspended` : "All active"}
          icon={Building2} trend={{ points: trends.organizations, better: "up" }}
          href="/organizations"
        />
      ) : null}
      <StatCard
        label="Learners"
        value={formatNumber(data.learners)}
        detail={`${plural(data.users, "user")} in total`}
        icon={GraduationCap} trend={{ points: trends.learners, better: "up" }}
        {...(!isPlatform && { href: "/admin/people?role=learner" })}
      />
      <StatCard label="Active users" value={formatNumber(data.activeUsers)} detail="In the last 30 days" icon={UserCheck} trend={{ points: trends.activeUsers, better: "up" }} />
      <StatCard
        label="Assignments"
        value={formatNumber(completion.assigned)}
        detail={`${formatNumber(completion.completed)} completed`}
        icon={ListChecks} trend={{ points: trends.assignments }}
        {...(!isPlatform && { href: "/admin/enrollments" })}
      />
      {isPlatform ? null : (
        <StatCard
          label="Overdue"
          value={formatNumber(completion.overdue)}
          detail="Past the due date"
          icon={Clock} trend={{ points: trends.overdue, better: "down" }}
          href="/admin/enrollments?status=overdue"
        />
      )}
      <StatCard label="Courses" value={formatNumber(courses.total)} detail="All stages" icon={BookOpen} trend={{ points: trends.courses }} />
      <StatCard label="Published" value={formatNumber(courses.published)} detail="Ready to assign" icon={BookCheck} trend={{ points: trends.published, better: "up" }} />
      <StatCard label="Drafts" value={formatNumber(courses.draft)} detail="With authors" icon={FilePen} trend={{ points: trends.drafts }} />
      <StatCard label="Pending reviews" value={formatNumber(courses.pendingReview)} detail="With reviewers" icon={ClipboardCheck} trend={{ points: trends.pendingReview }} />
    </StatStrip>
  );
}
