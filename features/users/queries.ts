import { keepPreviousData, queryOptions, useQuery } from "@tanstack/react-query";

import { hasPermission, type Permission } from "@/lib/auth/permissions";

import { getDemoState, getPeople, getSession } from "./api";
import type { PeopleParams } from "./types";

export const sessionQuery = queryOptions({
  queryKey: ["session"],
  queryFn: ({ signal }) => getSession(signal),
});

export const demoQuery = queryOptions({
  queryKey: ["demo"],
  queryFn: ({ signal }) => getDemoState(signal),
});

export const peopleQueries = {
  all: () => ["people"] as const,
  list: (params: PeopleParams) =>
    queryOptions({
      queryKey: [...peopleQueries.all(), params],
      queryFn: ({ signal }) => getPeople(params, signal),
      placeholderData: keepPreviousData,
    }),
};

export function useSession() {
  return useQuery(sessionQuery);
}

export function useCan(permission: Permission): boolean {
  const { data } = useSession();

  return hasPermission(data ?? null, permission);
}

export function usePeople(params: PeopleParams) {
  return useQuery(peopleQueries.list(params));
}
