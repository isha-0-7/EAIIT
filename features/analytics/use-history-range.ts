"use client";

import { useState } from "react";

import { HISTORY_UNITS, RANGE_PRESETS, type DateRange, type HistoryUnit } from "@/lib/utils/date-range";
import { useUrlState } from "@/lib/utils/use-url-state";
import { dayDate } from "@/lib/validations/common";

export const CUSTOM = "custom";
const DEFAULT = "12m";

const readDay = (value: string) => (dayDate.safeParse(value).success ? value : "");

/** The timeline that a history shows, kept in the URL. */
export function useHistoryRange() {
  const { get, set } = useUrlState();
  const [today] = useState(() => new Date());
  const custom = { from: readDay(get("from")), to: readDay(get("to")) };
  const isCustom = get("range") === CUSTOM && Boolean(custom.from && custom.to);
  const preset = RANGE_PRESETS.find(({ id }) => id === get("range")) ?? RANGE_PRESETS.find(({ id }) => id === DEFAULT);
  const dates: DateRange = isCustom || !preset ? custom : preset.getRange(today);
  /** Empty lets the server choose one that fits. */
  const unit: HistoryUnit | "" = HISTORY_UNITS.find((value) => value === get("unit")) ?? "";

  return {
    today,
    selected: isCustom ? CUSTOM : (preset?.id ?? DEFAULT),
    unit,
    params: { ...dates, unit },
    setPreset: (id: string) => set({ range: id === DEFAULT ? "" : id, from: "", to: "", unit: "" }),
    setCustom: (range: DateRange) => set({ range: CUSTOM, ...range, unit: "" }),
    setUnit: (value: string) => set({ unit: value }),
  };
}

export type HistoryRangeState = ReturnType<typeof useHistoryRange>;
