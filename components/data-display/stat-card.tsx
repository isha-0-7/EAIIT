import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { StatTrend, type StatTrendProps } from "./stat-trend";

/** Holds stat cards together in one strip. Set the columns with `className`. */
export function StatStrip({ className, ...props }: React.ComponentProps<"div">) {
  // The gaps show the background, which draws the lines between the cells.
  return <div className={cn("grid gap-px overflow-hidden rounded-xl border bg-border", className)} {...props} />;
}

interface StatCardProps {
  label: string;
  value: string;
  detail?: string;
  icon: LucideIcon;
  trend?: StatTrendProps;
  href?: string;
}

export function StatCard({ label, value, detail, icon: Icon, trend, href }: StatCardProps) {
  const content = (
    <>
      <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
        <Icon aria-hidden className="size-4 shrink-0 text-primary-ink" />
        {label}
      </span>
      <span className="mt-1.5 block text-3xl leading-tight font-semibold tracking-tight">{value}</span>
      {detail ? <span className="mt-0.5 block text-[0.8125rem] text-muted-foreground">{detail}</span> : null}
      {trend ? <StatTrend {...trend} /> : null}
    </>
  );
  const className = "block bg-card p-4 text-card-foreground sm:px-5";

  return href ? (
    <Link href={href} className={cn(className, "outline-none transition-colors hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-inset")}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
