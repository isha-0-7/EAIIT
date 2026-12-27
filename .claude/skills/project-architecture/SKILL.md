---
name: project-architecture
description: Use when adding a page or route, creating a directory, or deciding where a file belongs in this project.
---

# Project architecture

## Purpose

Keep every file in a predictable place. `ARCHITECTURE.md` is the source of truth for layers and routes.

## Rules

1. Do not add, move, rename or remove top-level directories or route groups without the user's explicit approval.
2. Every page has `components/`, `context/`, `data/`, `layout.tsx` and `page.tsx`, even when some are empty. Put a `.gitkeep` in empty directories.
3. Code used by one page stays in that page. Pages never import from each other.
4. Imports go down only: `app` → `features` → `editor` → `components` → `lib`.
5. Route groups do not appear in URLs. A page name must be unique across groups, except under `(admin)/admin/`.
6. Create files when something needs them, not in advance.

## Where does it go?

| You are adding | Location |
| --- | --- |
| UI for one page | `app/<group>/<page>/components/` |
| Client state for one page | `app/<group>/<page>/context/` |
| A request for one page | `app/<group>/<page>/data/` |
| Domain logic, or a request, for several pages | `features/<domain>/` |
| UI with no domain knowledge | `components/<category>/` |
| A Tiptap extension, block or menu | `editor/` |
| A pure helper / constant / shared Zod schema | `lib/utils/` / `lib/constants/` / `lib/validations/` |

When a second page needs page-owned code, move it to the shared location and update the first page. Do not copy it.

## Pattern: a new page

Get approval for the new route first, then create the full structure:

```tsx
// app/(author)/example/layout.tsx
export default function ExampleLayout({ children }: LayoutProps<"/example">) {
  return children;
}
```

```tsx
// app/(author)/example/page.tsx
import type { Metadata } from "next";

import { ExampleList } from "./components/example-list";

export const metadata: Metadata = { title: "Example" };

export default function ExamplePage() {
  return <ExampleList />;
}
```

When the page has shared client state, its `layout.tsx` wraps `children` in the provider from `context/`.

A nested route, such as `example/[id]/`, is a page too and needs the same structure.

## Checklist

- [ ] The page has all five parts.
- [ ] `page.tsx` only composes components.
- [ ] No page imports from another page, and no shared code imports from `app/`.
- [ ] The URL is unique, and is listed in `ARCHITECTURE.md`.
- [ ] `npm run test` passes, including `architecture.test.ts`.
