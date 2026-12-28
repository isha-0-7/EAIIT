import { TrendChart } from "@/components/data-display/trend-chart";
import { Panel } from "@/components/design-system/panel";
import { formatPeriod } from "@/features/analytics/components/history-section";
import type { History } from "@/lib/validations/reporting";

export function TrendPanel({ history: { periods, unit } }: { history: History }) {
  return (
    <Panel title="Learning trend" description={`Where all assignments stood at the end of each ${unit}. Pending ones are started, but not completed. Select a name below the chart to see only that one.`}>
      <TrendChart
        // A single period would be one point, which a line can't show.
        kind={periods.length > 1 ? "line" : "bar"}
        title={`Assignments at the end of each ${unit}`}
        data={periods}
        xKey="period"
        series={[
          { key: "assigned", label: "Assigned", color: "chart-2" },
          { key: "completed", label: "Completed", color: "chart-1" },
          { key: "pending", label: "Pending", color: "chart-3", isDashed: true },
          { key: "notStarted", label: "Not started", color: "chart-4", isDashed: true },
        ]}
        formatX={(period) => formatPeriod(period, unit)}
      />
    </Panel>
  );
}
