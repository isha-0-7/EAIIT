import { BookCheck, BookOpen, ClipboardCheck, Undo2 } from "lucide-react";

import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { StatStripSkeleton } from "@/components/feedback/skeletons";
import { formatNumber } from "@/lib/utils/format";
import type { CourseStats } from "@/lib/validations/course";

const COLUMNS = "grid-cols-2 lg:grid-cols-4";

export function CourseStatStrip({ stats }: { stats: CourseStats | undefined }) {
  if (!stats) return <StatStripSkeleton className={COLUMNS} />;
  const { trends } = stats;

  return (
    <StatStrip className={COLUMNS}>
      <StatCard label="All courses" value={formatNumber(stats.total)} detail="At every stage" icon={BookOpen} trend={{ points: trends.total }} />
      <StatCard label="With the reviewer" value={formatNumber(stats.inReview)} detail="Waiting for a decision" icon={ClipboardCheck} trend={{ points: trends.inReview }} />
      <StatCard label="Sent back" value={formatNumber(stats.changesRequested)} detail="Need changes" icon={Undo2} trend={{ points: trends.changesRequested, better: "down" }} />
      <StatCard label="Live" value={formatNumber(stats.published)} detail="Ready to assign" icon={BookCheck} trend={{ points: trends.published, better: "up" }} />
    </StatStrip>
  );
}
