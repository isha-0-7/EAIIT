import type { Permission } from "./permissions";
import type { Role } from "./role-guards";

export interface Session {
  userId: string;
  name: string;
  email: string;
  /** Null for platform admins, who don't belong to a customer. */
  orgId: string | null;
  orgName: string | null;
  roles: readonly Role[];
  permissions: readonly Permission[];
}
