import { ClipboardCheck, Hourglass, ThumbsUp, Timer, Undo2 } from "lucide-react";

import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { formatHours, formatNumber, formatRelative, hoursSince, plural } from "@/lib/utils/format";
import type { ReviewDashboard } from "@/lib/validations/team";

import { STAT_COLUMNS } from "./layout-columns";

export function ReviewStatStrip({ stats, trends }: Pick<ReviewDashboard, "stats" | "trends">) {
  const { waiting, oldestSubmittedAt, approved, sentBack, averageHours } = stats;

  return (
    <StatStrip className={STAT_COLUMNS}>
      <StatCard label="Waiting" value={formatNumber(waiting)} detail={waiting ? "For your review" : "Nothing to review"} icon={ClipboardCheck} href="/review" trend={{ points: trends.waiting, better: "down" }} />
      <StatCard label="Oldest wait" value={oldestSubmittedAt ? formatHours(hoursSince(oldestSubmittedAt)) : "None"} detail={oldestSubmittedAt ? `Submitted ${formatRelative(oldestSubmittedAt)}` : "The queue is empty"} icon={Hourglass} trend={{ points: trends.oldestHours, better: "down", format: formatHours }} />
      <StatCard label="Approved" value={formatNumber(approved)} detail="By you, in total" icon={ThumbsUp} trend={{ points: trends.approved }} />
      <StatCard label="Sent back" value={formatNumber(sentBack)} detail="By you, in total" icon={Undo2} trend={{ points: trends.sentBack }} />
      <StatCard label="Average review time" value={averageHours === null ? "None yet" : formatHours(averageHours)} detail={averageHours === null ? "Starts with your first review" : `Over ${plural(approved + sentBack, "review")}`} icon={Timer} trend={{ points: trends.averageHours, better: "down", format: formatHours }} />
    </StatStrip>
  );
}
