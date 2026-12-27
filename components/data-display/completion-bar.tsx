import { cn } from "@/lib/utils";
import { plural } from "@/lib/utils/format";

interface Counts {
  assigned: number;
  completed: number;
  inProgress: number;
  notStarted: number;
}

const PARTS = [
  { key: "completed", label: "Completed", className: "bg-chart-1" },
  { key: "inProgress", label: "In progress", className: "bg-chart-2" },
  { key: "notStarted", label: "Not started", className: "bg-track" },
] as const;

/** How a group of assignments divides into done, started and untouched. */
export function CompletionBar({ counts, className }: { counts: Counts; className?: string }) {
  const summary = PARTS.map(({ key, label }) => `${label}: ${counts[key]}`).join(", ");

  return (
    <div
      role="img"
      aria-label={`${plural(counts.assigned, "assignment")}. ${summary}`}
      title={summary}
      className={cn("flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full", className)}
    >
      {PARTS.map(({ key, className: color }) =>
        counts[key] ? (
          <span key={key} className={color} style={{ flexGrow: counts[key], flexBasis: 0 }} />
        ) : null,
      )}
    </div>
  );
}

export function CompletionLegend({ counts }: { counts: Counts }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
      {PARTS.map(({ key, label, className }) => (
        <li key={key} className="flex items-center gap-2">
          <span aria-hidden className={cn("size-2.5 rounded-full", className)} />
          <span className="text-muted-foreground">{label}</span>
          <span className="font-semibold tabular-nums">{counts[key]}</span>
        </li>
      ))}
    </ul>
  );
}
