import { HeaderRowSkeleton, RowsSkeleton, TextSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function PlayerSkeleton() {
  return (
    <div className="space-y-5">
      <HeaderRowSkeleton actions={1} />
      <div className="grid items-start gap-5 [--player-height:calc(100dvh-10.75rem)] lg:grid-cols-[20rem_minmax(0,1fr)]">
        <div className="surface overflow-hidden rounded-xl lg:h-(--player-height)">
          <Skeleton className="h-24 rounded-none" />
          <div className="hidden p-5 lg:block">
            <RowsSkeleton rows={6} mediaClassName="size-6 rounded-full" />
          </div>
          <Skeleton className="m-4 h-9 lg:hidden" />
        </div>
        <div className="surface flex flex-col rounded-xl lg:h-(--player-height)">
          <div className="flex-1 px-5 py-6 sm:p-8 xl:px-10">
            <Skeleton className="h-8 w-2/5" />
            <Skeleton className="mt-3 mb-8 h-4 w-36" />
            <TextSkeleton lines={8} />
          </div>
          <div className="flex justify-between border-t px-5 py-4 sm:px-8">
            <Skeleton className="h-10 w-28 rounded-lg" />
            <Skeleton className="h-10 w-28 rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  );
}
