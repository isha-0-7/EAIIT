import { Count } from "@/components/design-system/count";
import { COURSE_STATUS } from "@/features/courses/components/course-status";
import type { CourseStats } from "@/features/courses/api";
import { cn } from "@/lib/utils";
import type { CourseStatus } from "@/lib/validations/course";

const STAT_KEYS: Record<CourseStatus, keyof CourseStats> = {
  draft: "draft",
  in_review: "inReview",
  changes_requested: "changesRequested",
  approved: "approved",
  published: "published",
};

interface StatusFilterProps {
  stats: CourseStats | undefined;
  value: string;
  onChange: (value: string) => void;
}

/** Filters by status and shows how many courses are at each stage. */
export function StatusFilter({ stats, value, onChange }: StatusFilterProps) {
  const items = [
    { value: "", label: "All", count: stats?.total },
    ...(Object.keys(STAT_KEYS) as CourseStatus[]).map((status) => ({
      value: status as string,
      label: COURSE_STATUS[status].label,
      count: stats?.[STAT_KEYS[status]],
    })),
  ];

  return (
    <div role="group" aria-label="Filter by status" className="-mx-4 flex gap-2 overflow-x-auto scrollbar-none px-4 py-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {items.map((item) => {
        const isActive = item.value === value;
        return (
          <button
            key={item.label}
            type="button"
            aria-pressed={isActive}
            onClick={() => onChange(item.value)}
            className={cn(
              "inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              isActive ? "border-primary-strong bg-primary-soft text-primary-ink" : "bg-card hover:border-primary-strong/50 hover:bg-primary-soft",
            )}
          >
            {item.label}
            {item.count === undefined ? null : <Count value={item.count} />}
          </button>
        );
      })}
    </div>
  );
}
