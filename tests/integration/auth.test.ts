import { describe, expect, it } from "vitest";

import { hasPermission } from "@/lib/auth/permissions";
import { hasAnyRole } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";

const session: Session = {
  userId: "1",
  name: "Test User",
  email: "test@example.com",
  orgId: "org",
  orgName: "Org",
  avatarUrl: null,
  managerName: null,
  reviewerName: null,
  roles: ["author"],
  permissions: ["example:read"],
};

describe("authorization helpers", () => {
  it("denies everything without a session", () => {
    expect(hasPermission(null, "example:read")).toBe(false);
    expect(hasAnyRole(null, ["author"])).toBe(false);
  });

  it("grants only what the session holds", () => {
    expect(hasPermission(session, "example:read")).toBe(true);
    expect(hasPermission(session, "example:write")).toBe(false);
    expect(hasAnyRole(session, ["tenant_admin", "author"])).toBe(true);
    expect(hasAnyRole(session, ["tenant_admin"])).toBe(false);
  });
});
