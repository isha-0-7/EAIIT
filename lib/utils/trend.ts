import { addDays, toDay } from "./format";

export const TREND_DAYS = 30;
const STEPS = 6;

/** A number at seven moments: 30 days ago, every five days since, and now. */
export function trendOf<T extends number | null>(now: Date, valueAt: (at: Date) => T): T[] {
  return Array.from({ length: STEPS + 1 }, (_, i) => valueAt(addDays(now, (i - STEPS) * (TREND_DAYS / STEPS))));
}

/** Whether something had happened at that moment. */
export const isBy = (value: string | null | undefined, at: Date) => Boolean(value) && new Date(value ?? "") <= at;

interface Deadline {
  assignedAt: string;
  dueDate: string;
  completedAt: string | null;
}

export const isOverdueAt = (row: Deadline, at: Date) => isBy(row.assignedAt, at) && row.dueDate < toDay(at) && !isBy(row.completedAt, at);
