import type { Paginated } from "@/lib/validations/common";

type Value = string | number | boolean | null;

/** Applies `search`, `sort` (`-field` descending), `page` and `pageSize`. */
export function listRows<T extends object>(
  rows: readonly T[],
  query: URLSearchParams,
  searchFields: readonly (keyof T & string)[],
): Paginated<T> {
  const search = query.get("search")?.trim().toLowerCase();
  const sort = query.get("sort") ?? "";
  const pageSize = Number(query.get("pageSize")) || 10;

  let results = [...rows];

  if (search) {
    results = results.filter((row) =>
      searchFields.some((field) =>
        String(row[field] ?? "").toLowerCase().includes(search),
      ),
    );
  }

  if (sort) {
    const field = sort.replace(/^-/, "") as keyof T;
    const direction = sort.startsWith("-") ? -1 : 1;
    results.sort(
      (a, b) => compare(a[field] as Value, b[field] as Value) * direction,
    );
  }

  const count = results.length;
  const pages = Math.max(1, Math.ceil(count / pageSize));
  const page = Math.min(Math.max(1, Number(query.get("page")) || 1), pages);
  const start = (page - 1) * pageSize;

  return { results: results.slice(start, start + pageSize), count, page, pageSize };
}

function compare(a: Value, b: Value): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return -1;
  if (b === null || b === undefined) return 1;

  return typeof a === "string" && typeof b === "string"
    ? a.localeCompare(b)
    : Number(a) - Number(b);
}
