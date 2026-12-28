import { z } from "zod";

import { templateInput, type CustomTemplate } from "@/lib/validations/templates";

import { audit, findOwn, HttpError, route, type Context } from "../router";
import { newId } from "../store";
import type { CertificateTemplateRow, Db } from "../types";

const DESIGN = ["certificates:design"] as const;

function toTemplate(db: Db, { orgId, ...row }: CertificateTemplateRow): CustomTemplate {
  const courseCount = db.courses.filter(
    (course) => course.orgId === orgId && (course.draft ?? course.versions.at(-1)?.content)?.certificateTemplateId === row.id,
  ).length;

  return { ...row, courseCount };
}

const findTemplate = (context: Context) => findOwn(context, context.db.certificateTemplates, context.params.id ?? "", "template");

function parseInput(context: Context, ownId?: string) {
  const input = templateInput.parse(context.request.body);
  const isTaken = context.db.certificateTemplates.some(
    (row) => row.orgId === context.orgId && row.id !== ownId && row.name.toLowerCase() === input.name.toLowerCase(),
  );
  if (isTaken) throw new HttpError(409, "A template with this name already exists.");

  return input;
}

route("GET", "/certificate-templates", [...DESIGN, "courses:read"], ({ db, orgId }) =>
  db.certificateTemplates
    .filter((row) => row.orgId === orgId)
    .map((row) => toTemplate(db, row))
    .sort((a, b) => a.name.localeCompare(b.name)),
);

route("POST", "/certificate-templates", DESIGN, (context) => {
  const { db, now, orgId, user } = context;
  const row: CertificateTemplateRow = {
    ...parseInput(context),
    id: newId("ctp"),
    orgId,
    isDefault: false,
    updatedAt: now.toISOString(),
    updatedByName: user.name,
  };
  db.certificateTemplates.push(row);
  audit(context, "settings.updated", `Certificate template ${row.name}`, "Created");

  return toTemplate(db, row);
});

route("PUT", "/certificate-templates/:id", DESIGN, (context) => {
  const { db, now, user } = context;
  const row = findTemplate(context);
  Object.assign(row, parseInput(context, row.id), { updatedAt: now.toISOString(), updatedByName: user.name });
  audit(context, "settings.updated", `Certificate template ${row.name}`, "Changed");

  return toTemplate(db, row);
});

route("POST", "/certificate-templates/:id/default", DESIGN, (context) => {
  const { db, orgId, request } = context;
  const row = findTemplate(context);
  const { isDefault } = z.object({ isDefault: z.boolean() }).parse(request.body);
  for (const item of db.certificateTemplates) if (item.orgId === orgId) item.isDefault = isDefault && item.id === row.id;
  audit(context, "settings.updated", `Certificate template ${row.name}`, isDefault ? "New courses start with it" : "No longer the default");

  return toTemplate(db, row);
});

route("DELETE", "/certificate-templates/:id", DESIGN, (context) => {
  const row = findTemplate(context);
  context.db.certificateTemplates = context.db.certificateTemplates.filter(({ id }) => id !== row.id);
  audit(context, "settings.updated", `Certificate template ${row.name}`, "Deleted");
});
