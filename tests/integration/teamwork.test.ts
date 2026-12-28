import { beforeEach, describe, expect, it } from "vitest";

import { SEED_SCHEMA } from "@/lib/api/mock/seed";
import { loadDb, saveDb } from "@/lib/api/mock/store";
import type { Notification } from "@/lib/validations/activity";
import type { Cohort, CohortOptions, LearnerSession } from "@/lib/validations/cohort";
import type { Paginated } from "@/lib/validations/common";
import type { Assignment, EarnedCertificate } from "@/lib/validations/learning";
import type { CourseQuery, QueryThread } from "@/lib/validations/query";
import { addDays } from "@/lib/utils/format";

import { call, signInAs } from "../fixtures/mock-api";

const inDays = (days: number) => addDays(new Date(), days).toISOString();
const session = (startsAt: string) => ({ title: "Practice call", startsAt, minutes: 30, mode: "online", place: "https://meet.example.com/a", notes: "" });
const latest = async () => (await call<Notification[]>("GET", "/notifications")).data[0];

beforeEach(() => localStorage.clear());

describe("queries", () => {
  const ask = async () => {
    await signInAs("learner");
    const { data } = await call<Assignment[]>("GET", "/learning/assignments");
    return call<QueryThread>("POST", "/queries", { assignmentId: data[0]?.id, lessonId: null, topic: "", subject: "What does this mean?", text: "I don't get it." });
  };

  it("go to the learner's manager, and the reply comes back", async () => {
    const { data: asked } = await ask();
    expect(asked).toMatchObject({ status: "open", managerName: "Sara Thomas" });

    await signInAs("manager");
    expect(await latest()).toMatchObject({ type: "query", href: `/queries?query=${asked.id}` });
    const { data: answered } = await call<QueryThread>("POST", `/queries/${asked.id}/messages`, { text: "Let me explain." });
    expect(answered).toMatchObject({ status: "answered", messageCount: 2 });
    await call("POST", `/queries/${asked.id}/status`, { status: "resolved" });

    await signInAs("learner");
    expect(await latest()).toMatchObject({ title: "Query resolved" });
    const { data: followUp } = await call<QueryThread>("POST", `/queries/${asked.id}/messages`, { text: "One more thing." });
    expect(followUp.status).toBe("open");
  });

  it("stay hidden from other managers and learners", async () => {
    const { data: asked } = await ask();
    const db = loadDb();
    db.sessionUserId = "usr_manager_2";
    saveDb(db);

    const { data: list } = await call<Paginated<CourseQuery>>("GET", "/queries?pageSize=50");
    expect(list.results.some(({ id }) => id === asked.id)).toBe(false);
    expect((await call("GET", `/queries/${asked.id}`)).status).toBe(403);
  });

  it("can be about something other than a course, which has to be named", async () => {
    await signInAs("learner");
    const body = { assignmentId: null, lessonId: null, subject: "My badge doesn't work", text: "Who can help?" };
    expect((await call("POST", "/queries", { ...body, topic: "  " })).status).toBe(422);
    const { data: asked } = await call<QueryThread>("POST", "/queries", { ...body, topic: "Building access" });
    expect(asked).toMatchObject({ courseId: null, courseTitle: null, topic: "Building access", managerName: "Sara Thomas" });

    await signInAs("manager");
    const { data: list } = await call<Paginated<CourseQuery>>("GET", "/queries?courseId=other&pageSize=50");
    expect(list.results.map(({ id }) => id)).toEqual([asked.id]);
    const { data: found } = await call<Paginated<CourseQuery>>("GET", "/queries?search=building");
    expect(found.count).toBe(1);
  });

  it("need a manager", async () => {
    await signInAs("learner");
    const db = loadDb();
    for (const user of db.users) if (user.id === "usr_learner_1") user.managerId = null;
    saveDb(db);

    expect((await ask()).status).toBe(409);
  });
});

