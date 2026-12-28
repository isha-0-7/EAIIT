import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { cohortOptionsSchema, cohortSchema, type AttendanceInput, type CohortInput, type SessionInput } from "@/lib/validations/cohort";

const cohortPath = (id: string) => `/cohorts/${encodeURIComponent(id)}`;
const sessionPath = (id: string) => `/sessions/${encodeURIComponent(id)}`;

export const getCohorts = (signal: AbortSignal) => apiRequest("/cohorts", { schema: z.array(cohortSchema), signal });

export const getCohortOptions = (signal: AbortSignal) => apiRequest("/cohorts/options", { schema: cohortOptionsSchema, signal });

/** Creates a cohort, or changes the one with this id. */
export const saveCohort = ({ id, ...body }: CohortInput & { id: string | null }) =>
  apiRequest(id ? cohortPath(id) : "/cohorts", { method: id ? "PUT" : "POST", body, schema: cohortSchema });

export const deleteCohort = (id: string) => apiRequest(cohortPath(id), { method: "DELETE", schema: z.object({ id: z.string() }) });

/** Schedules a session, or changes the one with this id. */
export const saveSession = ({ cohortId, sessionId, ...body }: SessionInput & { cohortId: string; sessionId: string | null }) =>
  apiRequest(sessionId ? sessionPath(sessionId) : `${cohortPath(cohortId)}/sessions`, { method: sessionId ? "PUT" : "POST", body, schema: cohortSchema });

export const cancelSession = (id: string) => apiRequest(`${sessionPath(id)}/cancel`, { method: "POST", schema: cohortSchema });

export const saveAttendance = ({ sessionId, ...body }: AttendanceInput & { sessionId: string }) =>
  apiRequest(`${sessionPath(sessionId)}/attendance`, { method: "PUT", body, schema: cohortSchema });
