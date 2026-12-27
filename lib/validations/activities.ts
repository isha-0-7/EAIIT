import { z } from "zod";

import { assetSchema, questionSchema, quizSchema, richDocSchema } from "./content";

const optionSchema = z.object({ id: z.string(), text: z.string() });

const chapterSchema = z.object({ id: z.string(), title: z.string(), doc: richDocSchema });

/** `target` is the id of another page, or `END`. */
const branchingPageSchema = z.object({
  id: z.string(),
  title: z.string(),
  doc: richDocSchema,
  choices: z.array(optionSchema.extend({ target: z.string() })),
});

export const feedbackQuestionSchema = z.object({
  id: z.string(),
  prompt: z.string(),
  kind: z.enum(["rating", "text", "choice"]),
  options: z.array(optionSchema),
  isRequired: z.boolean(),
});
export type FeedbackQuestion = z.infer<typeof feedbackQuestionSchema>;

export const databaseFieldSchema = z.object({
  id: z.string(),
  label: z.string(),
  kind: z.enum(["text", "long", "number", "date", "link"]),
  isRequired: z.boolean(),
});
export type DatabaseField = z.infer<typeof databaseFieldSchema>;

const quizActivitySchema = z.object({
  ...quizSchema.shape,
  type: z.literal("quiz"),
  /** Zero means no limit. */
  maxAttempts: z.number().int().min(0),
});

const otherActivities = [
  z.object({ type: z.literal("page") }),
  z.object({ type: z.literal("text") }),
  z.object({ type: z.literal("book"), chapters: z.array(chapterSchema) }),
  z.object({ type: z.literal("file"), file: assetSchema.nullable() }),
  z.object({ type: z.literal("folder"), files: z.array(assetSchema) }),
  z.object({ type: z.literal("url"), href: z.string() }),
  z.object({ type: z.literal("lesson"), pages: z.array(branchingPageSchema) }),
  z.object({
    type: z.literal("assignment"),
    allowText: z.boolean(),
    allowFiles: z.boolean(),
    maxPoints: z.number().int().min(1),
    passPoints: z.number().int().min(0),
    /** When false, handing it in is enough to complete the activity. */
    requirePass: z.boolean(),
  }),
  z.object({
    type: z.literal("choice"),
    question: z.string(),
    options: z.array(optionSchema),
    allowMultiple: z.boolean(),
    showResults: z.boolean(),
  }),
  z.object({ type: z.literal("feedback"), isAnonymous: z.boolean(), questions: z.array(feedbackQuestionSchema) }),
  z.object({ type: z.literal("forum") }),
  z.object({
    type: z.literal("glossary"),
    entries: z.array(z.object({ id: z.string(), term: z.string(), definition: z.string() })),
    allowLearnerEntries: z.boolean(),
  }),
  z.object({ type: z.literal("database"), fields: z.array(databaseFieldSchema), minEntries: z.number().int().min(1) }),
] as const;

export const activitySchema = z.discriminatedUnion("type", [quizActivitySchema, ...otherActivities]);
export type Activity = z.infer<typeof activitySchema>;
export type ActivityType = Activity["type"];
export type ActivityOf<T extends ActivityType> = Extract<Activity, { type: T }>;

/** Sent to learners, so it must never include the correct answers. */
export const learnerActivitySchema = z.discriminatedUnion("type", [
  quizActivitySchema.extend({ questions: z.array(questionSchema.pick({ id: true, prompt: true, options: true }).strict()) }),
  ...otherActivities,
]);
export type LearnerActivity = z.infer<typeof learnerActivitySchema>;
export type LearnerActivityOf<T extends ActivityType> = Extract<LearnerActivity, { type: T }>;

export function toLearnerActivity(activity: Activity): LearnerActivity {
  if (activity.type !== "quiz") return activity;

  return { ...activity, questions: activity.questions.map(({ id, prompt, options }) => ({ id, prompt, options })) };
}

const BY_HAND: readonly ActivityType[] = ["page", "text", "book", "file", "folder", "url", "glossary"];

/** Reading material. Everything else is complete once the learner takes part. */
export function isCompletedByHand(type: ActivityType): boolean {
  return BY_HAND.includes(type);
}
