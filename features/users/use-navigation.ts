"use client";

import { useQuery } from "@tanstack/react-query";

import type { NavItem } from "@/components/navigation/nav-types";
import { reportQuery } from "@/features/analytics/queries";
import { courseQueries } from "@/features/courses/queries";
import { learningQueries } from "@/features/learning/queries";
import { courseQueryQueries } from "@/features/queries/queries";
import type { Role } from "@/lib/auth/role-guards";

import { ROLE_NAVIGATION } from "./navigation";

const NO_ITEMS: readonly NavItem[] = [];

/** The pages for a role, with a count on the ones where work is waiting. */
export function useNavigation(role: Role | undefined): readonly NavItem[] {
  const { data: open } = useQuery({
    ...learningQueries.assignments(),
    enabled: role === "learner",
    select: (rows) => rows.filter((row) => row.status !== "completed").length,
  });
  const { data: stats } = useQuery({ ...courseQueries.stats(), enabled: role === "author" || role === "reviewer" });
  const { data: overdue } = useQuery({
    ...reportQuery(),
    enabled: role === "tenant_admin" || role === "manager",
    select: (report) => report.totals.overdue,
  });
  const { data: queries } = useQuery({ ...courseQueryQueries.stats(), enabled: role === "manager", select: (counts) => counts.open });
  if (!role) return NO_ITEMS;

  const waiting: Record<string, NavItem["waiting"]> = {
    "/my-learning": { count: open ?? 0, label: "to finish" },
    "/admin/enrollments": { count: overdue ?? 0, label: "overdue" },
    "/reports": { count: overdue ?? 0, label: "overdue" },
    "/queries": { count: queries ?? 0, label: "to answer" },
    ...(role === "reviewer" && { "/review": { count: stats?.inReview ?? 0, label: "to review" } }),
    ...(role === "author" && { "/courses": { count: stats?.changesRequested ?? 0, label: "to change" } }),
  };

  return ROLE_NAVIGATION[role].map((item) => (waiting[item.href]?.count ? { ...item, waiting: waiting[item.href] } : item));
}
