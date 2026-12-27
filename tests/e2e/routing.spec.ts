import { expect, test } from "@playwright/test";

import { signIn } from "./helpers";

test("the root sends signed-out visitors to sign in", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/sign-in/);
  await expect(page.getByRole("heading", { level: 1, name: "Sign in" })).toBeVisible();
});

test("signing in returns people to the page they asked for", async ({ page }) => {
  await page.goto("/admin/settings");

  await expect(page).toHaveURL(/sign-in\?next=%2Fadmin%2Fsettings/);
});

test("the manager's team pages lead to the report", async ({ page }) => {
  await signIn(page, "manager");
  await page.goto("/team");

  await expect(page).toHaveURL(/reports\?view=learners/);
  await expect(page.getByRole("tab", { name: "By learner" })).toHaveAttribute("aria-selected", "true");
});
