import { beforeEach, expect, it } from "vitest";

import type { AuditEvent } from "@/lib/validations/activity";
import type { Paginated } from "@/lib/validations/common";
import type { OrganizationDetail } from "@/lib/validations/organization";
import type { Dashboard } from "@/lib/validations/reporting";

import { call, signInAs } from "../fixtures/mock-api";

const own = async () => (await call<OrganizationDetail>("GET", "/organization")).data;
const setAlert = (alertPercent: number | null) => call<OrganizationDetail>("PUT", "/organization/alert", { alertPercent });
const setPlatform = async (warnAtPercent: number) => {
  await signInAs("platform_admin");
  await call("PUT", "/platform/settings", { defaultCostCap: 100, defaultTokenCap: 2_000_000, warnAtPercent });
};

beforeEach(() => localStorage.clear());

it("uses the platform's alert threshold until the organization sets its own", async () => {
  await setPlatform(70);
  await signInAs("tenant_admin");
  expect(await own()).toMatchObject({ alertPercent: null, usage: { warnAtPercent: 70 } });

  expect((await setAlert(55)).data).toMatchObject({ alertPercent: 55, usage: { warnAtPercent: 55 } });
  await setPlatform(90);
  await signInAs("tenant_admin");
  expect((await own()).usage.warnAtPercent).toBe(55);

  expect((await setAlert(null)).data).toMatchObject({ alertPercent: null, usage: { warnAtPercent: 90 } });
  const { data: log } = await call<Paginated<AuditEvent>>("GET", "/audit?action=settings&pageSize=5");
  expect(log.results.length).toBeGreaterThanOrEqual(2);
});

it("refuses thresholds outside 50 to 95, and other roles", async () => {
  await signInAs("tenant_admin");
  expect((await setAlert(49)).status).toBe(422);
  expect((await setAlert(96)).status).toBe(422);
  expect((await setAlert(60.5)).status).toBe(422);
  await signInAs("manager");
  expect((await setAlert(60)).status).toBe(403);
});

it("alerts the tenant admin on the dashboard once usage passes the threshold", async () => {
  await signInAs("tenant_admin");
  const { usage } = await own();
  const used = Math.round((usage.cost / usage.costCap) * 100);
  const alerts = async () => (await call<Dashboard>("GET", "/dashboard")).data.pending.some(({ id }) => id === "ai-limit");

  await setAlert(95);
  expect(await alerts()).toBe(used >= 95);
  await setAlert(50);
  expect(await alerts()).toBe(used >= 50);
});
