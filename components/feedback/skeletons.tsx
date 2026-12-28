import { CARD_GRID } from "@/components/layouts/card-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

/*
 * The parts that loading pages are built from. Each one takes the size and place
 * of a real component, so little moves when the data arrives.
 */

const LINE_WIDTHS = ["w-full", "w-11/12", "w-4/5", "w-full", "w-2/3"];

const times = (count: number) => Array.from({ length: count }, (_, i) => i);

export function TextSkeleton({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2.5", className)}>
      {times(lines).map((i) => (
        <Skeleton key={i} className={cn("h-3.5", LINE_WIDTHS[i % LINE_WIDTHS.length])} />
      ))}
    </div>
  );
}

/** A `FilterBar`: the search, the filters, and the main buttons at the end. */
export function FilterBarSkeleton({ hasSearch = true, filters = 1, actions = 0 }: { hasSearch?: boolean; filters?: number; actions?: number }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
      {hasSearch ? <Skeleton className="col-span-2 h-10 min-w-48 rounded-lg sm:max-w-72 sm:flex-1" /> : null}
      {times(filters).map((i) => (
        <Skeleton key={i} className="h-10 rounded-lg sm:w-36" />
      ))}
      {actions ? (
        <div className="col-span-2 flex gap-2 sm:ml-auto">
          {times(actions).map((i) => (
            <Skeleton key={i} className="h-10 flex-1 rounded-lg sm:w-36 sm:flex-none" />
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** The row that `PageHeader` leaves on the page: breadcrumbs, then buttons. */
export function HeaderRowSkeleton({ actions = 0 }: { actions?: number }) {
  return (
    <div className="flex min-h-6 flex-wrap items-center gap-2">
      <Skeleton className="h-4 w-56 max-w-full" />
      <div className="ml-auto flex gap-2">
        {times(actions).map((i) => (
          <Skeleton key={i} className="h-10 w-28 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

export function TabsSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-11 w-80 max-w-full rounded-xl", className)} />;
}

export function CardSkeleton() {
  return (
    <div className="surface flex flex-col overflow-hidden rounded-2xl">
      <Skeleton className="aspect-[5/2] rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-3.5">
        <Skeleton className="h-5 w-24 rounded-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="mt-1 h-1.5 rounded-full" />
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-8 w-18 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function CardGridSkeleton({ count = 8, className }: { count?: number; className?: string }) {
  return (
    <div className={cn(CARD_GRID, className)}>
      {times(count).map((i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

/** A `StatStrip`. Pass the same column classes as the real one. */
export function StatStripSkeleton({ count = 4, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid gap-px overflow-hidden rounded-xl border bg-border", className)}>
      {times(count).map((i) => (
        <div key={i} className="bg-card p-4 sm:px-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="mt-3 h-7 w-16" />
          <Skeleton className="mt-2.5 h-3.5 w-28 max-w-full" />
          <Skeleton className="mt-4 h-3.5 w-24" />
        </div>
      ))}
    </div>
  );
}

interface PanelSkeletonProps {
  actions?: number;
  className?: string;
  children?: React.ReactNode;
}

/** A `Panel` with a title. It holds lines of text unless you pass something else. */
export function PanelSkeleton({ actions = 0, className, children = <TextSkeleton /> }: PanelSkeletonProps) {
  return (
    <div className={cn("surface min-w-0 space-y-5 rounded-xl p-4 sm:px-5", className)}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-2.5">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="h-3.5 w-56 max-w-full" />
        </div>
        <div className="flex gap-2">
          {times(actions).map((i) => (
            <Skeleton key={i} className="h-10 w-32 rounded-lg" />
          ))}
        </div>
      </div>
      {children}
    </div>
  );
}

/** Rows with a picture or an icon in front. */
export function RowsSkeleton({ rows = 4, mediaClassName = "size-9 rounded-lg" }: { rows?: number; mediaClassName?: string }) {
  return (
    <div className="space-y-5">
      {times(rows).map((i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className={cn("shrink-0", mediaClassName)} />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-3.5 w-2/5" />
          </div>
        </div>
      ))}
    </div>
  );
}

const BAR_HEIGHTS = ["h-1/6", "h-1/4", "h-2/5", "h-1/2", "h-3/5", "h-3/4", "h-full", "h-4/5", "h-1/2", "h-3/5", "h-2/5", "h-1/5"];

export function ChartSkeleton() {
  return (
    <div className="flex h-60 items-end gap-3 border-b px-2 sm:h-64 sm:gap-6">
      {BAR_HEIGHTS.map((height, i) => (
        <Skeleton key={i} className={cn("flex-1 rounded-b-none", height)} />
      ))}
    </div>
  );
}

/** The rows of a `DataTable`, for use inside its panel. */
export function TableSkeleton({ columns = 5, rows = 8 }: { columns?: number; rows?: number }) {
  const cells = times(Math.min(columns, 6) - 1);

  return (
    <div className="divide-y">
      <div className="hidden h-11 items-center gap-6 px-5 lg:flex">
        <Skeleton className="h-3.5 w-20 flex-none" />
        <span className="flex-1" />
        {cells.map((i) => (
          <span key={i} className="flex-1">
            <Skeleton className="h-3.5 w-16" />
          </span>
        ))}
      </div>
      {times(rows).map((row) => (
        <div key={row} className="flex items-center gap-6 px-5 py-3.5">
          <div className="flex-[1.6] space-y-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
          {cells.map((i) => (
            <span key={i} className={cn("flex-1", i > 0 && "hidden lg:block")}>
              <Skeleton className={cn("h-4", LINE_WIDTHS[(row + i) % LINE_WIDTHS.length])} />
            </span>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Fields under each other, with a button at the end. */
export function FormSkeleton({ fields = 3 }: { fields?: number }) {
  return (
    <div className="space-y-5">
      {times(fields).map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
      ))}
      <Skeleton className="h-10 w-32 rounded-lg" />
    </div>
  );
}
