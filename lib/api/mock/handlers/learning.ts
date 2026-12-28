import { isCompletedByHand, toLearnerActivity } from "@/lib/validations/activities";
import type { Lesson } from "@/lib/validations/course";
import {
  attemptInput,
  progressInput,
  type CatalogCourse,
  type EarnedCertificate,
  type LearnerQuiz,
  type PlayerData,
} from "@/lib/validations/learning";

import { getCertificateDesign } from "../certificate-defaults";
import { logEmail, notify } from "../notify";
import { audit, deny, findOwn, HttpError, publicRoute, route, type Context } from "../router";
import { newId } from "../store";
import type { AssignmentRow, CertificateRow } from "../types";
import { toAssignment, versionContent } from "./assignments";
import { countLessons, countMinutes } from "./courses";

const LEARN = ["learning:read"] as const;

export function findAssignment(context: Context): AssignmentRow {
  const row = findOwn(context, context.db.assignments, context.params.id ?? "", "assignment");
  if (row.learnerId !== context.user.id) {
    deny(context, `assignment ${row.id}`, "Belongs to another learner");
  }

  return row;
}

export function findLesson({ db }: Pick<Context, "db">, row: AssignmentRow, lessonId: string): Lesson {
  const lesson = versionContent(db, row).modules.flatMap((module) => module.lessons).find((item) => item.id === lessonId);
  if (!lesson) throw new HttpError(422, "This activity isn't part of the course.");

  return lesson;
}

/** Remembers when the learner started and was last here. */
export function touch(row: AssignmentRow, at: string) {
  row.startedAt ??= at;
  row.lastActivityAt = at;
}

export function completeLesson(row: AssignmentRow, lessonId: string) {
  if (!row.completedLessonIds.includes(lessonId)) row.completedLessonIds.push(lessonId);
}

function toEarnedCertificate(db: Context["db"], row: CertificateRow): EarnedCertificate {
  const { orgId: _org, learnerId: _learner, assignmentId, ...certificate } = row;
  const assignment = db.assignments.find((item) => item.id === assignmentId);

  return { ...certificate, category: assignment ? versionContent(db, assignment).category : "" };
}

route("GET", "/learning/assignments", LEARN, ({ db, now, user }) =>
  db.assignments
    .filter((row) => row.learnerId === user.id)
    .map((row) => toAssignment(db, row, now))
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
);

route("GET", "/learning/assignments/:id", LEARN, (context): PlayerData => {
  const { db, now } = context;
  const row = findAssignment(context);
  const content = versionContent(db, row);

  return {
    assignment: toAssignment(db, row, now),
    description: content.description,
    modules: content.modules.map((module) => ({
      ...module,
      lessons: module.lessons.map((lesson) => ({ ...lesson, activity: toLearnerActivity(lesson.activity) })),
    })),
    completedLessonIds: row.completedLessonIds,
    lastLessonId: row.lastLessonId,
    lastPosition: row.lastPosition,
    passMark: content.quiz.passMark,
    questionCount: content.quiz.questions.length,
  };
});

route("POST", "/learning/assignments/:id/progress", LEARN, (context) => {
  const { now, request } = context;
  const row = findAssignment(context);
  const input = progressInput.parse(request.body);
  const lesson = findLesson(context, row, input.lessonId);
  const isDone = row.completedLessonIds.includes(lesson.id);

  if (input.completed && !isDone && !isCompletedByHand(lesson.activity.type)) {
    throw new HttpError(409, "Take part in this activity to complete it.");
  }
  row.lastLessonId = input.lessonId;
  row.lastPosition = input.position;
  touch(row, now.toISOString());
  if (input.completed) completeLesson(row, lesson.id);

  return { completedLessonIds: row.completedLessonIds };
});

route("GET", "/learning/assignments/:id/quiz", LEARN, (context): LearnerQuiz => {
  const { db, now } = context;
  const row = findAssignment(context);
  const { quiz } = versionContent(db, row);
  const assignment = toAssignment(db, row, now);

  return {
    assignmentId: row.id,
    courseTitle: assignment.courseTitle,
    instructions: quiz.instructions,
    passMark: quiz.passMark,
    isUnlocked: assignment.completedLessons >= assignment.totalLessons,
    attemptCount: db.attempts.filter((attempt) => attempt.assignmentId === row.id).length,
    bestScore: assignment.bestScore,
    hasPassed: assignment.certificateId !== null,
    certificateId: assignment.certificateId,
    // Leaves out the correct answers, so they never reach the browser.
    questions: quiz.questions.map(({ id, prompt, options }) => ({ id, prompt, options })),
  };
});

