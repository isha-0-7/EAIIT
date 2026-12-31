import { z } from "zod";

import { ROLES } from "@/lib/auth/role-guards";

import { PASSWORD_LENGTH } from "@/lib/constants/limits";

import { isoDate } from "./common";
import { emailAddress, personName } from "./text";

export const roleSchema = z.enum(ROLES);
export const userStatusSchema = z.enum(["active", "invited", "deactivated"]);
export type UserStatus = z.infer<typeof userStatusSchema>;

export const userSchema = z.object({
  id: z.string(),
  orgId: z.string().nullable(),
  name: z.string(),
  email: z.string(),
  avatarUrl: z.string().nullable().default(null),
  role: roleSchema,
  status: userStatusSchema,
  /** For learners and reviewers. An author's manager follows from the reviewer. */
  managerId: z.string().nullable(),
  /** For authors. */
  reviewerId: z.string().nullable(),
  createdAt: isoDate,
  lastActiveAt: isoDate.nullable(),
  invitedAt: isoDate.nullable(),
});
export type User = z.infer<typeof userSchema>;

export const sessionSchema = z.object({
  userId: z.string(),
  name: z.string(),
  email: z.string(),
  orgId: z.string().nullable(),
  orgName: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  managerName: z.string().nullable(),
  reviewerName: z.string().nullable(),
  roles: z.array(roleSchema),
  permissions: z.array(z.custom<`${string}:${string}`>()),
});

/** A small picture that the browser has already cropped. Formats that can carry scripts, such as SVG, are refused. */
export const avatarInput = z.object({
  image: z
    .string()
    .max(150_000, "This picture is too large")
    .regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/, "Choose a JPG, PNG or WebP picture")
    .nullable(),
});

export const inviteSchema = z.object({
  token: z.string(),
  name: z.string(),
  email: z.string(),
  orgName: z.string(),
  role: roleSchema,
});

export const inviteUserInput = z.object({
  name: personName("Enter the person's full name"),
  email: emailAddress,
  role: roleSchema.exclude(["platform_admin"]),
  managerId: z.string().nullable(),
  reviewerId: z.string().nullable(),
});
export type InviteUserInput = z.infer<typeof inviteUserInput>;

export const signInInput = z.object({
  email: emailAddress,
  password: z.string().min(1, "Enter your password"),
});
export type SignInInput = z.infer<typeof signInInput>;

const { min, max } = PASSWORD_LENGTH;

/** The password standard. The form lists every rule and ticks off the ones that are met. */
export const PASSWORD_RULES = [
  { label: `${min} to ${max} characters`, error: `Use ${min} to ${max} characters`, test: (value: string) => value.length >= min && value.length <= max },
  { label: "An uppercase letter", error: "Add an uppercase letter", test: (value: string) => /[A-Z]/.test(value) },
  { label: "A lowercase letter", error: "Add a lowercase letter", test: (value: string) => /[a-z]/.test(value) },
  { label: "A number", error: "Add a number", test: (value: string) => /\d/.test(value) },
  { label: "A symbol, such as ! or #", error: "Add a symbol, such as ! or #", test: (value: string) => /[^\p{L}\p{N}\s]/u.test(value) },
  { label: "No spaces", error: "Remove the spaces", test: (value: string) => value !== "" && !/\s/.test(value) },
] as const;

export const passwordSchema = z.string().superRefine((value, context) => {
  const broken = PASSWORD_RULES.find(({ test }) => !test(value));
  if (broken) context.addIssue({ code: "custom", message: value ? broken.error : "Enter a password" });
});

export const confirmPassword = z.string().min(1, "Enter the password again");
export const passwordsMatch = (value: { password: string; confirm: string }) => value.password === value.confirm;
export const passwordsMismatch = { path: ["confirm"], message: "The passwords don't match" };

export const setPasswordInput = z
  .object({ password: passwordSchema, confirm: confirmPassword })
  .refine(passwordsMatch, passwordsMismatch);
export type SetPasswordInput = z.infer<typeof setPasswordInput>;
