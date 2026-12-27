import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { emailLogSchema, notificationSchema } from "@/lib/validations/activity";
import { paginated } from "@/lib/validations/common";

export function getNotifications(signal: AbortSignal) {
  return apiRequest("/notifications", { schema: z.array(notificationSchema), signal });
}

/** `ids: null` changes every notification. */
export async function markNotifications(input: { ids: string[] | null; read: boolean }): Promise<void> {
  await apiRequest("/notifications/read", { method: "POST", body: input });
}

export interface EmailParams {
  search?: string;
  type?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

export function getEmails(params: EmailParams, signal: AbortSignal) {
  return apiRequest("/emails", { schema: paginated(emailLogSchema), query: { ...params }, signal });
}
