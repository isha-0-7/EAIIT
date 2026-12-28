"use client";

import { CalendarDays } from "lucide-react";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import type { DateRange } from "@/lib/utils/date-range";
import { formatDateRange } from "@/lib/utils/format";

import { RangeCalendar } from "./range-calendar";

interface DateRangePickerProps {
  label: string;
  value: DateRange;
  min?: string;
  max?: string;
  onChange: (range: DateRange) => void;
  /** The element that opens the calendar. */
  trigger: React.ReactElement;
  /** Offers to remove both days. */
  isClearable?: boolean;
  children: React.ReactNode;
}

/** The one calendar for choosing a range of dates. It closes once both days are chosen. */
export function DateRangePicker({ label, value, min, max, onChange, trigger, isClearable = false, children }: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const apply = (range: DateRange) => {
    onChange(range);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger render={trigger}>{children}</PopoverTrigger>
      <PopoverContent align="end" aria-label={label} className="w-auto max-w-[calc(100vw-1rem)] rounded-xl p-4">
        <RangeCalendar value={value} {...(min && { min })} {...(max && { max })} onChange={apply} />
        {isClearable && (value.from || value.to) ? (
          <Button variant="ghost" onClick={() => apply({ from: "", to: "" })}>Clear dates</Button>
        ) : null}
      </PopoverContent>
    </Popover>
  );
}

type DateRangeFilterProps = Pick<DateRangePickerProps, "label" | "value" | "min" | "max" | "onChange">;

/** A range of dates in a `FilterBar`. */
export function DateRangeFilter(props: DateRangeFilterProps) {
  const { label, value } = props;
  const text = formatDateRange(value.from, value.to);

  return (
    <DateRangePicker
      {...props}
      isClearable
      trigger={<Button variant="outline" aria-label={`${label}: ${text}`} className="col-span-2 justify-start border-input bg-field font-normal" />}
    >
      <CalendarDays aria-hidden className="text-muted-foreground" />
      <span className="text-muted-foreground">{label}</span>
      {text}
    </DateRangePicker>
  );
}
