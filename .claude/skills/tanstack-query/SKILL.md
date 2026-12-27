---
name: tanstack-query
description: Use when reading, caching, changing or invalidating server data with TanStack Query in this project.
---

# TanStack Query

## Purpose

Handle all server state in one consistent way.

## Rules

1. Server data lives in the query cache. Never copy it into `useState` or Context.
2. Hooks live in the page's `data/`, or in `features/<domain>/` when several pages use them. Components never call `useQuery` with an inline `queryFn`.
3. Define keys and functions together with `queryOptions`. Do not write key arrays anywhere else.
4. The key contains every value that the query function uses.
5. Pass `signal` to the request so that unused queries are cancelled.
6. Mutations invalidate the keys that they affect.
7. Defaults are set in `lib/api/query-client.ts`: data is fresh for one minute, and 4xx errors are not retried. Override them per query only for a reason.

## Files in `data/`

| File | Contents |
| --- | --- |
| `types.ts` | Zod schemas and the types inferred from them |
| `api.ts` | Functions that call `apiRequest` |
| `queries.ts` | `queryOptions` and query hooks |
| `mutations.ts` | Mutation hooks |

Create only the files that the page needs.

## Pattern: query

```ts
// data/queries.ts
import { queryOptions, useQuery } from "@tanstack/react-query";

import { getItems } from "./api";
import type { ItemFilters } from "./types";

export const itemQueries = {
  all: () => ["items"] as const,
  list: (filters: ItemFilters) =>
    queryOptions({
      queryKey: [...itemQueries.all(), "list", filters],
      queryFn: ({ signal }) => getItems(filters, signal),
    }),
};

export function useItems(filters: ItemFilters) {
  return useQuery(itemQueries.list(filters));
}
```

## Pattern: mutation

```ts
// data/mutations.ts
"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createItem } from "./api";
import { itemQueries } from "./queries";

export function useCreateItem() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createItem,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: itemQueries.all() }),
  });
}
```

Returning the promise keeps the mutation pending until the list is up to date.

## In components

Handle `isPending`, `isError` and the empty result, not only success. `error instanceof ApiError` gives access to the status.

## Checklist

- [ ] No server data in `useState` or Context.
- [ ] The key covers every input of the query function.
- [ ] `signal` reaches `apiRequest`.
- [ ] Mutations invalidate the affected keys.
- [ ] Loading, error and empty states are handled.
