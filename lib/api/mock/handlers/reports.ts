import { addDays, parseDay, percent, toDay } from "@/lib/utils/format";
import { isBy, isOverdueAt, trendOf } from "@/lib/utils/trend";
import type { Assignment } from "@/lib/validations/learning";
import type { CompletionReport, CompletionTotals, Dashboard } from "@/lib/validations/reporting";

import { courseReviewer } from "../hierarchy";
import { countActive, countStatus, getCompletionTrends } from "../past";
import { route, type Context } from "../router";
import { toAssignment } from "./assignments";
import { getUsage } from "./organizations";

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

  const matching = db.assignments
    .filter((row) => row.orgId === orgId)
    // Managers see their own team only.
    .filter((row) => user.role !== "manager" || team.has(row.learnerId))
    .filter((row) => !courseId || row.courseId === courseId)
    .filter((row) => (!from || row.dueDate >= from) && (!to || row.dueDate <= to));
  const rows = matching.map((row) => toAssignment(db, row, now));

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
    trends: getCompletionTrends(matching, now),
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

  return {
    scope: isPlatform ? "platform" : "organization",
    organizations: {
      total: isPlatform ? db.organizations.length : 1,
      suspended: isPlatform ? db.organizations.filter((org) => org.status === "suspended").length : 0,
    },
    learners: users.filter((row) => row.role === "learner").length,
    users: users.length,
    activeUsers: countActive(users, now),
    courses: {
      total: courses.length,
      published: courses.filter((course) => course.versions.length).length,
      draft: courses.filter((course) => course.status === "draft" || course.status === "changes_requested").length,
      pendingReview: courses.filter((course) => course.status === "in_review").length,
    },
    completion: totalsOf(assignments),
    trends: {
      organizations: trendOf(now, (at) => db.organizations.filter((org) => isBy(org.createdAt, at)).length),
      learners: trendOf(now, (at) => users.filter((row) => row.role === "learner" && isBy(row.createdAt, at)).length),
      activeUsers: trendOf(now, (at) => countActive(users, at)),
      assignments: trendOf(now, (at) => rows.filter((row) => isBy(row.assignedAt, at)).length),
      overdue: trendOf(now, (at) => rows.filter((row) => isOverdueAt(row, at)).length),
      courses: trendOf(now, (at) => courses.filter((course) => isBy(course.createdAt, at)).length),
      published: trendOf(now, (at) => courses.filter((course) => isBy(course.versions[0]?.publishedAt, at)).length),
      drafts: trendOf(now, (at) => countStatus(db, courses, "draft", at, now) + countStatus(db, courses, "changes_requested", at, now)),
      pendingReview: trendOf(now, (at) => countStatus(db, courses, "in_review", at, now)),
    },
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
            warnAtPercent: getUsage(db, org, now).warnAtPercent,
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

function platformPending({ db, now }: Context): Dashboard["pending"] {
  const items: Dashboard["pending"] = [];

  for (const org of db.organizations) {
    const usage = getUsage(db, org, now);
    const used = percent(usage.cost, org.aiCostCap);
    if (org.status === "active" && used >= usage.warnAtPercent) {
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
  const requests = db.joinRequests.filter((row) => row.orgId === user.orgId).length;
  const reviews = db.courses.filter((row) => row.orgId === user.orgId && row.status === "in_review").length;
  const denied = db.audit.filter(
    (event) => event.orgId === user.orgId && event.outcome === "denied" && event.at > addDays(now, -7).toISOString(),
  ).length;

  const org = db.organizations.find((row) => row.id === user.orgId);
  const usage = org && getUsage(db, org, now);
  const used = usage ? percent(usage.cost, usage.costCap) : 0;

  if (usage && used >= usage.warnAtPercent) {
    items.push({ id: "ai-limit", tone: used >= 100 ? "critical" : "warning", title: `${used}% of your AI limit is used`, detail: used >= 100 ? "AI generation is paused until next month." : "AI generation pauses at 100%.", href: "/admin/settings?tab=limits" });
  }
  if (overdue) {
    items.push({ id: "overdue", tone: "critical", title: `${overdue} overdue ${overdue === 1 ? "assignment" : "assignments"}`, detail: "See who still has to finish.", href: "/admin/enrollments?status=overdue" });
  }
  if (denied) {
    items.push({ id: "denied", tone: "warning", title: `${denied} denied access ${denied === 1 ? "attempt" : "attempts"} this week`, detail: "Check who tried to reach restricted data.", href: "/audit?outcome=denied" });
  }
  if (requests) {
    items.push({ id: "join-requests", tone: "warning", title: `${requests} ${requests === 1 ? "person asks" : "people ask"} to join`, detail: "Approve or decline each request.", href: "/admin/people" });
  }
  if (invited) {
    items.push({ id: "invited", tone: "warning", title: `${invited} pending ${invited === 1 ? "invitation" : "invitations"}`, detail: "Resend or copy the invitation link.", href: "/admin/people?status=invited" });
  }
  const stuck = db.courses.filter(
    (row) => row.orgId === user.orgId && row.status === "in_review" && courseReviewer(db, row)?.status !== "active",
  ).length;
  if (stuck) {
    items.push({ id: "no-reviewer", tone: "warning", title: `${stuck} ${stuck === 1 ? "course waits" : "courses wait"} without a reviewer`, detail: "Give the author another reviewer.", href: "/admin/people?role=author" });
  }
  if (reviews) {
    items.push({ id: "reviews", tone: "info", title: `${reviews} ${reviews === 1 ? "course" : "courses"} in review`, detail: "The assigned reviewers have been notified.", href: "/audit?action=course" });
  }

  return items;
}
