import { beforeEach, describe, expect, it } from "vitest";

import { newLesson } from "@/app/(author)/editor/context/new-lesson";
import { ACTIVITY_TYPES } from "@/features/courses/activity-types";
import { hasReachableEnd, isCompletePath } from "@/lib/utils/branching";
import type { ActivityType } from "@/lib/validations/activities";
import type { ActivityResponse, ActivityState } from "@/lib/validations/activity-responses";
import { findActivityProblem } from "@/lib/validations/course-problems";
import type { Asset } from "@/lib/validations/course";

import { call, signInAs } from "../fixtures/mock-api";

const COURSE = "crs_sahyadri_activities";
const ASSIGNMENT = `asg_${COURSE}_usr_learner_1`;
const lessonId = (key: string) => `${COURSE}-${key}`;
const path = (key: string) => `/learning/assignments/${ASSIGNMENT}/activities/${lessonId(key)}`;

let count = 0;
const respond = (key: string, response: object, idempotencyKey = `key-${count++}`) =>
  call<ActivityState>("POST", path(key), { idempotencyKey, response: { type: key, ...response } });
const isDone = (key: string, state: ActivityState) => state.completedLessonIds.includes(lessonId(key));

beforeEach(async () => {
  localStorage.clear();
  await signInAs("learner");
});

describe("taking part in activities", () => {
  it("never sends quiz answers to the learner", async () => {
    const { data } = await call("GET", `/learning/assignments/${ASSIGNMENT}`);
    expect(JSON.stringify(data)).toContain("still explaining the problem");
    expect(JSON.stringify(data)).not.toMatch(/correctOptionId|feel heard/);
  });

  it("completes only read activities by hand", async () => {
    const complete = (key: string) => call("POST", `/learning/assignments/${ASSIGNMENT}/progress`, { lessonId: lessonId(key), position: 1, completed: true });
    expect((await complete("page")).status).toBe(200);
    expect((await complete("quiz")).status).toBe(409);
  });

  it("counts one vote per learner, and shows results only after voting", async () => {
    expect((await call<ActivityState>("GET", path("choice"))).data.votes).toBeNull();
    const { data } = await respond("choice", { optionIds: ["o1"] }, "same");
    expect(data.votes).toEqual({ o1: 3, o3: 1 });
    expect(isDone("choice", data)).toBe(true);
    expect((await respond("choice", { optionIds: ["o1"] }, "same")).data.votes).toEqual({ o1: 3, o3: 1 });
    expect((await respond("choice", { optionIds: ["o2"] })).status).toBe(409);
  });

  it("completes a quiz on a pass, or when the attempts run out", async () => {
    const wrong = { answers: { q1: "o1", q2: "o2" } };
    const first = await respond("quiz", wrong);
    expect(isDone("quiz", first.data)).toBe(false);
    expect(JSON.stringify(first.data)).not.toContain("feel heard");
    await respond("quiz", wrong);
    expect(isDone("quiz", (await respond("quiz", wrong)).data)).toBe(true);
    expect((await respond("quiz", wrong)).status).toBe(409);
  });

  it("checks database entries and branching paths", async () => {
    expect((await respond("database", { values: { f1: "Late refund" } })).status).toBe(422);
    expect(isDone("database", (await respond("database", { values: { f1: "Late refund", f2: "I'll call you" } })).data)).toBe(true);
    expect((await respond("lesson", { path: ["p1", "p3"] })).status).toBe(422);
    expect(isDone("lesson", (await respond("lesson", { path: ["p1", "p2"] })).data)).toBe(true);
  });

  it("shares forum topics, and lets the course team reply", async () => {
    const { data } = await respond("forum", { parentId: null, title: "A hard call", text: "It went wrong" });
    expect(data.responses).toHaveLength(2);
    const topic = data.responses.find((response) => response.isMine);
    await signInAs("author");
    const reply = { idempotencyKey: "r1", response: { type: "forum", parentId: topic?.id, title: "", text: "Thanks for sharing" } };
    expect((await call("POST", `/courses/${COURSE}/topics/${topic?.id}/replies`, reply)).status).toBe(200);
    await signInAs("learner");
    expect((await call<ActivityState>("GET", path("forum"))).data.responses.at(-1)).toMatchObject({ isStaff: true, data: { text: "Thanks for sharing" } });
  });

  it("hides names in anonymous feedback", async () => {
    await respond("feedback", { answers: { r1: "5", r2: "o1" } });
    await signInAs("author");
    const { data } = await call<ActivityResponse[]>("GET", `/courses/${COURSE}/responses`);
    expect(data.find((row) => row.data.type === "feedback")?.userName).toBe("Anonymous");
  });
});

