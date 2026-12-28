import { formatDate, toDay } from "@/lib/utils/format";
import type { CourseContent } from "@/lib/validations/course";
import { assignInput, type Assignment } from "@/lib/validations/learning";

import { listRows } from "../list";
import { logEmail, notify } from "../notify";
import { audit, findOwn, HttpError, route } from "../router";
import { newId } from "../store";
import type { AssignmentRow, Db } from "../types";
import { countLessons, countMinutes } from "./courses";

export function versionContent(db: Db, row: AssignmentRow): CourseContent {
  const content = db.courses
    .find((course) => course.id === row.courseId)
    ?.versions.find((version) => version.number === row.versionNumber)?.content;
  if (!content) throw new HttpError(404, "This course version doesn't exist.");

  return content;
}

export function toAssignment(db: Db, row: AssignmentRow, now: Date): Assignment {
  const content = versionContent(db, row);
  const learner = db.users.find((user) => user.id === row.learnerId);
  const perModule = countLessons(content);
  const scores = db.attempts
    .filter((attempt) => attempt.assignmentId === row.id)
    .map((attempt) => attempt.result.score);

  return {
    id: row.id,
    courseId: row.courseId,
    courseTitle: content.title,
    courseDescription: content.description,
    category: content.category,
    thumbnailAssetId: content.thumbnailAssetId, coverTemplate: content.coverTemplate,
    versionNumber: row.versionNumber,
    learnerId: row.learnerId,
    learnerName: learner?.name ?? "Former learner",
    learnerEmail: learner?.email ?? "",
    managerName: db.users.find((user) => user.id === learner?.managerId)?.name ?? null,
    dueDate: row.dueDate,
    assignedAt: row.assignedAt,
    assignedByName: db.users.find((user) => user.id === row.assignedById)?.name ?? "",
    status: row.completedAt ? "completed" : row.lastActivityAt ? "in_progress" : "not_started",
    isOverdue: !row.completedAt && row.dueDate < toDay(now),
    completedAt: row.completedAt,
    completedLate: row.completedAt !== null && toDay(new Date(row.completedAt)) > row.dueDate,
    lessonsPerModule: perModule,
    completedLessons: row.completedLessonIds.length,
    totalLessons: perModule.reduce((sum, count) => sum + count, 0),
    minutes: countMinutes(content),
    bestScore: scores.length ? Math.max(...scores) : null,
    lastActivityAt: row.lastActivityAt,
    certificateId: db.certificates.find((cert) => cert.assignmentId === row.id)?.id ?? null,
  };
}

route("GET", "/assignments", ["assignments:manage"], ({ db, now, orgId, request }) => {
  const status = request.query.get("status");
  const courseId = request.query.get("courseId");
  const rows = db.assignments
    .filter((row) => row.orgId === orgId && (!courseId || row.courseId === courseId))
    .map((row) => toAssignment(db, row, now))
    .filter((row) => !status || (status === "overdue" ? row.isOverdue : row.status === status));

  return listRows(rows, request.query, ["learnerName", "courseTitle", "learnerEmail"]);
});

route("GET", "/assignments/learners", ["assignments:create"], ({ db, orgId }) =>
  db.users
    .filter((user) => user.orgId === orgId && user.role === "learner" && user.status !== "deactivated")
    .map(({ id, name, email, status }) => ({ id, name, email, isInvited: status === "invited" }))
    .sort((a, b) => a.name.localeCompare(b.name)),
);

route("POST", "/assignments", ["assignments:create"], (context) => {
  const { db, now, orgId, request, user } = context;
  const input = assignInput.parse(request.body);
  const course = findOwn(context, db.courses, input.courseId, "course");
  const version = course.versions.at(-1);

  if (!version) throw new HttpError(409, "Only published courses can be assigned.");
  if (input.dueDate < toDay(now)) throw new HttpError(422, "Choose a due date from today onwards.");

  let created = 0;
  for (const learnerId of new Set(input.learnerIds)) {
    const learner = findOwn(context, db.users, learnerId, "user");
    if (learner.role !== "learner" || learner.status === "deactivated") continue;

    // Keeps a double submission from assigning the same course twice.
    const isAssigned = db.assignments.some(
      (row) =>
        row.learnerId === learnerId &&
        row.courseId === course.id &&
        (!row.completedAt || row.versionNumber === version.number),
    );
    if (isAssigned) continue;

    db.assignments.push({
      id: newId("asg"),
      orgId,
      courseId: course.id,
      versionNumber: version.number,
      learnerId,
      dueDate: input.dueDate,
      assignedAt: now.toISOString(),
      assignedById: user.id,
      completedLessonIds: [],
      lastLessonId: null,
      lastPosition: 0,
      startedAt: null,
      lastActivityAt: null,
      completedAt: null,
    });
    created += 1;

    const { title } = version.content;
    const due = `It's due on ${formatDate(input.dueDate)}.`;
    notify(db, now, learnerId, {
      type: "assignment",
      title: "New course assigned",
      body: `${title}. ${due}`,
      href: "/my-learning",
    });
    logEmail(db, now, learner, {
      type: "assignment",
      subject: `New course: ${title}`,
      body: `${user.name} assigned you “${title}”. ${due}`,
    });
  }

  if (created) {
    audit(
      context,
      "assignment.created",
      version.content.title,
      `${created} ${created === 1 ? "learner" : "learners"}, due ${formatDate(input.dueDate)}`,
    );
  }

  return { created, skipped: input.learnerIds.length - created };
});
