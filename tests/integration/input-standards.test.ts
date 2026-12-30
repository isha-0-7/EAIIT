import { describe, expect, it } from "vitest";

import { TEXT_LIMITS } from "@/lib/constants/limits";
import { cleanLine, cleanText, tidyLine } from "@/lib/utils/clean-text";
import { addDays, toDay } from "@/lib/utils/format";
import { findEntryProblem, gradeForm } from "@/lib/validations/activity-responses";
import { sessionForm } from "@/lib/validations/cohort";
import { createCourseInput } from "@/lib/validations/course";
import { assignInput } from "@/lib/validations/learning";
import { organizationInput } from "@/lib/validations/organization";
import { getFieldErrors } from "@/lib/validations/text";
import { inviteUserInput, setPasswordInput } from "@/lib/validations/user";

import { call, signInAs } from "../fixtures/mock-api";

const course = { title: "Cash handling", description: "", category: "Compliance" };
const person = { name: "Noor Khan", email: "noor.khan@sahyadri.example", role: "learner", managerId: null, reviewerId: null };

describe("text", () => {
  it("removes repeated, leading and trailing spaces", () => {
    expect(cleanLine("  Cash \t  handling  ")).toBe("Cash handling");
    expect(tidyLine(" Cash  ")).toBe("Cash ");
    expect(cleanText("  One  two \r\n\r\n\r\n\r\n three  ")).toBe("One two\n\nthree");
  });

  it("stores the cleaned text", async () => {
    await signInAs("author");
    const { data } = await call("POST", "/courses", { ...course, title: "  Cash    handling " });
    expect(data.title).toBe("Cash handling");
  });

  it("limits the length, and refuses only spaces or symbols", () => {
    expect(getFieldErrors(createCourseInput, { ...course, title: "a".repeat(TEXT_LIMITS.line) })).toEqual({});
    expect(getFieldErrors(createCourseInput, { ...course, title: "a".repeat(TEXT_LIMITS.line + 1) }).title).toBe("Use 120 characters or fewer");
    expect(getFieldErrors(createCourseInput, { ...course, title: "     " }).title).toMatch(/at least 3/);
    expect(getFieldErrors(createCourseInput, { ...course, title: "!!!!" }).title).toMatch(/letter or number/);
    expect(getFieldErrors(createCourseInput, { ...course, description: "a".repeat(501) }).description).toBe("Use 500 characters or fewer");
  });
});

describe("people", () => {
  it.each(["Noor Khan", "Seán O'Brien", "Anne-Marie Dr. Rao", "अनिका राव", "Zoë D’Souza"])("accepts the name %s", (name) => {
    expect(getFieldErrors(inviteUserInput, { ...person, name })).toEqual({});
  });

  it.each(["Noor123", "<b>Noor</b>", "12345", "N", "a".repeat(81)])("refuses the name %s", (name) => {
    expect(getFieldErrors(inviteUserInput, { ...person, name }).name).toBeTruthy();
  });

  it("trims email addresses, and refuses broken ones", () => {
    expect(inviteUserInput.parse({ ...person, email: " noor.khan@sahyadri.example " }).email).toBe(person.email);
    expect(getFieldErrors(inviteUserInput, { ...person, email: "noor khan@sahyadri" }).email).toBe("Enter a valid email address");
  });
});

describe("passwords", () => {
  it.each([
    ["", "Enter a password"],
    ["Short-1a", "Use 12 to 64 characters"],
    [`Aa1-${"a".repeat(61)}`, "Use 12 to 64 characters"],
    ["learning-2027", "Add an uppercase letter"],
    ["LEARNING-2027", "Add a lowercase letter"],
    ["Learning-Hub!", "Add a number"],
    ["Learning20277", "Add a symbol, such as ! or #"],
    ["Learning - 2027", "Remove the spaces"],
  ])("refuses “%s”", (password, message) => {
    expect(getFieldErrors(setPasswordInput, { password, confirm: password }).password).toBe(message);
  });

  it("accepts a strong one, typed the same way twice", () => {
    expect(getFieldErrors(setPasswordInput, { password: "Learning-2027", confirm: "Learning-2027" })).toEqual({});
    expect(getFieldErrors(setPasswordInput, { password: "Learning-2027", confirm: "Learning-2028" }).confirm).toBe("The passwords don't match");
  });

  it("is checked by the backend too", async () => {
    await signInAs("tenant_admin");
    const { data } = await call<{ inviteLink: string }>("POST", "/users/invite", person);
    const reply = await call("POST", `/auth/invites/${data.inviteLink.split("=")[1]}`, { password: "learning20277" });
    expect(reply).toMatchObject({ status: 422, data: { detail: "Add an uppercase letter" } });
  });
});

describe("numbers and dates", () => {
  it("limits amounts to two decimals and a highest value", () => {
    const org = { name: "Nilgiri Foods", industry: "Retail", contactName: "Kiran Shah", contactEmail: "kiran@nilgiri.example", aiCostCap: 99.99, aiTokenCap: 1000 };
    expect(getFieldErrors(organizationInput, org)).toEqual({});
    expect(getFieldErrors(organizationInput, { ...org, aiCostCap: 1.234 }).aiCostCap).toMatch(/2 decimal/);
    expect(getFieldErrors(organizationInput, { ...org, aiCostCap: Number.NaN }).aiCostCap).toBe("Enter an amount");
    expect(getFieldErrors(organizationInput, { ...org, aiTokenCap: 2_000_000_000 }).aiTokenCap).toBe("Enter 1,000,000,000 or less");
  });

  it("refuses dates in the past", () => {
    const yesterday = toDay(addDays(new Date(), -1));
    const assign = { courseId: "crs_1", learnerIds: ["usr_1"], dueDate: toDay(new Date()) };
    expect(getFieldErrors(assignInput, assign)).toEqual({});
    expect(getFieldErrors(assignInput, { ...assign, dueDate: yesterday }).dueDate).toMatch(/from today/);
    expect(getFieldErrors(assignInput, { ...assign, dueDate: "" }).dueDate).toBe("Choose a date");
    const session = { title: "Welcome call", date: yesterday, time: "10:00", minutes: 60, mode: "in_person", place: "Room 4", notes: "" };
    expect(getFieldErrors(sessionForm, session).time).toBe("Choose a time in the future");
  });

  it("checks a grade against the assignment", () => {
    expect(getFieldErrors(gradeForm(10, 5), { points: 11, comment: "" }).points).toBe("Enter 10 or less");
    expect(getFieldErrors(gradeForm(10, 5), { points: 3, comment: "  " }).comment).toBe("Tell the learner what to improve");
    expect(getFieldErrors(gradeForm(10, 5), { points: 8, comment: "" })).toEqual({});
  });

  it("checks each field of a database entry", () => {
    const field = { id: "f", label: "Source", kind: "link", isRequired: true } as const;
    expect(findEntryProblem(field, " ")).toBe("Fill in this field");
    expect(findEntryProblem(field, "example.com")).toMatch(/https/);
    expect(findEntryProblem({ ...field, isRequired: false }, "")).toBeUndefined();
  });
});
