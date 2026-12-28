import { beforeEach, describe, expect, it } from "vitest";

import type { AiJob } from "@/lib/validations/ai";
import type { AuditEvent } from "@/lib/validations/activity";
import type { CourseDetail } from "@/lib/validations/course";
import type { AttemptResult, EarnedCertificate, LearnerQuiz, PlayerData } from "@/lib/validations/learning";
import type { CompletionReport } from "@/lib/validations/reporting";
import { addDays, toDay } from "@/lib/utils/format";

import { call, signInAs } from "../fixtures/mock-api";

const LEARNER = "usr_learner_1";
const dueDate = toDay(addDays(new Date(), 14));

const SOURCE = `# Travel policy
Book every trip through the travel desk at least seven days in advance.
Keep receipts for any expense above ten dollars.
# Approvals
A manager approves domestic travel before the booking is made.
A director approves international travel before the booking is made.`;

function jobForm(key: string) {
  const form = new FormData();
  form.set("file", new File([SOURCE], "travel-policy.md", { type: "text/markdown" }));
  form.set("approved", "true");
  form.set("idempotencyKey", key);
  form.set(
    "options",
    JSON.stringify({
      title: "Travel policy basics",
      audience: "All employees",
      tone: "plain",
      moduleCount: 2,
      lessonsPerModule: 1,
      questionCount: 3,
      passMark: 60,
    }),
  );
  return form;
}

async function generateDraft(key = "k1"): Promise<CourseDetail> {
  await signInAs("author");
  const { data: job } = await call<AiJob>("POST", "/ai/jobs", jobForm(key));
  const { data: done } = await call<AiJob>("GET", `/ai/jobs/${job.id}`);
  const { data } = await call<CourseDetail>("GET", `/courses/${done.courseId}`);
  return data;
}

async function publish(course: CourseDetail) {
  await call("POST", `/courses/${course.id}/submit`);
  await signInAs("reviewer");
  await call("POST", `/courses/${course.id}/reviews`, { decision: "approve", comment: "" });
  return call<CourseDetail>("POST", `/courses/${course.id}/publish`);
}

async function assign(courseId: string) {
  await signInAs("tenant_admin");
  return call<{ created: number; skipped: number }>("POST", "/assignments", {
    courseId,
    learnerIds: [LEARNER],
    dueDate,
  });
}

async function findAssignment(courseId: string) {
  const { data } = await call<{ id: string; courseId: string }[]>("GET", "/learning/assignments");
  const id = data.find((row) => row.courseId === courseId)?.id;
  if (!id) throw new Error("Assignment not found");
  return id;
}

async function finishLessons(id: string) {
  const { data } = await call<PlayerData>("GET", `/learning/assignments/${id}`);
  for (const lesson of data.modules.flatMap((module) => module.lessons)) {
    await call("POST", `/learning/assignments/${id}/progress`, {
      lessonId: lesson.id,
      position: 1,
      completed: true,
    });
  }
}

function answersFor(course: CourseDetail, correct = true) {
  return Object.fromEntries(
    course.content.quiz.questions.map((question) => [
      question.id,
      correct
        ? question.correctOptionId
        : (question.options.find((option) => option.id !== question.correctOptionId)?.id ?? ""),
    ]),
  );
}

beforeEach(() => {
  localStorage.clear();
});

