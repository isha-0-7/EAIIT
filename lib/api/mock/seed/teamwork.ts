import { addDays } from "@/lib/utils/format";
import type { Attendance } from "@/lib/validations/cohort";

import type { Db, QueryRow, SessionRow } from "../types";

const ORG = "org_sahyadri";
const MANAGER = "usr_manager";
const LEARNER = "usr_learner_1";

/** Cohorts, sessions and queries for the demo manager's team. */
export function addTeamwork(db: Db, now: Date) {
  const team = db.users.filter((user) => user.managerId === MANAGER && user.status !== "deactivated").map((user) => user.id);
  const nameOf = (id: string) => db.users.find((user) => user.id === id)?.name ?? "";
  const at = (days: number, hour: number, minute = 0) => {
    const date = addDays(now, days);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };

  const addCohort = (id: string, name: string, courseId: string, size: number, sessions: Omit<SessionRow, "id" | "orgId" | "cohortId" | "isCancelled" | "attendance">[]) => {
    const learnerIds = team.filter((learnerId) => db.assignments.some((row) => row.learnerId === learnerId && row.courseId === courseId)).slice(0, size);
    if (!learnerIds.length) return;
    db.cohorts.push({ id, orgId: ORG, managerId: MANAGER, name, courseId, learnerIds, createdAt: at(-20, 10) });
    sessions.forEach((session, i) => {
      const isPast = session.startsAt < now.toISOString();
      const attendance = Object.fromEntries(learnerIds.map((learnerId, l): [string, Attendance] => [learnerId, l % 4 === 3 ? "absent" : "present"]));
      db.sessions.push({ ...session, id: `${id.replace("coh", "ses")}_${i + 1}`, orgId: ORG, cohortId: id, isCancelled: false, attendance: isPast ? attendance : {} });
    });
  };

  addCohort("coh_aml", "Branch staff, winter group", "crs_sahyadri_1", 6, [
    { title: "Kick-off and first questions", startsAt: at(-9, 10), minutes: 45, mode: "in_person", place: "Training room 2, third floor", notes: "" },
    { title: "Spot the suspicious transaction", startsAt: at(2, 15), minutes: 60, mode: "online", place: "https://meet.example.com/winter-group", notes: "Think of one unusual transaction you have seen. Leave out the customer's details." },
    { title: "Wrap-up and quiz practice", startsAt: at(9, 15), minutes: 45, mode: "online", place: "https://meet.example.com/winter-group", notes: "" },
  ]);
  addCohort("coh_service", "Front desk, first group", "crs_sahyadri_activities", 5, [
    { title: "Role play: difficult conversations", startsAt: at(5, 11, 30), minutes: 90, mode: "in_person", place: "Main branch, meeting room A", notes: "Finish the first module before you come." },
  ]);

  const addQuery = (n: number, learnerId: string, courseId: string, subject: string, status: QueryRow["status"], messages: [author: string, text: string, days: number, hour: number][]) => {
    const assignment = db.assignments.find((row) => row.learnerId === learnerId && row.courseId === courseId);
    const first = messages[0];
    const last = messages.at(-1);
    if (!assignment || !first || !last) return;
    const id = `qry_${n}`;
    db.queries.push({
      id,
      orgId: ORG,
      learnerId,
      assignmentId: assignment.id,
      topic: null,
      lessonId: null,
      subject,
      status,
      createdAt: at(first[2], first[3]),
      updatedAt: at(last[2], last[3]),
      messages: messages.map(([authorId, text, days, hour], i) => ({ id: `${id}_${i + 1}`, authorId, authorName: nameOf(authorId), isManager: authorId === MANAGER, text, at: at(days, hour) })),
    });
  };

  addQuery(1, LEARNER, "crs_sahyadri_1", "Do I report a deposit just under the limit?", "answered", [
    [LEARNER, "A customer made three cash deposits this week, each just under the reporting limit. Is that enough to raise a concern?", -4, 11],
    [MANAGER, "Yes. Several deposits just under the limit are a warning sign. Raise it with the compliance desk, and don't tell the customer.", -3, 9],
  ]);
  addQuery(2, LEARNER, "crs_sahyadri_3", "Can I have two more days?", "open", [
    [LEARNER, "I'm at the branch audit until Thursday. Can I finish this course on Friday instead?", -1, 16],
  ]);
  const colleague = team.find((id) => id !== LEARNER && db.assignments.some((row) => row.learnerId === id && row.courseId === "crs_sahyadri_1"));
  if (colleague) {
    addQuery(3, colleague, "crs_sahyadri_1", "Which ID do I accept from a new business?", "open", [
      [colleague, "The lesson lists documents for people, but not for companies. What do I ask a new business customer for?", -2, 14],
    ]);
  }

  const message = (userId: string, title: string, body: string, href: string, type: "query" | "session") =>
    db.notifications.unshift({ id: `ntf_team_${userId}_${type}`, userId, type, title, body, href, readAt: null, createdAt: at(-1, 16) });
  if (db.queries.some((row) => row.id === "qry_2")) {
    message(MANAGER, "New query", `${nameOf(LEARNER)} asked: Can I have two more days?`, "/queries?query=qry_2", "query");
  }
}
