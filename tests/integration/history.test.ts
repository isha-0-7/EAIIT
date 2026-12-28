import { beforeEach, expect, it } from "vitest";

import { loadDb, saveDb } from "@/lib/api/mock/store";
import type { Assignment, PlayerData } from "@/lib/validations/learning";
import type { Dashboard, History } from "@/lib/validations/reporting";
import { addDays, toDay } from "@/lib/utils/format";

import { call, signInAs } from "../fixtures/mock-api";

const get = async (query: string) => (await call<History>("GET", `/dashboard/history?${query}`)).data;
const now = new Date();

beforeEach(() => localStorage.clear());

it("ends at the numbers of today, and every period adds up", async () => {
  await signInAs("tenant_admin");
  const { data: dashboard } = await call<Dashboard>("GET", "/dashboard");
  const { periods } = await get("unit=month");

  expect(periods.at(-1)).toMatchObject({
    period: `${toDay(now).slice(0, 7)}-01`,
    learners: dashboard.learners,
    publishedCourses: dashboard.courses.published,
    assigned: dashboard.completion.assigned,
    completed: dashboard.completion.completed,
    pending: dashboard.completion.inProgress,
    notStarted: dashboard.completion.notStarted,
  });
  expect(periods.reduce((sum, row) => sum + row.newAssignments, 0)).toBe(dashboard.completion.assigned);
  for (const row of periods) expect(row.completed + row.pending + row.notStarted).toBe(row.assigned);
});

it("cuts any range into periods, without days from the future", async () => {
  await signInAs("tenant_admin");
  const range = await get("from=2026-01-15&to=2026-03-10&unit=month");
  expect(range).toMatchObject({ from: "2026-01-15", to: "2026-03-10", unit: "month" });
  expect(range.periods.map(({ period }) => period)).toEqual(["2026-01-15", "2026-02-01", "2026-03-01"]);
  expect((await get("from=2026-01-15&to=2026-01-20")).periods).toHaveLength(6);

  const year = await get("from=2026-01-01&to=2099-12-31&unit=year");
  expect(year.to).toBe(toDay(now));
  for (const query of ["unit=decade", "from=banana", "from=2026-03-10&to=2026-01-15", "from=2000-01-01&unit=day"]) {
    expect((await call("GET", `/dashboard/history?${query}`)).status, query).toBe(422);
  }
});

it("counts each active person once per period", async () => {
  const today = toDay(now);
  const db = loadDb();
  for (const user of db.users) user.activeDays = user.id === "usr_learner_1" ? [toDay(addDays(now, -3)), toDay(addDays(now, -2)), today] : [];
  saveDb(db);
  await signInAs("tenant_admin"); // Counts as activity too.

  const { periods } = await get(`from=${toDay(addDays(now, -3))}&to=${today}&unit=day`);
  expect(periods.map(({ activeUsers }) => activeUsers)).toEqual([1, 1, 0, 2]);
  const { data } = await call<Dashboard>("GET", "/dashboard");
  expect(data.activeUsers).toBe(2);
});

it("ends every trend at the number of today", async () => {
  await signInAs("tenant_admin");
  const { data } = await call<Dashboard>("GET", "/dashboard");
  const last = Object.fromEntries(Object.entries(data.trends).map(([key, points]) => [key, points.at(-1)]));
  expect(last).toMatchObject({
    learners: data.learners,
    activeUsers: data.activeUsers,
    assignments: data.completion.assigned,
    overdue: data.completion.overdue,
    courses: data.courses.total,
    published: data.courses.published,
    drafts: data.courses.draft,
    pendingReview: data.courses.pendingReview,
  });
});

it("turns the months in stored demo data into days", () => {
  const old = loadDb();
  const users = old.users.map(({ activeDays: _days, ...user }) => ({ ...user, activeMonths: ["2026-01"] }));
  localStorage.setItem("eaiit.mock-db", JSON.stringify({ ...old, schema: 6, users }));

  const db = loadDb();
  expect(db.assignments).toHaveLength(old.assignments.length);
  const active = db.users.find(({ lastActiveAt }) => lastActiveAt);
  expect(active?.activeDays.length).toBeGreaterThan(0);
  expect(active).not.toHaveProperty("activeMonths");
});

it("moves a course from not started to pending when the learner opens it", async () => {
  await signInAs("tenant_admin");
  const before = (await get("unit=month")).periods.at(-1);
  await signInAs("learner");
  const { data: mine } = await call<Assignment[]>("GET", "/learning/assignments");
  const id = mine.find(({ status }) => status === "not_started")?.id;
  const { data } = await call<PlayerData>("GET", `/learning/assignments/${id}`);
  await call("POST", `/learning/assignments/${id}/progress`, { lessonId: data.modules[0]?.lessons[0]?.id, position: 0.1, completed: false });

  await signInAs("tenant_admin");
  const after = (await get("unit=month")).periods.at(-1);
  expect(after?.notStarted).toBe((before?.notStarted ?? 0) - 1);
  expect(after?.pending).toBe((before?.pending ?? 0) + 1);
});

it("keeps organizations apart, and shows all of them to the platform", async () => {
  await signInAs("tenant_admin");
  const own = (await get("unit=year")).periods.at(-1);
  await signInAs("platform_admin");
  const all = (await get("unit=year")).periods.at(-1);
  expect(all?.learners).toBeGreaterThan(own?.learners ?? 0);
  await signInAs("manager");
  expect((await call("GET", "/dashboard/history?unit=year")).status).toBe(403);
});
