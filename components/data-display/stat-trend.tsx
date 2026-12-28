import { ArrowDown, ArrowUp, Minus } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/utils/format";
import { TREND_DAYS } from "@/lib/utils/trend";

const WIDTH = 80;
const HEIGHT = 24;
const INSET = 3;

export interface StatTrendProps {
  /** Evenly spaced over the past 30 days, ending today. Null where there was nothing to measure. */
  points: readonly (number | null)[];
  /** Which direction is good news. Without it, a change is neither good nor bad. */
  better?: "up" | "down";
  /** Formats the size of the change, without its sign. */
  format?: (size: number) => string;
}

/** How a number changed in 30 days: a small line, and the difference in words. */
export function StatTrend({ points, better, format = formatNumber }: StatTrendProps) {
  const known = points.filter((point) => point !== null);
  const [first, last] = [points[0], points.at(-1)];
  if (typeof first !== "number" || typeof last !== "number") {
    return <span className="mt-3 block text-xs text-muted-foreground">No trend yet</span>;
  }

  const change = Math.round(last - first);
  const Icon = change > 0 ? ArrowUp : change < 0 ? ArrowDown : Minus;
  const tone = !change || !better ? "text-muted-foreground" : change > 0 === (better === "up") ? "text-success" : "text-critical";

  return (
    <span className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
      <span className={cn("flex items-center gap-1 text-xs font-semibold whitespace-nowrap", tone)}>
        <Icon aria-hidden className="size-3.5 shrink-0" />
        {change ? `${change > 0 ? "+" : "−"}${format(Math.abs(change))} in ${TREND_DAYS} days` : `Same as ${TREND_DAYS} days ago`}
      </span>
      <Sparkline points={points} min={Math.min(...known)} max={Math.max(...known)} />
    </span>
  );
}

function Sparkline({ points, min, max }: { points: readonly (number | null)[]; min: number; max: number }) {
  const place = (value: number, i: number) => {
    const y = max === min ? HEIGHT / 2 : HEIGHT - INSET - ((value - min) / (max - min)) * (HEIGHT - 2 * INSET);
    return { x: INSET + (i / (points.length - 1)) * (WIDTH - 2 * INSET), y };
  };
  const dots = points.flatMap((point, i) => (point === null ? [] : [place(point, i)]));
  const end = dots.at(-1);

  return (
    <svg aria-hidden viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="h-6 w-20 shrink-0 overflow-visible text-chart-1">
      <polyline points={dots.map(({ x, y }) => `${x},${y}`).join(" ")} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
      {end ? <circle cx={end.x} cy={end.y} r={2.5} fill="currentColor" /> : null}
    </svg>
  );
}
