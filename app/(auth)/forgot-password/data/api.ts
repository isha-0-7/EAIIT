import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import type { ForgotPasswordInput } from "@/lib/validations/sign-up";

/** `demoLink` replaces the email in the demo. The real backend must never return it. */
const replySchema = z.object({ demoLink: z.string().nullish() });

export function requestReset(body: ForgotPasswordInput) {
  return apiRequest("/auth/password-resets", { method: "POST", body, schema: replySchema });
}
