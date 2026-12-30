import { z } from "zod";

export const isoDate = z.iso.datetime();

/** Calendar day, `YYYY-MM-DD`. */
export const dayDate = z.iso.date("Choose a date");

/** A number over the past 30 days, oldest first. Null where there was nothing to measure. */
export const trendSchema = z.array(z.number().nullable());

export function paginated<T extends z.ZodType>(item: T) {
  return z.object({
    results: z.array(item),
    count: z.number(),
    page: z.number(),
    pageSize: z.number(),
  });
}

export interface Paginated<T> {
  results: T[];
  count: number;
  page: number;
  pageSize: number;
}

export const listParamsSchema = z.object({
  page: z.number(),
  pageSize: z.number(),
  search: z.string(),
  sort: z.string(),
});
