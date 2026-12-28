import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import type { Role } from "@/lib/auth/role-guards";
import type { Session } from "@/lib/auth/session";
import { paginated } from "@/lib/validations/common";
import { sessionSchema } from "@/lib/validations/user";

import { personSchema, type PeopleParams } from "./types";

export function getSession(signal: AbortSignal): Promise<Session | null> {
  return apiRequest("/auth/session", { schema: sessionSchema.nullable(), signal });
}

export async function signOut(): Promise<void> {
  await apiRequest("/auth/sign-out", { method: "POST" });
}

/** Null removes the picture. */
export function saveAvatar(image: string | null): Promise<Session> {
  return apiRequest("/auth/avatar", { method: "PUT", body: { image }, schema: sessionSchema });
}

export function getPeople(params: PeopleParams, signal: AbortSignal) {
  return apiRequest("/users", { schema: paginated(personSchema), query: { ...params }, signal });
}

export async function reportDeniedPage(path: string): Promise<void> {
  await apiRequest("/access-denied", { method: "POST", body: { path } });
}

const demoSchema = z.object({ aiOutage: z.boolean() });

export function getDemoState(signal: AbortSignal) {
  return apiRequest("/demo", { schema: demoSchema, signal });
}

export function switchDemoRole(role: Role): Promise<Session> {
  return apiRequest("/demo/switch", { method: "POST", body: { role }, schema: sessionSchema });
}

export function setAiOutage(enabled: boolean) {
  return apiRequest("/demo/outage", { method: "POST", body: { enabled }, schema: demoSchema });
}

export async function resetDemo(): Promise<void> {
  await apiRequest("/demo/reset", { method: "POST" });
}
