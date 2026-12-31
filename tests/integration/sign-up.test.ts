import { beforeEach, describe, expect, it } from "vitest";

import { loadDb, saveDb } from "@/lib/api/mock/store";
import type { EmailLog } from "@/lib/validations/activity";
import type { Paginated } from "@/lib/validations/common";
import type { OrganizationDetail } from "@/lib/validations/organization";
import type { JoinRequest } from "@/lib/validations/sign-up";
import { signUpMemberInput } from "@/lib/validations/sign-up";

import { call, signInAs } from "../fixtures/mock-api";

const PASSWORD = "Str0ng-Password";
const CODE = "246810";
const company = { name: "Asha Pillai", email: "asha@newco.example", organization: "Newco Learning", industry: "Technology", password: PASSWORD };
const member = { name: "Ravi Menon", email: "ravi@sahyadri.example", joinCode: "SAHY-2027", role: "learner", password: PASSWORD };

const signIn = (email: string, password = PASSWORD) => call<{ detail?: string }>("POST", "/auth/sign-in", { email, password });
const requests = async () => (await call<JoinRequest[]>("GET", "/join-requests")).data;

async function requestAndGetId(input: Record<string, unknown> = member) {
  expect((await call("POST", "/auth/sign-up/member", input)).status).toBe(200);
  await signInAs("tenant_admin");
  const [request] = await requests();
  if (!request) throw new Error("There is no request");
  return request.id;
}

beforeEach(() => localStorage.clear());

describe("signing up a new organization", () => {
  it("makes the person its first admin, after the verification code", async () => {
    expect((await call("POST", "/auth/sign-up/organization", company)).status).toBe(200);
    expect((await call("GET", "/auth/session")).data).toBeNull();

    const { data } = await call("POST", "/auth/mfa", { code: CODE });
    expect(data).toMatchObject({ roles: ["tenant_admin"], orgName: company.organization, email: company.email });
    const { data: org } = await call<OrganizationDetail>("GET", "/organization");
    expect(org).toMatchObject({ userCount: 1, status: "active" });
    expect(org.joinCode).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });

  it("refuses a name or an email address that is taken", async () => {
    const taken = { ...company, organization: "sahyadri finance" };
    expect((await call("POST", "/auth/sign-up/organization", taken)).status).toBe(409);
    const known = { ...company, email: "Rohan.Mehta@sahyadri.example" };
    expect((await call("POST", "/auth/sign-up/organization", known)).status).toBe(409);
    expect(loadDb().organizations.some(({ name }) => name === company.organization)).toBe(false);
  });

  it("refuses a weak password", async () => {
    expect((await call("POST", "/auth/sign-up/organization", { ...company, password: "weak" })).status).toBe(422);
  });
});

describe("signing up to join an organization", () => {
  it.each(["learner", "author", "reviewer", "manager", "tenant_admin"])("lets a %s in only after approval", async (role) => {
    const id = await requestAndGetId({ ...member, role });
    const waiting = await signIn(member.email);
    expect(waiting.status).toBe(403);
    expect(waiting.data.detail).toMatch(/waiting/);

    await signInAs("tenant_admin");
    expect((await call("POST", `/join-requests/${id}/approve`, { role, managerId: null, reviewerId: null })).status).toBe(200);
    expect(await requests()).toEqual([]);
    expect((await signIn(member.email)).status).toBe(200);
    expect((await call("POST", "/auth/mfa", { code: CODE })).data).toMatchObject({ roles: [role], orgName: "Sahyadri Finance" });
  });

  it("never offers the platform admin role", async () => {
    expect((await call("POST", "/auth/sign-up/member", { ...member, role: "platform_admin" })).status).toBe(422);
    const id = await requestAndGetId();
    expect((await call("POST", `/join-requests/${id}/approve`, { role: "platform_admin", managerId: null, reviewerId: null })).status).toBe(422);
  });

  it("lets the admin correct the role and choose a manager", async () => {
    const id = await requestAndGetId({ ...member, role: "tenant_admin" });
    const { data } = await call("POST", `/join-requests/${id}/approve`, { role: "learner", managerId: "usr_manager", reviewerId: null });
    expect(data).toMatchObject({ role: "learner", managerName: "Sara Thomas", status: "active" });
  });

  it("keeps people out after a request is declined, and lets them ask again", async () => {
    const id = await requestAndGetId();
    expect((await call("POST", `/join-requests/${id}/decline`)).status).toBe(204);
    expect((await signIn(member.email)).status).toBe(400);
    expect((await call("POST", "/auth/sign-up/member", member)).status).toBe(200);
  });

  it("refuses a wrong code, a suspended organization and a second request", async () => {
    expect((await call("POST", "/auth/sign-up/member", { ...member, joinCode: "ZZZZ-9999" })).status).toBe(400);
    const db = loadDb();
    const suspended = db.organizations.find(({ status }) => status === "suspended");
    expect((await call("POST", "/auth/sign-up/member", { ...member, joinCode: suspended?.joinCode })).status).toBe(400);
    await call("POST", "/auth/sign-up/member", member);
    expect((await call("POST", "/auth/sign-up/member", member)).status).toBe(409);
  });

  it("shows requests only to admins of that organization", async () => {
    const id = await requestAndGetId();
    await signInAs("manager");
    expect((await call("GET", "/join-requests")).status).toBe(403);

    const db = loadDb();
    db.sessionUserId = "usr_kaveri_admin";
    saveDb(db);
    expect(await requests()).toEqual([]);
    expect((await call("POST", `/join-requests/${id}/approve`, { role: "learner", managerId: null, reviewerId: null })).status).toBe(403);
  });

  it("never sends the password to the admin", async () => {
    await requestAndGetId();
    expect(JSON.stringify(await requests())).not.toContain("passwordMark");
  });

  it("lets an invitation replace a request", async () => {
    await requestAndGetId();
    const invite = { name: member.name, email: member.email, role: "learner", managerId: null, reviewerId: null };
    expect((await call("POST", "/users/invite", invite)).status).toBe(200);
    expect(await requests()).toEqual([]);
  });

  it("accepts the code in any spelling", () => {
    expect(signUpMemberInput.shape.joinCode.parse(" sahy 2027 ")).toBe("SAHY-2027");
    expect(signUpMemberInput.shape.joinCode.safeParse("SAHY").success).toBe(false);
  });
});

