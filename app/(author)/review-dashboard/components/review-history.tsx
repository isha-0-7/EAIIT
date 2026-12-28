"use client";

import { TrendChart } from "@/components/data-display/trend-chart";
import { Panel } from "@/components/design-system/panel";
import { formatPeriod, HistorySection, pickKind } from "@/features/analytics/components/history-section";
import { useHistoryRange } from "@/features/analytics/use-history-range";
import type { ReviewHistory as History } from "@/lib/validations/team";

import { useReviewHistory } from "../data/queries";

const round = (hours: number | null) => (hours === null ? null : Math.round(hours * 10) / 10);

export function ReviewHistory() {
  const range = useHistoryRange();
  const query = useReviewHistory(range.params);

  return (
    <HistorySection range={range} query={query}>
      {(history) => <Charts history={history} />}
    </HistorySection>
  );
}

function Charts({ history: { periods, unit } }: { history: History }) {
  const formatX = (period: string) => formatPeriod(period, unit);
  const rows = periods.map((row) => ({ ...row, averageHours: round(row.averageHours) }));

  return (
    <>
      <Panel title="Reviews" description={`Courses sent to you and what you decided, in each ${unit}. Select a name below the chart to see only that one.`}>
        <TrendChart
          kind={periods.length > 45 ? "line" : "bar"}
          title={`Reviews in each ${unit}`}
          data={periods}
          xKey="period"
          series={[
            { key: "submitted", label: "Submitted", color: "chart-2" },
            { key: "approved", label: "Approved", color: "chart-1" },
            { key: "sentBack", label: "Sent back", color: "chart-3", isDashed: true },
          ]}
          formatX={formatX}
        />
      </Panel>
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Average review time" description={`Hours from submission to your decision, in each ${unit}`}>
          <TrendChart kind="bar" title={`Average review time in hours, in each ${unit}`} data={rows} xKey="period" series={[{ key: "averageHours", label: "Hours", color: "chart-1" }]} formatX={formatX} />
        </Panel>
        <Panel title="Waiting" description={`Courses still waiting for you at the end of each ${unit}`}>
          <TrendChart kind={pickKind(periods)} title={`Courses waiting at the end of each ${unit}`} data={periods} xKey="period" series={[{ key: "waiting", label: "Waiting", color: "chart-1" }]} formatX={formatX} />
        </Panel>
      </div>
    </>
  );
}
