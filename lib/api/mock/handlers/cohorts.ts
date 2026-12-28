import { formatDateTime } from "@/lib/utils/format";
import {
  attendanceInput,
  cohortInput,
  sessionInput,
  type Cohort,
  type CohortInput,
  type CohortMember,
  type CohortOptions,
  type CohortSession,
  type LearnerSession,
} from "@/lib/validations/cohort";

import { notify } from "../notify";
import { audit, deny, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { AssignmentRow, CohortRow, Db, SessionRow } from "../types";
import { toAssignment } from "./assignments";

const MANAGE = ["cohorts:manage"] as const;

const teamOf = (db: Db, managerId: string) =>
  db.users.filter((user) => user.managerId === managerId && user.role === "learner" && user.status !== "deactivated");

/** Leaves out people who have moved to another manager. */
const membersOf = (db: Db, cohort: CohortRow) => teamOf(db, cohort.managerId).filter((user) => cohort.learnerIds.includes(user.id));

/** The learner's newest assignment of a course. */
const findAssigned = (db: Db, learnerId: string, courseId: string): AssignmentRow | undefined =>
  db.assignments.findLast((row) => row.learnerId === learnerId && row.courseId === courseId);

const sessionsOf = (db: Db, cohort: CohortRow) =>
  db.sessions.filter((session) => session.cohortId === cohort.id).sort((a, b) => a.startsAt.localeCompare(b.startsAt));

const endOf = ({ startsAt, minutes }: SessionRow) => Date.parse(startsAt) + minutes * 60_000;

const courseContent = (db: Db, courseId: string) => db.courses.find((course) => course.id === courseId)?.versions.at(-1)?.content;

function toSession({ orgId: _orgId, ...session }: SessionRow): CohortSession {
  return session;
}

function toCohort({ db, now }: Context, cohort: CohortRow): Cohort {
  const content = courseContent(db, cohort.courseId);

  return {
    id: cohort.id,
    name: cohort.name,
    courseId: cohort.courseId,
    courseTitle: content?.title ?? "Former course",
    category: content?.category ?? "",
    thumbnailAssetId: content?.thumbnailAssetId ?? null,
    coverTemplate: content?.coverTemplate ?? null,
    members: membersOf(db, cohort).map(({ id, name, email }): CohortMember => {
      const row = findAssigned(db, id, cohort.courseId);
      const assignment = row && toAssignment(db, row, now);

      return {
        id,
        name,
        email,
        status: assignment?.status ?? null,
        completedLessons: assignment?.completedLessons ?? 0,
        totalLessons: assignment?.totalLessons ?? 0,
      };
    }),
    sessions: sessionsOf(db, cohort).map(toSession),
  };
}

function findCohort(context: Context, id = context.params.id ?? ""): CohortRow {
  const cohort = findOwn(context, context.db.cohorts, id, "cohort");
  if (cohort.managerId !== context.user.id) deny(context, `cohort ${cohort.id}`, "Belongs to another manager");

  return cohort;
}

function findSession(context: Context) {
  const session = findOwn(context, context.db.sessions, context.params.id ?? "", "session");

  return { session, cohort: findCohort(context, session.cohortId) };
}

/** Only the manager's own learners who have the course can join. */
function checkMembers(context: Context, { courseId, learnerIds }: CohortInput) {
  const { db, user } = context;
  findOwn(context, db.courses, courseId, "course");
  const team = new Set(teamOf(db, user.id).map(({ id }) => id));
  for (const id of learnerIds) {
    if (!team.has(id)) deny(context, `user ${id}`, "Not in this manager's team");
    if (!findAssigned(db, id, courseId)) throw new HttpError(422, "Choose learners who have this course assigned.");
  }
}

function tellMembers({ db, now }: Context, cohort: CohortRow, title: string, body: string, learnerIds = membersOf(db, cohort).map(({ id }) => id)) {
  for (const id of learnerIds) notify(db, now, id, { type: "session", title, body, href: "/home" });
}

const upcomingOf = ({ db, now }: Context, cohort: CohortRow) =>
  sessionsOf(db, cohort).filter((session) => !session.isCancelled && Date.parse(session.startsAt) > now.getTime());

const describe = (session: Pick<SessionRow, "title" | "startsAt">) => `${session.title}, ${formatDateTime(session.startsAt)}`;

route("GET", "/cohorts", MANAGE, (context): Cohort[] =>
  context.db.cohorts
    .filter((cohort) => cohort.managerId === context.user.id)
    .map((cohort) => toCohort(context, cohort))
    .sort((a, b) => a.name.localeCompare(b.name)),
);

route("GET", "/cohorts/options", MANAGE, ({ db, user }): CohortOptions => {
  const learners = teamOf(db, user.id).map(({ id, name, email }) => ({ id, name, email }));
  const courses = db.courses
    .map(({ id, versions }) => ({
      id,
      title: versions.at(-1)?.content.title ?? "",
      learnerIds: learners.filter((learner) => findAssigned(db, learner.id, id)).map((learner) => learner.id),
    }))
    .filter((course) => course.learnerIds.length);

  return { learners, courses: courses.sort((a, b) => a.title.localeCompare(b.title)) };
});

route("POST", "/cohorts", MANAGE, (context) => {
  const { db, now, orgId, request, user } = context;
  const input = cohortInput.parse(request.body);
  checkMembers(context, input);

  const cohort: CohortRow = { ...input, id: newId("coh"), orgId, managerId: user.id, createdAt: now.toISOString() };
  db.cohorts.push(cohort);
  const { courseTitle } = toCohort(context, cohort);
  tellMembers(context, cohort, "You joined a cohort", `${user.name} added you to ${cohort.name}, for ${courseTitle}.`);
  audit(context, "cohort.created", cohort.name, `${courseTitle}, ${input.learnerIds.length} ${input.learnerIds.length === 1 ? "learner" : "learners"}`);

  return toCohort(context, cohort);
});

route("PUT", "/cohorts/:id", MANAGE, (context) => {
  const cohort = findCohort(context);
  const input = cohortInput.parse(context.request.body);
  checkMembers(context, input);

  const added = input.learnerIds.filter((id) => !cohort.learnerIds.includes(id));
  Object.assign(cohort, input);
  const next = upcomingOf(context, cohort)[0];
  tellMembers(context, cohort, "You joined a cohort", `${context.user.name} added you to ${cohort.name}.${next ? ` Next session: ${describe(next)}.` : ""}`, added);
  audit(context, "cohort.updated", cohort.name, `${input.learnerIds.length} ${input.learnerIds.length === 1 ? "learner" : "learners"}`);

  return toCohort(context, cohort);
});

route("DELETE", "/cohorts/:id", MANAGE, (context) => {
  const { db } = context;
  const cohort = findCohort(context);
  for (const session of upcomingOf(context, cohort)) tellMembers(context, cohort, "Session cancelled", describe(session));
  db.cohorts = db.cohorts.filter((row) => row.id !== cohort.id);
  db.sessions = db.sessions.filter((row) => row.cohortId !== cohort.id);
  audit(context, "cohort.deleted", cohort.name, "With its sessions and attendance");

  return { id: cohort.id };
});

route("POST", "/cohorts/:id/sessions", MANAGE, (context) => {
  const { db, now, orgId, request } = context;
  const cohort = findCohort(context);
  const input = sessionInput.parse(request.body);
  if (Date.parse(input.startsAt) <= now.getTime()) throw new HttpError(422, "Choose a time in the future.");

  const session: SessionRow = { ...input, id: newId("ses"), orgId, cohortId: cohort.id, isCancelled: false, attendance: {} };
  db.sessions.push(session);
  tellMembers(context, cohort, "New session", describe(session));
  audit(context, "session.scheduled", session.title, `${cohort.name}, ${formatDateTime(session.startsAt)}`);

  return toCohort(context, cohort);
});

route("PUT", "/sessions/:id", MANAGE, (context) => {
  const { now, request } = context;
  const { session, cohort } = findSession(context);
  const input = sessionInput.parse(request.body);
  if (session.isCancelled) throw new HttpError(409, "This session was cancelled.");
  if (Date.parse(session.startsAt) <= now.getTime()) throw new HttpError(409, "This session has already started.");
  if (Date.parse(input.startsAt) <= now.getTime()) throw new HttpError(422, "Choose a time in the future.");

  const hasMoved = session.startsAt !== input.startsAt || session.place !== input.place;
  Object.assign(session, input);
  if (hasMoved) tellMembers(context, cohort, "Session changed", `${describe(session)}. Check the time and place.`);

  return toCohort(context, cohort);
});

route("POST", "/sessions/:id/cancel", MANAGE, (context) => {
  const { session, cohort } = findSession(context);
  if (Date.parse(session.startsAt) <= context.now.getTime()) throw new HttpError(409, "This session has already started.");
  if (!session.isCancelled) {
    session.isCancelled = true;
    tellMembers(context, cohort, "Session cancelled", describe(session));
    audit(context, "session.cancelled", session.title, cohort.name);
  }

  return toCohort(context, cohort);
});

route("PUT", "/sessions/:id/attendance", MANAGE, (context) => {
  const { db, now, request } = context;
  const { session, cohort } = findSession(context);
  const { attendance } = attendanceInput.parse(request.body);
  if (session.isCancelled) throw new HttpError(409, "This session was cancelled.");
  if (Date.parse(session.startsAt) > now.getTime()) throw new HttpError(409, "You can take attendance once the session has started.");

  const members = new Set(membersOf(db, cohort).map(({ id }) => id));
  session.attendance = { ...session.attendance, ...Object.fromEntries(Object.entries(attendance).filter(([id]) => members.has(id))) };

  return toCohort(context, cohort);
});

/** Sessions that haven't ended yet, for the signed-in learner. */
route("GET", "/learning/sessions", ["learning:read"], ({ db, now, user }): LearnerSession[] =>
  db.cohorts
    .filter((cohort) => membersOf(db, cohort).some(({ id }) => id === user.id))
    .flatMap((cohort) =>
      sessionsOf(db, cohort)
        .filter((session) => !session.isCancelled && endOf(session) > now.getTime())
        .map(({ orgId: _orgId, attendance: _attendance, ...session }) => ({
          ...session,
          cohortName: cohort.name,
          courseTitle: courseContent(db, cohort.courseId)?.title ?? "",
          managerName: db.users.find(({ id }) => id === cohort.managerId)?.name ?? "",
        })),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
);
