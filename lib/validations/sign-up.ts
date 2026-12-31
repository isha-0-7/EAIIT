import { z } from "zod";

import { isoDate } from "./common";
import { organizationInput } from "./organization";
import { emailAddress, personName } from "./text";
import { confirmPassword, inviteUserInput, passwordSchema, passwordsMatch, passwordsMismatch } from "./user";

/** Accepts lowercase, spaces and a missing hyphen, because people type the code by hand. */
function cleanJoinCode(value: string): string {
  const characters = value.toUpperCase().replace(/[^A-Z0-9]/g, "");

  return characters.length > 4 ? `${characters.slice(0, 4)}-${characters.slice(4)}` : characters;
}

const joinCode = z
  .string()
  .overwrite(cleanJoinCode)
  .regex(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/, "Enter the 8-character code from your administrator");

export const signUpOrganizationInput = z.object({
  name: personName("Enter your full name"),
  email: emailAddress,
  organization: organizationInput.shape.name,
  industry: organizationInput.shape.industry,
  password: passwordSchema,
});
export type SignUpOrganizationInput = z.infer<typeof signUpOrganizationInput>;

export const signUpMemberInput = z.object({
  joinCode,
  name: personName("Enter your full name"),
  email: emailAddress,
  role: inviteUserInput.shape.role,
  password: passwordSchema,
});
export type SignUpMemberInput = z.infer<typeof signUpMemberInput>;

export const signUpOrganizationForm = signUpOrganizationInput
  .extend({ confirm: confirmPassword })
  .refine(passwordsMatch, passwordsMismatch);
export type SignUpOrganizationForm = z.infer<typeof signUpOrganizationForm>;

export const signUpMemberForm = signUpMemberInput
  .extend({ confirm: confirmPassword })
  .refine(passwordsMatch, passwordsMismatch);
export type SignUpMemberForm = z.infer<typeof signUpMemberForm>;

export const joinRequestSchema = z.object({
  id: z.string(),
  orgId: z.string(),
  name: z.string(),
  email: z.string(),
  role: inviteUserInput.shape.role,
  createdAt: isoDate,
});
export type JoinRequest = z.infer<typeof joinRequestSchema>;

/** The admin confirms the role, or corrects it, and places the person in the hierarchy. */
export const approveJoinInput = inviteUserInput.pick({ role: true, managerId: true, reviewerId: true });
export type ApproveJoinInput = z.infer<typeof approveJoinInput>;

export const forgotPasswordInput = z.object({ email: emailAddress });
export type ForgotPasswordInput = z.infer<typeof forgotPasswordInput>;
