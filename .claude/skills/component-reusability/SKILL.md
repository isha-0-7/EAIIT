---
name: component-reusability
description: Use when creating a component, changing a shared one, or noticing similar UI in two places in this project.
---

# Component reusability

## Purpose

Build each piece of UI once, in the right place.

## Rules

1. Search `components/`, `features/` and the current page before creating a component.
2. Start in the page. Move a component to `components/` or `features/` when a second page needs it.
3. `components/` has no domain knowledge and makes no requests. A component that knows what a course is belongs in `features/courses/`.
4. Extend an existing component with a variant or `children`. If its props keep growing with unrelated flags, split it instead.
5. Prefer composition over configuration.
6. No placeholder components.

## Categories

| Directory | Contents |
| --- | --- |
| `ui/` | shadcn/ui primitives only |
| `design-system/` | Product-level components built on the primitives |
| `layouts/` | Page shells and content regions |
| `navigation/` | Sidebars, breadcrumbs, tabs, menus |
| `data-display/` | Tables, lists, read-only presentation |
| `data-entry/` | Form fields and inputs |
| `feedback/` | Loading, empty, error and notification states |
| `shared/` | Widgets that fit none of the above |

## Pattern: composition

```tsx
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h2 className="font-medium">{title}</h2>
      {description ? (
        <p className="text-sm text-muted-foreground">{description}</p>
      ) : null}
      {action}
    </div>
  );
}
```

The caller supplies the text and the action, so the component works for any domain.

## Pattern: tables

There should be one shared table component in `components/data-display/`. Pages supply columns and data.

This project uses TanStack Table v9. Use `useTable` with `tableFeatures()`; `useReactTable` is the old v8 API. Before writing table code, read `node_modules/@tanstack/react-table/skills/getting-started/SKILL.md`. Keep `features` and `columns` at module scope so they stay stable between renders.

## Checklist

- [ ] I searched, and no existing component does this.
- [ ] The component is in the right category and imports only from lower layers.
- [ ] Shared components contain no domain terms or requests.
- [ ] It works with a keyboard and has accessible names.
- [ ] Existing callers of a changed component still work.
