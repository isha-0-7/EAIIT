# EAIIT: permanent instructions

Read this file and [ARCHITECTURE.md](ARCHITECTURE.md) before every development task. The application lives in the repository root; run npm commands there.

## The architecture is locked

Do not add, move, rename or remove top-level directories, route groups or the mandatory page structure unless the user explicitly authorizes it. If a task seems to need it, stop and ask.

## Before writing code

1. Read the skills that apply (table below) and follow them.
2. Search `components/`, `features/` and `lib/` for something that already does the job. Extend it rather than duplicating it.
3. Read [AGENTS.md](AGENTS.md). This Next.js version differs from older ones; check `node_modules/next/dist/docs/` before using a Next.js API. TanStack Table v9 also differs from v8.

| Task | Skill in `.claude/skills/` |
| --- | --- |
| Adding a page, or deciding where a file goes | `project-architecture` |
| Writing any TypeScript or React | `react-typescript` |
| Creating or changing a component | `component-reusability` |
| Styling, or adding a shadcn/ui component | `shadcn-tailwind` |
| Designing or reviewing how a screen looks and works | `ui-ux-pro-max`, after `shadcn-tailwind` |
| Reading or changing server data | `tanstack-query` |
| Calling an endpoint, or changing `lib/api/` | `api-architecture` |
| Adding behavior or fixing a bug | `testing` |

## Mandatory rules

1. Every page has `components/`, `context/`, `data/`, `layout.tsx` and `page.tsx`.
2. `page.tsx` only composes components. It never calls an API.
3. A page's API functions, query hooks, mutations, keys and types live in its own `data/`. Never create one global API file.
4. Shared components go in `components/`, shared domain logic in `features/`, API infrastructure in `lib/api/`.
5. Pages never import from other pages. Shared code never imports from `app/`.
6. TanStack Query holds server state. React Context holds shared client state. Never copy one into the other.
7. shadcn/ui is the base for reusable UI. Do not reimplement a component that exists.
8. Strict TypeScript, with no explicit `any`.
9. Keep files small and focused; split one that has more than one responsibility.
10. Ask before adding a dependency.
11. Admin pages live in `app/(admin)/admin/`, so their URLs start with `/admin`.

## Scope

Build only what was asked. Do not invent business features or placeholder UI. The BRD decides what belongs in R1; [TRACEABILITY.md](TRACEABILITY.md) tracks it, so update it when a requirement's status or tests change. New endpoints also need a handler in `lib/api/mock/`.

## Before saying a task is done

Run these in the project root and report the real results:

```sh
npm run check      # types, lint, unit and integration tests
npm run build
npm run test:e2e   # when routing or a user flow changed; needs a fresh build
```
