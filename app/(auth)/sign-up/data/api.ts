import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import type { SignUpMemberInput, SignUpOrganizationInput } from "@/lib/validations/sign-up";

export function signUpOrganization(body: SignUpOrganizationInput) {
  return apiRequest("/auth/sign-up/organization", { method: "POST", body, schema: z.object({ email: z.string() }) });
}

export function signUpMember(body: SignUpMemberInput) {
  return apiRequest("/auth/sign-up/member", { method: "POST", body, schema: z.object({ orgName: z.string() }) });
}
