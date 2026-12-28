import { addDays } from "@/lib/utils/format";

import type { Db } from "../types";

const ORG = "org_sahyadri";
const SECOND = "usr_reviewer_2";

/**
 * Puts reviewers under managers and authors under reviewers. It runs after the
 * other seeds, so their random numbers stay the same, and on stored data that
 * has no hierarchy yet.
 */
export function addHierarchy(db: Db, now: Date) {
  const manager = (id: string) => db.users.find((user) => user.id === id && user.role === "manager")?.id ?? null;

  if (manager("usr_manager_2") && !db.users.some((user) => user.id === SECOND)) {
    db.users.push({
      id: SECOND,
      orgId: ORG,
      role: "reviewer",
      name: "Ritu Malhotra",
      email: "ritu.malhotra@sahyadri.example",
      status: "active",
      managerId: "usr_manager_2",
      reviewerId: null,
      createdAt: addDays(now, -70).toISOString(),
      lastActiveAt: addDays(now, -1).toISOString(),
      invitedAt: null,
      passwordMark: null,
      inviteToken: null,
      activeDays: [],
    });
  }

  for (const user of db.users) {
    user.reviewerId ??= null;
    if (user.role === "reviewer" && user.orgId === ORG) user.managerId ??= manager("usr_manager");
    if (user.role !== "author" || user.reviewerId) continue;
    const reviewers = db.users.filter((row) => row.orgId === user.orgId && row.role === "reviewer" && row.status === "active");
    const own = user.id === "usr_author_2" ? reviewers.find(({ id }) => id === SECOND) : undefined;
    user.reviewerId = (own ?? reviewers[0])?.id ?? null;
    user.managerId = null;
  }
}
