import { CardGridSkeleton, PanelSkeleton, RowsSkeleton, StatStripSkeleton, TextSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function HomeSkeleton() {
  return (
    <div className="space-y-8">
      <div className="surface grid overflow-hidden rounded-3xl md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)]">
        <Skeleton className="aspect-[5/2] rounded-none md:aspect-auto md:min-h-72" />
        <div className="flex flex-col justify-center gap-5 p-5 sm:p-8">
          <Skeleton className="h-6 w-28 rounded-full" />
          <Skeleton className="h-7 w-3/4" />
          <TextSkeleton lines={2} />
          <Skeleton className="h-2 rounded-full" />
          <Skeleton className="h-10 w-full rounded-lg sm:w-36" />
        </div>
      </div>
      <StatStripSkeleton className="grid-cols-2 lg:grid-cols-4" />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="flex h-8 items-center justify-between">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-8 w-18 rounded-lg" />
          </div>
          <CardGridSkeleton count={3} className="lg:grid-cols-2 xl:grid-cols-3" />
        </div>
        <div className="space-y-6">
          <PanelSkeleton><RowsSkeleton rows={1} /></PanelSkeleton>
          <PanelSkeleton><RowsSkeleton rows={3} /></PanelSkeleton>
        </div>
      </div>
    </div>
  );
}