describe("grading", () => {
  const grade = async (points: number, comment = "") => {
    await signInAs("author");
    const { data } = await call<ActivityResponse[]>("GET", `/courses/${COURSE}/responses`);
    const work = data.findLast((row) => row.data.type === "assignment" && row.lessonId === lessonId("assignment") && row.userName === "Arjun Iyer");
    const result = await call("POST", `/courses/${COURSE}/responses/${work?.id}/grade`, { points, comment });
    await signInAs("learner");
    return result;
  };

  it("asks for a comment on a fail, and lets the learner try again", async () => {
    const work = { text: "Dear customer", files: [] };
    expect(isDone("assignment", (await respond("assignment", work)).data)).toBe(false);
    expect((await respond("assignment", work)).status).toBe(409);

    expect((await grade(3)).status).toBe(422);
    expect((await grade(3, "Say what happens next")).status).toBe(200);
    expect((await respond("assignment", work)).status).toBe(200);
    expect((await grade(11)).status).toBe(422);
    expect((await grade(8)).status).toBe(200);
    expect(isDone("assignment", (await call<ActivityState>("GET", path("assignment"))).data)).toBe(true);
  });

  it("accepts only files that the learner uploaded", async () => {
    const file = { id: "ast_sample_checklist", name: "x.txt", type: "text/plain", size: 1 } satisfies Asset;
    expect((await respond("assignment", { text: "", files: [file] })).status).toBe(422);
  });

  it("isn't open to learners", async () => {
    expect((await call("GET", `/courses/${COURSE}/responses`)).status).toBe(403);
    expect((await call("POST", `/courses/${COURSE}/responses/rsp_2_assignment/grade`, { points: 10, comment: "" })).status).toBe(403);
  });
});

describe("activity settings", () => {
  it("starts every type with something left for the author to do", () => {
    for (const type of Object.keys(ACTIVITY_TYPES) as ActivityType[]) {
      expect(findActivityProblem(newLesson(type)), type).not.toBeNull();
    }
  });

  it("finds branching lessons that never end", () => {
    const loop = [{ id: "a", choices: [{ target: "b" }] }, { id: "b", choices: [{ target: "a" }] }];
    expect(hasReachableEnd(loop)).toBe(false);
    expect(hasReachableEnd([...loop.slice(0, 1), { id: "b", choices: [{ target: "end" }] }])).toBe(true);
    expect(isCompletePath(loop, ["a", "b"])).toBe(false);
  });
});

it("keeps stored demo data from before activities existed", async () => {
  await call("GET", "/session");
  const db = JSON.parse(localStorage.getItem("eaiit.mock-db") ?? "{}");
  db.schema = 2;
  delete db.responses;
  db.courses = db.courses.filter((course: { id: string }) => course.id !== COURSE);
  db.assignments = db.assignments.filter((row: { courseId: string }) => row.courseId !== COURSE);
  for (const course of db.courses) {
    for (const version of course.versions) for (const { lessons } of version.content.modules) for (const lesson of lessons) delete lesson.activity;
  }
  db.organizations[0].name = "Kept name";
  localStorage.setItem("eaiit.mock-db", JSON.stringify(db));

  expect((await call("GET", `/learning/assignments/${ASSIGNMENT}`)).status).toBe(200);
  expect(localStorage.getItem("eaiit.mock-db")).toContain("Kept name");
});
