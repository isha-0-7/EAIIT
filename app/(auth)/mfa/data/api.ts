import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import type { Session } from "@/lib/auth/session";
import { sessionSchema } from "@/lib/validations/user";

export function getPendingSignIn(signal: AbortSignal) {
  return apiRequest("/auth/mfa", {
    schema: z.object({ email: z.string().nullable() }),
    signal,
  });
}

export function verifyCode(code: string): Promise<Session> {
  return apiRequest("/auth/mfa", { method: "POST", body: { code }, schema: sessionSchema });
}
