import { addDays, parseDay, toDay } from "@/lib/utils/format";

import type { Db } from "../types";

/** The same person and day always give the same answer: about one day in five. */
function isActive(id: string, day: string): boolean {
  let hash = 7;
  for (const char of id + day) hash = (hash * 31 + (char.codePointAt(0) ?? 0)) % 1009;

  return hash % 5 === 0;
}

/**
 * Sample history: nothing recorded when people were active or started a course
 * before. It only fills gaps, so recorded history stays.
 */
export function addHistory(db: Db) {
  for (const user of db.users) {
    // Older demo data only knew the months.
    Reflect.deleteProperty(user, "activeMonths");
    user.activeDays ??= [];
    if (user.activeDays.length || !user.lastActiveAt) continue;
    const last = toDay(new Date(user.lastActiveAt));
    for (let day = toDay(new Date(user.createdAt)); day < last; day = toDay(addDays(parseDay(day), 1))) {
      if (isActive(user.id, day)) user.activeDays.push(day);
    }
    user.activeDays.push(last);
  }

  for (const row of db.assignments) {
    row.startedAt ??= null;
    if (row.startedAt || !row.lastActivityAt) continue;
    const from = Date.parse(row.assignedAt);
    const to = Date.parse(row.lastActivityAt);
    row.startedAt = new Date(Math.min(to, from + Math.max(0, to - from) / 3)).toISOString();
  }
}
