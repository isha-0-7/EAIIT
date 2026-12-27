"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

export interface Series<T> {
  key: keyof T & string;
  label: string;
  color: "chart-1" | "chart-2" | "chart-3" | "chart-4" | "chart-5";
}

interface TrendChartProps<T> {
  kind: "area" | "bar";
  title: string;
  data: readonly T[];
  xKey: keyof T & string;
  series: readonly Series<T>[];
  formatX: (value: string) => string;
  formatY?: (value: number) => string;
}

const AXIS_TEXT = { fill: "var(--muted-foreground)" };

/** Time series with a tooltip and a table for screen readers. */
export function TrendChart<T extends object>({
  kind,
  title,
  data,
  xKey,
  series,
  formatX,
  formatY = String,
}: TrendChartProps<T>) {
  const config: ChartConfig = Object.fromEntries(
    series.map(({ key, label, color }) => [key, { label, color: `var(--${color})` }]),
  );
  const rows = data.map(
    (row): Record<string, unknown> => Object.fromEntries(Object.entries(row)),
  );
  const Chart = kind === "area" ? AreaChart : BarChart;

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
          {series.length > 1 ? <ChartLegend itemSorter={null} content={<ChartLegendContent />} /> : null}
          {series.map(({ key }) =>
            kind === "area" ? (
              <Area
                key={key}
                dataKey={String(key)}
                isAnimationActive={false}
                type="monotone"
                stroke={`var(--color-${key})`}
                strokeWidth={2}
                fill={`var(--color-${key})`}
                fillOpacity={0.1}
                activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--popover)" }}
              />
            ) : (
              <Bar key={key} dataKey={String(key)} isAnimationActive={false} fill={`var(--color-${key})`} radius={[4, 4, 0, 0]} maxBarSize={20} />
            ),
          )}
        </Chart>
      </ChartContainer>
      {/* A wrapper, because browsers ignore the clipped size on a table. */}
      <div className="sr-only">
      <table>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">Period</th>
            {series.map(({ key, label }) => (
              <th key={key} scope="col">{label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={String(row[xKey])}>
              <th scope="row">{formatX(String(row[xKey]))}</th>
              {series.map(({ key }) => (
                <td key={key}>{formatY(Number(row[key]))}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </figure>
  );
}
