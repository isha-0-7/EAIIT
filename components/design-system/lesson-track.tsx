import { cn } from "@/lib/utils";

interface LessonTrackProps {
  /** Number of lessons in each module. Each lesson is one segment. */
  modules: readonly number[];
  completed?: number;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

/**
 * Shows the shape of a course: one segment per lesson, with a gap between
 * modules. Completed lessons are filled.
 */
export function LessonTrack({
  modules,
  completed = 0,
  size = "sm",
  className,
  label,
}: LessonTrackProps) {
  const total = modules.reduce((sum, count) => sum + count, 0);
  const starts = modules.map((_, i) =>
    modules.slice(0, i).reduce((sum, count) => sum + count, 0),
  );

  return (
    <div
      role="img"
      aria-label={label ?? `${completed} of ${total} activities complete`}
      className={cn("flex w-full gap-1.5", className)}
    >
      {modules.map((count, m) => (
        <div key={m} className="flex min-w-0 gap-0.5" style={{ flexGrow: count, flexBasis: 0 }}>
          {Array.from({ length: count }, (_, i) => (
            <span
              key={i}
              className={cn(
                "min-w-0 flex-1 transition-colors duration-500 first:rounded-l-full last:rounded-r-full",
                size === "sm" ? "h-1.5" : "h-2.5",
                (starts[m] ?? 0) + i < completed ? "bg-primary-strong" : "bg-track",
              )}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
