import type { Session } from "./session";

/** The six platform roles defined in section 7.1 of the BRD. */
export const ROLES = [
  "platform_admin",
  "tenant_admin",
  "author",
  "reviewer",
  "manager",
  "learner",
] as const;

export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  platform_admin: "Platform admin",
  tenant_admin: "Tenant admin",
  author: "Author",
  reviewer: "Reviewer",
  manager: "Manager",
  learner: "Learner",
};

/** Where each role lands after signing in. */
export const ROLE_HOME: Record<Role, string> = {
  platform_admin: "/admin/overview",
  tenant_admin: "/admin/overview",
  author: "/courses",
  reviewer: "/review-dashboard",
  manager: "/reports",
  learner: "/home",
};

export function hasAnyRole(
  session: Pick<Session, "roles"> | null,
  roles: readonly Role[],
): boolean {
  return session?.roles.some((role) => roles.includes(role)) ?? false;
}
