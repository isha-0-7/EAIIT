"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { flushSync } from "react-dom";

import { Button } from "@/components/ui/button";
import type { DateRange } from "@/lib/utils/date-range";
import { addDays, formatDate, parseDay, toDay, toMonth } from "@/lib/utils/format";
import { useMediaQuery } from "@/lib/utils/use-media-query";

import { CalendarMonth } from "./calendar-month";

const KEY_STEPS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
const MONTH_STEPS: Partial<Record<string, number>> = { PageUp: -1, PageDown: 1 };

/** Moves a `YYYY-MM` month. */
function shiftMonth(month: string, by: number): string {
  const date = parseDay(`${month}-01`);
  return toMonth(new Date(date.getFullYear(), date.getMonth() + by, 1));
}

/** The same day in another month, or that month's last day. */
function shiftDayByMonth(day: string, by: number): string {
  const month = shiftMonth(day.slice(0, 7), by);
  const last = toDay(addDays(parseDay(`${shiftMonth(month, 1)}-01`), -1));
  return day.slice(8) > last.slice(8) ? last : `${month}${day.slice(7)}`;
}

interface RangeCalendarProps {
  value: DateRange;
  min?: string;
  max?: string;
  /** Called once both days are chosen, earliest first. */
  onChange: (range: DateRange) => void;
}

/** Two months side by side, or one on a phone. The first click starts a range and the second one ends it. */
export function RangeCalendar({ value, min = "", max = "", onChange }: RangeCalendarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const count = useMediaQuery("(min-width: 40rem)") ? 2 : 1;
  const [today] = useState(() => toDay(new Date()));
  const clamp = (day: string) => (max && day > max ? max : min && day < min ? min : day);
  const [active, setActive] = useState(() => clamp(value.from || value.to || today));
  const [first, setFirst] = useState(() => active.slice(0, 7));
  const [start, setStart] = useState("");
  const [preview, setPreview] = useState("");

  // Keeps the last month in view instead of an empty one after it.
  const latest = max ? shiftMonth(max.slice(0, 7), 1 - count) : "";
  const shown = latest && first > latest ? latest : first;
  const months = Array.from({ length: count }, (_, i) => shiftMonth(shown, i));
  const lastShown = months.at(-1) ?? shown;
  const end = preview || start;
  const range = start ? { from: start < end ? start : end, to: start < end ? end : start } : value;
  // One day can always be reached with the Tab key.
  const tabStop = months.includes(active.slice(0, 7)) ? active : clamp(`${shown}-01`);

  const choose = (day: string) => {
    setActive(day);
    if (!start) return setStart(day);
    setStart("");
    setPreview("");
    onChange(day < start ? { from: day, to: start } : { from: start, to: day });
  };

  const handleKey = (event: React.KeyboardEvent) => {
    const step = KEY_STEPS[event.key];
    const monthStep = MONTH_STEPS[event.key];
    if (step === undefined && monthStep === undefined) return;
    event.preventDefault();
    const day = clamp(step === undefined ? shiftDayByMonth(tabStop, monthStep ?? 0) : toDay(addDays(parseDay(tabStop), step)));
    const month = day.slice(0, 7);
    // The day has to be on the page before it can take the focus.
    flushSync(() => {
      setActive(day);
      if (start) setPreview(day);
      if (month < shown) setFirst(month);
      if (month > lastShown) setFirst(shiftMonth(month, 1 - count));
    });
    ref.current?.querySelector<HTMLElement>(`[data-day="${day}"]`)?.focus();
  };

  return (
    <div ref={ref} className="relative" onKeyDown={handleKey} onMouseLeave={() => setPreview("")}>
      <Button type="button" variant="ghost" size="icon" aria-label="Previous month" className="absolute top-0 left-0 z-10 size-9" disabled={Boolean(min) && shown <= min.slice(0, 7)} onClick={() => setFirst(shiftMonth(shown, -1))}>
        <ChevronLeft />
      </Button>
      <Button type="button" variant="ghost" size="icon" aria-label="Next month" className="absolute top-0 right-0 z-10 size-9" disabled={Boolean(max) && lastShown >= max.slice(0, 7)} onClick={() => setFirst(shiftMonth(shown, 1))}>
        <ChevronRight />
      </Button>
      <div className="flex justify-center gap-6">
        {months.map((month) => (
          <CalendarMonth key={month} month={month} range={range} today={today} tabStop={tabStop} isDisabled={(day) => clamp(day) !== day} onChoose={choose} onPreview={(day) => setPreview(start ? day : "")} />
        ))}
      </div>
      <p aria-live="polite" className="mt-3 text-center text-xs text-muted-foreground">
        {start ? `From ${formatDate(start)}. Now choose the last day.` : "Choose the first day."}
      </p>
    </div>
  );
}
