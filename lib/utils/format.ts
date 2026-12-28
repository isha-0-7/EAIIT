const LOCALE = "en-GB";

const dateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
});
const shortDateFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
});
const monthFormat = new Intl.DateTimeFormat(LOCALE, { month: "short", year: "numeric" });
const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const relativeFormat = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
const numberFormat = new Intl.NumberFormat("en");
const compactFormat = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const moneyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const DAY_MS = 86_400_000;

/** Reads `YYYY-MM-DD` as a local day, so time zones can't shift it. */
export function parseDay(value: string): Date {
  return new Date(value.length === 10 ? `${value}T00:00:00` : value);
}

export function toDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}

/** `YYYY-MM` in local time. */
export const toMonth = (date: Date) => toDay(date).slice(0, 7);

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);

  return next;
}

/** Formats `YYYY-MM`. */
export const formatMonth = (value: string) => monthFormat.format(parseDay(`${value}-01`));
export const formatDate = (value: string) => dateFormat.format(parseDay(value));
export const formatShortDate = (value: string) =>
  shortDateFormat.format(parseDay(value));
/** Two days as one phrase. The first year is left out when both are the same. */
export function formatDateRange(from: string, to: string): string {
  if (!from) return to ? `Until ${formatDate(to)}` : "Any date";
  if (!to) return `From ${formatDate(from)}`;
  if (from === to) return formatDate(from);

  return `${from.slice(0, 4) === to.slice(0, 4) ? formatShortDate(from) : formatDate(from)} to ${formatDate(to)}`;
}

export const formatDateTime = (value: string) =>
  dateTimeFormat.format(new Date(value));
/** `HH:MM` in local time, as time inputs need it. */
export function toTime(date: Date): string {
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

export function formatTimeRange(startsAt: string, minutes: number): string {
  const start = new Date(startsAt);

  return `${toTime(start)} to ${toTime(new Date(start.getTime() + minutes * 60_000))}`;
}

export const isPast = (value: string) => new Date(value).getTime() <= Date.now();
export const formatNumber = (value: number) => numberFormat.format(value);
export const formatCompact = (value: number) => compactFormat.format(value);
export const formatMoney = (value: number) => moneyFormat.format(value);

/** Whole calendar days from today. Negative values are in the past. */
export function daysUntil(day: string): number {
  const today = parseDay(toDay(new Date()));

  return Math.round((parseDay(day).getTime() - today.getTime()) / DAY_MS);
}

export function formatDue(day: string): string {
  const days = daysUntil(day);

  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days < 0) return `${-days} ${days === -1 ? "day" : "days"} overdue`;
  if (days < 14) return `Due in ${days} days`;

  return `Due ${formatShortDate(day)}`;
}

export function formatRelative(value: string): string {
  const seconds = (new Date(value).getTime() - Date.now()) / 1000;
  const elapsed = Math.abs(seconds);

  if (elapsed < 60) return "just now";
  if (elapsed < 3600) return relativeFormat.format(Math.round(seconds / 60), "minute");
  if (elapsed < 86_400) return relativeFormat.format(Math.round(seconds / 3600), "hour");
  if (elapsed < 30 * 86_400) return relativeFormat.format(Math.round(seconds / 86_400), "day");

  return formatDate(value);
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;

  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${minutes / 60} h`;
}

export function percent(part: number, whole: number): number {
  return whole ? Math.round((part / whole) * 100) : 0;
}

export function plural(count: number, singular: string, many = `${singular}s`): string {
  return `${formatNumber(count)} ${count === 1 ? singular : many}`;
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 ** 2) return `${Math.round(bytes / 1024)} KB`;

  return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
}

/** A length of time in the largest unit that fits. */
export function formatHours(hours: number): string {
  if (hours < 1) return "Under 1 hour";
  if (hours < 36) return plural(Math.round(hours), "hour");

  return plural(Math.round(hours / 24), "day");
}

export const hoursSince = (value: string) => (Date.now() - Date.parse(value)) / 3_600_000;
