import { ChartSkeleton, PanelSkeleton, RowsSkeleton, StatStripSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

const COLUMNS = "grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]";

export function OverviewSkeleton() {
  return (
    <div className="space-y-5">
      <div className={COLUMNS}>
        <PanelSkeleton actions={2}>
          <Skeleton className="mt-8 h-16 w-36" />
          <Skeleton className="h-4 rounded-full" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </PanelSkeleton>
        <PanelSkeleton><RowsSkeleton /></PanelSkeleton>
      </div>
      <StatStripSkeleton count={8} className="grid-cols-2 md:grid-cols-4" />
      <div className={COLUMNS}>
        <PanelSkeleton><ChartSkeleton /></PanelSkeleton>
        <PanelSkeleton actions={1}><RowsSkeleton mediaClassName="size-8 rounded-full" /></PanelSkeleton>
      </div>
    </div>
  );
}