describe("UAT-01 authoring", () => {
  it("takes a document from AI draft to a published course", async () => {
    const draft = await generateDraft();

    expect(draft.status).toBe("draft");
    expect(draft.source).toBe("ai");
    expect(JSON.stringify(draft.content)).toContain("Book every trip through the travel desk");
    expect(draft.content.quiz.questions).toHaveLength(3);

    const content = { ...draft.content, title: "Travel policy, edited" };
    const saved = await call("PUT", `/courses/${draft.id}/draft`, { content, revision: draft.revision });
    expect(saved.status).toBe(200);

    const { data } = await publish(draft);
    expect(data.status).toBe("published");
    expect(data.publishedVersion).toBe(1);
    expect(data.title).toBe("Travel policy, edited");
  });

  it("never publishes without approval, and refuses to assign a draft", async () => {
    const draft = await generateDraft();

    expect((await call("POST", `/courses/${draft.id}/publish`)).status).toBe(409);
    await call("POST", `/courses/${draft.id}/submit`);
    expect((await call("POST", `/courses/${draft.id}/publish`)).status).toBe(409);
    expect((await call("POST", `/courses/${draft.id}/reviews`, { decision: "approve", comment: "" })).status).toBe(403);
    expect((await assign(draft.id)).status).toBe(409);
  });

  it("keeps a published version unchanged and edits a new version", async () => {
    const draft = await generateDraft();
    const { data: first } = await publish(draft);

    await signInAs("author");
    const blocked = await call("PUT", `/courses/${draft.id}/draft`, { content: draft.content, revision: first.revision });
    expect(blocked.status).toBe(409);

    const { data: second } = await call<CourseDetail>("POST", `/courses/${draft.id}/versions`);
    await call("PUT", `/courses/${draft.id}/draft`, {
      content: { ...second.content, title: "Second edition" },
      revision: second.revision,
    });
    const { data } = await call<CourseDetail>("GET", `/courses/${draft.id}`);

    expect(data.workingVersion).toBe(2);
    expect(data.title).toBe("Second edition");
    expect(data.versions[0]?.content).toEqual(first.versions[0]?.content);
  });

  it("needs a reason to send a course back, and unlocks it afterwards", async () => {
    await signInAs("reviewer");
    const url = "/courses/crs_sahyadri_6/reviews";
    expect((await call("POST", url, { decision: "send_back", comment: "" })).status).toBe(422);
    const { data } = await call<CourseDetail>("POST", url, { decision: "send_back", comment: "Add an example." });
    expect(data.status).toBe("changes_requested");
  });
});

describe("UAT-02 learning", () => {
  it("assigns, resumes, passes, certifies and reports", async () => {
    const draft = await generateDraft();
    await publish(draft);
    expect((await assign(draft.id)).data.created).toBe(1);

    await signInAs("learner");
    const id = await findAssignment(draft.id);
    const lesson = draft.content.modules[0]?.lessons[0];
    await call("POST", `/learning/assignments/${id}/progress`, { lessonId: lesson?.id, position: 0.4, completed: false });

    const { data: resumed } = await call<PlayerData>("GET", `/learning/assignments/${id}`);
    expect(resumed.lastLessonId).toBe(lesson?.id);
    expect(resumed.lastPosition).toBe(0.4);

    const early = await call("POST", `/learning/assignments/${id}/attempts`, { idempotencyKey: "a", answers: answersFor(draft) });
    expect(early.status).toBe(409);

    await finishLessons(id);
    const failed = await call<AttemptResult>("POST", `/learning/assignments/${id}/attempts`, { idempotencyKey: "b", answers: answersFor(draft, false) });
    expect(failed.data).toMatchObject({ passed: false, score: 0, certificateId: null });

    const passed = await call<AttemptResult>("POST", `/learning/assignments/${id}/attempts`, { idempotencyKey: "c", answers: answersFor(draft) });
    expect(passed.data).toMatchObject({ passed: true, score: 100 });

    const { data: certificates } = await call<EarnedCertificate[]>("GET", "/certificates");
    const certificate = certificates.find((row) => row.id === passed.data.certificateId);
    expect(certificate?.category).toBeTruthy();
    await call("POST", "/auth/sign-out");
    const verified = await call("GET", `/certificates/verify/${certificate?.code.toLowerCase()}`);
    expect(verified.data).toMatchObject({ learnerName: "Arjun Iyer", courseTitle: "Travel policy basics" });
    expect(verified.data).not.toHaveProperty("score");

    await signInAs("tenant_admin");
    const { data: report } = await call<CompletionReport>("GET", `/reports/completion?courseId=${draft.id}`);
    expect(report.totals).toMatchObject({ assigned: 1, completed: 1, onTime: 1 });
  });

  it("never sends the correct answers to a learner", async () => {
    await signInAs("learner");
    const { data } = await call<LearnerQuiz>("GET", "/learning/assignments/asg_crs_sahyadri_1_usr_learner_1/quiz");

    expect(data.questions.length).toBeGreaterThan(0);
    expect(JSON.stringify(data)).not.toMatch(/correctOptionId|explanation/);
  });
});

