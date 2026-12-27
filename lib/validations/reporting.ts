import { z } from "zod";

import { AUDIT_ACTIONS } from "./activity";
import { dayDate, isoDate } from "./common";

const totals = z.object({
  assigned: z.number(),
  completed: z.number(),
  onTime: z.number(),
  inProgress: z.number(),
  notStarted: z.number(),
  overdue: z.number(),
});
export type CompletionTotals = z.infer<typeof totals>;

export const reportSchema = z.object({
  totals,
  byCourse: z.array(totals.extend({ id: z.string(), label: z.string() })),
  byLearner: z.array(
    totals.extend({
      id: z.string(),
      label: z.string(),
      managerName: z.string().nullable(),
    }),
  ),
  /** Completions per week, against the assignments due in that week. */
  timeline: z.array(
    z.object({ week: dayDate, due: z.number(), completed: z.number() }),
  ),
});
export type CompletionReport = z.infer<typeof reportSchema>;

export const dashboardSchema = z.object({
  scope: z.enum(["platform", "organization"]),
  organizations: z.object({ total: z.number(), suspended: z.number() }),
  learners: z.number(),
  activeUsers: z.number(),
  users: z.number(),
  courses: z.object({
    total: z.number(),
    published: z.number(),
    draft: z.number(),
    pendingReview: z.number(),
  }),
  completion: totals,
  trend: z.array(
    z.object({ week: dayDate, assigned: z.number(), completed: z.number() }),
  ),
  organizationActivity: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      learners: z.number(),
      assigned: z.number(),
      completed: z.number(),
      aiCost: z.number(),
      aiCostCap: z.number(),
    }),
  ),
  pending: z.array(
    z.object({
      id: z.string(),
      tone: z.enum(["critical", "warning", "info"]),
      title: z.string(),
      detail: z.string(),
      href: z.string(),
    }),
  ),
  recent: z.array(
    z.object({
      id: z.string(),
      actorName: z.string(),
      action: z.enum(AUDIT_ACTIONS),
      target: z.string(),
      at: isoDate,
      outcome: z.string(),
    }),
  ),
});
export type Dashboard = z.infer<typeof dashboardSchema>;
