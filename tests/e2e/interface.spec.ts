import { expect, test } from "@playwright/test";

import type { Role } from "@/lib/auth/role-guards";

import { signIn } from "./helpers";

for (const theme of ["Rose Quartz", "Graphite"]) {
  test(`the ${theme} theme stays after a reload`, async ({ page }) => {
    await signIn(page, "tenant_admin");
    await page.goto("/admin/settings?tab=appearance");
    await page.getByRole("radio", { name: theme }).check({ force: true });
    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("data-theme", theme.toLowerCase().replace(" ", "-"));
  });
}

test("everyone can switch between light, dark and the device's setting", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await signIn(page, "learner");
  const html = page.locator("html");
  const light = await html.getAttribute("data-theme");
  const choose = async (mode: string) => {
    await page.getByRole("button", { name: "Change theme" }).click();
    await page.getByRole("menuitemradio", { name: mode }).click();
  };

  await choose("Dark");
  await expect(html).not.toHaveAttribute("data-theme", light ?? "");
  const dark = await html.getAttribute("data-theme");
  await choose("System");
  await expect(html).toHaveAttribute("data-theme", light ?? "");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(html).toHaveAttribute("data-theme", dark ?? "");
  await page.reload();
  await expect(html).toHaveAttribute("data-theme", dark ?? "");
});

const PAGES: [Role, string[]][] = [
  ["platform_admin", ["/admin/overview", "/organizations", "/organizations?org=org_sahyadri", "/audit", "/email-log", "/settings", "/settings?tab=limits", "/settings?tab=appearance"]],
  ["tenant_admin", ["/admin/overview", "/admin/overview?range=30d", "/email-log", "/admin/people", "/admin/enrollments", "/admin/analytics", "/admin/settings", "/admin/settings?tab=limits", "/admin/settings?tab=appearance", "/certificate-templates"]],
  ["author", ["/courses", "/courses?course=crs_sahyadri_1", "/ai-studio", "/settings", "/settings?tab=appearance"]],
  ["reviewer", ["/review-dashboard", "/review", "/settings"]],
  ["manager", ["/reports", "/reports?team=authors", "/reports?team=reviewers", "/certificate-templates", "/cohorts", "/cohorts?cohort=coh_aml", "/queries", "/queries?query=qry_2", "/settings"]],
  ["learner", ["/home", "/my-learning", "/catalog", "/certificates", "/my-queries", "/my-queries?query=qry_1", "/settings"]],
];

const SIZES = [
  { name: "a phone", width: 360, height: 740 },
  { name: "a tablet", width: 820, height: 1180 },
  { name: "a small laptop", width: 1024, height: 768 },
];

for (const { name, ...size } of SIZES) for (const [role, paths] of PAGES) {
  test(`${role} pages fit ${name}`, async ({ page }) => {
    await page.setViewportSize(size);
    await signIn(page, role);

    for (const path of paths) {
      await page.goto(path);
      // An open drawer hides the page behind it from assistive technology.
      await expect(page.getByRole("heading", { level: 1, includeHidden: true })).toBeVisible();
      await expect(page.getByRole("status", { name: /Loading/ })).toHaveCount(0);
      const overflow = await page.locator("main").evaluate((main) => main.scrollWidth - main.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

test("the title sits in the navbar, and only the content below it scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 480 });
  await signIn(page, "tenant_admin");
  await page.goto("/admin/enrollments");
  const navbar = page.getByRole("banner");
  const main = page.getByRole("main");
  await expect(navbar.getByRole("heading", { level: 1, name: "Assign Course" })).toBeVisible();
  await expect(navbar.getByText("Who has to learn what, and by when.")).toBeVisible();
  await expect(main.getByRole("table")).toBeVisible();

  await main.evaluate((element) => element.scrollTo(0, 200));
  expect(await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)).toBe(0);
  const bar = await navbar.boundingBox();
  expect((await main.boundingBox())?.y).toBeCloseTo((bar?.y ?? 0) + (bar?.height ?? 0), 0);

  await page.getByRole("link", { name: "People" }).click();
  await expect(navbar.getByRole("heading", { level: 1, name: "People" })).toBeVisible();
  expect(await main.evaluate((element) => element.scrollTop)).toBe(0);
  await page.goBack();
  await expect(navbar.getByRole("heading", { level: 1, name: "Assign Course" })).toBeVisible();
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(200);
});

test("opening details from a scrolled list starts at the top", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 600 });
  await signIn(page, "author");
  await page.goto("/courses");
  const main = page.getByRole("main");
  const last = main.getByRole("link", { name: "Preventing harassment at work" }).first();
  await last.scrollIntoViewIfNeeded();
  expect(await main.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  await last.click();
  await expect(page.getByRole("tab", { name: "Preview" })).toBeVisible();
  await expect.poll(() => main.evaluate((element) => element.scrollTop)).toBe(0);
});

test("filter menus show the full text of every choice", async ({ page }) => {
  await signIn(page, "tenant_admin");
  await page.goto("/admin/enrollments");
  await page.getByRole("combobox", { name: "Course", exact: true }).click();
  const options = page.getByRole("option");
  await expect(options.filter({ hasText: "Anti-money laundering essentials" })).toBeVisible();
  const clipped = await options.evaluateAll((items) => items.filter((item) => item.scrollWidth > item.clientWidth).length);
  expect(clipped).toBe(0);
  const list = await page.getByRole("listbox").evaluate((element) => {
    const popup = element.closest("[data-slot=select-content]") ?? element;
    return popup.scrollWidth - popup.clientWidth;
  });
  expect(list).toBe(0);
});

test("the sign-in page opens the certificate check in a new tab", async ({ page }) => {
  await page.goto("/sign-in");
  const opened = page.waitForEvent("popup");
  await page.getByRole("link", { name: "Verify a certificate" }).click();
  const tab = await opened;

  await expect(tab.getByRole("heading", { name: "Check a certificate" })).toBeVisible();
  await expect(page).toHaveURL(/sign-in/);
});

test("browsers with the retired Glass theme saved get Midnight", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("eaiit.theme", "glass"));
  await page.goto("/sign-in");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "midnight");
});

