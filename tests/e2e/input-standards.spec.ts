import { expect, test } from "@playwright/test";

import { signIn } from "./helpers";

test("a form marks, limits and checks its fields", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.goto("/admin/people");
  await page.getByRole("button", { name: "Invite person" }).click();
  const drawer = page.getByRole("dialog");

  await drawer.getByRole("button", { name: "Invite person" }).click();
  await expect(drawer.getByText("Enter the person's full name")).toBeVisible();
  await expect(drawer.getByText("Enter a valid email address")).toBeVisible();

  const name = drawer.getByLabel("Full name");
  await name.pressSequentially("Noor    Khan");
  await expect(name).toHaveValue("Noor Khan");
  await name.fill("Noor 123");
  await expect(drawer.getByText(/Use only letters/)).toBeVisible();
  await expect(name).toHaveAttribute("maxlength", "80");
  await expect(name).toHaveAttribute("aria-required", "true");
});

test("an unknown address leads back to the home page", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto("/no-such-page");
  await expect(page.getByText("This page doesn't exist")).toBeVisible();
  await page.getByRole("link", { name: "Go to your home page" }).click();
  await expect(page).toHaveURL(/\/home/);
});
