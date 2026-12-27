import { createSeed, SEED_SCHEMA } from "./seed";
import { addShowcase } from "./seed/showcase";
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
  saveDb(db);
}

export function loadDb(): Db {
  const raw = storage()?.getItem(KEY) ?? memory;

  if (raw) {
    const db = JSON.parse(raw) as Db;
    if (db.schema === 2) upgradeFrom2(db);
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

export function markPassword(value: string): string {
  let hash = 0x811c9dc5;
  for (const char of value) {
    hash = Math.imul(hash ^ (char.codePointAt(0) ?? 0), 0x01000193) >>> 0;
  }

  return hash.toString(16);
}
