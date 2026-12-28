import { apiRequest } from "@/lib/api/client";
import { organizationDetailSchema } from "@/lib/validations/organization";

export const setAlertPercent = (alertPercent: number | null) =>
  apiRequest("/organization/alert", { method: "PUT", body: { alertPercent }, schema: organizationDetailSchema });

/** The signed-in admin's own organization. */
export function getOwnOrganization(signal: AbortSignal) {
  return apiRequest("/organization", { schema: organizationDetailSchema, signal });
}
