import { z } from "zod";

import { apiRequest } from "@/lib/api/client";

const path = (token: string) => `/auth/password-resets/${encodeURIComponent(token)}`;

export function getReset(token: string, signal: AbortSignal) {
  return apiRequest(path(token), { schema: z.object({ email: z.string() }), signal });
}

export async function resetPassword({ token, password }: { token: string; password: string }): Promise<void> {
  await apiRequest(path(token), { method: "POST", body: { password } });
}
