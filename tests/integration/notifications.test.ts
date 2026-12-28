import { beforeEach, expect, it } from "vitest";

import type { EmailLog, Notification } from "@/lib/validations/activity";
import type { Paginated } from "@/lib/validations/common";
import { addDays, toDay } from "@/lib/utils/format";

import { call, signInAs } from "../fixtures/mock-api";

const latestEmail = async (type: EmailLog["type"]) =>
  (await call<Paginated<EmailLog>>("GET", `/emails?type=${type}`)).data.results[0];
const notifications = async () => (await call<Notification[]>("GET", "/notifications")).data;

beforeEach(() => localStorage.clear());

it("logs an email for an invitation", async () => {
  await signInAs("tenant_admin");
  const invite = { name: "New Person", email: "new.person@sahyadri.example", role: "learner", managerId: null, reviewerId: null };
  await call("POST", "/users/invite", invite);

  expect(await latestEmail("invite")).toMatchObject({ to: invite.email });
});

it("notifies a new learner about an assignment, until they read it", async () => {
  await signInAs("tenant_admin");
  const invite = { name: "New Person", email: "new.person@sahyadri.example", role: "learner", managerId: null, reviewerId: null };
  const { data: person } = await call<{ id: string; inviteLink: string }>("POST", "/users/invite", invite);
  await call("POST", `/auth/invites/${person.inviteLink.split("=")[1]}`, { password: "Str0ng-Password" });
  await call("POST", "/auth/mfa", { code: "246810" });

  await signInAs("tenant_admin");
  const dueDate = toDay(addDays(new Date(), 7));
  const { data } = await call("POST", "/assignments", { courseId: "crs_sahyadri_1", learnerIds: [person.id], dueDate });
  expect(data).toMatchObject({ created: 1 });
  expect(await latestEmail("assignment")).toMatchObject({ to: invite.email });

  await call("POST", "/auth/sign-in", { email: invite.email, password: "Str0ng-Password" });
  await call("POST", "/auth/mfa", { code: "246810" });
  expect((await notifications()).find(({ type }) => type === "assignment")).toMatchObject({ readAt: null });
  await call("POST", "/notifications/read", { ids: null, read: true });
  expect((await notifications()).every(({ readAt }) => readAt)).toBe(true);
});