route("POST", "/learning/assignments/:id/attempts", LEARN, (context) => {
  const { db, now, request } = context;
  const row = findAssignment(context);
  const input = attemptInput.parse(request.body);
  const content = versionContent(db, row);
  const { questions, passMark } = content.quiz;

  const repeated = db.attempts.find(
    (attempt) => attempt.assignmentId === row.id && attempt.idempotencyKey === input.idempotencyKey,
  );
  if (repeated) return repeated.result;

  const lessons = content.modules.flatMap((module) => module.lessons);
  if (!lessons.every((lesson) => row.completedLessonIds.includes(lesson.id))) {
    throw new HttpError(409, "Finish every activity before you take the quiz.");
  }
  if (!questions.every((question) => input.answers[question.id])) {
    throw new HttpError(422, "Answer every question before you submit.");
  }

  const answers = questions.map((question) => ({
    question,
    isCorrect: input.answers[question.id] === question.correctOptionId,
  }));
  const correctCount = answers.filter((answer) => answer.isCorrect).length;
  const score = Math.round((correctCount / questions.length) * 100);
  const passed = correctCount * 100 >= passMark * questions.length;
  const certificate = passed ? issueCertificate(context, row, score) : null;

  const result = {
    id: newId("att"),
    score,
    correctCount,
    questionCount: questions.length,
    passMark,
    passed,
    submittedAt: now.toISOString(),
    certificateId: certificate?.id ?? null,
    answers: answers.map(({ question, isCorrect }) => ({
      questionId: question.id,
      isCorrect,
      explanation: passed ? question.explanation : null,
    })),
  };
  touch(row, result.submittedAt);
  db.attempts.push({ assignmentId: row.id, idempotencyKey: input.idempotencyKey, result });

  return result;
});

function issueCertificate(context: Context, row: AssignmentRow, score: number): CertificateRow {
  const { db, now, user } = context;
  const existing = db.certificates.find((cert) => cert.assignmentId === row.id);
  if (existing) return existing;

  const content = versionContent(db, row);
  const { title } = content;
  const code = newId("x").slice(2, 14).toUpperCase();
  const certificate: CertificateRow = {
    id: newId("crt"),
    code: `EAIIT-${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}`,
    orgId: row.orgId,
    learnerId: user.id,
    assignmentId: row.id,
    learnerName: user.name,
    orgName: db.organizations.find((org) => org.id === row.orgId)?.name ?? "",
    courseTitle: title,
    versionNumber: row.versionNumber,
    score,
    ...getCertificateDesign(db, row.orgId, content),
    issuedAt: now.toISOString(),
  };
  db.certificates.push(certificate);
  row.completedAt = now.toISOString();

  audit(context, "certificate.issued", title, `${certificate.code} for ${user.name}`);
  notify(db, now, user.id, {
    type: "completion",
    title: "Certificate ready",
    body: `You passed ${title}.`,
    href: `/certificates?certificate=${certificate.id}`,
  });
  logEmail(db, now, user, {
    type: "completion",
    subject: `You completed ${title}`,
    body: "Your certificate is ready to download.",
  });
  for (const admin of db.users) {
    if (admin.orgId !== row.orgId || admin.role !== "tenant_admin" || admin.status !== "active") continue;
    notify(db, now, admin.id, {
      type: "completion",
      title: "Course completed",
      body: `${user.name} completed ${title}.`,
      href: "/admin/analytics",
    });
  }

  return certificate;
}

route("GET", "/catalog", ["catalog:read"], ({ db, orgId, user }): CatalogCourse[] =>
  db.courses.flatMap((course) => {
    const version = course.versions.at(-1);
    if (course.orgId !== orgId || !version) return [];
    const { content } = version;
    const assignments = db.assignments.filter((row) => row.courseId === course.id);

    return {
      id: course.id,
      title: content.title,
      description: content.description,
      category: content.category,
      thumbnailAssetId: content.thumbnailAssetId, coverTemplate: content.coverTemplate,
      versionNumber: version.number,
      publishedAt: version.publishedAt,
      lessonsPerModule: countLessons(content),
      moduleTitles: content.modules.map((module) => module.title),
      minutes: countMinutes(content),
      questionCount: content.quiz.questions.length,
      passMark: content.quiz.passMark,
      assignmentId: assignments.findLast((row) => row.learnerId === user.id)?.id ?? null,
      assignedCount: user.role === "learner" ? 0 : assignments.length,
    };
  }),
);

route("GET", "/certificates", LEARN, ({ db, user }) =>
  db.certificates
    .filter((row) => row.learnerId === user.id)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt))
    .map((row) => toEarnedCertificate(db, row)),
);

publicRoute("GET", "/certificates/verify/:code", ({ db, params }) => {
  const code = params.code?.trim().toUpperCase();
  const row = db.certificates.find((cert) => cert.code === code);
  if (!row) throw new HttpError(404, "No certificate has this ID.");

  return {
    code: row.code,
    learnerName: row.learnerName,
    orgName: row.orgName,
    courseTitle: row.courseTitle,
    issuedAt: row.issuedAt,
  };
});
