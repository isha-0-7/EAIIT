import { addDays, parseDay, percent, toDay } from "@/lib/utils/format";
import type { Assignment } from "@/lib/validations/learning";
import type { CompletionReport, CompletionTotals, Dashboard } from "@/lib/validations/reporting";

import { route, type Context } from "../router";
import type { AssignmentRow } from "../types";
import { toAssignment } from "./assignments";
import { getUsage } from "./organizations";

const TREND_WEEKS = 12;

function totalsOf(rows: readonly Assignment[]): CompletionTotals {
  const completed = rows.filter((row) => row.completedAt);

  return {
    assigned: rows.length,
    completed: completed.length,
    onTime: completed.filter((row) => !row.completedLate).length,
    inProgress: rows.filter((row) => row.status === "in_progress").length,
    notStarted: rows.filter((row) => row.status === "not_started").length,
    overdue: rows.filter((row) => row.isOverdue).length,
  };
}

function groupBy(rows: readonly Assignment[], key: "courseId" | "learnerId") {
  const groups = new Map<string, Assignment[]>();
  for (const row of rows) groups.set(row[key], [...(groups.get(row[key]) ?? []), row]);

  return [...groups.entries()];
}

function weekStart(day: Date): string {
  return toDay(addDays(day, -((day.getDay() + 6) % 7)));
}

route("GET", "/reports/completion", ["reports:read"], (context): CompletionReport => {
  const { db, now, orgId, request, user } = context;
  const from = request.query.get("from");
  const to = request.query.get("to");
  const courseId = request.query.get("courseId");
  const team = new Set(db.users.filter((row) => row.managerId === user.id).map((row) => row.id));

  const rows = db.assignments
    .filter((row) => row.orgId === orgId)
    // Managers see their own team only.
    .filter((row) => user.role !== "manager" || team.has(row.learnerId))
    .filter((row) => !courseId || row.courseId === courseId)
    .filter((row) => (!from || row.dueDate >= from) && (!to || row.dueDate <= to))
    .map((row) => toAssignment(db, row, now));

  const weeks = new Map<string, { due: number; completed: number }>();
  for (const row of rows) {
    const week = weekStart(parseDay(row.dueDate));
    const entry = weeks.get(week) ?? { due: 0, completed: 0 };
    entry.due += 1;
    if (row.completedAt) entry.completed += 1;
    weeks.set(week, entry);
  }

  return {
    totals: totalsOf(rows),
    byCourse: groupBy(rows, "courseId")
      .map(([id, items]) => ({ id, label: items[0]?.courseTitle ?? "", ...totalsOf(items) }))
      .sort((a, b) => percent(a.completed, a.assigned) - percent(b.completed, b.assigned)),
    byLearner: groupBy(rows, "learnerId")
      .map(([id, items]) => ({
        id,
        label: items[0]?.learnerName ?? "",
        managerName: items[0]?.managerName ?? null,
        ...totalsOf(items),
      }))
      .sort((a, b) => b.overdue - a.overdue || a.label.localeCompare(b.label)),
    timeline: [...weeks.entries()]
      .map(([week, counts]) => ({ week, ...counts }))
      .sort((a, b) => a.week.localeCompare(b.week)),
  };
});

route("GET", "/dashboard", ["dashboard:read"], (context): Dashboard => {
  const { db, now, user } = context;
  const isPlatform = user.role === "platform_admin";
  const inScope = <T extends { orgId: string | null }>(row: T) =>
    isPlatform ? row.orgId !== null : row.orgId === user.orgId;

  const users = db.users.filter(inScope);
  const courses = db.courses.filter(inScope);
  const rows = db.assignments.filter(inScope);
  const assignments = rows.map((row) => toAssignment(db, row, now));
  const recentLimit = addDays(now, -30).toISOString();

  return {
    scope: isPlatform ? "platform" : "organization",
    organizations: {
      total: isPlatform ? db.organizations.length : 1,
      suspended: isPlatform ? db.organizations.filter((org) => org.status === "suspended").length : 0,
    },
    learners: users.filter((row) => row.role === "learner").length,
    users: users.length,
    activeUsers: users.filter((row) => row.status === "active" && (row.lastActiveAt ?? "") > recentLimit).length,
    courses: {
      total: courses.length,
      published: courses.filter((course) => course.versions.length).length,
      draft: courses.filter((course) => course.status === "draft" || course.status === "changes_requested").length,
      pendingReview: courses.filter((course) => course.status === "in_review").length,
    },
    completion: totalsOf(assignments),
    trend: buildTrend(rows, now),
    organizationActivity: isPlatform
      ? db.organizations.map((org) => {
          const own = db.assignments.filter((row) => row.orgId === org.id);
          return {
            id: org.id,
            name: org.name,
            learners: db.users.filter((row) => row.orgId === org.id && row.role === "learner").length,
            assigned: own.length,
            completed: own.filter((row) => row.completedAt).length,
            aiCost: getUsage(db, org, now).cost,
            aiCostCap: org.aiCostCap,
          };
        })
      : [],
    pending: isPlatform ? platformPending(context) : tenantPending(context, assignments),
    recent: db.audit
      .filter((event) => isPlatform || event.orgId === user.orgId)
      .filter((event) => event.action !== "user.signed_in")
      .slice(0, 5)
      .map(({ id, actorName, action, target, at, outcome }) => ({ id, actorName, action, target, at, outcome })),
  };
});

