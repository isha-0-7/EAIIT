import type {
  AuditEvent,
  EmailLog,
  Notification,
} from "@/lib/validations/activity";
import type { ResponseData } from "@/lib/validations/activity-responses";
import type { AiJob } from "@/lib/validations/ai";
import type {
  Asset,
  CourseContent,
  CourseStatus,
  CourseVersion,
  ReviewEvent,
} from "@/lib/validations/course";
import type { AttemptResult, Certificate } from "@/lib/validations/learning";
import type { CohortSession } from "@/lib/validations/cohort";
import type { QueryMessage, QueryStatus } from "@/lib/validations/query";
import type {
  Organization,
  PlatformSettings,
} from "@/lib/validations/organization";
import type { User } from "@/lib/validations/user";

export interface UserRow extends User {
  /** Not a secure hash. This only lets the demo compare what was typed. */
  passwordMark: string | null;
  inviteToken: string | null;
}

export interface CourseRow {
  id: string;
  orgId: string;
  authorId: string;
  source: "manual" | "ai";
  status: CourseStatus;
  createdAt: string;
  updatedAt: string;
  submittedAt: string | null;
  submittedById: string | null;
  approvedByName: string | null;
  draft: CourseContent | null;
  revision: number;
  versions: CourseVersion[];
}

export interface AssignmentRow {
  id: string;
  orgId: string;
  courseId: string;
  versionNumber: number;
  learnerId: string;
  dueDate: string;
  assignedAt: string;
  assignedById: string;
  completedLessonIds: string[];
  lastLessonId: string | null;
  lastPosition: number;
  lastActivityAt: string | null;
  completedAt: string | null;
}

export interface AttemptRow {
  result: AttemptResult;
  assignmentId: string;
  idempotencyKey: string;
}

/** What someone did in an activity: a post, a vote, a submission and so on. */
export interface ResponseRow {
  id: string;
  orgId: string;
  courseId: string;
  lessonId: string;
  /** Null for replies from the course team. */
  assignmentId: string | null;
  userId: string;
  userName: string;
  idempotencyKey: string;
  at: string;
  data: ResponseData;
}

export interface CohortRow {
  id: string;
  orgId: string;
  managerId: string;
  name: string;
  courseId: string;
  learnerIds: string[];
  createdAt: string;
}

export interface SessionRow extends CohortSession {
  orgId: string;
}

export interface QueryRow {
  id: string;
  orgId: string;
  learnerId: string;
  assignmentId: string;
  lessonId: string | null;
  subject: string;
  status: QueryStatus;
  createdAt: string;
  updatedAt: string;
  messages: QueryMessage[];
}

export interface CertificateRow extends Certificate {
  orgId: string;
  learnerId: string;
  assignmentId: string;
}

export interface JobRow extends AiJob {
  orgId: string;
  createdById: string;
  startedAt: string;
  willFail: boolean;
  sourceText: string | null;
  idempotencyKey: string;
}

export interface UsageRow {
  orgId: string;
  at: string;
  tokens: number;
  cost: number;
}

export interface Db {
  schema: number;
  organizations: Organization[];
  users: UserRow[];
  courses: CourseRow[];
  reviews: ReviewEvent[];
  assignments: AssignmentRow[];
  attempts: AttemptRow[];
  certificates: CertificateRow[];
  notifications: Notification[];
  emails: EmailLog[];
  audit: AuditEvent[];
  jobs: JobRow[];
  usage: UsageRow[];
  /** `ownerId` is set for files that a learner handed in. */
  assets: (Asset & { orgId: string; ownerId?: string | null })[];
  responses: ResponseRow[];
  cohorts: CohortRow[];
  sessions: SessionRow[];
  queries: QueryRow[];
  settings: PlatformSettings;
  sessionUserId: string | null;
  mfaUserId: string | null;
  aiOutage: boolean;
}
