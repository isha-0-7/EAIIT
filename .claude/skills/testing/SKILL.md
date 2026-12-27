---
name: testing
description: Use when adding behavior, fixing a bug, or writing Vitest, React Testing Library or Playwright tests in this project.
---

# Testing

## Purpose

Prove that behavior works, at the lowest level that gives real confidence.

## Rules

1. New behavior gets a test. A bug fix starts with a test that reproduces the bug.
2. Test what the user or caller observes, not internal state or class names.
3. Use the demo backend through `tests/fixtures/mock-api.ts`. To test the HTTP client itself, stub `fetch`. Do not mock the project's own modules.
4. Query by role or label. Use `data-testid` only when nothing else identifies the element.
5. Do not test libraries, or shadcn/ui primitives that were not changed.
6. No fixed delays. Use `findBy*`, `waitFor`, or Playwright's `expect`.
7. Never weaken, skip or delete a test to make a run pass.

## Where tests go

| Directory in `tests/` | Contents | Tool |
| --- | --- | --- |
| `components/` | One component rendered in jsdom | Vitest, React Testing Library |
| `integration/` | Several modules together, and pure logic | Vitest |
| `e2e/` | User flows in a real browser (`*.spec.ts`) | Playwright |
| `fixtures/` | Shared test data and helpers | |

Vitest does not support async Server Components. Cover them with Playwright.

## Commands

```sh
npm run test                     # all Vitest tests, once
npm run test -- providers        # files whose path matches "providers"
npm run test:watch
npm run build && npm run test:e2e   # Playwright tests the production build
```

If a server is already running on port 3100, Playwright reuses it. Stop it first when it serves an old build.

## Pattern: component

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it, vi } from "vitest";

it("calls onRetry when the button is pressed", async () => {
  const onRetry = vi.fn();
  render(<ErrorState onRetry={onRetry} />);

  await userEvent.click(screen.getByRole("button", { name: "Try again" }));

  expect(onRetry).toHaveBeenCalledOnce();
});
```

Components that use TanStack Query need a `QueryClientProvider`. Give every test its own `QueryClient` with `retry: false`, so tests do not share a cache or wait for retries.

## Pattern: request

```ts
vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.test");
vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockResolvedValue(
  Response.json({ id: "1", name: "Example" }),
));
```

Vitest removes these stubs before each test. See `tests/integration/api-client.test.ts`.

## Checklist

- [ ] The test fails without the change.
- [ ] It covers failure cases as well as success.
- [ ] It does not depend on other tests or on timing.
- [ ] `npm run check` passes.
