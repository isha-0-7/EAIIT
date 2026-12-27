import { z } from "zod";

import { isoDate } from "./common";

export const AI_STAGES = ["reading", "outline", "lessons", "quiz"] as const;

export const aiOptionsSchema = z.object({
  title: z.string().trim().min(3, "Enter a course title"),
  audience: z.string().trim().min(2, "Say who the course is for"),
  tone: z.enum(["plain", "formal", "conversational"]),
  moduleCount: z.number().int().min(2).max(5),
  lessonsPerModule: z.number().int().min(1).max(4),
  questionCount: z.number().int().min(3).max(10),
  passMark: z.number().int().min(1).max(100),
});
export type AiOptions = z.infer<typeof aiOptionsSchema>;

export const aiJobSchema = z.object({
  id: z.string(),
  documentName: z.string(),
  /** False when the mock used sample text because it can't read the format. */
  usedDocumentText: z.boolean(),
  title: z.string(),
  options: aiOptionsSchema,
  status: z.enum(["running", "succeeded", "failed"]),
  stage: z.enum(AI_STAGES),
  progress: z.number(),
  error: z.string().nullable(),
  courseId: z.string().nullable(),
  tokens: z.number(),
  cost: z.number(),
  createdAt: isoDate,
  createdByName: z.string(),
});
export type AiJob = z.infer<typeof aiJobSchema>;
