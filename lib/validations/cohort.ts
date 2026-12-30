import { z } from "zod";

import { TEXT_LIMITS } from "@/lib/constants/limits";

import { dayDate, isoDate } from "./common";
import { assignmentStatusSchema } from "./learning";
import { coverTemplateSchema } from "./templates";
import { lineText, optionalText } from "./text";

export const attendanceSchema = z.enum(["present", "absent"]);
export type Attendance = z.infer<typeof attendanceSchema>;

export const sessionModeSchema = z.enum(["online", "in_person"]);

export const cohortSessionSchema = z.object({
  id: z.string(),
  cohortId: z.string(),
  title: z.string(),
  startsAt: isoDate,
  minutes: z.number(),
  mode: sessionModeSchema,
  /** The meeting link, or the room or address. */
  place: z.string(),
  notes: z.string(),
  isCancelled: z.boolean(),
  /** By learner id. Empty until the manager takes attendance. */
  attendance: z.record(z.string(), attendanceSchema),
});
export type CohortSession = z.infer<typeof cohortSessionSchema>;

/** What a learner sees. It leaves out who else came. */
export const learnerSessionSchema = cohortSessionSchema.omit({ attendance: true }).extend({
  cohortName: z.string(),
  courseTitle: z.string(),
  managerName: z.string(),
});
export type LearnerSession = z.infer<typeof learnerSessionSchema>;

export const cohortMemberSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  status: assignmentStatusSchema.nullable(),
  completedLessons: z.number(),
  totalLessons: z.number(),
});
export type CohortMember = z.infer<typeof cohortMemberSchema>;

export const cohortSchema = z.object({
  id: z.string(),
  name: z.string(),
  courseId: z.string(),
  courseTitle: z.string(),
  category: z.string(),
  thumbnailAssetId: z.string().nullable(),
  coverTemplate: coverTemplateSchema,
  members: z.array(cohortMemberSchema),
  /** In order of time. */
  sessions: z.array(cohortSessionSchema),
});
export type Cohort = z.infer<typeof cohortSchema>;

/** The manager's own team, and the courses that were assigned to it. */
export const cohortOptionsSchema = z.object({
  learners: z.array(z.object({ id: z.string(), name: z.string(), email: z.string() })),
  courses: z.array(z.object({ id: z.string(), title: z.string(), learnerIds: z.array(z.string()) })),
});
export type CohortOptions = z.infer<typeof cohortOptionsSchema>;

export const cohortInput = z.object({
  name: lineText({ message: "Enter a name of at least 3 characters", min: 3, max: TEXT_LIMITS.name }),
  courseId: z.string().min(1, "Choose a course"),
  learnerIds: z.array(z.string()).min(1, "Choose at least one learner"),
});
export type CohortInput = z.infer<typeof cohortInput>;

const sessionFields = z.object({
  title: lineText({ message: "Enter a title of at least 3 characters", min: 3 }),
  minutes: z.number().int().min(5).max(480),
  mode: sessionModeSchema,
  place: lineText({ message: "Enter where the session takes place", max: TEXT_LIMITS.url }),
  notes: optionalText(TEXT_LIMITS.notes),
});

/** Learners open the link, so only web addresses are allowed. */
const hasValidPlace = ({ mode, place }: { mode: string; place: string }) =>
  mode !== "online" || z.url({ protocol: /^https?$/ }).safeParse(place).success;
const placeError = { path: ["place"], error: "Enter a full link, such as https://meet.example.com/room" };

export const sessionInput = sessionFields.extend({ startsAt: isoDate }).refine(hasValidPlace, placeError);
export type SessionInput = z.infer<typeof sessionInput>;

/** The form asks for the day and the time separately. */
export const sessionForm = sessionFields
  .extend({ date: dayDate, time: z.string().regex(/^\d{2}:\d{2}$/, "Choose a time") })
  .refine(hasValidPlace, placeError)
  .refine(({ date, time }) => new Date(`${date}T${time}`).getTime() > Date.now(), { path: ["time"], error: "Choose a time in the future" });
export type SessionForm = z.infer<typeof sessionForm>;

export const attendanceInput = z.object({ attendance: z.record(z.string(), attendanceSchema) });
export type AttendanceInput = z.infer<typeof attendanceInput>;
