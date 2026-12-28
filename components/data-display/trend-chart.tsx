"use client";

import { useState } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

export interface Series<T> {
  key: keyof T & string;
  label: string;
  color: "chart-1" | "chart-2" | "chart-3" | "chart-4";
  /** Sets a line apart without its color. */
  isDashed?: boolean;
}

interface TrendChartProps<T> {
  /** `line` suits several series, because their fills would cover each other. */
  kind: "area" | "line" | "bar";
  title: string;
  data: readonly T[];
  xKey: keyof T & string;
  series: readonly Series<T>[];
  formatX: (value: string) => string;
  formatY?: (value: number) => string;
}

const SWATCHES: Record<Series<never>["color"], string> = {
  "chart-1": "border-chart-1",
  "chart-2": "border-chart-2",
  "chart-3": "border-chart-3",
  "chart-4": "border-chart-4",
};

const AXIS_TEXT = { fill: "var(--muted-foreground)" };

/** Time series with a tooltip, a legend that shows one series at a time, and a table for screen readers. */
export function TrendChart<T extends object>({
  kind,
  title,
  data,
  xKey,
  series,
  formatX,
  formatY = String,
}: TrendChartProps<T>) {
  const [only, setOnly] = useState<string | null>(null);
  const shown = series.filter(({ key }) => only === null || key === only);

  const config: ChartConfig = Object.fromEntries(
    series.map(({ key, label, color }) => [key, { label, color: `var(--${color})` }]),
  );
  const rows = data.map(
    (row): Record<string, unknown> => Object.fromEntries(Object.entries(row)),
  );
  const Chart = kind === "bar" ? BarChart : AreaChart;

  return (
    <figure aria-label={title} className="relative">
      <ChartContainer config={config} className="aspect-auto h-60 w-full sm:h-64" aria-hidden>
        <Chart data={rows} accessibilityLayer={false} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={2} barCategoryGap="22%">
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis
            dataKey={String(xKey)}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TEXT}
            tickMargin={10}
            minTickGap={28}
            tickFormatter={(value) => formatX(String(value))}
          />
          <YAxis
            width={44}
            tickLine={false}
            axisLine={false}
            tick={AXIS_TEXT}
            allowDecimals={false}
            tickFormatter={(value) => formatY(Number(value))}
          />
          <ChartTooltip
            content={<ChartTooltipContent labelFormatter={(_, payload) => formatX(String((payload[0]?.payload as Record<string, unknown> | undefined)?.[xKey] ?? ""))} />}
          />
          {shown.map(({ key, isDashed }) =>
            kind === "bar" ? (
              <Bar key={key} dataKey={String(key)} isAnimationActive={false} fill={`var(--color-${key})`} radius={[4, 4, 0, 0]} maxBarSize={20} />
            ) : (
              <Area
                key={key}
                dataKey={String(key)}
                isAnimationActive={false}
                type="monotone"
                stroke={`var(--color-${key})`}
                strokeWidth={2}
                {...(isDashed && { strokeDasharray: "6 4" })}
                fill={`var(--color-${key})`}
                fillOpacity={kind === "area" ? 0.1 : 0}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--popover)" }}
              />
            ),
          )}
        </Chart>
      </ChartContainer>
      {series.length > 1 ? (
        <div role="group" aria-label="Show only" className="mt-2 flex flex-wrap justify-center gap-1">
          {series.map(({ key, label, color, isDashed }) => {
            const isOnly = key === only;
            const isShown = only === null || isOnly;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={isOnly}
                // A second click brings the others back.
                onClick={() => setOnly(isOnly ? null : key)}
                className={cn("flex min-h-8 cursor-pointer items-center gap-2 rounded-md px-2.5 text-xs font-medium outline-none hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50", isOnly && "bg-primary-soft text-primary-ink", !isShown && "text-muted-foreground")}
              >
                <span aria-hidden className={cn("w-4 border-t-[3px]", SWATCHES[color], isDashed && kind !== "bar" && "border-dashed", !isShown && "opacity-40")} />
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
      {/* A wrapper, because browsers ignore the clipped size on a table. */}
      <div className="sr-only">
      <table>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {shown.map(({ key, label }) => (
              <th key={key} scope="col">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row[xKey])}>
              <th scope="row">{formatX(String(row[xKey]))}</th>
              {shown.map(({ key }) => (
                <td key={key}>{row[key] === null ? "None" : formatY(Number(row[key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}
