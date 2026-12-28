import { z } from "zod";

import { isoDate } from "./common";

/** `open` waits for the manager, and `answered` for the learner. */
export const queryStatusSchema = z.enum(["open", "answered", "resolved"]);
export type QueryStatus = z.infer<typeof queryStatusSchema>;

export const queryMessageSchema = z.object({
  id: z.string(),
  authorId: z.string(),
  authorName: z.string(),
  isManager: z.boolean(),
  text: z.string(),
  at: isoDate,
});
export type QueryMessage = z.infer<typeof queryMessageSchema>;

/** A learner's question about a course, for their manager. */
export const courseQuerySchema = z.object({
  id: z.string(),
  subject: z.string(),
  status: queryStatusSchema,
  courseId: z.string(),
  courseTitle: z.string(),
  /** The activity it's about, if the learner asked from one. */
  lessonTitle: z.string().nullable(),
  learnerId: z.string(),
  learnerName: z.string(),
  managerName: z.string().nullable(),
  messageCount: z.number(),
  createdAt: isoDate,
  updatedAt: isoDate,
});
export type CourseQuery = z.infer<typeof courseQuerySchema>;

export const queryThreadSchema = courseQuerySchema.extend({ messages: z.array(queryMessageSchema) });
export type QueryThread = z.infer<typeof queryThreadSchema>;

export const queryStatsSchema = z.object({
  open: z.number(),
  courses: z.array(z.object({ id: z.string(), title: z.string(), open: z.number() })),
});
export type QueryStats = z.infer<typeof queryStatsSchema>;

const message = z.string().trim().min(1, "Write a message").max(2000, "Keep it under 2,000 characters");

export const askInput = z.object({
  assignmentId: z.string().min(1, "Choose a course"),
  lessonId: z.string().nullable(),
  subject: z.string().trim().min(3, "Enter a subject of at least 3 characters").max(120, "Keep it under 120 characters"),
  text: message,
});
export type AskInput = z.infer<typeof askInput>;

export const replyInput = z.object({ text: message });
export const queryStatusInput = z.object({ status: z.enum(["open", "resolved"]) });
