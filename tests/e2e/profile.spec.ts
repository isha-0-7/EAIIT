import { expect, test } from "@playwright/test";

import { signIn } from "./helpers";

test("a learner opens settings from the sidebar, and adds and removes a picture", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await signIn(page, "learner");
  const sidebar = page.getByRole("complementary").first();
  const settings = sidebar.getByRole("link", { name: "Settings" });
  const account = sidebar.getByRole("button", { name: "Your account" });
  const [above, below] = [await settings.boundingBox(), await account.boundingBox()];
  expect((above?.y ?? 0) + (above?.height ?? 0)).toBeLessThanOrEqual(below?.y ?? 0);

  await settings.click();
  await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
  await expect(page.getByRole("tab")).toHaveText(["Profile", "Appearance"]);
  await expect(page.getByRole("main").getByText("Sara Thomas", { exact: true })).toBeVisible();
  await expect(account.getByText("AI", { exact: true })).toBeVisible();

  const input = page.getByLabel("Profile picture");
  await input.setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByText(/can't be opened/)).toBeVisible();
  await input.setInputFiles({ name: "me.png", mimeType: "image/png", buffer: await page.screenshot() });
  await expect(page.getByText("Picture saved")).toBeVisible();
  await page.reload();
  await expect(account.locator("img")).toBeVisible();
  const size = await account.locator("img").evaluate((image: HTMLImageElement) => [image.naturalWidth, image.naturalHeight]);
  expect(size).toEqual([256, 256]);

  await page.getByRole("button", { name: "Remove" }).click();
  await expect(account.locator("img")).toHaveCount(0);
  await expect(account.getByText("AI", { exact: true })).toBeVisible();
});

test("everyone finds settings on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await signIn(page, "learner");
  await page.getByRole("button", { name: "More" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
  await expect(page.getByRole("button", { name: "Upload picture" })).toBeVisible();
});
