import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { signIn, switchRole } from "./helpers";

test("a tenant admin exports the filtered audit log to Excel and PDF", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.goto("/audit?action=user");
  await expect(page.getByRole("table")).toBeVisible();

  for (const { label, extension, start } of [{ label: "Excel", extension: "xlsx", start: "PK" }, { label: "PDF", extension: "pdf", start: "%PDF" }]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Export" }).click();
    await page.getByRole("menuitem", { name: label }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(new RegExp(`^audit-log-\\d{4}-\\d{2}-\\d{2}\\.${extension}$`));
    expect((await readFile(await file.path())).toString("latin1").startsWith(start)).toBe(true);
  }
});

test("a manager's certificate template can be chosen by authors", async ({ page }) => {
  await signIn(page, "manager");
  await page.goto("/certificate-templates");
  await page.getByRole("button", { name: "New template" }).click();
  const drawer = page.getByRole("dialog");
  await drawer.getByLabel("Template name").fill("Annual compliance");
  await drawer.getByLabel("Heading").fill("Compliance certificate");
  await expect(drawer.getByText("Compliance certificate")).toBeVisible();
  await drawer.getByLabel("Text", { exact: true }).fill("#eeeeee");
  await drawer.getByRole("button", { name: "Create template" }).click();
  await expect(drawer.getByText(/text is hard to read/)).toBeVisible();
  await drawer.getByLabel("Text", { exact: true }).fill("#222222");
  await drawer.getByRole("button", { name: "Create template" }).click();
  const card = page.getByRole("article", { name: "Annual compliance" });
  await card.getByRole("button", { name: "Set as default" }).click();
  await expect(card.getByText("Default", { exact: true })).toBeVisible();

  await switchRole(page, "author");
  await page.goto("/editor?course=crs_sahyadri_7&view=details");
  await page.getByText("Annual compliance").click();
  await expect(page.getByText(/^Saved/).first()).toBeVisible();
  await page.reload();
  await expect(page.getByRole("radio", { name: "Annual compliance" })).toBeChecked();
});

test("the trend chart shows only the line that is selected in its legend", async ({ page }) => {
  await signIn(page, "tenant_admin");
  const pending = page.getByRole("button", { name: "Pending", exact: true });
  await pending.click();
  await expect(pending).toHaveAttribute("aria-pressed", "true");
  const chart = page.getByRole("figure", { name: /^Assignments at the end/ });
  await expect(chart.getByRole("columnheader")).toHaveText(["Period", "Pending"]);
  await pending.click();
  await expect(chart.getByRole("columnheader")).toHaveCount(5);
});

test("the history follows a preset and a range from the calendar", async ({ page }) => {
  await signIn(page, "tenant_admin");
  const history = page.getByRole("region", { name: "History" });
  await history.getByRole("button", { name: "Year to date" }).click();
  await expect(history.getByText(new RegExp(`^1 Jan (to|${new Date().getFullYear()})`))).toBeVisible();

  await history.getByRole("button", { name: "Custom range" }).click();
  const calendar = page.getByRole("dialog", { name: "Custom range" });
  const year = new Date().getFullYear();
  await calendar.getByRole("button", { name: `1 Jan ${year}`, exact: true }).click();
  await calendar.getByRole("button", { name: `1 Jan ${year}`, exact: true }).click();
  await expect(calendar).toBeHidden();
  await expect(history.getByRole("button", { name: "Custom range" })).toHaveAttribute("aria-pressed", "true");
  await expect(history.getByText(`1 Jan ${year}`, { exact: true })).toBeVisible();
});

test("the email log has its own page, for administrators only", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.getByRole("link", { name: "Email log" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Email log" })).toBeVisible();
  await expect(page.getByRole("table", { name: "Email log" })).toBeVisible();
  await switchRole(page, "manager");
  await expect(page.getByRole("link", { name: "Email log" })).toHaveCount(0);
});

test("a reviewer lands on a dashboard and opens a waiting course from it", async ({ page }) => {
  await signIn(page, "reviewer");
  await expect(page.getByText("Approval rate")).toBeVisible();
  await expect(page.getByRole("figure", { name: /^Reviews in each/ })).toBeVisible();
  await page.getByRole("main").locator('a[href^="/review?course="]').first().click();
  await expect(page.getByRole("button", { name: "Approve", exact: true })).toBeVisible();
});

test("a learner asks about something other than a course", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto("/my-queries");
  await page.getByRole("button", { name: /^(Ask|New)/ }).first().click();
  const drawer = page.getByRole("dialog");
  await drawer.getByRole("combobox", { name: "Course" }).click();
  await page.getByRole("option", { name: "Others" }).click();
  await drawer.getByRole("textbox").first().fill("Laptop access");
  await drawer.getByLabel("Subject").fill("I can't sign in on my laptop");
  await drawer.getByLabel("Your question").fill("Who can help me with this?");
  await drawer.getByRole("button", { name: "Send query" }).click();
  await expect(page.getByText("Query sent")).toBeVisible();
});
