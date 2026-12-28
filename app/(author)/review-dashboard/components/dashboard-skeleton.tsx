import { ChartSkeleton, PanelSkeleton, RowsSkeleton, StatStripSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

import { STAT_COLUMNS, TOP_COLUMNS } from "./layout-columns";

export function DashboardSkeleton() {
  return (
    <div className="space-y-5">
      <div className={TOP_COLUMNS}>
        <PanelSkeleton>
          <Skeleton className="mt-8 h-16 w-36" />
          <Skeleton className="h-4 rounded-full" />
          <Skeleton className="h-4 w-56 max-w-full" />
        </PanelSkeleton>
        <PanelSkeleton><RowsSkeleton /></PanelSkeleton>
      </div>
      <StatStripSkeleton count={5} className={STAT_COLUMNS} />
      <PanelSkeleton><ChartSkeleton /></PanelSkeleton>
    </div>
  );
}
