import { z } from "zod";

import { toDay } from "@/lib/utils/format";

import { dayDate, isoDate } from "./common";
import { learnerActivitySchema } from "./activities";
import { courseContentSchema, lessonSchema, moduleSchema, questionSchema } from "./course";
import { certificateStyleSchema, certificateTemplateSchema, coverTemplateSchema } from "./templates";

export const assignmentStatusSchema = z.enum([
  "not_started",
  "in_progress",
  "completed",
]);
export type AssignmentStatus = z.infer<typeof assignmentStatusSchema>;

export const assignmentSchema = z.object({
  id: z.string(),
  courseId: z.string(),
  courseTitle: z.string(),
  courseDescription: z.string(),
  category: z.string(),
  thumbnailAssetId: z.string().nullable(),
  coverTemplate: coverTemplateSchema,
  versionNumber: z.number(),
  learnerId: z.string(),
  learnerName: z.string(),
  learnerEmail: z.string(),
  managerName: z.string().nullable(),
  dueDate: dayDate,
  assignedAt: isoDate,
  assignedByName: z.string(),
  status: assignmentStatusSchema,
  isOverdue: z.boolean(),
  completedAt: isoDate.nullable(),
  completedLate: z.boolean(),
  lessonsPerModule: z.array(z.number()),
  completedLessons: z.number(),
  totalLessons: z.number(),
  minutes: z.number(),
  bestScore: z.number().nullable(),
  lastActivityAt: isoDate.nullable(),
  certificateId: z.string().nullable(),
});
export type Assignment = z.infer<typeof assignmentSchema>;

export const assignInput = z.object({
  courseId: z.string().min(1, "Choose a course"),
  learnerIds: z.array(z.string()).min(1, "Choose at least one learner"),
  dueDate: dayDate.refine((day) => day >= toDay(new Date()), "Choose a due date from today onwards"),
});
export type AssignInput = z.infer<typeof assignInput>;

/** Only what choosing learners takes, because reviewers see it too. */
export const assignableLearnerSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  isInvited: z.boolean(),
});

export const assignResultSchema = z.object({
  created: z.number(),
  skipped: z.number(),
});

export const progressInput = z.object({
  lessonId: z.string(),
  /** How far down the lesson the learner scrolled, from 0 to 1. */
  position: z.number().min(0).max(1),
  completed: z.boolean(),
});
export type ProgressInput = z.infer<typeof progressInput>;

/** Leaves out the correct answers of quizzes inside the course. */
export const learnerLessonSchema = lessonSchema.extend({ activity: learnerActivitySchema });
export type LearnerLesson = z.infer<typeof learnerLessonSchema>;

export const playerSchema = z.object({
  assignment: assignmentSchema,
  description: z.string(),
  modules: z.array(moduleSchema.extend({ lessons: z.array(learnerLessonSchema) })),
  completedLessonIds: z.array(z.string()),
  lastLessonId: z.string().nullable(),
  lastPosition: z.number(),
  passMark: z.number(),
  questionCount: z.number(),
});
export type PlayerData = z.infer<typeof playerSchema>;

/** Sent to learners, so it must never include the correct answers. */
export const learnerQuizSchema = z.object({
  assignmentId: z.string(),
  courseTitle: z.string(),
  instructions: z.string(),
  passMark: z.number(),
  isUnlocked: z.boolean(),
  attemptCount: z.number(),
  bestScore: z.number().nullable(),
  hasPassed: z.boolean(),
  certificateId: z.string().nullable(),
  questions: z.array(questionSchema.pick({ id: true, prompt: true, options: true }).strict()),
});
export type LearnerQuiz = z.infer<typeof learnerQuizSchema>;

export const attemptInput = z.object({
  /** Repeating a request with the same key returns the first result. */
  idempotencyKey: z.string(),
  answers: z.record(z.string(), z.string()),
});
export type AttemptInput = z.infer<typeof attemptInput>;

export const attemptResultSchema = z.object({
  id: z.string(),
  score: z.number(),
  correctCount: z.number(),
  questionCount: z.number(),
  passMark: z.number(),
  passed: z.boolean(),
  submittedAt: isoDate,
  certificateId: z.string().nullable(),
  /** Which answers were right. Explanations are included only after a pass. */
  answers: z.array(
    z.object({
      questionId: z.string(),
      isCorrect: z.boolean(),
      explanation: z.string().nullable(),
    }),
  ),
});
export type AttemptResult = z.infer<typeof attemptResultSchema>;

export const certificateSchema = z.object({
  id: z.string(),
  code: z.string(),
  learnerName: z.string(),
  orgName: z.string(),
  courseTitle: z.string(),
  versionNumber: z.number(),
  score: z.number(),
  /** Kept from the day it was issued, so later versions of the course can't change it. */
  template: certificateTemplateSchema,
  /** The template's colors and wording on that day. Null for a ready-made design. */
  style: certificateStyleSchema.nullable().default(null),
  issuedAt: isoDate,
});
export type Certificate = z.infer<typeof certificateSchema>;

/** A certificate in the learner's own list. The category sets the color of its cover. */
export const earnedCertificateSchema = certificateSchema.extend({ category: z.string() });
export type EarnedCertificate = z.infer<typeof earnedCertificateSchema>;

export const verificationSchema = certificateSchema.omit({
  id: true,
  score: true,
  versionNumber: true,
  template: true,
  style: true,
});
export type Verification = z.infer<typeof verificationSchema>;

export const catalogCourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  category: z.string(),
  thumbnailAssetId: z.string().nullable(),
  coverTemplate: coverTemplateSchema,
  versionNumber: z.number(),
  publishedAt: isoDate,
  lessonsPerModule: z.array(z.number()),
  moduleTitles: z.array(z.string()),
  minutes: z.number(),
  questionCount: z.number(),
  passMark: z.number(),
  assignmentId: z.string().nullable(),
  assignedCount: z.number(),
});
export type CatalogCourse = z.infer<typeof catalogCourseSchema>;

export { courseContentSchema };
