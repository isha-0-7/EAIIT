import { z } from "zod";

import { isoDate } from "./common";
import { lineText } from "./text";

export const AI_STAGES = ["reading", "outline", "lessons", "quiz"] as const;

export const aiOptionsSchema = z.object({
  title: lineText({ message: "Enter a title of at least 3 characters", min: 3 }),
  audience: lineText({ message: "Say who the course is for", min: 2 }),
  tone: z.enum(["plain", "formal", "conversational"]),
  moduleCount: z.number().int().min(2).max(5),
  lessonsPerModule: z.number().int().min(1).max(4),
  questionCount: z.number().int().min(3).max(10),
  passMark: z
    .number("Enter a number from 1 to 100")
    .int("Enter a whole number")
    .min(1, "Enter a number from 1 to 100")
    .max(100, "Enter a number from 1 to 100"),
});
export type AiOptions = z.infer<typeof aiOptionsSchema>;

export const aiJobSchema = z.object({
  id: z.string(),
  documentName: z.string(),
  /** False when the mock used sample text because it can't read the format. */
  usedDocumentText: z.boolean(),
  title: z.string(),
  // Older jobs may not follow today's limits for new ones.
  options: aiOptionsSchema.extend({ title: z.string(), audience: z.string() }),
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
