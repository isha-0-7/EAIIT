"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

/**
 * Keeps view state, such as filters, in the URL so it can be linked and
 * survives a reload. Empty values are removed.
 */
export function useUrlState() {
  const params = useSearchParams();
  const pathname = usePathname();

  const get = useCallback((key: string) => params.get(key) ?? "", [params]);

  const set = useCallback(
    (values: Record<string, string>, options: { push?: boolean } = {}) => {
      // Reads the live URL, so two updates in a row don't undo each other.
      const next = new URLSearchParams(window.location.search);
      for (const [key, value] of Object.entries(values)) {
        if (value) next.set(key, value);
        else next.delete(key);
      }
      const search = next.toString();
      const url = search ? `${pathname}?${search}` : pathname;
      if (options.push) window.history.pushState(null, "", url);
      else window.history.replaceState(null, "", url);
    },
    [pathname],
  );

  return useMemo(() => ({ get, set }), [get, set]);
}

interface ListOptions {
  filters: readonly string[];
  defaultSort: string;
}

/** Search, filters, sorting and paging for a list, stored in the URL. */
export function useListState({ filters, defaultSort }: ListOptions) {
  const { get, set } = useUrlState();
  const page = Number(get("page")) || 1;
  const pageSize = Number(get("pageSize")) || 10;
  const sort = get("sort") || defaultSort;
  const search = get("search");
  const values = Object.fromEntries(filters.map((key) => [key, get(key)]));

  const setSearch = useCallback(
    (value: string) => set({ search: value, page: "" }),
    [set],
  );

  return {
    params: { ...values, search, sort, page, pageSize },
    value: (key: string) => values[key] ?? "",
    setSearch,
    setFilters: (next: Record<string, string>) => set({ ...next, page: "" }),
    setFilter: (key: string, value: string) => set({ [key]: value, page: "" }),
    setSort: (value: string) => set({ sort: value, page: "" }),
    setPage: (value: number) => set({ page: value > 1 ? String(value) : "" }),
    setPageSize: (value: number) => set({ pageSize: String(value), page: "" }),
    isFiltered: Boolean(search) || filters.some((key) => values[key]),
    clear: () => set(Object.fromEntries([...filters, "search", "page"].map((key) => [key, ""]))),
  };
}
