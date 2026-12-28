import { z } from "zod";

import { HISTORY_UNITS } from "@/lib/utils/date-range";

import { AUDIT_ACTIONS } from "./activity";
import { dayDate, isoDate, trendSchema } from "./common";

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
  trends: z.object({ completionRate: trendSchema, onTimeRate: trendSchema, inProgress: trendSchema, overdue: trendSchema }),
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

/** The range and grouping of a history. Without them, everything so far in a fitting unit. */
export const historyParams = z.object({
  from: dayDate.optional(),
  to: dayDate.optional(),
  unit: z.enum(HISTORY_UNITS).optional(),
});

/** The range that was used, for the charts to describe. */
export const historyRangeSchema = z.object({ from: dayDate, to: dayDate, unit: z.enum(HISTORY_UNITS) });
export type HistoryRange = z.infer<typeof historyRangeSchema>;

export const historySchema = historyRangeSchema.extend({
  periods: z.array(
    z.object({
      /** Its first day. */
      period: dayDate,
      activeUsers: z.number(),
      newAssignments: z.number(),
      // The rest is how things stood when the period ended.
      learners: z.number(),
      publishedCourses: z.number(),
      assigned: z.number(),
      completed: z.number(),
      /** Started, but not completed. */
      pending: z.number(),
      notStarted: z.number(),
    }),
  ),
});
export type History = z.infer<typeof historySchema>;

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
  trends: z.object({
    organizations: trendSchema,
    learners: trendSchema,
    activeUsers: trendSchema,
    assignments: trendSchema,
    overdue: trendSchema,
    courses: trendSchema,
    published: trendSchema,
    drafts: trendSchema,
    pendingReview: trendSchema,
  }),
  organizationActivity: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      learners: z.number(),
      assigned: z.number(),
      completed: z.number(),
      aiCost: z.number(),
      aiCostCap: z.number(),
      warnAtPercent: z.number(),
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
