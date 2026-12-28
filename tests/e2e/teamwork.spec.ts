import { expect, test } from "@playwright/test";

import { addDays, toDay } from "@/lib/utils/format";

import { choose, signIn, switchRole } from "./helpers";

test("a learner's query reaches their manager, and the reply comes back", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto("/my-learning");
  await page.getByRole("link", { name: "Customer service in practice" }).click();
  await page.getByRole("button", { name: "Ask your manager" }).click();
  await expect(page.getByText(/goes to Sara Thomas/)).toBeVisible();
  await page.getByLabel("Subject").fill("Is there a workshop?");
  await page.getByLabel("Your question").fill("I'd like to practice with others.");
  await page.getByRole("button", { name: "Send query" }).click();
  await expect(page.getByText("Query sent")).toBeVisible();

  await switchRole(page, "manager");
  await page.getByRole("link", { name: /^Queries/ }).first().click();
  await page.getByRole("button", { name: "Open “Is there a workshop?”" }).click();
  await page.getByLabel("Your reply").fill("Yes, next week.");
  await page.getByRole("button", { name: "Send reply" }).click();
  await expect(page.getByRole("dialog").getByText("Answered")).toBeVisible();
  await page.keyboard.press("Escape");

  await switchRole(page, "learner");
  await page.goto("/my-queries");
  await page.getByRole("button", { name: "Open “Is there a workshop?”" }).click();
  await expect(page.getByRole("dialog").getByText("Yes, next week.")).toBeVisible();
});

test("a manager plans a cohort session, and the learner sees it", async ({ page }) => {
  await signIn(page, "manager");
  await page.goto("/cohorts");
  await page.getByRole("button", { name: "Create cohort" }).click();
  const drawer = page.getByRole("dialog");
  await drawer.getByLabel("Cohort name").fill("January starters");
  await choose(page, "Course", "Customer service in practice");
  await drawer.getByText("Arjun Iyer").click();
  await drawer.getByRole("button", { name: "Create cohort" }).click();

  await expect(page.getByRole("heading", { level: 1, name: "January starters" })).toBeVisible();
  await page.getByRole("button", { name: "Schedule a session" }).click();
  await drawer.getByLabel("Title").fill("Welcome call");
  await drawer.getByLabel("Date").fill(toDay(addDays(new Date(), 1)));
  await drawer.getByLabel("Meeting link").fill("meet.example.com");
  await drawer.getByRole("button", { name: "Schedule session" }).click();
  await expect(drawer.getByText(/Enter a full link/)).toBeVisible();
  await drawer.getByLabel("Meeting link").fill("https://meet.example.com/welcome");
  await drawer.getByRole("button", { name: "Schedule session" }).click();
  await expect(page.getByText("Welcome call")).toBeVisible();

  await switchRole(page, "learner");
  await expect(page.getByRole("link", { name: "Join Welcome call" })).toHaveAttribute("href", "https://meet.example.com/welcome");
});

test("a manager takes attendance after a session", async ({ page }) => {
  await signIn(page, "manager");
  await page.goto("/cohorts?cohort=coh_aml");
  await page.getByRole("button", { name: /^Attendance for/ }).click();
  await page.getByRole("button", { name: "Mark everyone present" }).click();
  await page.getByRole("button", { name: "Save attendance" }).click();

  await expect(page.getByText(/^(\d+) of \1 came$/)).toBeVisible();
});

test("an author picks a thumbnail and a certificate design", async ({ page }) => {
  await signIn(page, "author");
  await page.goto("/editor?course=crs_sahyadri_7&view=details");
  await page.getByRole("button", { name: "Choose a template" }).click();
  await page.getByRole("dialog").getByText("Launch").click();
  await page.getByRole("button", { name: "Done" }).click();
  await page.getByText("Night sky").click();
  await expect(page.getByText(/^Saved/).first()).toBeVisible();
  await page.reload();

  await expect(page.getByRole("radio", { name: "Night sky" })).toBeChecked();
  await page.getByRole("button", { name: "Choose a template" }).click();
  await expect(page.getByRole("radio", { name: "Launch" })).toBeChecked();
});
