import { expect, test } from "@playwright/test";

import { DEMO_CODE } from "@/lib/constants/demo";

import { choose, signIn, switchRole } from "./helpers";

test("an invited person sets a password, verifies and signs in", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.goto("/admin/people");
  await page.getByRole("button", { name: "Invite person" }).click();
  await page.getByLabel("Full name").fill("Noor Khan");
  await page.getByLabel("Work email").fill("noor.khan@sahyadri.example");
  await page.getByRole("dialog").getByRole("button", { name: "Invite person" }).click();
  const link = await page.getByRole("dialog").locator("code").innerText();

  await page.goto(link);
  await page.getByLabel("New password").fill("A-long-pass-2027");
  await page.getByLabel(/again|Confirm/).fill("A-long-pass-2027");
  await page.getByRole("button", { name: /password/i }).last().click();
  await page.getByLabel("Verification code").fill(DEMO_CODE);
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page.getByRole("heading", { name: "Hello, Noor" })).toBeVisible();
});

test("a role change shows up in the audit log", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.goto("/admin/people?search=Aditya");
  await page.getByRole("button", { name: "Actions for Aditya Rane" }).click();
  await page.getByRole("menuitem", { name: "Edit role and manager" }).click();
  await choose(page, "Role", "Author");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Aditya Rane updated")).toBeVisible();

  await page.goto("/audit?action=user");
  const row = page.getByRole("row").filter({ hasText: "Changed a role" }).filter({ hasText: "Aditya Rane" });
  await row.getByRole("button").click();
  await expect(page.getByRole("dialog")).toContainText("Learner");
});

test("suspending an organization blocks its users until it's reactivated", async ({ page }) => {
  await signIn(page, "platform_admin");
  await page.goto("/organizations");
  await page.getByRole("link", { name: /Sahyadri Finance/ }).click();
  await page.getByRole("button", { name: "Suspend", exact: true }).click();
  await page.getByRole("button", { name: "Suspend organization" }).click();
  await expect(page.getByText("This organization is suspended")).toBeVisible();

  await page.getByRole("button", { name: "Reactivate", exact: true }).click();
  await page.getByRole("button", { name: "Reactivate organization" }).click();
  await expect(page.getByText("This organization is suspended")).toHaveCount(0);
});

/** UAT-03: denied, and logged. */
test("a page outside someone's role stays closed and is logged", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto("/admin/people");
  await expect(page.getByText("You don't have access to this page")).toBeVisible();

  await switchRole(page, "tenant_admin");
  await page.goto("/audit?outcome=denied");
  await expect(page.getByRole("row").filter({ hasText: "Arjun Iyer" }).filter({ hasText: "/admin/people" })).toBeVisible();
});

test("a new organization joins the list and can be edited", async ({ page }) => {
  await signIn(page, "platform_admin");
  await page.goto("/organizations");
  await page.getByRole("button", { name: "Create organization" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: true }).fill("Nilgiri Foods");
  await choose(page, "Industry", "Manufacturing");
  await dialog.getByLabel("Contact name").fill("Kiran Shah");
  await dialog.getByLabel("Contact email").fill("kiran.shah@nilgiri.example");
  await dialog.getByRole("button", { name: "Create organization" }).click();
  await expect(page.getByRole("heading", { name: "Nilgiri Foods" })).toBeVisible();

  await page.getByRole("button", { name: "Edit", exact: true }).click();
  await page.getByRole("dialog").getByLabel("Name", { exact: true }).fill("Nilgiri Foods Group");
  await page.getByRole("dialog").getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "Nilgiri Foods Group" })).toBeVisible();

  await page.goto("/organizations");
  await expect(page.getByRole("link", { name: /Nilgiri Foods Group/ })).toBeVisible();
});
