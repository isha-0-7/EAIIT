import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { inviteSchema } from "@/lib/validations/user";

const path = (token: string) => `/auth/invites/${encodeURIComponent(token)}`;

export function getInvite(token: string, signal: AbortSignal) {
  return apiRequest(path(token), { schema: inviteSchema, signal });
}

export function acceptInvite(input: { token: string; password: string }) {
  return apiRequest(path(input.token), {
    method: "POST",
    body: { password: input.password },
    schema: z.object({ email: z.string() }),
  });
}
