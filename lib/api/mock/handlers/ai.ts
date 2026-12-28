import { z } from "zod";

import { formatMoney } from "@/lib/utils/format";
import { AI_STAGES, aiOptionsSchema, type AiJob } from "@/lib/validations/ai";

import { getDefaultCertificate } from "../certificate-defaults";
import { generateCourse } from "../generate-course";
import { audit, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { JobRow } from "../types";
import { newCourse } from "./courses";
import { getUsage } from "./organizations";

const GENERATE = ["ai:generate"] as const;
const STAGE_MS = process.env.NODE_ENV === "test" ? 0 : 2200;
const COST_PER_TOKEN = 0.000065;

function toJob(row: JobRow): AiJob {
  const { orgId: _o, createdById: _c, startedAt: _s, willFail: _w, sourceText: _t, idempotencyKey: _i, ...job } = row;

  return job;
}

/** Moves a running job forward by the time that has passed since it started. */
function advance(context: Context, job: JobRow) {
  if (job.status !== "running") return;
  const { db, now } = context;
  const elapsed = now.getTime() - Date.parse(job.startedAt);
  const total = STAGE_MS * AI_STAGES.length;

  if (job.willFail && elapsed >= STAGE_MS) {
    job.status = "failed";
    job.error = "The AI provider didn't respond. Your document is safe, so you can try again.";
    audit(context, "ai.failed", job.documentName, "The AI provider didn't respond", { outcome: "failed" });
    return;
  }
  if (elapsed < total) {
    job.stage = AI_STAGES[Math.floor(elapsed / STAGE_MS)] ?? "quiz";
    job.progress = Math.round((elapsed / total) * 100);
    return;
  }

  const content = { ...generateCourse(job.options, job.sourceText, job.id), ...getDefaultCertificate(db, job.orgId) };
  const lessons = job.options.moduleCount * job.options.lessonsPerModule;
  const course = newCourse(context, { orgId: job.orgId, authorId: job.createdById }, "ai", content);
  db.courses.push(course);

  job.status = "succeeded";
  job.stage = "quiz";
  job.progress = 100;
  job.courseId = course.id;
  job.tokens = 14_000 + lessons * 5200 + job.options.questionCount * 1100;
  job.cost = Math.round(job.tokens * COST_PER_TOKEN * 100) / 100;
  db.usage.push({ orgId: job.orgId, at: now.toISOString(), tokens: job.tokens, cost: job.cost });
  audit(context, "ai.generated", content.title, `Draft from ${job.documentName}`);
}

function assertWithinCap({ db, now, orgId }: Context) {
  const org = db.organizations.find((row) => row.id === orgId);
  if (!org) return;
  const usage = getUsage(db, org, now);

  if (usage.cost >= org.aiCostCap || usage.tokens >= org.aiTokenCap) {
    throw new HttpError(
      429,
      `Your organization reached this month's AI limit of ${formatMoney(org.aiCostCap)}. You can still write courses by hand.`,
    );
  }
}

route("GET", "/ai/jobs", GENERATE, (context) => {
  const jobs = context.db.jobs.filter((job) => job.orgId === context.orgId);
  jobs.forEach((job) => advance(context, job));

  return jobs.map(toJob).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
});

route("GET", "/ai/jobs/:id", GENERATE, (context) => {
  const job = findOwn(context, context.db.jobs, context.params.id ?? "", "AI result");
  advance(context, job);

  return toJob(job);
});

route("GET", "/ai/usage", GENERATE, ({ db, now, orgId }) => {
  const org = db.organizations.find((row) => row.id === orgId);
  if (!org) throw new HttpError(404, "This organization doesn't exist.");

  return getUsage(db, org, now);
});

route("POST", "/ai/jobs", GENERATE, (context) => {
  const { db, now, orgId, request, user } = context;
  const form = z
    .object({ options: z.string(), idempotencyKey: z.string(), approved: z.literal("true") })
    .parse(request.body);
  const options = aiOptionsSchema.parse(JSON.parse(form.options));

  const repeated = db.jobs.find((job) => job.orgId === orgId && job.idempotencyKey === form.idempotencyKey);
  if (repeated) return toJob(repeated);
  if (!request.file) throw new HttpError(422, "Choose a document to upload.");
  assertWithinCap(context);

  const sourceText = request.fileText?.trim().slice(0, 40_000) || null;
  const job: JobRow = {
    id: newId("job"),
    orgId,
    createdById: user.id,
    createdByName: user.name,
    idempotencyKey: form.idempotencyKey,
    documentName: request.file.name,
    usedDocumentText: sourceText !== null,
    sourceText,
    title: options.title,
    options,
    status: "running",
    stage: "reading",
    progress: 0,
    error: null,
    courseId: null,
    tokens: 0,
    cost: 0,
    createdAt: now.toISOString(),
    startedAt: now.toISOString(),
    willFail: db.aiOutage,
  };
  db.jobs.push(job);

  return toJob(job);
});

route("POST", "/ai/jobs/:id/retry", GENERATE, (context) => {
  const job = findOwn(context, context.db.jobs, context.params.id ?? "", "AI result");
  // Only a failed job restarts, so repeated clicks can't create two courses.
  if (job.status !== "failed") return toJob(job);
  assertWithinCap(context);

  job.status = "running";
  job.stage = "reading";
  job.progress = 0;
  job.error = null;
  job.startedAt = context.now.toISOString();
  job.willFail = context.db.aiOutage;

  return toJob(job);
});
