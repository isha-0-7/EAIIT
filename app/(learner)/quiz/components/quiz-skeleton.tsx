import { HeaderRowSkeleton, TextSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function QuizSkeleton() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <HeaderRowSkeleton />
      <div className="surface space-y-6 rounded-xl p-5 sm:p-8">
        <TextSkeleton lines={2} />
        <div className="grid grid-cols-3 gap-4">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>
    </div>
  );
}
