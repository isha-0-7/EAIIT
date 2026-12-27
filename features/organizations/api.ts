import { apiRequest } from "@/lib/api/client";
import { organizationDetailSchema } from "@/lib/validations/organization";

/** The signed-in admin's own organization. */
export function getOwnOrganization(signal: AbortSignal) {
  return apiRequest("/organization", { schema: organizationDetailSchema, signal });
}