describe("cohorts", () => {
  const create = async () => {
    await signInAs("manager");
    const { data: options } = await call<CohortOptions>("GET", "/cohorts/options");
    const course = options.courses.find(({ learnerIds }) => learnerIds.includes("usr_learner_1"));
    return call<Cohort>("POST", "/cohorts", { name: "New group", courseId: course?.id, learnerIds: ["usr_learner_1"] });
  };

  it("show a new session to their learners until it's cancelled", async () => {
    const { data: cohort } = await create();
    const { data: planned } = await call<Cohort>("POST", `/cohorts/${cohort.id}/sessions`, session(inDays(3)));
    const id = planned.sessions[0]?.id;

    await signInAs("learner");
    expect(await latest()).toMatchObject({ type: "session", title: "New session" });
    const mine = async () => (await call<LearnerSession[]>("GET", "/learning/sessions")).data.some((row) => row.id === id);
    expect(await mine()).toBe(true);

    await signInAs("manager");
    await call("POST", `/sessions/${id}/cancel`);
    await signInAs("learner");
    expect(await mine()).toBe(false);
  });

  it("accept attendance only once a session has started", async () => {
    const { data: cohort } = await create();
    const { data: planned } = await call<Cohort>("POST", `/cohorts/${cohort.id}/sessions`, session(inDays(3)));
    const id = planned.sessions[0]?.id ?? "";
    const body = { attendance: { usr_learner_1: "present", someone_else: "present" } };
    expect((await call("PUT", `/sessions/${id}/attendance`, body)).status).toBe(409);

    const db = loadDb();
    for (const row of db.sessions) if (row.id === id) row.startsAt = inDays(-1);
    saveDb(db);
    const { data } = await call<Cohort>("PUT", `/sessions/${id}/attendance`, body);
    expect(data.sessions[0]?.attendance).toEqual({ usr_learner_1: "present" });
  });

  it("refuse past times, unsafe links and other people's learners", async () => {
    const { data: cohort } = await create();
    const path = `/cohorts/${cohort.id}/sessions`;
    expect((await call("POST", path, session(inDays(-1)))).status).toBe(422);
    expect((await call("POST", path, { ...session(inDays(1)), place: "javascript:alert(1)" })).status).toBeGreaterThanOrEqual(400);

    const outsider = loadDb().users.find((user) => user.managerId === "usr_manager_2")?.id;
    expect((await call("POST", "/cohorts", { name: "Not mine", courseId: cohort.courseId, learnerIds: [outsider] })).status).toBe(403);
  });
});

it("keeps stored demo data when it adds templates, cohorts and queries", async () => {
  await signInAs("learner");
  const old = JSON.parse(JSON.stringify(loadDb())) as Record<string, unknown> & { certificates: { template?: string }[] };
  for (const certificate of old.certificates) delete certificate.template;
  const count = old.certificates.length;
  localStorage.setItem("eaiit.mock-db", JSON.stringify({ ...old, schema: 3, cohorts: undefined, sessions: undefined, queries: undefined }));

  const db = loadDb();
  expect(db.schema).toBe(SEED_SCHEMA);
  expect(db.certificates).toHaveLength(count);
  expect(db.cohorts.length).toBeGreaterThan(0);
  const { data } = await call<EarnedCertificate[]>("GET", "/certificates");
  expect(data.every(({ template }) => template === "marker")).toBe(true);
});

it("keeps stored demo data from schema 5, without the withdrawn courses", () => {
  const old = loadDb();
  const [course] = old.courses;
  const [assignment] = old.assignments;
  if (!course || !assignment) throw new Error("No demo data");
  const id = "crs_sahyadri_optional_1";
  const stored = {
    ...old,
    schema: 5,
    courses: [...old.courses, { ...course, id }],
    assignments: [...old.assignments, { ...assignment, id: "asg_withdrawn", courseId: id }],
  };
  localStorage.setItem("eaiit.mock-db", JSON.stringify(stored));

  expect(loadDb()).toEqual(old);
});
