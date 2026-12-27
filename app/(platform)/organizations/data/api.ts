import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { paginated } from "@/lib/validations/common";
import {
  organizationDetailSchema,
  platformSettingsSchema,
  type OrganizationInput,
} from "@/lib/validations/organization";

const rowSchema = organizationDetailSchema.extend({ monthlyCost: z.number() });
export type OrganizationRow = z.infer<typeof rowSchema>;

export interface OrganizationParams {
  search?: string;
  status?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

const path = (id: string) => `/organizations/${encodeURIComponent(id)}`;

export function getOrganizations(params: OrganizationParams, signal: AbortSignal) {
  return apiRequest("/organizations", { schema: paginated(rowSchema), query: { ...params }, signal });
}

export function getOrganization(id: string, signal: AbortSignal) {
  return apiRequest(path(id), { schema: organizationDetailSchema, signal });
}

export function getLimitDefaults(signal: AbortSignal) {
  return apiRequest("/platform/settings", { schema: platformSettingsSchema, signal });
}

export function saveOrganization({ id, input }: { id: string | null; input: OrganizationInput }) {
  return apiRequest(id ? path(id) : "/organizations", {
    method: id ? "PUT" : "POST",
    body: input,
    schema: organizationDetailSchema,
  });
}

export function setOrganizationActive({ id, isActive }: { id: string; isActive: boolean }) {
  return apiRequest(`${path(id)}/${isActive ? "reactivate" : "suspend"}`, {
    method: "POST",
    schema: organizationDetailSchema,
  });
}
