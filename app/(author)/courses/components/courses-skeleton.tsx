import { CardPageSkeleton, CourseContentSkeleton } from "@/components/feedback/page-skeletons";
import { HeaderRowSkeleton, TabsSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function CourseListSkeleton() {
  return (
    <>
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-10 w-28 shrink-0 rounded-lg" />
        ))}
      </div>
      <CardPageSkeleton actions={2} />
    </>
  );
}

export function CourseDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <HeaderRowSkeleton actions={1} />
      <TabsSkeleton />
      <CourseContentSkeleton />
    </div>
  );
}
