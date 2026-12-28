import { CardPageSkeleton, SplitSkeleton } from "@/components/feedback/page-skeletons";
import { HeaderRowSkeleton, PanelSkeleton, RowsSkeleton } from "@/components/feedback/skeletons";

export function CohortListSkeleton() {
  return <CardPageSkeleton hasSearch={false} filters={0} actions={1} cards={4} />;
}

export function CohortDetailsSkeleton() {
  return (
    <>
      <HeaderRowSkeleton actions={2} />
      <SplitSkeleton className="gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" main={<PanelSkeleton actions={1}><RowsSkeleton /></PanelSkeleton>} />
    </>
  );
}
