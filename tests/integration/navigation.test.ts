import { expect, it } from "vitest";

import { isActiveItem } from "@/components/navigation/nav-types";
import { ROLE_NAVIGATION } from "@/features/users/navigation";
import type { Role } from "@/lib/auth/role-guards";

const activeFor = (role: Role, pathname: string) =>
  ROLE_NAVIGATION[role].filter((item) => isActiveItem(pathname, item)).map(({ label }) => label);

it("keeps the parent item active on the pages opened from it", () => {
  expect(activeFor("author", "/editor")).toEqual(["Courses"]);
  expect(activeFor("learner", "/player")).toEqual(["My learning"]);
  expect(activeFor("learner", "/quiz")).toEqual(["My learning"]);
  expect(activeFor("learner", "/home")).toEqual(["Home"]);
});
