import { cn } from "@/lib/utils";
import type { DateRange } from "@/lib/utils/date-range";
import { addDays, formatDate, formatMonth, parseDay, toDay } from "@/lib/utils/format";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** The weeks that a `YYYY-MM` month touches, from Sunday to Saturday. */
function getWeeks(month: string): string[][] {
  const first = parseDay(`${month}-01`);
  const start = addDays(first, -first.getDay());
  const days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();

  return Array.from({ length: Math.ceil((first.getDay() + days) / 7) }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => toDay(addDays(start, week * 7 + day))),
  );
}

interface CalendarMonthProps {
  month: string;
  range: DateRange;
  today: string;
  /** The one day in the calendar that the Tab key stops at. */
  tabStop: string;
  isDisabled: (day: string) => boolean;
  onChoose: (day: string) => void;
  onPreview: (day: string) => void;
}

export function CalendarMonth({ month, range, today, tabStop, isDisabled, onChoose, onPreview }: CalendarMonthProps) {
  return (
    <table role="grid" aria-label={formatMonth(month)} aria-multiselectable className="border-separate border-spacing-x-0 border-spacing-y-1">
      <caption className="mb-1 h-9 text-sm leading-9 font-semibold">{formatMonth(month)}</caption>
      <thead>
        <tr>
          {WEEKDAYS.map((name) => (
            <th key={name} scope="col" abbr={name} className="h-8 w-9 text-xs font-medium text-muted-foreground">{name.slice(0, 2)}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {getWeeks(month).map((week) => (
          <tr key={week[0]}>
            {week.map((day) => {
              if (day.slice(0, 7) !== month) {
                return <td key={day} aria-hidden className="size-9 p-0 text-center text-sm text-muted-foreground/40">{Number(day.slice(8))}</td>;
              }
              const isStart = day === range.from;
              const isEnd = day === range.to;
              const isInside = Boolean(range.from && range.to) && day >= range.from && day <= range.to;
              const isEdge = isStart || isEnd;
              return (
                <td key={day} role="gridcell" aria-selected={isInside || isEdge} className={cn("p-0", isInside && "bg-primary-soft", isStart && "rounded-l-lg", isEnd && "rounded-r-lg")}>
                  <button
                    type="button"
                    data-day={day}
                    aria-label={formatDate(day)}
                    aria-current={day === today ? "date" : undefined}
                    tabIndex={day === tabStop ? 0 : -1}
                    disabled={isDisabled(day)}
                    onClick={() => onChoose(day)}
                    onMouseEnter={() => onPreview(day)}
                    className={cn(
                      "grid size-9 cursor-pointer place-items-center rounded-lg text-sm tabular-nums outline-none focus-visible:ring-3 focus-visible:ring-ring/60 disabled:cursor-default disabled:text-muted-foreground/50",
                      isEdge ? "bg-button font-semibold text-button-foreground" : "enabled:hover:bg-accent",
                      day === today && !isEdge && "font-bold text-primary-ink underline underline-offset-4",
                    )}
                  >
                    {Number(day.slice(8))}
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
