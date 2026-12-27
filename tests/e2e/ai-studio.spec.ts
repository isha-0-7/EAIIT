import { expect, test } from "@playwright/test";

import { signIn, switchRole } from "./helpers";

/** UAT-04: an outage loses nothing, and a retry creates one draft only. */
test("AI Studio recovers from an outage and always creates a draft", async ({ page }) => {
  test.setTimeout(90_000);
  await signIn(page, "author");
  await page.getByRole("button", { name: "Demo tools" }).click();
  await page.getByRole("switch", { name: "Simulate an AI outage" }).click();
  await expect(page.getByRole("switch")).toBeChecked();
  await page.keyboard.press("Escape");

  await page.goto("/ai-studio");
  await page.locator('input[type="file"]').setInputFiles({
    name: "visitor-policy.txt",
    mimeType: "text/plain",
    buffer: Buffer.from("Every visitor signs in at reception.\n\nHosts meet visitors in the lobby and stay with them.\n\nVisitors return their badge before they leave."),
  });
  await expect(page.getByLabel("Course title")).toHaveValue("Visitor policy");
  await page.getByLabel("Who it's for").fill("Reception staff");
  await page.getByRole("button", { name: "Generate draft" }).click();
  await expect(page.getByText("Confirm that the document is approved")).toBeVisible();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Generate draft" }).click();
  await expect(page.getByText("The draft wasn't generated")).toBeVisible({ timeout: 15_000 });

  await page.getByRole("button", { name: "Demo tools" }).click();
  await page.getByRole("switch", { name: "Simulate an AI outage" }).click();
  await expect(page.getByRole("switch")).not.toBeChecked();
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByText("Check this before you submit it")).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText("Draft", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Submit for review" }).click();
  await expect(page.getByText("In review", { exact: true })).toBeVisible();

  await switchRole(page, "reviewer");
  await expect(page.getByRole("link", { name: /Visitor policy/ })).toHaveCount(1);
  await page.getByRole("link", { name: /Visitor policy/ }).click();
  await expect(page.getByText("AI wrote the first draft of this course")).toBeVisible();
});
