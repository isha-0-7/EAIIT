import { CourseContentSkeleton, SplitSkeleton } from "@/components/feedback/page-skeletons";
import { HeaderRowSkeleton, PanelSkeleton, RowsSkeleton, TextSkeleton } from "@/components/feedback/skeletons";

export function ReviewQueueSkeleton() {
  return (
    <PanelSkeleton>
      <RowsSkeleton rows={3} mediaClassName="h-14 w-20 rounded-lg sm:h-16 sm:w-28" />
    </PanelSkeleton>
  );
}

export function CourseReviewSkeleton() {
  return (
    <div className="space-y-6">
      <HeaderRowSkeleton />
      <SplitSkeleton
        className="xl:grid-cols-[minmax(0,1fr)_22rem]"
        main={<CourseContentSkeleton />}
        side={
          <div className="space-y-6">
            <PanelSkeleton><TextSkeleton lines={4} /></PanelSkeleton>
            <PanelSkeleton><RowsSkeleton rows={2} /></PanelSkeleton>
          </div>
        }
      />
    </div>
  );
}
