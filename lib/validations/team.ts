import { z } from "zod";

import { dayDate, isoDate, trendSchema } from "./common";
import { historyRangeSchema } from "./reporting";
import { userStatusSchema } from "./user";

/** A reviewer's work. The average runs from the last submission to the decision. */
export const reviewStatsSchema = z.object({
  waiting: z.number(),
  oldestSubmittedAt: isoDate.nullable(),
  approved: z.number(),
  sentBack: z.number(),
  averageHours: z.number().nullable(),
});
export type ReviewStats = z.infer<typeof reviewStatsSchema>;

export const reviewDashboardSchema = z.object({
  stats: reviewStatsSchema,
  trends: z.object({ waiting: trendSchema, oldestHours: trendSchema, approved: trendSchema, sentBack: trendSchema, averageHours: trendSchema }),
  /** The authors whose courses this person reviews. */
  authors: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      waiting: z.number(),
      submitted: z.number(),
      approved: z.number(),
      sentBack: z.number(),
    }),
  ),
  recent: z.array(
    z.object({
      id: z.string(),
      courseId: z.string(),
      courseTitle: z.string(),
      versionNumber: z.number(),
      type: z.enum(["approved", "sent_back"]),
      comment: z.string(),
      at: isoDate,
    }),
  ),
});
export type ReviewDashboard = z.infer<typeof reviewDashboardSchema>;

export const reviewHistorySchema = historyRangeSchema.extend({
  periods: z.array(
    z.object({
      /** Its first day. */
      period: dayDate,
      submitted: z.number(),
      approved: z.number(),
      sentBack: z.number(),
      /** Null when nothing was decided. */
      averageHours: z.number().nullable(),
      /** Courses that were waiting when the period ended. */
      waiting: z.number(),
    }),
  ),
});
export type ReviewHistory = z.infer<typeof reviewHistorySchema>;

const member = z.object({
  id: z.string(),
  name: z.string(),
  status: userStatusSchema,
  lastActiveAt: isoDate.nullable(),
});

/** The authors and reviewers in a manager's team. */
export const teamReportSchema = z.object({
  authors: z.array(
    member.extend({
      reviewerName: z.string().nullable(),
      drafts: z.number(),
      inReview: z.number(),
      changesRequested: z.number(),
      published: z.number(),
    }),
  ),
  reviewers: z.array(member.extend({ authors: z.number() }).extend(reviewStatsSchema.shape)),
});
export type TeamReport = z.infer<typeof teamReportSchema>;
export type TeamAuthor = TeamReport["authors"][number];
export type TeamReviewer = TeamReport["reviewers"][number];
