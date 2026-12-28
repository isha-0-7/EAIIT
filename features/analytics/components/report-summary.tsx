import { CircleCheck, Clock, ListChecks, Timer } from "lucide-react";

import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { TrendChart } from "@/components/data-display/trend-chart";
import { Panel } from "@/components/design-system/panel";
import { formatNumber, formatShortDate, percent } from "@/lib/utils/format";
import type { CompletionReport } from "@/lib/validations/reporting";

export function ReportSummary({ report }: { report: CompletionReport }) {
  const { totals, timeline } = report;

  return (
    <>
      <StatStrip className="grid-cols-2 lg:grid-cols-4">
        <StatCard label="Completion rate" value={`${percent(totals.completed, totals.assigned)}%`} detail={`${formatNumber(totals.completed)} of ${formatNumber(totals.assigned)}`} icon={CircleCheck} />
        <StatCard label="On time" value={`${percent(totals.onTime, totals.completed)}%`} detail="Of completed assignments" icon={Timer} tone="success" />
        <StatCard label="In progress" value={formatNumber(totals.inProgress)} detail={`${formatNumber(totals.notStarted)} not started`} icon={ListChecks} tone="warning" />
        <StatCard label="Overdue" value={formatNumber(totals.overdue)} detail="Past the due date" icon={Clock} tone={totals.overdue ? "critical" : "success"} />
      </StatStrip>
      <Panel title="Completion against due dates" description="Assignments by the week they were due, and how many of them are done">
        <TrendChart
          kind="bar"
          title="Assignments due and completed, by due week"
          data={timeline}
          xKey="week"
          series={[
            { key: "due", label: "Due", color: "chart-2" },
            { key: "completed", label: "Completed", color: "chart-1" },
          ]}
          formatX={formatShortDate}
        />
      </Panel>
    </>
  );
}
