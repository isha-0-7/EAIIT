import { beforeEach, expect, it } from "vitest";

import { getDesign } from "@/features/certificates/designs";
import { loadDb, saveDb } from "@/lib/api/mock/store";
import { CERTIFICATE_TEMPLATE_IDS, DESIGN_COLORS } from "@/lib/constants/templates";
import { getContrast } from "@/lib/utils/contrast";
import type { CourseDetail } from "@/lib/validations/course";
import type { EarnedCertificate, LearnerQuiz, PlayerData } from "@/lib/validations/learning";
import { templateInput, type CustomTemplate } from "@/lib/validations/templates";

import { call, signInAs } from "../fixtures/mock-api";

const input = (name = "Our own") => ({
  name,
  base: "simple" as const,
  colors: { main: "#0b3d91", second: "#9ec1ff", paper: "#ffffff", ink: "#111111" },
  heading: "Certificate of achievement",
  statement: "has finished the programme",
});
const create = (body: unknown = input()) => call<CustomTemplate>("POST", "/certificate-templates", body);
const list = async () => (await call<CustomTemplate[]>("GET", "/certificate-templates")).data;

beforeEach(() => localStorage.clear());

it("lets tenant admins and managers design templates, and authors only use them", async () => {
  await signInAs("tenant_admin");
  expect((await create()).status).toBe(200);
  expect((await create()).status).toBe(409);
  await signInAs("manager");
  expect((await create(input("From a manager"))).status).toBe(200);
  await signInAs("author");
  expect(await list()).toHaveLength(2);
  expect((await create(input("Mine"))).status).toBe(403);
  await signInAs("learner");
  expect((await call("GET", "/certificate-templates")).status).toBe(403);
});

it("refuses colors that make the text hard to read", () => {
  expect(templateInput.safeParse({ ...input(), colors: { ...input().colors, ink: "#eeeeee" } }).success).toBe(false);
  expect(templateInput.safeParse({ ...input(), colors: { ...input().colors, main: "#fff7c0" } }).success).toBe(false);
  expect(templateInput.safeParse({ ...input(), colors: { ...input().colors, main: "red" } }).success).toBe(false);
  for (const base of CERTIFICATE_TEMPLATE_IDS) {
    expect(templateInput.safeParse({ ...input(), base, colors: DESIGN_COLORS[base] }).success, base).toBe(true);
  }
});

it("starts from a design without changing it, and recolors all of it", () => {
  for (const base of CERTIFICATE_TEMPLATE_IDS) {
    const style = { heading: "A", statement: "B", colors: DESIGN_COLORS[base] };
    expect(getDesign(base, style), base).toEqual(getDesign(base, null));
    const changed = getDesign(base, { ...style, colors: { main: "#0b3d91", second: "#9ec1ff", paper: "#fffdf5", ink: "#111111" } });
    const original = new Set(getDesign(base, null).shapes.map(({ fill }) => fill));
    expect(changed.shapes.some(({ fill }) => original.has(fill)), base).toBe(false);
    expect(getContrast(changed.muted, changed.paper)).toBeGreaterThanOrEqual(4.5);
  }
});

it("gives new courses the default, of which there is only one", async () => {
  await signInAs("tenant_admin");
  const { data: first } = await create();
  const { data: second } = await create(input("Second"));
  await call("POST", `/certificate-templates/${first.id}/default`, { isDefault: true });
  await call("POST", `/certificate-templates/${second.id}/default`, { isDefault: true });
  expect((await list()).filter(({ isDefault }) => isDefault).map(({ id }) => id)).toEqual([second.id]);

  await signInAs("author");
  const course = () => call<CourseDetail>("POST", "/courses", { title: "New course", description: "", category: "Compliance" });
  expect((await course()).data.content).toMatchObject({ certificateTemplate: "simple", certificateTemplateId: second.id });

  await signInAs("manager");
  await call("POST", `/certificate-templates/${second.id}/default`, { isDefault: false });
  await signInAs("author");
  expect((await course()).data.content).toMatchObject({ certificateTemplate: "marker", certificateTemplateId: null });
});

it("uses the template for new certificates, and never changes issued ones", async () => {
  await signInAs("tenant_admin");
  const { data: template } = await create();
  const db = loadDb();
  const row = db.assignments.find((item) => item.learnerId === "usr_learner_1" && !item.completedAt);
  const content = db.courses.find(({ id }) => id === row?.courseId)?.versions.find(({ number }) => number === row?.versionNumber)?.content;
  if (!row || !content) throw new Error("No open assignment");
  Object.assign(content, { certificateTemplate: "simple", certificateTemplateId: template.id });
  row.completedLessonIds = content.modules.flatMap((module) => module.lessons.map(({ id }) => id));
  saveDb(db);

  await signInAs("learner");
  await call<PlayerData>("GET", `/learning/assignments/${row.id}`);
  const { data: quiz } = await call<LearnerQuiz>("GET", `/learning/assignments/${row.id}/quiz`);
  const answers = Object.fromEntries(quiz.questions.map(({ id }) => [id, content.quiz.questions.find((question) => question.id === id)?.correctOptionId]));
  await call("POST", `/learning/assignments/${row.id}/attempts`, { idempotencyKey: "a", answers });
  const mine = async () => (await call<EarnedCertificate[]>("GET", "/certificates")).data[0];
  const issued = await mine();
  expect(issued).toMatchObject({ template: "simple", style: { heading: "Certificate of achievement", colors: input().colors } });

  await signInAs("manager");
  await call("PUT", `/certificate-templates/${template.id}`, { ...input(), heading: "Changed", base: "night", colors: DESIGN_COLORS.night });
  await call("DELETE", `/certificate-templates/${template.id}`);
  await signInAs("learner");
  expect(await mine()).toEqual(issued);
});

it("keeps templates inside their organization", async () => {
  await signInAs("tenant_admin");
  const { data: template } = await create();
  const db = loadDb();
  db.sessionUserId = "usr_kaveri_admin";
  saveDb(db);
  expect(await list()).toEqual([]);
  expect((await call("PUT", `/certificate-templates/${template.id}`, input())).status).toBe(403);
  expect((await call("DELETE", `/certificate-templates/${template.id}`)).status).toBe(403);
});
