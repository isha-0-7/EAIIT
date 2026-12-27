import { TrendChart } from "@/components/data-display/trend-chart";
import { Panel } from "@/components/design-system/panel";
import { formatShortDate } from "@/lib/utils/format";
import type { Dashboard } from "@/lib/validations/reporting";

export function TrendPanel({ trend }: { trend: Dashboard["trend"] }) {
  return (
    <Panel title="Learning trend" description="Courses assigned and completed per week, for the past 12 weeks">
      <TrendChart
        kind="area"
        title="Assignments and completions per week"
        data={trend}
        xKey="week"
        series={[
          { key: "assigned", label: "Assigned", color: "chart-2" },
          { key: "completed", label: "Completed", color: "chart-1" },
        ]}
        formatX={formatShortDate}
      />
    </Panel>
  );
}
