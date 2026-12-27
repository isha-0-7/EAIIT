import { expect, test } from "@playwright/test";

import { signIn, switchRole } from "./helpers";

const COURSE = "crs_sahyadri_activities";
const player = (key: string) => `/player?assignment=asg_${COURSE}_usr_learner_1&lesson=${COURSE}-${key}`;

test("an author adds and sets up activities", async ({ page }) => {
  await signIn(page, "author");
  await page.goto("/courses?course=crs_sahyadri_1");
  await page.getByRole("button", { name: "Create new version" }).click();
  await expect(page).toHaveURL(/\/editor\?/);

  const add = async (search: string, name: RegExp) => {
    await page.getByRole("button", { name: /^Add an activity to/ }).first().click();
    const drawer = page.getByRole("dialog", { name: "Add an activity" });
    await drawer.getByRole("searchbox").fill(search);
    await drawer.getByRole("button", { name }).click();
    await expect(drawer).toBeHidden();
  };

  await add("vote", /^Choice/);
  await page.getByLabel("Activity title").fill("Pick a date");
  await page.getByLabel("Question", { exact: true }).fill("Which day suits you?");
  await page.getByLabel("Option 1", { exact: true }).fill("Monday");
  await page.getByLabel("Option 2", { exact: true }).fill("Friday");

  await add("branch", /^Branching lesson/);
  await page.getByRole("textbox", { name: "Text of page 1" }).click();
  await page.keyboard.type("Someone asks for your password.");
  await page.getByRole("button", { name: "Add choice" }).click();
  await page.getByLabel("Choice 1", { exact: true }).fill("Refuse");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();

  await page.reload();
  await page.getByRole("button", { name: "Pick a date", exact: true }).click();
  await expect(page.getByLabel("Option 2", { exact: true })).toHaveValue("Friday");
  await expect(page.getByText("Not finished")).toHaveCount(0);
});

test("a learner takes part in activities", async ({ page }) => {
  await signIn(page, "learner");

  await page.goto(player("choice"));
  await page.getByRole("radio", { name: "Saying no" }).check();
  await page.getByRole("button", { name: "Save my choice" }).click();
  await expect(page.getByRole("list", { name: "Results" })).toBeVisible();

  await page.goto(player("book"));
  await expect(page.getByRole("button", { name: "Complete and continue" })).toBeDisabled();
  await page.getByRole("button", { name: /Act$/ }).first().click();
  await expect(page.getByRole("button", { name: "Complete and continue" })).toBeEnabled();

  await page.goto(player("lesson"));
  await page.getByRole("button", { name: /Say sorry/ }).click();
  await page.getByRole("button", { name: /Offer to reserve/ }).click();
  await expect(page.getByRole("button", { name: "Next", exact: true })).toBeVisible();

  await page.goto(player("quiz"));
  await page.getByRole("radio", { name: "Listen until they finish" }).check();
  await page.getByRole("radio", { name: "Who will, and by when" }).check();
  await page.getByRole("button", { name: "Check my answers" }).click();
  await expect(page.getByText("100%").first()).toBeVisible();
});

test("the course team grades work that a learner hands in", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto(player("assignment"));
  await page.getByRole("textbox", { name: "Your answer" }).fill("I'm sorry. You'll have the refund by Friday.");
  await page.getByRole("button", { name: "Hand in" }).click();
  await expect(page.getByText(/Waiting for a grade/i).first()).toBeVisible();

  await page.goto("/home");
  await switchRole(page, "author");
  await page.goto(`/courses?course=${COURSE}&tab=responses`);
  await page.getByRole("button", { name: /Write a reply.*2 to grade/ }).click();
  const work = page.getByRole("dialog").getByRole("listitem").filter({ hasText: "Arjun Iyer" });
  await work.getByLabel("Points out of 10").fill("9");
  await work.getByRole("button", { name: "Save grade" }).click();
  await expect(work.getByRole("button", { name: "Change grade" })).toBeVisible();

  await page.goto("/courses");
  await switchRole(page, "learner");
  await page.goto(player("assignment"));
  await expect(page.getByText(/9 (of|out of) 10/).first()).toBeVisible();
});

test("feedback is saved, and the team sees it without a name", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto(player("feedback"));
  await page.getByText("5", { exact: true }).click();
  await page.getByRole("radio", { name: "The forum" }).check();
  await page.getByRole("button", { name: "Send feedback" }).click();
  await expect(page.getByRole("button", { name: "Send feedback" })).toHaveCount(0);

  await page.goto("/home");
  await switchRole(page, "author");
  await page.goto(`/courses?course=${COURSE}&tab=responses`);
  await page.getByRole("button", { name: /How was this course/ }).click();
  await expect(page.getByRole("dialog").getByText("5.0 out of 5, from 1 answer")).toBeVisible();
});
