import { beforeEach, describe, expect, it } from "vitest";

import type { Person } from "@/features/users/types";
import { loadDb, saveDb } from "@/lib/api/mock/store";
import type { Notification } from "@/lib/validations/activity";
import type { Paginated } from "@/lib/validations/common";
import type { CourseDetail, CourseSummary } from "@/lib/validations/course";
import type { Dashboard } from "@/lib/validations/reporting";
import type { ReviewDashboard, ReviewHistory, TeamReport } from "@/lib/validations/team";

import { call, signInAs } from "../fixtures/mock-api";

const AUTHOR = "usr_author";
const REVIEWER = "usr_reviewer";
const OTHER_REVIEWER = "usr_reviewer_2";
/** In review, by the demo author. */
const COURSE = "crs_sahyadri_6";
/** Sent back, by the demo author. */
const SENT_BACK = "crs_sahyadri_8";

function signInById(id: string) {
  const db = loadDb();
  db.sessionUserId = id;
  saveDb(db);
}

async function change(id: string, body: Record<string, unknown>) {
  await signInAs("tenant_admin");
  return call<Person>("PATCH", `/users/${id}`, body);
}

const queue = async () => (await call<Paginated<CourseSummary>>("GET", "/courses?status=in_review&pageSize=50")).data.results.map(({ id }) => id);

beforeEach(() => localStorage.clear());

describe("the hierarchy", () => {
  it("places an author in the team of their reviewer's manager", async () => {
    const { data: before } = await change(AUTHOR, { reviewerId: REVIEWER });
    expect(before).toMatchObject({ reviewerName: "Dev Kulkarni", managerName: "Sara Thomas" });

    const { data: after } = await change(AUTHOR, { reviewerId: OTHER_REVIEWER });
    expect(after.managerName).toBe("Vivek Anand");
  });

  it("refuses superiors with the wrong role or from another organization", async () => {
    expect((await change("usr_learner_1", { managerId: REVIEWER })).status).toBe(409);
    expect((await change(AUTHOR, { reviewerId: "usr_manager" })).status).toBe(409);
    expect((await change(AUTHOR, { reviewerId: "usr_kaveri_reviewer" })).status).toBe(403);
    expect((await change("usr_manager_2", { managerId: "usr_manager" })).data.managerId).toBeNull();
  });

  it("drops links that no longer fit when a role changes", async () => {
    const { data: moved } = await change("usr_learner_2", { role: "author", reviewerId: REVIEWER });
    expect(moved).toMatchObject({ managerId: null, reviewerId: REVIEWER });

    await change(REVIEWER, { role: "learner" });
    const { data } = await call<Paginated<Person>>("GET", "/users?role=author&pageSize=50");
    expect(data.results.find(({ id }) => id === AUTHOR)).toMatchObject({ reviewerId: null, reviewerName: null, managerName: null });
  });

  it("invites an author with a reviewer", async () => {
    await signInAs("tenant_admin");
    const { data } = await call<Person>("POST", "/users/invite", { name: "New Author", email: "new@sahyadri.example", role: "author", managerId: null, reviewerId: REVIEWER });
    expect(data).toMatchObject({ reviewerId: REVIEWER, managerName: "Sara Thomas" });
  });
});

describe("reviews", () => {
  it("go to the author's own reviewer only", async () => {
    signInById(OTHER_REVIEWER);
    expect(await queue()).not.toContain(COURSE);
    expect((await call("GET", `/courses/${COURSE}`)).status).toBe(403);
    expect((await call("POST", `/courses/${COURSE}/reviews`, { decision: "approve", comment: "" })).status).toBe(403);

    await signInAs("author");
    expect((await call("POST", `/courses/${SENT_BACK}/submit`)).status).toBe(200);
    const about = (userId: string) => loadDb().notifications.filter((row) => row.userId === userId && row.href === `/review?course=${SENT_BACK}`);
    expect(about(REVIEWER)).toHaveLength(1);
    expect(about(OTHER_REVIEWER)).toHaveLength(0);
  });

  it("only let the author's reviewer publish, besides authors", async () => {
    await signInAs("reviewer");
    await call("POST", `/courses/${COURSE}/reviews`, { decision: "approve", comment: "" });
    signInById(OTHER_REVIEWER);
    expect((await call("POST", `/courses/${COURSE}/publish`)).status).toBe(403);
    await signInAs("reviewer");
    expect((await call<CourseDetail>("POST", `/courses/${COURSE}/publish`)).data.status).toBe("published");
    signInById(OTHER_REVIEWER);
    expect((await call("GET", `/courses/${COURSE}`)).status).toBe(200);
  });

  it("move with the author, also when the first reviewer has left", async () => {
    await change(REVIEWER, { status: "deactivated" });
    const { data: dashboard } = await call<Dashboard>("GET", "/dashboard");
    expect(dashboard.pending.find(({ id }) => id === "no-reviewer")?.title).toBe("1 course waits without a reviewer");

    await change(AUTHOR, { reviewerId: OTHER_REVIEWER });
    signInById(OTHER_REVIEWER);
    expect(await queue()).toContain(COURSE);
    const { data: news } = await call<Notification[]>("GET", "/notifications");
    expect(news[0]).toMatchObject({ type: "review", href: "/review" });
  });

  it("can't start without an active reviewer", async () => {
    await change(AUTHOR, { reviewerId: null });
    await signInAs("author");
    const { status, data } = await call("POST", `/courses/${SENT_BACK}/submit`);
    expect(status).toBe(409);
    expect(data.detail).toMatch(/reviewer/i);
  });
});

