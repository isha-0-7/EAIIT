import { expect, test, type Page } from "@playwright/test";

import { DEMO_CODE, DEMO_JOIN_CODE } from "@/lib/constants/demo";

import { choose, signIn } from "./helpers";

const PASSWORD = "A-long-pass-2027";

async function fillPerson(page: Page, name: string, email: string) {
  await page.getByRole("textbox", { name: "Full name" }).fill(name);
  await page.getByRole("textbox", { name: "Work email" }).fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(PASSWORD);
  await page.getByRole("textbox", { name: "Confirm password" }).fill(PASSWORD);
}

async function verify(page: Page) {
  await page.getByLabel("Verification code").fill(DEMO_CODE);
  await page.getByRole("button", { name: "Verify and continue" }).click();
}

async function signInWith(page: Page, email: string, password: string) {
  await page.goto("/sign-in");
  await page.getByRole("textbox", { name: "Work email" }).fill(email);
  await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
}

test("someone signs up a new organization and becomes its admin", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Create an account" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Create an account" })).toBeVisible();
  await page.getByRole("button", { name: "Create organization" }).click();
  await expect(page.getByText("Choose an industry")).toBeVisible();

  await page.getByRole("textbox", { name: "Organization name" }).fill("Newco Learning");
  await choose(page, "Industry", "Technology");
  await fillPerson(page, "Asha Pillai", "asha@newco.example");
  await page.getByRole("button", { name: "Create organization" }).click();
  await verify(page);
  await expect(page).toHaveURL(/admin\/overview/);
});

test("an author asks to join, and signs in once an admin approves", async ({ page }) => {
  await page.goto("/sign-up");
  await page.getByRole("tab", { name: "Join a team" }).click();
  await page.getByRole("textbox", { name: "Join code" }).fill(DEMO_JOIN_CODE.toLowerCase());
  await choose(page, "Role", "Author");
  await fillPerson(page, "Ravi Menon", "ravi@sahyadri.example");
  await page.getByRole("button", { name: "Ask to join" }).click();
  await expect(page.getByText("Your request is sent")).toBeVisible();

  await signInWith(page, "ravi@sahyadri.example", PASSWORD);
  await expect(page.getByText(/still waiting for an administrator/)).toBeVisible();

  await signIn(page, "tenant_admin");
  await page.goto("/admin/people");
  await page.getByRole("button", { name: "Approve Ravi Menon" }).click();
  await choose(page, "Reviewer", "Dev Kulkarni");
  await page.getByRole("dialog").getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Ravi Menon can now sign in")).toBeVisible();

  await signInWith(page, "ravi@sahyadri.example", PASSWORD);
  await verify(page);
  await expect(page).toHaveURL(/courses/);
});

test("someone who forgot their password chooses a new one", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("link", { name: "Forgot your password?" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Forgot your password?" })).toBeVisible();
  await page.getByRole("textbox", { name: "Work email" }).fill("arjun.iyer@sahyadri.example");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText("Check your email")).toBeVisible();
  await page.getByRole("link", { name: "Open the reset link" }).click();

  await page.getByRole("textbox", { name: "New password" }).fill(PASSWORD);
  await page.getByRole("textbox", { name: "Confirm password" }).fill(PASSWORD);
  await page.getByRole("button", { name: "Save new password" }).click();
  await expect(page.getByText("Your password is changed")).toBeVisible();

  await signInWith(page, "arjun.iyer@sahyadri.example", PASSWORD);
  await verify(page);
  await expect(page).toHaveURL(/home/);
});
