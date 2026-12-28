import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";

import { toneClasses } from "@/components/design-system/status-badge";
import { cn } from "@/lib/utils";

const ICONS = {
  info: Info,
  success: CircleCheck,
  warning: TriangleAlert,
  critical: CircleAlert,
};

interface NoticeProps {
  tone?: keyof typeof ICONS;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export function Notice({ tone = "info", title, children, action, className }: NoticeProps) {
  const Icon = ICONS[tone];

  return (
    <div
      role={tone === "critical" ? "alert" : undefined}
      className={cn("flex flex-wrap items-start gap-3 rounded-xl px-4 py-3 text-sm", toneClasses[tone === "info" ? "primary" : tone], className)}
    >
      <Icon aria-hidden className="mt-0.5 size-4.5 shrink-0" />
      <div className="min-w-48 flex-1 space-y-0.5">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? <div>{children}</div> : null}
      </div>
      {action}
    </div>
  );
}
