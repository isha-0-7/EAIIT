import { cn } from "@/lib/utils";

interface MeterProps {
  value: number;
  max: number;
  label: string;
  /** Percentage from which the bar turns to the warning color. */
  warnAt?: number;
  className?: string;
}

/** Shows an amount against its limit. */
export function Meter({ value, max, label, warnAt = 80, className }: MeterProps) {
  const used = max > 0 ? (value / max) * 100 : value > 0 ? 100 : 0;

  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      aria-valuetext={`${Math.round(used)}%`}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-track", className)}
    >
      <div
        className={cn(
          "h-full rounded-full",
          used >= 100 ? "bg-critical" : used >= warnAt ? "bg-warning" : "bg-primary-strong",
        )}
        style={{ width: `${Math.min(100, used)}%` }}
      />
    </div>
  );
}