describe("reviewers assign courses", () => {
  it("lets a reviewer assign a course they approved, once it's published", async () => {
    const course = await generateDraft();
    await call("POST", `/courses/${course.id}/submit`);
    await signInAs("reviewer");
    await call("POST", `/courses/${course.id}/reviews`, { decision: "approve", comment: "" });
    const input = { courseId: course.id, learnerIds: [LEARNER], dueDate };
    expect((await call("POST", "/assignments", input)).status).toBe(409);

    await call("POST", `/courses/${course.id}/publish`);
    const { data: learners } = await call<{ id: string }[]>("GET", "/assignments/learners");
    expect(learners.map(({ id }) => id)).toContain(LEARNER);
    expect((await call("POST", "/assignments", input)).data).toEqual({ created: 1, skipped: 0 });

    await signInAs("learner");
    expect(await findAssignment(course.id)).toBeTruthy();
  });

  it("keeps other people's records from reviewers, and assigning from authors", async () => {
    await signInAs("reviewer");
    expect((await call("GET", "/assignments")).status).toBe(403);
    expect((await call("GET", "/users")).status).toBe(403);
    await signInAs("author");
    expect((await call("POST", "/assignments", { courseId: "crs_sahyadri_1", learnerIds: [LEARNER], dueDate })).status).toBe(403);
  });
});

describe("UAT-03 data separation", () => {
  it.each([
    ["author", "GET", "/courses/crs_kaveri_5"],
    ["tenant_admin", "PATCH", "/users/usr_kaveri_author"],
  ] as const)("denies and logs %s %s %s", async (role, method, path) => {
    await signInAs(role);
    const { status } = await call(method, path, method === "PATCH" ? { status: "deactivated" } : undefined);
    expect(status).toBe(403);

    await signInAs("tenant_admin");
    const { data } = await call<{ results: AuditEvent[] }>("GET", "/audit?outcome=denied");
    expect(data.results[0]?.detail).toBe("Belongs to another organization");
  });

  it("denies another organization's AI result", async () => {
    await generateDraft();
    const db = JSON.parse(localStorage.getItem("eaiit.mock-db") ?? "") as { jobs: { id: string; orgId: string }[] };
    const job = db.jobs[0];
    if (!job) throw new Error("No job");
    job.orgId = "org_kaveri";
    localStorage.setItem("eaiit.mock-db", JSON.stringify(db));

    expect((await call("GET", `/ai/jobs/${job.id}`)).status).toBe(403);
  });

  it("limits managers to their own team, and learners to their own work", async () => {
    await signInAs("manager");
    const { data } = await call<CompletionReport>("GET", "/reports/completion");
    expect(new Set(data.byLearner.map((row) => row.managerName))).toEqual(new Set(["Sara Thomas"]));

    await signInAs("learner");
    expect((await call("GET", "/users")).status).toBe(403);
    expect((await call("GET", "/learning/assignments/asg_crs_sahyadri_1_usr_learner_3")).status).not.toBe(200);
  });

  it("blocks a suspended organization until it is reactivated", async () => {
    await signInAs("platform_admin");
    await call("POST", "/organizations/org_sahyadri/suspend");
    const attempt = { email: "arjun.iyer@sahyadri.example", password: "Learning-2027" };
    expect((await call("POST", "/auth/sign-in", attempt)).status).toBe(403);

    await signInAs("platform_admin");
    await call("POST", "/organizations/org_sahyadri/reactivate");
    expect((await call("POST", "/auth/sign-in", attempt)).status).toBe(200);
  });
});

