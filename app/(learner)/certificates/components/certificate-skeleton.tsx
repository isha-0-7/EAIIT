import { HeaderRowSkeleton } from "@/components/feedback/skeletons";
import { Skeleton } from "@/components/ui/skeleton";

export function CertificateSkeleton() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <HeaderRowSkeleton actions={2} />
      <div className="surface flex aspect-[1.414] flex-col items-center justify-center gap-5 rounded-xl p-8">
        <Skeleton className="size-14 rounded-full" />
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-9 w-3/5" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-6 w-2/5" />
      </div>
    </div>
  );
}