describe("a forgotten password", () => {
  const EMAIL = "arjun.iyer@sahyadri.example";
  const ask = async (email = EMAIL) => (await call<{ demoLink: string | null }>("POST", "/auth/password-resets", { email })).data;
  const askForToken = async () => (await ask()).demoLink?.split("=")[1] ?? "";
  const NEW_PASSWORD = "Another-Pass-2028";

  it("is replaced through a link that works once", async () => {
    const token = await askForToken();
    expect((await call("GET", `/auth/password-resets/${token}`)).data).toEqual({ email: EMAIL });
    expect((await call("POST", `/auth/password-resets/${token}`, { password: NEW_PASSWORD })).status).toBe(204);

    expect((await signIn(EMAIL, "Learning-2027")).status).toBe(400);
    expect((await signIn(EMAIL, NEW_PASSWORD)).status).toBe(200);
    expect((await call("POST", `/auth/password-resets/${token}`, { password: NEW_PASSWORD })).status).toBe(404);
  });

  it("answers the same way for an unknown address, without a link", async () => {
    const reply = await call("POST", "/auth/password-resets", { email: "nobody@sahyadri.example" });
    expect(reply).toEqual({ status: 200, data: { demoLink: null } });
  });

  it("refuses a link that expired or was replaced by a newer one", async () => {
    const first = await askForToken();
    const second = await askForToken();
    expect((await call("GET", `/auth/password-resets/${first}`)).status).toBe(404);

    const db = loadDb();
    for (const reset of db.passwordResets) reset.expiresAt = new Date(Date.now() - 1000).toISOString();
    saveDb(db);
    expect((await call("GET", `/auth/password-resets/${second}`)).status).toBe(404);
  });

  it("signs the person out, and keeps the link out of the email log", async () => {
    await signInAs("learner");
    const token = await askForToken();
    await call("POST", `/auth/password-resets/${token}`, { password: NEW_PASSWORD });
    expect((await call("GET", "/auth/session")).data).toBeNull();

    await signInAs("tenant_admin");
    const { data } = await call<Paginated<EmailLog>>("GET", "/emails?type=account");
    expect(data.results[0]).toMatchObject({ to: EMAIL });
    expect(JSON.stringify(data)).not.toContain(token);
  });
});

it("gives organizations in older demo data a join code", () => {
  const old = loadDb();
  const organizations = old.organizations.map(({ joinCode: _code, ...org }) => org);
  localStorage.setItem("eaiit.mock-db", JSON.stringify({ ...old, schema: 7, organizations, joinRequests: undefined, passwordResets: undefined }));

  const db = loadDb();
  expect(db.organizations.every(({ joinCode }) => joinCode)).toBe(true);
  expect(db).toMatchObject({ joinRequests: [], passwordResets: [] });
});