for (const { name, width, height } of [{ name: "a laptop", width: 1280, height: 720 }, { name: "a phone", width: 360, height: 740 }]) {
  test(`forms open in a drawer on the right on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await signIn(page, "tenant_admin");
    await page.goto("/admin/enrollments");
    await page.getByRole("button", { name: "Assign a course" }).click();
    const drawer = page.getByRole("dialog", { name: "Assign a course" });

    await expect.poll(async () => {
      const box = await drawer.boundingBox();
      return box && [box.y, box.height, Math.round(box.x + box.width)];
    }).toEqual([0, height, width]);
    await expect(drawer.getByRole("button", { name: "Assign course" })).toBeInViewport({ ratio: 1 });

    await page.keyboard.press("Escape");
    await expect(drawer).toBeHidden();
    await expect(page.getByRole("button", { name: "Assign a course" })).toBeFocused();
  });
}

test("the sidebar collapses to icons that keep their names", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 720 });
  await signIn(page, "tenant_admin");
  const sidebar = page.getByRole("complementary").first();
  const people = sidebar.getByRole("link", { name: "People" });
  const wide = (await people.boundingBox())?.width ?? 0;

  await sidebar.getByRole("button", { name: "Collapse sidebar" }).click();
  await expect.poll(async () => (await people.boundingBox())?.width ?? 0).toBeLessThan(wide / 2);
  await people.click();
  await expect(page).toHaveURL(/admin\/people/);
  await sidebar.getByRole("button", { name: "Your account" }).click();
  await expect(page.getByRole("menuitem", { name: "Sign out" })).toBeVisible();
});

test("the chosen theme reaches the main buttons and the background, and stays after a reload", async ({ page }) => {
  await signIn(page, "tenant_admin");
  const button = page.getByRole("link", { name: "Assign a course" });
  const background = () => button.evaluate((element) => getComputedStyle(element).backgroundColor);
  await expect.poll(background).toBe("rgb(59, 47, 37)");

  await page.goto("/admin/settings?tab=appearance");
  await page.getByRole("radio", { name: "Tangerine Office" }).check({ force: true });
  await page.goto("/admin/overview");
  await expect.poll(background).toBe("rgb(106, 44, 16)");
  await expect(page.locator("[data-app-shell]")).toHaveCSS("background-image", /rgb\(31, 15, 8\)/);
  await page.reload();
  await expect.poll(background).toBe("rgb(106, 44, 16)");
});

test("the page around the app never scrolls", async ({ page }) => {
  await signIn(page, "learner");
  const scrolled = await page.evaluate(() => {
    // Browser extensions and developer tools can add elements like this one.
    document.body.append(Object.assign(document.createElement("div"), { style: "height: 300px" }));
    window.scrollTo(0, 300);
    return [window.scrollY, document.querySelector("[data-app-shell]")?.getBoundingClientRect().top];
  });
  expect(scrolled).toEqual([0, 0]);
});
