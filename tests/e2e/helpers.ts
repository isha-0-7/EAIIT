import { expect, type Page } from "@playwright/test";

import { ROLE_HOME, ROLE_LABELS, type Role } from "@/lib/auth/role-guards";
import { DEMO_CODE } from "@/lib/constants/demo";

/** Signs in through the real screens: password first, then the code. */
export async function signIn(page: Page, role: Role) {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: ROLE_LABELS[role] }).click();
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Verification code").fill(DEMO_CODE);
  await page.getByRole("button", { name: "Verify and continue" }).click();
  await expect(page).toHaveURL(new RegExp(ROLE_HOME[role]));
}

/** Continues as someone else, with the same data. */
export async function switchRole(page: Page, role: Role) {
  await page.getByRole("button", { name: "Demo tools" }).click();
  await page
    .getByRole("group", { name: "Use EAIIT as" })
    .getByRole("button", { name: ROLE_LABELS[role], exact: true })
    .click();
  await expect(page).toHaveURL(new RegExp(ROLE_HOME[role]));
  await expect(page.getByRole("button", { name: "Demo tools" })).toBeVisible();
}

export async function choose(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option }).click();
}
