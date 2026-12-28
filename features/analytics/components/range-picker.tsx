import { CalendarDays } from "lucide-react";

import { DateRangePicker } from "@/components/data-entry/date-range-picker";
import { cn } from "@/lib/utils";
import { RANGE_PRESETS, type DateRange } from "@/lib/utils/date-range";
import { toDay } from "@/lib/utils/format";

import { CUSTOM, type HistoryRangeState } from "../use-history-range";

const pill = (isActive: boolean) =>
  cn(
    "inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
    isActive ? "border-transparent bg-button text-button-foreground" : "bg-card hover:border-primary-strong/50 hover:bg-primary-soft",
  );

/** Common timelines, and a calendar for any other one. `shown` is what the charts show now. */
export function RangePicker({ range, shown }: { range: HistoryRangeState; shown: DateRange }) {
  const isCustom = range.selected === CUSTOM;

  return (
    <div role="group" aria-label="Timeline" className="-mx-4 flex gap-2 overflow-x-auto scrollbar-none px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {RANGE_PRESETS.map(({ id, label }) => (
        <button key={id} type="button" aria-pressed={range.selected === id} className={pill(range.selected === id)} onClick={() => range.setPreset(id)}>
          {label}
        </button>
      ))}
      <DateRangePicker label="Custom range" value={shown} max={toDay(range.today)} onChange={range.setCustom} trigger={<button type="button" aria-pressed={isCustom} className={pill(isCustom)} />}>
        <CalendarDays aria-hidden className="size-4" /> Custom range
      </DateRangePicker>
    </div>
  );
}
