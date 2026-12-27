import { existsSync, globSync, statSync } from "node:fs";
import { dirname, join, sep } from "node:path";

import { describe, expect, it } from "vitest";

const APP_DIR = join(process.cwd(), "app");
const REQUIRED_DIRECTORIES = ["components", "context", "data"];

// The root entry point only makes `/` resolve; it is not an application page.
const pages = globSync("**/page.tsx", { cwd: APP_DIR })
  .map((file) => dirname(file).split(sep).join("/"))
  .filter((directory) => directory !== ".");

function toUrl(directory: string): string {
  const segments = directory
    .split("/")
    .filter((segment) => !/^\(.*\)$/.test(segment));

  return `/${segments.join("/")}`;
}

describe("page architecture", () => {
  it("finds the application pages", () => {
    expect(pages.length).toBeGreaterThan(0);
  });

  it.each(pages)("%s has the mandatory structure", (page) => {
    const missing = REQUIRED_DIRECTORIES.filter((name) => {
      const path = join(APP_DIR, page, name);
      return !existsSync(path) || !statSync(path).isDirectory();
    });

    if (!existsSync(join(APP_DIR, page, "layout.tsx"))) {
      missing.push("layout.tsx");
    }

    expect(missing).toEqual([]);
  });

  it("gives every page a unique URL", () => {
    const urls = pages.map(toUrl);

    expect(urls.filter((url, i) => urls.indexOf(url) !== i)).toEqual([]);
  });

  it("keeps every admin page under /admin", () => {
    const outside = pages.filter(
      (page) =>
        page.startsWith("(admin)/") && !toUrl(page).startsWith("/admin/"),
    );

    expect(outside).toEqual([]);
  });
});
