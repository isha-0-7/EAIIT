import { DEMO_USERS } from "@/lib/constants/demo";
import { addDays, toDay } from "@/lib/utils/format";
import type { AuditAction } from "@/lib/validations/activity";
import type { CourseStatus } from "@/lib/validations/course";
import type { User } from "@/lib/validations/user";

import type { AssignmentRow, CourseRow, Db, UserRow } from "../types";
import { buildContent, COURSE_TEMPLATES } from "./courses";
import { addHierarchy } from "./hierarchy";
import { addHistory } from "./history";
import { addShowcase } from "./showcase";
import { addTeamwork } from "./teamwork";
import { LEARNER_NAMES, ORGANIZATIONS, OTHER_NAMES } from "./people";

/** Raise this when stored data can no longer be read by the current code. */
export const SEED_SCHEMA = 8;

const MAIN = "org_sahyadri";

/** Repeatable random numbers, so every reset gives the same data. */
function random(seed: number) {
  let state = seed;

  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

function emailFor(name: string, domain: string): string {
  return `${name.toLowerCase().replace(/[^a-z]+/g, ".")}@${domain}`;
}

export function createSeed(now: Date): Db {
  const next = random(42);
  const at = (daysAgo: number, hour = 10) => {
    const date = addDays(now, -daysAgo);
    date.setHours(hour, Math.floor(next() * 60), 0, 0);
    return (date > now ? new Date(now.getTime() - 20 * 60_000) : date).toISOString();
  };

  const db: Db = {
    schema: SEED_SCHEMA,
    organizations: ORGANIZATIONS.map(({ ageDays, domain: _domain, ...org }) => ({
      ...org,
      createdAt: at(ageDays),
    })),
    users: [],
    joinRequests: [],
    passwordResets: [],
    courses: [],
    reviews: [],
    assignments: [],
    attempts: [],
    certificates: [],
    certificateTemplates: [],
    notifications: [],
    emails: [],
    audit: [],
    jobs: [],
    usage: [],
    assets: [],
    responses: [],
    cohorts: [],
    sessions: [],
    queries: [],
    settings: { defaultCostCap: 100, defaultTokenCap: 2_000_000, warnAtPercent: 80 },
    sessionUserId: null,
    mfaUserId: null,
    aiOutage: false,
  };

  const addUser = (
    user: Pick<User, "id" | "orgId" | "name" | "email" | "role"> & Partial<User>,
  ): UserRow => {
    const row: UserRow = {
      status: "active",
      managerId: null,
      reviewerId: null,
      createdAt: at(80 + Math.floor(next() * 80)),
      lastActiveAt: at(Math.floor(next() * 12), 9),
      invitedAt: null,
      passwordMark: null,
      inviteToken: null,
      activeDays: [],
      ...user,
    };
    db.users.push(row);
    return row;
  };

  seedUsers(db, addUser, at);
  seedCourses(db, at);
  seedAssignments(db, now, next, at);
  seedActivity(db, at);
  seedUsage(db, now, next);
  addShowcase(db, now);
  addTeamwork(db, now);
  addHierarchy(db, now);
  addHistory(db);

  return db;
}

type At = (daysAgo: number, hour?: number) => string;

function seedUsers(
  db: Db,
  addUser: (
    user: Pick<User, "id" | "orgId" | "name" | "email" | "role"> & Partial<User>,
  ) => UserRow,
  at: At,
) {
  for (const user of DEMO_USERS) {
    addUser({ ...user, managerId: user.role === "learner" ? "usr_manager" : null, lastActiveAt: at(0, 8) });
  }

  const domain = "sahyadri.example";
  addUser({ id: "usr_manager_2", orgId: MAIN, role: "manager", name: "Vivek Anand", email: emailFor("Vivek Anand", domain) });
  addUser({ id: "usr_author_2", orgId: MAIN, role: "author", name: "Maya Pinto", email: emailFor("Maya Pinto", domain) });

  LEARNER_NAMES.slice(1).forEach((name, i) => {
    addUser({
      id: `usr_learner_${i + 2}`,
      orgId: MAIN,
      role: "learner",
      name,
      email: emailFor(name, domain),
      managerId: i % 5 < 2 ? "usr_manager" : "usr_manager_2",
      ...(i === 21 && { status: "deactivated" as const }),
      ...(i === 22 && { status: "invited" as const, lastActiveAt: null, invitedAt: at(2) }),
    });
  });
  const invited = db.users.find((user) => user.status === "invited");
  if (invited) invited.inviteToken = "welcome-harish";

  ORGANIZATIONS.slice(1).forEach((org, o) => {
    const key = org.id.replace("org_", "");
    const people = OTHER_NAMES.slice(o * 3, o * 3 + 9);
    addUser({ id: `usr_${key}_admin`, orgId: org.id, role: "tenant_admin", name: org.contactName, email: org.contactEmail });
    addUser({ id: `usr_${key}_author`, orgId: org.id, role: "author", name: `${people[0]}`, email: emailFor(`${people[0]}`, org.domain) });
    addUser({ id: `usr_${key}_reviewer`, orgId: org.id, role: "reviewer", name: `${people[1]}`, email: emailFor(`${people[1]}`, org.domain) });
    people.slice(2).forEach((name, i) =>
      addUser({ id: `usr_${key}_learner_${i + 1}`, orgId: org.id, role: "learner", name, email: emailFor(name, org.domain) }),
    );
  });
}

function seedCourses(db: Db, at: At) {
  const add = (
    orgId: string,
    index: number,
    status: CourseStatus,
    ageDays: number,
    options: Partial<Pick<CourseRow, "source" | "authorId">> & { versions?: number } = {},
  ) => {
    const template = COURSE_TEMPLATES[index];
    if (!template) return;

    const author = options.authorId ?? db.users.find((u) => u.orgId === orgId && u.role === "author")?.id ?? "";
    const reviewer = db.users.find((u) => u.orgId === orgId && u.role === "reviewer");
    const authorName = db.users.find((u) => u.id === author)?.name ?? "";
    const id = `crs_${orgId.replace("org_", "")}_${index + 1}`;
    const versionCount = options.versions ?? (status === "published" ? 1 : 0);
    const event = (versionNumber: number, type: "submitted" | "approved" | "sent_back" | "published", daysAgo: number, comment = "") => {
      const isAuthor = type === "submitted" || type === "published";
      db.reviews.push({
        id: `rev_${id}_${versionNumber}_${type}`,
        courseId: id,
        versionNumber,
        type,
        actorId: isAuthor ? author : (reviewer?.id ?? ""),
        actorName: isAuthor ? authorName : (reviewer?.name ?? ""),
        comment,
        at: at(daysAgo),
      });
    };

    const versions = Array.from({ length: versionCount }, (_, v) => {
      const daysAgo = Math.max(1, ageDays - 4 - v * 30);
      event(v + 1, "submitted", daysAgo + 2);
      event(v + 1, "approved", daysAgo + 1, v ? "The examples are much clearer now." : "Accurate and easy to follow.");
      event(v + 1, "published", daysAgo);
      return {
        number: v + 1,
        publishedAt: at(daysAgo),
        publishedByName: authorName,
        approvedByName: reviewer?.name ?? "",
        content: buildContent(template, `${id}v${v + 1}`),
      };
    });

    const isPublished = status === "published";
    if (status === "in_review") event(versionCount + 1, "submitted", 1);
    if (status === "approved") {
      event(versionCount + 1, "submitted", 3);
      event(versionCount + 1, "approved", 1, "Ready to go.");
    }
    if (status === "changes_requested") {
      event(versionCount + 1, "submitted", 5);
      event(versionCount + 1, "sent_back", 3, "Please add the escalation steps for high-risk vendors, and shorten the contract lesson.");
    }

    db.courses.push({
      id,
      orgId,
      authorId: author,
      source: options.source ?? "manual",
      status,
      createdAt: at(ageDays),
      updatedAt: at(isPublished ? Math.max(1, ageDays - 4 - (versionCount - 1) * 30) : 1),
      submittedAt: status === "in_review" ? at(1) : status === "approved" ? at(3) : null,
      submittedById: status === "draft" || isPublished ? null : author,
      approvedByName: status === "approved" ? (reviewer?.name ?? null) : null,
      draft: isPublished ? null : buildContent(template, `${id}v${versionCount + 1}`),
      revision: 1,
      versions,
    });
  };

  add(MAIN, 0, "published", 110, { versions: 2 });
  add(MAIN, 1, "published", 95);
  add(MAIN, 2, "published", 80);
  add(MAIN, 3, "published", 60, { authorId: "usr_author_2" });
  add(MAIN, 4, "published", 45, { source: "ai" });
  add(MAIN, 5, "in_review", 9, { source: "ai" });
  add(MAIN, 7, "changes_requested", 14, { authorId: "usr_author" });
  add(MAIN, 6, "draft", 4);

  ORGANIZATIONS.slice(1).forEach((org, o) => {
    add(org.id, (o + 4) % 8, "published", Math.max(12, org.ageDays - 20));
    add(org.id, (o + 1) % 8, "published", Math.max(9, org.ageDays - 30), { source: "ai" });
    add(org.id, (o + 6) % 8, o % 2 ? "draft" : "in_review", 5);
  });
}

function seedAssignments(db: Db, now: Date, next: () => number, at: At) {
  for (const org of db.organizations) {
    const learners = db.users.filter((u) => u.orgId === org.id && u.role === "learner" && u.status !== "invited");
    const admin = db.users.find((u) => u.orgId === org.id && u.role === "tenant_admin");
    const courses = db.courses.filter((c) => c.orgId === org.id && c.versions.length);

    courses.forEach((course, c) => {
      const version = course.versions.at(-1);
      if (!version) return;
      const lessonIds = version.content.modules.flatMap((m) => m.lessons.map((l) => l.id));
      const publishedAgo = Math.round((now.getTime() - Date.parse(version.publishedAt)) / 86_400_000);

      learners.forEach((learner, position) => {
        const isDemo = learner.id === "usr_learner_1";
        if (!isDemo && next() < 0.22) return;

        const assignedAgo = Math.max(1, Math.min(publishedAgo - 1, 8 + Math.floor(next() * 70)));
        const dueIn = 28 - assignedAgo + Math.floor(next() * 14);
        const roll = next();
        const isLate = dueIn < 0;
        const done = isLate ? roll < 0.86 : roll < 0.45;
        const started = done || roll < 0.8;

        const row: AssignmentRow = {
          id: `asg_${course.id}_${learner.id}`,
          orgId: org.id,
          courseId: course.id,
          versionNumber: version.number,
          learnerId: learner.id,
          dueDate: toDay(addDays(now, dueIn)),
          assignedAt: at(assignedAgo),
          assignedById: admin?.id ?? "",
          completedLessonIds: [],
          lastLessonId: null,
          lastPosition: 0,
          startedAt: null,
          lastActivityAt: null,
          completedAt: null,
        };

        let doneCount = done ? lessonIds.length : started ? Math.max(1, Math.floor(next() * lessonIds.length)) : 0;
        let completedAgo = done ? Math.max(0, Math.min(assignedAgo - 1, assignedAgo - 3 - Math.floor(next() * 22))) : null;

        // Some people finish after the due date.
        if (done && dueIn < -3 && position % 6 === 2) completedAgo = Math.floor(-dueIn / 2);

        if (isDemo) {
          // A learner with one of everything: resume, due soon, overdue, done.
          const plan = [
            { done: 3, due: 9, completed: null },
            { done: 4, due: -20, completed: 24 },
            { done: 0, due: 4, completed: null },
            { done: 1, due: -3, completed: null },
            { done: 3, due: -8, completed: 12 },
          ][c] ?? { done: 0, due: 14, completed: null };
          doneCount = plan.done;
          completedAgo = plan.completed;
          row.dueDate = toDay(addDays(now, plan.due));
          row.assignedAt = at(Math.min(publishedAgo, plan.completed ? plan.completed + 10 : 12));
        }

        if (doneCount) {
          row.completedLessonIds = lessonIds.slice(0, doneCount);
          row.lastLessonId = lessonIds[Math.min(doneCount, lessonIds.length - 1)] ?? null;
          row.lastActivityAt = at(completedAgo ?? Math.min(assignedAgo - 1, Math.floor(next() * 6)), 15);
        }
        db.assignments.push(row);

        if (completedAgo !== null) {
          row.completedAt = row.lastActivityAt;
          addPass(db, row, version.content.quiz.questions.length, version.content.quiz.passMark, next);
        }
      });
    });
  }
}

function addPass(db: Db, row: AssignmentRow, questionCount: number, passMark: number, next: () => number) {
  const learner = db.users.find((u) => u.id === row.learnerId);
  const org = db.organizations.find((o) => o.id === row.orgId);
  const content = db.courses.find((c) => c.id === row.courseId)?.versions.find((v) => v.number === row.versionNumber)?.content;
  if (!learner || !org || !content || !row.completedAt) return;

  const wrong = (questionCount - 1) / questionCount >= passMark / 100 && next() < 0.4 ? 1 : 0;
  const score = Math.round(((questionCount - wrong) / questionCount) * 100);
  const n = String(db.certificates.length + 1);
  const certificateId = `crt_${n}`;
  const block = Math.floor(next() * 36 ** 4).toString(36).toUpperCase().padStart(4, "0");

  db.attempts.push({
    assignmentId: row.id,
    idempotencyKey: `seed-${n}`,
    result: {
      id: `att_${n}`,
      score,
      correctCount: questionCount - wrong,
      questionCount,
      passMark,
      passed: true,
      submittedAt: row.completedAt,
      certificateId,
      answers: [],
    },
  });
  db.certificates.push({
    id: certificateId,
    code: `EAIIT-${block}-${n.padStart(4, "0")}`,
    orgId: row.orgId,
    learnerId: learner.id,
    assignmentId: row.id,
    learnerName: learner.name,
    orgName: org.name,
    courseTitle: content.title,
    versionNumber: row.versionNumber,
    score,
    template: content.certificateTemplate,
    style: null,
    issuedAt: row.completedAt,
  });
}

function seedActivity(db: Db, at: At) {
  const user = (id: string) => db.users.find((row) => row.id === id);
  const log = (daysAgo: number, actorId: string, action: AuditAction, target: string, detail: string, outcome: "success" | "denied" | "failed" = "success", orgId?: string) => {
    const actor = user(actorId);
    if (!actor) return;
    const scope = orgId ?? actor.orgId;
    db.audit.push({
      id: `aud_${db.audit.length + 1}`,
      orgId: scope,
      orgName: db.organizations.find((org) => org.id === scope)?.name ?? null,
      actorId,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      target,
      detail,
      outcome,
      at: at(daysAgo, 9 + (db.audit.length % 9)),
    });
  };

  log(1, "usr_author", "course.submitted", "Data privacy under the DPDP Act", "Version 1 sent for review");
  log(2, "usr_admin", "user.invited", "Harish Rao", "Invited as Learner");
  log(3, "usr_reviewer", "course.sent_back", "Vendor risk management", "Escalation steps are missing");
  log(4, "usr_kaveri_author", "access.denied", "course crs_sahyadri_1", "Belongs to another organization", "denied");
  log(6, "usr_learner_5", "access.denied", "GET /assignments", "Role does not allow this action", "denied");
  log(7, "usr_platform", "organization.suspended", "Peregrine Retail Group", "Contract ended", "success", "org_peregrine");
  log(9, "usr_admin", "user.role_changed", "Maya Pinto", "Changed from Learner to Author");
  log(11, "usr_platform", "organization.updated", "Kaveri Health Network", "Monthly AI limit changed to $180.00", "success", "org_kaveri");
  log(13, "usr_author", "ai.failed", "Expense policy.pdf", "The AI provider didn't respond", "failed");
  log(30, "usr_platform", "organization.created", "Blue Harbour Academy", "Nadia Khan invited as Tenant admin", "success", "org_blueharbour");

  for (const review of db.reviews) {
    const action = ({ approved: "course.approved", published: "course.published" } as const)[review.type as "approved" | "published"];
    const course = db.courses.find((row) => row.id === review.courseId);
    const title = (course?.draft ?? course?.versions[0]?.content)?.title ?? "";
    if (!action) continue;
    const actor = user(review.actorId);
    if (!actor) continue;
    db.audit.push({
      id: `aud_${db.audit.length + 1}`,
      orgId: actor.orgId,
      orgName: db.organizations.find((org) => org.id === actor.orgId)?.name ?? null,
      actorId: actor.id,
      actorName: actor.name,
      actorRole: actor.role,
      action,
      target: title,
      detail: `Version ${review.versionNumber}`,
      outcome: "success",
      at: review.at,
    });
  }
  db.audit.sort((a, b) => b.at.localeCompare(a.at));

  const recent = [...db.assignments]
    .filter((row) => row.orgId === MAIN)
    .sort((a, b) => b.assignedAt.localeCompare(a.assignedAt));
  const title = (row: AssignmentRow) =>
    db.courses.find((c) => c.id === row.courseId)?.versions.at(-1)?.content.title ?? "";

  for (const row of recent.slice(0, 12)) {
    const learner = user(row.learnerId);
    if (!learner) continue;
    db.emails.push({ id: `eml_a_${row.id}`, orgId: MAIN, to: learner.email, type: "assignment", subject: `New course: ${title(row)}`, body: `Rohan Mehta assigned you “${title(row)}”.`, at: row.assignedAt });
  }
  for (const row of recent.filter((r) => r.completedAt).slice(0, 12)) {
    const learner = user(row.learnerId);
    if (!learner || !row.completedAt) continue;
    db.emails.push({ id: `eml_c_${row.id}`, orgId: MAIN, to: learner.email, type: "completion", subject: `You completed ${title(row)}`, body: "Your certificate is ready to download.", at: row.completedAt });
  }
  db.emails.push({ id: "eml_invite", orgId: MAIN, to: "harish.rao@sahyadri.example", type: "invite", subject: "You're invited to EAIIT", body: "Rohan Mehta invited you to join Sahyadri Finance. Accept at /set-password?invite=welcome-harish", at: at(2) });
  db.emails.sort((a, b) => b.at.localeCompare(a.at));

  const message = (userId: string, n: number, type: "assignment" | "completion" | "review" | "invite", heading: string, body: string, href: string | null, daysAgo: number, read = false) =>
    db.notifications.push({ id: `ntf_${userId}_${n}`, userId, type, title: heading, body, href, createdAt: at(daysAgo), readAt: read ? at(Math.max(0, daysAgo - 1)) : null });

  message("usr_learner_1", 1, "assignment", "New course assigned", "Preventing harassment at work is due in 4 days.", "/my-learning", 1);
  message("usr_learner_1", 2, "completion", "Certificate ready", "You passed Fire safety and evacuation.", "/certificates", 12, true);
  message("usr_reviewer", 1, "review", "Course ready for review", "Priya Nair submitted Data privacy under the DPDP Act.", "/review?course=crs_sahyadri_6", 1);
  message("usr_author", 1, "review", "Changes requested", "Dev Kulkarni sent back Vendor risk management.", "/courses?course=crs_sahyadri_8", 3);
  message("usr_admin", 1, "completion", "Course completed", "Meera Joshi completed Information security for everyone.", "/admin/analytics", 1);
  message("usr_admin", 2, "invite", "Invitation pending", "Harish Rao hasn't accepted the invitation yet.", "/admin/people?status=invited", 2, true);
}

function seedUsage(db: Db, now: Date, next: () => number) {
  for (const org of db.organizations) {
    const scale = org.id === MAIN ? 1 : 0.35 + next() * 0.6;
    for (let month = 0; month < 6; month += 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - month, Math.min(3, now.getDate()), 11);
      if (date.toISOString() < org.createdAt) continue;
      if (org.status === "suspended" && month === 0) continue;
      const tokens = Math.round((900_000 + next() * 1_900_000) * scale * (1 - month * 0.09));
      db.usage.push({ orgId: org.id, at: date.toISOString(), tokens, cost: Math.round(tokens * 0.0065) / 100 });
    }
  }
  // Close to its limit, so the warning state is visible.
  const kaveri = db.usage.find((row) => row.orgId === "org_kaveri");
  if (kaveri) {
    kaveri.cost = 158.4;
    kaveri.tokens = 2_437_000;
  }
}
