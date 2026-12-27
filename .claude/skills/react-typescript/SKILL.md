---
name: react-typescript
description: Use when writing or changing any TypeScript, React component, hook, context or form in this project.
---

# React and TypeScript

## Purpose

Keep code type-safe, small and consistent.

## Rules

1. No explicit `any`. Use `unknown` and narrow it. Avoid type assertions and `!`; validate external data with Zod instead.
2. `noUncheckedIndexedAccess` is on, so `items[0]` may be `undefined`. Handle it.
3. Components are Server Components by default. Add `"use client"` only for state, effects, event handlers or browser APIs, as low in the tree as possible.
4. Derive values during render. Do not use an effect to compute state or to fetch data.
5. Use named exports, except where Next.js requires a default export.
6. Split a file when it has more than one responsibility. Around 200 lines is a sign to look.
7. Next.js APIs in this version differ from older ones. Check `node_modules/next/dist/docs/`.

## Naming

| Item | Convention | Example |
| --- | --- | --- |
| Files and directories | kebab-case | `course-card.tsx` |
| Components and types | PascalCase | `CourseCard`, `CourseCardProps` |
| Functions and variables | camelCase | `formatDuration` |
| Hooks | `use` prefix | `useCourseFilters` |
| Booleans | `is`, `has` or `can` prefix | `isPending` |
| Module constants | UPPER_SNAKE_CASE | `MAX_RETRIES` |

Import with `@/` across directories and `./` or `../` within a page or feature.

## Pattern: page context

```tsx
"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface SelectionContextValue {
  selectedId: string | null;
  select: (id: string | null) => void;
}

const SelectionContext = createContext<SelectionContextValue | null>(null);

export function SelectionProvider({ children }: { children: ReactNode }) {
  const [selectedId, select] = useState<string | null>(null);

  return (
    <SelectionContext value={{ selectedId, select }}>
      {children}
    </SelectionContext>
  );
}

export function useSelection(): SelectionContextValue {
  const value = useContext(SelectionContext);

  if (!value) {
    throw new Error("useSelection must be used within SelectionProvider");
  }

  return value;
}
```

## Pattern: form

Define the schema once and infer the type from it.

```tsx
const schema = z.object({ name: z.string().min(1, "Enter a name") });
type FormValues = z.infer<typeof schema>;

const form = useForm<FormValues>({
  resolver: zodResolver(schema),
  defaultValues: { name: "" },
});
```

`zodResolver` comes from `@hookform/resolvers/zod`. Submit through a mutation hook from `data/`.

## Pattern: Tiptap

Tiptap needs the browser, so use it in a Client Component and pass `immediatelyRender: false`. Without it, server rendering causes a hydration mismatch. `useEditor` then returns `null` on the first render; handle that.

## Checklist

- [ ] No `any`, unjustified assertion or `eslint-disable`.
- [ ] `"use client"` appears only where needed.
- [ ] No effect that derives state or fetches data.
- [ ] Names follow the table.
- [ ] `npm run typecheck` and `npm run lint` pass.
