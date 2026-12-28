import { askInput, OTHER_COURSE, queryStatusInput, replyInput, type CourseQuery, type QueryStats, type QueryThread } from "@/lib/validations/query";

import { listRows } from "../list";
import { notify } from "../notify";
import { audit, deny, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { Db, QueryRow, UserRow } from "../types";
import { versionContent } from "./assignments";

const EITHER = ["queries:raise", "queries:answer"] as const;

/** The learner's manager now, so open queries move along when the manager changes. */
export function findManager(db: Db, learnerId: string): UserRow | undefined {
  const managerId = db.users.find((user) => user.id === learnerId)?.managerId;

  return db.users.find((user) => user.id === managerId && user.role === "manager" && user.status === "active");
}

function canSee({ db, user }: Context, row: QueryRow): boolean {
  return user.role === "manager" ? findManager(db, row.learnerId)?.id === user.id : row.learnerId === user.id;
}

function toQuery(db: Db, row: QueryRow): CourseQuery {
  const assignment = db.assignments.find((item) => item.id === row.assignmentId);
  const content = assignment && versionContent(db, assignment);
  const lesson = content?.modules.flatMap((module) => module.lessons).find((item) => item.id === row.lessonId);

  return {
    id: row.id,
    subject: row.subject,
    status: row.status,
    courseId: assignment?.courseId ?? null,
    courseTitle: row.assignmentId === null ? null : (content?.title ?? "Former course"),
    topic: row.topic,
    lessonTitle: lesson?.title ?? null,
    learnerId: row.learnerId,
    learnerName: db.users.find((user) => user.id === row.learnerId)?.name ?? "Former learner",
    managerName: findManager(db, row.learnerId)?.name ?? null,
    messageCount: row.messages.length,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

const toThread = (db: Db, row: QueryRow): QueryThread => ({ ...toQuery(db, row), messages: row.messages });

function findQuery(context: Context): QueryRow {
  const row = findOwn(context, context.db.queries, context.params.id ?? "", "query");
  if (!canSee(context, row)) deny(context, `query ${row.id}`, "Belongs to another team or learner");

  return row;
}

function addMessage({ now, user }: Context, row: QueryRow, text: string) {
  row.messages.push({ id: newId("msg"), authorId: user.id, authorName: user.name, isManager: user.role === "manager", text, at: now.toISOString() });
  row.updatedAt = now.toISOString();
}

route("GET", "/queries", EITHER, (context) => {
  const { db, request } = context;
  const status = request.query.get("status");
  const courseId = request.query.get("courseId");
  const rows = db.queries
    .filter((row) => canSee(context, row))
    .map((row) => toQuery(db, row))
    .filter((row) => (!status || row.status === status) && (!courseId || (courseId === OTHER_COURSE ? row.courseTitle === null : row.courseId === courseId)));

  return listRows(rows, request.query, ["subject", "learnerName", "courseTitle", "topic"]);
});

route("GET", "/queries/stats", EITHER, (context): QueryStats => {
  const { db } = context;
  const courses = new Map<string, QueryStats["courses"][number]>();
  const rows = db.queries.filter((row) => canSee(context, row)).map((row) => toQuery(db, row));
  for (const { courseId, courseTitle, status } of rows) {
    if (!courseId || !courseTitle) continue;
    const course = courses.get(courseId) ?? { id: courseId, title: courseTitle, open: 0 };
    if (status === "open") course.open += 1;
    courses.set(courseId, course);
  }

  const others = rows.filter((row) => row.courseTitle === null);

  return {
    open: rows.filter((row) => row.status === "open").length,
    courses: [...courses.values()].sort((a, b) => a.title.localeCompare(b.title)),
    other: { total: others.length, open: others.filter((row) => row.status === "open").length },
  };
});

route("GET", "/queries/:id", EITHER, (context) => toThread(context.db, findQuery(context)));

route("POST", "/queries", ["queries:raise"], (context) => {
  const { db, now, orgId, request, user } = context;
  const input = askInput.parse(request.body);
  const assignment = input.assignmentId === null ? null : findOwn(context, db.assignments, input.assignmentId, "assignment");
  if (assignment && assignment.learnerId !== user.id) deny(context, `assignment ${assignment.id}`, "Belongs to another learner");

  const manager = findManager(db, user.id);
  if (!manager) throw new HttpError(409, "You don't have a manager yet. Ask your administrator to assign one.");

  const at = now.toISOString();
  const row: QueryRow = {
    id: newId("qry"),
    orgId,
    learnerId: user.id,
    assignmentId: assignment?.id ?? null,
    topic: assignment ? null : input.topic,
    lessonId: assignment ? input.lessonId : null,
    subject: input.subject,
    status: "open",
    createdAt: at,
    updatedAt: at,
    messages: [],
  };
  addMessage(context, row, input.text);
  db.queries.push(row);
  notify(db, now, manager.id, { type: "query", title: "New query", body: `${user.name} asked: ${input.subject}`, href: `/queries?query=${row.id}` });
  audit(context, "query.raised", input.subject, `Sent to ${manager.name}`);

  return toThread(db, row);
});

route("POST", "/queries/:id/messages", EITHER, (context) => {
  const { db, now, request, user } = context;
  const row = findQuery(context);
  const { text } = replyInput.parse(request.body);
  const isManager = user.role === "manager";
  const manager = findManager(db, row.learnerId);
  if (!manager) throw new HttpError(409, "You don't have a manager yet. Ask your administrator to assign one.");

  addMessage(context, row, text);
  // A follow-up question opens a resolved query again.
  row.status = isManager ? "answered" : "open";
  notify(db, now, isManager ? row.learnerId : manager.id, {
    type: "query",
    title: isManager ? "Your manager replied" : "New message on a query",
    body: `${user.name} on “${row.subject}”`,
    href: `${isManager ? "/my-queries" : "/queries"}?query=${row.id}`,
  });

  return toThread(db, row);
});

route("POST", "/queries/:id/status", EITHER, (context) => {
  const { db, now, request, user } = context;
  const row = findQuery(context);
  const { status } = queryStatusInput.parse(request.body);
  if (status === row.status) return toThread(db, row);

  row.status = status;
  row.updatedAt = now.toISOString();
  if (status === "resolved") {
    audit(context, "query.resolved", row.subject, toQuery(db, row).courseTitle ?? row.topic ?? "");
    if (user.role === "manager") {
      notify(db, now, row.learnerId, { type: "query", title: "Query resolved", body: `${user.name} resolved “${row.subject}”. Reply to open it again.`, href: `/my-queries?query=${row.id}` });
    }
  }

  return toThread(db, row);
});
