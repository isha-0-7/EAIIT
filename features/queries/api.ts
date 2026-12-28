import { apiRequest } from "@/lib/api/client";
import { paginated } from "@/lib/validations/common";
import { courseQuerySchema, queryStatsSchema, queryThreadSchema, type AskInput } from "@/lib/validations/query";

export type QueryParams = Record<string, string | number>;

const path = (id: string) => `/queries/${encodeURIComponent(id)}`;

/** A learner's own queries, or those of a manager's team. */
export const getQueries = (params: QueryParams, signal: AbortSignal) =>
  apiRequest("/queries", { schema: paginated(courseQuerySchema), query: params, signal });

export const getQueryStats = (signal: AbortSignal) => apiRequest("/queries/stats", { schema: queryStatsSchema, signal });

export const getThread = (id: string, signal: AbortSignal) => apiRequest(path(id), { schema: queryThreadSchema, signal });

export const askQuery = (body: AskInput) => apiRequest("/queries", { method: "POST", body, schema: queryThreadSchema });

export const replyToQuery = ({ id, text }: { id: string; text: string }) =>
  apiRequest(`${path(id)}/messages`, { method: "POST", body: { text }, schema: queryThreadSchema });

export const setQueryStatus = ({ id, status }: { id: string; status: "open" | "resolved" }) =>
  apiRequest(`${path(id)}/status`, { method: "POST", body: { status }, schema: queryThreadSchema });
