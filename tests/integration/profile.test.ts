import { beforeEach, expect, it } from "vitest";

import { getSettingsItem, ROLE_NAVIGATION } from "@/features/users/navigation";
import type { Person } from "@/features/users/types";
import { ROLES } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";
import type { Paginated } from "@/lib/validations/common";

import { call, signInAs } from "../fixtures/mock-api";

const PICTURE = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";
const save = (image: string | null) => call<Session>("PUT", "/auth/avatar", { image });

beforeEach(() => localStorage.clear());

it("gives every role one settings page, outside the list of other pages", () => {
  for (const role of ROLES) {
    expect(getSettingsItem(role).href).toBe(role === "tenant_admin" ? "/admin/settings" : "/settings");
    expect(ROLE_NAVIGATION[role].some(({ label }) => label === "Settings")).toBe(false);
  }
});

it("lets every role save and remove their own picture", async () => {
  for (const role of ROLES) {
    await signInAs(role);
    expect((await call<Session>("GET", "/auth/session")).data.avatarUrl).toBeNull();
    expect((await save(PICTURE)).data.avatarUrl).toBe(PICTURE);
    expect((await call<Session>("GET", "/auth/session")).data.avatarUrl).toBe(PICTURE);
    expect((await save(null)).data.avatarUrl).toBeNull();
  }
});

it("shows the picture to the tenant admin in People", async () => {
  await signInAs("learner");
  const { data: learner } = await save(PICTURE);
  await signInAs("tenant_admin");
  const { data } = await call<Paginated<Person>>("GET", "/users?pageSize=100");

  expect(data.results.filter((person) => person.avatarUrl).map(({ id }) => id)).toEqual([learner.userId]);
});

it("refuses anything but a small JPEG", async () => {
  await signInAs("learner");
  for (const image of ["https://example.com/a.jpg", "data:image/svg+xml;base64,PHN2Zz4=", "javascript:alert(1)", `data:image/jpeg;base64,${"A".repeat(150_000)}`]) {
    expect((await save(image)).status).toBe(422);
  }
});

it("tells people who they report to", async () => {
  expect(await signInAs("author").then(() => call<Session>("GET", "/auth/session"))).toMatchObject({ data: { reviewerName: "Dev Kulkarni", managerName: "Sara Thomas" } });
  expect(await signInAs("reviewer").then(() => call<Session>("GET", "/auth/session"))).toMatchObject({ data: { reviewerName: null, managerName: "Sara Thomas" } });
});
