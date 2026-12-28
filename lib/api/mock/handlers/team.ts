import type { TeamReport } from "@/lib/validations/team";

import { managerOf, reviewerOf } from "../hierarchy";
import { getReviewStats } from "../reviews";
import { route } from "../router";
import type { UserRow } from "../types";

const toMember = ({ id, name, status, lastActiveAt }: UserRow) => ({ id, name, status, lastActiveAt });

route("GET", "/team", ["team:read"], ({ db, now, user }): TeamReport => {
  const team = db.users
    .filter((row) => row.orgId === user.orgId && managerOf(db, row)?.id === user.id)
    .sort((a, b) => a.name.localeCompare(b.name));

  return {
    authors: team
      .filter((row) => row.role === "author")
      .map((author) => {
        const courses = db.courses.filter((course) => course.authorId === author.id);
        return {
          ...toMember(author),
          reviewerName: reviewerOf(db, author)?.name ?? null,
          drafts: courses.filter((course) => course.status === "draft").length,
          inReview: courses.filter((course) => course.status === "in_review").length,
          changesRequested: courses.filter((course) => course.status === "changes_requested").length,
          published: courses.filter((course) => course.versions.length > 0).length,
        };
      }),
    reviewers: team
      .filter((row) => row.role === "reviewer")
      .map((reviewer) => ({
        ...toMember(reviewer),
        authors: db.users.filter((row) => reviewerOf(db, row)?.id === reviewer.id).length,
        ...getReviewStats(db, reviewer, now, now),
      })),
  };
});
