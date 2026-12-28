import { addDays, parseDay, toDay } from "./format";

/** Days as `YYYY-MM-DD`, both included. An empty string leaves that side open. */
export interface DateRange {
  from: string;
  to: string;
}

export const HISTORY_UNITS = ["day", "week", "month", "year"] as const;
export type HistoryUnit = (typeof HISTORY_UNITS)[number];

interface Period {
  start: Date;
  /** Exclusive. */
  end: Date;
}

function startOf(day: Date, unit: HistoryUnit): Date {
  const [year, month, date] = [day.getFullYear(), day.getMonth(), day.getDate()];
  if (unit === "year") return new Date(year, 0, 1);
  if (unit === "month") return new Date(year, month, 1);
  // Weeks start on Monday.
  if (unit === "week") return new Date(year, month, date - ((day.getDay() + 6) % 7));

  return new Date(year, month, date);
}

function startOfNext(start: Date, unit: HistoryUnit): Date {
  if (unit === "year") return new Date(start.getFullYear() + 1, 0, 1);
  if (unit === "month") return new Date(start.getFullYear(), start.getMonth() + 1, 1);

  return addDays(start, unit === "week" ? 7 : 1);
}

/** Cuts a range into periods. The first and the last one stop where the range does. */
export function splitRange({ from, to }: DateRange, unit: HistoryUnit): Period[] {
  const first = parseDay(from);
  const limit = addDays(parseDay(to), 1);
  const periods: Period[] = [];
  for (let start = startOf(first, unit); start < limit; start = startOfNext(start, unit)) {
    const end = startOfNext(start, unit);
    periods.push({ start: start < first ? first : start, end: end > limit ? limit : end });
  }

  return periods;
}

/** The unit that gives a readable number of points. */
export function suggestUnit({ from, to }: DateRange): HistoryUnit {
  const days = (parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000;
  if (days <= 31) return "day";
  if (days <= 186) return "week";

  return days <= 1100 ? "month" : "year";
}

const lastDays = (count: number) => (today: Date): DateRange => ({ from: toDay(addDays(today, 1 - count)), to: toDay(today) });
/** Whole months, up to today. */
const lastMonths = (count: number) => (today: Date): DateRange => ({
  from: toDay(new Date(today.getFullYear(), today.getMonth() + 1 - count, 1)),
  to: toDay(today),
});

export const RANGE_PRESETS = [
  { id: "30d", label: "30 days", getRange: lastDays(30) },
  { id: "90d", label: "90 days", getRange: lastDays(90) },
  { id: "6m", label: "6 months", getRange: lastMonths(6) },
  { id: "12m", label: "12 months", getRange: lastMonths(12) },
  { id: "ytd", label: "Year to date", getRange: (today: Date): DateRange => ({ from: `${today.getFullYear()}-01-01`, to: toDay(today) }) },
  // The server knows where the data starts.
  { id: "all", label: "All time", getRange: (): DateRange => ({ from: "", to: "" }) },
] as const;
