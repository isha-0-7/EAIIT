import { createSeed, SEED_SCHEMA } from "./seed";
import { addHierarchy } from "./seed/hierarchy";
import { addHistory } from "./seed/history";
import { addShowcase } from "./seed/showcase";
import { ORGANIZATIONS } from "./seed/people";
import { addTeamwork } from "./seed/teamwork";
import type { Db } from "./types";

const KEY = "eaiit.mock-db";

let memory: string | null = null;

function storage(): Storage | null {
  return typeof window === "undefined" ? null : window.localStorage;
}

/** Adds activities to stored courses, so nobody loses their demo data. */
function upgradeFrom2(db: Db) {
  const contents = db.courses.flatMap((course) => [course.draft, ...course.versions.map((version) => version.content)]);
  for (const content of contents) {
    for (const lesson of content?.modules.flatMap((module) => module.lessons) ?? []) lesson.activity = { type: "page" };
  }
  db.responses = [];
  addShowcase(db, new Date());
  db.schema = 3;
}

/** Adds templates, cohorts and queries. What was already published or issued looks the same. */
function upgradeFrom3(db: Db) {
  for (const course of db.courses) {
    for (const content of [course.draft, ...course.versions.map((version) => version.content)]) {
      if (content) Object.assign(content, { coverTemplate: null, certificateTemplate: "marker" });
    }
  }
  for (const certificate of db.certificates) certificate.template = "marker";
  Object.assign(db, { cohorts: [], sessions: [], queries: [] });
  addTeamwork(db, new Date());
  db.schema = 4;
  saveDb(db);
}

/** Schema 5 had two more courses, for a feature that was withdrawn. Everything else stays. */
function downgradeFrom5(db: Db) {
  const isKept = ({ courseId }: { courseId: string }) => !courseId.startsWith("crs_sahyadri_optional_");
  const removed = new Set(db.assignments.filter((row) => !isKept(row)).map(({ id }) => id));
  const hasAssignment = ({ assignmentId }: { assignmentId: string | null }) => assignmentId === null || !removed.has(assignmentId);

  db.courses = db.courses.filter(({ id }) => isKept({ courseId: id }));
  db.reviews = db.reviews.filter(isKept);
  db.assignments = db.assignments.filter(isKept);
  db.responses = db.responses.filter(isKept);
  db.queries = db.queries.filter(hasAssignment);
  db.cohorts = db.cohorts.filter(isKept);
  db.sessions = db.sessions.filter(({ cohortId }) => db.cohorts.some(({ id }) => id === cohortId));
  db.attempts = db.attempts.filter(hasAssignment);
  db.certificates = db.certificates.filter(hasAssignment);
  db.schema = 4;
  saveDb(db);
}

/** Adds the alert threshold, the hierarchy, the history, certificate templates, and queries that aren't about a course. */
function upgradeFrom4(db: Db) {
  for (const org of db.organizations) org.alertPercent ??= null;
  for (const query of db.queries) query.topic ??= null;
  addHierarchy(db, new Date());
  addHistory(db);
  db.certificateTemplates ??= [];
  for (const certificate of db.certificates) certificate.style ??= null;
  for (const course of db.courses) {
    for (const content of [course.draft, ...course.versions.map((version) => version.content)]) {
      if (content) content.certificateTemplateId ??= null;
    }
  }
  db.schema = 7;
  saveDb(db);
}

/** Adds what people need to sign up and to reset a password. */
function upgradeFrom7(db: Db) {
  for (const org of db.organizations) {
    org.joinCode ??= ORGANIZATIONS.find(({ id }) => id === org.id)?.joinCode ?? newJoinCode();
  }
  db.joinRequests ??= [];
  db.passwordResets ??= [];
  db.schema = SEED_SCHEMA;
  saveDb(db);
}

export function loadDb(): Db {
  const raw = storage()?.getItem(KEY) ?? memory;

  if (raw) {
    const db = JSON.parse(raw) as Db;
    if (db.schema === 2) upgradeFrom2(db);
    if (db.schema === 3) upgradeFrom3(db);
    if (db.schema === 5) downgradeFrom5(db);
    // Schema 6 lacks only the days on which people were active, which this adds too.
    if (db.schema === 4 || db.schema === 6) upgradeFrom4(db);
    if (db.schema === 7) upgradeFrom7(db);
    if (db.schema === SEED_SCHEMA) return db;
  }

  const seed = createSeed(new Date());
  saveDb(seed);

  return seed;
}

export function saveDb(db: Db): void {
  const raw = JSON.stringify(db);
  const target = storage();

  if (target) target.setItem(KEY, raw);
  else memory = raw;
}

export function resetDb(): Db {
  const seed = createSeed(new Date());
  saveDb(seed);

  return seed;
}

export function newId(prefix: string): string {
  const bytes = crypto.getRandomValues(new Uint8Array(8));

  return `${prefix}_${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

export function dropJoinRequests(db: Db, email: string): void {
  db.joinRequests = db.joinRequests.filter((row) => row.email.toLowerCase() !== email.toLowerCase());
}

/** Leaves out characters that look alike, such as 0 and O. */
export function newJoinCode(): string {
  const characters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from(crypto.getRandomValues(new Uint8Array(8)), (byte) => characters[byte % characters.length]).join("");

  return `${code.slice(0, 4)}-${code.slice(4)}`;
}

export function markPassword(value: string): string {
  let hash = 0x811c9dc5;
  for (const char of value) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  }

  return hash.toString(16);
}
