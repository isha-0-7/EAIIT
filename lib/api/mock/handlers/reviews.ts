import { toDay } from "@/lib/utils/format";
import { trendOf } from "@/lib/utils/trend";
import type { ReviewDashboard, ReviewHistory, ReviewStats } from "@/lib/validations/team";

import { reviewerOf } from "../hierarchy";
import { readHistoryRange, statusAt } from "../past";
import { coursesOf, getAverageHours, getDecisions, getReviewStats } from "../reviews";
import { route } from "../router";
import type { CourseRow } from "../types";

const RECENT = 5;

const titleOf = (course: CourseRow | undefined) => (course?.draft ?? course?.versions.at(-1)?.content)?.title ?? "Deleted course";

route("GET", "/reviews/dashboard", ["courses:review"], ({ db, now, user }): ReviewDashboard => {
  const trend = (pick: (stats: ReviewStats, at: Date) => number | null) => trendOf(now, (at) => pick(getReviewStats(db, user, at, now), at));
  const decisions = getDecisions(db, user);

  return {
    stats: getReviewStats(db, user, now, now),
    trends: {
      waiting: trend((stats) => stats.waiting),
      oldestHours: trend(({ oldestSubmittedAt }, at) => (oldestSubmittedAt ? (at.getTime() - Date.parse(oldestSubmittedAt)) / 3_600_000 : 0)),
      approved: trend((stats) => stats.approved),
      sentBack: trend((stats) => stats.sentBack),
      averageHours: trend((stats) => stats.averageHours),
    },
    authors: db.users
      .filter((row) => reviewerOf(db, row)?.id === user.id)
      .map((author) => {
        const courses = coursesOf(db, user).filter((course) => (course.submittedById ?? course.authorId) === author.id);
        const ids = new Set(courses.map(({ id }) => id));
        const own = decisions.filter((event) => ids.has(event.courseId));
        return {
          id: author.id,
          name: author.name,
          waiting: courses.filter((course) => course.status === "in_review").length,
          submitted: db.reviews.filter((event) => event.type === "submitted" && ids.has(event.courseId)).length,
          approved: own.filter((event) => event.type === "approved").length,
          sentBack: own.filter((event) => event.type === "sent_back").length,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name)),
    recent: decisions
      .sort((a, b) => b.at.localeCompare(a.at))
      .slice(0, RECENT)
      .map(({ id, courseId, versionNumber, type, comment, at }) => ({
        id, courseId, versionNumber, type, comment, at,
        courseTitle: titleOf(db.courses.find((course) => course.id === courseId)),
      })),
  };
});

route("GET", "/reviews/history", ["courses:review"], ({ db, now, request, user }): ReviewHistory => {
  const { periods, ...range } = readHistoryRange(request, now, toDay(new Date(db.organizations.find((org) => org.id === user.orgId)?.createdAt ?? now)));
  const courses = coursesOf(db, user);
  const ids = new Set(courses.map(({ id }) => id));
  const submissions = db.reviews.filter((event) => event.type === "submitted" && ids.has(event.courseId));
  const decisions = getDecisions(db, user);

  return {
    ...range,
    periods: periods.map(({ start, end }) => {
      const isInside = ({ at }: { at: string }) => new Date(at) >= start && new Date(at) < end;
      const decided = decisions.filter(isInside);
      const last = end > now ? now : new Date(end.getTime() - 1);
      return {
        period: toDay(start),
        submitted: submissions.filter(isInside).length,
        approved: decided.filter((event) => event.type === "approved").length,
        sentBack: decided.filter((event) => event.type === "sent_back").length,
        averageHours: getAverageHours(db, decided),
        waiting: courses.filter((course) => statusAt(db, course, last, now) === "in_review").length,
      };
    }),
  };
});
