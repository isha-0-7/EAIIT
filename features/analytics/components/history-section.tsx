import type { UseQueryResult } from "@tanstack/react-query";

import { SelectFilter } from "@/components/data-entry/filters";
import { QueryView } from "@/components/feedback/query-view";
import { ChartSkeleton, PanelSkeleton } from "@/components/feedback/skeletons";
import { cn } from "@/lib/utils";
import type { HistoryUnit } from "@/lib/utils/date-range";
import { formatDateRange, formatMonth, formatShortDate } from "@/lib/utils/format";
import type { HistoryRange } from "@/lib/validations/reporting";

import type { HistoryRangeState } from "../use-history-range";
import { RangePicker } from "./range-picker";

const UNITS = [
  { value: "day", label: "By day" },
  { value: "week", label: "By week" },
  { value: "month", label: "By month" },
  { value: "year", label: "By year" },
];

/** Labels a period by its first day. */
export function formatPeriod(period: string, unit: HistoryUnit): string {
  if (unit === "year") return period.slice(0, 4);

  return unit === "month" ? formatMonth(period.slice(0, 7)) : formatShortDate(period);
}

/** A line needs two points. Many narrow bars are hard to read. */
export const pickKind = (periods: readonly unknown[]) => (periods.length > 45 ? "area" : "bar");

interface HistorySectionProps<T> {
  range: HistoryRangeState;
  query: UseQueryResult<T>;
  children: (data: T) => React.ReactNode;
}

/** How things changed over time. The timeline applies to every chart below it. */
export function HistorySection<T extends HistoryRange>({ range, query, children }: HistorySectionProps<T>) {
  const { from, to } = range.params;
  // Only the server knows where "All time" begins.
  const shown = { from: from || (query.data?.from ?? ""), to: to || (query.data?.to ?? "") };

  return (
    <section aria-labelledby="history" className="space-y-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id="history" className="text-base leading-snug font-semibold">History</h2>
            <p aria-live="polite" className="text-sm font-medium text-primary-ink">{shown.from ? formatDateRange(shown.from, shown.to) : null}</p>
          </div>
          <SelectFilter label="Group by" allLabel="Automatic grouping" options={UNITS} value={range.unit} onChange={range.setUnit} />
        </div>
        <RangePicker range={range} shown={shown} />
      </div>
      <QueryView query={query} skeleton={<PanelSkeleton><ChartSkeleton /></PanelSkeleton>}>
        {(data) => <div className={cn("space-y-5 transition-opacity", query.isPlaceholderData && "opacity-60")}>{children(data)}</div>}
      </QueryView>
    </section>
  );
}
