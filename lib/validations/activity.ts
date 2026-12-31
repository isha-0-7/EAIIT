import { z } from "zod";

import { isoDate } from "./common";
import { roleSchema } from "./user";

export const notificationSchema = z.object({
  id: z.string(),
  userId: z.string(),
  type: z.enum(["invite", "assignment", "completion", "review", "query", "session"]),
  title: z.string(),
  body: z.string(),
  href: z.string().nullable(),
  readAt: isoDate.nullable(),
  createdAt: isoDate,
});
export type Notification = z.infer<typeof notificationSchema>;

export const emailLogSchema = z.object({
  id: z.string(),
  orgId: z.string().nullable(),
  to: z.string(),
  type: z.enum(["invite", "assignment", "completion", "account"]),
  subject: z.string(),
  body: z.string(),
  at: isoDate,
});
export type EmailLog = z.infer<typeof emailLogSchema>;

export const AUDIT_ACTIONS = [
  "course.submitted",
  "course.approved",
  "course.sent_back",
  "course.published",
  "course.version_created",
  "user.invited",
  "user.role_changed",
  "user.activated",
  "user.deactivated",
  "user.joined",
  "user.approved",
  "user.declined",
  "user.password_reset",
  "user.signed_in",
  "organization.created",
  "organization.updated",
  "organization.suspended",
  "organization.reactivated",
  "assignment.created",
  "certificate.issued",
  "activity.graded",
  "query.raised",
  "query.resolved",
  "cohort.created",
  "cohort.updated",
  "cohort.deleted",
  "session.scheduled",
  "session.cancelled",
  "ai.generated",
  "ai.failed",
  "settings.updated",
  "access.denied",
] as const;

export const auditEventSchema = z.object({
  id: z.string(),
  orgId: z.string().nullable(),
  orgName: z.string().nullable(),
  actorId: z.string(),
  actorName: z.string(),
  actorRole: roleSchema,
  action: z.enum(AUDIT_ACTIONS),
  target: z.string(),
  detail: z.string(),
  outcome: z.enum(["success", "denied", "failed"]),
  at: isoDate,
});
export type AuditEvent = z.infer<typeof auditEventSchema>;
export type AuditAction = AuditEvent["action"];