const dashboard = async () => (await call<ReviewDashboard>("GET", "/reviews/dashboard")).data;

describe("dashboards", () => {
  it("count a reviewer's work", async () => {
    await signInAs("reviewer");
    const { stats: before } = await dashboard();
    expect(before.waiting).toBe((await queue()).length);
    expect(before.oldestSubmittedAt).not.toBeNull();
    expect(before.averageHours).toBeGreaterThan(0);

    await call("POST", `/courses/${COURSE}/reviews`, { decision: "send_back", comment: "Add an example." });
    const { stats: after } = await dashboard();
    expect(after).toMatchObject({ waiting: before.waiting - 1, sentBack: before.sentBack + 1, approved: before.approved });
  });

  it("end every trend at the number of today", async () => {
    await signInAs("reviewer");
    const { stats, trends, authors, recent } = await dashboard();
    expect(trends.waiting).toHaveLength(7);
    expect([trends.waiting.at(-1), trends.approved.at(-1), trends.sentBack.at(-1), trends.averageHours.at(-1)]).toEqual([stats.waiting, stats.approved, stats.sentBack, stats.averageHours]);
    expect(authors.map(({ id }) => id)).toContain(AUTHOR);
    expect(authors.reduce((sum, row) => sum + row.waiting, 0)).toBe(stats.waiting);
    expect(recent.map(({ at }) => at)).toEqual(recent.map(({ at }) => at).sort().reverse());
  });

  it("show a reviewer's history, and only to reviewers", async () => {
    await signInAs("reviewer");
    const { stats } = await dashboard();
    const { data: history } = await call<ReviewHistory>("GET", "/reviews/history");
    const sum = (key: "approved" | "sentBack") => history.periods.reduce((total, row) => total + row[key], 0);
    expect([sum("approved"), sum("sentBack"), history.periods.at(-1)?.waiting]).toEqual([stats.approved, stats.sentBack, stats.waiting]);

    await signInAs("author");
    expect((await call("GET", "/reviews/history")).status).toBe(403);
    expect((await call("GET", "/reviews/dashboard")).status).toBe(403);
  });

  it("measure from the last submission, and have no average without reviews", async () => {
    signInById(OTHER_REVIEWER);
    expect((await dashboard()).stats).toEqual({ waiting: 0, oldestSubmittedAt: null, approved: 0, sentBack: 0, averageHours: null });

    await change(AUTHOR, { reviewerId: OTHER_REVIEWER });
    const db = loadDb();
    const submitted = db.reviews.filter((row) => row.courseId === COURSE && row.type === "submitted");
    for (const row of submitted) row.at = new Date(Date.now() - 6 * 3_600_000).toISOString();
    db.sessionUserId = OTHER_REVIEWER;
    saveDb(db);
    await call("POST", `/courses/${COURSE}/reviews`, { decision: "approve", comment: "" });
    expect((await dashboard()).stats.averageHours).toBeCloseTo(6, 1);
  });

  it("show managers the authors and reviewers of their own team", async () => {
    await signInAs("manager");
    const { data: mine } = await call<TeamReport>("GET", "/team");
    expect(mine.reviewers.map(({ id }) => id)).toEqual([REVIEWER]);
    expect(mine.authors.map(({ id }) => id)).toContain(AUTHOR);
    expect(mine.authors.map(({ id }) => id)).not.toContain("usr_author_2");

    signInById("usr_manager_2");
    const { data: theirs } = await call<TeamReport>("GET", "/team");
    expect(theirs.reviewers.map(({ id }) => id)).toEqual([OTHER_REVIEWER]);
    expect(theirs.authors.map(({ id }) => id)).toEqual(["usr_author_2"]);

    await signInAs("tenant_admin");
    expect((await call("GET", "/team")).status).toBe(403);
  });
});

it("gives stored demo data a hierarchy", () => {
  const old = loadDb();
  const users = old.users.filter(({ id }) => id !== OTHER_REVIEWER).map(({ reviewerId: _reviewer, ...user }) => (user.role === "reviewer" ? { ...user, managerId: null } : user));
  localStorage.setItem("eaiit.mock-db", JSON.stringify({ ...old, schema: 4, users }));

  const db = loadDb();
  expect(db.users.filter(({ role }) => role === "author").every(({ reviewerId }) => reviewerId)).toBe(true);
  expect(db.users.find(({ id }) => id === REVIEWER)?.managerId).toBe("usr_manager");
  expect(db.assignments).toHaveLength(old.assignments.length);
});
