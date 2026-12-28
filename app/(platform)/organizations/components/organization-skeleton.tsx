import { SplitSkeleton } from "@/components/feedback/page-skeletons";
import { HeaderRowSkeleton, StatStripSkeleton } from "@/components/feedback/skeletons";

export function OrganizationSkeleton() {
  return (
    <div className="space-y-6">
      <HeaderRowSkeleton actions={2} />
      <StatStripSkeleton count={3} className="grid-cols-1 sm:grid-cols-3" />
      <SplitSkeleton className="lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" />
    </div>
  );
}
