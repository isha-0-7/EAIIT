import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { paginated } from "@/lib/validations/common";
import {
  assetSchema,
  courseDetailSchema,
  courseSummarySchema,
  type CreateCourseInput,
} from "@/lib/validations/course";

export interface CourseParams {
  search?: string;
  status?: string;
  category?: string;
  sort?: string;
  page?: number;
  pageSize?: number;
}

const statsSchema = z.object({
  total: z.number(),
  draft: z.number(),
  inReview: z.number(),
  changesRequested: z.number(),
  approved: z.number(),
  published: z.number(),
});
export type CourseStats = z.infer<typeof statsSchema>;

export const coursePath = (id: string) => `/courses/${encodeURIComponent(id)}`;

const post = (path: string, body?: unknown) =>
  apiRequest(path, { method: "POST", body, schema: courseDetailSchema });

export function getCourses(params: CourseParams, signal: AbortSignal) {
  return apiRequest("/courses", { schema: paginated(courseSummarySchema), query: { ...params }, signal });
}

export function getCourseStats(signal: AbortSignal) {
  return apiRequest("/courses/stats", { schema: statsSchema, signal });
}

export function getCourse(id: string, signal: AbortSignal) {
  return apiRequest(coursePath(id), { schema: courseDetailSchema, signal });
}

export const createCourse = (input: CreateCourseInput) => post("/courses", input);
export const submitCourse = (id: string) => post(`${coursePath(id)}/submit`);
export const publishCourse = (id: string) => post(`${coursePath(id)}/publish`);
export const startVersion = (id: string) => post(`${coursePath(id)}/versions`);

export function uploadAsset(file: File) {
  const body = new FormData();
  body.set("file", file);

  return apiRequest("/assets", { method: "POST", body, schema: assetSchema });
}
