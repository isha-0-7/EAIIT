import { z } from "zod";

import { ROLES } from "@/lib/auth/role-guards";

import { isoDate } from "./common";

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
  name: z.string().trim().min(2, "Enter the person's full name"),
  email: z.email("Enter a valid email address"),
  role: roleSchema.exclude(["platform_admin"]),
  managerId: z.string().nullable(),
  reviewerId: z.string().nullable(),
});
export type InviteUserInput = z.infer<typeof inviteUserInput>;

export const signInInput = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});
export type SignInInput = z.infer<typeof signInInput>;

export const setPasswordInput = z
  .object({
    password: z
      .string()
      .min(12, "Use at least 12 characters")
      .regex(/[a-z]/, "Add a lowercase letter")
      .regex(/[A-Z]/, "Add an uppercase letter")
      .regex(/\d/, "Add a number"),
    confirm: z.string(),
  })
  .refine((value) => value.password === value.confirm, {
    path: ["confirm"],
    message: "The passwords don't match",
  });
export type SetPasswordInput = z.infer<typeof setPasswordInput>;
