import { z } from "zod";

export const isoDate = z.iso.datetime();

/** Calendar day, `YYYY-MM-DD`. */
export const dayDate = z.iso.date();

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
