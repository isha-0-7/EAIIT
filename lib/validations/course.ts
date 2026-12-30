import { z } from "zod";

import { TEXT_LIMITS } from "@/lib/constants/limits";

import { activitySchema } from "./activities";
import { isoDate, trendSchema } from "./common";
import { quizSchema, richDocSchema } from "./content";
import { certificateTemplateSchema, coverTemplateSchema } from "./templates";
import { lineText, optionalText } from "./text";

export * from "./content";

/** One item in a module. Its activity decides what learners do with it. */
export const lessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  minutes: z.number(),
  /** The page itself, or the instructions above any other activity. */
  doc: richDocSchema,
  /** Courses made before activities existed only have pages. */
  activity: activitySchema.default({ type: "page" }),
});
export type Lesson = z.infer<typeof lessonSchema>;

export const moduleSchema = z.object({
  id: z.string(),
  title: z.string(),
  lessons: z.array(lessonSchema),
});
export type CourseModule = z.infer<typeof moduleSchema>;

export const courseContentSchema = z.object({
  title: z.string(),
  description: z.string(),
  category: z.string(),
  thumbnailAssetId: z.string().nullable(),
  coverTemplate: coverTemplateSchema,
  certificateTemplate: certificateTemplateSchema,
  /** One of the organization's own templates, which is based on `certificateTemplate`. */
  certificateTemplateId: z.string().nullable().default(null),
  modules: z.array(moduleSchema),
  quiz: quizSchema,
});
export type CourseContent = z.infer<typeof courseContentSchema>;

export const courseStatusSchema = z.enum([
  "draft",
  "in_review",
  "changes_requested",
  "approved",
  "published",
]);
export type CourseStatus = z.infer<typeof courseStatusSchema>;

export const courseVersionSchema = z.object({
  number: z.number(),
  publishedAt: isoDate,
  publishedByName: z.string(),
  approvedByName: z.string(),
  content: courseContentSchema,
});
export type CourseVersion = z.infer<typeof courseVersionSchema>;

export const reviewEventSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  versionNumber: z.number(),
  type: z.enum(["submitted", "comment", "approved", "sent_back", "published"]),
  actorId: z.string(),
  actorName: z.string(),
  comment: z.string(),
  at: isoDate,
});
export type ReviewEvent = z.infer<typeof reviewEventSchema>;

export const courseSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  thumbnailAssetId: z.string().nullable(),
  coverTemplate: coverTemplateSchema,
  status: courseStatusSchema,
  source: z.enum(["manual", "ai"]),
  authorId: z.string(),
  authorName: z.string(),
  updatedAt: isoDate,
  submittedAt: isoDate.nullable(),
  workingVersion: z.number(),
  publishedVersion: z.number().nullable(),
  lessonsPerModule: z.array(z.number()),
  minutes: z.number(),
  questionCount: z.number(),
});
export type CourseSummary = z.infer<typeof courseSummarySchema>;

export const courseDetailSchema = courseSummarySchema.extend({
  /** Working copy, or the published content when there is no open draft. */
  content: courseContentSchema,
  hasDraft: z.boolean(),
  revision: z.number(),
  versions: z.array(courseVersionSchema),
  reviews: z.array(reviewEventSchema),
});
export type CourseDetail = z.infer<typeof courseDetailSchema>;

export const courseStatsSchema = z.object({
  total: z.number(),
  draft: z.number(),
  inReview: z.number(),
  changesRequested: z.number(),
  approved: z.number(),
  published: z.number(),
  trends: z.object({ total: trendSchema, inReview: trendSchema, changesRequested: trendSchema, published: trendSchema }),
});
export type CourseStats = z.infer<typeof courseStatsSchema>;

export const createCourseInput = z.object({
  title: lineText({ message: "Enter a title of at least 3 characters", min: 3 }),
  description: optionalText(TEXT_LIMITS.description),
  category: z.string().min(1, "Choose a category"),
});
export type CreateCourseInput = z.infer<typeof createCourseInput>;
