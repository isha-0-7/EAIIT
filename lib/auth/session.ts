import type { Permission } from "./permissions";
import type { Role } from "./role-guards";

export interface Session {
  userId: string;
  name: string;
  email: string;
  /** Null for platform admins, who don't belong to a customer. */
  orgId: string | null;
  orgName: string | null;
  /** Null shows the person's initials. */
  avatarUrl: string | null;
  /** The manager of this person's team. For learners, whoever answers their queries. */
  managerName: string | null;
  /** Who reviews this author's courses. */
  reviewerName: string | null;
  roles: readonly Role[];
  permissions: readonly Permission[];
}
