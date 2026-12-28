import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

import {
  CardGridSkeleton,
  FilterBarSkeleton,
  FormSkeleton,
  PanelSkeleton,
  RowsSkeleton,
  TableSkeleton,
  TextSkeleton,
} from "./skeletons";

/* Layouts that several pages share. A page with a layout of its own has its skeleton in its `components/`. */

interface ListSkeletonProps {
  hasSearch?: boolean;
  filters?: number;
  actions?: number;
}

export function CardPageSkeleton({ cards, ...props }: ListSkeletonProps & { cards?: number }) {
  return (
    <>
      <FilterBarSkeleton {...props} />
      <CardGridSkeleton {...(cards !== undefined && { count: cards })} />
    </>
  );
}

export function TablePageSkeleton({ columns, ...props }: ListSkeletonProps & { columns?: number }) {
  return (
    <>
      <FilterBarSkeleton {...props} />
      <div className="surface overflow-hidden rounded-xl">
        <TableSkeleton {...(columns !== undefined && { columns })} />
      </div>
    </>
  );
}

/** A wide panel next to a narrow one. */
export function SplitSkeleton({ className, main, side }: { className: string; main?: React.ReactNode; side?: React.ReactNode }) {
  return (
    <div className={cn("grid items-start gap-6", className)}>
      {main ?? <PanelSkeleton><TextSkeleton lines={7} /></PanelSkeleton>}
      {side ?? <PanelSkeleton><RowsSkeleton /></PanelSkeleton>}
    </div>
  );
}

/** A course's contents next to one of its activities. */
export function CourseContentSkeleton() {
  return (
    <div className="surface grid overflow-hidden rounded-2xl md:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="hidden border-r p-4 md:block">
        <TextSkeleton lines={9} className="space-y-5" />
      </div>
      <div className="p-5 sm:p-8">
        <div className="mx-auto max-w-2xl">
          <Skeleton className="h-7 w-3/5" />
          <Skeleton className="mt-3 mb-7 h-4 w-28" />
          <TextSkeleton lines={9} />
        </div>
      </div>
    </div>
  );
}

export function FormPanelSkeleton({ fields }: { fields?: number }) {
  return (
    <PanelSkeleton>
      <FormSkeleton {...(fields !== undefined && { fields })} />
    </PanelSkeleton>
  );
}
