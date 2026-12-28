import { expect, test } from "@playwright/test";

import { choose, signIn, switchRole } from "./helpers";

const TITLE = "Handling cash safely";

/** UAT-01 and UAT-02: one course, from an empty page to a certificate. */
test("a course goes from draft to a verified certificate", async ({ page }) => {
  test.setTimeout(120_000);
  await signIn(page, "author");

  await test.step("the author writes a course", async () => {
    await page.getByRole("button", { name: "Create course" }).click();
    await page.getByLabel("Title").fill(TITLE);
    await page.getByLabel("Description").fill("Count, store and move cash without losses.");
    await choose(page, "Category", "Operations");
    await page.getByRole("dialog").getByRole("button", { name: "Create course" }).click();
    await expect(page.getByRole("heading", { level: 1, name: TITLE })).toBeVisible();

    const editor = page.getByRole("textbox", { name: /Content of/ });
    await editor.click();
    await page.keyboard.type("/head");
    await page.getByRole("option", { name: /^Heading/ }).click();
    await page.keyboard.type("Count twice");
    await page.keyboard.press("Enter");
    await page.keyboard.type("Two people count every deposit.");
    await expect(page.getByRole("status").filter({ hasText: "Saved" })).toBeVisible();

    await page.reload();
    await expect(editor.getByRole("heading", { name: "Count twice" })).toBeVisible();
  });

  await test.step("an unfinished course can't be submitted", async () => {
    await page.getByRole("button", { name: "Submit for review" }).click();
    await expect(page.getByText("Add at least one quiz question")).toBeVisible();
    await page.getByRole("button", { name: "Keep editing" }).click();
  });

  await test.step("the author adds a quiz and submits", async () => {
    await page.getByRole("tab", { name: "Quiz" }).click();
    await page.getByRole("button", { name: "Add question" }).click();
    await page.getByLabel("Question text").fill("How many people count a deposit?");
    await page.getByRole("textbox", { name: "Answer 1" }).fill("Two");
    await page.getByRole("textbox", { name: "Answer 2" }).fill("One");
    await page.getByRole("button", { name: "Remove answer 4" }).click();
    await page.getByRole("button", { name: "Remove answer 3" }).click();
    await page.getByRole("button", { name: "Submit for review" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Submit for review" }).click();
    await expect(page.getByText("Waiting for a reviewer")).toBeVisible();
  });

  await test.step("the reviewer sends it back", async () => {
    await switchRole(page, "reviewer");
    await page.getByRole("link", { name: new RegExp(TITLE) }).click();
    await page.getByRole("button", { name: "Send back" }).click();
    await expect(page.getByText("Tell the author what to change")).toBeVisible();
    await page.getByLabel("Comment").fill("Say who signs the slip.");
    await page.getByRole("button", { name: "Send back" }).click();
    await expect(page.getByText("This review is closed")).toBeVisible();
  });

  await test.step("the author fixes it and submits again", async () => {
    await switchRole(page, "author");
    await page.getByRole("link", { name: TITLE }).click();
    await expect(page.getByText("Say who signs the slip.").first()).toBeVisible();
    await page.getByRole("link", { name: "Edit" }).click();
    await page.getByRole("textbox", { name: /Content of/ }).click();
    await page.keyboard.press("Control+End");
    await page.keyboard.type(" Both sign the slip.");
    await page.getByRole("button", { name: "Submit for review" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Submit for review" }).click();
    await expect(page.getByText("Waiting for a reviewer")).toBeVisible();
  });

  await test.step("the reviewer approves and publishes it", async () => {
    await switchRole(page, "reviewer");
    await page.getByRole("link", { name: new RegExp(TITLE) }).click();
    await expect(page.getByText("Both sign the slip.")).toBeVisible();
    // The sidebar counts the courses that wait for a review.
    const queue = page.getByRole("complementary").first().getByRole("link", { name: /to review/ });
    const waiting = Number((await queue.innerText()).match(/\d+/)?.[0]);
    await page.getByRole("button", { name: "Approve", exact: true }).click();
    await expect(page.getByRole("complementary").first().getByRole("link", { name: `${waiting} to review` })).toBeHidden();
    await page.getByRole("link", { name: "Open the course" }).click();
    await page.getByRole("button", { name: "Publish" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Publish" }).click();
    await expect(page.getByText("Published", { exact: true }).first()).toBeVisible();
  });

  await test.step("the admin assigns it", async () => {
    await switchRole(page, "tenant_admin");
    await page.getByRole("link", { name: "Assign a course" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("combobox", { name: "Course" }).click();
    await page.getByRole("option", { name: TITLE }).click();
    await dialog.getByRole("searchbox").fill("Arjun");
    await dialog.getByText("Arjun Iyer").click();
    await dialog.getByRole("button", { name: "Assign course" }).click();
    await expect(page.getByText("Assigned to 1 learner")).toBeVisible();
  });

  await test.step("the learner completes the lesson", async () => {
    await switchRole(page, "learner");
    await page.goto("/my-learning");
    await page.getByRole("link", { name: TITLE }).click();
    await page.getByRole("button", { name: "Start the course" }).click();
    await page.getByRole("button", { name: "Complete", exact: true }).click();
    await page.getByRole("link", { name: "Go to the quiz" }).click();
  });

  const answer = async (option: string) => {
    await page.getByRole("radio", { name: option }).check();
    await page.getByRole("button", { name: "Submit answers" }).click();
    await page.getByRole("alertdialog").getByRole("button", { name: "Submit answers" }).click();
  };

  await test.step("a failed attempt gives no certificate", async () => {
    await page.getByRole("button", { name: "Start the quiz" }).click();
    await answer("One");
    await expect(page.getByRole("heading", { name: "Not passed yet" })).toBeVisible();
    await expect(page.getByRole("link", { name: "View certificate" })).toHaveCount(0);
  });

  await test.step("a pass gives a certificate that anyone can check", async () => {
    await page.getByRole("button", { name: "Try again" }).click();
    await answer("Two");
    await expect(page.getByRole("heading", { name: "You passed" })).toBeVisible();
    await page.getByRole("link", { name: "View certificate" }).click();

    const document = page.getByRole("article", { name: `Certificate for ${TITLE}` });
    const code = /EAIIT-[\w-]+/.exec(await document.innerText())?.[0] ?? "";
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download PDF" }).click();
    expect((await download).suggestedFilename()).toBe(`${code}.pdf`);

    await page.goto("/certificates?verify");
    await page.getByLabel("Certificate ID").fill(code);
    await page.getByRole("button", { name: "Check certificate" }).click();
    await expect(page.getByText("This certificate is genuine")).toBeVisible();
    await expect(page.getByText("Arjun Iyer")).toBeVisible();
  });
});

test("a reviewer approves a course and assigns it straight away", async ({ page }) => {
  await signIn(page, "reviewer");
  await page.getByRole("main").locator('a[href^="/review?course="]').first().click();
  await page.getByRole("button", { name: "Approve", exact: true }).click();
  const title = await page.getByRole("heading", { level: 1 }).innerText();

  await page.getByRole("button", { name: "Assign to learners" }).click();
  const drawer = page.getByRole("dialog", { name: `Assign ${title}` });
  await expect(drawer.getByText("will be published first")).toBeVisible();
  await drawer.getByRole("searchbox").fill("Arjun");
  await drawer.getByText("Arjun Iyer").click();
  await drawer.getByRole("button", { name: "Publish and assign" }).click();
  await expect(page.getByText("Assigned to 1 learner")).toBeVisible();
  await expect(drawer).toBeHidden();

  await switchRole(page, "learner");
  await page.goto("/my-learning");
  await expect(page.getByRole("link", { name: title })).toBeVisible();
});

test("the player resumes at the lesson where the learner stopped", async ({ page }) => {
  await signIn(page, "learner");
  await page.goto("/my-learning");
  await page.getByRole("link", { name: "Preventing harassment at work" }).click();
  await page.getByRole("button", { name: "Start the course" }).click();
  const heading = page.getByRole("article").getByRole("heading", { level: 2 });
  const first = await heading.innerText();
  await page.getByRole("button", { name: "Complete and continue" }).click();
  await expect(page.getByRole("img", { name: "1 of 4 activities complete" })).toBeVisible();
  // The count updates just before the next lesson opens.
  await expect(heading).not.toHaveText(first);
  const title = await heading.innerText();

  await page.goto("/home");
  await page.getByRole("region", { name: "Up next" }).getByRole("link").click();
  await expect(page.getByRole("article").getByRole("heading", { level: 2, name: title })).toBeVisible();
});

/** BR-07: learners keep the published version while authors edit the next one. */
test("editing a published course starts a new version", async ({ page }) => {
  await signIn(page, "author");
  await page.goto("/courses?course=crs_sahyadri_1");
  await page.getByRole("button", { name: "Create new version" }).click();
  await expect(page).toHaveURL(/\/editor\?/);
  await expect(page.getByRole("navigation", { name: "breadcrumb" }).getByText("Version 3")).toBeVisible();
  await page.getByLabel("Activity title").fill("A rewritten first lesson");
  await expect(page.getByText("Saved", { exact: true })).toBeVisible();

  await switchRole(page, "learner");
  await page.goto("/player?assignment=asg_crs_sahyadri_1_usr_learner_1&lesson=overview");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText("What money laundering is").first()).toBeVisible();
  await expect(page.getByText("A rewritten first lesson")).toHaveCount(0);
});
