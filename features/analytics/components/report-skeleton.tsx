import { ChartSkeleton, FilterBarSkeleton, PanelSkeleton, StatStripSkeleton, TableSkeleton, TabsSkeleton } from "@/components/feedback/skeletons";

export function ReportSkeleton() {
  return (
    <div className="space-y-6">
      <StatStripSkeleton className="grid-cols-2 lg:grid-cols-4" />
      <PanelSkeleton><ChartSkeleton /></PanelSkeleton>
      <TabsSkeleton className="w-52" />
      <div className="surface overflow-hidden rounded-xl">
        <TableSkeleton columns={4} />
      </div>
    </div>
  );
}

/** The report with the filters above it. */
export function ReportPageSkeleton() {
  return (
    <>
      <FilterBarSkeleton hasSearch={false} filters={3} />
      <ReportSkeleton />
    </>
  );
}
