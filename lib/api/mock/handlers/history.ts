import { toDay } from "@/lib/utils/format";
import type { History } from "@/lib/validations/reporting";

import { readHistoryRange } from "../past";
import { route } from "../router";
import type { Db } from "../types";

route("GET", "/dashboard/history", ["dashboard:read"], ({ db, now, request, user }): History => {
  const isPlatform = user.role === "platform_admin";
  const inScope = <T extends { orgId: string | null }>(row: T) => (isPlatform ? row.orgId !== null : row.orgId === user.orgId);
  const scoped = { users: db.users.filter(inScope), courses: db.courses.filter(inScope), assignments: db.assignments.filter(inScope) };
  const joined = db.organizations.filter((org) => isPlatform || org.id === user.orgId).map((org) => toDay(new Date(org.createdAt)));
  const { periods, ...range } = readHistoryRange(request, now, joined.sort()[0] ?? toDay(now));

  return { ...range, periods: periods.map(({ start, end }) => count(scoped, start, end)) };
});

function count({ users, courses, assignments }: Pick<Db, "users" | "courses" | "assignments">, start: Date, end: Date): History["periods"][number] {
  const isBefore = (value: string | null | undefined) => Boolean(value) && new Date(value ?? "") < end;
  const known = assignments.filter((row) => isBefore(row.assignedAt));
  const completed = known.filter((row) => isBefore(row.completedAt)).length;
  const started = known.filter((row) => isBefore(row.startedAt) || isBefore(row.completedAt)).length;
  const [first, limit] = [toDay(start), toDay(end)];

  return {
    period: first,
    activeUsers: users.filter((user) => user.activeDays.some((day) => day >= first && day < limit)).length,
    newAssignments: known.filter((row) => new Date(row.assignedAt) >= start).length,
    learners: users.filter((user) => user.role === "learner" && isBefore(user.createdAt)).length,
    publishedCourses: courses.filter((course) => isBefore(course.versions[0]?.publishedAt)).length,
    assigned: known.length,
    completed,
    pending: started - completed,
    notStarted: known.length - started,
  };
}
