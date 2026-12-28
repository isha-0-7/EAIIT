import { Check } from "lucide-react";

import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/utils/format";
import type { LearnerLesson } from "@/lib/validations/learning";

export const NAV_ITEM =
  "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";
export const NAV_ITEM_ACTIVE = "bg-button font-semibold text-button-foreground hover:bg-button";

const LINE = "absolute left-5.5 w-0.5 -translate-x-1/2";

interface LessonNavItemProps {
  lesson: LearnerLesson;
  isDone: boolean;
  isSelected: boolean;
  /** The line starts at the first one in a module and ends at the last. */
  isFirst: boolean;
  isLast: boolean;
  onSelect: () => void;
}

/** One step on the line that joins a module's lessons. */
export function LessonNavItem({ lesson, isDone, isSelected, isFirst, isLast, onSelect }: LessonNavItemProps) {
  const { label, icon: Icon } = ACTIVITY_TYPES[lesson.activity.type];

  return (
    <li className="relative">
      {/* The line is dark on the list, and light where it crosses the selected row. */}
      {isFirst ? null : <span aria-hidden className={cn(LINE, "top-0 h-2.5", isSelected ? "bg-button-foreground" : "bg-button")} />}
      {isLast ? null : (
        <>
          <span aria-hidden className={cn(LINE, "top-9 bottom-0", isSelected ? "bg-button-foreground" : "bg-button")} />
          <span aria-hidden className={cn(LINE, "top-full h-1 bg-button")} />
        </>
      )}
      <button type="button" aria-current={isSelected ? "page" : undefined} onClick={onSelect} className={cn(NAV_ITEM, isSelected && NAV_ITEM_ACTIVE)}>
        <span
          className={cn(
            "relative z-10 mt-0.5 grid size-6 shrink-0 place-items-center rounded-full border",
            isSelected
              ? "border-transparent bg-button-foreground text-button"
              : isDone
                ? "border-transparent bg-primary text-primary-foreground"
                : "border-input bg-card text-muted-foreground",
          )}
        >
          {isDone ? <Check aria-hidden className="size-3.5" strokeWidth={3} /> : <Icon aria-hidden className="size-3.5" />}
        </span>
        <span className="min-w-0 flex-1">
          {lesson.title}
          {isDone ? <span className="sr-only"> (complete)</span> : null}
          <span className={cn("block text-xs font-normal", isSelected ? "text-button-foreground" : "text-muted-foreground")}>
            {label}, {formatMinutes(lesson.minutes)}
          </span>
        </span>
      </button>
    </li>
  );
}
