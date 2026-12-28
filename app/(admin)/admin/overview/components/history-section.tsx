"use client";

import { TrendChart } from "@/components/data-display/trend-chart";
import { Panel } from "@/components/design-system/panel";
import { formatPeriod, HistorySection, pickKind } from "@/features/analytics/components/history-section";
import { useHistoryRange } from "@/features/analytics/use-history-range";
import type { HistoryUnit } from "@/lib/utils/date-range";
import type { History } from "@/lib/validations/reporting";

import { useHistory } from "../data/queries";
import { TrendPanel } from "./trend-panel";

type Measure = "learners" | "activeUsers" | "newAssignments" | "publishedCourses";

const MEASURES: { key: Measure; label: string; describe: (unit: HistoryUnit) => string }[] = [
  { key: "learners", label: "Learners", describe: (unit) => `Total at the end of each ${unit}` },
  { key: "activeUsers", label: "Active users", describe: (unit) => `People who used EAIIT in each ${unit}` },
  { key: "newAssignments", label: "Assignments", describe: (unit) => `Courses assigned in each ${unit}` },
  { key: "publishedCourses", label: "Published courses", describe: (unit) => `Total at the end of each ${unit}` },
];

export function OverviewHistory() {
  const range = useHistoryRange();
  const query = useHistory(range.params);

  return (
    <HistorySection range={range} query={query}>
      {(history) => (
        <>
          <TrendPanel history={history} />
          <div className="grid gap-5 lg:grid-cols-2">
            {MEASURES.map(({ key, label, describe }) => (
              <MeasurePanel key={key} measure={key} label={label} description={describe(history.unit)} history={history} />
            ))}
          </div>
        </>
      )}
    </HistorySection>
  );
}

interface MeasurePanelProps {
  measure: Measure;
  label: string;
  description: string;
  history: History;
}

function MeasurePanel({ measure, label, description, history: { periods, unit } }: MeasurePanelProps) {
  return (
    <Panel title={label} description={description}>
      <TrendChart kind={pickKind(periods)} title={`${label}. ${description}`} data={periods} xKey="period" series={[{ key: measure, label, color: "chart-1" }]} formatX={(period) => formatPeriod(period, unit)} />
    </Panel>
  );
}
