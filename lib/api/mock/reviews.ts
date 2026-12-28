import { isBy } from "@/lib/utils/trend";
import type { ReviewStats } from "@/lib/validations/team";

import { courseReviewer } from "./hierarchy";
import { statusAt } from "./past";
import type { CourseRow, Db, UserRow } from "./types";

const HOUR = 3_600_000;

export const coursesOf = (db: Db, reviewer: UserRow) => db.courses.filter((course) => courseReviewer(db, course)?.id === reviewer.id);

export const getDecisions = (db: Db, reviewer: UserRow) =>
  db.reviews.flatMap((event) => (event.actorId === reviewer.id && (event.type === "approved" || event.type === "sent_back") ? [{ ...event, type: event.type }] : []));

type Decision = ReturnType<typeof getDecisions>[number];

/** Average hours from the last submission to the decision. Null without decisions. */
export function getAverageHours(db: Db, decisions: readonly Decision[]): number | null {
  const hours = decisions.flatMap((decision) => {
    const submissions = db.reviews
      .filter((event) => event.type === "submitted" && event.courseId === decision.courseId && event.versionNumber === decision.versionNumber && event.at <= decision.at)
      .map((event) => Date.parse(event.at));
    return submissions.length ? [(Date.parse(decision.at) - Math.max(...submissions)) / HOUR] : [];
  });

  return hours.length ? hours.reduce((sum, value) => sum + value, 0) / hours.length : null;
}

function submittedBy(db: Db, course: CourseRow, at: Date): string {
  const last = db.reviews.filter((event) => event.courseId === course.id && event.type === "submitted" && isBy(event.at, at)).map((event) => event.at);

  return last.sort().at(-1) ?? course.submittedAt ?? course.updatedAt;
}

/** A reviewer's work as it stood at that moment. */
export function getReviewStats(db: Db, reviewer: UserRow, at: Date, now: Date): ReviewStats {
  const waiting = coursesOf(db, reviewer).filter((course) => statusAt(db, course, at, now) === "in_review");
  const decisions = getDecisions(db, reviewer).filter((event) => isBy(event.at, at));

  return {
    waiting: waiting.length,
    oldestSubmittedAt: waiting.map((course) => (at >= now && course.submittedAt ? course.submittedAt : submittedBy(db, course, at))).sort()[0] ?? null,
    approved: decisions.filter((event) => event.type === "approved").length,
    sentBack: decisions.filter((event) => event.type === "sent_back").length,
    averageHours: getAverageHours(db, decisions),
  };
}
