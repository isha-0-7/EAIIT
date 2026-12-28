import { Check } from "lucide-react";

import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/utils/format";
import type { LearnerLesson } from "@/lib/validations/learning";

export const NAV_ITEM =
  "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50";
export const NAV_ITEM_ACTIVE = "bg-button font-semibold text-button-foreground hover:bg-button";

interface LessonNavItemProps {
  lesson: LearnerLesson;
  isDone: boolean;
  isSelected: boolean;
  /** The last one in its module has no line to the next. */
  isLast: boolean;
  onSelect: () => void;
}

/** One step on the line that joins a module's lessons. */
export function LessonNavItem({ lesson, isDone, isSelected, isLast, onSelect }: LessonNavItemProps) {
  const { label, icon: Icon } = ACTIVITY_TYPES[lesson.activity.type];

  return (
    <li className="relative">
      {isLast ? null : <span aria-hidden className={cn("absolute top-9 -bottom-2.5 left-5.5 w-0.5 -translate-x-1/2", isDone ? "bg-primary-strong" : "bg-track")} />}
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
