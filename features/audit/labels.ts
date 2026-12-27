import type { AuditAction } from "@/lib/validations/activity";

export const ACTION_LABELS: Record<AuditAction, string> = {
  "course.submitted": "Submitted a course",
  "course.approved": "Approved a course",
  "course.sent_back": "Sent a course back",
  "course.published": "Published a course",
  "course.version_created": "Started a new version",
  "user.invited": "Invited a user",
  "user.role_changed": "Changed a role",
  "user.activated": "Activated a user",
  "user.deactivated": "Deactivated a user",
  "user.joined": "Joined",
  "user.signed_in": "Signed in",
  "organization.created": "Created an organization",
  "organization.updated": "Updated an organization",
  "organization.suspended": "Suspended an organization",
  "organization.reactivated": "Reactivated an organization",
  "assignment.created": "Assigned a course",
  "certificate.issued": "Earned a certificate",
  "activity.graded": "Graded an assignment",
  "ai.generated": "Generated an AI draft",
  "ai.failed": "Had an AI generation fail",
  "settings.updated": "Changed settings",
  "access.denied": "Was denied access",
};

/** Filter choices. Each one matches every action that starts with its value. */
export const ACTION_GROUPS = [
  { value: "course", label: "Courses" },
  { value: "user", label: "Users and roles" },
  { value: "organization", label: "Organizations" },
  { value: "assignment", label: "Assignments" },
  { value: "activity", label: "Grading" },
  { value: "certificate", label: "Certificates" },
  { value: "ai", label: "AI Studio" },
  { value: "access", label: "Denied access" },
  { value: "settings", label: "Settings" },
];
