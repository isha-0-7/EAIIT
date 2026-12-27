import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export type Tone =
  | "neutral"
  | "info"
  | "success"
  | "warning"
  | "critical"
  | "primary";

export const toneClasses: Record<Tone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  info: "bg-info-soft text-info",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  critical: "bg-critical-soft text-critical",
  primary: "bg-primary-soft text-primary-ink",
};

interface StatusBadgeProps {
  tone?: Tone;
  icon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}

export function StatusBadge({
  tone = "neutral",
  icon: Icon,
  children,
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "glossy inline-flex h-6 w-fit shrink-0 items-center gap-1 rounded-full px-2 lg:h-5.5 text-xs font-semibold whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {Icon ? <Icon aria-hidden className="size-3.5" /> : null}
      {children}
    </span>
  );
}
