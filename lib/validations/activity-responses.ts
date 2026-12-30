import { z } from "zod";

import { TEXT_LIMITS } from "@/lib/constants/limits";
import { isWebAddress } from "@/lib/utils/web-address";

import type { DatabaseField } from "./activities";
import { isoDate } from "./common";
import { assetSchema } from "./content";
import { lineText, longText, optionalLine, optionalText } from "./text";

const choice = z.object({ type: z.literal("choice"), optionIds: z.array(z.string()).min(1, "Choose an option") });
const feedback = z.object({ type: z.literal("feedback"), answers: z.record(z.string(), z.string()) });
const forum = z.object({
  type: z.literal("forum"),
  /** The topic this replies to. Null starts a topic. */
  parentId: z.string().nullable(),
  title: z.string(),
  text: z.string(),
});
const glossary = z.object({
  type: z.literal("glossary"),
  term: z.string(),
  definition: z.string(),
});
const database = z.object({ type: z.literal("database"), values: z.record(z.string(), z.string()) });
const assignment = z.object({ type: z.literal("assignment"), text: z.string(), files: z.array(assetSchema) });
const lesson = z.object({ type: z.literal("lesson"), path: z.array(z.string()) });

/** What the forms for a new topic and a new term check. */
export const topicInput = z.object({ title: lineText({ message: "Enter a title for the topic" }), text: longText("Write a message") });
export const termInput = z.object({ term: lineText({ message: "Enter a term" }), definition: longText("Enter a definition") });

/** What is wrong with one value of a database entry, or undefined. */
export function findEntryProblem({ kind, isRequired }: DatabaseField, value = ""): string | undefined {
  const text = value.trim();
  if (!text) return isRequired ? (kind === "date" ? "Choose a date" : "Fill in this field") : undefined;
  if (kind === "link" && !isWebAddress(text)) return "Enter a complete address that starts with https://";
  if (kind === "number" && !Number.isFinite(Number(text))) return "Enter a number";

  return undefined;
}

const answers = z.record(z.string(), optionalText());

// Stored responses use the plain schemas above, so older ones that don't follow these limits still open.
export const responseInput = z.discriminatedUnion("type", [
  choice,
  feedback.extend({ answers }),
  forum.extend({ title: optionalLine(), text: topicInput.shape.text }),
  glossary.extend(termInput.shape),
  database.extend({ values: answers }),
  assignment.extend({ text: optionalText(TEXT_LIMITS.answer) }),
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
  comment: optionalText(TEXT_LIMITS.notes),
});
export type GradeInput = z.infer<typeof gradeInput>;

/** `gradeInput` with the points of one assignment. */
export const gradeForm = (maxPoints: number, passPoints: number) =>
  gradeInput.superRefine(({ points, comment }, context) => {
    if (points > maxPoints) context.addIssue({ code: "custom", path: ["points"], message: `Enter ${maxPoints} or less` });
    else if (points < passPoints && !comment) context.addIssue({ code: "custom", path: ["comment"], message: "Tell the learner what to improve" });
  });

const gradeSchema = z.object({ points: z.number(), comment: z.string(), passed: z.boolean(), byName: z.string(), at: isoDate });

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
