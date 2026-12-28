import { toDay, addDays, percent } from "@/lib/utils/format";
import { isBy, isOverdueAt, TREND_DAYS, trendOf } from "@/lib/utils/trend";
import type { CourseStatus } from "@/lib/validations/course";
import { historyParams, type CompletionReport, type HistoryRange } from "@/lib/validations/reporting";
import { splitRange, suggestUnit } from "@/lib/utils/date-range";

import { HttpError, type MockRequest } from "./router";
import type { AssignmentRow, CourseRow, Db, UserRow } from "./types";

const MAX_PERIODS = 400;
const STATUS_AFTER = { submitted: "in_review", approved: "approved", sent_back: "changes_requested", published: "published" } as const;

/** A course's status at an earlier moment, from its review history. Null before it existed. */
export function statusAt(db: Db, course: CourseRow, at: Date, now: Date): CourseStatus | null {
  if (!isBy(course.createdAt, at)) return null;
  if (at >= now) return course.status;
  const last = db.reviews
    .filter((event) => event.courseId === course.id && event.type !== "comment" && isBy(event.at, at))
    .sort((a, b) => a.at.localeCompare(b.at) || a.versionNumber - b.versionNumber)
    .at(-1);
  if (!last || last.type === "comment") return "draft";
  const hasNewVersion = last.type === "published" && isBy(course.versionStartedAt, at) && (course.versionStartedAt ?? "") > last.at;

  return hasNewVersion ? "draft" : STATUS_AFTER[last.type];
}

export const countStatus = (db: Db, courses: readonly CourseRow[], status: CourseStatus, at: Date, now: Date) =>
  courses.filter((course) => statusAt(db, course, at, now) === status).length;

/** People who used EAIIT in the 30 days before that moment. */
export function countActive(users: readonly UserRow[], at: Date): number {
  const [from, to] = [toDay(addDays(at, 1 - TREND_DAYS)), toDay(at)];

  return users.filter((user) => user.status === "active" && user.activeDays.some((day) => day >= from && day <= to)).length;
}

export function getCompletionTrends(rows: readonly AssignmentRow[], now: Date): CompletionReport["trends"] {
  const rate = (part: number, whole: number) => (whole ? percent(part, whole) : null);
  const completedBy = (at: Date) => rows.filter((row) => isBy(row.completedAt, at));

  return {
    completionRate: trendOf(now, (at) => rate(completedBy(at).length, rows.filter((row) => isBy(row.assignedAt, at)).length)),
    onTimeRate: trendOf(now, (at) => {
      const completed = completedBy(at);
      return rate(completed.filter((row) => toDay(new Date(row.completedAt ?? "")) <= row.dueDate).length, completed.length);
    }),
    inProgress: trendOf(now, (at) => rows.filter((row) => isBy(row.startedAt, at) && !isBy(row.completedAt, at)).length),
    overdue: trendOf(now, (at) => rows.filter((row) => isOverdueAt(row, at)).length),
  };
}

/** Reads the range of a history request and cuts it into periods. Nothing lies in the future. */
export function readHistoryRange(request: MockRequest, now: Date, firstDay: string): HistoryRange & { periods: ReturnType<typeof splitRange> } {
  const params = historyParams.parse(Object.fromEntries([...request.query].filter(([, value]) => value)));
  const today = toDay(now);
  const to = params.to && params.to < today ? params.to : today;
  const from = params.from ?? (firstDay < to ? firstDay : to);
  if (from > to) throw new HttpError(422, "Choose a first day that comes before the last one.");
  const unit = params.unit ?? suggestUnit({ from, to });
  const periods = splitRange({ from, to }, unit);
  if (periods.length > MAX_PERIODS) throw new HttpError(422, "Choose a shorter range, or group it by month or year.");

  return { from, to, unit, periods };
}
