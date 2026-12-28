import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { notificationSchema } from "@/lib/validations/activity";

export function getNotifications(signal: AbortSignal) {
  return apiRequest("/notifications", { schema: z.array(notificationSchema), signal });
}

/** `ids: null` changes every notification. */
export async function markNotifications(input: { ids: string[] | null; read: boolean }): Promise<void> {
  await apiRequest("/notifications/read", { method: "POST", body: input });
}
