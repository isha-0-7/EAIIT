import type { Role } from "@/lib/auth/role-guards";

import type { CourseRow, Db, UserRow } from "./types";

/** Whom each role reports to. Managers and administrators report to nobody. */
const REPORTS_TO: Partial<Record<Role, "manager" | "reviewer">> = {
  learner: "manager",
  reviewer: "manager",
  author: "reviewer",
};

export const reportsTo = (role: Role) => REPORTS_TO[role] ?? null;

const findByRole = (db: Db, id: string | null | undefined, role: Role) =>
  id ? db.users.find((user) => user.id === id && user.role === role) : undefined;

export function reviewerOf(db: Db, user: UserRow | undefined): UserRow | undefined {
  return user?.role === "author" ? findByRole(db, user.reviewerId, "reviewer") : undefined;
}

/** Authors belong to the team of their reviewer's manager. */
export function managerOf(db: Db, user: UserRow | undefined): UserRow | undefined {
  const holder = user?.role === "author" ? reviewerOf(db, user) : user;

  return findByRole(db, holder?.managerId, "manager");
}

/** Who has to review a course: the reviewer of whoever submitted it. */
export function courseReviewer(db: Db, course: CourseRow): UserRow | undefined {
  const authorId = course.submittedById ?? course.authorId;

  return reviewerOf(db, db.users.find((user) => user.id === authorId));
}
