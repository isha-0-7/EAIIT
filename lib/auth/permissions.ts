import type { Role } from "./role-guards";
import type { Session } from "./session";

/** Written as `resource:action`. */
export type Permission = `${string}:${string}`;

/**
 * What each role may do. The interface uses this to hide actions; the backend
 * has to enforce the same rules, as the mock server does.
 */
export const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  platform_admin: [
    "organizations:manage",
    "platform:configure",
    "dashboard:read",
    "audit:read",
  ],
  tenant_admin: [
    "users:manage",
    "assignments:manage",
    "assignments:create",
    "catalog:read",
    "reports:read",
    "dashboard:read",
    "organization:read",
    "audit:read",
  ],
  author: ["courses:read", "courses:write", "courses:publish", "ai:generate"],
  reviewer: ["courses:read", "courses:review", "courses:publish", "assignments:create"],
  manager: ["reports:read", "cohorts:manage", "queries:answer"],
  learner: ["learning:read", "catalog:read", "queries:raise"],
};

export function hasPermission(
  session: Pick<Session, "permissions"> | null,
  permission: Permission,
): boolean {
  return session?.permissions.includes(permission) ?? false;
}
