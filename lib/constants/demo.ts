import type { Role } from "@/lib/auth/role-guards";

export const DEMO_PASSWORD = "Learning-2027";
export const DEMO_CODE = "246810";
/** Joins Sahyadri Finance, the organization of the demo accounts. */
export const DEMO_JOIN_CODE = "SAHY-2027";

export const IS_DEMO = process.env.NEXT_PUBLIC_API_MODE !== "live";

/** One account per role. The sign-in page and the mock backend both use it. */
export const DEMO_USERS: readonly {
  id: string;
  role: Role;
  name: string;
  email: string;
  orgId: string | null;
}[] = [
  { id: "usr_platform", role: "platform_admin", name: "Anika Rao", email: "anika.rao@eaiit.example", orgId: null },
  { id: "usr_admin", role: "tenant_admin", name: "Rohan Mehta", email: "rohan.mehta@sahyadri.example", orgId: "org_sahyadri" },
  { id: "usr_author", role: "author", name: "Priya Nair", email: "priya.nair@sahyadri.example", orgId: "org_sahyadri" },
  { id: "usr_reviewer", role: "reviewer", name: "Dev Kulkarni", email: "dev.kulkarni@sahyadri.example", orgId: "org_sahyadri" },
  { id: "usr_manager", role: "manager", name: "Sara Thomas", email: "sara.thomas@sahyadri.example", orgId: "org_sahyadri" },
  { id: "usr_learner_1", role: "learner", name: "Arjun Iyer", email: "arjun.iyer@sahyadri.example", orgId: "org_sahyadri" },
];
