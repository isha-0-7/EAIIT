import { CardGridSkeleton, TabsSkeleton } from "@/components/feedback/skeletons";

export function MyLearningSkeleton() {
  return (
    <div className="space-y-5">
      <TabsSkeleton />
      <CardGridSkeleton count={4} />
    </div>
  );
}
