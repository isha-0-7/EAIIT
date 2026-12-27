import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { toneClasses, type Tone } from "@/components/design-system/status-badge";
import { cn } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
  tone?: Tone;
  href?: string;
}

export function StatCard({
  label,
  value,
  detail,
  icon: Icon,
  tone = "primary",
  href,
}: StatCardProps) {
  const content = (
    <>
      <span className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-muted-foreground">{label}</span>
        <span className={cn("glossy grid size-8 shrink-0 place-items-center rounded-lg", toneClasses[tone])}>
          <Icon aria-hidden className="size-4" />
        </span>
      </span>
      <span className="mt-2 block font-heading text-2xl font-bold tracking-tight ">
        {value}
      </span>
      {detail ? (
        <span className="mt-1 block text-[0.8125rem] text-muted-foreground">{detail}</span>
      ) : null}
    </>
  );
  const className = "surface block rounded-xl p-4";

  return href ? (
    <Link
      href={href}
      className={cn(
        className,
        "outline-none transition-colors hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50",
      )}
    >
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
