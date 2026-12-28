import { HeaderRowSkeleton, PanelSkeleton, RowsSkeleton, TabsSkeleton, TextSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function EditorSkeleton() {
  return (
    <div className="space-y-5">
      <HeaderRowSkeleton actions={2} />
      <Skeleton className="h-1.5 rounded-full" />
      <TabsSkeleton />
      <div className="grid items-start gap-5 lg:grid-cols-[19rem_minmax(0,1fr)]">
        <PanelSkeleton><RowsSkeleton rows={6} mediaClassName="size-6 rounded-md" /></PanelSkeleton>
        <div className="space-y-4">
          <Skeleton className="h-10 rounded-lg" />
          <div className="surface rounded-xl p-5 sm:p-8">
            <TextSkeleton lines={10} />
          </div>
        </div>
      </div>
    </div>
  );
}