describe("UAT-04 resilience", () => {
  it("recovers from an AI outage without duplicates, while learning continues", async () => {
    await signInAs("author");
    await call("POST", "/demo/outage", { enabled: true });
    const { data: job } = await call<AiJob>("POST", "/ai/jobs", jobForm("same"));
    const { data: repeated } = await call<AiJob>("POST", "/ai/jobs", jobForm("same"));
    expect(repeated.id).toBe(job.id);
    expect((await call<AiJob>("GET", `/ai/jobs/${job.id}`)).data.status).toBe("failed");

    await signInAs("learner");
    expect((await call("GET", "/learning/assignments")).status).toBe(200);

    await signInAs("author");
    await call("POST", "/demo/outage", { enabled: false });
    await call("POST", `/ai/jobs/${job.id}/retry`);
    await call("POST", `/ai/jobs/${job.id}/retry`);
    const { data: first } = await call<AiJob>("GET", `/ai/jobs/${job.id}`);
    const { data: second } = await call<AiJob>("GET", `/ai/jobs/${job.id}`);
    expect(first.status).toBe("succeeded");
    expect(second.courseId).toBe(first.courseId);

    const { data } = await call<{ count: number }>("GET", "/courses?search=Travel policy basics");
    expect(data.count).toBe(1);
  });

  it("ignores repeated submissions", async () => {
    const draft = await generateDraft();
    await publish(draft);
    const { data: again } = await call<CourseDetail>("POST", `/courses/${draft.id}/publish`);
    expect(again.versions).toHaveLength(1);

    await assign(draft.id);
    expect((await assign(draft.id)).data).toEqual({ created: 0, skipped: 1 });

    await signInAs("learner");
    const id = await findAssignment(draft.id);
    await finishLessons(id);
    const body = { idempotencyKey: "once", answers: answersFor(draft) };
    const { data: one } = await call<AttemptResult>("POST", `/learning/assignments/${id}/attempts`, body);
    const { data: two } = await call<AttemptResult>("POST", `/learning/assignments/${id}/attempts`, body);
    expect(two.id).toBe(one.id);
  });

  it("stops AI generation at the organization's limit", async () => {
    await signInAs("platform_admin");
    await call("PUT", "/organizations/org_sahyadri", {
      name: "Sahyadri Finance",
      industry: "Banking and finance",
      contactName: "Rohan Mehta",
      contactEmail: "rohan.mehta@sahyadri.example",
      aiCostCap: 1,
      aiTokenCap: 5_000_000,
    });
    await signInAs("author");
    expect((await call("POST", "/ai/jobs", jobForm("cap"))).status).toBe(429);
  });
});

describe("access and roles", () => {
  it("invites a person, who sets a password and signs in with a code", async () => {
    await signInAs("tenant_admin");
    const { data: user } = await call<{ inviteLink: string }>("POST", "/users/invite", {
      name: "New Person",
      email: "new.person@sahyadri.example",
      role: "learner",
      managerId: null,
      reviewerId: null,
    });
    const token = user.inviteLink.split("=")[1];
    await call("POST", `/auth/invites/${token}`, { password: "Str0ng-Password" });

    expect((await call("GET", "/auth/session")).data).toBeNull();
    expect((await call("POST", "/auth/mfa", { code: "000000" })).status).toBe(400);
    expect((await call("POST", "/auth/mfa", { code: "246810" })).data).toMatchObject({ roles: ["learner"] });
    expect((await call("GET", `/auth/invites/${token}`)).status).toBe(404);
  });

  it("records role changes and applies them", async () => {
    await signInAs("tenant_admin");
    await call("PATCH", "/users/usr_learner_2", { role: "author" });
    const { data } = await call<{ results: AuditEvent[] }>("GET", "/audit?action=user.role_changed");
    expect(data.results[0]).toMatchObject({ target: "Meera Joshi", detail: "Changed from Learner to Author" });
  });
});
