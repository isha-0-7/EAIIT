import { z } from "zod";

import { isoDate } from "./common";
import { assetSchema } from "./content";

const choice = z.object({ type: z.literal("choice"), optionIds: z.array(z.string()).min(1, "Choose an option") });
const feedback = z.object({ type: z.literal("feedback"), answers: z.record(z.string(), z.string()) });
const forum = z.object({
  type: z.literal("forum"),
  /** The topic this replies to. Null starts a topic. */
  parentId: z.string().nullable(),
  title: z.string().trim(),
  text: z.string().trim().min(1, "Write a message"),
});
const glossary = z.object({
  type: z.literal("glossary"),
  term: z.string().trim().min(1, "Enter a term"),
  definition: z.string().trim().min(1, "Enter a definition"),
});
const database = z.object({ type: z.literal("database"), values: z.record(z.string(), z.string()) });
const assignment = z.object({ type: z.literal("assignment"), text: z.string().trim(), files: z.array(assetSchema) });
const lesson = z.object({ type: z.literal("lesson"), path: z.array(z.string()) });

export const responseInput = z.discriminatedUnion("type", [
  choice,
  feedback,
  forum,
  glossary,
  database,
  assignment,
  lesson,
  z.object({ type: z.literal("quiz"), answers: z.record(z.string(), z.string()) }),
]);
export type ResponseInput = z.infer<typeof responseInput>;

export const responseRequest = z.object({
  /** Repeating a request with the same key doesn't add a second response. */
  idempotencyKey: z.string(),
  response: responseInput,
});

export const gradeInput = z.object({
  points: z.number("Enter the points").int("Use a whole number").min(0, "Points can't be negative"),
  comment: z.string().trim(),
});
export type GradeInput = z.infer<typeof gradeInput>;

const gradeSchema = gradeInput.extend({ passed: z.boolean(), byName: z.string(), at: isoDate });

export const responseDataSchema = z.discriminatedUnion("type", [
  choice,
  feedback,
  forum,
  glossary,
  database,
  lesson,
  assignment.extend({ grade: gradeSchema.nullable() }),
  z.object({
    type: z.literal("quiz"),
    score: z.number(),
    correctCount: z.number(),
    passed: z.boolean(),
    answers: z.array(
      z.object({
        questionId: z.string(),
        isCorrect: z.boolean(),
        /** Included only after a pass. */
        explanation: z.string().nullable(),
      }),
    ),
  }),
]);
export type ResponseData = z.infer<typeof responseDataSchema>;
export type ResponseDataOf<T extends ResponseData["type"]> = Extract<ResponseData, { type: T }>;

export const activityResponseSchema = z.object({
  id: z.string(),
  lessonId: z.string(),
  userName: z.string(),
  isMine: z.boolean(),
  isStaff: z.boolean(),
  at: isoDate,
  data: responseDataSchema,
});
export type ActivityResponse = z.infer<typeof activityResponseSchema>;

export const activityStateSchema = z.object({
  /** Oldest first. Includes other people's only where the activity is shared. */
  responses: z.array(activityResponseSchema),
  /** Votes for each option of a choice, once the learner may see them. */
  votes: z.record(z.string(), z.number()).nullable(),
  completedLessonIds: z.array(z.string()),
});
export type ActivityState = z.infer<typeof activityStateSchema>;
