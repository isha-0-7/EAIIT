---
name: api-architecture
description: Use when calling a backend endpoint, handling API errors, working with generated OpenAPI code, or changing lib/api/.
---

# API architecture

## Purpose

Send every request through one client while each page or feature owns its own endpoints.

## Rules

1. Only `lib/api/client.ts` calls `fetch` for the backend. Everything else uses `apiRequest`.
2. Endpoint functions live in the page's `data/api.ts`, or in `features/<domain>/` when several pages use them.
3. Never collect the application's endpoints in one file. `lib/api/` contains infrastructure only.
4. Pass a Zod `schema` for every response that has a body. Without one, `apiRequest` returns `unknown`.
5. Never edit `lib/api/generated/` by hand. Regenerate it.
6. The demo backend lives only in `lib/api/mock/`, behind `apiRequest`. Pages never import it. A new endpoint needs a handler there, with its permission, until the real backend provides it.
7. Variables starting with `NEXT_PUBLIC_` are visible in the browser. Never put a secret in one.

## `apiRequest`

| Option | Behavior |
| --- | --- |
| `method` | Defaults to `GET` |
| `query` | Skips `null` and `undefined`; repeats the key for arrays |
| `body` | Sent as JSON, except `FormData` |
| `schema` | Validates the response and sets the return type |
| `signal` | Cancels the request |

A non-2xx response throws `ApiError`, with `status` and `body`. A response that does not match the schema throws `ZodError`. A connection failure throws the error from `fetch`.

## Pattern: endpoint functions

```ts
// app/(author)/example/data/types.ts
import { z } from "zod";

export const itemSchema = z.object({ id: z.string(), name: z.string() });
export type Item = z.infer<typeof itemSchema>;
```

```ts
// app/(author)/example/data/api.ts
import { z } from "zod";

import { apiRequest } from "@/lib/api/client";

import { itemSchema, type Item } from "./types";

export function getItems(signal?: AbortSignal): Promise<Item[]> {
  return apiRequest("/items", {
    schema: z.array(itemSchema),
    ...(signal && { signal }),
  });
}

export async function deleteItem(id: string): Promise<void> {
  await apiRequest(`/items/${encodeURIComponent(id)}`, { method: "DELETE" });
}
```

## Not decided yet

Do not guess these. Ask when a task depends on one:

- The OpenAPI document and the generator for `lib/api/generated/`.
- How requests are authenticated. It belongs in `client.ts`, not in individual endpoints.

## Checklist

- [ ] No `fetch` to the backend outside `client.ts`.
- [ ] The endpoint is in the `data/` or `features/` directory that owns it.
- [ ] The response has a schema.
- [ ] Values in paths are encoded with `encodeURIComponent`.
- [ ] Errors reach the user interface and are not swallowed.
