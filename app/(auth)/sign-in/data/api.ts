import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import type { SignInInput } from "@/lib/validations/user";

export function signIn(input: SignInInput) {
  return apiRequest("/auth/sign-in", {
    method: "POST",
    body: input,
    schema: z.object({ email: z.string() }),
  });
}
