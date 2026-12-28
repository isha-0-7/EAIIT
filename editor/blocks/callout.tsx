import { CircleCheck, Info, TriangleAlert } from "lucide-react";

import { cn } from "@/lib/utils";

export const CALLOUT_TONES = {
  info: { label: "Good to know", icon: Info, className: "bg-primary-soft [&>svg]:text-primary-ink" },
  success: { label: "Tip", icon: CircleCheck, className: "bg-success-soft [&>svg]:text-success" },
  warning: { label: "Warning", icon: TriangleAlert, className: "bg-warning-soft [&>svg]:text-warning" },
} as const;

export type CalloutTone = keyof typeof CALLOUT_TONES;

export function toCalloutTone(value: unknown): CalloutTone {
  return value === "success" || value === "warning" ? value : "info";
}

export function Callout({ tone, children }: { tone: CalloutTone; children: React.ReactNode }) {
  const { icon: Icon, label, className } = CALLOUT_TONES[tone];

  return (
    <div role="note" aria-label={label} className={cn("flex gap-3 rounded-xl p-4", className)}>
      <Icon aria-hidden className="mt-1 size-5 shrink-0" />
      <div className="min-w-0 flex-1 space-y-2">{children}</div>
    </div>
  );
}