function buildTrend(rows: readonly AssignmentRow[], now: Date): Dashboard["trend"] {
  return Array.from({ length: TREND_WEEKS }, (_, i) => {
    const week = weekStart(addDays(now, -7 * (TREND_WEEKS - 1 - i)));
    const isInWeek = (value: string | null) => value !== null && weekStart(new Date(value)) === week;

    return {
      week,
      assigned: rows.filter((row) => isInWeek(row.assignedAt)).length,
      completed: rows.filter((row) => isInWeek(row.completedAt)).length,
    };
  });
}

function platformPending({ db, now }: Context): Dashboard["pending"] {
  const items: Dashboard["pending"] = [];

  for (const org of db.organizations) {
    const used = percent(getUsage(db, org, now).cost, org.aiCostCap);
    if (org.status === "active" && used >= db.settings.warnAtPercent) {
      items.push({
        id: `cap-${org.id}`,
        tone: used >= 100 ? "critical" : "warning",
        title: `${org.name} has used ${used}% of its AI limit`,
        detail: "Raise the limit or let AI generation pause until next month.",
        href: `/organizations?org=${org.id}`,
      });
    }
    if (org.status === "suspended") {
      items.push({
        id: `suspended-${org.id}`,
        tone: "info",
        title: `${org.name} is suspended`,
        detail: "Its users can't sign in.",
        href: `/organizations?org=${org.id}`,
      });
    }
  }
  const denied = db.audit.filter((event) => event.outcome === "denied" && event.at > addDays(now, -7).toISOString()).length;
  if (denied) {
    items.push({
      id: "denied",
      tone: "critical",
      title: `${denied} denied access ${denied === 1 ? "attempt" : "attempts"} this week`,
      detail: "Check who tried to reach data outside their role or organization.",
      href: "/audit?outcome=denied",
    });
  }

  return items;
}

function tenantPending({ db, now, user }: Context, assignments: readonly Assignment[]): Dashboard["pending"] {
  const items: Dashboard["pending"] = [];
  const overdue = assignments.filter((row) => row.isOverdue).length;
  const invited = db.users.filter((row) => row.orgId === user.orgId && row.status === "invited").length;
  const reviews = db.courses.filter((row) => row.orgId === user.orgId && row.status === "in_review").length;
  const denied = db.audit.filter(
    (event) => event.orgId === user.orgId && event.outcome === "denied" && event.at > addDays(now, -7).toISOString(),
  ).length;

  if (overdue) {
    items.push({ id: "overdue", tone: "critical", title: `${overdue} overdue ${overdue === 1 ? "assignment" : "assignments"}`, detail: "See who still has to finish.", href: "/admin/enrollments?status=overdue" });
  }
  if (denied) {
    items.push({ id: "denied", tone: "warning", title: `${denied} denied access ${denied === 1 ? "attempt" : "attempts"} this week`, detail: "Check who tried to reach restricted data.", href: "/audit?outcome=denied" });
  }
  if (invited) {
    items.push({ id: "invited", tone: "warning", title: `${invited} pending ${invited === 1 ? "invitation" : "invitations"}`, detail: "Resend or copy the invitation link.", href: "/admin/people?status=invited" });
  }
  if (reviews) {
    items.push({ id: "reviews", tone: "info", title: `${reviews} ${reviews === 1 ? "course" : "courses"} in review`, detail: "Reviewers have been notified.", href: "/audit?action=course" });
  }

  return items;
}
