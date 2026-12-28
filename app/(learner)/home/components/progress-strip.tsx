"use client";

import { Award, Clock, GraduationCap, ListTodo } from "lucide-react";
import { useState } from "react";

import { StatCard, StatStrip } from "@/components/data-display/stat-card";
import { formatNumber } from "@/lib/utils/format";
import { isBy, isOverdueAt, trendOf } from "@/lib/utils/trend";
import type { Assignment } from "@/lib/validations/learning";

/** The learner's own numbers, now and over the past 30 days. */
export function ProgressStrip({ assignments }: { assignments: readonly Assignment[] }) {
  const [now] = useState(() => new Date());
  const count = (test: (row: Assignment, at: Date) => boolean) => trendOf(now, (at) => assignments.filter((row) => test(row, at)).length);
  const completed = assignments.filter((row) => row.status === "completed").length;

  return (
    <StatStrip className="grid-cols-2 lg:grid-cols-4">
      <StatCard label="Assigned" value={formatNumber(assignments.length)} detail="In total" icon={GraduationCap} href="/my-learning" trend={{ points: count((row, at) => isBy(row.assignedAt, at)) }} />
      <StatCard label="To finish" value={formatNumber(assignments.length - completed)} detail="Started or not" icon={ListTodo} href="/my-learning" trend={{ points: count((row, at) => isBy(row.assignedAt, at) && !isBy(row.completedAt, at)) }} />
      <StatCard label="Completed" value={formatNumber(completed)} detail="With a certificate" icon={Award} href="/certificates" trend={{ points: count((row, at) => isBy(row.completedAt, at)), better: "up" }} />
      <StatCard label="Overdue" value={formatNumber(assignments.filter((row) => row.isOverdue).length)} detail="Past the due date" icon={Clock} href="/my-learning" trend={{ points: count(isOverdueAt), better: "down" }} />
    </StatStrip>
  );
}
